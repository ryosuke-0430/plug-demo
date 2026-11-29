/**
 * 空き会議室の一覧の画面部品 (MCP Apps View)。search_rooms の結果をカードで並べ、
 * 「予約する」で book_room をホスト経由で呼ぶ。server.ts が HTML に束ねる。
 */
import { App } from "@modelcontextprotocol/ext-apps";

type Room = { id: string; name: string; floor: string; capacity: number; equipment: string[] };
type SearchResult = { date: string; start: string; end: string; attendees: number; rooms: Room[] };

const cond = document.getElementById("cond") as HTMLParagraphElement;
const list = document.getElementById("list") as HTMLDivElement;
const status = document.getElementById("status") as HTMLParagraphElement;
const app = new App({ name: "rooms-list", version: "0.1.0" });

app.ontoolresult = (result) => {
  const r = result.structuredContent as SearchResult | undefined;
  if (!r) return;
  cond.textContent = `${r.date} ${r.start}-${r.end} ・ ${r.attendees}名`;
  list.replaceChildren();
  if (r.rooms.length === 0) list.textContent = "条件に合う空き会議室はありません。";
  for (const room of r.rooms) list.append(card(room, r));
};

function card(room: Room, r: SearchResult): HTMLElement {
  const el = document.createElement("div");
  el.className = "card";
  el.innerHTML = `<strong></strong> <span class="muted"></span><div class="muted"></div>`;
  el.querySelector("strong")!.textContent = room.name;
  el.querySelector("span")!.textContent = `${room.floor} ・ ${room.capacity}名`;
  el.querySelector("div")!.textContent = room.equipment.join(" / ");
  const btn = document.createElement("button");
  btn.textContent = "予約する";
  btn.addEventListener("click", () => void book(room, r));
  el.append(btn);
  return el;
}

async function book(room: Room, r: SearchResult): Promise<void> {
  for (const b of list.querySelectorAll("button")) b.disabled = true;
  status.textContent = "予約中…";
  status.className = "muted";
  try {
    const res = await app.callServerTool({ name: "book_room", arguments: { roomId: room.id, date: r.date, start: r.start, end: r.end } });
    const text = res.content?.find((c) => c.type === "text");
    status.textContent = text && "text" in text ? text.text : "予約しました";
    status.className = res.isError ? "muted" : "done";
    if (res.isError) for (const b of list.querySelectorAll("button")) b.disabled = false;
  } catch (err) {
    status.textContent = `予約に失敗しました: ${String(err)}`;
    for (const b of list.querySelectorAll("button")) b.disabled = false;
  }
}

void app.connect();
