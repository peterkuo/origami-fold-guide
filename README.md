# Origami Guide

Ad-free, offline-ready step-by-step classic origami diagrams paired with interactive 2D crease patterns (mountain and valley folds). Opens straight into the traditional Paper Crane with zero sign-up, zero ads, and zero external CDN requests.

Live site: [https://peterkuo.github.io/origami-fold-guide/](https://peterkuo.github.io/origami-fold-guide/)

## Features

- **24 Curated Classic Models (4 Categories × 6)**:
  - **Animals**: Paper Crane, Jumping Frog, Butterfly, Little Fox, Penguin, Whale.
  - **Flowers & Decor**: Paper Heart, Tulip, Traditional Lily, Four-Point Star, Paper Crown, Bow Tie.
  - **Everyday & Practical**: Samurai Helmet, Masu Box, Paper Cup, Mini Envelope, Corner Bookmark, Chopstick Rest.
  - **Transport & Play**: Paper Boat, Paper Airplane, Fortune Teller, Sailboat, Waterbomb Balloon, Pinwheel.
- **Model Catalog & Filtering**: Open **All models** to browse all 24 models in a card grid with category tabs, difficulty filters (★–★★★), step counts, sheet ratios, and completion checkmarks.
- **2D Step Diagrams**: Crisp geometric SVG paper facets with Yoshizawa–Randlett arrows (valley folds, mountain folds, fold-and-unfold guides, flip & reverse-fold badges) and 5 calm washi paper color palettes.
- **Interactive 2D Crease Pattern (CP)**:
  - Live sync with the current step (`Up to step` / `This step` / `Full pattern`).
  - Tap or click any crease line to inspect its fold type and jump straight to the matching step.
  - Filter layers (`Valley` / `Mountain` / `Crease`), zoom/reset, and flip front/back (automatically swaps mountain and valley lines).
  - Export any crease pattern as a clean printable **SVG** file.
- **Local Progress & Backup**: Remembers your current step per model, completed checkmarks, and palette locally in your browser. Export or import JSON backups anytime from **Help (?)**.
- **Auto-Play & Keyboard Shortcuts**: `←` / `→` step, `Space` play/pause, `M` / `V` toggle mountain or valley layer, `R` return to step 1, `Ctrl+S` / `⌘S` save offline HTML.
- **Share Deep Links**: Copy or share a link directly to a model and step (`?model=crane&step=4&lang=en`).

## Page views

On the official site, [GoatCounter](https://www.goatcounter.com/help/privacy) counts online page visits under the fixed path `/origami-fold-guide/`. The request uses a fixed title and a random cache buster. It excludes URL parameters (including `?model=`, `?step=`, `?lang=`), fragments, user input, and actions. Local previews, offline launches, and downloaded files skip counting.

## Updates and offline use

Browser tabs check for a new release each time you open or reload the page. An installed app keeps a separate copy. Use **? → Check for updates and install** in the installed app to upgrade it.

To keep a fixed version offline, press Ctrl+S, ⌘S, or **? → Download offline HTML**. Open the saved file in any modern browser with JavaScript enabled. The standalone HTML never updates itself automatically.

For iPhone and iPad, use Safari’s Share menu → **Add to Home Screen**. For Android phones and tablets, open Chrome’s menu → **Install** or **Add to Home screen**. Launch once online to cache the app.

## Languages

`v002 · Beta` includes full bilingual English (`en`) and Traditional Chinese (`zh-TW`) step-by-step instructions across all 24 models, plus localized UI chrome, model names, and directory names across all 18 languages (`Automatic` follows your browser’s primary language or falls back to English).

## Version history

Open **Help (?)** and expand **Version history** while online to inspect or download earlier archived releases.

## Development

Use Node.js 22.15+ or 24+ and Git. Run from the project root:

```sh
node tools/icons.mjs
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node tools/preview.mjs
```

Open [the local preview](http://127.0.0.1:4173/). All 18 localized directory names are maintained in `tools/directory-names.json`.

## Limitations & Privacy

- All folding diagrams and crease patterns are clean 2D vector abstractions (not a 3D physics simulator).
- Progress and settings remain strictly on your device; nothing is uploaded.
- Current `v002 · Beta` step instructions are complete in English and Traditional Chinese; remaining 16 locales fall back to English step instructions until the post-Beta release.

## Author and license

I write under the pen name TaiOne, which sounds like Taiwan. If these little tools make your day a bit easier, I hope they’ll bring Taiwan a little closer to your heart.

[MIT License](LICENSE) · [Handoff](docs/HANDOFF.md)
