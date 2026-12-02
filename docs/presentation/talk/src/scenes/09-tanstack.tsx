// 場面9: TanStack AI。何か → 自作なら書くもの と useChat の比較 → parts で描き分ける → 利点と注意
// コードは web/src/ChatPanel.tsx の実物 (抜粋)
import {makeScene2D, Rect, Txt} from '@motion-canvas/2d';
import {all, createRef, createRefArray, sequence, waitFor} from '@motion-canvas/core';
import {C, Code, FONT, T, caption, heading, step} from '../lib';

const LIBS = ['Query', 'Router', 'Table', 'Form', 'Virtual', 'Start', 'AI'];
const DIY = [
  '依頼の JSON (RunAgentInput) を組んで POST する',
  'SSE を受け、1行ずつイベントに分ける',
  'イベントを種類ごとに処理する (31種類)',
  '少しずつ届く文字を、返事に足し込む',
  'ツールの呼び出しと結果を対応づける',
  '会話の履歴・送信中・エラーの状態を持つ',
];
const MERITS = [
  ['受信と状態管理を書かない', 'AG-UI を読む処理と会話の状態は useChat が持つ'],
  ['ツールが増えても画面は同じ', '種類ごとに描くだけ。ツールごとの画面のコードがいらない'],
  ['つなぎ先は URL 1つ', 'AG-UI に従うサーバーなら、MAF 以外にもつながるはず (確かめたのは MAF だけ)'],
  ['TypeScript の型が付く', '部品の種類 (文章・ツール・操作画面) は型で分かる。操作画面の中身の型は自分で付ける'],
];

