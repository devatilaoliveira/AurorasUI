// @ts-check
const eslint = require("@eslint/js");
const { defineConfig } = require("eslint/config");
const tseslint = require("typescript-eslint");
const angular = require("angular-eslint");
const css = require("@eslint/css").default;
const stylistic = require("@stylistic/eslint-plugin");

module.exports = defineConfig([
	{
		files: ["**/*.ts"],
		extends: [
			eslint.configs.recommended,
			tseslint.configs.recommended,
			tseslint.configs.stylistic,
			angular.configs.tsRecommended,
		],
		processor: angular.processInlineTemplates,
		rules: {
			"@typescript-eslint/no-explicit-any": "error",
			"@angular-eslint/directive-selector": [
				"error",
				{
					type: "attribute",
					prefix: "app",
					style: "camelCase",
				},
			],
			"@angular-eslint/component-selector": [
				"error",
				{
					type: "element",
					prefix: "app",
					style: "kebab-case",
				},
			],
		},
	},
	{
		files: ["**/*.html"],
		extends: [angular.configs.templateRecommended, angular.configs.templateAccessibility],
		rules: {},
	},
	{
		files: ["**/*.css"],
		language: "css/css",
		plugins: { css },
		rules: {
			"css/font-family-fallbacks": "error",
			"css/no-duplicate-imports": "error",
			"css/no-duplicate-keyframe-selectors": "error",
			"css/no-empty-blocks": "error",
			"css/no-important": "error",
			"css/no-invalid-at-rule-placement": "error",
			"css/no-invalid-at-rules": "error",
			"css/no-invalid-named-grid-areas": "error",
			"css/no-invalid-properties": ["error", { allowUnknownVariables: true }],
			"css/no-unmatchable-selectors": "error",
			"css/use-baseline": "error",
			"css/use-layers": ["error", { requireImportLayers: false }],
		},
	},
	{
		files: ["**/*.{js,ts}"],
		plugins: { "@stylistic": stylistic },
		rules: {
			"@stylistic/indent": ["error", "tab"],
			"@stylistic/max-len": [
				"error",
				{
					code: 160,
					tabWidth: 4,
					ignoreComments: true,
					ignoreUrls: true,
				},
			],
			"@stylistic/quotes": [
				"error",
				"double",
				{ allowTemplateLiterals: "avoidEscape", avoidEscape: false },
			],
			"@stylistic/semi": ["error", "always"],
		},
	},
]);
