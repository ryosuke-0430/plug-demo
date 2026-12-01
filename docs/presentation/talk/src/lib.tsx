// 全場面で共通に使う色・文字・字幕。色は灰色と強調1色に絞る (brief.md の方針)
import {Rect, Txt, View2D} from '@motion-canvas/2d';
import {createRef, Reference, ThreadGenerator, beginSlide, waitFor} from '@motion-canvas/core';

export const C = {
  bg: '#fafbfc',
  ink: '#15181b',
  mute: '#6a7178',
  line: '#cfd4d9',
  panel: '#f1f3f5',
  acc: '#1f5fd6',
  accBg: '#e6eefc',
};
export const FONT = 'Yu Gothic UI, Meiryo, Noto Sans JP, sans-serif';

/** 画面下の字幕。text を渡すたびに入れ替える */
export function caption(view: View2D) {
  const cap = createRef<Txt>();
  view.add(
    <Rect position={[0, 488]} width={1920} height={104} fill={'#ffffff'} stroke={C.line} lineWidth={2}>
      <Txt ref={cap} fontSize={40} fontWeight={700} fontFamily={FONT} fill={C.ink} text={''} />
    </Rect>,
  );
  return function* (text: string): ThreadGenerator {
    yield* cap().opacity(0, 0.15);
    cap().text(text);
    yield* cap().opacity(1, 0.25);
  };
}

/** 場面の見出し (左上) */
export function heading(view: View2D, text: string) {
  view.add(
    <Txt text={text} x={-900} y={-470} offset={[-1, -1]} fontSize={34} fontWeight={700} fontFamily={FONT} fill={C.mute} />,
  );
}

/**
 * 発表の区切り。発表モードではここで止まり、→ キーで先へ進む。
 * 動画に書き出すときや通しで見るときは、短く待って先へ進む。
 */
export function* step(name: string): ThreadGenerator {
  if ((globalThis as any).TALK_AUTOPLAY) yield* waitFor(0.8);
  else yield* beginSlide(name);
}

export function T(props: {text: string; size?: number; color?: string; bold?: boolean; ref?: Reference<Txt>; [k: string]: any}) {
  const {text, size = 30, color = C.ink, bold = false, ...rest} = props;
  return <Txt text={text} fontSize={size} fill={color} fontWeight={bold ? 700 : 400} fontFamily={FONT} {...rest} />;
}
