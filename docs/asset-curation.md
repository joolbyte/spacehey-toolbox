# Asset curation

## No AI-generated assets

This rule covers the site, the asset library, and contributions. Do not include AI-generated logos, icons, backgrounds, fonts, animations, or other media. It applies equally to graphics an AI draws in SVG, CSS, canvas, or other code. Use ordinary text and interface styling where artwork is unnecessary.

Use human-made assets with a traceable source. Record provenance and permissions for site assets in the README and for library items in their catalog records. If authorship is unclear, check with the maintainer before inclusion. Converting a file or extracting a still frame for reduced motion preserves the original attribution and restrictions.

## Library selection

The initial collection is manually curated by the project maintainer. It covers blinkies, stamps, 88×31 web buttons, and other graphics suitable for profile decoration. Every published image needs a traceable source and a documented basis for the uses the Toolbox offers. Check the source's terms or the rights holder's permission before relying on a publicly accessible image URL.

## Catalog records

The fields below describe the information to capture. Exact JSON field names and validation rules can be settled alongside the catalog implementation.

| Metadata | Purpose |
| --- | --- |
| Stable ID | Keeps favorites linked to the same asset if its title or tags change |
| Name and category | Identifies the asset and supports browsing |
| Tags and description | Describe the subject, style, colors, and visible text for discovery |
| Alternative text | Provides a useful text equivalent of the graphic |
| Intrinsic dimensions and animation status | Support accurate previews and motion preferences |
| Creator and original source URL | Establish provenance and provide a link back |
| License or permission reference | Documents the permission basis, review date, and any relevant restrictions |
| Attribution text and link | Provide the credit required by the creator or license |
| Preview and embed locations | Identify the approved URLs for each permitted use |
| Allowed actions | Determine whether previewing, embedding, and downloading are supported |

## Permission decisions

| Action | Publish when |
| --- | --- |
| Show an externally hosted preview | The source permits display and hotlinking for that use. |
| Host an image in the Toolbox | The project has permission to redistribute and publicly host the file. |
| Copy an image URL or HTML snippet | Profile embedding is permitted and the approved URL is suitable for that use. |
| Download from the Toolbox | The asset's terms permit the project to offer a downloadable copy. |

Keep required attribution next to the preview and in generated snippets where the terms require it. A source page can be linked when its image permissions remain unclear. Omit the image and any associated embed or download action until the relevant permission is established. Avoid automatic scraping and bulk redistribution. Keep a public record of the permission basis where appropriate, and keep private correspondence or personal information out of the repository.

The code license and graphics permissions apply independently. Use per-asset attribution and terms for graphics included in the project.

## Maintainer workflow

1. Identify the creator and canonical source. Record what the rights holder permits and any conditions.
2. Assign a stable ID, category, useful search tags, and accessible alternative text.
3. Verify links, dimensions, motion, and the actions the interface will offer. Include any required credit.
4. Review and publish the metadata and any authorized hosted file together.
5. When a source breaks, permission changes, or an attribution issue is reported, update the record and remove the affected file or action as appropriate.
