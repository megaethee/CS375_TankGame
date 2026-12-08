import { defineConfig } from "vite";

// https://vite.dev/config/
export default defineConfig({
  build: {
    outDir: "../../BackEnd/app/public",
    emptyOutDir: false,
    rollupOptions: {
      input: {
        app: "./gameindex.html"
      },
    },
  },
  server: { 
    port: 3000, // for some reason, 8080 stopped working in firefox upon switching to javascript.
    open: "./gameindex.html",
  }, 
});
