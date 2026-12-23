# Product brief

SpaceHey Toolbox helps people make their SpaceHey profiles feel like their own. It serves new profile creators, people who already write layouts by hand, and anyone looking for decorative graphics from the independent web. The initial release is scoped to the two profile editors and the asset library.

## Visual Profile Editor

A user starts with a live, editable profile preview. Clicking a profile element selects it and opens the relevant settings. The same elements should be reachable through a labeled list or equivalent keyboard-accessible control so users can edit precisely and reach elements they have hidden.

The workflow is to select an element, adjust it visually, see the result immediately, and export copy-ready HTML and CSS. Controls should expose properties of individual elements so users can develop their own layouts. The export should identify where to paste the code in SpaceHey and how to keep existing profile content they want to retain.

The following controls describe the long-term scope of the visual editor.

| Area | Controls |
| --- | --- |
| Backgrounds | Colors, images, and gradients |
| Typography | Text and link colors, fonts, sizes, and related settings |
| Decoration | Borders, shadows, and decorative effects |
| Profile picture | Styling for the profile image |
| Cursor | Custom cursor image URLs |
| Music | Background music through supported external embeds |
| Motion | Animations and hover effects |
| Sections | Visibility and custom content |

The initial release should deliver a select, customize, preview, and export workflow. The exact subset of visual controls for the first release is open, along with the SpaceHey compatibility of individual effects and music providers.

## Advanced Profile Editor

The advanced editor gives layout authors dedicated space to write HTML and CSS and see their changes in context. Its initial feature set includes highlighting and autocomplete for HTML and CSS, a continuously updating preview, resizable editor and preview panels, desktop and mobile preview modes, and fullscreen preview.

Authors can undo and redo edits, format code, and inspect preview elements to identify and copy relevant CSS selectors. The workspace saves automatically in the browser, supports multiple named layouts, and can import and export layouts.

Both editors should open the same projects wherever practical. A user should be able to refine a visual design in code, return to the visual editor, and retain their hand-written work. The interface should explain when custom rules take precedence over a visual setting or when a change can only be made in code.

## Asset Library

The maintainer will choose the initial collection of blinkies, stamps, 88×31 web buttons, and other decorative graphics. Each item should display a preview, a name, meaningful tags, a category, a description, and source or attribution information.

Users should be able to search instantly, filter by category and tags, and save favorites locally. Provide a one-click HTML snippet and a copyable image URL when embedding is permitted. Offer downloads when the asset's terms permit them. Browsing should stay responsive as the catalog grows.

Direct insertion from the library into either profile editor is a later enhancement. Community submissions and user uploads are outside the initial release.

## Design direction

Design like a personal webmaster in 2003. Use lowercase site copy, small pixel lettering, compact groups of underlined links, simple borders, and a dark tiled background. Keep the tone casual and welcoming. Preserve case in user content, code, URLs, and required credits. Avoid decorative game indicators and oversized navigation. Follow the [no AI-generated assets policy](asset-curation.md).

Use SpaceHey, Neocities, and early-web personal pages as visual references. The Toolbox should feel personal and community-made, with its own recognizable identity, expressive palette, and room for user artwork. Keep the interface focused on making and browsing. Give the profile preview enough space to judge a layout, and adapt the workspace to narrow screens.

Use labeled controls, visible keyboard focus, and text feedback for actions such as saving and copying. Support keyboard access to element selection, inspection, search, filtering, and editor commands. Preserve essential functionality with reduced-motion preferences and give users a way to browse animated graphics without continuous motion.

## Initial release criteria

- A first-time user can select a profile element, make visible changes without writing code, and copy an export that works in the supported SpaceHey profile field.
- A layout author can import a layout, edit and format it, undo and redo changes, inspect elements, and use the preview at both viewport sizes and in fullscreen.
- A user can switch editors without losing edits, reopen saved layouts after a reload, and export a portable backup.
- A visitor can find a curated graphic by search or filters, preview it, save it as a favorite, and see the source, attribution, and actions available for that graphic.
- The three tools work on a static deployment within the Neocities free tier, and the main workflows are usable with a keyboard and on a narrow screen.
- The public source has an approved open-source license, reproducible development instructions, and a documented contribution and review process.
