import { defineConfig } from "vite";
import vue from "@vitejs/plugin-vue";

export default defineConfig({
  plugins: [vue()],
  server: {
    // The app calls the API on its own address; while developing, pass
    // those calls on to the API server.
    proxy: { "/api": process.env.API_URL || "http://localhost:3000" }
  }
});
