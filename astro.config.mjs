// @ts-check
import { defineConfig } from "astro/config";

// Deployed to GitHub Pages at https://alvarodevs.github.io/portfolio/
// (same as the previous CRA build: `npm run deploy` pushes dist/ to the gh-pages branch).
export default defineConfig({
   site: "https://alvarodevs.github.io",
   base: "/portfolio",
   vite: {
      // Keep the existing .env working: the EmailJS keys are still read from
      // REACT_APP_SERVICE_ID / REACT_APP_TEMPLATE_ID / REACT_APP_PUBLIC_KEY.
      envPrefix: ["PUBLIC_", "REACT_APP_"],
   },
});
