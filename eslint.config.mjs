import { defineConfig, globalIgnores } from "eslint/config";
import obsidianmd from "eslint-plugin-obsidianmd";

export default defineConfig([
	globalIgnores(["node_modules", "main.js"]),
	...obsidianmd.configs.recommended,
	{
		files: ["**/*.ts"],
		languageOptions: {
			parserOptions: {
				projectService: {
					allowDefaultProject: ["eslint.config.*"],
				},
			},
		},
		rules: {
			// This plugin is desktop-only, so Node built-ins are intentional.
			"obsidianmd/no-nodejs-modules": "off",
			// Merge value and type imports from the same module.
			"import/no-duplicates": ["error", { "prefer-inline": true }],
			// Omit braces for single-line bodies; require them for multi-line.
			curly: ["error", "multi-line"],
			// Blank lines around declarations, returns, and functions.
			"padding-line-between-statements": [
				"error",
				{ blankLine: "always", prev: ["const", "let", "var", "expression"], next: "return" },
				{ blankLine: "always", prev: ["const", "let", "var"], next: "*" },
				{ blankLine: "any", prev: ["const", "let", "var"], next: ["const", "let", "var"] },
				{ blankLine: "always", prev: "*", next: "function" },
				{ blankLine: "always", prev: "function", next: "*" },
				{ blankLine: "always", prev: "import", next: "*" },
				{ blankLine: "never", prev: "import", next: "import" },
				{ blankLine: "always", prev: "export", next: "*" },
			],
			"lines-between-class-members": "error",
		},
	},
]);
