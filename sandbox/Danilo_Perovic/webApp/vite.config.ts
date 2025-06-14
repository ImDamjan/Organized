import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";

function exposeEnv(env: Record<string, string>): Record<string, string> {
  const result: Record<string, string> = {};

  for (const key in env) {
    if (key.startsWith("VITE_")) {
      result[`import.meta.env.${key}`] = JSON.stringify(env[key]);
    }
  }

  return result;
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, "../", "VITE_");

  return {
    plugins: [react()],
    server: {
      port: Number(env.VITE_WEB_APP_PORT) || 5173,
    },
    define: exposeEnv(env),
  };
});
