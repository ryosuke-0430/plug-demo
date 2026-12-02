// 場面13: 議論したいこと。論点 → 進め方の案 → 呼びかけ
import {makeScene2D, Rect, Txt, Line} from '@motion-canvas/2d';
import {all, createRef, createRefArray, sequence, waitFor} from '@motion-canvas/core';
import {C, FONT, T, caption, heading, step} from '../lib';

const TOPICS = [
  ['どこまでを共通の規格にするか', '画面とは AG-UI、道具とは MCP、AI は MAF。この組み合わせで良いか'],
  ['専用の処理をどこに置くか', '道具にするか、手順書 (Skill) か、段取り表 (Workflow) か、外に出すか'],
  ['検証環境から本番へ、どう移すか', '本番で決めること (認証・記録・道具の審査) と、誰が持つか'],
];
const STAGES = [
  ['今日', '手元で動くデモ'],
  ['検証環境で試す', '今あるアプリを1〜2個、道具にする'],
  ['本番の決めごと', '認証・記録・審査'],
  ['広げる', 'アプリと道具を増やす'],
];

export default makeScene2D(function* (view) {
  view.fill(C.bg);
  const say = caption(view);
  heading(view, '11. 議論したいこと');
  const topics = createRefArray<Rect>();
  const part1 = createRef<Rect>(), plan = createRef<Rect>();
  const stages = createRefArray<Rect>();
  const track = createRef<Line>();
  const ask = createRef<Rect>();

  view.add(
    <Rect ref={part1}>
      {TOPICS.map(([h, d], i) => (
        <Rect ref={topics} y={-260 + i * 200} width={1640} height={170} radius={16} fill={'#fff'} stroke={C.line} lineWidth={3}
          opacity={0} layout direction={'column'} justifyContent={'center'} padding={[0, 44]} gap={14}>
          <Txt text={(i + 1) + '. ' + h} fontSize={40} fontWeight={700} fontFamily={FONT} fill={C.ink} />
          <Txt text={d} fontSize={28} fontFamily={FONT} fill={C.mute} />
        </Rect>
      ))}
    </Rect>,
  );
  view.add(
    <Rect ref={plan} opacity={0}>
      <Line ref={track} points={[[-660, -150], [660, -150]]} stroke={C.line} lineWidth={6} end={0} />
      {STAGES.map(([h, d], i) => (
        <Rect ref={stages} x={-660 + i * 440} y={-150} width={380} height={190} radius={16} fill={i === 1 ? C.accBg : '#fff'}
          stroke={i === 1 ? C.acc : C.line} lineWidth={3} opacity={0} layout direction={'column'} alignItems={'center'}
          justifyContent={'center'} gap={12}>
          <Txt text={h} fontSize={36} fontWeight={700} fontFamily={FONT} fill={i === 1 ? C.acc : C.ink} />
          <Txt text={d} fontSize={24} fontFamily={FONT} fill={C.mute} textWrap width={330} textAlign={'center'} />
        </Rect>
      ))}
      <T text={'2段目から先は案。範囲と時期は、議論して決めたい'} size={28} color={C.mute} y={0} />
      <Rect ref={ask} y={190} width={1500} height={170} radius={16} fill={'#fff'} stroke={C.acc} lineWidth={3} opacity={0}
        layout direction={'column'} justifyContent={'center'} padding={[0, 44]} gap={12}>
        <Txt text={'困りごと・道具の候補・試したいアプリを教えてください'} fontSize={38} fontWeight={700} fontFamily={FONT} fill={C.ink} />
        <Txt text={'すでに個別に作っている道具も、そのまま候補になります'} fontSize={28} fontFamily={FONT} fill={C.mute} />
      </Rect>
    </Rect>,
  );

  yield* step('論点');
  yield* say('みんなで議論したいことが3つあります');
  yield* sequence(0.3, ...topics.map((t) => t.opacity(1, 0.4)));

  yield* step('進め方');
  yield* all(part1().opacity(0, 0.4), plan().opacity(1, 0.4), say('進め方の案。まず検証環境のアプリを1〜2個、道具にしてみたい'));
  yield* track().end(1, 0.8);
  yield* sequence(0.2, ...stages.map((s) => s.opacity(1, 0.4)));

  yield* step('呼びかけ');
  yield* say('一緒に考えてくれる人を探しています');
  yield* ask().opacity(1, 0.4);

  yield* step('おわり');
  yield* say('詳しい仕組みと出典は、読む用の資料にあります');
  yield* waitFor(1);
});
