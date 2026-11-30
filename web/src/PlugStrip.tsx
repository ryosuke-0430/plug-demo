/**
 * 受付の部署一覧の表示。gateway に登録されている MCP サーバー (部署) ごとに、担当チームとツールを並べる。
 * 2 つのアプリ (App.tsx, Portal.tsx) が同じものを表示し、追加した部署が両方に届くことを見せる。
 */
import type { Plug } from "./plugs";
import "./components.css";

export function PlugStrip({ plugs, fresh, compact = false }: { plugs: Plug[]; fresh: Set<string>; compact?: boolean }) {
  return (
    <section className={`strip${compact ? " compact" : ""}`} aria-label="受付の部署一覧">
      <div className="strip-head">
        <span className="strip-title">受付の部署一覧</span>
        <span className="muted">gateway/mcp-servers.json に 1 行足すと、ここに部署が加わります</span>
      </div>
      <ul>
        {plugs.length === 0 && <li className="plug off">部署が登録されていません</li>}
        {plugs.map((p) => (
          <li key={p.serverId} className={`plug${p.online ? "" : " off"}${fresh.has(p.serverId) ? " fresh" : ""}`}>
            <span className="plug-dot" aria-hidden />
            <strong>{p.label ?? p.serverId}</strong>
            {p.owner && <span className="muted">{p.owner}</span>}
            {fresh.has(p.serverId) && <span className="badge">加わりました</span>}
            {!p.online && <span className="muted">応答なし</span>}
            {!compact && p.online && (
              <span className="plug-tools">{p.tools.map((t) => t.title).join(" ・ ")}</span>
            )}
          </li>
        ))}
        {/* why: 次に加わるのは聞き手のチームの窓口、という呼びかけ (発表の「お願い」) につなげる */}
        <li className="plug slot">＋ あなたのチームの窓口</li>
      </ul>
    </section>
  );
}
