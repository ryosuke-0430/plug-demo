/**
 * 申請・承認の MCP サーバー。エージェントが下書きを作ると申請フォームの画面部品が出て、
 * 利用者がフォームの「申請する」を押すと app 専用ツール submit_request が呼ばれる。
 */
import { z } from "zod";
import { registerAppResource, registerAppTool, RESOURCE_MIME_TYPE } from "@modelcontextprotocol/ext-apps/server";
import { bundleViewHtml, newId, serveMcp } from "../shared/serve.js";

const PORT = Number(process.env.APPROVAL_MCP_PORT ?? 3101);
const VIEW_URI = "ui://approval/form.html";

const html = await bundleViewHtml(
  new URL("./view.ts", import.meta.url),
  `<h2>申請フォーム</h2><form id="f">
<label>種別</label><select name="kind"><option>経費精算</option><option>出張申請</option><option>備品購入</option></select>
<label>件名</label><input name="title" required>
<label>金額(円)</label><input name="amount" type="number" min="0">
<label>理由</label><textarea name="reason" rows="2"></textarea>
<button type="submit">申請する</button></form><p id="status" class="muted"></p>`,
);

serveMcp("approval", PORT, (server) => {
  registerAppTool(
    server,
    "draft_request",
    {
      title: "申請の下書き",
      description: "経費精算・出張・備品購入などの社内申請の下書きを作り、利用者に申請フォームを表示する。申請の確定は利用者がフォームで行う。",
      inputSchema: z.object({
        kind: z.enum(["経費精算", "出張申請", "備品購入"]).describe("申請の種別"),
        title: z.string().describe("件名"),
        amount: z.number().optional().describe("金額(円)"),
        reason: z.string().optional().describe("申請理由"),
      }),
      _meta: { ui: { resourceUri: VIEW_URI } },
    },
    async (args) => ({
      content: [{ type: "text", text: `申請フォームを表示しました。利用者が内容を確認して申請します: ${JSON.stringify(args)}` }],
      structuredContent: args,
    }),
  );

  registerAppTool(
    server,
    "submit_request",
    {
      title: "申請の確定",
      description: "申請フォームから送信された申請を受け付ける。",
      inputSchema: z.object({ kind: z.string(), title: z.string(), amount: z.number().optional(), reason: z.string().optional() }),
      // why: 確定は利用者のボタン操作に限り、モデルからは呼べないようにする (MCP Apps の visibility)
      _meta: { ui: { resourceUri: VIEW_URI, visibility: ["app"] } },
    },
    async (args) => {
      const id = newId("REQ");
      return { content: [{ type: "text", text: `申請を受け付けました。申請番号 ${id}(${args.kind}「${args.title}」)` }], structuredContent: { id, ...args } };
    },
  );

  registerAppResource(server, "申請フォーム", VIEW_URI, { mimeType: RESOURCE_MIME_TYPE }, async () => ({
    contents: [{ uri: VIEW_URI, mimeType: RESOURCE_MIME_TYPE, text: html }],
  }));
});
