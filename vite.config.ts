import { defineConfig } from "vite";

export default defineConfig({
  build: {
    outDir: "build",
    sourcemap: true,
    // kept outside the bundle, so that a page using both packages has one copy of the hash handling
    rollupOptions: {
      external: ["maplibre-gl-scale-hash"],
      output: { globals: { "maplibre-gl-scale-hash": "MapLibreGlScaleHash" } },
    },
    lib: {
      entry: "src/index.ts",
      name: "MapLibreGlScaleDenominatorControl",
      fileName: "index",
    },
  },
});
