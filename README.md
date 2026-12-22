# Bronzo — Blue paper

**Live demo:** https://restaurant-demo-pasta-bronzo.vercel.app (simulated orders; the dashboard is included, and changes stay in your browser).

An ordering website for an Italian pasta bar, built on the Profit Studio
Restaurant & Ordering Engine. Dry pasta was once sold wrapped in deep blue
sugar paper, so the whole site is a sheet of it: the home page opens with the
paper torn across a bowl of rigatoni alla vodka, very close, and nine raw
shapes lie underneath at one scale. Pick a shape and the paper closes and
tears open on the sauce that shape is made for. The menu is a sheet of shapes
and sauces, the item window has the shape on the left and the sauce on the
right, and while an order is tracked the paper closes over it until it is
sealed. Menu, pickup and delivery, scheduled orders, checkout, live order
tracking and the restaurant's dashboard are included.

Bronzo is a fictional business; its pictures are AI illustrations (`PHOTOS.md`).

```sh
npm install
npm run dev            # preview on http://127.0.0.1:5820 (simulated orders, no dashboard)
npm run build:demo     # the public demo in dist/ (demo dashboard, simulated orders)
npm run serve:demo     # serve that build locally
npm run build          # production (needs the restaurant's two public Supabase values)
npm test               # content, business data, fictional data and the three builds
```

Read `AGENTS.md` before changing anything, `CUSTOMIZE.md` for what to change
and where, `RESTAURANT_ENGINE.md` for how the three modes work, and
`DESIGN.md` for why it looks the way it does.

Code: MIT. Pictures: their own terms, in `PHOTOS.md`.
