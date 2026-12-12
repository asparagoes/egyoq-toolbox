# Folio

A lightweight, static article converter for egyoq-toolbox. No build step or backend. Serve the repository with any static web server or GitHub Pages and navigate to `/tool/folio/`.

## Usage
- Import one or more publicly accessible article URLs, paste complete rich-text article content, or upload saved HTML, Markdown or TXT files.
- Select an export format, document theme, serif/sans-serif, page mode and paper size.
- Use the settings sections to configure image sizing, hyperlinks, filenames and preferences.
- Export individual documents, a ZIP archive or a merged collection. Print uses the currently previewed document.

## Implementation
- `index.html`: accessible interface
- `styles.css`: responsive interface and document styling
- `core.js`: sanitized extraction, document model, references and image processing
- `export.js`: text-based PDF, EPUB, DOCX, Markdown, PNG and HTML
- `app.js`: UI, queue, preferences and archive orchestration

Dependencies load on demand from version-pinned jsDelivr URLs. Article data is processed in the browser; direct URL and remote-image retrieval requires internet access. Optional public URL retrieval uses cors.dev and AllOrigins only if direct retrieval fails. The canonical public URL is sent to the relay without credentials or tracking parameters; private/query-bearing URLs are not relayed. Uncheck the public URL fallback to disable this behavior.

## Limitations
- Direct URL requests may be blocked by CORS or access requirements. Use saved HTML or rich-text paste instead.
- Missing remote images are replaced with labeled placeholders and reported.
- PDF uses embedded Source Serif 4 or Roboto, not the exact original webpage font. Preview/Word use system fonts. Themes approximate their appearance across different formats.
- Vancouver-style references use available anchor text and URL metadata, not automatically verified author/title records.
- Very long PDFs may be paginated, and long PNGs exported as segmented ZIPs. Multiple separate file downloads are packaged into ZIP to avoid browser blocking.
- Custom CSS/font uploads and full offline dependencies are not included in this initial version.
- Browser rendering and format interoperability need end-to-end verification on Safari and Chrome.
