// One dish. A pasta is two decisions side by side: the shape on the blue paper at the left, its sauce
// at the right, then the portion and what goes on top. Every other dish shows its picture instead of
// the shapes. The engine's selection controller checks every rule; this only shows them.
import { useEffect, useRef, useState } from 'react';
import type { MenuItem } from '@profitstudio/restaurant-engine';
import { useItemSelection } from '@profitstudio/restaurant-engine/react';
import { money, price } from '../lib/format';
import { itemImage } from '../lib/images';
import { same, small, together, useShapes } from '../lib/shapes';
import { cart } from '../lib/store';
import { useContent } from '../lib/content';
import { PacketPicture } from './Home';
import { WithNumerals } from './Num';
import { Photo, Raw } from './Paper';
import { calm } from './ui';

export function Close({ onClick }: { onClick(): void }) {
  return (
    <button type="button" className="close" aria-label="Close" onClick={onClick}>
      <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 4l12 12M16 4L4 16" stroke="currentColor" strokeWidth="3" /></svg>
    </button>
  );
}

export function DishWindow({ item, currency, onClose }: { item: MenuItem; currency: string; onClose(added: string | null): void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const s = useShapes(); const c = useContent();
  const sel = useItemSelection(item);
  const [attempt, setAttempt] = useState(0);
  const added = useRef<string | null>(null);
  const shapeGroup = s.groupOf(item);
  const isPacket = same(item.name, c.text('home.packet'));
  // The shape in hand is already chosen when the window opens, and so is the first portion that is there.
  const ready = useRef(false);
  useEffect(() => {
    if (!ready.current) {
      ready.current = true;
      const shape = s.shapeFor(item); const o = shape && shapeGroup?.options.find((x) => x.available && same(x.name, shape.name));
      if (shapeGroup && o) sel.selection.toggleOption(shapeGroup.id, o.id);
      const v = item.variants.find((x) => x.available); if (v) sel.selection.chooseVariant(v.id);
    }
    ref.current?.showModal();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  // After a refused "Add", bring the first problem into view and give it focus.
  useEffect(() => {
    if (!attempt) return;
    const el = ref.current?.querySelector<HTMLElement>('.problem');
    el?.scrollIntoView({ block: 'center', behavior: calm() ? 'auto' : 'smooth' });
    el?.focus({ preventScroll: true });
  }, [attempt]);

  const state = shapeGroup ? sel.groups.find((g) => g.group.id === shapeGroup.id) ?? null : null;
  const option = shapeGroup?.options.find((o) => state?.selected.includes(o.id)) ?? null;
  const shape = option ? s.all.find((x) => same(x.name, option.name)) ?? null : null;
  const own = s.madeFor(item);
  const title = shapeGroup && !isPacket && option ? together(item, option) : small(item.name);
  const add = () => {
    const line = sel.selection.confirm();
    if (!line) { setAttempt((n) => n + 1); return; }
    cart.add(line);
    added.current = title;
    ref.current?.close();
  };
  const tried = attempt > 0;
  const sizeMissing = tried && item.variants.length > 0 && !sel.variantId && !!sel.problem;
  const path = itemImage(item);
  const total = sel.unitEstimate !== null ? sel.unitEstimate * sel.quantity : null;
  const cutout = path && !/\.jpe?g$/i.test(path);
  return (
    <dialog ref={ref} className={`dish${shapeGroup ? ' dish--pasta' : ''}${path || shapeGroup ? '' : ' dish--plain'}`} aria-labelledby="dish-h"
      onClose={() => onClose(added.current)}
      onClick={(e) => { if (e.target === e.currentTarget) ref.current?.close(); }}>
      <form className="dish-in" method="dialog" onSubmit={(e) => { e.preventDefault(); add(); }} noValidate>
        <Close onClick={() => ref.current?.close()} />
        <div className="dish-scroll">
          {(shapeGroup || path) && (
            <div className="dish-left">
              {shapeGroup && state ? (
                <fieldset className="dish-shapes" aria-describedby={state.problem ? state.ids.problem : undefined} aria-invalid={state.problem ? true : undefined}>
                  <legend className="ask">Shape {shape?.holds && <span className="ask-rule">{shape.holds}</span>}</legend>
                  {state.problem && <p id={state.ids.problem} className="problem" tabIndex={-1}>{state.problem}</p>}
                  <div className="pieces">
                    {shapeGroup.options.map((o) => {
                      const x = s.all.find((y) => same(y.name, o.name));
                      return (
                        <label key={o.id} className={`piece${x ? '' : ' piece--words'}`} data-long={x?.long || undefined} data-gone={!o.available || undefined}>
                          <input type="radio" name="shape" checked={state.selected.includes(o.id)} disabled={!o.available} onChange={() => { sel.selection.toggleOption(shapeGroup.id, o.id); if (x) s.choose(x.name); }} />
                          {x && <Raw shape={x} sizes={x.long ? '420px' : '140px'} />}
                          <span className="piece-name">{small(o.name)}{!o.available ? <small> sold out</small> : o.priceDelta ? <small> +{price(o.priceDelta, currency)}</small> : null}</span>
                        </label>
                      );
                    })}
                  </div>
                </fieldset>
              ) : cutout ? <Photo path={path} sizes="(min-width: 900px) 620px, 90vw" className="dish-cut" eager /> : path && <Photo path={path} sizes="(min-width: 900px) 620px, 100vw" className="dish-photo" eager />}
            </div>
          )}
          <div className="dish-right">
            {shapeGroup && path && !isPacket && <div className="dish-sauce"><Photo path={path} sizes="(min-width: 900px) 620px, 110vw" eager /><Photo path="photos/tear-top.png" sizes="1000px" className="dish-torn dish-torn--top" /><Photo path="photos/tear-bottom-pale.png" sizes="1000px" className="dish-torn" eager /></div>}
            {isPacket && path && <PacketPicture shape={shape} path={path} brand={c.text('brand.name')} sizes="240px" />}
            <div className="dish-words">
              <h2 id="dish-h" className="big">{title}</h2>
              <p className="dish-text">{item.description}{shapeGroup && !isPacket && own && option && !same(own.name, option.name) ? <span className="shown"> Shown with {small(own.name)}.</span> : null}</p>
              {item.variants.length > 0 && (
                <fieldset aria-invalid={sizeMissing ? true : undefined} aria-describedby={sizeMissing ? 'size-problem' : undefined}>
                  <legend className="ask">Portion</legend>
                  <div className="picks picks--two">
                    {item.variants.map((v) => (
                      <label key={v.id} className="pick">
                        <input type="radio" name="variant" checked={sel.variantId === v.id} disabled={!v.available} onChange={() => sel.selection.chooseVariant(v.id)} />
                        <span>{v.name}</span>
                        <span className="pick-more">{v.available ? price(v.price, currency) : 'sold out'}</span>
                      </label>
                    ))}
                  </div>
                  {sizeMissing && <p id="size-problem" className="problem" role="alert" tabIndex={-1}>{sel.problem}</p>}
                </fieldset>
              )}
              {sel.groups.filter((g) => g.group.id !== shapeGroup?.id).map((g) => (
                <fieldset key={g.group.id} aria-describedby={g.problem ? g.ids.problem : undefined} aria-invalid={g.problem ? true : undefined}>
                  <legend id={g.ids.legend} className="ask">{g.group.name} <span id={g.ids.rule} className="ask-rule">{g.rule}</span></legend>
                  <div className={`picks${g.control === 'radio' && g.group.options.length === 2 ? ' picks--two' : ''}`}>
                    {g.group.options.map((o) => (
                      <label key={o.id} className="pick">
                        <input type={g.control} name={`g-${g.group.id}`} checked={g.selected.includes(o.id)} disabled={!o.available} onChange={() => sel.selection.toggleOption(g.group.id, o.id)} />
                        <span>{o.name}</span>
                        {!o.available ? <span className="pick-more">sold out</span> : o.priceDelta ? <span className="pick-more">+{price(o.priceDelta, currency)}</span> : null}
                      </label>
                    ))}
                  </div>
                  {g.problem && <p id={g.ids.problem} className="problem" tabIndex={-1}>{g.problem}</p>}
                </fieldset>
              ))}
              {item.allowInstructions && (
                <div className="field">
                  <label htmlFor="dish-note">Note for the kitchen <span className="field-opt">(optional)</span></label>
                  <textarea id="dish-note" maxLength={200} rows={2} value={sel.instructions} onChange={(e) => sel.selection.setInstructions(e.target.value)} />
                </div>
              )}
              <div className="dish-facts">
                {shape?.minutes && shapeGroup && <p><WithNumerals text={`${shape.name}: ${shape.minutes} minutes in the water.`} /></p>}
                {item.dietaryTags.length > 0 && <p>{item.dietaryTags.map((t) => t.label).join(', ')}</p>}
                {item.allergenInfo === 'provided'
                  ? (item.allergens.length > 0
                    ? <p><strong>Allergens:</strong> {item.allergens.map((a) => `${a.label}${a.level === 'may_contain' ? ' (may contain)' : ''}`).join(', ')}</p>
                    : <p>No listed allergens.</p>)
                  : <p>Allergen information not provided. Ask us before you order.</p>}
              </div>
            </div>
          </div>
        </div>
        {tried && sel.problem && !sizeMissing && !sel.groups.some((g) => g.problem) && <p className="problem dish-problem" role="alert" tabIndex={-1}>{sel.problem}</p>}
        <div className="dish-foot">
          <Stepper value={sel.quantity} max={item.maxQuantity} onChange={(n) => sel.selection.setQuantity(n)} label="Quantity" />
          <button type="submit" className="label-btn label-btn--big dish-add"><span>Add to order</span>{total !== null && <span className="num">{money(total, currency)}</span>}</button>
        </div>
      </form>
    </dialog>
  );
}

export function Stepper({ value, max, onChange, onRemove, label, of }: { value: number; max?: number; onChange(n: number): void; onRemove?(): void; label: string; of?: string }) {
  const remove = value === 1 && !!onRemove; const suffix = of ? ` ${of}` : '';
  return (
    <div className="stepper" role="group" aria-label={label}>
      <button type="button" aria-label={remove ? `Remove${suffix}` : `One fewer${suffix}`} disabled={value <= 1 && !onRemove} onClick={() => (remove ? onRemove!() : onChange(value - 1))}>
        <svg viewBox="0 0 20 20" aria-hidden="true">{remove ? <path d="M4.5 4.5l11 11M15.5 4.5l-11 11" /> : <path d="M4 10h12" />}</svg>
      </button>
      <output aria-live="polite">{value}</output>
      <button type="button" aria-label={`One more${suffix}`} disabled={max !== undefined && value >= max} onClick={() => onChange(value + 1)}>
        <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 10h12M10 4v12" /></svg>
      </button>
    </div>
  );
}
