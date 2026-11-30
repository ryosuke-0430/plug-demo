/**
 * 会話の本体。TanStack AI の useChat で gateway (AG-UI) に接続し、テキスト・ツール呼び出し・MCP Apps の画面部品を表示する。
 * 見た目の違う 2 つのアプリ (App.tsx, Portal.tsx) が同じ部品を使う。どの機能の画面部品もここでは区別しない。
 */
import { useEffect, useRef, useState, type FormEvent } from "react";
import { fetchServerSentEvents, useChat } from "@tanstack/ai-react";
import { McpAppView } from "./McpAppView";
import "./components.css";
import { GATEWAY, type McpAppsContent } from "./mcpProxy";
import { describeTool, type Plug } from "./plugs";

type Props = { threadId: string; plugs: Plug[]; suggestions: string[]; placeholder: string };

export function ChatPanel({ threadId, plugs, suggestions, placeholder }: Props) {
  const { messages, sendMessage, isLoading, error } = useChat({ threadId, connection: fetchServerSentEvents(`${GATEWAY}/agent`) });
  const [input, setInput] = useState("");
  const logRef = useRef<HTMLElement>(null);

  useEffect(() => {
    logRef.current?.scrollTo({ top: logRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, isLoading, error]);

  const send = (text: string) => {
    if (!text.trim() || isLoading) return;
    void sendMessage(text);
    setInput("");
  };
  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    send(input);
  };

  return (
    <div className="panel">
      <section className="log" ref={logRef}>
        {messages.length === 0 && (
          <div className="empty">
            <p className="muted">下の例を押すか、困りごとをそのまま入力してください</p>
          </div>
        )}
        {/* why: 失敗した run では中身のない応答が残るため、表示できる part がないメッセージは出さない */}
        {messages.filter(hasVisiblePart).map((m) => (
          <div key={m.id} className={`msg ${m.role}`}>
            {m.parts.map((p, i) => {
              if (p.type === "text") return p.content ? <p key={i}>{p.content}</p> : null;
              if (p.type === "tool-call") {
                const { title, plug } = describeTool(plugs, p.name);
                return (
                  <div key={i} className="tool">
                    <span className="plug-dot" aria-hidden />「{plug?.label ?? "機能"}」の {title} を使いました
                  </div>
                );
              }
              if (p.type === "activity" && p.activityType === "mcp-apps") {
                const content = p.content as unknown as McpAppsContent;
                const plug = plugs.find((x) => x.serverId === content.serverId);
                return <McpAppView key={i} content={content} label={plug ? `${plug.label ?? plug.serverId}(${plug.owner ?? ""})` : content.serverId} />;
              }
              return null;
            })}
          </div>
        ))}
        {isLoading && <div className="muted thinking">考え中…</div>}
        {/* why: 失敗すると「考え中」が消えるだけで無反応に見えるため。詳細は gateway のログにだけ出す */}
        {error && !isLoading && (
          <div className="app-error">応答を取得できませんでした。もう一度送ってください{errorId(error)}</div>
        )}
      </section>
      {/* why: 発表は手操作なので、会話の途中でも例文を押せるよう入力欄の上に常に出す */}
      <div className="chips">
        {suggestions.map((s) => (
          <button key={s} type="button" className="chip" disabled={isLoading} onClick={() => send(s)}>{s}</button>
        ))}
      </div>
      <form className="composer" onSubmit={onSubmit}>
        <input value={input} onChange={(e) => setInput(e.target.value)} placeholder={placeholder} />
        <button type="submit" disabled={isLoading}>送信</button>
      </form>
    </div>
  );
}

/** gateway が RUN_ERROR に付けた照合用 ID (8 桁) だけを取り出す。gateway のログの同じ ID の行に詳細がある。 */
function errorId(error: Error): string {
  const id = /\(([0-9a-f]{8})\)/.exec(error.message)?.[1];
  return id ? ` (${id})` : "";
}

/** 本文・ツール呼び出し・画面部品のどれかを持つメッセージだけを表示対象にする。 */
function hasVisiblePart(m: { parts: { type: string; content?: unknown; activityType?: string }[] }): boolean {
  return m.parts.some(
    (p) => (p.type === "text" && Boolean(p.content)) || p.type === "tool-call" || (p.type === "activity" && p.activityType === "mcp-apps"),
  );
}
