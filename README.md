# HobbyBox

Website for HobbyBox, a student project about beginner hobby kits. The crochet kit can be ordered; painting and journaling are marked as coming soon.

The checkout is a demo. It accepts any made-up 16-digit card number and never sends or stores what you type.

## Run it locally

You need Node.js 22.12 or newer.

```
npm install
npm run dev
```

Then open the address shown in the terminal.

## Publish on Vercel

Import this repository in Vercel and press Deploy. Vercel detects Vite, runs `npm run build` and serves `dist`, so there are no settings or environment variables to fill in. Later pushes to `main` deploy automatically.

## Where things are

- `index.html` and `src/main.js`: landing page
- `demo.html` and `src/demo.js`: the open box, where you can pick up each item
- `src/kit.js`: 3D box, built with three.js
- `src/square.js`: granny square drawing
- `checkout.html` and `src/checkout.js`: demo checkout
- `vercel.json`: security headers
