/**
 * 画面と MAF エージェントの間に立つ AG-UI の中継サーバー。MCP Apps middleware を挟み、
 * mcp-servers.json に書かれた MCP サーバーのツールと画面部品をエージェントへ挿す。
 */
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import cors from "cors";
import express from "express";
import { HttpAgent, type RunAgentInput } from "@ag-ui/client";
import { EventEncoder } from "@ag-ui/encoder";
import { MCPAppsMiddleware } from "@ag-ui/mcp-apps-middleware";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StreamableHTTPClientTransport } from "@modelcontextprotocol/sdk/client/streamableHttp.js";

const PORT = Number(process.env.GATEWAY_PORT ?? 3000);
const AGENT_URL = process.env.AGENT_URL ?? "http://127.0.0.1:8888/";
const CONFIG = new URL("./mcp-servers.json", import.meta.url);

/** mcp-servers.json の 1 行。label・owner は画面の表示用で、middleware には渡さない。 */
type ServerEntry = { serverId: string; url: string; label?: string; owner?: string };

/** 画面のコンセント一覧に出す、挿さっているサーバーと公開ツールの状態。 */
type PlugStatus = ServerEntry & { online: boolean; tools: { name: string; title: string; ui: boolean }[] };

let lastGood: ServerEntry[] = [];

/**
 * why: リクエストごとに読み直し、設定ファイルに 1 行足すだけで再起動なしにツールが増えるようにする。
 * 発表中の手編集で JSON が一時的に壊れても止まらないよう、読めなければ直前の正しい設定を使う。
 */
async function loadServers(): Promise<ServerEntry[]> {
  try {
    lastGood = JSON.parse(await readFile(CONFIG, "utf8")) as ServerEntry[];
  } catch (err) {
    console.warn("[gateway] mcp-servers.json を読めないため直前の設定を使います:", String(err));
  }
  return lastGood;
}

const app = express();
app.use(cors({ origin: [/^http:\/\/(localhost|127\.0\.0\.1):\d+$/] }));
app.use(express.json({ limit: "8mb" }));

app.post("/agent", async (req, res) => {
  const input = req.body as RunAgentInput;
  const servers = await loadServers();
  const middleware = new MCPAppsMiddleware({
    mcpServers: servers.map(({ serverId, url }) => ({ type: "http" as const, serverId, url })),
  });
  const encoder = new EventEncoder({ accept: req.headers.accept });

  res.writeHead(200, { "content-type": encoder.getContentType(), "cache-control": "no-cache", connection: "keep-alive" });
  // why: middleware は続きの run の履歴を next エージェントの messages から組み立てる。
  // 空のまま渡すと利用者の発話が抜け、tool_calls の直後に tool が来ない履歴になり LLM が 400 を返す
  const agent = new HttpAgent({ url: AGENT_URL, threadId: input.threadId, initialMessages: input.messages });
  if (process.env.GATEWAY_DEBUG) {
    const orig = agent.fetch;
    agent.fetch = ((url: string, init: RequestInit) => {
      console.log("[gateway->agent]", String(init.body).slice(0, 4000));
      return orig(url, init);
    }) as typeof agent.fetch;
  }
  const sub = middleware.run(input, agent).subscribe({
    next: (event) => res.write(encoder.encodeSSE(event)),
    error: (err: unknown) => {
      console.error("[gateway] run error", err);
      res.write(encoder.encodeSSE({ type: "RUN_ERROR", message: String(err) } as never));
      res.end();
    },
    complete: () => res.end(),
  });
  res.on("close", () => sub.unsubscribe());
});

app.get("/sandbox.html", (_req, res) => {
  res.sendFile(fileURLToPath(new URL("./sandbox.html", import.meta.url)));
});

/** サーバーに接続してツール一覧を取る。つながらなければ online: false (抜けている扱い) にする。 */
async function inspect(entry: ServerEntry): Promise<PlugStatus> {
  const client = new Client({ name: "plug-demo-gateway", version: "0.1.0" });
  try {
    await client.connect(new StreamableHTTPClientTransport(new URL(entry.url)));
    const { tools } = await client.listTools();
    return {
      ...entry,
      online: true,
      tools: tools
        // why: visibility が app だけのツール (確定ボタン用) はモデルに見えないので、コンセント一覧にも出さない
        .filter((t) => (t._meta?.ui as { visibility?: string[] } | undefined)?.visibility?.includes("model") ?? true)
        .map((t) => ({ name: t.name, title: t.title ?? t.name, ui: Boolean((t._meta?.ui as { resourceUri?: string } | undefined)?.resourceUri) })),
    };
  } catch {
    return { ...entry, online: false, tools: [] };
  } finally {
    await client.close().catch(() => {});
  }
}

app.get("/servers", async (_req, res) => {
  res.json(await Promise.all((await loadServers()).map(inspect)));
});

app.listen(PORT, "127.0.0.1", () => console.log(`[gateway] http://127.0.0.1:${PORT}/agent -> ${AGENT_URL}`));
