// The home page: the packet torn open over a dish, the counter of shapes, the piece in hand very
// large, four sauces through the paper, plates on its pale side, a packet to take home, the die, the room.
import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react';
import type { MenuItem } from '@profitstudio/restaurant-engine';
import { useReadable } from '@profitstudio/restaurant-engine/react';
import { useContent } from '../lib/content';
import { price } from '../lib/format';
import { imageUrl, itemImage, picture } from '../lib/images';
import { Link } from '../lib/router';
import { fromPrice, isThere, lineFor, same, small, together, useShapes, type Shape } from '../lib/shapes';
import { menu } from '../lib/store';
import { Counter } from './Counter';
import { WithNumerals } from './Num';
import { Edge, Photo, Raw, Tear, Torn } from './Paper';
import { calm, useUi } from './ui';

export function Home() {
  const { menu: m, error } = useReadable(menu);
  return (
    <>
      <Hero />
      {m && <><InHand /><Sauces /><Plates /></>}
      {(m || error) && <><DieTeaser /><Room /></>}
    </>
  );
}

const photoReady = (path: string) => new Promise<void>((done) => {
  const p = picture({ path }); if (!p) return done();
  const img = new Image(); img.sizes = '115vw'; if (p.avifSrcSet) img.srcset = p.avifSrcSet; img.src = p.src;
  img.decode().then(() => done(), () => done()); window.setTimeout(done, 700);
});

