// 場面6: 道具箱の中身。道具・差し込み口・操作画面・手順書・段取り表を、道具箱の例えで並べる
// 分け方は MAF の概念 (Tool・Integration・Skill・Workflow・Instructions) に合わせる
import {makeScene2D, Rect, Txt} from '@motion-canvas/2d';
import {all, createRef, createRefArray, waitFor} from '@motion-canvas/core';
import {C, FONT, caption, heading, step} from '../lib';

// [例え, 実体, 何か, 例, デモで使うか]
const ROWS: [string, string, string, string, boolean][] = [
  ['道具', 'Tool', 'AI が呼べる操作。決まった処理を確実に行う', '会議室を探す', true],
  ['差し込み口', 'MCP', '道具を別のサーバーに置き、どのアプリの AI からも使う', '道具箱の一覧に登録する', true],
  ['操作画面', 'MCP Apps', '道具が、自分のフォームや一覧を一緒に配る', '申請フォーム', true],
  ['手順書', 'Skill', '作業の手順と資料。AI が必要なときに読む', '帳票の書き方', false],
  ['段取り表', 'Workflow', '順番・分岐・人の承認を、コードで決める', '分類 → 承認 → 実行', false],
];
const CAPS = [
  '道具 = AI が呼べる操作。毎回同じ処理は、道具にする',
  '差し込み口 = MCP。道具を1か所に置けば、どのアプリからも使える',
  '操作画面 = MCP Apps。確定ボタンは人が押す',
  '手順書 = Skill。手順を AI に理解させたいときに使う',
  '段取り表 = Workflow。順番と承認を必ず守らせたいときに使う',
];

export default makeScene2D(function* (view) {
  view.fill(C.bg);
  const say = caption(view);
  heading(view, '4. 道具箱の中身');
  const rows = createRefArray<Rect>();
  const tags = createRefArray<Rect>();
  const rule = createRef<Rect>();

  ROWS.forEach(([h, en, d, e, used], i) => {
    view.add(
      <Rect ref={rows} y={-325 + i * 122} width={1780} height={108} radius={14} fill={'#fff'} stroke={C.line} lineWidth={3}
        opacity={0} layout alignItems={'center'} padding={[0, 32]} gap={24}>
        <Txt text={h} width={210} fontSize={38} fontWeight={700} fontFamily={FONT} fill={C.ink} />
        <Txt text={en} width={190} fontSize={28} fontWeight={700} fontFamily={'Consolas, monospace'} fill={C.acc} />
        <Rect direction={'column'} layout gap={6} width={980}>
          <Txt text={d} fontSize={30} fontFamily={FONT} fill={C.ink} />
          <Txt text={'例: ' + e} fontSize={24} fontFamily={FONT} fill={C.mute} />
        </Rect>
        <Rect ref={tags} width={230} radius={22} padding={[8, 0]} justifyContent={'center'} opacity={0}
          fill={used ? C.accBg : C.panel} stroke={used ? C.acc : C.line} lineWidth={2}>
          <Txt text={used ? 'デモで使う' : 'デモには未搭載'} fontSize={24} fontWeight={700} fontFamily={FONT}
            fill={used ? C.acc : C.mute} />
        </Rect>
      </Rect>,
    );
  });
  view.add(
    <Rect ref={rule} y={300} width={1780} height={96} radius={14} fill={C.panel} opacity={0}>
      <Txt text={'絶対に守らせたい決まり (権限・確定) は、AI への指示ではなく、AI の外 (承認・コード) で守る'}
        fontSize={30} fontWeight={700} fontFamily={FONT} fill={C.ink} />
    </Rect>,
  );

  for (let i = 0; i < ROWS.length; i++) {
    yield* step(ROWS[i][0]);
    yield* all(say(CAPS[i]), rows[i].opacity(1, 0.4), i > 0 ? rows[i - 1].stroke(C.line, 0.3) : waitFor(0),
      rows[i].stroke(C.acc, 0.3));
  }

  yield* step('決まり');
  yield* all(say('AI は指示を破ることがある。守らせたい決まりは AI の外に置く'), rows[ROWS.length - 1].stroke(C.line, 0.3),
    rule().opacity(1, 0.4));

  yield* step('デモの範囲');
  yield* say('今日のデモで見せるのは、道具・差し込み口・操作画面の3つ');
  yield* all(...tags.map((t) => t.opacity(1, 0.4)), ...rows.slice(3).map((r) => r.opacity(0.55, 0.4)));
  yield* waitFor(0.5);
});
