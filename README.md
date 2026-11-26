# Stooopid Gliders site

The one-page website for Stooopid Gliders, the MTL ice skate crew. A plain static site: HTML, CSS, JavaScript and images, with no build step and no dependencies. Mockup, not published yet.

## What's on the page

- **Hero:** a photo of the Esplanade Tranquille rink, with falling snow, the crew name sliding in letter by letter, and an info card. The happy duck skates back and forth across the rink on wide screens and sits still on phones. A "More Stooopidities" button at the top right links to Stooopid Social.
- **I'm curious. Tell me more!:** a frozen pond where your pointer turns into a tiny duck that scrapes the ice. Five ice floes answer the questions: where, when (with an "Ice clearing times" drop-down), how do I find you, what if I can't skate, and how much is it.
- **Follow us:** Instagram and the Stooopid Social Hub.

The page is English only.

## Files

| Path | What it holds |
| --- | --- |
| `index.html` | The page. |
| `css/site.css` | All styles. Space Mono for headings and JetBrains Mono for text, both from Google Fonts. |
| `js/hero.js` | The crew name's slide-in and the snowfall. |
| `js/page.js` | The ice floe shapes, the glints on the ice, and sections fading in as you scroll. |
| `js/ice.js` | The tiny duck pointer and its scrape marks on the ice. |
| `img/hero-desktop.webp` | The hero photo, cropped by CSS on every screen size. |
| `img/mascot.webp` | The happy duck on the hero. |
| `img/duck.webp` | The duck used as the pointer on the ice. |
| `img/og.jpg` | The link-preview image. |
| `img/favicon.svg`, `img/apple-touch-icon.png` | The browser tab icon and the home-screen icon. |

Keep the scripts in the order `index.html` lists them.

## Run it

Open `index.html` in a browser, or serve the folder:

```bash
python3 -m http.server 8769
```

**Cache-busters:** after changing the CSS, JS or an image, bump its `?v=` number in `index.html` so browsers fetch the new file.
