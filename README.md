# ISO Fits 

A React + TypeScript site built with Vite, ready for GitHub Pages.

## Sources

https://machiningcharts.com/iso-286/
https://amesweb.info/fits-tolerances/tolerance-calculator.aspx

Run `npm test` to check the calculation tables, boundaries and formatting.

## Run locally

Requires Node.js 22.12+ (Node.js 22 LTS recommended).

```sh
npm ci
npm run dev
```

Open the local URL printed by Vite. Edit `src/main.tsx` to change the page and `src/style.css` to change its styles.

## Type-check and build locally

```sh
npm run typecheck
npm run build
npm run preview
```

The build runs strict TypeScript checking before bundling. The production site is generated in `dist/`.
