import {makeScene2D, Rect, Txt, Line, Circle} from '@motion-canvas/2d';
import {all, createRef, Reference, Vector2, waitFor, easeInOutCubic} from '@motion-canvas/core';
import {C, FONT as LIBFONT, caption as makeCaption, heading, step} from '../lib';

// 場面11: デモの裏で起きていたこと。依頼の流れ・確定ボタン・1行足す、を実物の仕組みどおりに動かす
// 1000x470 の座標で配置し、1920x1080 に拡大する
const S = 1.8;
const P = (x: number, y: number) => new Vector2((x - 500) * S, (y - 240) * S);
const INK = C.ink, MUTE = C.mute, LINE = C.line, ACC = C.acc, ACCBG = C.accBg, PANEL = C.panel;
const FONT = LIBFONT;

function box(x: number, y: number, w: number, h: number, ref?: Reference<Rect>, dashed = false) {
  return (
    <Rect ref={ref} position={P(x + w / 2, y + h / 2)} width={w * S} height={h * S} radius={14}
      fill={'#ffffff'} stroke={LINE} lineWidth={3} lineDash={dashed ? [12, 10] : []} />
  );
}
function txt(x: number, y: number, s: string, size = 26, color = INK, weight = 400, ref?: Reference<Txt>) {
  return <Txt ref={ref} text={s} x={(x - 500) * S} y={(y - 240) * S} offset={[-1, 0]} fontSize={size}
    fontFamily={FONT} fill={color} fontWeight={weight} />;
}
function chip(x: number, y: number, w: number, s: string, ref?: Reference<Rect>, isNew = false) {
  return (
    <Rect ref={ref} position={P(x + w / 2, y + 12)} width={w * S} height={24 * S} radius={22}
      fill={isNew ? ACCBG : PANEL} stroke={isNew ? ACC : LINE} lineWidth={2}>
      <Txt text={s} fontSize={23} fontFamily={FONT} fill={isNew ? ACC : INK} fontWeight={isNew ? 700 : 400} />
    </Rect>
  );
}

