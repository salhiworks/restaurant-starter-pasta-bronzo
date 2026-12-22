// What every page can ask of the frame: open the order, open a dish, put one straight into the order.
import { createContext, useContext, useEffect, useState } from 'react';
import type { MenuItem } from '@profitstudio/restaurant-engine';

export interface Ui {
  openOrder(): void;
  /** Opens the dish with its choices; `shape` puts that shape in the customer's hand first. */
  openDish(item: MenuItem, shape?: string): void;
  /** One press: straight into the order when nothing has to be decided, otherwise the dish opens. */
  addDish(item: MenuItem): void;
}
export const UiContext = createContext<Ui | null>(null);
export function useUi(): Ui {
  const ui = useContext(UiContext);
  if (!ui) throw new Error('useUi outside <Frame>');
  return ui;
}

export const calm = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
export const slug = (name: string) => name.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

export function useMedia(query: string): boolean {
  const [on, setOn] = useState(() => window.matchMedia(query).matches);
  useEffect(() => { const m = window.matchMedia(query); const f = () => setOn(m.matches); f(); m.addEventListener('change', f); return () => m.removeEventListener('change', f); }, [query]);
  return on;
}

/** Scrolls to a part of the page and moves keyboard focus to its heading (without a second jump). */
export function goTo(id: string) {
  const el = document.getElementById(id);
  if (!el) return false;
  el.scrollIntoView({ behavior: calm() ? 'auto' : 'smooth', block: 'start' });
  el.querySelector<HTMLElement>('[tabindex="-1"]')?.focus({ preventScroll: true });
  return true;
}
