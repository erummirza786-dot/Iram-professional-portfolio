# Iram Ajaz Rashid - Professional Portfolio

A responsive, accessible and premium personal portfolio for Iram Ajaz Rashid,
an Auckland, New Zealand-based Business Informatics and Technology Professional.

## Purpose

This project is intended to showcase:

- Business Analysis
- Business Systems
- Data Analytics
- Digital Transformation
- Web Development
- Relevant projects, education, certifications and professional experience

Only confirmed Iram Ajaz Rashid profile information should be added to this
project. Do not add assumed qualifications, achievements or contact details.

## Current Structure

- `index.html` - Semantic page sections, navigation, project content and accessible document viewers.
- `css/style.css` - Theme variables, responsive layouts, component styling and animations.
- `js/main.js` - Navigation, themes, project interactions, animations and view-only report/CV viewers.
- `assets/images/` - Project screenshots and original local branding illustrations in `branding/`; no portrait is used.
- `assets/documents/` - The view-only CV PDF and other approved documents.
- `assets/Reports/` - Ten illustrative Excel and PDF reports shown from the existing project cards.
- `README.md` - Project information and setup guidance.

## Browser Libraries and External Requests

- GSAP 3.12.5, ScrollTrigger 3.12.5 and Lenis 1.1.20 are stored in
  `assets/vendor/` and loaded locally in dependency order. The JavaScript files
  are the pinned distributions from
  [GSAP 3.12.5 on jsDelivr](https://cdn.jsdelivr.net/npm/gsap@3.12.5/dist/) and
  [Lenis 1.1.20 on jsDelivr](https://cdn.jsdelivr.net/npm/lenis@1.1.20/dist/);
  the downloaded files were checked against jsDelivr's SHA-256 metadata, and
  their source distributions retain their copyright headers.
- The GSAP Standard "No Charge" license reference is recorded in
  `assets/vendor/GSAP-LICENSE.txt`; Lenis's MIT license is included in
  `assets/vendor/LICENSE-lenis-1.1.20.txt`. Lenis's matching source map is
  included so browser developer tools can resolve its local source-map reference.
- [PDF.js](https://mozilla.github.io/pdf.js/) is loaded from its CDN only when
  a visitor opens the CV or a portfolio PDF report.
- [ExcelJS](https://github.com/exceljs/exceljs) is loaded from jsDelivr only
  when a visitor opens an Excel report. Its read-only worksheet preview shows
  common cell formatting, number formats, merged cells and column widths where
  supported. [SheetJS](https://sheetjs.com/) is loaded only as a compatibility
  parser when ExcelJS cannot read a workbook package. Fallback previews keep
  formatted values and merges where supported, but may omit font, border or
  alignment details.
- [Chart.js](https://www.chartjs.org/), JSZip and the Chart.js data-label
  plugin are loaded only for workbooks containing embedded charts. Supported
  bar, line and doughnut charts are rebuilt from the workbook's referenced
  worksheet cells; an existing dashboard screenshot is shown on that sheet
  when a chart cannot be reconstructed.
- [Google Fonts](https://fonts.google.com/) supplies the portfolio typography
  with `display=swap` and preconnected font origins.
- Tailwind CSS is not currently used by the page, so its development CDN has
  been removed. If Tailwind utilities are added later, use a production build
  rather than restoring the CDN; that workflow requires Node.js and npm.

The site remains a static project and does not currently require a package
manager or build step. No development tools need to be installed to publish it
to a static host such as GitHub Pages.

## Visual Colour Direction

- Midnight Navy: `#101F35`
- Elegant Gold: `#D8B77B`
- Ivory White: `#F5F3EE`
- Slate Grey: `#334155`

## Running the Project

Run the site through an existing local or hosted web server. The CV and report
viewers fetch their documents through the browser, which browsers block when
the page is opened directly as a `file://` URL. An existing VS Code Live Server
or another static host can serve it; no Node.js installation is required for
the current project.

The CV and portfolio reports are displayed in custom view-only viewers. Excel
workbooks retain their original `.xlsx` files and expose worksheets as
scrollable, read-only tables. Supported embedded charts use the workbook's
cell data; dashboard screenshots provide a zoomable fallback where charts are
absent or unsupported. PDF reports support page navigation, scrolling and
zoom. These viewers do not provide download, print, export or editing controls.
All report projects use illustrative sample business data.

## Beginner-Friendly Next Steps

1. Collect confirmed biography, skills, experience and education information.
2. Confirm any additional public contact links and approved portfolio assets.
3. Replace placeholder sections in `index.html` with real content.
4. Review project content and add approved portfolio assets.
5. Test the responsive layout, accessibility and reduced-motion behavior.
6. Confirm SEO metadata and social preview details before publishing.
