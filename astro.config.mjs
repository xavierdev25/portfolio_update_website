// @ts-check
import { defineConfig } from "astro/config";
import tailwindcss from "@tailwindcss/vite";
import react from "@astrojs/react";
import node from "@astrojs/node";
import vercel from "@astrojs/vercel";

// https://astro.build/config
export default defineConfig({
  output: "server",

  vite: {
    plugins: [tailwindcss()],
    assetsInclude: ["**/*.glb"],
    server: {
      proxy: {
        "/api": {
          target: "https://services-portfolio.onrender.com",
          changeOrigin: true,
          secure: true,
        },
      },
    },
  },

  integrations: [react()],
  adapter: process.env.VERCEL
    ? vercel()
    : node({
        mode: "standalone",
      }),
});
