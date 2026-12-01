// 場面7: 小さく試す流れと、お願い
import {makeScene2D, Rect, Txt, Line} from '@motion-canvas/2d';
import {all, createRef, createRefArray, sequence, waitFor} from '@motion-canvas/core';
import {C, FONT, T, caption, heading, step} from '../lib';

const STAGES = [
  ['今日', '手元で動くデモ'],
  ['PoC', '本物のツールを1〜2個'],
  ['社内に置く', '認証・記録・審査'],
  ['広げる', 'アプリとツールを増やす'],
];
const ASKS = [
  ['困りごとを教えてください', 'アプリごとに毎回作っている機能、他のアプリにも欲しい機能'],
  ['ツールの候補を教えてください', 'すでに個別に作っている議事録・整形・レビューなどの道具も候補'],
  ['一緒に試しませんか', 'ツールを1つ作る、自分のアプリを道具箱につなぐ、どちらでも'],
];

export default makeScene2D(function* (view) {
  view.fill(C.bg);
  const say = caption(view);
  heading(view, '6. これからと、お願い');
  const stages = createRefArray<Rect>();
  const track = createRef<Line>();
  const asks = createRefArray<Rect>();
  const plan = createRef<Rect>();

  view.add(
    <Rect ref={plan}>
      <Line ref={track} points={[[-660, -60], [660, -60]]} stroke={C.line} lineWidth={6} end={0} />
      {STAGES.map(([h, d], i) => (
        <Rect ref={stages} x={-660 + i * 440} y={-60} width={340} height={170} radius={16} fill={i === 1 ? C.accBg : '#fff'}
          stroke={i === 1 ? C.acc : C.line} lineWidth={3} opacity={0} layout direction={'column'} alignItems={'center'}
          justifyContent={'center'} gap={10}>
          <Txt text={h} fontSize={38} fontWeight={700} fontFamily={FONT} fill={i === 1 ? C.acc : C.ink} />
          <Txt text={d} fontSize={26} fontFamily={FONT} fill={C.mute} />
        </Rect>
      ))}
      <T text={'段階1から先は案。時期と範囲は、参加する人と決める'} size={28} color={C.mute} y={110} />
    </Rect>,
  );
  ASKS.forEach(([h, d], i) => {
    view.add(
      <Rect ref={asks} y={-230 + i * 190} width={1500} height={160} radius={16} fill={'#fff'} stroke={C.line} lineWidth={3}
        opacity={0} layout direction={'column'} padding={[28, 40]} gap={12}>
        <Txt text={h} fontSize={40} fontWeight={700} fontFamily={FONT} fill={C.ink} />
        <Txt text={d} fontSize={28} fontFamily={FONT} fill={C.mute} />
      </Rect>,
    );
  });

  yield* step('計画');
  yield* say('まずは1〜2個のツールと1つのアプリで、小さく試したい');
  yield* track().end(1, 0.8);
  yield* sequence(0.2, ...stages.map((s) => s.opacity(1, 0.4)));

  yield* step('お願い');
  yield* all(plan().opacity(0, 0.4), say('お願いが3つあります'));
  yield* sequence(0.3, ...asks.map((a) => a.opacity(1, 0.4)));
  yield* asks[2].stroke(C.acc, 0.4);

  yield* step('おわり');
  yield* say('詳しい仕組みと出典は、読む用の資料 (reception-presentation.html) にあります');
  yield* waitFor(1);
});
