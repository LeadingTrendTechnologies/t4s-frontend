/// <reference lib="webworker" />
import { CacheableResponsePlugin } from 'workbox-cacheable-response';
import { ExpirationPlugin } from 'workbox-expiration';
import { precacheAndRoute } from 'workbox-precaching';
import { registerRoute } from 'workbox-routing';
import { CacheFirst } from 'workbox-strategies';

declare const self: ServiceWorkerGlobalScope;

precacheAndRoute(self.__WB_MANIFEST);

registerRoute(
  ({ url }) => /\/assets\/.*\.js$/.test(url.pathname),
  new CacheFirst({
    cacheName: 'js-chunks',
    plugins: [
      new ExpirationPlugin({
        maxEntries: 80,
        maxAgeSeconds: 60 * 60 * 24 * 30,
      }),
      new CacheableResponsePlugin({
        statuses: [200],
      }),
    ],
  })
);

self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    void self.skipWaiting();
  }
});

self.addEventListener('push', (event) => {
  const payload = readPushPayload(event.data);
  event.waitUntil(
    self.registration.showNotification(payload.title, {
      body: payload.body,
      icon: '/favicon/android-chrome-192x192.png',
      data: { url: payload.url },
    })
  );
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const rawUrl = typeof event.notification.data?.url === 'string' ? event.notification.data.url : '/admin';
  const url = new URL(rawUrl, self.location.origin).href;

  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(async (clients) => {
      for (const client of clients) {
        if (!('focus' in client)) {
          continue;
        }

        try {
          if ('navigate' in client) {
            await client.navigate(url);
          }
          return client.focus();
        } catch {
          // A window that cannot navigate should not swallow the contact link.
        }
      }

      return self.clients.openWindow(url);
    })
  );
});

function readPushPayload(data: PushMessageData | null) {
  const fallback = {
    title: 'Tools-4-Schools',
    body: '',
    url: '/admin',
  };

  if (!data) {
    return fallback;
  }

  try {
    const payload = data.json() as {
      title?: unknown;
      body?: unknown;
      url?: unknown;
      notification?: { title?: unknown; body?: unknown; navigate?: unknown };
    };
    const nested = payload.notification;
    const title =
      (typeof payload.title === 'string' && payload.title) ||
      (typeof nested?.title === 'string' && nested.title) ||
      fallback.title;
    const body =
      (typeof payload.body === 'string' && payload.body) ||
      (typeof nested?.body === 'string' ? nested.body : fallback.body);
    const url =
      (typeof payload.url === 'string' && payload.url) ||
      (typeof nested?.navigate === 'string' && nested.navigate) ||
      fallback.url;

    return { title, body, url };
  } catch {
    return {
      ...fallback,
      body: data.text(),
    };
  }
}
