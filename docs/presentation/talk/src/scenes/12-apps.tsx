// 場面12: 検証環境にある今のアプリを、道具箱に載せるとしたら何になるか。仕分けは発表者の案で、議論の材料
// アプリと検証環境の社内の呼び名は書かず、一般的な言い方にする (リポジトリは公開。実名は口頭で言う)
import {makeScene2D, Rect, Txt} from '@motion-canvas/2d';
import {all, createRef, createRefArray, sequence, waitFor} from '@motion-canvas/core';
import {C, FONT, caption, heading, step} from '../lib';

// [列の見出し, 列の説明, [アプリ, 仕分けの理由][]]
const COLS: [string, string, [string, string][]][] = [
  ['そのまま道具に', '1つの道具 (MCP サーバー) にする', [
    ['部門情報の検索 (RAG)', '検索の道具'],
    ['Excel の検索・要約', '検索と要約の道具'],
    ['文書の OCR', '既製の API を呼ぶ道具'],
  ]],
  ['部品は足さない', 'AI への指示だけで足りる', [
    ['文書のレビュー', '専用の部品はいらない'],
  ]],
  ['道具を組み合わせる', '前処理や抽出の道具をつなぐ', [
    ['文書から表を作る', '前処理の道具'],
    ['資料から想定問答を作る', '問答の検索 + 抽出 + α'],
  ]],
  ['専用の処理が要りそう', 'ここを議論したい', [
    ['情報を集めてアイデア出し (PEST など)', '構造化の道具 + 専用の何か'],
    ['不具合の記録から教訓の帳票を作る', '手順書か、専用の処理か'],
    ['過去の回答事例を探して差分を見る', '専用の抽出。外に出せそう'],
  ]],
];

export default makeScene2D(function* (view) {
  view.fill(C.bg);
  const say = caption(view);
  heading(view, '10. 今あるアプリを道具箱で考えると (案)');
  const cols = createRefArray<Rect>();
  const whys = createRefArray<Txt>();
  const pool = createRef<Rect>();

  view.add(
    <Rect ref={pool} y={10} width={1800} height={790} radius={18} stroke={C.line} lineWidth={3} lineDash={[12, 10]} />,
  );
  COLS.forEach(([h, d, apps], i) => {
    const last = i === COLS.length - 1;
    view.add(
      <Rect ref={cols} x={-675 + i * 450} y={10} width={420} height={750} radius={16} fill={last ? C.accBg : '#fff'}
        stroke={last ? C.acc : C.line} lineWidth={3} opacity={0} layout direction={'column'} padding={22} gap={12}>
        <Txt text={h} fontSize={32} fontWeight={700} fontFamily={FONT} fill={last ? C.acc : C.ink} />
        <Txt text={d} fontSize={22} fontFamily={FONT} fill={C.mute} />
        <Rect height={6} />
        {apps.map(([a, why]) => (
          <Rect width={376} radius={12} fill={'#fff'} stroke={C.line} lineWidth={2} layout direction={'column'}
            padding={[16, 18]} gap={8}>
            <Txt text={a} fontSize={26} fontWeight={700} fontFamily={FONT} fill={C.ink} textWrap width={340} />
            <Txt ref={whys} text={'→ ' + why} fontSize={22} fontFamily={FONT} fill={last ? C.acc : C.mute} opacity={0}
              textWrap width={340} />
          </Rect>
        ))}
      </Rect>,
    );
  });

  let k = 0;
  const ranges = COLS.map(([, , apps]) => {
    const r = [k, k + apps.length];
    k += apps.length;
    return r;
  });
  const CAPS = [
    '検索・要約・OCR は、そのまま1つの道具になる',
    'レビューは、AI への指示だけで足りる。部品はいらない',
    '表の作成や想定問答は、前処理や抽出の道具を組み合わせる',
    'この3つは専用の処理が要りそう。どこに置くかを議論したい',
  ];

  yield* step('今あるアプリ');
  yield* say('検証環境にある今のアプリを、道具箱に載せるとしたら');
  yield* pool().opacity(1, 0.3);
  for (let i = 0; i < COLS.length; i++) {
    yield* step(COLS[i][0]);
    yield* all(say(CAPS[i]), cols[i].opacity(1, 0.4), sequence(0.15, ...whys.slice(ranges[i][0], ranges[i][1]).map((w) => w.opacity(1, 0.3))));
  }
  yield* step('まとめ');
  yield* say('多くはそのまま道具箱に載る。右の列をどうするかが論点');
  yield* all(...cols.slice(0, 3).map((c) => c.opacity(0.6, 0.4)));
  yield* waitFor(0.5);
});
