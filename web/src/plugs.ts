/**
 * gateway の GET /servers を定期的に読み、いま受付に登録されている MCP サーバー (部署) とツールの一覧を返す。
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
// why: 追加した直後のサーバーを強調表示しておく時間。聞き手が気づける長さにする
const NEW_MS = 10000;

/** 登録されているサーバーの一覧と、直近に追加されたサーバー ID の集合を返す。gateway が落ちていれば空。 */
export function usePlugs(): { plugs: Plug[]; fresh: Set<string> } {
  const [plugs, setPlugs] = useState<Plug[]>([]);
  const [fresh, setFresh] = useState<Set<string>>(new Set());
  const known = useRef<Set<string> | null>(null);

  useEffect(() => {
    let alive = true;
    let timer: ReturnType<typeof setTimeout> | undefined;
    // サーバー ID ごとに、強調を外す予約の取り消し関数を 1 つだけ持つ
    const unmarks = new Map<string, () => void>();

    const unmark = (id: string) => {
      unmarks.get(id)?.();
      unmarks.delete(id);
      setFresh((s) => { const n = new Set(s); n.delete(id); return n; });
    };
    const mark = (id: string) => {
      unmarks.get(id)?.();
      setFresh((s) => new Set(s).add(id));
      unmarks.set(id, unmarkAfterSeen(() => unmark(id)));
    };

    // why: 前の要求が終わってから次を予約し、応答が遅れても要求が積み重なったり古い一覧で上書きされたりしないようにする
    const tick = async () => {
      try {
        const res = await fetch(`${GATEWAY}/servers`, { signal: AbortSignal.timeout(POLL_MS * 2) });
        const next = (await res.json()) as Plug[];
        if (!alive) return;
        const ids = new Set(next.map((p) => p.serverId));
        if (known.current) for (const id of ids) if (!known.current.has(id)) mark(id);
        known.current = ids;
        setPlugs(next);
      } catch {
        if (alive) setPlugs([]);
      }
      if (alive) timer = setTimeout(() => void tick(), POLL_MS);
    };
    void tick();

    return () => {
      alive = false;
      clearTimeout(timer);
      for (const cancel of unmarks.values()) cancel();
    };
  }, []);

  return { plugs, fresh };
}

/**
 * why: 発表者が別タブで操作している間に強調が消えないよう、タブが表示されてから NEW_MS 後に外す。
 * 背景タブで検知した場合は、表示に切り替わった時点から数える。戻り値は予約の取り消し関数。
 */
function unmarkAfterSeen(unmark: () => void): () => void {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const onVisible = () => {
    if (document.visibilityState !== "visible") return;
    document.removeEventListener("visibilitychange", onVisible);
    timer = setTimeout(unmark, NEW_MS);
  };
  if (document.visibilityState === "visible") timer = setTimeout(unmark, NEW_MS);
  else document.addEventListener("visibilitychange", onVisible);
  return () => {
    clearTimeout(timer);
    document.removeEventListener("visibilitychange", onVisible);
  };
}

/** ツール名 → 表示名 (例: draft_request → 「申請の下書き」) と、そのツールを持つサーバーの表示名。 */
export function describeTool(plugs: Plug[], name: string): { title: string; plug?: Plug } {
  for (const p of plugs) {
    const t = p.tools.find((x) => x.name === name);
    if (t) return { title: t.title, plug: p };
  }
  return { title: name };
}
