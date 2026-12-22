import { cloneElement, useEffect, useRef, useState, type FormEvent, type ReactElement } from 'react';
import { MODE_NOTICES, trackingPath, type PaymentMethodCode } from '@profitstudio/restaurant-engine';
import { useReadable } from '@profitstudio/restaurant-engine/react';
import { money, timeIn } from '../lib/format';
import { Link, navigate } from '../lib/router';
import { cart, checkout, menu, rememberOrder } from '../lib/store';
import { useNames } from './names';
import { Edge } from './Paper';
import { WithNumerals } from './Num';
import { StatusLine } from './StatusLine';
import { Totals } from './Summary';
import { useMedia } from './ui';

const PAY_LABEL: Record<PaymentMethodCode, string> = { cash: 'Cash', card_in_person: 'Card, in person' };
// Fictional details for the demo only (555-01xx numbers are reserved for fiction).
const SAMPLE = { name: 'Robin Sample', phone: '+1 617 555 0171', email: 'robin@example.com', line1: '48 Molasses Row', line2: 'Apt 3', notes: 'Blue door' };

export function Checkout() {
  const st = useReadable(checkout);
  const c = useReadable(cart);
  const { ordering } = useReadable(menu);
  const [form, setForm] = useState({ name: '', phone: '', email: '', line1: '', line2: '', notes: '', note: '', pay: '' as PaymentMethodCode | '' });
  const names = useNames();
  const trap = useRef<HTMLInputElement>(null);
  const errRef = useRef<HTMLDivElement>(null);
  // On a phone the order sits above the form as one line that opens; beside it on a wide screen.
  const narrow = useMedia('(max-width: 979px)');
  const [summaryOpen, setSummaryOpen] = useState(false);

  useEffect(() => {
    checkout.reset();
    void checkout.recover().then((r) => { if (r) done(r.code, r.trackingToken); else void checkout.refreshQuote(); });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const acted = useRef(false);
  useEffect(() => { if (st.error && acted.current) errRef.current?.focus(); }, [st.error]);

  const done = (code: string, token: string) => { rememberOrder(code, token); navigate(trackingPath(token, '/order-placed')); };
  if (!c.lines.length && st.phase !== 'placing') {
    return (
      <div className="pale sheet sheet--pale">
        <Edge side="top" /><Edge side="bottom" />
        <h1 className="huge">checkout</h1>
        <p className="lead">Your order is empty.</p>
        <p><Link to="/menu" className="label-btn label-btn--big">See the menu</Link></p>
      </div>
    );
  }
  const q = st.quote;
  const method = q?.method ?? c.fulfillment.method;
  const pays = (ordering?.paymentMethods ?? []).filter((p) => p[method]);
  const set = (k: keyof typeof form) => (e: { target: { value: string } }) => setForm((f) => ({ ...f, [k]: e.target.value }));
  const fieldErr = (path: string) => st.fields[path];
  const tz = ordering?.timeZone ?? 'UTC';
  // Paused or off: the status line under the title says so; under the button it is said quietly.
  const refused = !!st.error && !!ordering && !ordering.accepting && st.error.error.code === ordering.refusal;
  const when = q ? (q.asap ? `ready around ${timeIn(q.estimatedReadyAt, tz)}` : `for ${timeIn(q.requestedAt ?? q.estimatedReadyAt, tz, true)}`) : null;
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    acted.current = true;
    const r = await checkout.submit({
      customer: { name: form.name, phone: form.phone, email: form.email || null },
      deliveryAddress: method === 'delivery' ? { line1: form.line1, line2: form.line2 || null, notes: form.notes || null } : null,
      note: form.note,
      paymentMethod: (form.pay || pays[0]?.code) ?? null,
    }, trap.current?.value);
    if (r) done(r.code, r.trackingToken);
  };
  return (
    <div className="pale sheet sheet--pale checkout">
      <Edge side="top" /><Edge side="bottom" />
      <h1 className="huge">checkout</h1>
      {ordering && !ordering.accepting && <StatusLine status={ordering} />}
      {q && when && <p className="lead"><WithNumerals text={`${q.method === 'pickup' ? 'Pickup at the counter' : `Delivery${q.zone ? ` to ${q.zone.name}` : ''}`}, ${when}.`} /></p>}
      <div className="co-grid">
        <form className="co-form" onSubmit={submit} noValidate aria-describedby={st.error ? 'co-err' : undefined}>
          {__RESTAURANT_MODE__ !== 'production' && (
            <p><button type="button" className="text-btn" onClick={() => setForm((f) => ({ ...f, ...SAMPLE, pay: f.pay }))}>Fill in sample details</button></p>
          )}
          <fieldset className="co-section">
            <legend className="ask">Your details</legend>
            <Field label="Name" error={fieldErr('customer.name')}><input value={form.name} onChange={set('name')} autoComplete="name" required maxLength={80} /></Field>
            <div className="row-2">
              <Field label="Phone" hint="Only about this order." error={fieldErr('customer.phone')}><input value={form.phone} onChange={set('phone')} autoComplete="tel" inputMode="tel" required /></Field>
              <Field label="Email" optional={!ordering?.customer.emailRequired} error={fieldErr('customer.email')}><input value={form.email} onChange={set('email')} autoComplete="email" type="email" required={ordering?.customer.emailRequired} /></Field>
            </div>
          </fieldset>
          {method === 'delivery' && (
            <fieldset className="co-section">
              <legend className="ask">Delivery address</legend>
              <Field label="Street address" error={fieldErr('deliveryAddress.line1')}><input value={form.line1} onChange={set('line1')} autoComplete="address-line1" required /></Field>
              <div className="row-2">
                <Field label="Apartment, suite" optional error={fieldErr('deliveryAddress.line2')}><input value={form.line2} onChange={set('line2')} autoComplete="address-line2" /></Field>
                <Field label="Directions for the driver" optional error={fieldErr('deliveryAddress.notes')}><input value={form.notes} onChange={set('notes')} /></Field>
              </div>
            </fieldset>
          )}
          <fieldset className="co-section">
            <legend className="ask">Payment</legend>
            <p className="muted">You pay when you {method === 'pickup' ? 'pick up' : 'receive'} your order. Nothing is charged online.</p>
            <div className="picks">
              {pays.map((p) => (
                <label key={p.code} className="pick"><input type="radio" name="pay" checked={(form.pay || pays[0]?.code) === p.code} onChange={() => setForm((f) => ({ ...f, pay: p.code }))} /><span>{PAY_LABEL[p.code]}</span></label>
              ))}
            </div>
            {fieldErr('paymentMethod') && <p className="problem">{fieldErr('paymentMethod')}</p>}
          </fieldset>
          <Field label="Note for the kitchen" optional error={fieldErr('note')}><textarea value={form.note} onChange={set('note')} rows={2} maxLength={500} /></Field>
          {checkout.honeypot && (
            <div className="hp" aria-hidden="true">
              <label>Leave this empty<input ref={trap} type="text" {...checkout.honeypot} defaultValue="" /></label>
            </div>
          )}
          <div ref={errRef} tabIndex={-1} id="co-err" role={st.error ? 'alert' : undefined}>
            {st.error && <p className={refused ? 'fine' : 'problem'}>{st.priceChanged ? 'The price changed since you opened checkout. Check the new total, then place the order again.' : st.error.message}</p>}
          </div>
          <div className="co-submit">
            {/* Demo and preview: what placing this order does, said where it is placed (docs/DEMO-PRESENTATION.md). */}
            {__RESTAURANT_MODE__ !== 'production' && (
              <p className="co-demo" id="co-demo" role="note">
                {__RESTAURANT_MODE__ === 'demo'
                  ? <span><strong>Demo order.</strong> No restaurant receives it and nothing is charged; it stays in this browser.</span>
                  : <span><strong>{MODE_NOTICES.preview.title}.</strong> {MODE_NOTICES.preview.body}</span>}
              </p>
            )}
            <button type="submit" className="label-btn label-btn--big co-place" aria-describedby={__RESTAURANT_MODE__ !== 'production' ? 'co-demo' : undefined}
              disabled={st.phase === 'placing' || st.phase === 'quoting' || !q}>
              <span>{st.phase === 'placing' ? 'Placing your order…' : 'Place order'}</span>
              {q && st.phase !== 'placing' && <span className="num">{money(q.total, q.currency)}</span>}
            </button>
          </div>
        </form>

        <aside className="summary" aria-labelledby="sum">
          {narrow ? (
            <h2 id="sum" className="summary-title">
              <button type="button" className="summary-toggle" aria-expanded={summaryOpen} aria-controls="summary-body" onClick={() => setSummaryOpen((v) => !v)}>
                <span>Your order <span className="summary-count">{c.itemCount} {c.itemCount === 1 ? 'item' : 'items'}</span></span>
                {q && <span className="num">{money(q.total, q.currency)}</span>}
                <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><path d="M3 6l5 5 5-5" fill="none" stroke="currentColor" strokeWidth="2.6" /></svg>
              </button>
            </h2>
          ) : <h2 id="sum" className="summary-title">Your order</h2>}
          <div id="summary-body" className="summary-body" hidden={narrow && !summaryOpen}>
          {st.phase === 'quoting' && !q && <p role="status" className="muted">Checking prices…</p>}
          {!q && st.phase !== 'quoting' && (
            <ul className="lines">
              {c.lines.map((l) => (
                <li key={l.key}>
                  <Words q={l.quantity} n={names(l.display.name, l.display.options)} size={l.display.variantName} />
                  {ordering && <span className="num">{money(l.display.unitEstimate * l.quantity, ordering.currency)}</span>}
                </li>
              ))}
            </ul>
          )}
          {q && (
            <>
              <ul className="lines">
                {q.lines.map((l, i) => (
                  <li key={i}>
                    <Words q={l.quantity} n={names(l.name, l.options.map((o) => o.name))} size={l.variantName} />
                    <span className="num">{money(l.lineTotal, q.currency)}</span>
                  </li>
                ))}
              </ul>
              <Totals q={q} />
            </>
          )}
          <Link to="/cart" className="plain-link">Change your order</Link>
          </div>
        </aside>
      </div>
    </div>
  );
}

/** One line of an order in words: "2 × rigatoni alla vodka", then the portion and what goes on top. */
export function Words({ q, n, size }: { q: number; n: { title: string; rest: string[] }; size: string | null }) {
  const more = [size, ...n.rest].filter(Boolean).join(', ');
  return <span><span className="num">{q}</span> × <strong>{n.title}</strong>{more && <span className="muted"> {more}</span>}</span>;
}

let seq = 0;
function Field({ label, hint, optional, error, children }: { label: string; hint?: string; optional?: boolean; error?: string; children: ReactElement<Record<string, unknown>> }) {
  const [id] = useState(() => `f${++seq}`);
  const describedBy = [hint && `${id}-h`, error && `${id}-e`].filter(Boolean).join(' ') || undefined;
  const child = cloneElement(children, { id, 'aria-describedby': describedBy, 'aria-invalid': error ? true : undefined });
  return (
    <div className="field">
      <label htmlFor={id}>{label}{optional && <span className="field-opt"> (optional)</span>}</label>
      {child}
      {hint && <p id={`${id}-h`} className="hint">{hint}</p>}
      {error && <p id={`${id}-e`} className="problem">{error}</p>}
    </div>
  );
}
