# Eckford Mill & Mill Cottage — Biography of a House & Mill

An installable static **Progressive Web App** tracing the documented history of **Eckford Mill & Eckford Mill Cottage, Eckford, Kelso, TD5 8EB** (Roxburghshire, Scottish Borders) beside the Kale Water near its confluence with the River Teviot.

Live site (GitHub Pages): `https://jamieasp.github.io/eckford-mill/`

## Research Standard
Every entry is strictly tagged by evidence strength — **no invented or guessed facts**:
- **Confirmed** — verified in a primary record or official catalogue/authority source with citation.
- **Likely** — strong converging evidence awaiting direct image/deed inspection.
- **Lead** — specific archival reference, map, or census household queued for verification.

## Wave 1 Highlights
- **c. 3000–1500 BC** — Scheduled Monument `SM13764` (*Round barrow, pit circle, enclosure and pit 180m southwest of Eckford Mill*, HES / Trove ID `166387`).
- **1718** — NRS `RHP9629/25`: *Plans of the [Barronie] of Eckfoord and of the parish of [Langholm]*.
- **1810** — NRS `RHP23500/10`: *Barony of Eckford* by William Crawford & Son (Duke of Buccleuch estates).
- **1851** — NRS `RHP9714/30` (and letter `RHP9714/29`): *Architectural tracing plan and elevation of Eckford Mill*.
- **1851 Census** — *Eckford mill*, Enumeration Book 1, p. 12, Schedule 47: **Thomas Bennet** (56, Agricultural Labourer, b. Kelso), wife **Margaret** (55, b. Edinburgh), daughter **Euphemia** (23, Agricultural Labourer, b. Gateshead).
- **1886–1889** — *County Directory of Scotland* (R. Grant & Son, NLS): **"Eckford Mill : Kelso : William Hart, miller."**
- **20th Century** — Scottish Borders Council Jubilee Path guide notes Eckford Mill *"was a water powered mill for the area, latterly a sawmill."*
- **24 January 2003** — Modern residential sale record for Eckford Mill Cottage / Old Mill Cottage (`TD5 8EB`).

## Features
- **Timeline** — filterable by evidence strength (`Confirmed` / `Likely` / `Lead`) and live search, with clickable detail modals.
- **Interactive Map** — Leaflet map with OpenStreetMap / Satellite layer switcher, Kale Water & River Teviot landscape pins, and direct links to NLS side-by-side historic OS maps.
- **Architecture & Stories** — watermill evolution, Buccleuch barony context, Border floods (1948 & December 2015), and parish landscape.
- **Sources & Leads** — full primary citations, NRS/ScotlandsPeople lookup queue, and pre-filled FamilySearch deep links for Eckford censuses (1841–1911).
- **Installable PWA** — Material Design 3 light/dark theme, custom waterwheel favicon & icons, offline `sw.js`.

## Structure
- `index.html` — self-contained single-file app shell, styles, data, and logic.
- `manifest.webmanifest` — PWA metadata.
- `sw.js` — offline service worker.
- `icons/` — custom watermill SVG favicon and PNG app icons (`180`, `192`, `512`).
