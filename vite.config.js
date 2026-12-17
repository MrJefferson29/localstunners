import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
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
