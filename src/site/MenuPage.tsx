// The menu. First the pasta, as a sheet of blue paper punched with holes: shapes across, sauces down,
// and the sauce showing through where they meet. Then everything else, on the pale side.
import { useState, type KeyboardEvent } from 'react';
import type { MenuCategory, MenuItem } from '@profitstudio/restaurant-engine';
import { useReadable } from '@profitstudio/restaurant-engine/react';
import { useContent } from '../lib/content';
import { price } from '../lib/format';
import { itemImage } from '../lib/images';
import { fromPrice, isThere, same, small, together, useShapes, type Shape } from '../lib/shapes';
import { menu } from '../lib/store';
import { Counter } from './Counter';
import { Plate } from './Home';
import { Edge, Photo, Raw, Torn } from './Paper';
import { goTo, slug, useMedia, useUi } from './ui';

export function MenuPage() {
  const c = useContent(); const s = useShapes();
  const { menu: m, error } = useReadable(menu);
  const wide = useMedia('(min-width: 1000px)');
  const cats = (m?.categories ?? []).filter((x) => x.items.length > 0);
  const isPasta = (x: MenuCategory) => x.items.filter((i) => s.sauces.includes(i)).length * 2 > x.items.length;
  const pasta = cats.filter(isPasta); const rest = cats.filter((x) => !isPasta(x));
  return (
    <div className="menu">
      <h1 className="sr-only">Menu</h1>
      {cats.length > 1 && (
        <nav aria-label="Menu" className="menu-words">
          {[...pasta, ...rest].map((x) => <a key={x.id} href={`#c-${slug(x.name)}`} onClick={(e) => { e.preventDefault(); goTo(`c-${slug(x.name)}`); }}>{small(x.name)}</a>)}
        </nav>
      )}
      {c.on('notice.show') && <p className="notice">{c.text('notice.text')}</p>}
      {!m && <p className="lead menu-wait" role="status">{error ? 'The menu could not be loaded. Try again in a moment.' : 'Loading the menu…'}</p>}
      {m && pasta.map((x) => (
        <section key={x.id} id={`c-${slug(x.name)}`} className="pasta" aria-labelledby={`h-${slug(x.name)}`}>
          <div className="pasta-head"><h2 id={`h-${slug(x.name)}`} className="huge ink" tabIndex={-1}>{small(x.name)}</h2>{x.description && <p className="lead">{x.description}</p>}</div>
          {wide && s.all.length > 1 ? <Matrix items={x.items} currency={m.currency} /> : <SauceRows items={x.items} currency={m.currency} />}
        </section>
      ))}
      {m && rest.length > 0 && (
        <div className="pale menu-rest">
          <Edge side="top" />
          {rest.map((x) => <Category key={x.id} cat={x} />)}
          <Edge side="bottom" />
        </div>
      )}
    </div>
  );
}

