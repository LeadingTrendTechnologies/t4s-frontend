import {
  deletePushSubscription,
  getPushPublicKey,
  getPushSubscription,
  savePushSubscription,
  updatePushSubscription,
  type PushPreferences,
} from 'src/api/push';

export type { PushPreferences };

export function isPushSupported() {
  return (
    typeof window !== 'undefined' &&
    'serviceWorker' in navigator &&
    'PushManager' in window &&
    'Notification' in window
  );
}

export async function getCurrentPushSubscription() {
  if (!isPushSupported()) {
    return null;
  }

  const registration = await navigator.serviceWorker.getRegistration();
  if (!registration) {
    return null;
  }

  return registration.pushManager.getSubscription();
}

export async function enablePushNotifications() {
  const permission = await Notification.requestPermission();
  if (permission !== 'granted') {
    return permission;
  }

  const { publicKey } = await getPushPublicKey();
  const registration = await navigator.serviceWorker.ready;
  const subscription = await registration.pushManager.subscribe({
    userVisibleOnly: true,
    applicationServerKey: urlBase64ToUint8Array(publicKey),
  });
  const json = subscription.toJSON();

  if (!json.endpoint || !json.keys?.p256dh || !json.keys?.auth) {
    throw new Error('Push subscription is missing keys');
  }

  await savePushSubscription({
    endpoint: json.endpoint,
    keys: {
      p256dh: json.keys.p256dh,
      auth: json.keys.auth,
    },
  });

  return permission;
}

export async function getPushPreferences(): Promise<PushPreferences> {
  const subscription = await getCurrentPushSubscription();
  if (!subscription) {
    throw new Error('This device is not subscribed to push notifications');
  }

  return getPushSubscription(subscription.endpoint);
}

export async function updatePushPreferences(flags: Partial<PushPreferences>) {
  const subscription = await getCurrentPushSubscription();
  if (!subscription) {
    throw new Error('This device is not subscribed to push notifications');
  }

  await updatePushSubscription({
    endpoint: subscription.endpoint,
    ...flags,
  });
}

export async function disablePushNotifications() {
  const subscription = await getCurrentPushSubscription();
  if (!subscription) {
    return;
  }

  await deletePushSubscription(subscription.endpoint);
  await subscription.unsubscribe();
}

export async function unsubscribeThisDevice() {
  try {
    await disablePushNotifications();
  } catch {
    // Logout should still finish if this device cannot reach the API.
  }
}

function urlBase64ToUint8Array(base64String: string) {
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
  const raw = window.atob(base64);
  const output = new Uint8Array(raw.length);

  for (let index = 0; index < raw.length; index += 1) {
    output[index] = raw.charCodeAt(index);
  }

  return output;
}
