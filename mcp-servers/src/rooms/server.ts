/**
 * 会議室予約の模擬 MCP サーバー。会議室と予約はメモリ上の固定データで、再起動すると予約は消える。
 * search_rooms が空き部屋のカード一覧の画面部品を出し、カードの「予約する」で app 専用ツール book_room が呼ばれる。
 */
import { z } from "zod";
import { registerAppResource, registerAppTool, RESOURCE_MIME_TYPE } from "@modelcontextprotocol/ext-apps/server";
import { bundleViewHtml, newId, serveMcp } from "../shared/serve.js";

const PORT = Number(process.env.ROOMS_MCP_PORT ?? 3102);
const VIEW_URI = "ui://rooms/list.html";

type Room = { id: string; name: string; floor: string; capacity: number; equipment: string[] };
type Booking = { id: string; roomId: string; date: string; start: string; end: string; title: string };

const ROOMS: Room[] = [
  { id: "A301", name: "会議室A", floor: "3F", capacity: 4, equipment: ["モニター"] },
  { id: "B302", name: "会議室B", floor: "3F", capacity: 8, equipment: ["モニター", "Web会議"] },
  { id: "C501", name: "大会議室", floor: "5F", capacity: 20, equipment: ["プロジェクター", "Web会議", "マイク"] },
  { id: "D502", name: "集中ブース", floor: "5F", capacity: 1, equipment: ["Web会議"] },
];
const bookings: Booking[] = [];

const overlaps = (b: Booking, date: string, start: string, end: string): boolean =>
  b.date === date && b.start < end && start < b.end;

const slot = {
  date: z.string().describe("日付 (YYYY-MM-DD)"),
  start: z.string().describe("開始時刻 (HH:MM、24時間表記)"),
  end: z.string().describe("終了時刻 (HH:MM、24時間表記)"),
};

const html = await bundleViewHtml(
  new URL("./view.ts", import.meta.url),
  `<h2>空き会議室</h2><p id="cond" class="muted"></p><div id="list"></div><p id="status" class="muted"></p>`,
);

serveMcp("rooms", PORT, (server) => {
  registerAppTool(
    server,
    "search_rooms",
    {
      title: "空き会議室の検索",
      description: "日時と人数から空いている会議室を探し、利用者に候補の一覧を表示する。予約の確定は利用者が一覧で行う。",
      inputSchema: z.object({ ...slot, attendees: z.number().int().min(1).describe("参加人数") }),
      _meta: { ui: { resourceUri: VIEW_URI } },
    },
    async (args) => {
      const rooms = ROOMS.filter(
        (r) => r.capacity >= args.attendees && !bookings.some((b) => b.roomId === r.id && overlaps(b, args.date, args.start, args.end)),
      );
      const names = rooms.map((r) => r.name).join("、") || "なし";
      return {
        content: [{ type: "text", text: `空き会議室の候補を表示しました(${names})。利用者が一覧から予約します。` }],
        structuredContent: { ...args, rooms },
      };
    },
  );

  registerAppTool(
    server,
    "book_room",
    {
      title: "会議室の予約",
      description: "空き会議室の一覧で選ばれた会議室を予約する。",
      inputSchema: z.object({ ...slot, roomId: z.string(), title: z.string().optional() }),
      // why: 予約の確定は利用者のボタン操作に限り、モデルからは呼べないようにする (MCP Apps の visibility)
      _meta: { ui: { resourceUri: VIEW_URI, visibility: ["app"] } },
    },
    async (args) => {
      const room = ROOMS.find((r) => r.id === args.roomId);
      if (!room) return { content: [{ type: "text", text: `会議室 ${args.roomId} は存在しません。` }], isError: true };
      if (bookings.some((b) => b.roomId === room.id && overlaps(b, args.date, args.start, args.end)))
        return { content: [{ type: "text", text: `${room.name} はその時間すでに予約されています。` }], isError: true };
      const booking: Booking = { id: newId("RSV"), roomId: room.id, date: args.date, start: args.start, end: args.end, title: args.title ?? "打ち合わせ" };
      bookings.push(booking);
      return {
        content: [{ type: "text", text: `予約しました。予約番号 ${booking.id}(${room.name} ${args.date} ${args.start}-${args.end})` }],
        structuredContent: booking,
      };
    },
  );

  registerAppResource(server, "空き会議室の一覧", VIEW_URI, { mimeType: RESOURCE_MIME_TYPE }, async () => ({
    contents: [{ uri: VIEW_URI, mimeType: RESOURCE_MIME_TYPE, text: html }],
  }));
});
