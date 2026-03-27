import { defineConfig } from "vitest/config";
import path from "path";
import pkg from "@next/env";

const { loadEnvConfig } = pkg;

loadEnvConfig(process.cwd());

export default defineConfig({
  test: {
    environment: "node",
    testTimeout: 30000,
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./"),
    },
  },
});
