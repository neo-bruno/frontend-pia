import { precacheAndRoute } from "workbox-precaching";
import { clientsClaim } from "workbox-core";

// Mantiene la caché de archivos que genera Vite PWA.
precacheAndRoute(self.__WB_MANIFEST);

// Conserva el comportamiento de actualización automática.
self.skipWaiting();
clientsClaim();

// Recibe una notificación push.
self.addEventListener("push", (event) => {
	let data = {};

	try {
		data = event.data ? event.data.json() : {};
	} catch {
		data = {};
	}

	const title = data.title || "PIA";
	const options = {
		body: data.body || "Tienes una nueva notificación.",
		icon: "/icons/pia-192.png",
		data: {
			url: data.url || "/",
		},
	};

	event.waitUntil(self.registration.showNotification(title, options));
});

// Al tocar la notificación, abre la página indicada.
self.addEventListener("notificationclick", (event) => {
	event.notification.close();

	const url = event.notification.data?.url || "/";

	event.waitUntil(
		self.clients
			.matchAll({ type: "window", includeUncontrolled: true })
			.then((clients) => {
				for (const client of clients) {
					if ("focus" in client) {
						client.navigate(url);
						return client.focus();
					}
				}

				return self.clients.openWindow(url);
			}),
	);
});
