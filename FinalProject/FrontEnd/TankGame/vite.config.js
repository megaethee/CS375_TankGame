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
    port: 5173, // for some reason, 8080 stopped working in firefox upon switching to javascript.
    open: "/",
    proxy: {
      "/backend" : {
        target: 'http://localhost:3000',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/backend/, ""),
      }
    }
    // proxy: {
    //   '/game': {
    //     target: 'http://localhost:3000',
    //     changeOrigin: true
    //   }
    // },
  },
});
