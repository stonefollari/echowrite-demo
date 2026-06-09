import tailwindcss from "@tailwindcss/vite";
import { defineConfig, loadEnv } from "vite";

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");

  return {
    base: env.VITE_BASE_PATH || "/echowrite-demo/",
    plugins: [tailwindcss()],
    server: {
      port: 4001
    }
  };
});
