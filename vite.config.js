import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { vestisApiPlugin } from "./server/vite-api-plugin.js";

export default defineConfig({
  base: "./",
  plugins: [react(), vestisApiPlugin()],
});
