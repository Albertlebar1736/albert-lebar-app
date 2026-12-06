# Albert Lebar · Management app

Static web app hosted on Vercel (project `albert-lebar-app`), data in Supabase (project `fwzholwhnxgzjnrtidhv`).

| File | What it is |
|---|---|
| index.html | App shell and base styles |
| app.js | Core app (tabs, inventory, orders, customers, team, auth) |
| install.js | Customer features: catalogue creation, customer type badges, online status, install-app buttons |
| team.js | Edit team member window |
| preview.js | Customer catalogue preview header |
| brands.js | Brand (catalogue) lists built from the inventory |
| photos.js | Signs photo links in batches |
| catpv.js | Catalogue Preview tab with real photos |
| c.html | Public customer catalogue page (/c?c=TOKEN) |
| theme.css | Colours |
| api/rates.js | Exchange rates and gold price (Vercel function) |
| badges/ | Customer type badges |

`icon-192.png` and `icon-512.png` are deployed on Vercel but not stored here yet.

Every change is shown to Albert as a screenshot and on a preview link before it goes live.
