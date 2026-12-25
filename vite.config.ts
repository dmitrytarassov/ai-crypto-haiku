import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

import { fileURLToPath } from "node:url";

export default defineConfig({
  base: "./",
  plugins: [react()],
  build: {
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            { name: "ethereum", test: /node_modules[\\/]ethers[\\/]/ },
            {
              name: "react",
              test: /node_modules[\\/](react|react-dom|react-router|scheduler)[\\/]/,
            },
            {
              name: "wagmi",
              test: /node_modules[\\/](@wagmi|wagmi|viem|@tanstack|zustand|mipd|ox|abitype)[\\/]/,
            },
          ],
        },
      },
    },
  },
  resolve: {
    alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) },
  },
});
