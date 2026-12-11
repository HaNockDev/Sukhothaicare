import globals from "globals";
import js from "@eslint/js";
import tsParser from "@typescript-eslint/parser";
import react from "eslint-plugin-react";
import _import from "eslint-plugin-import";
import jsxA11Y from "eslint-plugin-jsx-a11y";
import prettier from "eslint-plugin-prettier";
import tailwind from "eslint-plugin-tailwindcss";
import unusedImports from "eslint-plugin-unused-imports";
import typescriptEslint from "@typescript-eslint/eslint-plugin";
import reactRefresh from "eslint-plugin-react-refresh";
import noRelativeImportPaths from "eslint-plugin-no-relative-import-paths";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { FlatCompat } from "@eslint/eslintrc";
import { fixupConfigRules, fixupPluginRules } from "@eslint/compat";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const compat = new FlatCompat({
	baseDirectory: __dirname,
	recommendedConfig: js.configs.recommended,
	allConfig: js.configs.all,
});

export default [
	...tailwind.configs["flat/recommended"],
	{
		settings: {
			tailwindcss: {
				config: path.join(__dirname, "src/styles/index.css"),
			},
		},
	},
	{
		ignores: [
			".now/*",
			"**/*.css",
			"**/.changeset",
			"**/dist",
			"esm/*",
			"public/*",
			"tests/*",
			"scripts/*",
			"**/*.config.js",
			"**/.DS_Store",
			"**/node_modules",
			"**/coverage",
			"**/.next",
			"**/build",
			"!**/.commitlintrc.cjs",
			"!**/.lintstagedrc.cjs",
			"!**/jest.config.js",
			"!**/plopfile.js",
			"!**/react-shim.js",
			"!**/tsup.config.ts",
		],
	},
	{
		settings: {
			react: {
				version: "detect",
			},
		},
	},
	...fixupConfigRules(
		compat.extends(
			"plugin:react/recommended",
			"plugin:prettier/recommended",
			"plugin:react-hooks/recommended",
			"plugin:jsx-a11y/recommended"
		)
	),
	{
		files: ["**/*.ts", "**/*.tsx"],

		plugins: {
			react: fixupPluginRules(react),
			"unused-imports": unusedImports,
			import: fixupPluginRules(_import),
			"@typescript-eslint": typescriptEslint,
			"jsx-a11y": fixupPluginRules(jsxA11Y),
			prettier: fixupPluginRules(prettier),
			"no-relative-import-paths": noRelativeImportPaths,
			"react-refresh": reactRefresh,
		},

		languageOptions: {
			globals: {
				...globals.browser,
				...globals.node,
			},

			parser: tsParser,
			ecmaVersion: 12,
			sourceType: "module",

			parserOptions: {
				ecmaFeatures: {
					jsx: true,
				},
			},
		},

		settings: {
			react: {
				version: "detect",
			},
		},

		rules: {
			"no-console": "warn",
			"react/prop-types": "off",
			"react/jsx-uses-react": "off",
			"react/react-in-jsx-scope": "off",
			"react-hooks/exhaustive-deps": "warn",
			"react-refresh/only-export-components": ["warn", { allowConstantExport: true }],
			"jsx-a11y/click-events-have-key-events": "warn",
			"jsx-a11y/interactive-supports-focus": "warn",
			"prettier/prettier": "warn",
			"no-unused-vars": "off",
			"unused-imports/no-unused-vars": "off",
			"unused-imports/no-unused-imports": "warn",

			"@typescript-eslint/no-unused-vars": [
				"warn",
				{
					args: "after-used",
					ignoreRestSiblings: false,
					argsIgnorePattern: "^_.*?$",
					varsIgnorePattern: "^_.*?$",
					caughtErrorsIgnorePattern: "^_.*?$",
				},
			],

			"import/order": [
				"warn",
				{
					groups: [
						"type",
						"builtin",
						"object",
						"external",
						"internal",
						"parent",
						"sibling",
						"index",
					],

					pathGroups: [
						{
							pattern: "~/**",
							group: "external",
							position: "after",
						},
					],

					"newlines-between": "always",
				},
			],

			"no-relative-import-paths/no-relative-import-paths": [
				"warn",
				{ allowSameFolder: true, rootDir: "src", prefix: "@" },
			],
			"@typescript-eslint/consistent-type-imports": [
				"warn",
				{ prefer: "type-imports", fixStyle: "inline-type-imports" },
			],

			"tailwindcss/classnames-order": "warn",
			"tailwindcss/enforces-shorthand": "warn",
			"tailwindcss/no-contradicting-classname": "off",
			"tailwindcss/no-custom-classname": "off",

			"react/self-closing-comp": "warn",
			"react/function-component-definition": [
				"warn",
				{
					namedComponents: "function-declaration",
					unnamedComponents: "arrow-function",
				},
			],

			"react/jsx-sort-props": [
				"warn",
				{
					callbacksLast: true,
					shorthandFirst: true,
					noSortAlphabetically: false,
					reservedFirst: true,
				},
			],

			"padding-line-between-statements": [
				"warn",
				{
					blankLine: "always",
					prev: "*",
					next: "return",
				},
				{
					blankLine: "always",
					prev: ["const", "let", "var"],
					next: "*",
				},
				{
					blankLine: "any",
					prev: ["const", "let", "var"],
					next: ["const", "let", "var"],
				},
			],
		},
	},
];
