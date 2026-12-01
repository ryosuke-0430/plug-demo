// 場面2: 同じ機能を、アプリごとに作り直している (困りごと A・B)
import {makeScene2D, Rect, Txt} from '@motion-canvas/2d';
import {all, createRef, createRefArray, sequence, waitFor} from '@motion-canvas/core';
import {C, FONT, T, caption, heading, step} from '../lib';

const APPS = ['経費精算アプリ', '総務アプリ', '情シスアプリ'];
const FEATURES = ['申請', '会議室予約', 'LLM への接続'];

export default makeScene2D(function* (view) {
  view.fill(C.bg);
  const say = caption(view);
  heading(view, '1. 困りごと');
  const blocks = createRefArray<Rect>();
  const tags = createRefArray<Txt>();
  const sys = createRef<Rect>();

  APPS.forEach((a, i) => {
    const x = -560 + i * 560;
    view.add(
      <Rect x={x} y={-40} width={480} height={560} radius={18} fill={'#fff'} stroke={C.line} lineWidth={3}>
        <T text={a} size={38} bold y={-230} />
      </Rect>,
    );
    FEATURES.forEach((f, k) => {
      view.add(
        <Rect ref={blocks} x={x} y={-120 + k * 130} width={400} height={100} radius={12} fill={C.panel}
          stroke={C.line} lineWidth={2} opacity={0} scale={0.85}>
          <T text={f} size={32} x={-80} />
          <Txt ref={tags} text={i === 0 ? '作った' : 'もう一度作った'} fontSize={24} fontFamily={FONT}
            fill={C.mute} x={110} />
        </Rect>,
      );
    });
  });
  view.add(
    <Rect ref={sys} y={330} width={1600} height={80} radius={12} fill={C.panel} opacity={0}>
      <T text={'つなぐ先の業務システム (ワークフロー・施設予約・IT サービス管理) は3つとも同じ'} size={28} color={C.mute} />
    </Rect>,
  );

  yield* step('作り直し');
  yield* say('別のチームが、同じ機能をそれぞれ一から作っている');
  // 列ごとではなく、機能ごとに3つのアプリへ同時に積み上げる
  for (let k = 0; k < FEATURES.length; k++) {
    yield* sequence(0.2, ...[0, 1, 2].map((i) => {
      const b = blocks[i * FEATURES.length + k];
      return all(b.opacity(1, 0.35), b.scale(1, 0.35));
    }));
  }
  yield* sys().opacity(1, 0.4);

  yield* step('積み上がる');
  yield* say('作るたびに手間が増え、品質もばらつく。別のアプリへは持っていけない');
  yield* all(...blocks.filter((_, n) => n >= FEATURES.length).map((b) => all(b.stroke(C.acc, 0.4), b.fill(C.accBg, 0.4))));
  yield* waitFor(0.5);
});
