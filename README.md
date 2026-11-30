# PHSAR.ASIA

Cambodia's online marketplace.

## Branches

- **main** – the live Coming Soon page served on https://phsar.asia. Do not merge `dev` into `main` until launch.
- **dev** – the real portal under construction (Vercel preview deployment, not public, `noindex`).

## dev branch layout (prototype stage)

- `index.html` – home (categories, top ads, latest ads, Telegram flow)
- `category.html` – browse / search with filters (`?c=cars`, `?q=iphone`)
- `listing.html` – ad detail (`?id=3`)
- `post.html` – post an ad
- `login.html` – Telegram / Google / Apple / email login
- `assets/` – shared CSS, JS and sample data (`data.js` will be replaced by Supabase)
- `coming-soon.html` – copy of the live Coming Soon page for reference

Language: Khmer by default, English toggle in the header.
