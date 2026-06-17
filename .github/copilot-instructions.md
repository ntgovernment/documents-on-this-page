# Copilot Instructions for Documents on this Page

These instructions guide AI coding agents and developers working on the `documents-on-this-page` project.

## Project Context
This project is a standalone vanilla JavaScript utility designed to scan a webpage's main content area for document links (like PDFs, DOCX, XLSX, etc.) and generate a clean summary list of these documents.

## Technology Stack
- **Core**: HTML, vanilla JavaScript
- **Styling**: Vanilla CSS, relying heavily on CSS Variables (Custom Properties) for tokens.
- **Icons**: FontAwesome 6 (e.g., `fal fa-file-pdf`)

## Code Style & Architecture
- **Vanilla JS**: Do not introduce frameworks (React, Vue, etc.) or heavy libraries (like jQuery) unless explicitly requested. Keep the code lightweight.
- **No Build Step**: The project currently runs directly in the browser. Do not add Webpack, Vite, or Babel unless asked.
- **DOM Manipulation**: Use modern standard DOM APIs (`document.querySelector`, `element.closest`, `classList.add`).
- **CSS Variables**: When adding new styles, prefer using CSS custom properties for colors and fonts to keep the component easily themeable. Refer to `src/css/styles.css` for the current tokens.

## File Structure Conventions
- `index.html`: The testing harness. Use this to mock up scenarios (e.g., multiple documents, edge cases like files with no size, related documents section).
- `src/js/document-scanner.js`: The main logic. Keep the parsing logic separated visually via comments. 
- `src/css/styles.css`: Base styles and design tokens.

## Common Tasks & Workflows
- **Adding new document types**: Update the `iconMap` inside `initDocumentScanner()` and ensure the regex in `extMatch` and `hasDocTypeInText` catches the new extension.
- **Adjusting extraction logic**: Link titles and descriptions are parsed by examining link text and surrounding paragraph boundaries. Be careful with regex replacements (e.g., stripping file sizes) to avoid removing valid title content.
- **Highlighting Links**: The `highlightLink` function injects a `<span>` to style the original link. It stores the original HTML in data attributes (`dataset.originalHtml`) to revert it later. Ensure any updates to highlighting logic maintain this cleanup behavior to avoid DOM bloat.

## Important Constraints
- **Cut-off Section**: The script must stop processing links once it reaches `#related-documents` (if it exists).
- **Graceful Failure**: If `.ntgc-content-main` or `.document-summary` are missing, the script should log warnings, but not crash the page.
