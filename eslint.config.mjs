import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";
import prettier from "eslint-config-prettier/flat";

const effectHooks = ["useEffect", "useLayoutEffect", "useInsertionEffect"];

export default defineConfig([
  ...nextVitals,
  ...nextTs,
  prettier,
  {
    files: ["src/**/*.{ts,tsx}"],
    ignores: ["src/features/map/**"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: ["react-map-gl", "react-map-gl/*", "maplibre-gl"],
              message: "Only src/features/map may depend on the map library.",
            },
          ],
        },
      ],
    },
  },
  {
    files: ["src/**/*.{ts,tsx}"],
    ignores: ["src/**/hooks/**", "src/**/*.test.tsx"],
    rules: {
      "no-restricted-syntax": [
        "error",
        {
          selector: `CallExpression[callee.name=/^(${effectHooks.join("|")})$/]`,
          message: "Move effects into a custom hook under a hooks/ folder.",
        },
        {
          selector: `CallExpression[callee.property.name=/^(${effectHooks.join("|")})$/]`,
          message: "Move effects into a custom hook under a hooks/ folder.",
        },
      ],
    },
  },
  globalIgnores([
    ".next/**",
    "coverage/**",
    "playwright-report/**",
    "test-results/**",
    "next-env.d.ts",
  ]),
]);
