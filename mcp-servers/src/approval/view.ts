/**
 * 申請フォームの画面部品 (MCP Apps View)。ホストから届いたツール入力でフォームを埋め、
 * 送信時に submit_request をホスト経由で呼ぶ。server.ts が HTML に束ねる。
 */
import { App } from "@modelcontextprotocol/ext-apps";

const form = document.getElementById("f") as HTMLFormElement;
const status = document.getElementById("status") as HTMLParagraphElement;
const app = new App({ name: "approval-form", version: "0.1.0" });

app.ontoolinput = ({ arguments: args }) => {
  for (const [k, v] of Object.entries(args ?? {})) {
    const el = form.elements.namedItem(k) as HTMLInputElement | null;
    if (el && v != null) el.value = String(v);
  }
};

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  const fd = new FormData(form);
  const amount = fd.get("amount");
  const args = {
    kind: String(fd.get("kind")),
    title: String(fd.get("title")),
    ...(amount ? { amount: Number(amount) } : {}),
    reason: String(fd.get("reason") ?? ""),
  };
  (form.querySelector("button") as HTMLButtonElement).disabled = true;
  status.textContent = "送信中…";
  try {
    const r = await app.callServerTool({ name: "submit_request", arguments: args });
    const text = r.content?.find((c) => c.type === "text");
    status.textContent = text && "text" in text ? text.text : "受け付けました";
    status.className = "done";
  } catch (err) {
    status.textContent = `送信に失敗しました: ${String(err)}`;
    (form.querySelector("button") as HTMLButtonElement).disabled = false;
  }
});

void app.connect();
