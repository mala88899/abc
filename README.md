# Cookhouse Connect

A mobile-first cookhouse prototype built with React, Vite and Tailwind CSS. The three-camp selector, breakfast/lunch/dinner menus, voting, feedback, and dashboard all use synthetic data. Nutrition and dietary tags are illustrative. Votes and reviews are saved per camp and meal in browser localStorage. The dashboard combines sample activity with submissions from the current browser.

## Run locally

Requires Node.js 20.19+ or 22.12+.

```sh
npm ci
npm run dev
```

Open http://localhost:3000. For a production build, run `npm run build`, then `npm run preview` to serve that build locally from the same port. Stop the development server before starting the production preview.

## GitHub Pages

Choose **GitHub Actions** under **Settings → Pages → Build and deployment** in the GitHub repository. The Pages workflow builds and deploys pushes to `main` and also supports manual runs. The production build uses relative asset URLs so the same files work at a repository path or at the domain root.
