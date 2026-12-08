// Static build for GitHub Pages (https://shimilshaji.github.io/shimil-portfolio/).
// The blog loads live from Wix in the browser through the public client id in src/wix/config.ts.
import { defineConfig } from "astro/config";
import react from "@astrojs/react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  site: "https://shimilshaji.github.io",
  base: "/shimil-portfolio/",
  trailingSlash: "ignore",
  output: "static",
  integrations: [react()],
  vite: { plugins: [tailwindcss()] },
});
