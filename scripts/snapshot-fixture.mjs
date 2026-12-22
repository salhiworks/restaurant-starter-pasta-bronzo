#!/usr/bin/env node
// Builds Bronzo's demo fixture from REAL engine output (contract C-16).
//
// It creates a throwaway database on the engine's LOCAL stack (Postgres
// template + PostgREST + Supabase Auth, all on this computer), configures the
// fictional restaurant through the engine's own owner API — exactly what an
// owner would do in the dashboard — and snapshots what the database returns:
// the admin menu, settings and configuration. It also records real quotes for
// varied carts (src/demo/parity.json) so the demo engine can be checked
// against the database (tests/demo-parity.test.mjs).
//
// Needs the engine's private workspace (the sibling restaurant-engine repo,
// with `npm run db:start` running):
//   RTE_WORKSPACE=../../../restaurant-engine npm run snapshot-fixture
// Local only; it never contacts a hosted service. Fictional business,
// reserved example domains, 555-01xx phone numbers.
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const site = path.resolve(here, '..');
const workspace = path.resolve(process.env.RTE_WORKSPACE || path.join(site, '..', '..', '..', 'restaurant-engine'));
if (!fs.existsSync(path.join(workspace, 'testing', 'local-stack', 'gateway.mjs'))) {
  console.error(`The engine workspace was not found at ${workspace}. Set RTE_WORKSPACE.`);
  process.exit(1);
}
// An isolated database, state file and ports: never the engine's own preview.
const DB = 'rte_bronzo_fixture';
process.env.RTE_HARNESS_DB = DB;
process.env.RTE_HARNESS_STATE = path.join(os.tmpdir(), 'rte-bronzo-fixture.json');
process.env.RTE_HARNESS_GATEWAY_PORT = '55081';
process.env.RTE_HARNESS_POSTGREST_PORT = '55082';
process.env.RTE_HARNESS_AUTH_PORT = '55083';
const { prepareDatabase, startStack } = await import(path.join(workspace, 'testing', 'local-stack', 'gateway.mjs'));
const H = await import(path.join(workspace, 'apps', 'admin-harness', 'scripts', 'harness.mjs'));

const OWNER = { email: 'owner@bronzo.example', password: 'bronzo-owner-local-only' };
const PHOTOS = JSON.parse(fs.readFileSync(path.join(site, 'src', 'demo', 'photos.json'), 'utf8'));

