/**
 * FAQ の回答の画面部品 (MCP Apps View)。search_faq の結果をカードで並べ、
 * 「担当者に問い合わせる」で create_ticket をホスト経由で呼ぶ。server.ts が HTML に束ねる。
 */
import { App } from "@modelcontextprotocol/ext-apps";

type Faq = { id: string; category: string; question: string; answer: string };
type SearchResult = { question: string; faqs: Faq[] };

const q = document.getElementById("q") as HTMLParagraphElement;
const list = document.getElementById("list") as HTMLDivElement;
const ticket = document.getElementById("ticket") as HTMLButtonElement;
const status = document.getElementById("status") as HTMLParagraphElement;
const app = new App({ name: "helpdesk-answer", version: "0.1.0" });
let current: SearchResult | undefined;

app.ontoolresult = (result) => {
  current = result.structuredContent as SearchResult | undefined;
  if (!current) return;
  q.textContent = `「${current.question}」`;
  list.replaceChildren();
  if (current.faqs.length === 0) list.textContent = "該当するFAQは見つかりませんでした。";
  for (const f of current.faqs) {
    const el = document.createElement("div");
    el.className = "card";
    el.innerHTML = `<strong></strong> <span class="muted"></span><div></div>`;
    el.querySelector("strong")!.textContent = f.question;
    el.querySelector("span")!.textContent = f.category;
    el.querySelector("div")!.textContent = f.answer;
    list.append(el);
  }
};

ticket.addEventListener("click", async () => {
  if (!current) return;
  ticket.disabled = true;
  status.textContent = "送信中…";
  try {
    const res = await app.callServerTool({
      name: "create_ticket",
      arguments: { question: current.question, ...(current.faqs[0] ? { category: current.faqs[0].category } : {}) },
    });
    const text = res.content?.find((c) => c.type === "text");
    status.textContent = text && "text" in text ? text.text : "問い合わせました";
    status.className = "done";
  } catch (err) {
    status.textContent = `送信に失敗しました: ${String(err)}`;
    ticket.disabled = false;
  }
});

void app.connect();
