// 場面3: 総合受付の形を、入口 → 受付 → 部署一覧 → 部署 の順に組み立てる
import {makeScene2D, Rect, Txt, Line} from '@motion-canvas/2d';
import {all, createRef, createRefArray, sequence, waitFor} from '@motion-canvas/core';
import {C, FONT, T, caption, heading, step} from '../lib';

export default makeScene2D(function* (view) {
  view.fill(C.bg);
  const say = caption(view);
  heading(view, '2. 目指す形: 総合受付');
  const gates = createRefArray<Rect>();
  const desk = createRef<Rect>();
  const list = createRef<Rect>();
  const depts = createRefArray<Rect>();
  const tools = createRef<Rect>();
  const inWires = createRefArray<Line>();
  const outWires = createRefArray<Line>();
  const std = createRefArray<Txt>();

  const gateY = [-260, -40, 180];
  const gateName = ['社内アシスタント', '業務ポータル', '公式チャット (将来)'];
  const deptY = [-270, -90];
  // 問い合わせの部署はデモの場面3で足すので、ここでは見せない
  const dept = [['申請', '経理チーム'], ['会議室予約', '総務チーム']];

  gateY.forEach((y, i) => {
    view.add(<Line ref={inWires} points={[[-560, y], [-260, -40]]} stroke={C.line} lineWidth={4} end={0} />);
  });
  deptY.forEach((y) => {
    view.add(<Line ref={outWires} points={[[260, -40], [520, y]]} stroke={C.line} lineWidth={4} end={0} />);
  });
  view.add(<Line ref={outWires} points={[[260, -40], [520, 110]]} stroke={C.line} lineWidth={4} lineDash={[12, 10]} end={0} />);

  gateY.forEach((y, i) => {
    view.add(
      <Rect ref={gates} x={-760} y={y} width={400} height={150} radius={14} fill={'#fff'} stroke={C.line} lineWidth={3}
        lineDash={i === 2 ? [12, 10] : []} opacity={0}>
        <T text={'入口 ' + 'ABC'[i]} size={26} color={C.mute} y={-35} />
        <T text={gateName[i]} size={34} bold y={15} />
      </Rect>,
    );
  });
  view.add(
    <Rect ref={desk} x={0} y={-150} width={520} height={200} radius={16} fill={'#fff'} stroke={C.ink} lineWidth={4} opacity={0}>
      <T text={'受付 (全アプリで1つを共有)'} size={26} color={C.mute} y={-60} />
      <T text={'受付係 = MAF のエージェント + LLM'} size={32} bold y={-8} />
      <T text={'どの部署に回すかを決める'} size={28} color={C.mute} y={45} />
    </Rect>,
  );
  view.add(
    <Rect ref={list} x={0} y={110} width={520} height={190} radius={16} fill={'#fff'} stroke={C.line} lineWidth={3} opacity={0}
      layout direction={'column'} padding={[22, 30]} gap={10}>
      <Txt text={'部署一覧 (mcp-servers.json)'} fontSize={30} fontWeight={700} fontFamily={FONT} fill={C.ink} />
      <Txt text={'approval   申請'} fontSize={28} fontFamily={FONT} fill={C.ink} />
      <Txt text={'rooms      会議室予約'} fontSize={28} fontFamily={FONT} fill={C.ink} />
    </Rect>,
  );
  deptY.forEach((y, i) => {
    view.add(
      <Rect ref={depts} x={720} y={y} width={400} height={140} radius={14} fill={'#fff'} stroke={C.line} lineWidth={3} opacity={0}>
        <T text={dept[i][0]} size={34} bold y={-22} />
        <T text={dept[i][1] + ' ・ 申込用紙つき'} size={24} color={C.mute} y={25} />
      </Rect>,
    );
  });
  view.add(
    <Rect ref={tools} x={720} y={110} width={400} height={140} radius={14} fill={C.accBg} stroke={C.acc} lineWidth={3}
      lineDash={[12, 10]} opacity={0}>
      <T text={'議事録・書式整形・レビュー'} size={30} bold color={C.acc} y={-18} />
      <T text={'小さな AI の道具も部署になれる'} size={24} color={C.acc} y={25} />
    </Rect>,
  );
  view.add(<T ref={std} text={'AG-UI'} size={30} bold color={C.acc} x={-410} y={-200} opacity={0} />);
  view.add(<T ref={std} text={'MCP'} size={30} bold color={C.acc} x={400} y={-230} opacity={0} />);

  yield* step('入口');
  yield* say('入口 (画面) は、アプリごとに自由に作る');
  yield* sequence(0.2, ...gates.map((g) => g.opacity(1, 0.4)));

  yield* step('受付');
  yield* say('受付は全アプリで1つを共有する。どの部署に回すかは AI が決める');
  yield* all(desk().opacity(1, 0.5), sequence(0.15, ...inWires.map((w) => w.end(1, 0.5))));

  yield* step('部署一覧');
  yield* say('受付は、部署一覧に載っている部署にだけ取り次ぐ');
  yield* list().opacity(1, 0.5);

  yield* step('部署');
  yield* say('部署は業務のチームが作る。申込用紙 (画面部品) も部署が持つ');
  yield* all(sequence(0.2, ...depts.map((d) => d.opacity(1, 0.4))), sequence(0.15, ...outWires.slice(0, 2).map((w) => w.end(1, 0.5))));

  yield* step('規格');
  yield* say('つなぎ目は公開の規格。入口と受付は AG-UI、受付と部署は MCP');
  yield* all(...std.map((s) => s.opacity(1, 0.4)));

  yield* step('小さな道具');
  yield* say('議事録やレビューのような小さな道具も、部署として並べられる');
  yield* all(tools().opacity(1, 0.5), outWires[2].end(1, 0.5));
  yield* waitFor(0.5);
});