await prepareDatabase(DB, { fresh: true, auth: true });
const stack = await startStack({ database: DB, auth: true, siteUrl: 'http://127.0.0.1:5820', gatewayPort: 55081, postgrestPort: 55082, authPort: 55083 });
try {
  const service = H.serviceClient();
  const created = await service.auth.admin.createUser({ email: OWNER.email, password: OWNER.password, email_confirm: true });
  if (created.error) throw new Error(created.error.message);
  await H.superuser((db) => db.query("select restaurant.grant_role($1, 'owner')", [OWNER.email]));
  const owner = await H.signedIn(OWNER);
  const call = (fn, args) => H.call(owner, fn, args);

  // ---- The business -------------------------------------------------------
  await call('restaurant_admin_update_settings', {
    p_patch: {
      businessName: 'Bronzo', phone: '+16175550146', email: 'hello@bronzo.example',
      addressLine1: '12 Sugarhouse Lane', locality: 'Boston', region: 'MA', postcode: '02210', countryCode: 'US',
      currency: 'USD', locale: 'en-US', timeZone: 'America/New_York',
      pickupEnabled: true, pickupPrepMinutes: 20, deliveryEnabled: true, deliveryPrepMinutes: 40,
      acceptanceMode: 'manual', acceptanceExpiryMinutes: 10, laterTodayEnabled: true, scheduledDaysAhead: 3, slotMinutes: 15,
      // A fictional combined rate for prepared food (the owner sets the real one).
      taxMode: 'exclusive', taxRatePpm: 70000, taxLabel: 'Meals tax', taxDeliveryFee: false,
    },
  });
  const P = (weekday, opens, closes) => ({ weekday, opens, closes });
  // Lunch and dinner with a break between them, straight through on Saturday, closed on Monday.
  await call('restaurant_admin_save_hours', {
    p_kind: 'opening',
    p_hours: [P(2, '11:30', '14:30'), P(2, '17:00', '22:00'), P(3, '11:30', '14:30'), P(3, '17:00', '22:00'), P(4, '11:30', '14:30'), P(4, '17:00', '22:00'), P(5, '11:30', '14:30'), P(5, '17:00', '23:00'), P(6, '12:00', '23:00'), P(7, '12:00', '21:00')],
  });
  // Online ordering around the clock, so the DEMO takes orders whenever someone
  // tries it (a demo convenience: a real restaurant sets its own ordering hours).
  await call('restaurant_admin_save_hours', { p_kind: 'ordering', p_hours: [1, 2, 3, 4, 5, 6, 7].map((d) => P(d, '00:00', '00:00')) });
  await call('restaurant_admin_save_zone', { p_zone: { name: 'Fort Point', fee: 299, minimum: 1800, freeOver: 6000, active: true } });
  await call('restaurant_admin_save_zone', { p_zone: { name: 'South Boston', fee: 399, minimum: 2500, active: true, postcodes: [{ postcode: '02127' }] } });
  await call('restaurant_admin_save_zone', { p_zone: { name: 'South End', fee: 499, minimum: 3000, active: true, postcodes: [{ postcode: '02118' }] } });
  await call('restaurant_admin_save_zone', { p_zone: { name: 'Charlestown', fee: 649, minimum: 4000, active: false, postcodes: [{ postcode: '02129' }] } });
  await call('restaurant_admin_save_payment_methods', { p_methods: [{ code: 'cash', enabled: true, pickup: true, delivery: true }, { code: 'card_in_person', enabled: true, pickup: true, delivery: true }] });

  // ---- Option groups --------------------------------------------------------
  const group = async (g) => (await call('restaurant_admin_save_modifier_group', { p_group: g })).id;
  const o = (name, priceDelta = 0, isDefault = false) => ({ name, priceDelta, isDefault });
  const shapes = ['Rigatoni', 'Paccheri', 'Casarecce', 'Fusilli', 'Lumache', 'Mafaldine', 'Spaghettoni'];
  // One group for every sauce, so a shape that runs out is switched off once. It has no default on purpose:
  // the website chooses for the customer (the shape they picked at the counter, or the one the sauce is made for).
  const shape = await group({ name: 'Shape', description: 'Seven dried shapes, two fresh ones, one without gluten.', min: 1, max: 1, options: [...shapes.map((n) => o(n)), o('Orecchiette'), o('Tagliatelle'), o('Gluten-free rigatoni', 300)] });
  const extras = await group({ name: 'On top', description: 'Up to four.', min: 0, max: 4, options: [o('A whole burrata', 650), o('Crisp guanciale', 400), o('Whipped ricotta', 300), o('Toasted breadcrumbs', 100), o('Extra sauce', 300)] });
  const bite = await group({ name: 'Bite', min: 1, max: 1, options: [o('Al dente', 0, true), o('A minute longer')] });
  const packetShape = await group({ name: 'Shape in the packet', description: 'Dried shapes only.', min: 1, max: 1, options: shapes.map((n) => o(n)) });
  const jar = await group({ name: 'Sauce in the jar', min: 1, max: 1, options: [o('Tomato and basil'), o('Vodka cream', 100)] });
  const crumb = await group({ name: 'With it', description: 'Up to two.', min: 0, max: 2, options: [o('Whipped ricotta', 300), o('Tomato sauce', 200)] });

  // ---- Menu -------------------------------------------------------------------
  // The pasta is on the menu by its SAUCE; the shape is a choice. The website puts the two together:
  // "Rigatoni" + "Alla vodka" reads "rigatoni alla vodka".
  const cat = async (c) => (await call('restaurant_admin_save_category', { p_category: c })).id;
  const pasta = await cat({ name: 'Pasta', description: 'Nine sauces. Any shape you like.' });
  const antipasti = await cat({ name: 'Antipasti', description: 'To start, in the middle of the table.' });
  const forno = await cat({ name: 'Al forno', description: 'Baked until the edges catch.' });
  const insalate = await cat({ name: 'Insalate', description: 'Cold, sharp and crisp.' });
  const focaccia = await cat({ name: 'Focaccia', description: 'Oily, salty, still warm.' });
  const dolci = await cat({ name: 'Dolci' });
  const casa = await cat({ name: 'To cook at home', description: 'The same pasta, dry, in its blue paper.' });
  const drinks = await cat({ name: 'Drinks', description: 'Cold, except one.' });

  const A = (codes, may = []) => ({ allergenInfo: 'provided', allergens: [...codes.map((code) => ({ code, level: 'contains' })), ...may.map((code) => ({ code, level: 'may_contain' }))] });
  const v = (name, price) => ({ name, price });
  const ids = {};
  const item = async (i) => { ids[i.name] = (await call('restaurant_admin_save_item', { p_item: { allowInstructions: true, ...i } })).id; return ids[i.name]; };
  const sauce = (name, description, bowl, big, codes, more = {}) => item({ categoryId: pasta, name, description, variants: [v('Bowl', bowl), v('Big bowl', big)], groupIds: [shape, extras, bite], ...A(['gluten', ...codes], ['eggs', 'fish', 'nuts'].filter((x) => !codes.includes(x))), maxQuantity: 10, ...more });
  await sauce('Alla vodka', 'Tomato cooked down hard, cream, a splash of vodka and a little chili.', 1900, 2600, ['milk'], { dietaryTags: ['vegetarian'] });
  await sauce('All’amatriciana', 'Tomato, crisp guanciale, black pepper and Pecorino.', 2100, 2800, ['milk']);
  await sauce('Alla Norma', 'Fried eggplant, tomato, basil and salted ricotta.', 1900, 2600, ['milk'], { dietaryTags: ['vegetarian'] });
  await sauce('Al pesto di pistacchi', 'Pistachios, basil, lemon zest and good oil, pounded coarse.', 2200, 2900, ['milk', 'nuts'], { dietaryTags: ['vegetarian'] });
  await sauce('Ai funghi', 'Cremini and oyster mushrooms browned in butter, with thyme.', 2100, 2800, ['milk'], { dietaryTags: ['vegetarian'] });
  await sauce('Al pomodoro', 'Tomato, basil, olive oil. Nowhere to hide.', 1700, 2400, ['milk'], { dietaryTags: ['vegetarian'] });
  await sauce('Cacio e pepe', 'Pecorino, toasted black pepper and the water the pasta cooked in.', 1800, 2500, ['milk']);
  await sauce('Con salsiccia e cime di rapa', 'Pork sausage, broccoli rabe, garlic and chili.', 2100, 2800, ['milk'], { dietaryTags: ['spicy'] });
  await sauce('Al ragù', 'Beef and pork, cooked low for most of a day.', 2200, 2900, ['milk', 'celery', 'eggs']);

  await item({ categoryId: antipasti, name: 'Burrata e pomodorini', description: 'A whole burrata, blistered tomatoes, grilled bread.', price: 1700, ...A(['milk', 'gluten']), dietaryTags: ['vegetarian'], maxQuantity: 8 });
  await item({ categoryId: antipasti, name: 'Arancini al ragù', description: 'Four saffron rice balls with ragù and melted cheese inside.', price: 1400, ...A(['gluten', 'milk', 'eggs', 'celery']), maxQuantity: 8 });
  await item({ categoryId: antipasti, name: 'Polpette al sugo', description: 'Beef and pork meatballs in tomato, with whipped ricotta.', price: 1500, ...A(['gluten', 'milk', 'eggs']), maxQuantity: 8 });
  await item({ categoryId: antipasti, name: 'Carciofi fritti', description: 'Baby artichokes fried open like flowers, lemon aioli.', price: 1400, ...A(['eggs'], ['gluten']), dietaryTags: ['vegetarian'], maxQuantity: 8 });

  await item({ categoryId: forno, name: 'Lasagna verde', description: 'Spinach pasta, ragù and béchamel, ten layers of it. A corner piece while they last.', price: 2300, ...A(['gluten', 'milk', 'eggs', 'celery']), maxQuantity: 8 });
  await item({ categoryId: forno, name: 'Ziti al forno', description: 'Ziti, little meatballs, ricotta and browned mozzarella in a steel pan.', variants: [v('Pan for one', 2100), v('Pan for three', 4900)], ...A(['gluten', 'milk', 'eggs']), maxQuantity: 6 });

  await item({ categoryId: insalate, name: 'Cicoria e acciughe', description: 'Curled chicory, radicchio, anchovy and lemon, coarse breadcrumbs.', price: 1300, ...A(['fish', 'gluten', 'milk']), maxQuantity: 8 });
  await item({ categoryId: insalate, name: 'Arance e finocchio', description: 'Orange, blood orange, shaved fennel, black olives.', price: 1300, ...A([], ['nuts']), dietaryTags: ['vegan', 'gluten_free'], maxQuantity: 8 });

  await item({ categoryId: focaccia, name: 'Focaccia al rosmarino', description: 'A thick slab, rosemary and coarse salt.', price: 900, groupIds: [crumb], ...A(['gluten'], ['milk']), dietaryTags: ['vegan'], maxQuantity: 10 });
  await item({ categoryId: focaccia, name: 'Focaccia e mortadella', description: 'Mortadella in loose folds, stracciatella, pistachios.', price: 1600, ...A(['gluten', 'milk', 'nuts']), maxQuantity: 10 });

  await item({ categoryId: dolci, name: 'Tiramisù', description: 'Cut from the tray. A heavy hand with the cocoa.', price: 1100, ...A(['gluten', 'milk', 'eggs']), dietaryTags: ['vegetarian'], maxQuantity: 10 });
  await item({ categoryId: dolci, name: 'Cannoli', description: 'Three, filled when you order: ricotta, pistachio, candied orange.', price: 1200, ...A(['gluten', 'milk', 'nuts'], ['eggs']), dietaryTags: ['vegetarian'], maxQuantity: 10 });
  await item({ categoryId: dolci, name: 'Torta all’olio', description: 'Olive oil cake, mascarpone and oranges in syrup.', price: 1100, ...A(['gluten', 'milk', 'eggs']), dietaryTags: ['vegetarian'], maxQuantity: 10 });

  await item({ categoryId: casa, name: 'Blue paper packet', description: 'One pound of dry pasta, wrapped and tied. Cooking time on the label.', price: 900, groupIds: [packetShape], ...A(['gluten'], ['eggs']), dietaryTags: ['vegan'], allowInstructions: false, maxQuantity: 20 });
  await item({ categoryId: casa, name: 'Jar of sauce', description: 'Enough for one packet. Keep it cold.', price: 1200, groupIds: [jar], ...A(['milk']), dietaryTags: ['vegetarian'], allowInstructions: false, maxQuantity: 20 });

  await item({ categoryId: drinks, name: 'Chinotto', description: 'Bitter orange soda, dark and dry.', price: 450, ...A([]), dietaryTags: ['vegan', 'gluten_free'], maxQuantity: 12 });
  await item({ categoryId: drinks, name: 'Limonata', description: 'Lemon, sugar, bubbles.', price: 450, ...A([]), dietaryTags: ['vegan', 'gluten_free'], maxQuantity: 12 });
  await item({ categoryId: drinks, name: 'Aranciata rossa', description: 'Blood orange soda.', price: 450, ...A([]), dietaryTags: ['vegan', 'gluten_free'], maxQuantity: 12 });
  await item({ categoryId: drinks, name: 'Acqua frizzante', price: 350, ...A([]), dietaryTags: ['vegan', 'gluten_free'], maxQuantity: 12 });
  await item({ categoryId: drinks, name: 'Caffè', description: 'A double, short.', price: 375, ...A([]), dietaryTags: ['vegan', 'gluten_free'], maxQuantity: 12 });

  // Tonight: the artichokes, the big pan of ziti and the packet of fusilli are gone (the engine marks them; the site only shows it).
  const adminMenu = await call('restaurant_admin_get_menu');
  const all = () => adminMenu.categories.flatMap((c) => c.items);
  const find = (name) => all().find((i) => i.id === ids[name]);
  const SOLD_OUT_ITEM = 'Carciofi fritti';
  // Sold out "until I turn it back on", so the demo's examples never expire (a dated "available again"
  // time would quietly end them). Real restaurants choose their own; production behaviour is unchanged.
  await call('restaurant_admin_set_sold_out', { p_kind: 'variant', p_id: find('Ziti al forno').variants.find((x) => x.name === 'Pan for three').id, p_until: 'indefinitely' });
  await call('restaurant_admin_set_sold_out', { p_kind: 'option', p_id: adminMenu.modifierGroups.find((g) => g.id === packetShape).options.find((x) => x.name === 'Fusilli').id, p_until: 'indefinitely' });
  await call('restaurant_admin_set_sold_out', { p_kind: 'item', p_id: ids[SOLD_OUT_ITEM], p_until: 'indefinitely' });
  // The engine opens online ordering only after one test order went through the kitchen.
  const tcart = { fulfillment: { method: 'pickup' }, lines: [{ itemId: ids['Tiramisù'], quantity: 1 }] };
  const tq = await call('restaurant_admin_quote_test_order', { p_cart: tcart });
  const tr = await call('restaurant_admin_place_test_order', {
    p_request: { idempotencyKey: crypto.randomBytes(32).toString('base64url'), cart: tcart, quoteFingerprint: tq.fingerprint, customer: { name: 'Test order', phone: '+16175550100', email: OWNER.email }, paymentMethod: 'cash' },
  });
  const tid = await H.idOf(owner, tr.code);
  for (const to of ['accepted', 'preparing', 'ready', 'completed']) await H.transition(owner, tid, to);
  await call('restaurant_admin_open_ordering');

  // ---- Snapshot -------------------------------------------------------------
  const menu = await call('restaurant_admin_get_menu');
  const settings = await call('restaurant_admin_get_settings');
  const configuration = await call('restaurant_admin_get_configuration');
  // Photos are the starter's own files (public/photos), listed by item name in src/demo/photos.json.
  const missingPhotos = [];
  for (const c of menu.categories) for (const i of c.items) {
    const file = PHOTOS.items[i.name];
    if (file) {
      if (!fs.existsSync(path.join(site, 'public', file))) missingPhotos.push(file);
      i.image = file;
    }
  }
  const pick = (x, keys) => Object.fromEntries(keys.map((k) => [k, x[k]]));
  const fixture = {
    format: 'restaurant-engine-demo-fixture@1',
    source: 'Snapshot of restaurant_admin_get_menu / _get_settings / _get_configuration from a local engine database configured by scripts/snapshot-fixture.mjs (fictional data).',
    menu: { ...menu, revision: 1 },
    settings: pick(settings, ['businessName', 'phone', 'email', 'addressLine1', 'addressLine2', 'locality', 'region', 'postcode', 'countryCode',
      'currency', 'locale', 'timeZone', 'taxMode', 'taxRatePpm', 'taxLabel', 'taxDeliveryFee', 'acceptanceMode', 'acceptanceExpiryMinutes',
      'emailRequired', 'pickupEnabled', 'pickupPrepMinutes', 'pickupMinimum', 'deliveryEnabled', 'deliveryPrepMinutes', 'laterTodayEnabled',
      'scheduledDaysAhead', 'slotMinutes', 'slotCapacity', 'maxLines', 'maxQuantityPerLine', 'maxItemsPerOrder', 'maxOpenOrdersPerPhone',
      'ordersPerHourCap', 'retentionDays', 'trackingAccessDays']),
    configuration: { hours: configuration.hours, closures: [], deliveryZones: configuration.deliveryZones, paymentMethods: configuration.paymentMethods },
  };

  // ---- Parity evidence: the public menu and real quotes for varied carts ----
  const visitor = H.client();
  const publicMenu = await H.call(visitor, 'restaurant_get_menu');
  const status = await H.call(visitor, 'restaurant_get_ordering_status');
  const orderable = publicMenu.categories.flatMap((c) => c.items).filter((i) => i.available && (i.variants.length ? i.variants.some((x) => x.available) : i.price !== null));
  let seed = 41;
  const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const choice = (a) => a[Math.floor(rand() * a.length)];
  const zones = status.methods.delivery.zones ?? [];
  const carts = [];
  for (let n = 0; n < 60; n++) {
    const lines = [];
    for (let k = 0, count = 1 + Math.floor(rand() * 4); k < count; k++) {
      const it = choice(orderable);
      const line = { itemId: it.id, quantity: 1 + Math.floor(rand() * 3) };
      if (it.variants.length) line.variantId = choice(it.variants.filter((x) => x.available)).id;
      const options = [];
      for (const g of it.modifierGroups) {
        const avail = g.options.filter((x) => x.available);
        const want = Math.max(g.min, Math.floor(rand() * 3));
        for (const op of avail.slice(0, Math.min(want, g.max ?? want, avail.length))) options.push(op.id);
      }
      if (options.length) line.options = options;
      lines.push(line);
    }
    const zone = choice(zones);
    carts.push({ fulfillment: n % 3 === 0 && zone ? { method: 'delivery', zoneId: zone.id, ...(zone.postcodeRequired ? { postcode: zone.name === 'South End' ? '02118' : '02127' } : {}) } : { method: 'pickup' }, lines });
  }
  const sized = orderable.find((i) => i.variants.length);
  carts.push({ fulfillment: { method: 'pickup' }, lines: [{ itemId: sized.id, quantity: 1 }] }); // a missing size: refused
  carts.push({ fulfillment: { method: 'pickup' }, lines: [{ itemId: ids[SOLD_OUT_ITEM], quantity: 1 }] }); // sold out: refused
  carts.push({ fulfillment: { method: 'pickup' }, lines: [] });
  const quotes = [];
  for (const cart of carts) {
    const { data } = await visitor.rpc('restaurant_quote', { p_cart: cart });
    quotes.push({ cart, answer: data });
  }

  fs.writeFileSync(path.join(site, 'src', 'demo', 'fixture.json'), `${JSON.stringify(fixture, null, 2)}\n`);
  fs.writeFileSync(path.join(site, 'src', 'demo', 'parity.json'), `${JSON.stringify({ publicMenu, quotes }, null, 2)}\n`);
  const items = menu.categories.reduce((n, c) => n + c.items.length, 0);
  console.log(`Wrote src/demo/fixture.json: ${menu.categories.length} categories, ${items} items, ${menu.modifierGroups.length} option groups, ${configuration.deliveryZones.length} delivery areas.`);
  console.log(`Wrote src/demo/parity.json: ${quotes.length} real quotes (${quotes.filter((q) => q.answer.ok).length} priced, ${quotes.filter((q) => !q.answer.ok).length} refused).`);
  if (missingPhotos.length) console.log(`Photos listed but not in public/: ${missingPhotos.join(', ')}`);
} finally {
  await stack.stop();
  await H.superuser(async () => {}).catch(() => {});
}
process.exit(0);
