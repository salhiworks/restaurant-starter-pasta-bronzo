// What the restaurant owner may change on this website from the dashboard
// (Website page). The starter owns the design; the engine owns the menu,
// prices, hours, delivery areas and ordering. Fictional business, en-US.
//
// Field ids are a contract with stored values: add new ids, never reuse or
// rename one (a removed id's value is simply ignored). Bump `version` when
// the schema changes.
import { defineSiteContent } from '@profitstudio/restaurant-engine';

const photo = (path: string, alt: string, w: number, h: number) => ({ $t: 'image' as const, path, alt, w, h });
const shape = (name: string, dish: string, length: string, minutes: string, kind: 'dried' | 'fresh', holds: string, file: string, alt: string, w: number, h: number) => (
  { name, dish, length, minutes, kind, holds, picture: photo(`photos/shape-${file}.png`, alt, w, h) }
);

export const BRONZO_CONTENT = defineSiteContent({
  starterId: 'pasta-bronzo',
  version: 1,
  sections: [
    {
      id: 'brand',
      label: 'Name and colour',
      description: 'How the restaurant appears on the paper, in the footer and in the browser tab.',
      fields: [
        { id: 'brand.name', kind: 'text', label: 'Restaurant name', help: 'The first word printed at the top of every page. Short names look best.', default: 'Bronzo', maxLength: 40, required: true },
        { id: 'brand.place', kind: 'text', label: 'Neighbourhood', help: 'A few words above the address: a district, a landmark.', default: 'Fort Point, Boston', maxLength: 50 },
        {
          id: 'brand.accent', kind: 'color', label: 'Label colour', help: 'Used for what a customer can press: the order button and the buttons that add food. Dark blue text must stay readable on it.',
          default: '#f2c14e', contrastWith: '#12264f', minContrast: 4.5,
          options: ['#f2c14e', '#ffffff', '#ff9d7e', '#c9dbee'],
        },
      ],
    },
    {
      id: 'shapes',
      label: 'The pasta shapes',
      description: 'The counter on the home page and in every pasta. A shape appears when an option on your menu has the same name.',
      fields: [
        { id: 'shapes.title', kind: 'text', label: 'Line above the shapes', default: 'Pick a shape, then its sauce.', maxLength: 60, required: true },
        { id: 'shapes.first', kind: 'text', label: 'Shape on the first screen', help: 'The name of one of the shapes below. If it is sold out, the next one takes its place.', default: 'Rigatoni', maxLength: 40 },
        {
          id: 'shapes.list', kind: 'list', label: 'Shapes', help: 'In the order they lie on the counter. All are shown at one scale, from the length you give.', itemLabel: 'Shape', max: 14,
          fields: [
            { id: 'name', kind: 'text', label: 'Shape', help: 'Exactly as the option is called on your menu.', default: '', maxLength: 40, required: true },
            { id: 'dish', kind: 'text', label: 'Best with', help: 'The dish on your menu this shape is made for. Its picture opens the home page when someone picks the shape.', default: '', maxLength: 80 },
            { id: 'length', kind: 'text', label: 'Longest side, in millimetres', help: 'Measure one piece. The website draws every shape at the same scale.', default: '45', maxLength: 4, required: true },
            { id: 'minutes', kind: 'text', label: 'Minutes in the water', default: '', maxLength: 6 },
            { id: 'kind', kind: 'choice', label: 'Dough', default: 'dried', options: [{ value: 'dried', label: 'Dried' }, { value: 'fresh', label: 'Fresh' }] },
            { id: 'holds', kind: 'text', label: 'What it does', help: 'One sentence about how it holds sauce.', default: '', maxLength: 120 },
            { id: 'picture', kind: 'image', label: 'Picture', help: 'One raw piece, cut out on a transparent background, close to the edges of the picture.', default: null, minWidth: 370, altRequired: true, required: true },
          ],
          default: [
            shape('Rigatoni', 'Alla vodka', '46', '11', 'dried', 'Sauce outside in the ridges, more of it inside the tube.', 'rigatoni', 'One dry rigatone, ridged and rough', 898, 1354),
            shape('Paccheri', 'All’amatriciana', '52', '12', 'dried', 'Wide enough to hide a whole strip of guanciale.', 'paccheri', 'One dry pacchero, a wide smooth tube', 1223, 1344),
            shape('Casarecce', 'Alla Norma', '58', '10', 'dried', 'A rolled scroll with a gutter down each side.', 'casarecce', 'One dry casareccia, a twisted scroll', 377, 1356),
            shape('Fusilli', 'Al pesto di pistacchi', '50', '10', 'dried', 'One long thread that winds pesto all the way up.', 'fusilli', 'One dry fusillo, a tight spiral', 524, 1359),
            shape('Lumache', 'Ai funghi', '40', '11', 'dried', 'A shell with an open mouth. Mushrooms fall in and stay.', 'lumache', 'One dry lumaca, a ridged shell', 923, 1320),
            shape('Orecchiette', 'Con salsiccia e cime di rapa', '30', '4', 'fresh', 'A thumb’s dent in every one, just right for a crumb of sausage.', 'orecchiette', 'One fresh orecchietta, a thumbed little cup', 1109, 1343),
            shape('Tagliatelle', 'Al ragù', '70', '3', 'fresh', 'Egg dough, rolled and cut here. The ragù hangs on.', 'tagliatelle', 'One nest of fresh egg tagliatelle', 1200, 1191),
            shape('Mafaldine', 'Al pomodoro', '250', '9', 'dried', 'Flat in the middle, ruffled at the edges: two bites in one.', 'mafaldine', 'One dry mafaldina, a long ribbon with two ruffled edges', 2656, 292),
            shape('Spaghettoni', 'Cacio e pepe', '260', '13', 'dried', 'Thick, rough and slow to cook. Made for cheese and pepper.', 'spaghettoni', 'One dry spaghettone, a thick straight strand', 2659, 79),
          ],
        },
      ],
    },
    {
      id: 'notice',
      label: 'Note at the top of the menu',
      description: 'One line for a special, a holiday or news. Switch it off when there is nothing to say.',
      visibility: 'notice.show',
      fields: [
        { id: 'notice.show', kind: 'toggle', label: 'Show the note', help: 'Turn off to hide the note without losing its words.', default: false },
        { id: 'notice.text', kind: 'text', label: 'Message', help: 'One sentence: what is new and when.', default: 'This week in the water: squid ink lumache, until they run out.', maxLength: 110, required: true },
      ],
    },
    {
      id: 'home',
      label: 'The rest of the home page',
      description: 'Which food is shown large on the home page. Prices and pictures come from your menu.',
      fields: [
        {
          id: 'home.sauces', kind: 'list', label: 'Sauces shown large', help: 'Names of dishes on your menu, two to five. The first is the largest.', itemLabel: 'Sauce', max: 5,
          fields: [{ id: 'dish', kind: 'text', label: 'Dish', default: '', maxLength: 80, required: true }],
          default: [{ dish: 'Cacio e pepe' }, { dish: 'Ai funghi' }, { dish: 'Al ragù' }, { dish: 'Alla Norma' }],
        },
        { id: 'home.platesTitle', kind: 'text', label: 'Heading over the plates', default: 'Not only pasta', maxLength: 40, required: true },
        {
          id: 'home.plates', kind: 'list', label: 'Plates', help: 'Names of dishes on your menu, up to six. The first is shown very large.', itemLabel: 'Plate', max: 6,
          fields: [{ id: 'dish', kind: 'text', label: 'Dish', default: '', maxLength: 80, required: true }],
          default: [{ dish: 'Lasagna verde' }, { dish: 'Burrata e pomodorini' }, { dish: 'Focaccia e mortadella' }, { dish: 'Arance e finocchio' }, { dish: 'Tiramisù' }],
        },
        { id: 'home.packet', kind: 'text', label: 'Dish to take home', help: 'The packet of pasta on your menu. Its label prints the shape a customer chose. Leave empty to hide this part.', default: 'Blue paper packet', maxLength: 80 },
        { id: 'home.packetTitle', kind: 'text', label: 'Heading beside the packet', default: 'Take the shape home', maxLength: 40, required: true },
        { id: 'home.packetText', kind: 'longText', label: 'Text beside the packet', default: 'The same pasta we cook at the bar, dry, one pound at a time. We fold it in blue paper, tie it and write the minutes on the label.', maxLength: 260 },
      ],
    },
    {
      id: 'die',
      label: 'The page about the die',
      description: 'The story page, also shown on the home page.',
      fields: [
        { id: 'die.title', kind: 'text', label: 'Heading', default: 'Rough on purpose', maxLength: 44, required: true },
        {
          id: 'die.intro', kind: 'longText', label: 'Introduction', help: 'Two or three sentences.', maxLength: 360,
          default: 'A steel die makes pasta smooth and shiny. A bronze one drags at the dough and leaves the skin torn, like fine sandpaper. That is where the sauce holds on.',
        },
        {
          id: 'die.steps', kind: 'list', label: 'Steps', help: 'In the order they happen. Up to six.', itemLabel: 'Step', min: 1, max: 6,
          fields: [
            { id: 'title', kind: 'text', label: 'Title', default: '', maxLength: 36, required: true },
            { id: 'text', kind: 'longText', label: 'Text', default: '', maxLength: 240 },
          ],
          default: [
            { title: 'Two things in a bowl', text: 'Semolina and water, mixed until it looks like wet sand. It should not be a dough yet.' },
            { title: 'Pushed through bronze', text: 'The press squeezes the sand through the holes of the die. A knife turns under it: slow for paccheri, fast for lumache.' },
            { title: 'Left alone', text: 'The shapes dry on trays with the fan on low. Hurry them and they crack in the pot.' },
            { title: 'Finished in the sauce', text: 'We take the pasta out early and let it cook the last minute in the pan, with a ladle of its own water.' },
          ],
        },
        {
          id: 'die.image', kind: 'image', label: 'The die at work', help: 'Wide (3:2), very close: pasta leaving the die.', minWidth: 1600, aspectRatio: 3 / 2, altRequired: true,
          default: photo('photos/die.jpg', 'Rigatoni pushed out of a worn bronze die, their skin rough and pale', 2048, 1365),
        },
      ],
    },
    {
      id: 'visit',
      label: 'The visit page',
      description: 'Hours, the address and delivery areas come from your restaurant settings. These are the words and the picture around them.',
      fields: [
        { id: 'visit.title', kind: 'text', label: 'Heading', default: 'Sit by the drawers', maxLength: 44, required: true },
        {
          id: 'visit.body', kind: 'longText', label: 'Text', help: 'A few sentences about the place. Leave an empty line between paragraphs.', maxLength: 500,
          default: 'One long counter, a wall of glass drawers and a pot that never stops boiling. Point at a drawer if you can’t say the name.\n\nPicking up? Come to the end of the counter by the string and say your name.',
        },
        { id: 'visit.parking', kind: 'text', label: 'Getting here', help: 'Parking, transit or the nearest landmark.', default: 'Behind the old sugar warehouse, five minutes on foot from South Station.', maxLength: 120 },
        {
          id: 'visit.image', kind: 'image', label: 'The room', help: 'Wide (3:2): the counter or the front door. Also shown on the home page.', minWidth: 1600, aspectRatio: 3 / 2, altRequired: true,
          default: photo('photos/room.jpg', 'The counter at Bronzo: a wall of blue drawers with glass fronts, each full of a different pasta shape', 2048, 1365),
        },
      ],
    },
    {
      id: 'footer',
      label: 'Footer',
      advanced: true,
      fields: [
        {
          id: 'footer.links', kind: 'list', label: 'Links', help: 'Up to five: email, phone, social pages. Each needs the words people see.', itemLabel: 'Link', max: 5,
          fields: [{ id: 'link', kind: 'link', label: 'Link', default: null, allow: ['https', 'mailto', 'tel'], required: true }],
          default: [{ link: { $t: 'link', href: 'mailto:hello@bronzo.example', label: 'Email us' } }],
        },
        { id: 'footer.note', kind: 'text', label: 'Small print', help: 'A short line at the bottom of every page, like an allergy note.', default: 'There is wheat flour in the air here. Gluten-free pasta gets its own pot, not its own kitchen. Allergens are listed on every dish.', maxLength: 160 },
      ],
    },
  ],
});
