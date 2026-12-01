# 発表用のアニメーション (Motion Canvas)

発表ではこちらを画面共有し、→ キーで1段ずつ止めながら話す。詳しい仕組み・仕様・出典は、読む用の資料 `../reception-presentation.html` に残してある。

## 動かし方

Node.js が必要。

```sh
cd docs/presentation/talk
npm install
npm start
```

ブラウザで `http://localhost:9000` が開く (Motion Canvas の編集画面)。

- **発表する**: 右上の Video Settings タブで、Render ボタン横の選択を **Present** にして押す。各段の区切り (`step(...)`) で止まり、→ キーで進む。
- **動画に書き出す (YouTube など)**: 同じ選択を **Video (FFmpeg)** にして Render を押す。`output/` に MP4 ができる。書き出しで区切りごとに止めたくないときは、ブラウザの開発者ツールで `globalThis.TALK_AUTOPLAY = true` にしてから書き出す。

## 場面

| ファイル | 中身 |
|---|---|
| `src/scenes/01-problem.tsx` | 問いかけ。小さな AI の道具が、それぞれ画面・ログイン・LLM 接続を自前で持っている |
| `src/scenes/02-rebuild.tsx` | 同じ機能を、アプリごとに作り直している |
| `src/scenes/03-reception.tsx` | 共通の道具箱の形を、アプリ → AI → 道具箱 → ツールの順に組み立てる (ファイル名は以前の例えのまま) |
| `src/scenes/04-demo.tsx` | ライブのデモへ切り替える合図 |
| `src/scenes/05-flow.tsx` | デモの裏で起きていたこと (依頼の流れ、申請ボタンは AI を通らない、1行足すと両方のアプリで使える) |
| `src/scenes/06-teams.tsx` | ツールを作る人が書くのはツールだけ。今まで → これから (ファイル名は以前の例えのまま) |
| `src/scenes/07-ask.tsx` | 小さく試す流れと、お願い |

色・文字・字幕・区切りは `src/lib.tsx` にまとめてある。色は灰色と強調1色に絞る。

## 書き方の決まり

- 動きは実物の仕組みに合わせる。申請ボタンの要求は AI を通らない。ツール一覧の変更は、画面が2秒ごとに問い合わせて気づく (中継から画面へ押し付ける絵にしない)。
- デモ (04) より前に、「1行足すと増える」の結論や問い合わせのツールを見せない。
- 社内システムの名前や接続先は書かない (リポジトリは公開)。
