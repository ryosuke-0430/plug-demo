/**
 * gateway の GET /servers を定期的に読み、いま挿さっている MCP サーバー (コンセント) とツールの一覧を返す。
 * PlugStrip.tsx と ChatPanel.tsx (ツール名の表示名) から使う。
 */
import { useEffect, useRef, useState } from "react";
import { GATEWAY } from "./mcpProxy";

export type Plug = {
  serverId: string;
  url: string;
  label?: string;
  owner?: string;
  online: boolean;
  tools: { name: string; title: string; ui: boolean }[];
};

// why: 設定ファイルを保存してから画面に現れるまでを、発表中に待たせない程度に短くする
const POLL_MS = 2000;
// why: 挿した直後のサーバーを強調表示しておく時間。聞き手が気づける長さにする
const NEW_MS = 10000;

/** 挿さっているサーバーの一覧と、直近に挿されたサーバー ID の集合を返す。gateway が落ちていれば空。 */
export function usePlugs(): { plugs: Plug[]; fresh: Set<string> } {
  const [plugs, setPlugs] = useState<Plug[]>([]);
  const [fresh, setFresh] = useState<Set<string>>(new Set());
  const known = useRef<Set<string> | null>(null);

  useEffect(() => {
    let alive = true;
    const tick = async () => {
      try {
        const next = (await (await fetch(`${GATEWAY}/servers`)).json()) as Plug[];
        if (!alive) return;
        const ids = new Set(next.map((p) => p.serverId));
        if (known.current) {
          for (const id of ids) {
            if (known.current.has(id)) continue;
            setFresh((s) => new Set(s).add(id));
            unmarkAfterSeen(() => setFresh((s) => { const n = new Set(s); n.delete(id); return n; }));
          }
        }
        known.current = ids;
        setPlugs(next);
      } catch {
        if (alive) setPlugs([]);
      }
    };
    void tick();
    const timer = setInterval(() => void tick(), POLL_MS);
    return () => { alive = false; clearInterval(timer); };
  }, []);

  return { plugs, fresh };
}

/**
 * why: 発表者が別タブで操作している間に強調が消えないよう、タブが表示されてから NEW_MS 後に外す。
 * 背景タブで検知した場合は、表示に切り替わった時点から数える。
 */
function unmarkAfterSeen(unmark: () => void): void {
  if (document.visibilityState === "visible") {
    setTimeout(unmark, NEW_MS);
    return;
  }
  const onVisible = () => {
    if (document.visibilityState !== "visible") return;
    document.removeEventListener("visibilitychange", onVisible);
    setTimeout(unmark, NEW_MS);
  };
  document.addEventListener("visibilitychange", onVisible);
}

/** ツール名 → 表示名 (例: draft_request → 「申請の下書き」) と、そのツールを持つサーバーの表示名。 */
export function describeTool(plugs: Plug[], name: string): { title: string; plug?: Plug } {
  for (const p of plugs) {
    const t = p.tools.find((x) => x.name === name);
    if (t) return { title: t.title, plug: p };
  }
  return { title: name };
}
