import js from "@eslint/js";
import globals from "globals";

const FACTORIAS = ["src/modules/**/*.js", "src/app.js"];

export default [
  js.configs.recommended,
  {
    languageOptions: { globals: globals.node },
    rules: {
      "max-params": ["error", 3],
      complexity: ["error", 5],
      "max-depth": ["error", 2],
      "max-lines-per-function": ["error", { max: 20, skipBlankLines: true, skipComments: true }],
      "no-unused-vars": ["error", { argsIgnorePattern: "^next$" }],
      "no-magic-numbers": ["warn", { ignore: [0, 1, -1], ignoreArrayIndexes: true }],
    },
  },
  {
    // Fábricas que solo agrupan funciones anidadas; cada función anidada sigue siendo corta por revisión.
    files: FACTORIAS,
    rules: { "max-lines-per-function": "off" },
  },
  { files: ["src/shared/middlewares/manejadorErrores.js"], rules: { "max-params": ["error", 4] } },
  { files: ["src/shared/constantes.js", "test/**"], rules: { "no-magic-numbers": "off" } },
];
