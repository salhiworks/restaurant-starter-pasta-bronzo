// After the order: the confirmation and the tracking page. The packet from the first screen closes over
// the dish step by step and is sealed when the food is ready; a kitchen timer counts the minutes.
// The engine decides every status and every time.
import { useEffect, useState, type CSSProperties } from 'react';
import { readTrackingToken, trackingPath, type OrderStatus, type TrackedOrder } from '@profitstudio/restaurant-engine';
import { useReadable, useTracking } from '@profitstudio/restaurant-engine/react';
import { client, demo, isSimulated } from '../lib/engine';
import { money, phone, timeIn } from '../lib/format';
import { Link, onNavigate } from '../lib/router';
import { itemImage } from '../lib/images';
import { useShapes } from '../lib/shapes';
import { menu, myOrders } from '../lib/store';
import { Words } from './Checkout';
import { useNames } from './names';
import { WithNumerals } from './Num';
import { Photo, Raw, Tear } from './Paper';

const STATUS: Record<OrderStatus, string> = {
  received: 'Waiting for the restaurant to accept', accepted: 'Accepted', preparing: 'In the water', ready: 'Ready',
  out_for_delivery: 'Out for delivery', completed: 'Completed', rejected: 'Not accepted', cancelled: 'Cancelled', expired: 'Not accepted in time', no_show: 'Not picked up',
};
/** How far the paper has closed over the dish at each step: open, closing, sealed, and open again on your table. */
const SHUT: Partial<Record<OrderStatus, number>> = { received: 0, accepted: 0.16, preparing: 0.46, ready: 1, out_for_delivery: 1, completed: 0 };
const REASON: Record<string, string> = {
  sold_out: 'Something you ordered sold out.', closing: 'The kitchen is closing.', too_busy: 'The kitchen is too busy right now.',
  outside_area: 'The address is outside the delivery area.', customer_request: 'Cancelled at your request.', test: 'This was a test order.', other: '',
};
const FINAL_BAD: OrderStatus[] = ['rejected', 'cancelled', 'expired', 'no_show'];
const deviceTz = Intl.DateTimeFormat().resolvedOptions().timeZone;
/** Times read as the restaurant's clock, as they did at checkout; the device's until the restaurant is known. */
function useRestaurantTz() {
  const { ordering, menu: m } = useReadable(menu);
  return ordering?.timeZone ?? m?.timeZone ?? deviceTz;
}
const STEPS: Record<'pickup' | 'delivery', OrderStatus[]> = {
  pickup: ['received', 'accepted', 'preparing', 'ready', 'completed'],
  delivery: ['received', 'accepted', 'preparing', 'out_for_delivery', 'completed'],
};
/** The headline of an order that ended without food: plain words instead of the cheerful ones. */
const ENDED_AS: Partial<Record<OrderStatus, string>> = { rejected: 'this order was not accepted', expired: 'this order was not accepted', cancelled: 'this order was cancelled', no_show: 'this order was not picked up' };

function useToken() {
  const [token, setToken] = useState(() => readTrackingToken(location.hash));
  // The website's own links change the address without a hashchange: listen to both.
  useEffect(() => { const on = () => setToken(readTrackingToken(location.hash)); const off = onNavigate(on); window.addEventListener('hashchange', on); return () => { off(); window.removeEventListener('hashchange', on); }; }, []);
  return token;
}

/** Follows the order; in a demo, refreshes as soon as the dashboard (this tab or another) changes it. */
function useOrder(token: string | null) {
  const t = useTracking(client, token, { pollMs: isSimulated ? 4000 : 15000 });
  useEffect(() => demo?.subscribe(() => void t.tracker?.refresh()), [t.tracker]);
  return t;
}

