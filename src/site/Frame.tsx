// The frame of every public page: the brand printed at the top of the sheet, the words of the
// navigation at the bottom left with the order beside them (always in reach of a thumb), the order,
// the dish, and the footer.
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { MODE_NOTICES, type MenuItem } from '@profitstudio/restaurant-engine';
import { useReadable } from '@profitstudio/restaurant-engine/react';
import { useContent } from '../lib/content';
import { demo, isSimulated } from '../lib/engine';
import { phone, price } from '../lib/format';
import { isBundledPicture, itemImage } from '../lib/images';
import { Link, navigate } from '../lib/router';
import { lineFor, needsAsking, small, together, useShapes } from '../lib/shapes';
import { cart, forgetMyOrders, menu } from '../lib/store';
import { DishWindow } from './DishWindow';
import { WithNumerals } from './Num';
import { OrderDialog } from './Order';
import { statusWords } from './StatusLine';
import { calm, UiContext, type Ui } from './ui';

/**
 * Demo and preview only: what this website is, in the engine's words, at the foot of every page.
 * Nothing sits over the website itself (docs/DEMO-PRESENTATION.md): the checkout says it again above
 * "Place order". Callers branch on the build-time constant, so production never contains it.
 */
function DemoNotice() {
  const n = MODE_NOTICES[__RESTAURANT_MODE__ === 'demo' ? 'demo' : 'preview'];
  return <p className="footer-mode"><strong>{n.title}.</strong> {n.body}</p>;
}

const PAGES = [{ to: '/menu', label: 'menu' }, { to: '/the-die', label: 'the die' }, { to: '/visit', label: 'visit' }, { to: '/track', label: 'track' }];
/** Pages where the order is already the whole page: the bar keeps the words and drops the order button. */
const ORDER_PAGES = ['/cart', '/checkout'];
const SITE_IMAGES = ['die.image', 'visit.image'];

