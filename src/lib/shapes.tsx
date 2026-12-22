// The pasta shapes: the owner's list (content) joined with the shape options on the menu, and the one
// the customer has in hand. Choosing a shape anywhere changes every sauce on the website.
import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';
import type { ImageValue, MenuItem, MenuModifierGroup } from '@profitstudio/restaurant-engine';
import { createItemSelection, type CartLine } from '@profitstudio/restaurant-engine/storefront';
import { useReadable } from '@profitstudio/restaurant-engine/react';
import { useContent } from './content';
import { menu } from './store';

export interface Shape { name: string; dish: string; mm: number; minutes: string; fresh: boolean; holds: string; picture: ImageValue; w: number; h: number; long: boolean; available: boolean }
export interface Shapes {
  /** Every shape that is an option on the menu, in the owner's order. */
  all: Shape[];
  /** The shape in hand (the owner's first one until the customer picks). */
  chosen: Shape | null;
  picked: boolean;
  choose(name: string): void;
  forget(): void;
  /** The group of this dish that asks for a shape, if it has one. */
  groupOf(item: MenuItem): MenuModifierGroup | null;
  /** The shape this sauce is made for (and photographed with). */
  madeFor(item: MenuItem): Shape | null;
  /** The shape in hand when this dish can have it, else its own, else any that is there. */
  shapeFor(item: MenuItem): Shape | null;
  dishOf(shape: Shape | null): MenuItem | null;
  /** The dish by the owner's name for it, when it is on the menu. */
  find(name: string): MenuItem | null;
  /** Dishes served with a choice of shape, without the packet to take home. */
  sauces: MenuItem[];
}

export const same = (a: string, b: string) => fold(a) === fold(b);
const fold = (s: string) => s.trim().toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/[’‘`´]/g, "'");
/** Printed names start with a small letter, as on the packet; proper names inside keep theirs ("alla Norma"). */
export const small = (s: string) => s.charAt(0).toLocaleLowerCase('it') + s.slice(1);
/** "Rigatoni" + "Alla vodka" → "rigatoni alla vodka". */
export const together = (item: { name: string }, shape: { name: string } | null) => (shape ? `${small(shape.name)} ${small(item.name)}` : small(item.name));

const Ctx = createContext<Shapes | null>(null);
export function ShapesProvider({ children }: { children: ReactNode }) {
  const c = useContent();
  const { menu: m } = useReadable(menu);
  const rows = c.list('shapes.list');
  const first = c.text('shapes.first');
  const packet = c.text('home.packet');
  const [pick, setPick] = useState<string | null>(null);
  const forget = useCallback(() => setPick(null), []);
  const value = useMemo<Shapes>(() => {
    const items = (m?.categories ?? []).flatMap((x) => x.items);
    const names = rows.map((r) => String(r.name ?? ''));
    const groupOf = (item: MenuItem) => item.modifierGroups.find((g) => g.options.filter((o) => names.some((n) => same(n, o.name))).length * 2 > g.options.length) ?? null;
    const sauces = items.filter((i) => groupOf(i) && !same(i.name, packet));
    const options = sauces.flatMap((i) => groupOf(i)!.options);
    const all = rows.flatMap((r): Shape[] => {
      const picture = r.picture as ImageValue | null; const name = String(r.name ?? '');
      const mine = options.filter((o) => same(o.name, name));
      if (!picture || (m && !mine.length)) return []; // until the menu is here, the owner's list alone lays the counter
      const w = picture.w ?? 600; const h = picture.h ?? 600;
      const mm = Math.min(400, Math.max(10, Number.parseFloat(String(r.length)) || 45));
      return [{ name: mine[0]?.name ?? name, dish: String(r.dish ?? ''), mm, minutes: String(r.minutes ?? ''), fresh: r.kind === 'fresh', holds: String(r.holds ?? ''), picture, w, h, long: w > h * 3, available: !m || mine.some((o) => o.available) }];
    });
    const by = (n: string | null) => all.find((s) => n && same(s.name, n) && s.available) ?? null;
    const find = (n: string) => items.find((i) => same(i.name, n)) ?? null;
    const usable = (i: MenuItem | null) => !!i?.available && (i.variants.length === 0 || i.variants.some((v) => v.available));
    const dishOf = (s: Shape | null) => { const d = s && find(s.dish); return usable(d) && groupOf(d!) ? d : sauces.find(usable) ?? null; };
    const chosen = by(pick) ?? by(first) ?? all.find((s) => s.available) ?? null;
    const madeFor = (i: MenuItem) => all.find((s) => same(s.dish, i.name)) ?? null;
    const has = (i: MenuItem, s: Shape | null) => !!s && !!groupOf(i)?.options.some((o) => o.available && same(o.name, s.name));
    const shapeFor = (i: MenuItem) => { if (!groupOf(i)) return null; const own = madeFor(i); return [pick ? chosen : null, own, chosen, ...all].find((s) => has(i, s ?? null)) ?? null; };
    return { all, chosen, picked: pick !== null && !!by(pick), choose: setPick, forget, groupOf, madeFor, shapeFor, dishOf, find, sauces };
  }, [m, rows, first, packet, pick, forget]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
export function useShapes(): Shapes {
  const s = useContext(Ctx);
  if (!s) throw new Error('useShapes outside <ShapesProvider>');
  return s;
}

/** One press: the dish with its first size that is there, its defaults, and the shape in hand. Null when it needs a decision. */
export function lineFor(item: MenuItem, shape: Shape | null, group: MenuModifierGroup | null): CartLine | null {
  const sel = createItemSelection(item);
  const size = item.variants.find((v) => v.available);
  if (size) sel.chooseVariant(size.id);
  const option = shape && group?.options.find((o) => o.available && same(o.name, shape.name));
  if (group && option) sel.toggleOption(group.id, option.id);
  return sel.confirm();
}
export const fromPrice = (item: MenuItem) => item.price ?? item.variants.find((v) => v.available)?.price ?? item.variants[0]?.price ?? null;
export const isThere = (item: MenuItem) => item.available && (item.variants.length === 0 || item.variants.some((v) => v.available));
/** What the menu asks before this dish can go into the order (shape and first size are answered for the customer). */
export const needsAsking = (item: MenuItem, group: MenuModifierGroup | null) => item.modifierGroups.some((g) => g !== group && g.min > 0 && g.options.filter((o) => o.isDefault).length < g.min);
