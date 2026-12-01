# 発表資料のソース

作業を再開するときは、先に `../brief.md` (発表の前提と進め方) を読む。

`../reception-presentation.html` (読む用の資料) は、このフォルダの章ファイルを組み立てて作る。発表用のアニメーションは別のフォルダ `../talk/` にある。資料を直すときは、生成物ではなく `deck/` の章ファイルを編集してから組み立て直す。

| パス | 中身 |
|---|---|
| `deck/*.html` | 章ごとの本文 (ファイル名の順に連結される) |
| `template.html` | html-document スキルのひな形 (maf-learning の `.claude/skills/html-document/references/template.html` の写し) |
| `build_deck.py` | ひな形に章ファイルを差し込み、`{{IMG:名前}}` を `../img/名前.png` の base64 に置き換え、秘密区分の表示を外す |
| `swapfig.py` | 章ファイル内の図 (aria-label で指定) の SVG を別ファイルの SVG に差し替える |
| `codeblocks.py` | コードブロックを画面幅に収まる形に差し替える (中身は HTML エスケープする) |
| `tools/check.mjs` | 組み立てた資料を Edge で開き、崩れの確認と図ごとのスクリーンショット保存をする |

## 組み立て

```sh
cd docs/presentation/src
python build_deck.py template.html deck ../img ../reception-presentation.html
```

## 確認

Edge と Node.js が必要。

```sh
cd docs/presentation/src/tools
npm install
node check.mjs "<plug-demo の絶対パス>/docs/presentation/reception-presentation.html" <出力フォルダ>
```

出力される JSON では、`mermaidOk` と `imagesOk` が `true`、`svgBadViewBox` と `codeOverflow` が `0`、`replacementChars` が `false` なら問題ない。図は `fig-NN.png` を1枚ずつ目で見て、文字の重なりやはみ出しがないか確かめる。

## 書き方の決まり

デザインの考え方は、次の2つのスキルを参考にした (どちらもインストールはしていない)。

- Anthropic 公開の frontend-design スキル (https://github.com/anthropics/skills の `skills/frontend-design`)。生成物っぽく見える典型と、その避け方
- Claude Code に組み込みの artifact-design スキル

- 形式は html-document スキルに従う (SVG の幅は 820、グラデーションなし、文字サイズの下限など)。
- 図は汎用アイコンを使わず、デモの実画面 (`../img/t-*.png` などの縮小画像) や設定ファイルの実物で示す。色は灰色と強調1色に絞る。
- 時間配分は資料に載せず、`../speaker-notes.md` に書く。
