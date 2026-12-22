// The counter of the pasta shop: every shape at one scale, lying on the paper. Pick one and every
// sauce on the website is served with it.
import type { CSSProperties } from 'react';
import { small, useShapes, type Shape } from '../lib/shapes';
import { Raw } from './Paper';

export function Counter({ labelledBy, name, onPick, onPoint, eager, className = '' }: { labelledBy: string; name: string; onPick?(s: Shape): void; onPoint?(s: Shape): void; eager?: boolean; className?: string }) {
  const s = useShapes();
  if (!s.all.length) return null;
  const pick = (x: Shape) => { s.choose(x.name); onPick?.(x); };
  const piece = (x: Shape) => (
    <label key={x.name} className="piece" data-gone={!x.available || undefined} data-shape={small(x.name)} onPointerEnter={() => x.available && onPoint?.(x)}>
      <input type="radio" name={name} value={x.name} checked={s.chosen?.name === x.name} disabled={!x.available} onChange={() => pick(x)} />
      <Raw shape={x} sizes={x.long ? '(min-width: 700px) 45vw, 500px' : '180px'} eager={eager} />
      <span className="piece-name">{small(x.name)}{!x.available && <small> sold out</small>}</span>
    </label>
  );
  const short = s.all.filter((x) => !x.long); const long = s.all.filter((x) => x.long);
  return (
    <div className={`counter ${className}`} role="radiogroup" aria-labelledby={labelledBy} style={{ '--n': short.length } as CSSProperties}>
      <div className="counter-short">{short.map(piece)}</div>
      {long.length > 0 && <div className="counter-long">{long.map(piece)}</div>}
    </div>
  );
}
