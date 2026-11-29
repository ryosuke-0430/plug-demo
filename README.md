# plug-demo

社内共有会「AIアプリに“総合受付”を」のデモ。
見た目の違う 2 つのアプリ (社内アシスタント・業務ポータル) が、同じ MAF のエージェント (受付) と同じ部署一覧を共有する。
各チームが作った MCP サーバー (部署) を設定に 1 行足して加えると、画面のコードを変えずに両方のアプリで使えるようになる。

## 構成

```
[社内アシスタント] ┐                                         ┌ 申請        (mcp-servers:3101) 経理チーム想定
                   ├─ AG-UI ─ gateway ─ AG-UI ─ MAF agent    ├ 会議室予約  (mcp-servers:3102) 総務チーム想定
[業務ポータル]     ┘   (3000) MCP Apps middleware  (8888)    └ 問い合わせ  (mcp-servers:3103) 情報システム部想定
   web (5173)                    └─ MCP ─────────────────────┘   ※ gateway/mcp-servers.json に書いたものだけが部署になる
```

| 例え (総合受付と各部署) | 実体 | 場所 |
|---|---|---|
| 入口 (本館・別館など) | 画面。TanStack AI の `useChat` | `web/` (`index.html` と `portal.html`) |
| 入口と受付の取り次ぎのルール | AG-UI プロトコル | 画面 ⇔ gateway ⇔ agent |
| 受付係 (用件を聞いて担当部署を判断する) | MAF のエージェントと LLM | `agent/` |
| 受付の部署一覧 | MCP Apps middleware と `mcp-servers.json` | `gateway/` |
| 各部署 | MCP サーバーのツール | `mcp-servers/src/<機能>/server.ts` |
| 部署が窓口で渡す申込用紙 | MCP Apps の画面部品 | `mcp-servers/src/<機能>/view.ts` |
| 申込用紙に本人がはんこを押す | 確定ボタン (`visibility: ["app"]` のツール) | 各 `view.ts` |

申請・会議室予約・問い合わせはすべて模擬で、データはメモリ上の固定値。実システムには接続しない。

## 準備 (初回だけ)

- Node.js 24 以上、uv、PowerShell
- 依存を入れる

  ```powershell
  cd mcp-servers; npm install; cd ..
  cd gateway; npm install; cd ..
  cd web; npm install; cd ..
  cd agent; uv sync; cd ..
  ```

- `.env.example` をリポジトリ直下に `.env` として複製し、LLM の接続先を書く

  | `LLM_PROVIDER` | 使う変数 | 用途 |
  |---|---|---|
  | `foundry` | `AZURE_OPENAI_ENDPOINT` `AZURE_OPENAI_DEPLOYMENT_NAME` `AZURE_OPENAI_API_KEY` (空なら `az login` の認証) | テスト環境 |
  | `gateway` | `LLM_BASE_URL` `LLM_API_KEY` `LLM_MODEL` (必要なら `HTTPS_PROXY`) | OpenAI 互換の社内ゲートウェイ |

  接続先の切り替えは `.env` だけで、コードは変えない。

## 起動

```powershell
powershell -ExecutionPolicy Bypass -File scripts/start-demo.ps1
```

6 つのウィンドウが開く。すべて起動したら次を開く。

- 社内アシスタント: http://127.0.0.1:5173/
- 業務ポータル: http://127.0.0.1:5173/portal.html

止めるときは各ウィンドウを閉じる。エージェントは起動日を「今日」として扱うため、日をまたいだら再起動する。

gateway を `GATEWAY_DEBUG=1` 付きで起動すると、エージェントへ送る本文を記録する (診断用。会話本文が出るので発表中は使わない)。

## 部署を加える・外す

`gateway/mcp-servers.json` に 1 行足して保存すると、再起動なしで両方のアプリの部署一覧に現れる。

```json
{ "serverId": "helpdesk", "url": "http://127.0.0.1:3103/mcp", "label": "問い合わせ", "owner": "情報システム部" }
```

行を消せば外れる。編集途中で JSON が壊れていても、gateway は直前の正しい設定で動き続ける。

## 新しい機能 (MCP サーバー) を作るには

`mcp-servers/src/rooms/` を複製するのが早い。

1. `server.ts` でツールを `registerAppTool` で登録し、`_meta.ui.resourceUri` に画面部品の URI を書く
2. 利用者のボタン操作でだけ呼ぶツール (確定など) は `_meta.ui.visibility: ["app"]` にする
3. `view.ts` で `App` を作り、`ontoolresult` で表示、`callServerTool` でボタン操作を送る
4. `mcp-servers/package.json` に起動スクリプトを足し、`mcp-servers.json` に 1 行足す

画面 (`web/`)・gateway・エージェントは変更しない。

## デモの台本

[docs/demo-script.md](docs/demo-script.md)

発表資料は [docs/presentation/reception-presentation.html](docs/presentation/reception-presentation.html)、時間配分などの発表者用メモは [docs/presentation/speaker-notes.md](docs/presentation/speaker-notes.md)。 発表の前提と進め方は [docs/presentation/brief.md](docs/presentation/brief.md)、資料のソースと組み立て方は [docs/presentation/src/](docs/presentation/src/README.md)。
