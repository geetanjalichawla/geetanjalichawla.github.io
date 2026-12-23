# Geetanjali Chawla – portfolio

Personal website built with Next.js, React and TypeScript: https://geetanjalichawla.github.io

## Run it

```bash
npm install
npm run dev
```

Open http://localhost:3000. `npm run build` writes the finished static site to `out/`.

## Where things are

- `data/profile.ts`: contact details, projects, skills and jobs. Edit this to update the content.
- `lib/assistant.ts`: the prepared answers for the question bar.
- `lib/orbShader.ts` and `components/Orb.tsx`: the WebGL orb.
- `lib/stage.ts`: one animation loop shared by every canvas, which skips anything off screen.
- `public/`: the photo and resume PDF.

Every push to `main` is built and deployed by `.github/workflows/deploy.yml`.
