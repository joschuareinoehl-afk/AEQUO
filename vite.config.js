import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Standard Vite + React setup. No extra config needed at this stage —
// the app is a single-page client-only app for now (Stage 1 of the roadmap).
export default defineConfig({
  plugins: [react()],
});