function Hero() {
  const c = useContent(); const s = useShapes(); const ui = useUi();
  const { menu: m, error } = useReadable(menu);
  // The paper closes over one dish, the picture changes behind it, and it opens on the next.
  const [shown, setShown] = useState<Shape | null>(null);
  const [closed, setClosed] = useState(() => !calm());
  const shape = shown && s.all.some((x) => x.name === shown.name && x.available) ? shown : s.chosen;
  const dish = s.dishOf(shape); const path = dish && itemImage(dish);
  const turn = useRef(0);
  const target = s.chosen?.name;
  useEffect(() => {
    if (!s.chosen) return;
    if (!shown || !s.picked) { setShown(s.chosen); return; } // the first dish, and what the owner changes: no show
    if (shape?.name === target) return;
    const mine = ++turn.current; const next = s.chosen;
    const nextPath = (() => { const d = s.dishOf(next); return d && itemImage(d); })();
    if (calm()) { setShown(next); return; }
    setClosed(true);
    const swap = async () => {
      await Promise.all([new Promise((r) => window.setTimeout(r, 300)), nextPath ? photoReady(nextPath) : null]);
      if (turn.current !== mine) return;
      setShown(next); requestAnimationFrame(() => requestAnimationFrame(() => { if (turn.current === mine) setClosed(false); }));
    };
    void swap();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [target]);
  const first = useRef(false);
  const open = useCallback(() => { if (first.current) return; first.current = true; window.setTimeout(() => { if (turn.current === 0) setClosed(false); }, 120); }, []);
  // Never wait for a picture for long: the paper opens on its own.
  useEffect(() => { const t = window.setTimeout(open, 900); return () => window.clearTimeout(t); }, [open]);

  // Without its picture the packet stays shut: the words and the button work the same.
  const [gone, setGone] = useState<string | null>(null);
  const shut = !path || !imageUrl(path) || gone === path;

  const cost = dish && fromPrice(dish);
  const own = dish && shape && s.groupOf(dish) ? shape : null;
  const title = dish ? together(dish, own) : error ? 'no menu just now' : shape?.dish ? together({ name: shape.dish }, shape) : '\u00a0';
  return (
    <section className="hero" aria-labelledby="counter-h">
      <Tear closed={closed || (shut && !!m)} className={`hero-tear${shut && m ? ' hero-tear--shut' : ''}`} eager>
        {path && imageUrl(path) && <Photo key={path} path={path} alt={dish ? together(dish, s.madeFor(dish)) : ''} sizes="(min-aspect-ratio: 3/2) 115vw, 130vw" eager first onReady={open} onGone={() => setGone(path)} />}
      </Tear>
      <div className="hero-words">
        <p className="hero-dish ink" aria-live="polite" style={{ '--len': title.length } as CSSProperties}>{title}</p>
        {/* Until the menu is here its place is kept, so nothing moves when it arrives. */}
        {!m && !error && <div className="hero-buy hero-buy--wait" aria-hidden="true"><span className="label-btn label-btn--big">Add to order</span><span className="text-btn">Portion and extras</span></div>}
        {dish && m && (
          <div className="hero-buy">
            <button type="button" className="label-btn label-btn--big" onClick={() => ui.addDish(dish)}><span>Add to order</span>{cost !== null && <span className="num">{price(cost, m.currency)}</span>}</button>
            <button type="button" className="text-btn" onClick={() => ui.openDish(dish)} aria-label={`Portion and extras for ${together(dish, own)}`}>Portion and extras</button>
          </div>
        )}
      </div>
      <div className="hero-counter">
        <div className="hero-ask">
          <h1 id="counter-h">{c.text('shapes.title')}</h1>
          {shape && <p className="hero-holds"><WithNumerals text={`${shape.holds}${shape.minutes ? ` ${shape.minutes} minutes in the water.` : ''}`} /></p>}
        </div>
        <Counter labelledBy="counter-h" name="counter" eager onPoint={(x) => { const d = s.dishOf(x); const p = d && itemImage(d); if (p) void photoReady(p); }} />
      </div>
    </section>
  );
}

/** The shape in hand, so close that the torn skin of the bronze die shows. */
function InHand() {
  const s = useShapes(); const x = s.chosen;
  if (!x) return null;
  return (
    <section className="inhand" aria-labelledby="inhand-h" data-long={x.long || undefined}>
      <div className="inhand-piece" key={x.name}><Photo path={x.picture.path} w={x.picture.w} alt={x.picture.alt} sizes={x.long ? '(min-width: 700px) 210vw, 440vw' : '(min-width: 700px) 64vw, 124vw'} /></div>
      <div className="inhand-words">
        <h2 id="inhand-h" className="huge ink">{small(x.name)}</h2>
        <p className="lead"><WithNumerals text={`${x.holds} ${x.fresh ? 'Fresh' : 'Dried'}, ${x.mm} mm${x.minutes ? `, ${x.minutes} minutes in the water` : ''}.`} /></p>
        <p><Link to="/menu" className="text-btn">Match it with a sauce</Link></p>
      </div>
    </section>
  );
}

function Sauces() {
  const c = useContent(); const s = useShapes(); const ui = useUi(); const { menu: m } = useReadable(menu);
  const list = c.list('home.sauces').map((r) => s.find(String(r.dish ?? ''))).filter((i): i is MenuItem => !!i && !!itemImage(i));
  if (!list.length || !m) return null;
  return (
    <section className="sauces" aria-label="Sauces">
      <div className="sauces-grid" data-count={list.length}>
        {list.map((i, n) => {
          const shape = s.shapeFor(i); const own = s.madeFor(i); const there = isThere(i); const cost = fromPrice(i);
          return (
            <article key={i.id} className="sauce">
              <button type="button" className="sauce-pic" tabIndex={-1} aria-hidden="true" onClick={() => ui.openDish(i)} disabled={!there}><Torn path={itemImage(i)!} sizes={n === 0 ? '(min-width: 900px) 66vw, 100vw' : '(min-width: 900px) 46vw, 100vw'} flip={n % 2 === 1} /></button>
              <div className="sauce-words">
                <h3 className="big">{together(i, shape)}</h3>
                <p>{i.description}{shape && own && !same(shape.name, own.name) ? <span className="shown"> Shown with {small(own.name)}.</span> : null}</p>
                <p className="buy">{cost !== null && <span className="num cost">{price(cost, m.currency)}</span>}{there ? <button type="button" className="label-btn" onClick={() => ui.openDish(i)} aria-label={`Choose ${together(i, shape)}`}>Choose</button> : <span className="gone">Sold out today</span>}</p>
              </div>
            </article>
          );
        })}
      </div>
      <p className="sauces-all"><Link to="/menu" className="big-link">all {s.sauces.length} sauces, every shape</Link></p>
    </section>
  );
}

function Plates() {
  const c = useContent(); const s = useShapes(); const { menu: m } = useReadable(menu);
  const list = c.list('home.plates').map((r) => s.find(String(r.dish ?? ''))).filter((i): i is MenuItem => !!i);
  if (!m) return null;
  return (
    <section className="pale plates" aria-labelledby="plates-h">
      <Edge side="top" />
      {list.length > 0 && <>
        <h2 id="plates-h" className="huge">{small(c.text('home.platesTitle'))}</h2>
        <div className="plates-grid">{list.map((i, n) => <Plate key={i.id} item={i} className={`plate--${n}`} sizes={n === 0 ? '(min-width: 900px) 62vw, 110vw' : '(min-width: 900px) 40vw, 80vw'} />)}</div>
      </>}
      <Packet />
    </section>
  );
}

/** A dish cut out on the pale side, with its words beside it. Without a picture the words stand alone. */
export function Plate({ item: i, sizes, className = '' }: { item: MenuItem; sizes: string; className?: string }) {
  const { menu: m } = useReadable(menu); const ui = useUi(); const s = useShapes();
  const c = useContent(); const isPacket = same(i.name, c.text('home.packet'));
  const path = itemImage(i); const there = isThere(i); const cost = fromPrice(i);
  const asks = i.variants.length > 0 || i.modifierGroups.length > 0;
  const act = () => (asks ? ui.openDish(i) : ui.addDish(i));
  if (!m) return null;
  return (
    <article className={`plate ${className}${path ? '' : ' plate--words'}`} data-gone={!there || undefined}>
      {path && <button type="button" className="plate-pic" tabIndex={-1} aria-hidden="true" onClick={() => ui.openDish(i)} disabled={!there}>{isPacket ? <PacketPicture shape={s.shapeFor(i)} path={path} brand={c.text('brand.name')} sizes={sizes} /> : /\.jpe?g$/i.test(path) ? <Photo path={path} sizes={sizes} className="is-photo" /> : <Photo path={path} sizes={sizes} />}</button>}
      <div className="plate-words">
        <h3 className="big">{s.groupOf(i) && !isPacket ? together(i, s.shapeFor(i)) : small(i.name)}</h3>
        {i.description && <p>{i.description}</p>}
        <p className="buy">{cost !== null && <span className="num cost">{price(cost, m.currency)}</span>}{there ? <button type="button" className="label-btn" onClick={act} aria-label={`${asks ? 'Choose' : 'Add'} ${i.name}`}>{asks ? 'Choose' : 'Add'}</button> : <span className="gone">Sold out today</span>}</p>
      </div>
    </article>
  );
}

/** The packet, with the shape in hand printed on its label. */
function Packet() {
  const c = useContent(); const s = useShapes(); const ui = useUi(); const { menu: m } = useReadable(menu);
  const item = s.find(c.text('home.packet')); if (!item || !m || !itemImage(item)) return null;
  const shape = s.shapeFor(item); const cost = fromPrice(item); const there = isThere(item) && !!(!s.groupOf(item) || shape);
  const quick = !!lineFor(item, shape, s.groupOf(item));
  return (
    <div className="packet">
      <PacketPicture shape={shape} path={itemImage(item)!} brand={c.text('brand.name')} />
      {shape && <div className="packet-piece" aria-hidden="true"><Raw shape={shape} upright sizes="600px" /></div>}
      <div className="packet-words">
        <h2 className="huge">{small(c.text('home.packetTitle'))}</h2>
        <p className="lead">{c.text('home.packetText')}</p>
        <p className="buy">{cost !== null && <span className="num cost">{price(cost, m.currency)}</span>}
          {there ? <button type="button" className="label-btn label-btn--big" onClick={() => (quick ? ui.addDish(item) : ui.openDish(item))}>{shape ? `Add a packet of ${small(shape.name)}` : 'Add a packet'}</button> : <span className="gone">Sold out today</span>}</p>
      </div>
    </div>
  );
}
export function PacketPicture({ shape, path, brand, sizes = '(min-width: 900px) 420px, 62vw' }: { shape: Shape | null; path: string; brand: string; sizes?: string }) {
  return (
    <span className="packet-pic">
      <Photo path={path} sizes={sizes} />
      <span className="packet-label" aria-hidden="true"><span>{small(brand)}</span><strong style={{ '--len': Math.max(6, (shape?.name ?? 'pasta').length) } as React.CSSProperties}>{shape ? small(shape.name) : 'pasta'}</strong><span>{shape?.minutes ? `${shape.minutes} minutes` : ''}</span></span>
    </span>
  );
}

function DieTeaser() {
  const c = useContent(); const image = c.image('die.image');
  return (
    <section className="dieband" aria-labelledby="dieband-h">
      {image && <Tear top="pale" className="dieband-tear"><Photo path={image.path} w={image.w} alt={image.alt} sizes="(min-aspect-ratio: 3/2) 115vw, 150vw" /></Tear>}
      <div className="dieband-words">
        <h2 id="dieband-h" className="huge ink">{small(c.text('die.title'))}</h2>
        <div><p className="lead">{c.text('die.intro')}</p><p><Link to="/the-die" className="text-btn">How it is made</Link></p></div>
      </div>
    </section>
  );
}

function Room() {
  const c = useContent(); const { ordering: o } = useReadable(menu); const image = c.image('visit.image'); const a = o?.business.address;
  return (
    <section className="room" aria-labelledby="room-h">
      {image && <Torn path={image.path} alt={image.alt} sizes="(min-width: 900px) 62vw, 100vw" flip />}
      <div className="room-words">
        <h2 id="room-h" className="big">{small(c.text('visit.title'))}</h2>
        {a && <address>{a.line1}<br />{[a.locality, a.region].filter(Boolean).join(', ')} {a.postcode}</address>}
        <p><Link to="/visit" className="text-btn">Hours and delivery areas</Link></p>
      </div>
    </section>
  );
}
