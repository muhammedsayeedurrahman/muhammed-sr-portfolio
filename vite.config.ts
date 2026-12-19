import { defineConfig } from "vite";

export default defineConfig({
  server: {
    port: 5173,
    strictPort: false,
  },
  build: {
    target: "es2022",
    sourcemap: false,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes("node_modules/three")) {
            return "vendor-three";
          }
          if (id.includes("/src/webgl/")) {
            return "webgl-scenes";
          }
          if (id.includes("/src/data/content")) {
            return "portfolio-content";
          }
        },
      },
    },
  },
});