function Matrix({ items, currency }: { items: MenuItem[]; currency: string }) {
  const s = useShapes(); const ui = useUi();
  const [at, setAt] = useState<{ item: string; shape: Shape } | null>(null);
  const cols = s.all; const chosen = cols.findIndex((x) => x.name === s.chosen?.name);
  // Arrow keys walk over the sheet; Tab goes from sauce to sauce, always under the shape in hand.
  const walk = (e: KeyboardEvent<HTMLTableElement>) => {
    const step = { ArrowRight: [0, 1], ArrowLeft: [0, -1], ArrowDown: [1, 0], ArrowUp: [-1, 0] }[e.key];
    const cell = (e.target as HTMLElement).closest<HTMLElement>('[data-cell]'); if (!step || !cell) return;
    const [r, k] = cell.dataset.cell!.split(',').map(Number);
    const next = e.currentTarget.querySelector<HTMLElement>(`[data-cell="${r! + step[0]!},${k! + step[1]!}"]`);
    if (next) { e.preventDefault(); next.focus(); }
  };
  return (
    <table className="matrix" onKeyDown={walk} onPointerLeave={() => setAt(null)}>
      <caption className="sr-only">Shapes across, sauces down. Each button opens that pasta.</caption>
      <thead>
        <tr>
          <th scope="col"><span className="matrix-ask" id="matrix-ask">Pick a shape.<br />Then go down to a sauce.</span></th>
          {cols.map((x, k) => (
            <th key={x.name} scope="col" data-on={k === chosen || undefined}>
              <label className="piece" data-gone={!x.available || undefined}>
                <input type="radio" name="matrix" value={x.name} checked={k === chosen} disabled={!x.available} onChange={() => s.choose(x.name)} />
                <Raw shape={x} upright sizes={x.long ? '700px' : '140px'} eager />
                <span className="piece-name">{small(x.name)}{!x.available && <small> sold out</small>}</span>
              </label>
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {items.map((i, r) => {
          const shape = at?.item === i.id ? at.shape : s.shapeFor(i); const own = s.madeFor(i); const there = isThere(i); const path = itemImage(i); const cost = fromPrice(i); const group = s.groupOf(i);
          return (
            <tr key={i.id} data-gone={!there || undefined}>
              <th scope="row">
                <button type="button" className="matrix-name" disabled={!there} onClick={() => ui.openDish(i)} aria-label={`Choose ${together(i, s.shapeFor(i))}`}>
                  <span className="big">{together(i, shape)}</span>
                </button>
                <span className="matrix-text">{i.description}</span>
                <span className="matrix-cost">{there ? cost !== null && <span className="num cost">{price(cost, currency)}</span> : 'sold out today'}</span>
              </th>
              {cols.map((x, k) => {
                const has = there && x.available && !!group?.options.some((o) => o.available && same(o.name, x.name));
                return (
                  <td key={x.name} data-on={k === chosen || undefined}>
                    <button type="button" className={`hole${own?.name === x.name ? ' hole--own' : ''}`} data-cell={`${r},${k}`} disabled={!has} tabIndex={k === chosen ? 0 : -1}
                      onPointerEnter={() => setAt({ item: i.id, shape: x })} onFocus={() => setAt({ item: i.id, shape: x })} onBlur={() => setAt(null)}
                      onClick={() => ui.openDish(i, x.name)} aria-label={`${together(i, x)}${own?.name === x.name ? ', the pair we cook most' : ''}`}>
                      <span className="hole-in">{path && <Photo path={path} sizes="420px" eager={r < 4} style={{ left: `${(k / Math.max(1, cols.length - 1)) * -100}%` }} />}</span>
                    </button>
                  </td>
                );
              })}
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}

function SauceRows({ items, currency }: { items: MenuItem[]; currency: string }) {
  const s = useShapes(); const ui = useUi();
  return (
    <>
      {s.all.length > 1 && <div className="rows-counter"><p id="rows-ask" className="rows-ask">Pick a shape. Every sauce below is served with it.</p><Counter labelledBy="rows-ask" name="menu-counter" eager /></div>}
      <ul className="rows">
        {items.map((i, n) => {
          const shape = s.shapeFor(i); const own = s.madeFor(i); const there = isThere(i); const path = itemImage(i); const cost = fromPrice(i);
          return (
            <li key={i.id} className="row" data-gone={!there || undefined}>
              {path && <button type="button" className="row-pic" tabIndex={-1} aria-hidden="true" disabled={!there} onClick={() => ui.openDish(i)}><Torn path={path} sizes="(min-width: 600px) 50vw, 60vw" flip={n % 2 === 1} eager={n < 2} /></button>}
              <div className="row-words">
                <h3 className="big">{s.groupOf(i) ? together(i, shape) : small(i.name)}</h3>
                <p>{i.description}{shape && own && !same(own.name, shape.name) ? <span className="shown"> Shown with {small(own.name)}.</span> : null}</p>
                <p className="buy">{cost !== null && <span className="num cost">{price(cost, currency)}</span>}{there ? <button type="button" className="label-btn" onClick={() => ui.openDish(i)} aria-label={`Choose ${together(i, shape)}`}>Choose</button> : <span className="gone">Sold out today</span>}</p>
              </div>
            </li>
          );
        })}
      </ul>
    </>
  );
}

function Category({ cat }: { cat: MenuCategory }) {
  const pictured = cat.items.filter((i) => itemImage(i)); const id = slug(cat.name);
  return (
    <section id={`c-${id}`} className={`cat${pictured.length ? '' : ' cat--list'}`} data-count={cat.items.length} aria-labelledby={`h-${id}`}>
      <div className="cat-head"><h2 id={`h-${id}`} className="huge" tabIndex={-1}>{small(cat.name)}</h2>{cat.description && <p className="lead">{cat.description}</p>}</div>
      <div className="cat-items">{cat.items.map((i, n) => <Plate key={i.id} item={i} className={`cat-plate--${n % 4}`} sizes="(min-width: 900px) 46vw, 80vw" />)}</div>
    </section>
  );
}
