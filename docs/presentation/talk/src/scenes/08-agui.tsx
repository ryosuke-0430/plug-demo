// 場面8: AG-UI。なぜ要るか → 自作の API との違い → デモで実際に流れたイベント → 承認待ち → 利点と注意
// イベントの数と並びは、読む用の資料 5-1 で採取した実物 (出張申請の依頼1回) による
import {makeScene2D, Rect, Txt} from '@motion-canvas/2d';
import {all, createRef, createRefArray, sequence, waitFor} from '@motion-canvas/core';
import {C, Code, FONT, T, caption, heading, step} from '../lib';

const NEEDS = [
  ['文字が少しずつ届く', '1回で返らない'],
  ['途中で道具を呼ぶ', '呼んだことも画面に出したい'],
  ['人の承認を待って止まる', '承認後に続きから再開'],
  ['操作画面を出す', 'フォームや一覧を会話の中に'],
];
// [イベント, 意味, 強調]
const EVENTS: [string, string, boolean][] = [
  ['RUN_STARTED', '実行の開始 (会話 ID・実行 ID)', false],
  ['TOOL_CALL_START / ARGS ×44 / END', 'AI が「申請の下書き」の道具を呼ぶ。引数は少しずつ', false],
  ['TOOL_CALL_RESULT', '中継が MCP で道具を呼んだ結果', false],
  ['ACTIVITY_SNAPSHOT', '操作画面を出す指示 (ui://approval/form.html)', true],
  ['TEXT_MESSAGE_CONTENT ×65', '返事の文章が、1〜数文字ずつ届く', false],
  ['RUN_FINISHED', '実行の終了', false],
];
const MERITS = [
  ['画面と AI を別々に替えられる', '約束が同じなら、片方を替えてももう片方はそのまま'],
  ['対応する製品が増えている', 'MAF・Google ADK・AWS Strands・Mastra・Pydantic AI など'],
  ['画面は Web に限らない', 'イベントを受けられれば、チャットツールやモバイルも画面になる'],
];

