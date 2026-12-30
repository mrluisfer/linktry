/** @type {import("prettier").Config} */
const config = {
	useTabs: true,
	singleQuote: true,
	trailingComma: 'none',
	printWidth: 100,
	plugins: ['prettier-plugin-tailwindcss'],
	tailwindStylesheet: './src/app/globals.css'
};

export default config;
