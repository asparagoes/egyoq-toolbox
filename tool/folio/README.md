# Folio

A lightweight, static article converter for egyoq-toolbox. No build step or backend. Serve the repository with any static web server or GitHub Pages and navigate to `/tool/folio/`.

## Usage
- Import one or more publicly accessible article URLs, paste complete rich-text article content, or upload saved HTML, Markdown or TXT files.
- Select an export format, document theme, serif/sans-serif, page mode and paper size.
- Use the settings sections to configure image sizing, hyperlinks, filenames and preferences.
- Export individual documents, a ZIP archive or a merged collection. Print uses the currently previewed document.

## Implementation
- `jpeg-stream.js`: bounded-memory JPEG scan encoder adapted from jpeg-js 0.4.4 under BSD-3-Clause (license and notices included in source).
- `index.html`: accessible interface
- `styles.css`: responsive interface and document styling
- `core.js`: sanitized extraction, document model, references and image processing
- `export.js`: text-based PDF, EPUB, DOCX, Markdown, PNG, JPEG and HTML
- `app.js`: UI, queue, preferences and archive orchestration

Dependencies load on demand from version-pinned jsDelivr URLs. Article data is processed in the browser; direct URL and remote-image retrieval requires internet access. Optional public URL retrieval uses cors.dev and AllOrigins only if direct retrieval fails. The canonical public URL is sent to the relay without credentials or tracking parameters; private/query-bearing URLs are not relayed. Uncheck the public URL fallback to disable this behavior. The separate public photo recovery preference permits wsrv.nl to fetch public HTTPS photo assets when direct downloads fail. Signed URLs, credentials and explicit access-denied responses are not forwarded.

## Limitations
- Direct URL requests may be blocked by CORS or access requirements. Use saved HTML or rich-text paste instead.
- Missing remote images are replaced with labeled placeholders and reported.
- PDF and preview support Source Serif 4, Lora, EB Garamond, Libre Baskerville, Noto Serif and Crimson Pro; sans-serif supports Roboto, Inter, Manrope, Source Sans 3, Open Sans, Atkinson Hyperlegible, Lato and Noto Sans. Each category remembers its own selected font. The selected open-source font is fetched on demand. DOCX specifies the same font name but Word may substitute a font if it is not installed. Themes approximate their appearance across different formats.
- Vancouver-style references use available anchor text and URL metadata, not automatically verified author/title records.
- Continuous PDF uses actual automatic page height, scaled uniformly only if necessary for the PDF coordinate limit. Continuous PNG/JPEG exports are one image, never segmented ZIPs. PNG can stream internal strips losslessly; JPEG uses a streaming 4:4:4 encoder and reduces resolution only for the JPEG dimension limit or extreme output sizes. Paginated exports contain one image per page. Multiple separate file downloads are packaged into ZIP to avoid browser blocking.
- Custom CSS/font uploads and full offline dependencies are not included.
- Browser rendering and format interoperability need end-to-end verification on Safari and Chrome.

## Preview and raster settings

After adjusting document settings, click **Update preview**. Export and Print always use the latest settings, even if the preview has not been manually refreshed. JPEG quality (10–100%) and raster DPI (96, 144, 192, 300, 450, 600) are saved in preferences and profiles. PNG uses lossless compression. Flatten PDF is off by default: ordinary PDFs contain selectable text and links. Turning it on rasterizes the typeset PDF into page images, retaining page sizes but removing searchable/selectable text and interactive links. Continuous JPEG and PNG are encoded as a single image from bounded raster strips; no full-page canvas is allocated. PNG and JPEG include actual DPI metadata. The selected paper width is restored for rasterizing a long PDF that had to be scaled to fit PDF coordinate limits. Very extreme dimensions can still limit resolution; use PNG or text PDF for extra-long pages. Flattened PDF defaults to lossless PNG tiles for text clarity, with JPEG compression optional. High photo quality retains native PNG/JPEG bytes when supported to avoid re-compression and downsampling. Public photos are recovered using responsive/lazy source variants and an optional image relay; unavailable photos remain labeled and reported. Libraries and fonts are loaded on demand over the network.

## Supported article websites

Folio uses site-independent article detection, semantic HTML, common publisher body selectors, Mozilla Readability and standard Open Graph/JSON-LD metadata. It supports public articles from Substack, Medium, news publications, magazines and blogs, provided the server returns accessible article HTML. Standard responsive/lazy-loaded image sources are recognized. JSON-LD is used only for metadata, not hidden full article text. Restricted or subscription-only articles are not unlocked; paste or upload an accessible copy. JavaScript-only pages and publisher access restrictions can prevent automatic extraction. Site-by-site browser testing is still required.

## Document themes

All ten themes share one set of style definitions across the preview and export engines. Themes change heading sizes, colors, paragraph spacing, rules, quotation styling and, for Academic, paragraph indentation. Font selection remains independent. Theme changes refresh the preview immediately; other settings retain the manual refresh button. PDF and raster exports use the themed PDF layout; DOCX and EPUB apply compatible properties and may render differently depending on the reader. Markdown remains unstyled plain text.
