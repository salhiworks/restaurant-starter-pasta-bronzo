# Pictures in this starter

Every picture of food, paper, the kitchen and the room in this starter is an
**AI illustration**. They were generated for the fictional Bronzo
on the Profit Studio owner's Higgsfield account (GPT Image 2.6) in
December 2026. None of them is a photograph of a real restaurant's food.
While the site runs as a demo or a preview, its footer says so. A live site
says so in one quiet footer line ("Illustrative food pictures made with AI.")
for as long as it still shows one of them; the line goes away by itself once
you have replaced them all.

**Replace them with photographs of your own food and room before you open.**
A menu picture tells a customer what they will get, so it has to be yours.

- **Menu pictures:** add your own to each item in the dashboard's Menu
  section. (In the demo, the menu pictures are files in `public/photos/`,
  attached to the items by `src/demo/photos.json`.)
- **The raw shapes, the die and the room:** replace them in the dashboard's
  Website Editor. The paper itself can stay.
- **The link preview:** replace `public/photos/share.jpg`.

| Picture | What it shows | Where it appears |
|---|---|---|
| `vodka.jpg`, `amatriciana.jpg`, `norma.jpg`, `pistacchi.jpg`, `funghi.jpg`, `pomodoro.jpg`, `cacio-e-pepe.jpg`, `salsiccia.jpg`, `ragu.jpg` | Nine pastas in their sauce, very close | The first screen, the sauces, the menu, the item window, order placed and tracking |
| `shape-rigatoni.png`, `shape-paccheri.png`, `shape-casarecce.png`, `shape-fusilli.png`, `shape-lumache.png`, `shape-orecchiette.png`, `shape-tagliatelle.png`, `shape-mafaldine.png`, `shape-spaghettoni.png` | One raw piece of each shape | Wherever a shape is picked (Website Editor: "Shapes") |
| `burrata.png`, `arancini.png`, `polpette.png`, `carciofi.png` | Four antipasti | The menu: Antipasti |
| `lasagna.png`, `ziti.png` | A corner of green lasagna, a pan of baked ziti | The menu: Al forno |
| `cicoria.png`, `arance.png` | Two salads | The menu: Insalate |
| `focaccia.png`, `mortadella.png` | Plain and filled focaccia | The menu: Focaccia |
| `tiramisu.png`, `cannoli.png`, `torta.png` | Three desserts | The menu: Dolci |
| `packet.png`, `jars.png` | A blue paper packet with a blank label, two jars | The menu: to take home; the home page |
| `die.jpg` | Rigatoni leaving a bronze die | The die page and the home page (Website Editor: "The die at work") |
| `room.jpg` | The counter and its wall of drawers | The visit page and the home page (Website Editor: "The room") |
| `paper-blue.jpg`, `paper-pale.jpg` | Both sides of sugar paper | The ground of every page |
| `tear-top.png`, `tear-bottom.png`, `tear-top-pale.png`, `tear-bottom-pale.png`, `window.png` | The same paper, torn | The tear, the torn edges between sections, the window on the sauces |
| `ink.png` | The wear of printed ink | Over the largest words |
| `share.jpg` | Rigatoni alla vodka through the tear | Link previews (`index.html`) |

The pastas were shot in one low side light so the rough skin of the pasta
shows. Shapes and plates were made on a plain ground and cut out on this
computer. The torn sheets, the window and the ink were cut from the pictures
of the paper the same way: masked, tiled and recoloured, with nothing drawn by
hand. The full record for each picture is in `photos.provenance.json`: model,
prompt, job id, reference picture, date and the original's checksum. The words
on the packet's label are printed by the website, not part of the picture.

## Licence

The starter's code is MIT. The pictures are not covered by that licence;
they come with their own terms:

- **You may** use, copy, crop, resize and publish them as part of a website
  built from this starter, for yourself or for a client.
- **Say they are AI-generated** wherever a live site still shows one (the
  footer line above does it; keep it). Never present them as photographs of
  real food or as made by a person. Where you are, the law may ask for more
  (for example the EU AI Act's labelling rules): that part is yours.
- **You may not** sell or hand them out on their own (as stock, a picture
  pack or part of another template). You may not use them, or anything made
  from them, to train, fine-tune or distil any AI or machine-learning model.
- **Keep the marking.** Every file carries XMP metadata. It says the file is
  AI-generated (IPTC digital source type `trainedAlgorithmicMedia`) and may
  not be used for AI training (PLUS data mining
  `DMI-PROHIBITED-AIMLTRAINING`). It also holds the generation job id and
  these terms. Do not strip it.
- **Keep the provenance records.** `provenance/c2pa/` holds, for every picture whose original
  carried one, its signed C2PA manifest (OpenAI's and Higgsfield's), unchanged;
  `photos.provenance.json` says which one belongs to which picture. Hand them
  on with the pictures.
- **No exclusivity, no warranty.** The same model can produce similar images,
  and AI-generated images may have no copyright protection.

The pictures were generated under Higgsfield's Terms of Use (version of
2026-10-23, §4.4), which let the account holder sublicense their rights in
generated images to third parties.

Fonts: Darker Grotesque and DM Sans, both under the SIL Open Font License,
self-hosted from the `@fontsource` packages.