export default makeScene2D(function* (view) {
  view.fill(C.bg);
  const say = caption(view);
  heading(view, '6. AG-UI: 画面と AI の約束');
  const p1 = createRef<Rect>(), p2 = createRef<Rect>(), p3 = createRef<Rect>(), p4 = createRef<Rect>(), p5 = createRef<Rect>();
  const needs = createRefArray<Rect>();
  const own = createRef<Rect>(), std = createRef<Rect>();
  const evs = createRefArray<Rect>();
  const merits = createRefArray<Rect>();
  const caveat = createRef<Rect>();

  // 1. なぜ要るか
  view.add(
    <Rect ref={p1}>
      <T text={'AI の返事は、普通の API のように「送って1回で返る」形にならない'} size={40} bold y={-330} />
      {NEEDS.map(([h, d], i) => (
        <Rect ref={needs} x={-645 + i * 430} y={-60} width={390} height={260} radius={16} fill={'#fff'} stroke={C.line}
          lineWidth={3} opacity={0} layout direction={'column'} padding={30} gap={16}>
          <Txt text={h} fontSize={34} fontWeight={700} fontFamily={FONT} fill={C.ink} textWrap width={330} />
          <Txt text={d} fontSize={26} fontFamily={FONT} fill={C.mute} textWrap width={330} />
        </Rect>
      ))}
      <Rect y={220} width={1680} height={110} radius={14} fill={C.panel}>
        <T text={'これをアプリごとに独自の形で作ると、画面か AI を替えるたびにつなぎ直し'} size={32} />
      </Rect>
    </Rect>,
  );

  // 2. 自作の API と AG-UI
  view.add(
    <Rect ref={p2} opacity={0}>
      <Rect ref={own} x={-450} y={-90} layout direction={'column'} gap={14}>
        <Txt text={'自作の API (説明用の例)'} fontSize={32} fontWeight={700} fontFamily={FONT} fill={C.mute} />
        <Code size={24} width={820} lines={[
          'POST /api/chat',
          '{ "message": "来週の大阪出張を申請したい" }',
          '',
          'data: {"event":"start"}',
          'data: {"event":"tool","name":"draft"}',
          'data: {"event":"message","text":"…"}',
          'data: {"event":"complete"}',
          '',
          '// 形はアプリごとにばらばら',
          '// 画面側の読む処理も、毎回自作',
        ]} />
      </Rect>
      <Rect ref={std} x={450} y={-90} layout direction={'column'} gap={14} opacity={0}>
        <Txt text={'AG-UI (デモで実際に流れたもの。抜粋)'} fontSize={32} fontWeight={700} fontFamily={FONT} fill={C.acc} />
        <Code size={24} width={820} stroke={C.acc} lines={[
          'POST /agent',
          '{ "threadId": "…", "runId": "…",',
          '  "messages": [ … ], "tools": [ … ] }',
          '',
          '!data: {"type":"RUN_STARTED", …}',
          '!data: {"type":"TOOL_CALL_START","toolCallName":"draft_request"}',
          '!data: {"type":"TEXT_MESSAGE_CONTENT","delta":"出"}',
          '!data: {"type":"RUN_FINISHED", …}',
          '',
          '// 形が決まっているので、対応ライブラリがそのまま読む',
        ]} />
      </Rect>
    </Rect>,
  );

  // 3. 実際に流れたイベント
  view.add(
    <Rect ref={p3} opacity={0}>
      <T text={'「来週の大阪出張を申請したい」1回で、123個のイベントが流れた (主なもの)'} size={36} bold y={-380} />
      {EVENTS.map(([e, d, hi], i) => (
        <Rect ref={evs} y={-270 + i * 110} width={1700} height={94} radius={12} fill={hi ? C.accBg : '#fff'}
          stroke={hi ? C.acc : C.line} lineWidth={2} opacity={0} layout alignItems={'center'} padding={[0, 32]} gap={30}>
          <Txt text={e} width={700} fontSize={28} fontWeight={700} fontFamily={'Consolas, monospace'} fill={hi ? C.acc : C.ink} />
          <Txt text={d} fontSize={28} fontFamily={FONT} fill={C.ink} />
        </Rect>
      ))}
    </Rect>,
  );

  // 4. 承認待ち (interrupt)
  view.add(
    <Rect ref={p4} opacity={0}>
      <Code y={-110} size={26} title={'人の承認を待つときの終わり方 (AG-UI の interrupt。今回のデモでは使っていない)'} lines={[
        '// AI → 画面: 「ここで止まる。理由はツール実行の承認」',
        '!data: {"type":"RUN_FINISHED", "outcome": {"type": "interrupt",',
        '         "interrupts": [{ "id": "…", "reason": "tool_call", … }] } }',
        '',
        '// 画面 → AI: 人が承認した結果を付けて、同じ会話で再開',
        '!POST /agent { "threadId": "…", "resume": [{ "interruptId": "…",',
        '!              "status": "resolved", "payload": { "accepted": true } }] }',
      ]} />
      <Rect y={250} width={1640} height={100} radius={14} fill={C.panel}>
        <T text={'MAF の「承認が要るツール」は、AG-UI ではこの形で画面に届く'} size={30} />
      </Rect>
    </Rect>,
  );

  // 5. 利点と注意
  view.add(
    <Rect ref={p5} opacity={0}>
      {MERITS.map(([h, d], i) => (
        <Rect ref={merits} y={-300 + i * 170} width={1600} height={145} radius={16} fill={'#fff'} stroke={C.line} lineWidth={3}
          opacity={0} layout direction={'column'} justifyContent={'center'} padding={[0, 40]} gap={10}>
          <Txt text={h} fontSize={38} fontWeight={700} fontFamily={FONT} fill={C.ink} />
          <Txt text={d} fontSize={28} fontFamily={FONT} fill={C.mute} />
        </Rect>
      ))}
      <Rect ref={caveat} y={240} width={1600} height={110} radius={14} fill={C.panel} opacity={0}>
        <T text={'注意: 「事実上の標準」とまでは言えない。承認待ちなど、一部はまだ草案の扱い'} size={30} color={C.ink} />
      </Rect>
    </Rect>,
  );

  yield* step('なぜ');
  yield* say('AG-UI は、画面と AI のあいだでやり取りする中身の約束');
  yield* sequence(0.2, ...needs.map((n) => n.opacity(1, 0.4)));
  yield* step('ばらばら');
  yield* say('この動きを、アプリごとに独自の形で作っているのが今');

  yield* step('自作');
  yield* all(p1().opacity(0, 0.4), p2().opacity(1, 0.4), say('自作の API だと、形をアプリごとに決めて、読む処理も毎回書く'));
  yield* step('AG-UI');
  yield* say('通信は同じ HTTP と SSE。AG-UI が決めるのは、中身の形と順番');
  yield* std().opacity(1, 0.5);

  yield* step('実物');
  yield* all(p2().opacity(0, 0.4), p3().opacity(1, 0.4), say('デモの依頼1回で、実際にこう流れた'));
  yield* sequence(0.2, ...evs.map((e) => e.opacity(1, 0.35)));
  yield* step('操作画面も');
  yield* say('操作画面を出す指示も、同じイベントの流れに乗る');
  yield* step('31種類');
  yield* say('イベントは8系統31種類。文章・ツール・状態・承認などを表せる');

  yield* step('承認');
  yield* all(p3().opacity(0, 0.4), p4().opacity(1, 0.4), say('人の承認を待って止まり、承認後に再開する約束もある'));

  yield* step('利点');
  yield* all(p4().opacity(0, 0.4), p5().opacity(1, 0.4), say('約束を共通にすると、何がうれしいか'));
  yield* sequence(0.25, ...merits.map((m) => m.opacity(1, 0.4)));
  yield* step('注意');
  yield* say('ただし、まだ若い規格。版を決めて使う');
  yield* caveat().opacity(1, 0.4);
  yield* waitFor(0.5);
});
