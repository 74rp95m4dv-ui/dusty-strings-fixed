import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "path";
export default defineConfig({
  plugins: [react()],
  resolve: { alias: { "@": path.resolve(__dirname, "src") } },
  // Unreal locks its files while saving, which stops a watcher that looks at them.
  server: { watch: { ignored: ["**/MusicCity/**"] } },
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes("node_modules")) return "vendor";
          if (id.includes("gameLogic")) return "game";
        },
      },
    },
  },
});