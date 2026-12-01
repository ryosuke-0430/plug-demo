// 場面6: ツールを作る人が書くのはツールだけ。今まで → これから の違い
import {makeScene2D, Rect, Txt} from '@motion-canvas/2d';
import {all, createRef, createRefArray, sequence, waitFor} from '@motion-canvas/core';
import {C, FONT, T, caption, heading, step} from '../lib';

const STEPS = [
  ['道具を決める', 'AI が呼ぶツールと、人のボタンだけが呼ぶツールに分ける'],
  ['説明文を書く', 'AI は、この文を読んで使うツールを選ぶ'],
  ['画面部品を作る', '必要なときだけ。HTML 1枚'],
  ['業務につなぐ', '既存の業務システムへの接続は、作る人のコード'],
];
const ROWS = [
  ['新しい機能', 'アプリごとに作り直す', '1回作れば、どのアプリからも使える'],
  ['フォームや一覧の画面', 'アプリごとに作る', 'ツールが配る。アプリは表示するだけ'],
  ['LLM の接続先', '道具ごとに持つ', 'エージェントの1か所で切り替える'],
];

export default makeScene2D(function* (view) {
  view.fill(C.bg);
  const say = caption(view);
  heading(view, '5. ツールを作る人がすること');
  const cards = createRefArray<Rect>();
  const line = createRef<Rect>();
  const lineTxt = createRef<Txt>();
  const part1 = createRef<Rect>();
  const table = createRef<Rect>();
  const after = createRefArray<Txt>();
  const before = createRefArray<Txt>();

  view.add(
    <Rect ref={part1}>
      {STEPS.map(([h, d], i) => (
        <Rect ref={cards} x={-690 + i * 400} y={-120} width={360} height={300} radius={16} fill={'#fff'} stroke={C.line}
          lineWidth={3} opacity={0} layout direction={'column'} padding={28} gap={14}>
          <Txt text={String(i + 1)} fontSize={44} fontWeight={700} fontFamily={FONT} fill={C.acc} />
          <Txt text={h} fontSize={36} fontWeight={700} fontFamily={FONT} fill={C.ink} />
          <Txt text={d} fontSize={26} fontFamily={FONT} fill={C.mute} textWrap width={300} />
        </Rect>
      ))}
      <Rect ref={line} y={180} width={1500} height={130} radius={16} fill={C.accBg} stroke={C.acc} lineWidth={3} opacity={0}>
        <T text={'共通基盤側: 中身を確かめて、道具箱に1行足す'} size={30} bold y={-30} />
        <Txt ref={lineTxt} text={''} y={25} fontSize={30} fontFamily={'Consolas, monospace'} fill={C.acc} fontWeight={700} />
      </Rect>
    </Rect>,
  );

  view.add(
    <Rect ref={table} opacity={0}>
      <T text={'今まで'} size={34} bold color={C.mute} x={-60} y={-330} />
      <T text={'これから'} size={34} bold color={C.acc} x={520} y={-330} />
      {ROWS.map(([k, b, a], i) => (
        <Rect y={-200 + i * 170} width={1700} height={140} radius={14} fill={'#fff'} stroke={C.line} lineWidth={2}>
          <T text={k} size={32} bold x={-620} />
          <Txt ref={before} text={b} fontSize={32} fontFamily={FONT} fill={C.ink} x={-60} />
          <Txt ref={after} text={a} fontSize={32} fontFamily={FONT} fill={C.acc} fontWeight={700} x={520} opacity={0} />
        </Rect>
      ))}
    </Rect>,
  );

  yield* step('作る人が書く');
  yield* say('ツールを作る人が書くのは、MCP サーバー1つだけ');
  yield* sequence(0.2, ...cards.map((c) => c.opacity(1, 0.4)));

  yield* step('1行足す');
  yield* say('画面・中継・エージェントには手を入れない。足すのは設定の1行');
  yield* line().opacity(1, 0.4);
  yield* lineTxt().text('{ "serverId": "helpdesk", "url": "…:3103/mcp", "label": "問い合わせ" }', 1.4);

  yield* step('今まで');
  yield* all(part1().opacity(0, 0.4), table().opacity(1, 0.4), say('今までと、これからの違い'));
  yield* step('これから');
  for (let i = 0; i < ROWS.length; i++) {
    yield* all(before[i].fill(C.mute, 0.3), after[i].opacity(1, 0.4));
  }
  yield* waitFor(0.5);
});