export function OrderPlaced() {
  const token = useToken();
  const t = useOrder(token);
  const tz = useRestaurantTz();
  if (!token) return <NoToken />;
  const o = t.order;
  return (
    <div className="track">
      {o && <Closing o={o} />}
      <div className="track-in">
        <h1 className="huge ink">{(o && ENDED_AS[o.status]) ?? 'we have your order'}</h1>
        {t.status === 'loading' && <p role="status" className="lead">Loading your order…</p>}
        {o && (
          <div className="track-grid">
            <div>
              <p className="order-code big">order <span className="num">{o.code}</span></p>
              <p className="status-line lead">{o.status === 'received' ? <WithNumerals text={`${o.business.name} will confirm it shortly${o.acceptanceDeadline ? `, by ${timeIn(o.acceptanceDeadline, tz)}` : ''}.`} /> : <>{STATUS[o.status]}{FINAL_BAD.includes(o.status) && o.reason && REASON[o.reason] ? ` — ${REASON[o.reason]}` : ''}</>}</p>
              <p className="track-actions">
                <Link to={trackingPath(token, '/track')} className="label-btn label-btn--big">Track this order</Link>
                {__RESTAURANT_MODE__ === 'demo' && <Link to="/admin#/orders" className="text-btn">View demo dashboard</Link>}
              </p>
              {isSimulated && <p className="fine" role="note">Demo order: no restaurant receives this. It lives in this browser only.</p>}
              <p className="fine">Keep this page’s link to follow your order. Anyone with the link can see it, so share it only with people picking up for you.</p>
            </div>
            <OrderDetails o={o} />
          </div>
        )}
        {t.status === 'not_found' && <NotFound />}
      </div>
    </div>
  );
}

export function Track() {
  const token = useToken();
  const t = useOrder(token);
  if (!token) return <NoToken />;
  const o = t.order;
  return (
    <div className="track">
      {o && <Closing o={o} />}
      <div className="track-in">
        <h1 className="huge ink">{o ? <>order <span className="num">{o.code}</span></> : 'your order'}</h1>
        {t.status === 'loading' && <p role="status" className="lead">Loading your order…</p>}
        {t.status === 'not_found' && <NotFound />}
        {t.error && t.order && <p className="fine" role="status">Could not refresh just now; showing the last update.</p>}
        {o && (
          <div className="track-grid">
            <div>
              <Progress o={o} />
              {isSimulated && <p className="fine" role="note">Demo order: no restaurant receives this.</p>}
              {__RESTAURANT_MODE__ === 'demo' && o.status !== 'completed' && <p><Link to="/admin#/orders" className="text-btn">Open the demo dashboard to move this order along</Link></p>}
            </div>
            <OrderDetails o={o} />
          </div>
        )}
      </div>
    </div>
  );
}

/** The first dish of the order that has a picture, and the raw shape it is cooked from. */
function useDish(o: TrackedOrder) {
  const s = useShapes(); const names = useNames();
  const line = o.lines.find((l) => { const i = s.find(l.name); return !!i && !!itemImage(i); });
  const item = line ? s.find(line.name) : null;
  const shape = o.lines.map((l) => names(l.name, l.options.map((x) => x.name)).shape).find(Boolean) ?? null;
  return { path: item && itemImage(item), shape };
}

/** The packet over the dish. Decoration for the eye: the words under it say the same. */
function Closing({ o }: { o: TrackedOrder }) {
  const { path } = useDish(o); const bad = FINAL_BAD.includes(o.status);
  const shut = bad ? 1 : SHUT[o.status] ?? 0; const cut = !!path && !/\.jpe?g$/i.test(path);
  return (
    <div className="track-tear" data-status={o.status} data-cut={cut || undefined} style={{ '--shut': shut } as CSSProperties} aria-hidden="true">
      <Tear eager>{path && <Photo path={path} sizes={cut ? '(min-width: 700px) 60vw, 90vw' : '(min-aspect-ratio: 3/2) 115vw, 130vw'} eager />}</Tear>
      {shut === 1 && !bad && <p className="seal"><strong>{o.code}</strong><span>{o.status === 'ready' ? 'ready' : 'on its way'}</span></p>}
    </div>
  );
}

