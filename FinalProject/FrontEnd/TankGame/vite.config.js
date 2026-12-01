import { defineConfig } from "vite";

// https://vite.dev/config/
export default defineConfig({
  build: {
    outDir: "../Backend/app/public/build/",
    emptyOutDir: true,
  },
  server: {
    port: 5173, // for some reason, 8080 stopped working in firefox upon switching to javascript.
    open: true,
  },
});
