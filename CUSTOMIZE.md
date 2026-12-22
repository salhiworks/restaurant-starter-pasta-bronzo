# Making Bronzo yours

Most of the site is changed in the restaurant's dashboard, without touching
code. A few things are set once in the files, before the first deploy.

## In the dashboard (no code)

- **Menu, prices, portions and choices (shape, extras, the bite), what is sold
  out, opening and ordering hours, closures, delivery areas, payment methods,
  tax, pausing orders.** The website shows them as the dashboard sets them.
- **A pasta is entered by its sauce** ("Alla vodka"), with a choice group for
  the shapes. The website puts the two together: "rigatoni alla vodka". A
  group counts as the shape group when most of its options are also in the
  list of shapes on the Website page, so it can have any name, and an option
  without a picture (gluten-free pasta, say) still works.
- **Menu pictures:** add a photograph of your own to each item in the Menu
  section. Pasta looks best very close, wide (3:2) and filling the frame: it is
  seen through the tear. Everything else looks best cut out on a transparent
  background (PNG or WebP). An item without a picture is set in words.
- **The Website page** (fields declared in `src/content/schema.ts`):
  - *Name and colour:* the name, the neighbourhood, and the label colour (four
    choices, each checked against the dark blue text on it).
  - *The pasta shapes:* one row per shape: its name exactly as the option on
    your menu, the dish it is made for, its longest side in millimetres,
    minutes in the water, dried or fresh, one sentence, and a cut-out picture.
    All shapes are drawn at one scale from the length. Order, first shape and
    the line above them are yours too. A sold-out shape cannot be picked, and
    the next one takes its place on the first screen.
  - *Note at the top of the menu:* one line for news; off to begin with.
  - *The rest of the home page:* which sauces and plates are shown large, and
    the packet to take home. A name that is not on the menu is left out.
  - *The page about the die:* heading, introduction, steps, one picture.
  - *The visit page:* heading, text, how to get here, the room.
  - *Footer:* links (email, social) and the small print (allergens).

  Save a draft, look at it in the preview beside the fields, then publish.
  Earlier versions stay in History.

## In the files, once, before the first deploy

- **`index.html`:** the title, the description, the link-preview (Open Graph)
  tags and the `Restaurant` structured data. Search engines and link previews
  read this file as it is, before any published words arrive, so write your
  own name, street, city, phone and email here (the words should match what
  you publish on the Website page).
- **The link preview:** `public/photos/share.jpg` (1200 × 630) is a file,
  not a field.
- **The AI illustrations:** every food and room picture in this starter is an
  AI illustration made for the demo. Replace them with photographs of your own
  food and room before you open (`PHOTOS.md` lists each one, where it appears
  and its terms). Until the last one is replaced, the footer of your live site
  carries one small line saying the food pictures were made with AI.
- **The favicon:** `public/favicon.svg` is one rigatone on blue paper.
- **The first picture:** `index.html` preloads the picture of the dish on the
  first screen (`vodka`). If another dish opens your home page, change the
  file name there, or remove the line.

## The look

- **Colours and type** are CSS variables at the top of `src/styles.css`. The
  label colour comes from the dashboard; the two blues, the pale side and white
  are set there. Names and headings are Darker Grotesque, everything read is DM
  Sans, both self-hosted.
- **The paper** is photographed: two tiles (`paper-blue`, `paper-pale`), the
  halves of the tear (`tear-*`), a torn window and the wear of the ink. Another
  paper colour means new pictures of all of them, not a CSS change.
- **Keep it usable:** text contrast of at least 4.5:1, touch targets of at
  least 44 × 44 px, a visible focus ring, no sideways scrolling from 320 px
  up, and no motion when the visitor asks for reduced motion.
- **The dashboard's colour** is the `accent` and `accentText` props in
  `src/site/Admin.tsx`. The dashboard itself stays as the engine makes it.

## The demo restaurant

`src/demo/fixture.json` is the demo's menu, settings, hours and delivery
areas: a snapshot of what the engine returns, made by
`npm run snapshot-fixture` from a local engine database. Keep it fictional:
no real people, phone numbers or addresses (555-0100 to 555-0199 numbers and
`.example` domains are reserved for fiction; `npm test` checks this).

## Do not change

- The demo and preview notices in the footer and above "Place order", the
  "Demo order" labels and the "Demo dashboard" line (translate them if you
  need to; do not remove them).
- The mode logic in `src/lib/engine.ts`.
- The hidden spam-trap field in checkout.
- The tracking link format (`/track#t=…`).
- A field id in `src/content/schema.ts` that has been published: add new
  fields instead (and raise the schema's `version`).