/** A kitchen timer: one mark for every minute, filled for those that are left until the food is ready. */
function Timer({ o }: { o: TrackedOrder }) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => { const t = window.setInterval(() => setNow(Date.now()), 10000); return () => window.clearInterval(t); }, []);
  const { shape } = useDish(o);
  const left = Math.max(0, Math.ceil((new Date(o.estimatedReadyAt).getTime() - now) / 60000));
  const shown = Math.min(60, left);
  return (
    <div className="timer" role="img" aria-label={left > 90 ? 'Scheduled for later' : left ? `About ${left} ${left === 1 ? 'minute' : 'minutes'} left` : 'Any minute now'}>
      <svg viewBox="-130 -130 260 260" aria-hidden="true">
        {Array.from({ length: 60 }, (_, i) => <line key={i} x1="0" x2="0" y1={i % 5 ? -108 : -100} y2="-122" transform={`rotate(${i * 6})`} className={i < shown ? 'on' : undefined} />)}
      </svg>
      {shape && !shape.long && left <= 60 && <span className="timer-hand" style={{ '--at': `${shown * 6}deg` } as CSSProperties}><Photo path={shape.picture.path} w={shape.picture.w} sizes="80px" /></span>}
      <p>{left > 90 ? <span>later</span> : left ? <><strong>{left}</strong><span>{left === 1 ? 'minute' : 'minutes'}</span></> : <span>any minute</span>}</p>
    </div>
  );
}

function Progress({ o }: { o: TrackedOrder }) {
  const final = FINAL_BAD.includes(o.status);
  const tz = useRestaurantTz();
  const at = new Map(o.timeline.map((e) => [e.status, e.at]));
  const counting = !final && o.status !== 'completed' && o.status !== 'ready';
  return (
    <div className="progress">
      {counting && <Timer o={o} />}
      <div>
      <p className={`status-line lead${final ? ' bad' : ''}`} role="status" aria-live="polite">
        <strong>{STATUS[o.status]}</strong>{final && o.reason && REASON[o.reason] ? ` — ${REASON[o.reason]}` : ''}
        {!final && o.status !== 'completed' && !(o.status === 'ready' && o.method === 'pickup') && <> · {o.asap ? 'estimated' : 'scheduled for'} <span className="num">{timeIn(o.estimatedReadyAt, tz, !o.asap)}</span></>}
      </p>
      {!final && (
        <ol className="steps">
          {STEPS[o.method].map((s) => (
            <li key={s} className={s === o.status ? 'current' : at.has(s) ? 'done' : undefined} aria-current={s === o.status ? 'step' : undefined}>
              <span>{s === 'received' ? 'Received' : STATUS[s]}</span>
              {at.get(s) ? <span className="num">{timeIn(at.get(s)!, tz)}</span> : <span />}
            </li>
          ))}
        </ol>
      )}
      </div>
    </div>
  );
}

function OrderDetails({ o }: { o: TrackedOrder }) {
  const names = useNames();
  return (
    <section aria-labelledby="od" className="summary">
      <h2 id="od" className="big">on the slip</h2>
      <p className="muted">{o.method === 'pickup' ? 'Pickup' : `Delivery${o.deliveryArea ? ` · ${o.deliveryArea}` : ''}`} · pay {o.payment.method === 'cash' ? 'cash' : 'by card'} in person</p>
      <ul className="lines">
        {o.lines.map((l, i) => (
          <li key={i}>
            <Words q={l.quantity} n={names(l.name, l.options.map((x) => x.name))} size={l.variantName} />
            <span className="num">{money(l.lineTotal, o.currency)}</span>
          </li>
        ))}
      </ul>
      <p className="details-total">Total <span className="num">{money(o.total, o.currency)}</span></p>
      {o.business.phone && <p className="muted">Questions? Call <a href={`tel:${o.business.phone}`} className="num">{phone(o.business.phone)}</a>.</p>}
    </section>
  );
}

function NoToken() {
  const mine = myOrders(); const s = useShapes();
  return (
    <div className="sheet sheet--blue">
      <h1 className="huge ink">track an order</h1>
      <p className="lead">Open the link from your order confirmation to follow it.</p>
      {mine.length > 0 && (
        <div className="my-orders">
          <h2 className="big">orders from this browser</h2>
          <ul>{mine.map((o) => <li key={o.code}><Link to={trackingPath(o.token, '/track')} className="big-link">order <span className="num">{o.code}</span></Link></li>)}</ul>
        </div>
      )}
      {mine.length === 0 && (
        <>
          <p><Link to="/menu" className="label-btn label-btn--big">See the menu</Link></p>
          <div className="idle" aria-hidden="true">{s.all.filter((x) => !x.long).slice(0, 6).map((x) => <Raw key={x.name} shape={x} sizes="(min-width: 700px) 24vw, 40vw" />)}</div>
        </>
      )}
    </div>
  );
}
function NotFound() { return <p role="alert" className="problem">We could not find this order. Check that you opened the whole link from your confirmation.</p>; }
