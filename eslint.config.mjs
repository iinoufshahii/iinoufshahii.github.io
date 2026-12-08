import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    // Vendored React Bits components (installed via shadcn registry), kept as upstream ships them.
    "components/GradientASCII.jsx",
    "components/LogoLoop.jsx",
    "components/OrbitImages.jsx",
    "components/Lanyard.jsx",
    "components/Prism.jsx",
    "components/ProfileCard.jsx",
    "components/Folder.jsx",
  ]),
]);

export default eslintConfig;
