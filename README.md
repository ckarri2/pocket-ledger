# Pocket Ledger

A small, single-page expense tracker built with plain HTML, CSS, and JavaScript — no frameworks, no build step, no dependencies to install.

## What it does
- Add income or expense entries with a name, amount, and category
- See your running balance, total in, and total out update live
- Visual breakdown of spending by category (bar chart, no libraries)
- A ledger/receipt-style transaction list you can delete entries from
- Data is saved in the browser's `localStorage`, so it survives a page refresh

## How to run it
Just open `index.html` in any modern browser. That's it — no server, no npm install.

## Files
- `index.html` — page structure
- `style.css` — all styling (ledger/receipt-inspired design: navy + gold + cream, serif display type, monospace for numbers)
- `script.js` — all app logic (add/delete entries, totals, category breakdown, persistence)

## Ideas to extend it
- Export entries to CSV
- Monthly filtering / date ranges
- Editable entries instead of only add/delete
- Swap `localStorage` for a real backend + database
