import { defineConfig } from "vite";

// https://vite.dev/config/
export default defineConfig({
  // necessary given change to outdir.
  base: "/build/",
  build: {
    // we don't want outDir to read "../../BackEnd/app/public"
    // if you do that, a bunch of vite build artifacts will go in public. This was part of why Ethan_DrawTank got so large.
    // and we won't have an easy way to distinguish those artifacts from the stuff already in public.
    // so  I'm specifying "../../BackEnd/app/public/build", but the goal is to never add BackEnd/app/public/build into the repo.
    // this will be a locally maintained directory that gets created everytime to run `npm build` from FrontEnd.
    outDir: "../../BackEnd/app/public/build",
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