export default makeScene2D(function* (view) {
  view.fill(C.bg);
  const gw = createRef<Rect>(), ai = createRef<Rect>(), d1 = createRef<Rect>(), d3 = createRef<Rect>();
  const c1 = createRef<Rect>(), c2 = createRef<Rect>(), bub = createRef<Rect>(), form = createRef<Rect>();
  const tok = createRef<Circle>(), tok2 = createRef<Circle>(), jl = createRef<Txt>();
  const say = createRef<Txt>(), rno = createRef<Txt>(), cross = createRef<Txt>(), w3 = createRef<Line>();
  const d3empty = createRef<Txt>();

  view.add(<>
    <Line points={[P(270, 125), P(380, 150)]} stroke={LINE} lineWidth={4} />
    <Line points={[P(270, 345), P(380, 210)]} stroke={LINE} lineWidth={4} />
    <Line points={[P(500, 250), P(500, 290)]} stroke={LINE} lineWidth={4} />
    <Line points={[P(620, 140), P(720, 95)]} stroke={LINE} lineWidth={4} />
    <Line points={[P(620, 175), P(720, 235)]} stroke={LINE} lineWidth={4} />
    <Line ref={w3} points={[P(620, 210), P(720, 375)]} stroke={ACC} lineWidth={4} end={0} />
    {txt(298, 120, 'AG-UI', 22, MUTE)}
    {txt(648, 106, 'MCP', 22, MUTE)}

    {box(20, 30, 250, 200)}
    {txt(36, 50, '社内アシスタント', 30, INK, 700)}
    {chip(36, 68, 48, '申請')}{chip(90, 68, 88, '会議室予約')}
    {chip(184, 68, 78, '問い合わせ', c1, true)}
    <Rect ref={bub} position={P(145, 115)} width={218 * S} height={26 * S} radius={10} fill={PANEL} opacity={0}>
      <Txt text={'来週の大阪出張を申請したい'} fontSize={23} fontFamily={FONT} fill={INK} />
    </Rect>
    <Rect ref={form} position={P(145, 177)} width={218 * S} height={82 * S} radius={10} fill={'#fff'}
      stroke={ACC} lineWidth={3} opacity={0} layout direction={'column'} padding={16} gap={8}>
      <Txt text={'出張申請 (申請ツールの画面部品)'} fontSize={22} fontWeight={700} fontFamily={FONT} fill={INK} />
      <Txt text={'大阪出張　30,000円'} fontSize={22} fontFamily={FONT} fill={INK} />
      <Rect layout gap={16} alignItems={'center'}>
        <Rect fill={ACC} radius={6} padding={[6, 14]}>
          <Txt text={'申請する'} fontSize={22} fontFamily={FONT} fill={'#fff'} fontWeight={700} />
        </Rect>
        <Txt ref={rno} text={'申請番号 REQ-1024'} fontSize={22} fontFamily={FONT} fill={ACC} fontWeight={700} opacity={0} />
      </Rect>
    </Rect>

    {box(20, 250, 250, 190)}
    {txt(36, 270, '業務ポータル', 30, INK, 700)}
    {chip(36, 288, 48, '申請')}{chip(90, 288, 88, '会議室予約')}
    {chip(184, 288, 78, '問い合わせ', c2, true)}
    <Rect position={P(145, 340)} width={218 * S} height={18} radius={6} fill={PANEL} />
    <Rect position={P(120, 360)} width={168 * S} height={18} radius={6} fill={PANEL} />

    <Rect position={P(500, 229)} width={280 * S} height={330 * S} radius={18} stroke={LINE} lineWidth={3} lineDash={[12, 10]} />
    {txt(372, 52, '共通基盤 (全アプリで1つを共有)', 22, MUTE)}
    {box(380, 84, 240, 166, gw)}
    {txt(396, 106, '中継 (道具箱)', 28, INK, 700)}
    {txt(396, 128, 'mcp-servers.json', 22, MUTE)}
    {txt(396, 152, 'approval  申請', 24)}
    {txt(396, 176, 'rooms     会議室予約', 24)}
    {txt(396, 200, '', 24, ACC, 700, jl)}
    {box(380, 290, 240, 90, ai)}
    {txt(396, 312, '道具を選ぶ AI (MAF)', 28, INK, 700)}
    {txt(396, 336, 'どのツールを使うかを決める', 22, MUTE)}
    {txt(396, 362, '→ 申請のツールを使う', 24, ACC, 700, say)}
    <Txt ref={cross} text={'×'} position={P(590, 320)} fontSize={110} fill={ACC} opacity={0} fontWeight={700} />

    {box(720, 40, 260, 110, d1)}
    {txt(736, 70, '申請', 30, INK, 700)}{txt(736, 106, '申請フォームの画面部品つき', 22, MUTE)}
    {box(720, 180, 260, 110)}
    {txt(736, 210, '会議室予約', 30, INK, 700)}{txt(736, 246, '空き会議室の一覧つき', 22, MUTE)}
    {box(720, 320, 260, 110, undefined, true)}
    {txt(736, 378, '(まだ道具箱にない)', 22, MUTE, 400, d3empty)}
    <Rect ref={d3} position={P(850, 375)} width={260 * S} height={110 * S} radius={14} fill={'#fff'} stroke={ACC}
      lineWidth={4} opacity={0} layout direction={'column'} padding={[20, 28]} gap={6}>
      <Txt text={'問い合わせ'} fontSize={30} fontWeight={700} fontFamily={FONT} fill={INK} />
      <Txt text={'FAQ の回答カードつき'} fontSize={22} fontFamily={FONT} fill={MUTE} />
    </Rect>

    <Circle ref={tok} size={30} fill={ACC} opacity={0} />
    <Circle ref={tok2} size={30} fill={ACC} opacity={0} />
  </>);
  const caption = makeCaption(view);
  heading(view, '9. デモの裏で起きていたこと');
  say().opacity(0); c1().opacity(0); c2().opacity(0);

  function* travel(t: Reference<Circle>, pts: [number, number][], dur = 1.2) {
    t().position(P(...pts[0])); t().opacity(1);
    const seg = dur / (pts.length - 1);
    for (const p of pts.slice(1)) yield* t().position(P(...p), seg, easeInOutCubic);
    t().opacity(0);
  }

  yield* step('依頼');
  yield* all(caption('社内アシスタントで「来週の大阪出張を申請したい」と頼む'), bub().opacity(1, 0.5));
  yield* waitFor(0.8);
  yield* step('中継へ');
  yield* caption('依頼は中継へ届く (画面とのあいだは AG-UI)');
  yield* travel(tok, [[270, 125], [380, 150]], 0.8);
  yield* gw().stroke(ACC, 0.3);
  yield* step('AIが決める');
  yield* caption('AI が、どのツールを使うかを決める');
  yield* travel(tok, [[500, 250], [500, 290]], 0.6);
  yield* all(ai().stroke(ACC, 0.3), say().opacity(1, 0.4));
  yield* step('ツールを呼ぶ');
  yield* caption('中継が申請のツールを呼ぶ (ツールとのあいだは MCP)');
  yield* travel(tok, [[500, 290], [500, 250], [620, 140], [720, 95]], 1.2);
  yield* d1().stroke(ACC, 0.3);
  yield* step('画面部品');
  yield* caption('申請ツールの操作画面が、そのまま画面に出る');
  yield* travel(tok, [[720, 95], [620, 140], [380, 150], [270, 125]], 1.2);
  yield* all(form().opacity(1, 0.4), form().scale(0.9, 0).to(1, 0.4));
  yield* step('確定ボタン');
  yield* caption('「申請する」を押すのは人だけ。ボタンからの要求は AI を通らない');
  yield* all(ai().opacity(0.3, 0.4), say().opacity(0, 0.3), cross().opacity(1, 0.4), gw().stroke(LINE, 0.3), d1().stroke(LINE, 0.3));
  yield* travel(tok, [[120, 198], [270, 160], [380, 150], [620, 140], [720, 95]], 1.4);
  yield* d1().stroke(ACC, 0.3);
  yield* step('申請番号');
  yield* caption('申請ツールが受け付けて、申請番号が返る');
  yield* travel(tok, [[720, 95], [620, 140], [380, 150], [270, 160], [190, 198]], 1.2);
  yield* rno().opacity(1, 0.4);
  yield* step('1行足す');
  yield* all(caption('次は、道具箱に1行足す。画面もエージェントも再起動しない'),
    ai().opacity(1, 0.3), cross().opacity(0, 0.3), d1().stroke(LINE, 0.3));
  yield* jl().text('+ helpdesk  問い合わせ', 1.2);
  yield* step('ツールが加わる');
  yield* caption('「問い合わせ」のツールが、道具箱に加わる');
  yield* all(d3empty().opacity(0, 0.3), d3().opacity(1, 0.5), w3().end(1, 0.6));
  yield* step('2秒ごと');
  yield* caption('2つの画面は、2秒ごとにツール一覧を確かめている');
  yield* all(travel(tok, [[270, 125], [380, 150], [270, 125]], 1.4), travel(tok2, [[270, 345], [380, 210], [270, 345]], 1.4));
  yield* step('両方に');
  yield* caption('両方のアプリに「問い合わせ」が加わる。足したのは1行だけ');
  yield* all(c1().opacity(1, 0.4), c2().opacity(1, 0.4), c1().scale(1.25, 0.2).to(1, 0.3), c2().scale(1.25, 0.2).to(1, 0.3));
  yield* waitFor(2);
});
