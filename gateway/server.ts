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

const PORT = Number(process.env.GATEWAY_PORT ?? 3000);
const AGENT_URL = process.env.AGENT_URL ?? "http://127.0.0.1:8888/";
const CONFIG = new URL("./mcp-servers.json", import.meta.url);

type ServerEntry = { serverId: string; url: string };

/** why: リクエストごとに読み直し、設定ファイルに 1 行足すだけで再起動なしにツールが増えるようにする */
async function loadServers(): Promise<ServerEntry[]> {
  return JSON.parse(await readFile(CONFIG, "utf8")) as ServerEntry[];
}

const app = express();
app.use(cors({ origin: [/^http:\/\/(localhost|127\.0\.0\.1):\d+$/] }));
app.use(express.json({ limit: "8mb" }));

app.post("/agent", async (req, res) => {
  const input = req.body as RunAgentInput;
  const servers = await loadServers();
  const middleware = new MCPAppsMiddleware({ mcpServers: servers.map((s) => ({ type: "http" as const, ...s })) });
  const encoder = new EventEncoder({ accept: req.headers.accept });

  res.writeHead(200, { "content-type": encoder.getContentType(), "cache-control": "no-cache", connection: "keep-alive" });
  const sub = middleware.run(input, new HttpAgent({ url: AGENT_URL })).subscribe({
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

app.get("/servers", async (_req, res) => {
  res.json(await loadServers());
});

app.listen(PORT, "127.0.0.1", () => console.log(`[gateway] http://127.0.0.1:${PORT}/agent -> ${AGENT_URL}`));
