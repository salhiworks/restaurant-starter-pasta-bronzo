# Bronzo — "Blue paper"

Why the starter looks the way it does, and what the review rounds changed.

## Subject, audience, the page's one job

Bronzo is a fictional pasta bar in Fort Point, Boston: one long counter, a wall
of glass-fronted drawers, pasta pushed through bronze. People order lunch at a
desk and dinner on a phone. The page's one job: make someone taste the sauce,
then let them choose their pasta the way they would in an old pasta shop, by
pointing at a shape.

## Signature: the paper

Dry pasta used to be sold in deep blue sugar paper. Here the website is one
sheet of it: photographed, folded, printed on in one white ink, and torn.

- **Food is only seen where the paper is torn.** The home page opens with the
  sheet ripped across a pan of rigatoni alla vodka, so close that the sauce in
  the ridges is visible. The sauces further down sit in torn windows.
- **Picking a shape closes the paper and tears it open again** on the sauce
  that shape is made for. That takes under a second, never holds the page, and
  works by pointer, touch and arrow keys.
- **The other side of the sheet is pale.** Everything that is not pasta
  (plates, sweets, the order, checkout) is on that side, and the page turns
  from one to the other along a torn edge, never a straight line.
- **While an order is tracked the paper closes** over the dish, further at every
  step, and is sealed with a label and the order's code when it is ready.

At rest the torn sheet is a finished picture. Without a dish picture the packet
stays shut and the words and the button work the same.

## Choosing by shape

The nine raw shapes are photographed one by one and drawn at one scale: the
owner gives the length in millimetres, and one CSS variable is the size of a
millimetre. So a mafaldina really is five times as long as a rigatone, and the
long ones run off the edge of the counter. The shape in hand changes the name
of every sauce on the page ("lumache alla vodka"). A picture taken with another
shape says so ("Shown with rigatoni.").

On a wide screen the menu opens with the whole decision on one sheet: shapes
across, sauces down, a hole in the paper at every crossing with the sauce
showing through. Arrow keys walk over it. Below 1000 pixels the counter comes
first and the sauces follow as rows.

## Palette

| Name | Value | Use |
|---|---|---|
| Sugar paper | `#2c5298` | The ground of everything about pasta |
| Deep blue | `#12264f` | Print on the pale side and on labels |
| Pale side | `#cedef0` | Plates, order, checkout |
| Ink | `#ffffff` | Print on the blue side |
| Label | `#f2c14e` | Only what can be pressed or is chosen |

There is no red, green or cream in the interface: those colours come from the
food. Every pair of text and ground passes 4.5:1.

## Type

- **Darker Grotesque 900** for names, lower case, tight and very large: the
  blunt printed names on a packet. The largest words are masked with the wear
  of ink on rough paper.
- **DM Sans** for everything read, prices and times included.

## Layout

```
wide                                    phone
+----------------------------------+    +--------------+
| bronzo              Taking orders|    | bronzo     o |
|~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~|    |~~~~~~~~~~~~~~|
|      sauced pasta, very close    |    |              |
|~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~|    |    sauce     |
| rigatoni alla vodka      [Add 19]|    |~~~~~~~~~~~~~~|
| / D | S @ o  (nest) =============|    | rigatoni alla|
| menu  the die  visit      [order]|    | vodka  [Add] |
+----------------------------------+    | / D | S ->   |
                                        | menu… [order]|
                                        +--------------+
```

The pages are large lower-case words at the bottom left, under the thumb, with
the order label at the right. On a phone the tear is taller, the name breaks
over two lines and the shapes slide sideways under it.

## Pictures

Sauced pasta: one low side light, very close, filling the frame. Raw shapes:
the same light, one piece at a time, on a plain ground, cut out. Plates: cut
out, seen from above or from the front. The room is the only wide picture.

## Motion

The tear, and small answers to a press. Only transforms and opacity. With
reduced motion the tear is open from the first frame and the next dish is
simply there.

## What was avoided

- Red, white and green; gingham; moustaches, grandmothers and script lettering.
- Claims about age, origin or awards. The die page says what bronze does.
- A headline beside a picture with two buttons, and a grid of equal cards.
- Paper as decoration. It either opens on food, carries words or closes.

Against the rest of the collection: Pizzeria Novanta is about an oven, a clock
and dough; nothing here is timed or round. Makrut puts a giant word behind a
cut-out, Jjuk gives every category a flat colour, Marigold sets a panorama of
dishes on dark cloth. This one has two sides of one sheet.

## Review rounds

### Round 1 (every page at 1440, 1024, 820 and 390)

The three weakest things:

1. **The paper covered words.** The far halves of the torn images are larger
   than what is seen of them, and lay over a link, the packet's text and the
   tails of g and p. Sections now stack above the paper, and the ink mask
   leaves room for descenders.
2. **The phone menu was one long column of equal pictures.** The first dish of
   a category is large, the rest stand side by side, and drinks are lines of
   type.
3. **Colours met in straight lines** on the order and checkout pages, as if two
   websites had been joined. Both edges are torn now.

Also fixed: a long shape ran into its own name; the lasagna's text left the
phone; the packet was called "rigatoni blue paper packet" (its label prints the
shape instead); the tracking page's tear pushed the time below the fold; long
hours broke in the middle of a time.

### Round 2 (the same pages again, and every window)

The three weakest things:

1. **On a tablet the item window showed shapes and sauce but no name.** Seven
   shapes now fit on one row and the name and portion are in view.
2. **The packet's window on a phone ended in a flat band**: the paper stopped
   where the words did. It fills the window now.
3. **The open sign could not be seen**: a green dot on blue. It is the label
   yellow, and the shape's name no longer touches the line under it.

Also fixed: a missing picture opened the paper on nothing (it stays shut); the
jar had a sauce chosen in advance, which is a decision for the customer; what
has keyboard focus is never under the bar at the bottom.

### Round 3 (with the browser suite, on the built site)

The three weakest things:

1. **The first shape a visitor picked did not close the paper**; only the second
   did. The signature now answers from the first press.
2. **A long name pushed the counter down** while a hand was on it. On a wide
   screen a long name is set smaller, on one line, and the row keeps its
   height; on a phone the tear gives way instead.
3. **The page jumped when the menu arrived.** The owner's own list lays the
   counter at once, the button's place is kept and the footer starts below the
   first screen.

Also fixed: the order label left a phone's screen when it held a count; two
links in the bar and the quantity buttons were a little small for a finger; the
empty tracking page was only blue (the shapes lie on it now); the first picture
was fetched twice.
