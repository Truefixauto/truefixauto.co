# TrueFix Auto design tokens

Layout 5 is the approved page. Sticky black nav, a full-screen garage photo on the home page, and a shorter photo band on inner pages. Sections alternate cream, white, and black. Cream stays a full band color, not a tint. Green is the button and icon accent. The page is never all black and green.

The earlier "one black band per page" rule does not apply.

## Color

| Token | Hex | Use |
| --- | --- | --- |
| Cream | `#f3ecdc` | Page base and half of the section bands. Sampled from the liked site (`--color-cream`). |
| Cream deep | `#e7dcc4` | A second cream step if a band needs separation. |
| White | `#ffffff` | Cards, form fields, stat tiles. |
| Black | `#111111` | Header, footer, alternating bands, logo panel. |
| Ink | `#1a2218` | Body text. Near-black, tinted toward green. |
| Mist | `#3d4a38` | Secondary text on cream. |
| Logo green | `#669a4e` | Buttons, stars, rules. Sampled from the logo (average green pixel about rgb 102, 153, 77). |
| Green deep | `#355c24` | Text links and button hover. |

## Contrast (WCAG AA)

| Pair | Ratio |
| --- | --- |
| Ink `#1a2218` on cream `#f3ecdc` | above 14:1 |
| Green deep `#355c24` on cream | 6.59:1 |
| Green deep on white | 7.76:1 |
| Black `#111111` on logo green `#669a4e` | 5.94:1 (solid green button, white label) |
| White on green deep | 7.76:1 (hover) |
| Logo green on black | about 5.7:1 |

Logo green is not used for small text on cream. Links and eyebrows use green deep.

`img/logo-transparent-v2.png` and `img/logo.png` stay 1210 by 664 RGBA. Image optimization skips both files. Do not resize them or convert them to a palette PNG.

## Type

- Headlines: Barlow Condensed 700 and 800, uppercase, `clamp()` sizes.
- Body: Barlow 400, 500, and 600.
- Served from this website.

## Layout

- Content width: 1200px.
- Text-heavy blocks: 900px.
- Section padding: `clamp(3.25rem, 7vw, 5.5rem)`.
- One breakpoint at 640px. A second step at 960px only adds columns.
- Cards: white, 1px `#d9cdb6` border, 8px radius.
- Prices: green deep, Barlow Condensed, bold.
- Buttons: solid green "Schedule Service" opens Tekmetric; outlined "Call now" stays a phone link. On black bands the outline switches to cream.
- Mobile: a green tap-to-call bar. It does not open booking.

## Style isolation

Each page root has one id (`#tfa-home`, `#tfa-diagnostics`, and the rest). Every rule is prefixed with that id through `:is(...)`. Classes start with `tfa-`. The root sets font, color, background, and box-sizing, and resets headings, paragraphs, and lists inside it.

The only unscoped rules are `html, body { margin: 0; background: #f3ecdc; }` so the browser's default margin does not frame the page.

## Rhythm note

The written method asked for at most one black band per page and green-tint alternating bands. That does not match this owner's taste. This site follows the liked site: black and cream take turns, cream stays, green stays an accent.
