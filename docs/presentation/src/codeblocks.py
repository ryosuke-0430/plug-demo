"""資料のコードブロックを、画面幅に収まる形へ差し替える (中身は html.escape して入れる)。"""
import glob
import html
import os
import re
import sys

deck = sys.argv[1]

BLOCKS = {
"[\n  { \"serverId\": \"approval\"": '''[
  { "serverId": "approval", "url": "http://127.0.0.1:3101/mcp",
    "label": "申請", "owner": "経理チーム" },
  { "serverId": "rooms", "url": "http://127.0.0.1:3102/mcp",
    "label": "会議室予約", "owner": "総務チーム" },
  { "serverId": "helpdesk", "url": "http://127.0.0.1:3103/mcp",
    "label": "問い合わせ", "owner": "情報システム部" }
]''',
"// 画面 → 中継サーバー: POST /agent": '''// 画面 → 中継サーバー: POST /agent
// Content-Type: application/json / Accept: text/event-stream
{
  // 会話の ID。同じ会話の間は変わらない
  "threadId": "thread-demo",
  // この依頼 (実行) の ID。依頼ごとに新しくする
  "runId": "run-1",
  // 会話の履歴すべて。エージェントは完全な履歴として扱う
  "messages": [
    { "id": "m1", "role": "user",
      "content": "来週の大阪出張を申請したい。交通費は3万円くらい" }
  ],
  // 画面側で実行するツール (今回は空。部署のツールは中継部品が足す)
  "tools": [],
  // モデルに渡したい補足情報 (説明と値の組)
  "context": [],
  // 画面とエージェントで共有する状態の初期値
  "state": {},
  // アプリ独自の値。規格は中身を解釈せずに素通しする
  "forwardedProps": {}
}''',
"// 中継サーバー → 画面: text/event-stream": '''// 中継サーバー → 画面: text/event-stream (data: の1行が1イベント)
data: {"type":"RUN_STARTED","threadId":"thread-demo","runId":"run-1"}
data: {"type":"TEXT_MESSAGE_START","messageId":"02d9…","role":"assistant"}
data: {"type":"TOOL_CALL_START","toolCallId":"call_6tkD…",
       "toolCallName":"draft_request"}
// 引数の JSON が44個に分かれて届く
data: {"type":"TOOL_CALL_ARGS","toolCallId":"call_6tkD…","delta":"{\\""}
// MAF が付けるトークン数
data: {"type":"CUSTOM","name":"usage",
       "value":{"input_token_count":549,"output_token_count":57,…}}
data: {"type":"TOOL_CALL_END","toolCallId":"call_6tkD…"}
data: {"type":"TEXT_MESSAGE_END","messageId":"02d9…"}
data: {"type":"MESSAGES_SNAPSHOT","messages":[…]}
// 中継部品が部署を呼んだ結果
data: {"type":"TOOL_CALL_RESULT","toolCallId":"call_6tkD…",
       "content":"{\\"content\\":[{\\"type\\":\\"text\\",…"}
// 画面部品を出す指示
data: {"type":"ACTIVITY_SNAPSHOT","activityType":"mcp-apps",
       "content":{"resourceUri":"ui://approval/form.html","serverId":"approval",
                  "toolInput":{"kind":"出張申請","amount":30000,…}}}
data: {"type":"TEXT_MESSAGE_START","messageId":"9f95…","role":"assistant"}
// 返答の文章が65個に分かれて届く
data: {"type":"TEXT_MESSAGE_CONTENT","messageId":"9f95…","delta":"出"}
data: {"type":"CUSTOM","name":"usage",
       "value":{"input_token_count":739,"output_token_count":68,…}}
data: {"type":"TEXT_MESSAGE_END","messageId":"9f95…"}
data: {"type":"MESSAGES_SNAPSHOT","messages":[…]}
data: {"type":"RUN_FINISHED","threadId":"thread-demo","runId":"run-1"}''',
"// 中継部品 → 会議室の部署: tools/list": '''// 中継部品 → 会議室の部署: tools/list の応答 (抜粋)
[
  {
    "name": "search_rooms",
    "title": "空き会議室の検索",
    "description": "日時と人数から空いている会議室を探し、利用者に候補の一覧を
                    表示する。予約の確定は利用者が一覧で行う。",
    "inputSchema": { "type": "object",
                     "required": ["date", "start", "end", "attendees"], … },
    // このツールの結果は、この画面部品で表示する
    "_meta": { "ui": { "resourceUri": "ui://rooms/list.html" } }
  },
  {
    "name": "book_room",
    "title": "会議室の予約",
    // 画面部品からだけ呼べる。AI のツール一覧には出ない
    "_meta": { "ui": { "resourceUri": "ui://rooms/list.html",
                       "visibility": ["app"] } }
  }
]''',
"# agent/src/plug_demo_agent/app.py": '''# agent/src/plug_demo_agent/app.py (抜粋)
from agent_framework import Agent
from agent_framework_ag_ui import add_agent_framework_fastapi_endpoint
from fastapi import FastAPI

def build_instructions(today: date) -> str:
    # 受付係への業務説明。「明日」「金曜」を日付に直せるよう、起動日を入れる
    return f"""あなたは社内の業務アシスタントです。日本語で、3〜5行以内で簡潔に答えます。
今日は {today.isoformat()} ({WEEKDAYS[today.weekday()]}曜日) です。
利用者の依頼に合うツールがあれば、毎回必ずツールを使ってください。…"""

# ツールはここで1つも渡さない。部署のツールは中継部品が依頼ごとに渡してくる
agent = Agent(
    name="office-assistant",
    instructions=build_instructions(date.today()),
    client=create_chat_client(),   # LLM の接続先は llm.py が .env で決める
)

app = FastAPI(title="plug-demo agent")
# AG-UI の口として公開 (POST / で RunAgentInput を受け、SSE でイベントを返す)
add_agent_framework_fastapi_endpoint(app, agent, "/", single_user=True)''',
"# agent/src/plug_demo_agent/llm.py": '''# agent/src/plug_demo_agent/llm.py (抜粋)
# 試験環境と本番の LLM を .env だけで切り替える (困りごと D)
def create_chat_client() -> OpenAIChatCompletionClient:
    provider = os.environ.get("LLM_PROVIDER", "foundry")
    if provider == "foundry":
        # 試験: Azure (Foundry)。キーがなければ az login の認証を使う
        ...
        return OpenAIChatCompletionClient(
            model=model, azure_endpoint=endpoint, api_key=api_key)
    if provider == "gateway":
        # 本番: OpenAI 互換の社内ゲートウェイ
        return OpenAIChatCompletionClient(
            model=os.environ["LLM_MODEL"],
            base_url=os.environ["LLM_BASE_URL"],
            api_key=os.environ["LLM_API_KEY"])''',
"// gateway/server.ts": '''// gateway/server.ts (抜粋)
// why: middleware は続きの run の履歴を next エージェントの messages から組み立てる。
// 空のまま渡すと利用者の発話が抜け、tool_calls の直後に tool が来ない履歴になり
// LLM が 400 を返す
const agent = new HttpAgent({
  url: AGENT_URL, threadId: input.threadId, initialMessages: input.messages,
});
const sub = middleware.run(input, agent).subscribe({
  next: (event) => res.write(encoder.encodeSSE(event)),  // イベントを SSE で画面へ
  error: fail,              // 例外は固定文と照合 ID だけを画面に返す
  complete: () => res.end(),
});''',
"// web/src/ChatPanel.tsx": '''// web/src/ChatPanel.tsx (抜粋)
// どの部署の画面部品も、この1か所で同じように表示する
const { messages, sendMessage, isLoading, error } = useChat({
  threadId,                                               // 会話の ID
  connection: fetchServerSentEvents(`${GATEWAY}/agent`),  // AG-UI を SSE で受ける
});

{m.parts.map((p, i) => {
  // 文章
  if (p.type === "text") return p.content ? <p key={i}>{p.content}</p> : null;
  // 「申請の下書き を使いました」 (ツール名を部署一覧の表示名に引き当てる)
  if (p.type === "tool-call") {
    const { title, plug } = describeTool(plugs, p.name);
    return (
      <div key={i} className="tool">
        「{plug?.label ?? "機能"}」の {title} を使いました
      </div>
    );
  }
  // 中継部品の ACTIVITY_SNAPSHOT → 画面部品を iframe で表示
  if (p.type === "activity" && p.activityType === "mcp-apps") {
    const content = p.content as unknown as McpAppsContent;
    return <McpAppView key={i} content={content} label={…} />;
  }
  return null;
})}''',
"// mcp-servers/src/rooms/server.ts": '''// mcp-servers/src/rooms/server.ts (抜粋)
import { registerAppResource, registerAppTool, RESOURCE_MIME_TYPE }
  from "@modelcontextprotocol/ext-apps/server";

const VIEW_URI = "ui://rooms/list.html";   // この部署の申込用紙 (画面部品) の住所

serveMcp("rooms", PORT, (server) => {
  // AI が呼ぶツール: 空き会議室を探し、結果を画面部品で見せる
  registerAppTool(server, "search_rooms", {
    title: "空き会議室の検索",
    description: "日時と人数から空いている会議室を探し、利用者に候補の一覧を表示する。"
      + "予約の確定は利用者が一覧で行う。",
    inputSchema: z.object({
      ...slot, attendees: z.number().int().min(1).describe("参加人数"),
    }),
    _meta: { ui: { resourceUri: VIEW_URI } },   // 結果はこの画面部品で表示する
  }, async (args) => {
    // 人数が入り、時間が重なる予約のない部屋
    const rooms = ROOMS.filter((r) => r.capacity >= args.attendees
      && !bookings.some((b) => b.roomId === r.id
        && overlaps(b, args.date, args.start, args.end)));
    const names = rooms.map((r) => r.name).join("、") || "なし";
    return {
      // AI が読む文章
      content: [{ type: "text", text: `空き会議室の候補を表示しました(${names})。…` }],
      // 画面部品が読む構造化データ
      structuredContent: { ...args, rooms },
    };
  });

  // ボタンだけが呼ぶツール: 予約の確定 (本人のはんこ)
  registerAppTool(server, "book_room", {
    title: "会議室の予約",
    description: "空き会議室の一覧で選ばれた会議室を予約する。",
    inputSchema: z.object({ ...slot, roomId: z.string(), title: z.string().optional() }),
    // AI のツール一覧に出さない
    _meta: { ui: { resourceUri: VIEW_URI, visibility: ["app"] } },
  }, async (args) => { /* 重複を確かめて予約し、予約番号を返す */ });

  // 画面部品の HTML を ui:// のリソースとして配る
  registerAppResource(server, "空き会議室の一覧", VIEW_URI,
    { mimeType: RESOURCE_MIME_TYPE },
    async () => ({
      contents: [{ uri: VIEW_URI, mimeType: RESOURCE_MIME_TYPE, text: html }],
    }));
});''',
"// mcp-servers/src/rooms/view.ts": '''// mcp-servers/src/rooms/view.ts (抜粋・ボタンの無効化やエラー処理は省略)
// iframe の中で動く画面部品
import { App } from "@modelcontextprotocol/ext-apps";

const app = new App({ name: "rooms-list", version: "0.1.0" });

// ホストからツールの結果が届いたら一覧を描く
app.ontoolresult = (result) => {
  const r = result.structuredContent as SearchResult;
  for (const room of r.rooms) list.append(card(room, r));
};

// 「予約する」が押されたら、ホスト (と中継サーバー) 経由で部署のツールを呼ぶ
async function book(room: Room, r: SearchResult) {
  const res = await app.callServerTool({
    name: "book_room",
    arguments: { roomId: room.id, date: r.date, start: r.start, end: r.end },
  });
  const text = res.content?.find((c) => c.type === "text");
  status.textContent = text && "text" in text ? text.text : "予約しました";
}

void app.connect();   // ui/initialize からのやり取りを始める''',
}

pre_re = re.compile(r'(<pre class="(language-[\w]+)"><code class="language-[\w]+">)(.*?)(</code></pre>)', re.S)
used = set()
for f in sorted(glob.glob(os.path.join(deck, '*.html'))):
    s = open(f, encoding='utf-8').read()
    def repl(m):
        raw = html.unescape(m.group(3))
        for key, new in BLOCKS.items():
            if raw.startswith(key):
                used.add(key)
                return m.group(1) + html.escape(new, quote=False) + m.group(4)
        return m.group(0)
    s2 = pre_re.sub(repl, s)
    if s2 != s:
        open(f, 'w', encoding='utf-8').write(s2)
missing = set(BLOCKS) - used
print('replaced', len(used), 'missing', missing)
