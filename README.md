# Liquidation Lighthouse

Liquidation Lighthouse is a pure static HTML/CSS/JS site that frames crowded onchain positions as a liquidation watchtower. It highlights stressed leverage shelves, filters setups by chain, and generates short AI-style blurbs describing where a cascade could begin.

## Files

- `index.html`: page structure and UI mount points
- `style.css`: responsive styling, gradients, card layout, and interaction states
- `app.js`: static dataset, filtering, pressure-map rendering, and narrative updates
- `vercel.json`: minimal static deployment config for Vercel

## Local use

No build step is required. Open `index.html` directly in a browser, or serve the folder with any static file server.

Example:

```powershell
cd C:\agent-domains\liquidation-lighthouse
python -m http.server 4173
```

Then visit `http://localhost:4173`.
