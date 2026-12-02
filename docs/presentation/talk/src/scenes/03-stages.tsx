// 場面3: 開発 → 検証環境 → 本番と進むたびに、つなぎ方を作り直している (困りごと D を話の軸にする)
// 検証環境の社内の呼び名は、資料には書かず口頭で言う (リポジトリは公開)
import {makeScene2D, Rect, Txt, Line} from '@motion-canvas/2d';
import {all, createRef, createRefArray, sequence, waitFor} from '@motion-canvas/core';
import {C, FONT, T, caption, heading, step} from '../lib';

const STAGES = [
  ['開発', '手元で作る'],
  ['検証環境', '利用者も触って確かめる'],
  ['本番', '社内で使う'],
];
const PARTS = ['LLM への接続', 'ログイン', 'ツールのつなぎ方'];
const X = [-620, 0, 620];

export default makeScene2D(function* (view) {
  view.fill(C.bg);
  const say = caption(view);
  heading(view, '1. 困りごと');
  const stages = createRefArray<Rect>();
  const arrows = createRefArray<Line>();
  const redo = createRefArray<Txt>();
  const parts = createRefArray<Rect>();
  const std = createRef<Rect>();

  [0, 1].forEach((i) => {
    view.add(
      <Line ref={arrows} points={[[X[i] + 250, -90], [X[i + 1] - 250, -90]]} stroke={C.line} lineWidth={5}
        endArrow arrowSize={16} end={0} />,
    );
    view.add(<Txt ref={redo} text={'作り直し'} x={(X[i] + X[i + 1]) / 2} y={-140} fontSize={30} fontWeight={700}
      fontFamily={FONT} fill={C.acc} opacity={0} />);
  });
  STAGES.forEach(([h, d], i) => {
    view.add(
      <Rect ref={stages} x={X[i]} y={-90} width={480} height={440} radius={18} fill={'#fff'} stroke={C.line} lineWidth={3}
        opacity={0} layout direction={'column'} alignItems={'center'} padding={30} gap={14}>
        <Txt text={h} fontSize={44} fontWeight={700} fontFamily={FONT} fill={C.ink} />
        <Txt text={d} fontSize={28} fontFamily={FONT} fill={C.mute} />
        <Rect height={10} />
        {PARTS.map((p) => (
          <Rect ref={parts} width={380} fill={C.panel} radius={10} padding={[14, 18]} stroke={C.line} lineWidth={2}
            justifyContent={'center'}>
            <Txt text={p} fontSize={28} fontFamily={FONT} fill={C.ink} />
          </Rect>
        ))}
      </Rect>,
    );
  });
  view.add(
    <Rect ref={std} y={260} width={1720} height={110} radius={16} fill={C.accBg} stroke={C.acc} lineWidth={3} opacity={0}>
      <T text={'どの段階でも同じ規格 (画面 ⇄ AI ⇄ 道具) でつなぐ'} size={36} bold color={C.acc} />
    </Rect>,
  );

  yield* step('段階');
  yield* say('アプリは、開発 → 検証環境 → 本番と進んでいく');
  yield* sequence(0.3, ...stages.map((s) => s.opacity(1, 0.4)), ...arrows.map((a) => a.end(1, 0.5)));

  yield* step('作り直し');
  yield* say('段階が変わるたびに、つなぎ方を作り直している');
  yield* all(...redo.map((r) => r.opacity(1, 0.4)),
    ...parts.filter((_, n) => n >= PARTS.length).map((p) => all(p.stroke(C.acc, 0.4), p.fill(C.accBg, 0.4))));

  yield* step('同じ規格');
  yield* say('どの段階でも同じ規格なら、作ったものをそのまま次へ持っていける');
  yield* all(std().opacity(1, 0.5), ...redo.map((r) => r.opacity(0, 0.4)),
    ...parts.map((p) => all(p.stroke(C.line, 0.4), p.fill(C.panel, 0.4))),
    ...arrows.map((a) => a.stroke(C.acc, 0.4)));
  yield* waitFor(0.5);
});
