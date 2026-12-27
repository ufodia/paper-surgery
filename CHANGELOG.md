# Changelog

## Unreleased

- Add a Turkish page at `/tr/` with the same features and its own search metadata.
- Link the app back to the Selimoglu studio and keep one support link, in the footer.
- Handle local file-read errors without an uncaught browser exception, and keep document controls usable for a retry.
- Reject oversized PDFs before reading their bytes and serialize document reads from the start of loading.
- Add a browser regression for failed reads followed by a successful sample load.

## 0.1.0 — 2026-11-13

Initial open-source implementation of Paper Surgery.

- Open and render real text-based PDFs locally with PDF.js.
- Locate every extracted block on its original page.
- Reorder blocks within a page, edit text, mark headings, and label table values.
- Export corrected Markdown with page provenance.
- Save and reload a validated repair bound to the exact PDF by SHA-256.

Includes synthetic examples, local artwork, tests, and English documentation.
