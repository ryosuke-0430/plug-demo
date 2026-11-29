/**
 * MCP サーバーを Streamable HTTP (stateless) で公開し、画面部品 (MCP Apps View) を単一 HTML に束ねる共通部品。
 * 各サーバー (src/<name>/server.ts) から呼ばれる。
 */
import { randomUUID } from "node:crypto";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";
import express from "express";
import { McpServer } from "@modelcontextprotocol/server";
import { NodeStreamableHTTPServerTransport } from "@modelcontextprotocol/node";

/** View の TypeScript を 1 本の script に束ね、<script> を埋め込んだ HTML を返す。 */
export async function bundleViewHtml(viewEntry: URL, body: string): Promise<string> {
  const result = await build({
    entryPoints: [fileURLToPath(viewEntry)],
    bundle: true,
    format: "iife",
    platform: "browser",
    write: false,
    minify: true,
  });
  const js = result.outputFiles[0].text.replaceAll("</script", "<\\/script");
  return `<!doctype html><html lang="ja"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<style>${VIEW_CSS}</style></head><body>${body}<script>${js}</script></body></html>`;
}

/**
 * `register` で組み立てた MCP サーバーを `port` の /mcp で待ち受ける。
 * stateless のためリクエストごとにサーバーとトランスポートを作る。
 */
export function serveMcp(name: string, port: number, register: (server: McpServer) => void): void {
  const app = express();
  app.use(express.json({ limit: "4mb" }));
  app.all("/mcp", async (req, res) => {
    const server = new McpServer({ name, version: "0.1.0" });
    register(server);
    const transport = new NodeStreamableHTTPServerTransport({ sessionIdGenerator: undefined });
    res.on("close", () => {
      void transport.close();
      void server.close();
    });
    await server.connect(transport);
    await transport.handleRequest(req, res, req.body);
  });
  app.listen(port, "127.0.0.1", () => console.log(`[${name}] http://127.0.0.1:${port}/mcp`));
}

/** 申請番号などデモ用の採番。 */
export const newId = (prefix: string): string => `${prefix}-${randomUUID().slice(0, 6).toUpperCase()}`;

const VIEW_CSS = `
:root{color-scheme:light dark;--fg:#1f2328;--muted:#656d76;--bg:#fff;--line:#d0d7de;--accent:#0969da;--ok:#1a7f37}
@media (prefers-color-scheme:dark){:root{--fg:#e6edf3;--muted:#9198a1;--bg:#0d1117;--line:#30363d;--accent:#4493f8;--ok:#3fb950}}
*{box-sizing:border-box}body{margin:0;padding:12px;font:14px/1.5 system-ui,"Segoe UI","Yu Gothic UI",sans-serif;color:var(--fg);background:var(--bg)}
h2{font-size:15px;margin:0 0 8px}label{display:block;margin:6px 0 2px;color:var(--muted);font-size:12px}
input,select,textarea{width:100%;padding:6px 8px;border:1px solid var(--line);border-radius:6px;background:transparent;color:inherit;font:inherit}
button{margin-top:10px;padding:6px 14px;border:0;border-radius:6px;background:var(--accent);color:#fff;font:inherit;cursor:pointer}
button:disabled{opacity:.5;cursor:default}.done{color:var(--ok);font-weight:600}.muted{color:var(--muted);font-size:12px}
.card{border:1px solid var(--line);border-radius:8px;padding:8px 10px;margin:6px 0}.card button{margin-top:6px}
table{width:100%;border-collapse:collapse}td,th{padding:4px 6px;border-bottom:1px solid var(--line);text-align:left}
`;
