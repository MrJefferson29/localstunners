import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig(({ command }) => ({
  plugins: [react()],
  base: command === "build" ? "/build/" : "/",
  publicDir: command === "build" ? false : "public",
  build: {
    outDir: "public/build",
  },
  server: {
    host: "127.0.0.1",
    proxy: {
      "/api/marketplace": {
        target: "http://127.0.0.1:3000",
      },
      "/api": {
        target: "https://www.localstunners.org",
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api\/(posts|pages)/, "/wp-json/wp/v2/$1"),
      },
    },
  },
}));
