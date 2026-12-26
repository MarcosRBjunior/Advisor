import { fileURLToPath } from "node:url";

import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

const fromRoot = (path: string) =>
  fileURLToPath(new URL(path, import.meta.url));

const serverTests = ["src/server/**/*.test.ts", "src/app/api/**/*.test.ts"];

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      "@": fromRoot("./src"),
      // The real module throws outside a React Server Components bundle.
      "server-only": fromRoot("./tests/server-only-stub.ts"),
    },
  },
  test: {
    projects: [
      {
        extends: true,
        test: {
          name: "server",
          environment: "node",
          include: serverTests,
          setupFiles: ["./tests/setup-network.ts"],
        },
      },
      {
        extends: true,
        test: {
          name: "client",
          environment: "jsdom",
          include: ["src/**/*.test.{ts,tsx}"],
          exclude: serverTests,
          setupFiles: ["./tests/setup-network.ts", "./tests/setup-dom.ts"],
        },
      },
    ],
  },
});
