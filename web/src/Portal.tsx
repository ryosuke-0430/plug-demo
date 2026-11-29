/**
 * アプリ 2: 見た目も用途も違う業務ポータル (模擬) の右側に、アシスタントを組み込んだ例。
 * App.tsx と同じ gateway・同じ ChatPanel を使い、コンセントに挿した機能がこちらにも届くことを見せる。
 */
import { useState } from "react";
import { ChatPanel } from "./ChatPanel";
import { PlugStrip } from "./PlugStrip";
import { usePlugs } from "./plugs";
import "./Portal.css";

const SUGGESTIONS = ["在宅勤務でVPNにつながらない", "来月の名刺を追加で作りたい", "金曜15時から4人で使える会議室ある？"];

const ATTENDANCE = [
  ["12/01 (月)", "09:02", "18:10", "在宅"],
  ["12/02 (火)", "08:55", "19:30", "出社"],
  ["12/03 (水)", "09:10", "—", "出社"],
];

export default function Portal() {
  const [threadId, setThreadId] = useState(() => crypto.randomUUID());
  const { plugs, fresh } = usePlugs();

  return (
    <div className="portal">
      <aside className="nav">
        <div className="brand">業務ポータル</div>
        <a className="active">ホーム</a>
        <a>勤怠</a>
        <a>経費</a>
        <a>各種申請</a>
        <a>お知らせ</a>
      </aside>
      <main className="content">
        <h1>おはようございます</h1>
        <div className="cards">
          <div className="card">
            <h2>今週の勤怠</h2>
            <table>
              <thead><tr><th>日付</th><th>出勤</th><th>退勤</th><th>場所</th></tr></thead>
              <tbody>{ATTENDANCE.map((r) => <tr key={r[0]}>{r.map((c) => <td key={c}>{c}</td>)}</tr>)}</tbody>
            </table>
          </div>
          <div className="card">
            <h2>お知らせ</h2>
            <ul>
              <li>年末年始の休業日について</li>
              <li>VPN クライアント更新のお願い</li>
              <li>健康診断の予約受付を開始しました</li>
            </ul>
          </div>
          <div className="card">
            <h2>未処理</h2>
            <p className="big">2 件</p>
            <p className="muted">経費精算 1 ・ 出張申請 1</p>
          </div>
        </div>
        <p className="muted note">このポータル自体は模擬です。右のアシスタントは「社内アシスタント」と同じコンセントにつながっています。</p>
      </main>
      <aside className="assistant">
        <div className="assistant-head">
          <strong>アシスタント</strong>
          <button type="button" className="ghost" onClick={() => setThreadId(crypto.randomUUID())}>新しい会話</button>
        </div>
        <PlugStrip plugs={plugs} fresh={fresh} compact />
        <ChatPanel key={threadId} threadId={threadId} plugs={plugs} suggestions={SUGGESTIONS} placeholder="困りごとを入力" />
      </aside>
    </div>
  );
}
