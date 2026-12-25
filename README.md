# SpaceHey Toolbox

Open the visual profile editor at `/#visual` to customize a page background or inspect a profile. The advanced editor and asset library still have under-construction views. See the [product brief](docs/product.md) for the planned features.

## Run locally

Use Node.js 24.14.1 (or run `nvm use`), then run `npm ci` and `npm run dev`. Open the local URL printed by Vite.

## Build and check

Run `npm run check` for TypeScript and `npm test` for project, history and stylesheet tests. Run `npm run build` and then `npm run preview`. Check the homepage at narrow and desktop widths, tab through the links, open each tool, refresh and return to the menu. Check “pause stars” and the reduced-motion setting. The homepage has no separate automated test command.

Serve the contents of `dist/` at the site root. Hash links work without server rewrites.

## Graphics

Place site graphics in `public/assets/`. Do not use AI-generated assets. See the [asset policy](docs/asset-curation.md).

The title is live text. The site uses [Departure Mono](https://github.com/rektdeckard/departure-mono/tree/main/public/assets) by Helena Zhang, bundled unmodified with its [SIL Open Font License](public/assets/DepartureMono-LICENSE.txt).

The maintainer supplied `starry_background.gif` for the homepage. `stars-still.png` is its first frame. The original creator and redistribution terms of the star tile are unconfirmed. Verify those before publishing. Neither file is part of the asset library.

### Profile preview

The preview uses fictional names, a text heading and local placeholder pictures. The public profile archive and personal layout are private references only. See [SpaceHey compatibility](docs/spacehey-compatibility.md) for field boundaries and selectors.

- Contact icons in `public/assets/profile/` are unmodified [Silk icons](http://www.famfamfam.com/lab/icons/silk/) by Mark James, [CC BY 2.5](https://creativecommons.org/licenses/by/2.5/), sourced from [famfamfam-silk 1.0.0](https://www.npmjs.com/package/famfamfam-silk/v/1.0.0).
- `avatar.svg` is Sarang’s [Default pfp.svg](https://commons.wikimedia.org/wiki/File:Default_pfp.svg), unmodified, public domain (PD-shape).

To check the preview, open it from the menu with Enter, refresh, then return to the menu with the back link. Check the frame at 980px and 390px wide and around 480px. The columns stack below 480px with a 16px browser default. Check the frame itself, since the Toolbox border and padding take up 8px. The sample search and links should remain inactive.

### Import a layout for preview

At `/#visual`, choose **import layout** and paste the contents of one or more SpaceHey fields. Keep CSS inside `<style>` tags. About Me can contain both a stylesheet and biography HTML. Expand the optional fields for Who I'd like to meet and each interest. A successful import replaces the previous preview. Switching to the default profile and back keeps the import until refresh.

The dialog retains all eight fields, the external files setting and the selected picture until refresh, including when closed without applying changes. Import again to apply them. A local PNG, JPEG, GIF, WebP or AVIF picture can be previewed on its own. It stays on the device and fills the 160px square with a centered crop. Removing it returns to a white square.

The source stays in memory. DOMPurify filters the preview HTML. Inline stylesheets render in the sandboxed frame. Scripts, links, embeds and external stylesheets are disabled. HTTPS images and font files, including CSS backgrounds, load by default. Uncheck the external files option before importing to block those requests. It does not enable CSS imports. These preview restrictions do not predict SpaceHey’s own filtering.

For a regression check, import `<style>.mood b { color: purple }</style><b>hello</b>` in About Me and a different phrase in Music. Check the mood label, biography and music row, then switch to the default and back. Check that reopening preserves the fields and that an invalid picture leaves the current preview intact. Refresh should restore the blank profile.

### Inspect the profile

Hover to identify a region by its label and dashed outline. Click or tap to select it. The solid outline stays while you explore other regions. Click the same target again or press Escape in the preview to clear it. With keyboard focus on the preview, use the arrow keys to move through visible targets and Enter or Space to select. Loading another preview clears the selection.

The target registry in `preview/targets.js` captures the sample structure before inserting imported HTML, then includes links and images inside the fields. Labels and outlines render in the Toolbox outside the frame. Check that selecting a contact link, a friend's picture, a comment heading and an imported image identifies the specific item without activating it. Verify alignment after scrolling and resizing.

### Edit the page background

The grouped element menu follows the preview selection and includes hidden regions. Choose **page background** to edit. Other regions are available for inspection. On narrow screens use **hide settings** for more preview space and **background only** to temporarily hide the profile where it covers the wallpaper.

- Change the color with the swatch or enter a 3, 6 or 8 digit hex value. The color sits underneath the image or gradient. Choose **solid color** to remove that layer.
- Choose **image url** and enter an HTTPS URL, or pick a linear or radial two-color gradient. Expand **placement** to set position, repeat, size and scrolling. Remote images load from their hosts unless disabled for the import.
- Reset one edited CSS property or the entire page background. Undo with Ctrl/Cmd+Z and redo with Ctrl/Cmd+Shift+Z or Ctrl+Y. A continuous adjustment counts as one edit. Shortcuts in the import dialog still edit the pasted text.
- The default and imported previews have independent histories in memory. A successful new import replaces the previous imported layout and its edits. Refresh clears both. Saving, exporting and editing other elements are outside this milestone.

For a browser check, import `<style>body { background: #123456 linear-gradient(to right, red, blue) center / cover fixed } .contact { display: none }</style><b>hello</b>`. Select the hidden contact box from the menu, switch back, choose solid color and change the color. Compare, return, undo, redo and reset. Check the original gradient, biography and pasted source. Try `html:root body { background-color: red !important }` to verify override feedback. Repeat at phone width with the panel expanded and collapsed.
