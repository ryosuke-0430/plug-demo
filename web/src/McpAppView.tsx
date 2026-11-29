/**
 * AG-UI の activity (activityType = "mcp-apps") を受け取り、MCP サーバーの画面部品を sandbox 付き iframe で表示する。
 * どのツールの画面部品でも同じ部品で表示するため、ツールを増やしてもこのファイルは変えない。App.tsx から呼ばれる。
 */
import { useEffect, useState } from "react";
import { AppRenderer } from "@mcp-ui/client";
import { GATEWAY, proxiedMcpRequest, type McpAppsContent } from "./mcpProxy";

const SANDBOX_URL = new URL(`${GATEWAY}/sandbox.html`);

/** label は画面部品の上に出す提供元の表示名 (例: 申請(経理チーム))。 */
export function McpAppView({ content, label }: { content: McpAppsContent; label?: string }) {
  const [html, setHtml] = useState<string>();
  const [error, setError] = useState<string>();
  // why: 画面部品が大きさを通知するまでは中身が描かれていないので、小さく出して読み込み中と分かるようにする
  const [height, setHeight] = useState<number>();
  const target = { serverHash: content.serverHash, serverId: content.serverId };

  // why: 詳細には接続先などが入りうるため、画面共有中に映らないよう画面には固定文だけを出し、詳細はコンソールへ出す
  const fail = (e: unknown) => {
    console.error("[McpAppView]", e);
    setError("画面部品を読み込めませんでした。もう一度依頼してください");
  };

  useEffect(() => {
    proxiedMcpRequest(target, "resources/read", { uri: content.resourceUri })
      .then((r) => setHtml(r.contents?.[0]?.text))
      .catch((e: unknown) => fail(e));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [content.resourceUri, content.serverHash, content.serverId]);

  if (error) return <div className="app-error">{error}</div>;
  if (!html) return <div className="app-loading">画面部品を読み込み中…</div>;

  return (
    <div className="app-frame" style={{ height: height ?? 120 }}>
      <div className="app-label">
        <span className="plug-dot" aria-hidden />
        {label ?? content.serverId ?? "mcp"} の画面部品
        {height === undefined && <span className="app-loading">(読み込み中…)</span>}
      </div>
      <AppRenderer
        toolName={content.resourceUri}
        html={html}
        sandbox={{ url: SANDBOX_URL }}
        toolInput={content.toolInput}
        toolResult={content.result as never}
        onCallTool={(params) => proxiedMcpRequest(target, "tools/call", params as Record<string, unknown>)}
        onReadResource={(params) => proxiedMcpRequest(target, "resources/read", params as Record<string, unknown>)}
        onSizeChanged={({ height: h }) => h && setHeight(Math.min(Math.max(h + 28, 120), 640))}
        onError={fail}
      />
    </div>
  );
}
