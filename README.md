# VELORIA · Elegance Beyond Time

A fictional high jewellery portfolio experience by WebNexus. All prices are illustrative USD. The work depicts an imagined design process. There are no gemstone reports, verified specifications, fulfilment, accounts or payments.

## Run locally

Use Node 24. From PowerShell in this directory run `npm.cmd ci` on a fresh checkout, then `npm.cmd run dev`. Open the printed URL ending in `/veloria-jewellery/`. To serve the compiled site, run `npm.cmd run build` and `npm.cmd run preview -- --port 4180`.

The first-visit reveal plays once per tab. Input skips the opening. Pause motion at the hero switches the exhibition to static layouts. Reduced motion skips the intro, smooth scrolling, pinned gallery and scroll effects. On mobile the four rooms are vertically stacked. The final gift sequence uses three registered stills. Product detail links use the hash, for example `/veloria-jewellery/#piece/solitaire`.

## Shopping

The catalogue in src/catalog.ts contains 12 pieces. Each has a default finish. Aurora offers three metals, four stones and five illustrative sizes. Other designs expose only their illustrated metal and stones. Gold in the stone filters means designs without stones. Filters use the starting price for the selected finish. Ring and bracelet sizes change the selected configuration, without changing the photograph.

The wishlist saves product IDs. Bag entries include ID, metal, stone, size and quantity. These are the only data written to localStorage, under veloria.saved and veloria.bag. When storage is blocked, changes last for the current visit. Demo checkout and newsletter inputs stay in their forms and are discarded. Use mock values only. Confirmation empties the bag.

## Code and verification

- src/main.tsx and src/motion.ts retain the opening and hero. src/style.css defines the original palette and type.
- src/journey.tsx and src/scenes.ts contain the exhibition, filtering and scroll timelines.
- src/shop.tsx contains the store, native dialogs, galleries, customisation, wishlist, bag and demo checkout. src/boutique.css styles the new layouts.
- See [ASSETS.md](ASSETS.md) for the image manifest and remaining production art needs.

With Chrome installed and the production preview on port 4180, run the following in a second terminal. The scripts use isolated Playwright contexts. Local screenshots go in the ignored qa directory.

```powershell
node test.mjs
node check.mjs
node review.mjs
node checkout.mjs
```

## GitHub Pages

Create or select the repository veloria-jewellery. In Settings → Pages → Build and deployment → Source select GitHub Actions. The workflow in .github/workflows/deploy.yml runs on pushes to main or manual dispatch. It grants contents read, Pages write and OIDC token write, runs npm ci and the type-checked Vite build, then uploads only dist. The Vite base is /veloria-jewellery/. Configure the repository before pushing. There is no backend, API key or runtime dependency on a font CDN.
