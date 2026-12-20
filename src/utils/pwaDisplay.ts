export function isStandaloneDisplay() {
  if (typeof window === 'undefined') {
    return false;
  }

  const standaloneMedia = window.matchMedia('(display-mode: standalone)').matches;
  const iosStandalone = (navigator as Navigator & { standalone?: boolean }).standalone === true;
  return standaloneMedia || iosStandalone;
}

export function isIosDevice() {
  if (typeof navigator === 'undefined') {
    return false;
  }

  const ua = navigator.userAgent;
  const iPhoneOrIpad = /iphone|ipad|ipod/i.test(ua);
  const iPadOs = navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1;
  return iPhoneOrIpad || iPadOs;
}

const STANDALONE_LEGAL_PATHS = new Set([
  '/privacy-policy',
  '/terms-of-service',
  '/refund-policy',
  '/cookie-policy',
  '/data-deletion',
]);

const STANDALONE_SHOP_PATHS = new Set(['/shop', '/checkout-success']);

const normalizePath = (pathname: string) => pathname.replace(/\/$/, '') || '/';

export function isStandaloneShopPath(pathname: string) {
  return STANDALONE_SHOP_PATHS.has(normalizePath(pathname));
}

export function isStandaloneAllowedPath(pathname: string) {
  const path = normalizePath(pathname);
  return (
    path === '/login' ||
    path === '/admin' ||
    path.startsWith('/admin/') ||
    STANDALONE_LEGAL_PATHS.has(path) ||
    STANDALONE_SHOP_PATHS.has(path)
  );
}

export function isShopTimerActive(timer: string | null) {
  if (!timer) {
    return false;
  }

  const deadline = new Date(timer).getTime();
  return !Number.isNaN(deadline) && deadline > Date.now();
}
