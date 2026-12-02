// 場面7: つなぐ規格の全体。相手ごとの規格 (AG-UI・MCP・A2A) → MCP のツール定義の実物 → 層ごとの担当
import {makeScene2D, Rect, Txt, Line} from '@motion-canvas/2d';
import {all, createRef, createRefArray, sequence, waitFor} from '@motion-canvas/core';
import {C, Code, FONT, T, caption, heading, step} from '../lib';

const LAYERS: [string, string, string][] = [
  ['画面の描画', 'React', 'web/'],
  ['会話の状態と受信', 'TanStack AI (useChat)', 'web/src/ChatPanel.tsx'],
  ['操作画面の表示', 'MCP-UI のクライアント', 'web/src/McpAppView.tsx'],
  ['画面と AI の約束', 'AG-UI', 'イベントの種類と順番'],
  ['道具箱 (中継)', 'AG-UI の MCP Apps 中継', 'gateway/ (TypeScript)'],
  ['道具を選ぶ AI', 'MAF', 'agent/ (Python 約40行)'],
  ['道具と操作画面', 'MCP / MCP Apps', 'mcp-servers/'],
];

function node(x: number, y: number, title: string, sub: string, dashed = false) {
  return (
    <Rect x={x} y={y} width={420} height={170} radius={16} fill={'#fff'} stroke={dashed ? C.line : C.ink} lineWidth={3}
      lineDash={dashed ? [12, 10] : []} layout direction={'column'} alignItems={'center'} justifyContent={'center'} gap={10}>
      <Txt text={title} fontSize={38} fontWeight={700} fontFamily={FONT} fill={dashed ? C.mute : C.ink} />
      <Txt text={sub} fontSize={26} fontFamily={FONT} fill={C.mute} />
    </Rect>
  );
}

export default makeScene2D(function* (view) {
  view.fill(C.bg);
  const say = caption(view);
  heading(view, '5. つなぐ規格の全体');
  const part1 = createRef<Rect>(), part2 = createRef<Rect>(), part3 = createRef<Rect>();
  const wires = createRefArray<Line>();
  const labels = createRefArray<Rect>();
  const a2a = createRef<Rect>();
  const layers = createRefArray<Rect>();

  // 1. 相手ごとの規格
  view.add(
    <Rect ref={part1}>
      <Line ref={wires} points={[[-450, -120], [-210, -120]]} stroke={C.acc} lineWidth={5} end={0} />
      <Line ref={wires} points={[[210, -120], [450, -120]]} stroke={C.acc} lineWidth={5} end={0} />
      <Line ref={wires} points={[[0, -35], [0, 120]]} stroke={C.line} lineWidth={5} lineDash={[12, 10]} end={0} />
      {node(-660, -120, '画面', 'アプリ')}
      {node(0, -120, 'エージェント', 'MAF')}
      {node(660, -120, '道具', 'MCP サーバー')}
      <Rect ref={a2a} opacity={0}>{node(0, 210, '別のエージェント', '今回は使わない', true)}</Rect>
      {[
        [-330, -200, 'AG-UI', '画面 ⇄ エージェント'],
        [330, -200, 'MCP', 'エージェント ⇄ 道具'],
        [170, 45, 'A2A', 'エージェント ⇄ エージェント'],
      ].map(([x, y, h, d]) => (
        <Rect ref={labels} x={x as number} y={y as number} layout direction={'column'} alignItems={'center'} opacity={0}>
          <Txt text={h as string} fontSize={36} fontWeight={700} fontFamily={FONT} fill={C.acc} />
          <Txt text={d as string} fontSize={22} fontFamily={FONT} fill={C.mute} />
        </Rect>
      ))}
    </Rect>,
  );

  // 2. MCP のツール定義の実物
  view.add(
    <Rect ref={part2} opacity={0}>
      <Code y={-60} size={26} title={'会議室予約の MCP サーバーが返すツール一覧 (tools/list の応答。抜粋)'} lines={[
        '{ "name": "search_rooms",',
        '!  "description": "日時と人数から空いている会議室を探し、利用者に候補の一覧を',
        '!                  表示する。予約の確定は利用者が一覧で行う。",',
        '  "inputSchema": { "required": ["date", "start", "end", "attendees"], … },',
        '!  "_meta": { "ui": { "resourceUri": "ui://rooms/list.html" } } },',
        '{ "name": "book_room",',
        '  // 画面部品のボタンからだけ呼べる。AI のツール一覧には出ない',
        '!  "_meta": { "ui": { "resourceUri": "ui://rooms/list.html", "visibility": ["app"] } } }',
      ]} />
    </Rect>,
  );

  // 3. 層ごとの担当
  view.add(
    <Rect ref={part3} opacity={0}>
      {LAYERS.map(([k, tech, where], i) => (
        <Rect ref={layers} y={-345 + i * 108} width={1640} height={92} radius={12} fill={'#fff'} stroke={C.line} lineWidth={2}
          opacity={0} layout alignItems={'center'} padding={[0, 36]} gap={30}>
          <Txt text={k} width={360} fontSize={30} fontFamily={FONT} fill={C.mute} />
          <Txt text={tech} width={600} fontSize={34} fontWeight={700} fontFamily={FONT} fill={C.ink} />
          <Txt text={where} fontSize={26} fontFamily={'Consolas, monospace'} fill={C.mute} />
        </Rect>
      ))}
    </Rect>,
  );

  yield* step('相手ごと');
  yield* say('つなぐ相手ごとに、公開の規格がある');
  yield* all(wires[0].end(1, 0.5), labels[0].opacity(1, 0.4));
  yield* all(wires[1].end(1, 0.5), labels[1].opacity(1, 0.4));
  yield* step('A2A');
  yield* say('エージェント同士は A2A。今回は使わない');
  yield* all(wires[2].end(1, 0.5), labels[2].opacity(1, 0.4), a2a().opacity(1, 0.4));

  yield* step('MCP の実物');
  yield* all(part1().opacity(0, 0.4), part2().opacity(1, 0.4), say('MCP: 道具は「何ができるか」を説明文つきで公開する'));
  yield* step('説明文');
  yield* say('AI はこの説明文を読んで、使う道具を選ぶ。説明文の質が選ぶ精度になる');
  yield* step('_meta.ui');
  yield* say('_meta.ui は MCP Apps の拡張。操作画面とつなぎ、確定は人のボタンだけに');

  yield* step('層');
  yield* all(part2().opacity(0, 0.4), part3().opacity(1, 0.4), say('画面から道具まで、層ごとに公開の技術が受け持つ'));
  yield* sequence(0.12, ...layers.map((l) => l.opacity(1, 0.3)));
  yield* step('画面側');
  yield* say('画面側は TanStack AI。MCP-UI のクライアントが操作画面を表示する');
  yield* all(layers[1].stroke(C.acc, 0.3), layers[2].stroke(C.acc, 0.3));
  yield* step('中継');
  yield* all(layers[1].stroke(C.line, 0.3), layers[2].stroke(C.line, 0.3), layers[4].stroke(C.acc, 0.3),
    say('Python の MAF には MCP Apps の中継がないため、TypeScript の中継を挟む'));
  yield* step('AI は薄い');
  yield* all(layers[4].stroke(C.line, 0.3), layers[5].stroke(C.acc, 0.3),
    say('MAF のエージェント自身は道具を持たない。道具は依頼のたびに中継が渡す'));
  yield* waitFor(0.5);
});
