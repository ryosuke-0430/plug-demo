// 場面4: ライブのデモへ切り替える合図。デモの見どころだけを先に示す (結論の1行は見せない)
import {makeScene2D, Rect} from '@motion-canvas/2d';
import {all, createRefArray, sequence, waitFor} from '@motion-canvas/core';
import {C, T, heading, step} from '../lib';

const SCENES = [
  ['場面1', '1つの入口から、2つのチームの部署を使う'],
  ['場面2', '一覧にない部署には、取り次げない'],
  ['場面3', '部署を1つ増やしてみる'],
];

export default makeScene2D(function* (view) {
  view.fill(C.bg);
  heading(view, '3. デモ');
  const rows = createRefArray<Rect>();
  view.add(<T text={'ここから、実物を動かします'} size={64} bold y={-260} />);
  SCENES.forEach(([k, v], i) => {
    view.add(
      <Rect ref={rows} y={-80 + i * 150} width={1200} height={120} radius={14} fill={'#fff'} stroke={C.line} lineWidth={3} opacity={0}>
        <T text={k} size={32} bold color={C.acc} x={-480} />
        <T text={v} size={36} x={60} />
      </Rect>,
    );
  });
  yield* step('デモ');
  yield* sequence(0.25, ...rows.map((r) => r.opacity(1, 0.4)));
  yield* all(rows[2].stroke(C.acc, 0.4), rows[2].fill(C.accBg, 0.4));
  yield* waitFor(0.5);
});
