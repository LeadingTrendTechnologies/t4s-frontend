import { useEffect, useLayoutEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';

// Saved while the user is still on the page. Reading scrollY after a route
// change is too late: the next page is already mounted and the browser has
// clamped the scroll position.
const scrollPositions = new Map<string, number>();

function listPathFor(pathname: string): string | null {
  if (pathname === '/admin/inventory' || pathname.startsWith('/admin/inventory/')) {
    return '/admin/inventory/list';
  }
  if (pathname === '/admin/shopper' || pathname.startsWith('/admin/shopper/')) {
    return '/admin/shopper/list';
  }
  if (pathname === '/admin/transaction' || pathname.startsWith('/admin/transaction/')) {
    return '/admin/transaction/list';
  }
  if (pathname === '/admin/calendar' || pathname.startsWith('/admin/calendar/')) {
    return '/admin/calendar';
  }
  if (pathname === '/admin/reservation' || pathname.startsWith('/admin/reservation/')) {
    return '/admin/reservation';
  }
  if (pathname === '/reservation' || pathname.startsWith('/reserve/')) {
    return '/reservation';
  }
  return null;
}

function shouldRestoreScroll(from: string, to: string) {
  if (from === to) {
    return false;
  }

  const destinationList = listPathFor(to);
  return destinationList === to && listPathFor(from) === destinationList;
}

export default function ScrollToTop() {
  const { pathname } = useLocation();
  const pathnameRef = useRef(pathname);
  const previousPathname = useRef(pathname);
  const ignoreScroll = useRef(false);

  pathnameRef.current = pathname;

  useEffect(() => {
    const onScroll = () => {
      if (ignoreScroll.current) {
        return;
      }
      scrollPositions.set(pathnameRef.current, window.scrollY);
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useLayoutEffect(() => {
    const from = previousPathname.current;
    previousPathname.current = pathname;

    const saved = scrollPositions.get(pathname) ?? 0;
    if (!shouldRestoreScroll(from, pathname) || saved <= 0) {
      ignoreScroll.current = false;
      window.scrollTo(0, 0);
      return;
    }

    ignoreScroll.current = true;
    let stopped = false;
    let observer: ResizeObserver | null = null;
    let timeout = 0;

    const apply = () => {
      if (!stopped) {
        window.scrollTo(0, saved);
      }
    };

    const finish = () => {
      if (stopped) {
        return;
      }
      stopped = true;
      ignoreScroll.current = false;
      observer?.disconnect();
      window.clearTimeout(timeout);
      window.removeEventListener('wheel', finish, true);
      window.removeEventListener('touchmove', finish, true);
      window.removeEventListener('pointerdown', finish, true);
    };

    apply();

    const root = document.documentElement;
    observer = new ResizeObserver(() => {
      apply();
      const maxScroll = root.scrollHeight - window.innerHeight;
      if (maxScroll >= saved - 1) {
        finish();
      }
    });
    observer.observe(root);

    // Lists often paint a short loading state before the rows arrive.
    timeout = window.setTimeout(finish, 2000);
    window.addEventListener('wheel', finish, true);
    window.addEventListener('touchmove', finish, true);
    window.addEventListener('pointerdown', finish, true);

    return finish;
  }, [pathname]);

  return null;
}
