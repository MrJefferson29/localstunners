import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  base: "/build/",
  publicDir: false,
  build: {
    outDir: "public/build",
  },
  server: {
    proxy: {
      "/api": {
        target: "https://www.localstunners.org",
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api\/(posts|pages)/, "/wp-json/wp/v2/$1"),
      },
    },
  },
});
