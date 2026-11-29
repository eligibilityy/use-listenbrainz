import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { fileURLToPath } from "node:url";

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      "use-listenbrainz": fileURLToPath(
        new URL("../src/index.ts", import.meta.url),
      ),
    },
    dedupe: ["react", "react-dom"],
  },
});
