type Notify = (message: string) => void;

const DEDUPE_MS = 5000;

let notify: Notify | null = null;
let pendingMessage: string | null = null;
let lastNotified = { message: '', at: 0 };

export const setErrorNotifier = (next: Notify | null) => {
  notify = next;

  if (next && pendingMessage) {
    next(pendingMessage);
    pendingMessage = null;
  }
};

export const notifyError = (message: string) => {
  const now = Date.now();
  if (lastNotified.message === message && now - lastNotified.at < DEDUPE_MS) {
    return;
  }

  lastNotified = { message, at: now };

  if (notify) {
    notify(message);
    return;
  }

  pendingMessage = message;
};