export default makeScene2D(function* (view) {
  view.fill(C.bg);
  const say = caption(view);
  heading(view, '7. TanStack AI: 画面側の部品');
  const p1 = createRef<Rect>(), p2 = createRef<Rect>(), p3 = createRef<Rect>(), p4 = createRef<Rect>();
  const libs = createRefArray<Rect>();
  const diy = createRefArray<Rect>();
  const use = createRef<Rect>();
  const parts = createRef<Rect>();
  const zero = createRef<Rect>();
  const merits = createRefArray<Rect>();
  const caveat = createRef<Rect>();

  // 1. TanStack と TanStack AI
  view.add(
    <Rect ref={p1}>
      <T text={'TanStack = 用途別の TypeScript ライブラリの集まり (React などと組み合わせる)'} size={34} bold y={-320} />
      {LIBS.map((l, i) => (
        <Rect ref={libs} x={-750 + i * 250} y={-170} width={220} height={110} radius={14}
          fill={l === 'AI' ? C.accBg : '#fff'} stroke={l === 'AI' ? C.acc : C.line} lineWidth={3} opacity={0}>
          <Txt text={l} fontSize={34} fontWeight={700} fontFamily={FONT} fill={l === 'AI' ? C.acc : C.ink} />
        </Rect>
      ))}
      <Rect y={80} width={1640} layout direction={'column'} gap={18} padding={[30, 40]} fill={'#fff'} stroke={C.line} lineWidth={2} radius={14}>
        <Txt text={'TanStack AI: AI のチャットとストリーミングを作るためのライブラリ'} fontSize={32} fontWeight={700} fontFamily={FONT} fill={C.ink} />
        <Txt text={'・画面側: useChat (会話の状態と受信)　・サーバー側: chat() やツール定義もある'} fontSize={28} fontFamily={FONT} fill={C.ink} />
        <Txt text={'・今回使うのは画面側の useChat だけ。サーバー側は MAF が受け持つ'} fontSize={28} fontWeight={700} fontFamily={FONT} fill={C.acc} />
        <Txt text={'・AG-UI に準拠。AG-UI のサーバーへ、変換のコードなしでつながる'} fontSize={28} fontFamily={FONT} fill={C.ink} />
      </Rect>
    </Rect>,
  );

  // 2. 自作なら書くもの と useChat
  view.add(
    <Rect ref={p2} opacity={0}>
      <Rect x={-470} y={-80} layout direction={'column'} gap={12}>
        <Txt text={'使わない場合に、画面側で自作するもの'} fontSize={30} fontWeight={700} fontFamily={FONT} fill={C.mute} />
        {DIY.map((d) => (
          <Rect ref={diy} width={820} height={76} radius={10} fill={'#fff'} stroke={C.line} lineWidth={2} opacity={0}
            alignItems={'center'} padding={[0, 24]} layout>
            <Txt text={d} fontSize={27} fontFamily={FONT} fill={C.ink} />
          </Rect>
        ))}
      </Rect>
      <Rect ref={use} x={470} y={-80} layout direction={'column'} gap={12} opacity={0}>
        <Txt text={'TanStack AI を使うと (デモの実物)'} fontSize={30} fontWeight={700} fontFamily={FONT} fill={C.acc} />
        <Code size={24} width={820} stroke={C.acc} lines={[
          '// web/src/ChatPanel.tsx',
          '!const { messages, sendMessage,',
          '!        isLoading, error } = useChat({',
          '  threadId,',
          '  // つなぎ先は AG-UI の URL 1つ',
          '!  connection: fetchServerSentEvents(',
          '!    `${GATEWAY}/agent`),',
          '});',
          '',
          '// 左の6つは、この呼び出しが受け持つ',
        ]} />
      </Rect>
    </Rect>,
  );

  // 3. parts で描き分ける
  view.add(
    <Rect ref={p3} opacity={0}>
      <Code ref={parts} y={-120} size={26} title={'届いた内容は、メッセージごとの部品 (parts) に整理されて渡ってくる (web/src/ChatPanel.tsx を簡略化)'} lines={[
        'm.parts.map((p) => {',
        '!  if (p.type === "text")      return <p>{p.content}</p>;          // 文章',
        '!  if (p.type === "tool-call") return <ToolLine name={p.name} />;  // 「〇〇を使いました」',
        '!  if (p.type === "activity")  return <McpAppView … />;            // 操作画面',
        '})',
        '',
        '// 「申請なら」「会議室なら」のような、ツールごとの分岐はどこにもない',
      ]} />
      <Rect ref={zero} y={250} width={1640} height={110} radius={14} fill={C.accBg} stroke={C.acc} lineWidth={3} opacity={0}>
        <T text={'だから、道具箱にツールが増えても、画面のコードは変えなくてよい'} size={34} bold color={C.acc} />
      </Rect>
    </Rect>,
  );

  // 4. 利点と注意
  view.add(
    <Rect ref={p4} opacity={0}>
      {MERITS.map(([h, d], i) => (
        <Rect ref={merits} y={-310 + i * 145} width={1600} height={125} radius={16} fill={'#fff'} stroke={C.line} lineWidth={3}
          opacity={0} layout direction={'column'} justifyContent={'center'} padding={[0, 40]} gap={8}>
          <Txt text={h} fontSize={36} fontWeight={700} fontFamily={FONT} fill={C.ink} />
          <Txt text={d} fontSize={27} fontFamily={FONT} fill={C.mute} />
        </Rect>
      ))}
      <Rect ref={caveat} y={290} width={1600} layout direction={'column'} gap={8} padding={[20, 40]} radius={14} fill={C.panel} opacity={0}>
        <Txt text={'注意: 版の変化が速いので固定して使う'} fontSize={28} fontWeight={700} fontFamily={FONT} fill={C.ink} />
        <Txt text={'MAF の承認待ちは、TanStack AI の型付きの承認の仕組みにそのまま乗らなかった (検証時点)'} fontSize={26} fontFamily={FONT} fill={C.ink} />
      </Rect>
    </Rect>,
  );

  yield* step('TanStack');
  yield* say('TanStack は、用途ごとに独立したライブラリの集まり');
  yield* sequence(0.1, ...libs.map((l) => l.opacity(1, 0.3)));
  yield* step('画面側だけ');
  yield* say('今回は画面側の useChat だけを使う。サーバー側は MAF');

  yield* step('自作なら');
  yield* all(p1().opacity(0, 0.4), p2().opacity(1, 0.4), say('使わなければ、AG-UI を読む処理を画面ごとに自作する'));
  yield* sequence(0.15, ...diy.map((d) => d.opacity(1, 0.3)));
  yield* step('useChat');
  yield* say('TanStack AI なら、この呼び出し1つで済む');
  yield* all(use().opacity(1, 0.5), ...diy.map((d) => d.opacity(0.45, 0.4)));

  yield* step('parts');
  yield* all(p2().opacity(0, 0.4), p3().opacity(1, 0.4), say('画面は、届いた部品を種類ごとに描くだけ'));
  yield* step('0行');
  yield* say('ツールごとの分岐がないので、道具が増えても画面はそのまま');
  yield* zero().opacity(1, 0.5);

  yield* step('利点');
  yield* all(p3().opacity(0, 0.4), p4().opacity(1, 0.4), say('TanStack AI を使う意味'));
  yield* sequence(0.25, ...merits.map((m) => m.opacity(1, 0.4)));
  yield* step('注意');
  yield* say('新しいライブラリなので、版を固定して使う');
  yield* caveat().opacity(1, 0.4);
  yield* waitFor(0.5);
});
