// The blue sugar paper: a tear across the page, the edge where one side of the paper meets the other,
// a window torn over a photograph, and a raw piece of pasta lying on it.
import type { CSSProperties, ReactNode } from 'react';
import type { Shape } from '../lib/shapes';
import { picture } from '../lib/images';

export function Photo({ path, w, alt = '', sizes, className, eager, first, style, onReady, onGone }: { path: string; w?: number; alt?: string; sizes: string; className?: string; eager?: boolean; first?: boolean; style?: CSSProperties; onReady?(): void; onGone?(): void }) {
  const p = picture({ path, w });
  if (!p) return null;
  return (
    <picture>
      {p.avifSrcSet && <source type="image/avif" srcSet={p.avifSrcSet} sizes={sizes} />}
      <img src={p.src} srcSet={p.srcSet} sizes={sizes} alt={alt} className={className} style={style} draggable={false}
        loading={eager ? 'eager' : 'lazy'} decoding="async" fetchPriority={first ? 'high' : undefined} onLoad={onReady} onError={onGone} ref={onReady ? (el) => { if (el?.complete && el.naturalWidth) onReady(); } : undefined} />
    </picture>
  );
}

const PAPER = 'max(112vw, 1000px)';
/** One half of a torn sheet. It is wider than the page, so both sides run out of it. */
const Half = ({ side, pale, eager }: { side: 'top' | 'bottom'; pale?: boolean; eager?: boolean }) => (
  <Photo path={`photos/tear-${side}${pale ? '-pale' : ''}.png`} sizes={PAPER} className={`half half--${side}`} eager={eager} />
);

/** The paper torn across the page with a photograph in the gap. `closed` brings the halves together over it. */
export function Tear({ children, closed, top = 'blue', bottom = 'blue', className = '', eager }: { children: ReactNode; closed?: boolean; top?: 'blue' | 'pale'; bottom?: 'blue' | 'pale'; className?: string; eager?: boolean }) {
  return (
    <div className={`tear ${className}`} data-closed={closed || undefined}>
      <div className="tear-photo">{children}</div>
      <Half side="top" pale={top === 'pale'} eager={eager} /><Half side="bottom" pale={bottom === 'pale'} eager={eager} />
    </div>
  );
}

/** Where a section on the pale side begins ("top") or ends ("bottom"): the blue sheet torn over it. */
export const Edge = ({ side }: { side: 'top' | 'bottom' }) => <div className={`edge edge--${side}`} aria-hidden="true"><Half side={side} /></div>;

/** A window torn in the blue paper, with the photograph of a dish behind it. */
export function Torn({ path, alt = '', sizes, flip, className = '', eager }: { path: string; alt?: string; sizes: string; flip?: boolean; className?: string; eager?: boolean }) {
  return (
    <span className={`torn ${className}`} data-flip={flip || undefined}>
      <Photo path={path} alt={alt} sizes={sizes} className="torn-photo" eager={eager} />
      <Photo path="photos/window.png" sizes={sizes} className="torn-frame" eager={eager} />
    </span>
  );
}

/** One raw piece at the page's scale (--mm is the size of a millimetre). `upright` stands the long ones up. */
export function Raw({ shape, sizes, upright, eager, className = '' }: { shape: Shape; sizes: string; upright?: boolean; eager?: boolean; className?: string }) {
  const { path } = shape.picture; const { w, h } = shape; const k = shape.mm / Math.max(w, h); const turn = upright && shape.long;
  const wide = +(w * k).toFixed(2); const high = +(h * k).toFixed(2);
  return (
    <span className={`raw ${className}`} data-turn={turn || undefined} style={{ '--rw': turn ? high : wide, '--rh': turn ? wide : high, '--iw': wide, '--ih': high } as CSSProperties}>
      <Photo path={path} w={w} sizes={sizes} eager={eager} />
    </span>
  );
}
