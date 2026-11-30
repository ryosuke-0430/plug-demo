/** Vite の設定。社内アシスタント (index.html) と業務ポータル (portal.html) の 2 画面を出す。 */
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [react()],
  build: { rollupOptions: { input: { main: "index.html", portal: "portal.html" } } },
});
