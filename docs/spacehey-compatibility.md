# SpaceHey profile compatibility

Use this reference when building the visual editor and the advanced code editor. Both need to answer two independent questions for each element. Which SpaceHey field owns its content? Which CSS selectors can affect its appearance?

## Evidence and limits

- **Observed in the saved page.** The maintainer supplied a mostly blank public profile (`Test Profile.mhtml`) with the rendered HTML and default stylesheets. It has two friends, no blog entries and no comment rows. It shows the visitor-facing structure for one profile. Empty sections cannot establish the markup for populated states.
- **Reported by the maintainer.** The field boundaries below come from editing a real profile. The public page alone cannot tell us which inputs SpaceHey offers.
- **Observed in submitted code.** The maintainer's About Me text clipping contains a layout credit, a stylesheet, biography HTML and decorative images. Its selectors and effects are useful test cases. Their presence in the input does not establish what SpaceHey retains after saving.
- **Live verification pending.** The [SpaceHey FAQ](https://spacehey.com/about.php) confirms custom HTML and CSS support. We have no verified, exhaustive list of allowed tags, attributes, CSS rules, URLs or embeds.

Keep the originals outside Git and the deployed site. Use fictional content for shared tests. Do not bundle downloaded profile data, third-party stylesheets or artwork from either reference. Follow the [asset guide](asset-curation.md) for artwork and attribution.

## Field boundaries

| SpaceHey destination | Content and editing behavior reported by the maintainer |
| --- | --- |
| About Me | Main destination for page-wide CSS in a `<style>` block. The same field can contain biography HTML and images. |
| Who I'd like to meet | Independent HTML and CSS input, typically used for text. |
| General, Music, Movies, Television, Books, Heroes | Six independent interest inputs, each accepting its own HTML and CSS. The order here matches the saved table. |
| Status, Mood and “You” near the picture | About Me cannot set these account values. Keep them as sample data in the preview. |

For example, the supplied CSS targets `.profile .mood b` for color and typography. That selector addresses the label's appearance. It cannot update the account's mood. Verify the visual effect separately. Likewise, styling an interest cell from About Me should leave its text untouched.

## Selector map from the saved page

These are lookup hints for the shared preview and inspector. A matching selector alone does not guarantee a supported visual control.

| Target | Observed structure or selector |
| --- | --- |
| Page and navigation | `body`, `.container`, `nav .top`, `nav .links`, `main`, `footer` |
| Profile columns | `.row.profile` contains `.col.w-40.left` and `.col.right` |
| Name, picture and details | `.profile .left h1`, `.general-about .profile-pic img`, `.general-about .details` |
| Mood and links | `.profile .mood` |
| Contact and profile URL | `.profile .contact`, `.profile .url-info` |
| Interests | `.profile .table-section .details-table`, with a label in the first cell of each row and content in the second |
| Blog preview | `.profile .blog-preview` |
| Blurbs | `.profile .blurbs .inner .section` occurs twice, first About Me, then Who I'd like to meet |
| Friend space | `.profile .friends:not(#comments)` contains `.friends-grid .person` |
| Comments | `.profile .friends#comments` contains `.comments-table` |

Two selection traps matter for both editors. A rule targeting `.friends` also affects comments. A rule targeting `.blurbs .section` affects both blurbs. Offer a specific target when users select just one section and make the scope of broader rules clear.

The saved CSS uses a table layout with a 40% left column from `30em` up. Separate rules apply at widths up to `30em` and `17em`. At exactly `30em` both sets of 30em rules match. Check the actual preview viewport on both sides of each breakpoint and at the boundary.

## Proposed shared workflow

Build on the [shared project and preview design](architecture.md). These are implementation recommendations pending round-trip testing.

1. Give each of the eight editable fields a stable key. Store its hand-written source independently, including embedded styles and credits. Keep visual settings separate. A single global HTML string would lose paste destinations.
2. Maintain one target registry for click selection, keyboard selection and code inspection. Record the display label, selector and optional content field. A style target such as the contact box needs no editable content field.
3. Append visual rules to About Me in a separate style block after its hand-written source. Insert each other field's source at its own location. Preserve source order and test the cascade across fields. Specificity, importance and document order can all affect the result.
4. Render those same field outputs in one isolated preview with representative page chrome and sample content. Keep selection outlines and editor controls out of exports. Change the frame width for mobile mode. Disable user scripts, prevent navigation and control remote resource loading.
5. Offer a stylesheet-only copy action for users keeping their current bio. For content edits, label each changed output with its SpaceHey destination and explain what to append or replace. Never export sample values. Distinguish an intentional clearing of a field from an untouched field.
6. Preserve the field sources and visual settings in versioned backups and when switching editors. Test that a visual change leaves hand-written code in every field intact.

## Visual background cascade

The preview inserts field styles in profile document order (interests, About Me, then Who I’d like to meet). Each field keeps its original source separately. The background controls read computed body styles before applying visual overrides and recheck them on frame resize. Simple HTTPS images and two-stop gradients map to the controls. Complex image stacks remain custom CSS until explicitly replaced.

`compileVisual` emits only edited `background-*` longhands on `html body`, marked `!important`, at the end of About Me. This overrides ordinary styles and simple important `body` rules. Higher-priority important rules, including equally specific later rules in another field, can still win. The panel compares the generated and computed values after editing and reports mismatches. Reset removes the override, allowing the current imported styles to apply again. A full reset removes the whole generated block.

Some layouts duplicate the body wallpaper on a fixed, full-screen `body::before` or `body::after`. The preview identifies these by matching computed images and nonpositive insets. While background edits exist, the compiler suppresses just the duplicate image. Reset restores it. Other fixed pseudo-element images can obscure changes and trigger a warning. This check cannot identify every overlay or animation. Preview-only selection and background isolation are excluded from compiled CSS.

## Verification plan

- Compare the default preview with the reference at desktop and narrow widths. Check populated states separately, especially comments, status and account-specific sections missing from the capture.
- Use the supplied About Me layout locally to check page backgrounds, navigation, grouped headings, typography, pseudo-elements, keyframes and mixed text and images. Compare with a matching live profile before claiming parity.
- On an authorized test profile, save one small example at a time. Compare submitted source, reopened field contents, public markup and computed appearance. Check each field independently, including whether CSS in one field affects another.
- Check that copying a style update preserves existing biography content and credits. Repeat after switching editors and restoring a backup.

Record live results below with the date, browser and viewport, destination field, minimal example, saved result and visible effect. Distinguish filtering from a selector mismatch or a rule overridden by the cascade. Keep personal data out of examples.

### Live results

No save-and-reopen tests recorded yet.
