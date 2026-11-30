/**
 * 画面と MAF エージェントの間に立つ AG-UI の中継サーバー。MCP Apps middleware を挟み、
 * mcp-servers.json に書かれた MCP サーバーのツールと画面部品をエージェントへ渡す (受付の部署一覧)。
 */
import { randomUUID } from "node:crypto";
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

/** 画面の部署一覧に出す、登録されているサーバーと公開ツールの状態。 */
type PlugStatus = ServerEntry & { online: boolean; tools: { name: string; title: string; ui: boolean }[] };

let lastGood: ServerEntry[] = [];

/** 設定の中身を確かめる。問題があれば理由を返し、なければ undefined。 */
function invalidReason(value: unknown): string | undefined {
  if (!Array.isArray(value)) return "配列ではありません";
  const ids = new Set<string>();
  for (const e of value as Partial<ServerEntry>[]) {
    if (typeof e?.serverId !== "string" || typeof e?.url !== "string") return "serverId と url は文字列が必要です";
    if (!URL.canParse(e.url) || !/^https?:$/.test(new URL(e.url).protocol)) return `url が不正です: ${e.serverId}`;
    if (ids.has(e.serverId)) return `serverId が重複しています: ${e.serverId}`;
    ids.add(e.serverId);
  }
  return undefined;
}

/**
 * why: リクエストごとに読み直し、設定ファイルに 1 行足すだけで再起動なしにツールが増えるようにする。
 * 発表中の手編集で JSON が壊れたり、同じ行を 2 回貼ったりしても止まらないよう、
 * 読めない・中身が不正なときは直前の正しい設定を使う (middleware は serverId の重複で例外を投げるため)。
 */
async function loadServers(): Promise<ServerEntry[]> {
  try {
    const value: unknown = JSON.parse(await readFile(CONFIG, "utf8"));
    const reason = invalidReason(value);
    if (reason) console.warn(`[gateway] mcp-servers.json が不正なため直前の設定を使います: ${reason}`);
    else lastGood = value as ServerEntry[];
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
  const encoder = new EventEncoder({ accept: req.headers.accept });
  res.writeHead(200, { "content-type": encoder.getContentType(), "cache-control": "no-cache", connection: "keep-alive" });
  const fail = (err: unknown) => {
    // why: 例外の文には接続先などが入りうる。画面共有中に映らないよう、画面へは固定文と照合用 ID だけを返す
    const errorId = randomUUID().slice(0, 8);
    console.error(`[gateway] run error (${errorId})`, err);
    res.write(encoder.encodeSSE({ type: "RUN_ERROR", message: `エージェントの応答でエラーが起きました (${errorId})` } as never));
    res.end();
  };

  let middleware: MCPAppsMiddleware;
  try {
    middleware = new MCPAppsMiddleware({
      mcpServers: servers.map(({ serverId, url }) => ({ type: "http" as const, serverId, url })),
    });
  } catch (err) {
    fail(err);
    return;
  }
  // why: middleware は続きの run の履歴を next エージェントの messages から組み立てる。
  // 空のまま渡すと利用者の発話が抜け、tool_calls の直後に tool が来ない履歴になり LLM が 400 を返す
  const agent = new HttpAgent({ url: AGENT_URL, threadId: input.threadId, initialMessages: input.messages });
  // 診断用: GATEWAY_DEBUG を設定したときだけ、エージェントへ送る本文を記録する (既定では動かない。会話本文が出るので発表中は使わない)
  if (process.env.GATEWAY_DEBUG) {
    const orig = agent.fetch;
    agent.fetch = ((url: string, init: RequestInit) => {
      console.log("[gateway->agent]", String(init.body).slice(0, 4000));
      return orig(url, init);
    }) as typeof agent.fetch;
  }
  const sub = middleware.run(input, agent).subscribe({
    next: (event) => {
      // why: LLM の接続失敗などはエージェントが RUN_ERROR を通常のイベントとして返すため、ここでも照合 ID を付けて記録し、
      // 画面へは gateway の例外と同じ固定文で流す (発表中に見るウィンドウを gateway に一本化する)
      if (event.type === "RUN_ERROR") {
        const errorId = randomUUID().slice(0, 8);
        console.error(`[gateway] agent error (${errorId})`, (event as { message?: string }).message);
        res.write(encoder.encodeSSE({ ...event, message: `エージェントの応答でエラーが起きました (${errorId})` } as never));
        return;
      }
      res.write(encoder.encodeSSE(event));
    },
    error: fail,
    complete: () => res.end(),
  });
  res.on("close", () => sub.unsubscribe());
});

app.get("/sandbox.html", (_req, res) => {
  // 注意: 許可範囲は上の CORS と sandbox.html の HOST_ORIGIN と同じにそろえる
  res.setHeader("Content-Security-Policy", "frame-ancestors http://localhost:* http://127.0.0.1:*");
  res.sendFile(fileURLToPath(new URL("./sandbox.html", import.meta.url)));
});

// why: 応答しないサーバーが 1 つあっても、画面のポーリング (2 秒間隔) より前に一覧を返し切るための上限
const INSPECT_TIMEOUT_MS = 1500;

/** サーバーに接続してツール一覧を取る。つながらない・時間切れなら online: false (抜けている扱い) にする。 */
async function inspect(entry: ServerEntry): Promise<PlugStatus> {
  const client = new Client({ name: "plug-demo-gateway", version: "0.1.0" });
  const signal = AbortSignal.timeout(INSPECT_TIMEOUT_MS);
  try {
    await client.connect(new StreamableHTTPClientTransport(new URL(entry.url), { requestInit: { signal } }), { signal });
    const { tools } = await client.listTools(undefined, { signal });
    return {
      ...entry,
      online: true,
      tools: tools
        // why: visibility が app だけのツール (確定ボタン用) はモデルに見えないので、部署一覧にも出さない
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
