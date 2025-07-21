import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig(({ mode }) => {
  // Učitavanje .env fajlova: .env, .env.development, itd.
  const env = loadEnv(mode, process.cwd());

  return {
    plugins: [react()],
    define: {
      // Napravi sve promenljive dostupne u kodu (moraju početi sa VITE_)
      "process.env": env,
    },
  };
});
