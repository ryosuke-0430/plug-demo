/**
 * 社内問い合わせ (ヘルプデスク) の模擬 MCP サーバー。FAQ と問い合わせはメモリ上の固定データで、実システムには接続しない。
 * search_faq が FAQ の回答カードの画面部品を出し、解決しなければ「担当者に問い合わせる」で app 専用ツール create_ticket が呼ばれる。
 * デモでは起動だけしておき、gateway/mcp-servers.json に 1 行足してツールを加える。
 */
import { z } from "zod";
import { registerAppResource, registerAppTool, RESOURCE_MIME_TYPE } from "@modelcontextprotocol/ext-apps/server";
import { bundleViewHtml, newId, serveMcp } from "../shared/serve.js";

const PORT = Number(process.env.HELPDESK_MCP_PORT ?? 3103);
const VIEW_URI = "ui://helpdesk/answer.html";

type Faq = { id: string; category: string; question: string; answer: string; keywords: string[] };

const FAQS: Faq[] = [
  { id: "IT-01", category: "IT", question: "パスワードを忘れた", answer: "社内ポータルの「パスワード再設定」から、登録済みの携帯番号で再設定できます。", keywords: ["パスワード", "ログイン", "忘れ", "ロック"] },
  { id: "IT-02", category: "IT", question: "VPN につながらない", answer: "VPN クライアントを最新版に更新し、再起動してから接続し直してください。", keywords: ["vpn", "リモート", "在宅", "つながらない", "接続"] },
  { id: "IT-03", category: "IT", question: "PC が重い・壊れた", answer: "再起動で改善しない場合は、代替機を貸し出します。担当者に問い合わせてください。", keywords: ["pc", "パソコン", "重い", "壊れ", "故障"] },
  { id: "GA-01", category: "総務", question: "名刺を追加で作りたい", answer: "総務ポータルの名刺申請から依頼できます。納品まで約5営業日です。", keywords: ["名刺"] },
  { id: "HR-01", category: "人事", question: "有給休暇の残日数を知りたい", answer: "勤怠システムの「休暇残高」画面で確認できます。", keywords: ["有給", "休暇", "休み"] },
];

const html = await bundleViewHtml(
  new URL("./view.ts", import.meta.url),
  `<h2>問い合わせ</h2><p id="q" class="muted"></p><div id="list"></div>
<button id="ticket">解決しないので担当者に問い合わせる</button><p id="status" class="muted"></p>`,
);

serveMcp("helpdesk", PORT, (server) => {
  registerAppTool(
    server,
    "search_faq",
    {
      title: "社内FAQの検索",
      description: "IT・総務・人事の困りごとについて社内FAQを探し、回答を利用者に表示する。解決しなければ利用者が画面から担当者へ問い合わせる。",
      inputSchema: z.object({ question: z.string().describe("利用者の困りごと (原文に近い形で)") }),
      _meta: { ui: { resourceUri: VIEW_URI } },
    },
    async ({ question }) => {
      const q = question.toLowerCase();
      const hits = FAQS.filter((f) => f.keywords.some((k) => q.includes(k)));
      const summary = hits.map((f) => `${f.question}: ${f.answer}`).join(" / ") || "該当するFAQはありません";
      return {
        content: [{ type: "text", text: `FAQの検索結果を表示しました。${summary}` }],
        structuredContent: { question, faqs: hits },
      };
    },
  );

  registerAppTool(
    server,
    "create_ticket",
    {
      title: "問い合わせの起票",
      description: "FAQで解決しなかった困りごとを担当者への問い合わせとして起票する。",
      inputSchema: z.object({ question: z.string(), category: z.string().optional() }),
      // why: 起票は利用者のボタン操作に限り、モデルからは呼べないようにする (MCP Apps の visibility)
      _meta: { ui: { resourceUri: VIEW_URI, visibility: ["app"] } },
    },
    async ({ question, category }) => {
      const id = newId("INQ");
      return {
        content: [{ type: "text", text: `担当者に問い合わせました。受付番号 ${id}(${category ?? "その他"})。回答は担当者から届きます。` }],
        structuredContent: { id, question, category },
      };
    },
  );

  registerAppResource(server, "FAQの回答", VIEW_URI, { mimeType: RESOURCE_MIME_TYPE }, async () => ({
    contents: [{ uri: VIEW_URI, mimeType: RESOURCE_MIME_TYPE, text: html }],
  }));
});
