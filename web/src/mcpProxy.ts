/**
 * 画面部品からの MCP 要求 (resources/read, tools/call) を gateway の MCP Apps middleware 経由で MCP サーバーへ送る。
 * McpAppView.tsx から呼ばれる。
 */
export const GATEWAY = "http://127.0.0.1:3000";

export type McpAppsContent = {
  result: unknown;
  resourceUri: string;
  serverHash: string;
  serverId?: string;
  toolInput: Record<string, unknown>;
};

/**
 * middleware の仕様どおり forwardedProps.__proxiedMCPRequest を載せた AG-UI の run を送り、
 * RUN_FINISHED の result を MCP の応答として返す。result.error があれば例外を投げる。
 */
export async function proxiedMcpRequest(
  target: Pick<McpAppsContent, "serverHash" | "serverId">,
  method: "resources/read" | "tools/call",
  params: Record<string, unknown>,
): Promise<any> {
  const res = await fetch(`${GATEWAY}/agent`, {
    method: "POST",
    headers: { "content-type": "application/json", accept: "text/event-stream" },
    body: JSON.stringify({
      threadId: crypto.randomUUID(),
      runId: crypto.randomUUID(),
      messages: [],
      tools: [],
      context: [],
      state: {},
      forwardedProps: { __proxiedMCPRequest: { ...target, method, params } },
    }),
  });
  const text = await res.text();
  for (const line of text.split("\n")) {
    if (!line.startsWith("data:")) continue;
    const event = JSON.parse(line.slice(5));
    if (event.type === "RUN_FINISHED") {
      if (event.result?.error) throw new Error(String(event.result.error));
      return event.result;
    }
    if (event.type === "RUN_ERROR") throw new Error(event.message);
  }
  throw new Error("MCP の中継応答に RUN_FINISHED がありません");
}
