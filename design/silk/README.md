# SILK, the look of Leon Gold

Green silk, panes of glass, gold for what matters; ivory silk in the light theme. First made for LABS after Vellor 2 (2026-12-25).

- `tokens.css`: every colour, material and radius, dark and light. The only place where a value is set.
- `glass.css`: the silk behind the pages (`.s-scene`; sharp when `html` has `s-sharp`), the capsule menu (`.s-dock`), the opening screen (`.s-splash`), a view that opens (`.s-open`), the move between pages (run by `../../lib/open.ts`). `--s-tempo` is the speed of the opening screen.
- `motion.js`: `lens(nav)`, the spring of the menu's lens; `settle(el)`, for what a choice changes in place.
- `leaf.js`: the outline of the leaf, for the opening screen and the loading mark (`lib/loader.js`).
- `art/`: the silk pictures; `light.mjs` makes the ivory ones from the green ones.
- `../../app/silk-map.css` maps the older sheets of the site (`site.css`, `hesab.css`, `panel.css`…) onto these tokens.

The ledger carries a copy in `leon-gold/offline/silk/` (its `sync.py` writes it). Change things here, never there. Printed invoices and PDFs keep their paper design.

Rules: glass only over the silk, never glass on glass with a second blur; gold as a fill only for the one main button; figures in Vazirmatn with tabular digits; everything endless moves by transform and opacity only; «reduce motion» sees none of it.
