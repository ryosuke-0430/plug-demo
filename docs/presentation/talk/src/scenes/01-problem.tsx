// 場面1: 問いかけ。小さな AI の道具が、それぞれ別のアプリとして作られている
import {makeScene2D, Rect, Txt, Circle} from '@motion-canvas/2d';
import {all, createRef, createRefArray, sequence, easeInOutCubic, waitFor} from '@motion-canvas/core';
import {C, FONT, T, caption, heading, step} from '../lib';

const TOOLS = [
  {name: '議事録', io: 'メモ → 議事録'},
  {name: '構造化', io: '文章 → 項目の表'},
  {name: '書式整形', io: '文章 → 社内の書式'},
  {name: 'レビュー', io: '文章 → 指摘の一覧'},
];
const PARTS = ['自前の画面', '自前のログイン', '自前の LLM 接続'];

export default makeScene2D(function* (view) {
  view.fill(C.bg);
  const say = caption(view);
  heading(view, '1. 困りごと');
  const title = createRef<Txt>();
  const cards = createRefArray<Rect>();
  const parts = createRefArray<Rect>();
  const doc = createRef<Circle>();

  view.add(
    <T ref={title} text={'こういうもの、別々に作っていませんか'} size={64} bold y={-300} opacity={0} />,
  );
  TOOLS.forEach((t, i) => {
    const x = -690 + i * 460;
    view.add(
      <Rect ref={cards} x={x} y={60} width={400} height={480} radius={18} fill={'#fff'} stroke={C.line} lineWidth={3}
        layout direction={'column'} padding={28} gap={14} opacity={0} scale={0.9}>
        <Txt text={t.name + 'アプリ'} fontSize={40} fontWeight={700} fontFamily={FONT} fill={C.ink} />
        <Txt text={t.io} fontSize={28} fontFamily={FONT} fill={C.mute} />
        <Rect height={20} />
        {PARTS.map((p) => (
          <Rect ref={parts} fill={C.panel} radius={10} padding={[14, 18]} stroke={C.line} lineWidth={2}>
            <Txt text={p} fontSize={28} fontFamily={FONT} fill={C.ink} />
          </Rect>
        ))}
      </Rect>,
    );
  });
  view.add(<Circle ref={doc} size={44} fill={C.acc} opacity={0} />);

  yield* step('問いかけ');
  yield* all(title().opacity(1, 0.6), say('業務ごとに、小さな AI の道具が増えています'));
  yield* sequence(0.25, ...cards.map((c) => all(c.opacity(1, 0.4), c.scale(1, 0.4))));

  yield* step('同じ周り');
  yield* say('中身は「文章を受け取り、LLM で変換して返す」だけ。周りは毎回自前');
  yield* sequence(0.05, ...parts.map((p) => all(p.stroke(C.acc, 0.3), p.fill(C.accBg, 0.3))));

  yield* step('コピー');
  yield* say('続けて使うときは、結果をコピーして次のアプリに貼り直す');
  doc().position([-690, -150]);
  yield* doc().opacity(1, 0.2);
  for (let i = 1; i < TOOLS.length; i++) {
    const x = -690 + i * 460;
    yield* all(doc().position.x(x, 0.6, easeInOutCubic), doc().position.y(-260, 0.3).to(-150, 0.3));
  }
  yield* doc().opacity(0, 0.2);
  yield* waitFor(0.5);
});
