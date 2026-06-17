# Documents on this Page

A vanilla JavaScript utility that automatically scans a webpage for document links and generates a clean, summarized list of available documents. It's designed to enhance user experience by aggregating files (PDFs, Word docs, Excel sheets, etc.) scattered throughout a page into a single, easy-to-read "Documents on this page" component.

## Features

- **Automated Scanning**: Scans a specific content area (`.ntgc-content-main`) for document links.
- **Smart Extraction**: Intelligently extracts the document title, file type, file size, and surrounding description sentence from the link and its context.
- **Auto-Styling**: Maps common file extensions (PDF, DOCX, XLSX, PPTX) to the appropriate FontAwesome icons.
- **In-Page Navigation**: Includes a "View on page" feature that scrolls to the original location of the link and highlights it for the user.
- **Configurable Boundary**: Stops scanning when it reaches a designated cut-off section (e.g., `#related-documents`).
- **CSS Variable Driven**: Easily themeable using standard CSS variables for colors.

## File Structure

- `index.html` - A test harness that mocks up content paragraphs with document links and sets up the container for the summary.
- `src/js/document-scanner.js` - The core script containing `initDocumentScanner()` and all the parsing/rendering logic.
- `src/css/styles.css` - Basic stylesheet defining the CSS variables (tokens) and layout adjustments needed by the component.

## Usage

1. Include the `document-scanner.js` script on your page.
2. Define your design tokens in CSS (e.g., `--clr-bg-shade`, `--clr-link-default`, etc.).
3. Add a container element with the class `.document-summary` or ID `#document-summary` where you want the list to appear.
4. The script will automatically run on `DOMContentLoaded` and populate the container.

## CSS Tokens

The component relies on the following CSS custom properties for theming:

```css
:root {
    --clr-bg-shade: #F5F5F7;
    --clr-link-default: #1F1F5F;
    --clr-text-default: #1F1E27;
    --clr-text-muted: #666774;
    --clr-focus-focus: #88BC88;
    --clr-border-strong-02: #102040;
}
```

## How It Works

1. The script initializes and queries `.ntgc-content-main` for all `<a>` tags.
2. It filters out non-document links based on URL extensions and link text.
3. For each valid document link, it extracts the relevant metadata (Title, Type, Size).
4. It builds HTML strings for each document card.
5. It injects the HTML markup into the `.document-summary` container and sets up event listeners for the "View on page" highlighting functionality.