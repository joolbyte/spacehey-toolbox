# Technical architecture

The production app runs in the browser. Vite produces a static bundle for Neocities free hosting, with support for deployment to other static hosts. Node.js is used for local development, checks, and builds. The architecture excludes server-side rendering, operated backends or APIs, remote databases, and authentication.

## Stack

| Technology | Role |
| --- | --- |
| React and TypeScript | Tool interfaces, shared domain types, and client-side logic |
| Vite | Local development and static production build |
| CSS | Custom visual identity, responsive layout, and accessible interaction states |
| CodeMirror 6 | Preferred code editor for HTML and CSS highlighting, completions, and editing history |
| JSON | Versioned layout backups and curated asset metadata |
| IndexedDB and/or localStorage | Local layouts, user preferences, and asset favorites |

CodeMirror separates language support and autocompletion into extensions. The exact formatting integration can be chosen during implementation and loaded with the advanced editor. [CodeMirror autocompletion](https://codemirror.net/examples/autocompletion/)

## Shared projects and exports

Use one versioned layout model for both editors. The recommended model stores a stable layout ID and title, visual settings, hand-authored HTML and CSS, and schema version. Keep the editor viewport and similar workspace preferences independent of the layout content.

The visual editor uses the version 1 model in `editor/project.ts`. It stores original field strings and visual settings separately. The editor keeps a bounded history of visual changes outside project content. Sanitized fragments, local picture URLs and remote access settings belong to the preview session. Persistent IDs, titles, backups and migration validation remain future work.

The shared compiler produces CSS for an extra style block **at the end of About Me**. The preview adds it after that field’s imported content. Future export should append the same block to the unmodified source and retain the other seven destinations. Use the same field order and [cascade rules](spacehey-compatibility.md#visual-background-cascade) in both editors. An explicit visual edit should work on existing layouts, including common `body` shorthands. Placing low-specificity visual rules before the import would let those shorthands silently undo the edit.

Treat imported profile snippets as hand-authored content. A versioned Toolbox project backup should round-trip both visual settings and custom code. Provide separate user-facing actions for downloading a project backup and copying a SpaceHey profile snippet. Validate imports, keep the currently saved project recoverable when an import fails, and define migrations when the format changes.

SpaceHey confirms support for custom HTML and CSS. Before release, validate exports against the live profile editor and a test profile. Record the tested profile fields, selectors, mobile behavior, and rules or embeds SpaceHey filters. [SpaceHey FAQ](https://spacehey.com/about.php)

## Shared preview and inspector

Consult the [SpaceHey compatibility reference](spacehey-compatibility.md) for field boundaries, observed selectors, and the proposed shared preview and export workflow.

Use one preview engine with representative sample content and profile structure. Keep selectors in a shared reference used by the preview, inspector, and visual controls. Test it against the SpaceHey markup that the project supports, since platform markup can change independently of the Toolbox.

Render imported and authored content inside an isolated preview frame. Disable script execution by user content and keep the Toolbox interface and storage outside the frame's reach. Constrain preview navigation, external content, and any frame communication to the actions needed for rendering, selection, and inspection. Review treatment of remote images, fonts, and embeds before release. Document supported music providers and playback behavior after testing on SpaceHey and in the preview.

Keep preview rendering off the typing path where possible. A desktop or mobile mode should change the preview viewport so responsive rules actually apply. Resizing, fullscreen, and inspection should share the same preview renderer. Provide keyboard access and restore focus appropriately after fullscreen.

## Persistence and catalog

IndexedDB is the recommended starting point for multiple named projects. localStorage is suitable for small preferences and favorite asset IDs. Store data within the Toolbox site's browser origin, and explain that access depends on the current browser and site address. Portable project exports let users keep copies outside the browser.

The catalog is static JSON with stable asset IDs. Normalize searchable text from names, tags, categories, and descriptions, and keep search and filtering in the browser. Load previews lazily, give images intrinsic dimensions, and render results in bounded batches as the collection grows. Keep catalog policy in the metadata so embedding and download actions reflect each item's permissions. See the [asset curation guide](asset-curation.md).

## Static deployment and verification

The production build consists of HTML, CSS, JavaScript, JSON, and allowed assets. Use paths that work on the target host and navigation that works on reload without server rewrite rules. Verify that every emitted file type is accepted by Neocities free hosting. [Vite static deployment guide](https://vite.dev/guide/static-deploy.html), [Neocities allowed file types](https://neocities.org/site_files/allowed_types)

When a release is ready, serve the build from a plain static server for preflight testing, then verify it on Neocities. Check direct entry and refresh, asset loading, local persistence, clipboard operations over HTTPS, profile export, and the three tools at desktop and mobile sizes. Build and host details, browser support, and any tested SpaceHey compatibility limitations belong in the release documentation.
