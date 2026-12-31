import js from "@eslint/js";
import vue from "eslint-plugin-vue";
import globals from "globals";

export default [
  { ignores: ["dist/"] },
  js.configs.recommended,
  ...vue.configs["flat/essential"],
  { languageOptions: { globals: globals.browser } },
  // Pages are named after what they show, like Login.
  { files: ["src/views/*.vue"], rules: { "vue/multi-word-component-names": "off" } },
  { files: ["*.config.js"], languageOptions: { globals: globals.node } }
];
