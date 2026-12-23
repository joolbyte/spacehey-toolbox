# SpaceHey Toolbox

The homepage links to three work-in-progress tools. Each currently has an under-construction view. See the [product brief](docs/product.md) for the planned features.

## Run locally

Use Node.js 24.14.1 (or run `nvm use`), then run `npm ci` and `npm run dev`. Open the local URL printed by Vite.

## Build and check

Run `npm run build` and then `npm run preview`. Check the homepage at narrow and desktop widths, tab through the links, open each tool, refresh and return to the menu. Check “pause stars” and the reduced-motion setting. The homepage has no separate automated test command.

Serve the contents of `dist/` at the site root. Hash links work without server rewrites.

## Graphics

Place site graphics in `public/assets/`. Do not use AI-generated assets. See the [asset policy](docs/asset-curation.md).

The title is live text. The site uses [Departure Mono](https://github.com/rektdeckard/departure-mono/tree/main/public/assets) by Helena Zhang, bundled unmodified with its [SIL Open Font License](public/assets/DepartureMono-LICENSE.txt).

The maintainer supplied `starry_background.gif` for the homepage. `stars-still.png` is its first frame. The original creator and redistribution terms of the star tile are unconfirmed. Verify those before publishing. Neither file is part of the asset library.