export function Frame({ path, children }: { path: string; children: ReactNode }) {
  const { itemCount, lines } = useReadable(cart);
  const { menu: m, ordering } = useReadable(menu);
  const c = useContent(); const s = useShapes();
  const usesBundled = useMemo(() => !isSimulated && (
    SITE_IMAGES.some((id) => isBundledPicture(c.image(id)?.path))
    || c.list('shapes.list').some((r) => isBundledPicture((r.picture as { path: string } | null)?.path))
    || (m?.categories ?? []).some((cat) => cat.items.some((i) => isBundledPicture(itemImage(i))))
  ), [c, m]);
  const name = c.text('brand.name'); const place = c.text('brand.place');
  // A display estimate from the engine's own line estimates; checkout shows the engine's quote.
  const estimate = useMemo(() => lines.reduce((n, l) => n + l.display.unitEstimate * l.quantity, 0), [lines]);

  const [orderOpen, setOrderOpen] = useState(false);
  const [dish, setDish] = useState<MenuItem | null>(null);
  const [said, setSaid] = useState('');
  const [toast, setToast] = useState('');
  const button = useRef<HTMLButtonElement>(null);

  const openOrder = useCallback(() => {
    if (location.pathname === '/checkout') { navigate('/cart'); return; } // checkout re-quotes when it opens again
    setOrderOpen(true);
  }, []);
  /** The label on the order gets its stamp; screen readers hear what went in. */
  const stamp = useCallback((words: string) => {
    setSaid(''); requestAnimationFrame(() => setSaid(words));
    if (!calm()) button.current?.animate([{ transform: 'none' }, { transform: 'translateY(-10px) rotate(-3deg) scale(1.08)', offset: 0.35 }, { transform: 'translateY(2px) scale(.97)', offset: 0.7 }, { transform: 'none' }], { duration: 420, easing: 'ease-out' });
  }, []);
  const openDish = useCallback((item: MenuItem, shape?: string) => { if (shape) s.choose(shape); setDish(item); }, [s]);
  const addDish = useCallback((item: MenuItem) => {
    const group = s.groupOf(item); const shape = s.shapeFor(item);
    const line = needsAsking(item, group) ? null : lineFor(item, shape, group);
    if (!line) { setDish(item); return; }
    cart.add(line); stamp(`${group ? together(item, shape) : item.name} added to your order.`);
  }, [s, stamp]);
  const ui = useMemo<Ui>(() => ({ openOrder, openDish, addDish }), [openOrder, openDish, addDish]);

  // Demo and preview: the demo back to its fixture, in this browser only. Production folds it away.
  const resetDemo = __RESTAURANT_MODE__ !== 'production' ? () => {
    if (!demo || !confirm('Reset the demo? Orders and changes made in this browser are removed.')) return;
    demo.reset(); cart.clear(); forgetMyOrders(); s.forget(); void menu.load();
    navigate('/');
    document.getElementById('main')?.focus({ preventScroll: true });
    setToast('The demo is reset.');
    window.setTimeout(() => setToast(''), 4500);
  } : undefined;

  useEffect(() => { setOrderOpen(false); setDish(null); }, [path]);

  const a = ordering?.business.address;
  const links = c.list('footer.links').map((x) => x.link as { href: string; label?: string } | null).filter((l): l is { href: string; label?: string } => !!l);
  const items = `${itemCount} ${itemCount === 1 ? 'item' : 'items'}`;
  const status = ordering && statusWords(ordering);

  return (
    <UiContext.Provider value={ui}>
      <div className={`site${path === '/' ? ' is-home' : ''}`}>
        <a className="skip" href="#main">Skip to content</a>
        <header className="strip">
          <Link to="/" className={`brand ink${name.length > 9 ? ' is-long' : ''}`} aria-label={`${name}, home`}>{small(name)}</Link>
          {status && <p className={`status strip-status ${status.tone}`}><strong>{status.head}</strong> <span><WithNumerals text={status.detail} /></span></p>}
        </header>
        <div className="bar">
          <nav aria-label="Pages" className="words">
            {PAGES.map((n) => <Link key={n.to} to={n.to} aria-current={path === n.to ? 'page' : undefined}>{n.label}</Link>)}
          </nav>
          {!ORDER_PAGES.includes(path) && (
            <button type="button" ref={button} className="order-btn" onClick={openOrder} aria-haspopup="dialog"
              aria-label={itemCount ? `Your order, ${items}${m ? `, ${price(estimate, m.currency)}` : ''}` : 'Your order, empty'}>
              <span>order</span>
              {itemCount > 0 && m && <><span className="count num" data-n={itemCount} /><span className="num order-sum" data-sum={price(estimate, m.currency)} /></>}
            </button>
          )}
        </div>

        <main id="main" tabIndex={-1}>{children}</main>

        <footer className="foot">
          <p className="foot-name ink" aria-hidden="true" style={{ ['--n' as string]: name.length }}>{small(name)}</p>
          <div className="foot-in">
            <div className="foot-col">
              {place && <p>{place}</p>}
              {a && <address>{a.line1}{a.line2 ? `, ${a.line2}` : ''}<br />{[a.locality, a.region].filter(Boolean).join(', ')} {a.postcode}</address>}
              {ordering?.business.phone && <a href={`tel:${ordering.business.phone}`}>{phone(ordering.business.phone)}</a>}
              {links.map((l, i) => <a key={i} href={l.href} rel="noopener">{l.label || l.href.replace(/^(mailto|tel):/, '')}</a>)}
            </div>
            <div className="foot-small">
              {__RESTAURANT_MODE__ !== 'production' && <DemoNotice />}
              {c.text('footer.note') && <p>{c.text('footer.note')}</p>}
              {/* The bundled pictures are AI illustrations. The demo and preview always say so; a live
                  site says so quietly only while it still shows one of them. */}
              {isSimulated
                ? <p>The food, paper and room pictures are AI illustrations made for this demo.</p>
                : usesBundled && <p>Illustrative food pictures made with AI.</p>}
              <p className="foot-links">
                <Link to="/admin">{__RESTAURANT_MODE__ === 'demo' ? 'Demo dashboard' : 'Restaurant dashboard'}</Link>
                {__RESTAURANT_MODE__ !== 'production' && <button type="button" onClick={resetDemo}>{MODE_NOTICES.demo.reset}</button>}
              </p>
            </div>
          </div>
        </footer>

        <OrderDialog open={orderOpen} onClose={() => setOrderOpen(false)} />
        {dish && m && <DishWindow key={dish.id} item={dish} currency={m.currency} onClose={(added) => { setDish(null); if (added) stamp(`${added} added to your order.`); }} />}
        <p className="sr-only" role="status" aria-live="polite">{said}</p>
        <div className="toast-region" role="status" aria-live="polite">{toast && <p className="toast">{toast}</p>}</div>
      </div>
    </UiContext.Provider>
  );
}
