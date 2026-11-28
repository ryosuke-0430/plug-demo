/**
 * 共通のチャット画面。TanStack AI の useChat で gateway (AG-UI) に接続し、
 * テキスト・ツール呼び出し・MCP Apps の画面部品を表示する。
 */
import { useState, type FormEvent } from "react";
import { fetchServerSentEvents, useChat } from "@tanstack/ai-react";
import { McpAppView } from "./McpAppView";
import { GATEWAY, type McpAppsContent } from "./mcpProxy";
import "./App.css";

export default function App() {
  const [threadId] = useState(() => crypto.randomUUID());
  const { messages, sendMessage, runId } = useChat({ threadId, connection: fetchServerSentEvents(`${GATEWAY}/agent`) });
  const [input, setInput] = useState("");

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;
    void sendMessage(input);
    setInput("");
  };

  return (
    <main className="chat">
      <header>
        <h1>社内アシスタント</h1>
        <span className="muted">画面は1つ ・ 機能は MCP サーバーを挿して増やす</span>
      </header>
      <section className="log">
        {messages.map((m) => (
          <div key={m.id} className={`msg ${m.role}`}>
            {m.parts.map((p, i) => {
              if (p.type === "text") return <p key={i}>{p.content}</p>;
              if (p.type === "tool-call") return <div key={i} className="tool">ツール: {p.name}</div>;
              if (p.type === "activity" && p.activityType === "mcp-apps")
                return <McpAppView key={i} content={p.content as unknown as McpAppsContent} />;
              return null;
            })}
          </div>
        ))}
        {runId && <div className="muted">応答中…</div>}
      </section>
      <form className="composer" onSubmit={onSubmit}>
        <input value={input} onChange={(e) => setInput(e.target.value)} placeholder="例: 来週の大阪出張を申請したい。交通費は3万円くらい" />
        <button type="submit">送信</button>
      </form>
    </main>
  );
}
