import { defineConfig } from "astro/config";

export default defineConfig({
  site: process.env.SITE_URL || "https://v2.harish2k01.xyz",
  output: "static",
  trailingSlash: "always",
});
