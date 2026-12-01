/**
 * アプリ 1: チャット専用の「社内アシスタント」。上部に使えるツール一覧 (登録されている機能) を出し、下で会話する。
 * 会話の本体は ChatPanel.tsx、ツール一覧は PlugStrip.tsx。別アプリの Portal.tsx と同じ部品を使う。
 */
import { useState } from "react";
import { ChatPanel } from "./ChatPanel";
import { PlugStrip } from "./PlugStrip";
import { usePlugs } from "./plugs";
import "./App.css";

const SUGGESTIONS = [
  "来週の大阪出張を申請したい。交通費は3万円くらい",
  "明日の14時から1時間、6人で打ち合わせできる会議室を探して",
  "在宅勤務でVPNにつながらない",
  "大阪出張(交通費3万円)を申請して、明日の10時から1時間、4人で使える会議室も探して",
];

export default function App() {
  const [threadId, setThreadId] = useState(() => crypto.randomUUID());
  const { plugs, fresh } = usePlugs();

  return (
    <main className="chat">
      <header>
        <h1>社内アシスタント</h1>
        <span className="muted">アプリが違っても道具箱は1つ。ツールは1行足して増やす</span>
        <span className="spacer" />
        <a className="link" href="/portal.html" target="_blank" rel="noreferrer">別のアプリで開く</a>
        <button type="button" className="ghost" onClick={() => setThreadId(crypto.randomUUID())}>新しい会話</button>
      </header>
      <PlugStrip plugs={plugs} fresh={fresh} />
      <ChatPanel key={threadId} threadId={threadId} plugs={plugs} suggestions={SUGGESTIONS} placeholder="例: 来週の大阪出張を申請したい" />
    </main>
  );
}
