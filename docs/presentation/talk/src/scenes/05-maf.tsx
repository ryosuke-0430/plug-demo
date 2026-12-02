// 場面5: MAF とは。系譜 → LLM・エージェント・ワークフローの違い → 4つの領域 → 向く・向かない
// 事実は Microsoft Learn の Agent Framework Overview と 1.0 の発表記事による (読む用の資料 5-4 と同じ出典)
import {makeScene2D, Rect, Txt, Line} from '@motion-canvas/2d';
import {all, createRef, createRefArray, sequence, waitFor} from '@motion-canvas/core';
import {C, FONT, T, caption, heading, step} from '../lib';

const LEVELS = [
  ['LLM 単体', '文章を受けて、文章を返す', '「この文を要約して」'],
  ['エージェント', '道具を自分で選んで呼び、結果を見て次を決める', '「在庫を調べて、足りなければ発注の下書きを」'],
  ['ワークフロー', '人が決めた順番・分岐・承認で動かす', '「分類 → 返品なら承認 → 返金」'],
];
const AREAS = [
  ['Agents', 'LLM が道具を選んで動く'],
  ['Workflows', '順番・分岐・承認をコードで決める'],
  ['Harness', '長い仕事向け (計画・TODO・承認)'],
  ['Integrations', 'モデル・MCP・画面などへの接続'],
];
const GOOD = ['手順の途中に、人の承認や分岐がある', '複数の AI に役割を分けて動かす', '長く動き、止めて再開する', '既存の道具を MCP でつなぐ'];
const BAD = ['質問に1回答えるだけ', '決まった入力に、決まった処理をするだけ'];

