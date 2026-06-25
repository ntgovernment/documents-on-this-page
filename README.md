# Documents on this Page

A lightweight vanilla JavaScript utility that scans page content for document links and renders a single "Documents on this page" summary list.

## What It Does

- Scans links inside `.ntgc-content-main`.
- Detects document links by URL pattern and/or link text.
- Supports common document types: PDF, DOC, DOCX, XLS, XLSX, PPT, and PPTX.
- Extracts title, file type, and file size.
- Optionally includes a sentence-level description from the surrounding paragraph.
- Renders a summary card list in `.document-summary` (or `#document-summary`).
- Adds a "View on page" action that scrolls to and highlights the source link.
- Stops processing links that appear at or after `#related-documents`.

## Project Structure

- `index.html`: Demo/test harness with sample content and summary container.
- `src/js/document-scanner.js`: Core scan, parse, render, and "view on page" logic.
- `src/css/styles.css`: Theme tokens and small component-level hover styles.

## Quick Start

1. Include Font Awesome 6 (used for file-type icons).
2. Add a summary container:

```html
<div
  class="document-summary"
  data-description-options="show-descriptions"
></div>
```

### Run with npm dev server (live reload)

1. Install dependencies:

```bash
npm install
```

2. Start the development server:

```bash
npm run dev
```

By default, Vite opens `index.html` and reloads when files change.

3. Ensure your main content wrapper uses:

```html
<div class="ntgc-content-main">...</div>
```

4. Include the scanner script:

```html
<script src="src/js/document-scanner.js"></script>
```

The script auto-runs after `DOMContentLoaded` (or immediately if the DOM is already ready).

## Container Options

Use `data-description-options` on the summary container.

- Include `show-descriptions` to show extracted descriptions.
- Omit it to hide descriptions.
- Token parsing is case-insensitive and accepts spaces or commas.

Examples:

```html
<div
  class="document-summary"
  data-description-options="show-descriptions"
></div>
<div
  class="document-summary"
  data-description-options="compact,show-descriptions"
></div>
<div class="document-summary"></div>
```

## Detection and Extraction Rules

- Link detection checks both:
  - URL extension patterns such as `.pdf`, `.docx`, `.xlsx`, `.pptx`.
  - Link text containing document keywords.
- Title cleanup removes common trailing patterns like:
  - `PDF (123 KB)`
  - `DOCX | 1.2 MB`
- File size/type are extracted from:
  - `.ntgc-card__file-type` text in the format `363.1 kb | PDF` (preferred), or
  - fallback parsing from link text.
- Description extraction uses the sentence in the parent paragraph that matches the document title.

## Source Anchor ID Rules

The scanner assigns an anchor ID to each detected source document link so `View on page` can target the original link.

- If the source link already has an `id`, that existing `id` is preserved.
- If no `id` exists and the URL matches the NTG assets pattern `/__data/assets/{type}/{sequence}/{assetId}/{filename}`,
  the scanner uses `document-summary-source-{assetId}`.
- If no `id` exists and no asset ID can be extracted, the scanner falls back to `document-summary-source-{n}`.

Example:

`https://internal.nt.gov.au/__data/assets/pdf_file/0003/459804/dcdd-customer-charter.pdf`

becomes:

`document-summary-source-459804`

## Cut-Off Boundary

If `#related-documents` exists, links that appear at or after that section are ignored.

## Highlight and Navigation Behavior

- Clicking "View on page" smooth-scrolls to the original link (with a top offset).
- The source link is temporarily highlighted.
- Previous highlights are cleared before applying a new one.
- Original link HTML/text-decoration are restored on blur to avoid permanent DOM changes.

## Analytics Tracking

The scanner tracks click interactions for both summary link types:

- `.document__title` emits `document_title_click`.
- `.document__view-on-page` emits `view_on_page_click`.

Tracking is sent using this order:

1. `window.gtag("event", ...)` when available.
2. Fallback to `window.dataLayer.push(...)` when `gtag` is not available.

`document_title_click` payload:

- `title_text`
- `link_url`
- `page_location`

`view_on_page_click` payload:

- `target_id`
- `target_found`
- `link_text`
- `link_url`
- `page_location`

Notes:

- View-on-page tracking fires after the `data-target-id` is resolved.
- `target_found` indicates whether the referenced source anchor exists on the page.
- `target_id` reflects the source anchor ID rule above (existing link `id`, asset-based ID, or sequential fallback).
- These events are custom interaction events and are separate from GA4 enhanced-measurement `file_download` events.

## Styling and Tokens

The component uses CSS custom properties and includes fallback values in inline styles.

Default tokens in `src/css/styles.css`:

```css
:root {
  --clr-bg-shade: #f5f5f7;
  --clr-link-default: #1f1f5f;
  --clr-text-default: #1f1e27;
  --clr-text-muted: #666774;
  --clr-focus-focus: #88bc88;
  --clr-border-strong-02: #102040;
}
```

## Graceful Failure and Debugging

- If `.ntgc-content-main` is missing, the script logs a warning and exits safely.
- If no documents are found, it logs a warning and exits safely.
- If no summary container is found, it logs diagnostics and tries a last-resort injection near a documents heading.

## Notes for Contributors

- Keep this project vanilla (no framework/build step).
- When adding a new document type, update both:
  - extension detection regex, and
  - the `iconMap` in `initDocumentScanner()`.
- Be careful with title/size cleanup regex so valid titles are not stripped.
