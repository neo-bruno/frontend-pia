import { fileURLToPath, URL } from "node:url";

import { defineConfig } from "vite";
import vue from "@vitejs/plugin-vue";
import vuetify from "vite-plugin-vuetify";

export default defineConfig({
	plugins: [
		vue(),
		vuetify({
			autoImport: true,
		}),
	],

	resolve: {
		alias: {
			"@": fileURLToPath(new URL("./src", import.meta.url)),
		},
	},
});

// import { fileURLToPath, URL } from "node:url";

// import { defineConfig } from "vite";
// import vue from "@vitejs/plugin-vue";
// import vuetify from "vite-plugin-vuetify";
// import { VitePWA } from "vite-plugin-pwa";

// export default defineConfig({
// 	plugins: [
// 		vue(),

// 		vuetify({
// 			autoImport: true,
// 		}),

// 		VitePWA({
// 			registerType: "autoUpdate",
// 			strategies: "injectManifest",
// 			srcDir: "src",
// 			filename: "sw.js",

// 			manifest: {
// 				name: "PIA - Proyecto Itzel Adrian",
// 				short_name: "PIA",

// 				description:
// 					"Marketplace de negocios, servicios y profesionales de belleza y estética.",

// 				theme_color: "#009688",
// 				background_color: "#ffffff",

// 				display: "standalone",
// 				orientation: "portrait",

// 				start_url: "/",
// 				scope: "/",

// 				icons: [
// 					{
// 						src: "/icons/pia-192.png",
// 						sizes: "192x192",
// 						type: "image/png",
// 					},
// 					{
// 						src: "/icons/pia-512.png",
// 						sizes: "512x512",
// 						type: "image/png",
// 					},
// 					{
// 						src: "/icons/pia-maskable-192.png",
// 						sizes: "192x192",
// 						type: "image/png",
// 						purpose: "maskable",
// 					},
// 					{
// 						src: "/icons/pia-maskable-512.png",
// 						sizes: "512x512",
// 						type: "image/png",
// 						purpose: "maskable",
// 					},
// 				],
// 			},

// 			includeAssets: [
// 				"icons/favicon-16.png",
// 				"icons/favicon-32.png",
// 				"icons/apple-touch-icon.png",
// 			],

// 			injectManifest: {
// 				globPatterns: ["**/*.{js,css,html,ico,png,svg,woff2}"],
// 			},
// 		}),
// 	],

// 	resolve: {
// 		alias: {
// 			"@": fileURLToPath(new URL("./src", import.meta.url)),
// 		},
// 	},
// });