export default makeScene2D(function* (view) {
  view.fill(C.bg);
  const say = caption(view);
  heading(view, '3. MAF (Microsoft Agent Framework) とは');
  const sk = createRef<Rect>(), ag = createRef<Rect>(), maf = createRef<Rect>();
  const wires = createRefArray<Line>();
  const part1 = createRef<Rect>(), part2 = createRef<Rect>(), part3 = createRef<Rect>(), part4 = createRef<Rect>();
  const rows = createRefArray<Rect>();
  const areas = createRefArray<Rect>();
  const goods = createRefArray<Rect>();

  // 1. 系譜
  view.add(
    <Rect ref={part1}>
      <Line ref={wires} points={[[-430, -220], [-120, -90]]} stroke={C.line} lineWidth={4} endArrow arrowSize={14} end={0} />
      <Line ref={wires} points={[[-430, 60], [-120, -50]]} stroke={C.line} lineWidth={4} endArrow arrowSize={14} end={0} />
      <Rect ref={sk} x={-660} y={-220} width={460} height={160} radius={14} fill={'#fff'} stroke={C.line} lineWidth={3}
        opacity={0} layout direction={'column'} padding={[24, 30]} gap={10}>
        <Txt text={'Semantic Kernel'} fontSize={36} fontWeight={700} fontFamily={FONT} fill={C.ink} />
        <Txt text={'会話の状態・記録・多くのモデル'} fontSize={26} fontFamily={FONT} fill={C.mute} />
      </Rect>
      <Rect ref={ag} x={-660} y={60} width={460} height={160} radius={14} fill={'#fff'} stroke={C.line} lineWidth={3}
        opacity={0} layout direction={'column'} padding={[24, 30]} gap={10}>
        <Txt text={'AutoGen'} fontSize={36} fontWeight={700} fontFamily={FONT} fill={C.ink} />
        <Txt text={'複数の AI を簡単に書ける'} fontSize={26} fontFamily={FONT} fill={C.mute} />
      </Rect>
      <Rect ref={maf} x={330} y={-70} width={880} height={400} radius={18} fill={C.accBg} stroke={C.acc} lineWidth={4}
        opacity={0} layout direction={'column'} padding={[34, 44]} gap={16}>
        <Txt text={'MAF'} fontSize={60} fontWeight={700} fontFamily={FONT} fill={C.acc} />
        <Txt text={'AI エージェントとワークフローを作る、Microsoft の OSS'} fontSize={30} fontWeight={700} fontFamily={FONT} fill={C.ink} />
        <Txt text={'・2つの後継。同じチームが開発'} fontSize={28} fontFamily={FONT} fill={C.ink} />
        <Txt text={'・.NET と Python (Go はプレビュー)。MIT ライセンス'} fontSize={28} fontFamily={FONT} fill={C.ink} />
        <Txt text={'・1.0 は 2026年4月。モデルは Azure OpenAI・Claude なども'} fontSize={28} fontFamily={FONT} fill={C.ink} />
      </Rect>
    </Rect>,
  );

  // 2. LLM・エージェント・ワークフロー
  view.add(
    <Rect ref={part2} opacity={0}>
      {LEVELS.map(([h, d, e], i) => (
        <Rect ref={rows} y={-250 + i * 200} width={1720} height={170} radius={16} fill={'#fff'} stroke={C.line} lineWidth={3}
          opacity={0} layout alignItems={'center'} padding={[0, 40]} gap={40}>
          <Txt text={h} width={300} fontSize={38} fontWeight={700} fontFamily={FONT} fill={C.ink} />
          <Rect direction={'column'} layout gap={12}>
            <Txt text={d} fontSize={32} fontFamily={FONT} fill={C.ink} />
            <Txt text={'例: ' + e} fontSize={26} fontFamily={FONT} fill={C.mute} />
          </Rect>
        </Rect>
      ))}
    </Rect>,
  );

  // 3. 4つの領域
  view.add(
    <Rect ref={part3} opacity={0}>
      {AREAS.map(([h, d], i) => (
        <Rect ref={areas} x={-645 + i * 430} y={-130} width={390} height={240} radius={16} fill={'#fff'} stroke={C.line}
          lineWidth={3} opacity={0} layout direction={'column'} padding={30} gap={18}>
          <Txt text={h} fontSize={38} fontWeight={700} fontFamily={FONT} fill={C.ink} />
          <Txt text={d} fontSize={28} fontFamily={FONT} fill={C.mute} textWrap width={330} />
        </Rect>
      ))}
      <Rect y={170} width={1680} height={100} radius={14} fill={C.panel}>
        <T text={'下に共通の部品: モデルへの接続・会話の状態・記憶・割り込み処理・MCP クライアント'} size={28} color={C.mute} />
      </Rect>
    </Rect>,
  );

  // 4. 向く・向かない
  view.add(
    <Rect ref={part4} opacity={0}>
      <T text={'向いている'} size={36} bold color={C.acc} x={-440} y={-350} />
      <T text={'向かない (普通の関数や LLM の直接呼び出しで足りる)'} size={30} bold color={C.mute} x={440} y={-350} />
      {GOOD.map((g, i) => (
        <Rect ref={goods} x={-440} y={-240 + i * 130} width={820} height={110} radius={14} fill={C.accBg} stroke={C.acc}
          lineWidth={3} opacity={0}>
          <T text={g} size={30} bold />
        </Rect>
      ))}
      {BAD.map((b, i) => (
        <Rect x={440} y={-240 + i * 130} width={820} height={110} radius={14} fill={'#fff'} stroke={C.line} lineWidth={3}>
          <T text={b} size={30} color={C.mute} />
        </Rect>
      ))}
    </Rect>,
  );

  yield* step('系譜');
  yield* say('MAF は、Microsoft のエージェント開発の基盤');
  yield* sequence(0.2, sk().opacity(1, 0.4), ag().opacity(1, 0.4));
  yield* all(...wires.map((w) => w.end(1, 0.5)), maf().opacity(1, 0.5));

  yield* step('3つの段階');
  yield* all(part1().opacity(0, 0.4), part2().opacity(1, 0.4), say('LLM 単体・エージェント・ワークフローは、ここが違う'));
  yield* sequence(0.25, ...rows.map((r) => r.opacity(1, 0.4)));
  yield* step('誰が決めるか');
  yield* say('エージェントは AI が次の一手を決め、ワークフローはコードが決める');
  yield* all(rows[1].stroke(C.acc, 0.4), rows[2].stroke(C.acc, 0.4));

  yield* step('4つの領域');
  yield* all(part2().opacity(0, 0.4), part3().opacity(1, 0.4), say('MAF は4つの領域でできている'));
  yield* sequence(0.2, ...areas.map((a) => a.opacity(1, 0.4)));
  yield* step('つなぐ部分');
  yield* say('今日の話は、このうち「つなぐ」部分。画面と道具を何でつなぐか');
  yield* all(areas[3].stroke(C.acc, 0.4), areas[3].fill(C.accBg, 0.4));

  yield* step('向く・向かない');
  yield* all(part3().opacity(0, 0.4), part4().opacity(1, 0.4), say('質問に答えるだけなら、MAF は要らない'));
  yield* step('効くところ');
  yield* say('効くのは、手順・承認・複数の AI の連携があるとき');
  yield* sequence(0.2, ...goods.map((g) => g.opacity(1, 0.4)));
  yield* waitFor(0.5);
});
