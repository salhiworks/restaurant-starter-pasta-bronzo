// How a line of an order is written: the shape goes in front of its sauce ("rigatoni alla vodka"),
// everything else the customer chose follows it.
import { useCallback } from 'react';
import { same, small, together, useShapes, type Shape } from '../lib/shapes';

export interface LineName { title: string; rest: string[]; shape: Shape | null }
export function useNames(): (dish: string, options: string[]) => LineName {
  const s = useShapes();
  return useCallback((dish, options) => {
    // "Gluten-free rigatoni" is a rigatone too: an option that ends with a shape's name.
    const at = options.findIndex((o) => s.all.some((x) => same(x.name, o) || same(o.split(' ').at(-1) ?? '', x.name)));
    const option = at >= 0 ? options[at]! : null;
    const shape = option ? s.all.find((x) => same(x.name, option) || same(option.split(' ').at(-1) ?? '', x.name)) ?? null : null;
    if (option && s.sauces.some((i) => same(i.name, dish))) return { title: together({ name: dish }, { name: option }), rest: options.filter((_, n) => n !== at), shape };
    return { title: small(dish), rest: options, shape: null };
  }, [s]);
}
