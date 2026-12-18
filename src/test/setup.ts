import { cleanup } from '@testing-library/react';
import * as matchers from '@testing-library/jest-dom/matchers';
import { createElement, forwardRef, type CSSProperties, type MouseEventHandler } from 'react';
import { vi } from 'vitest';

type IconMockProps = {
  icon?: unknown;
  width?: number | string;
  height?: number | string;
  color?: string;
  className?: string;
  style?: CSSProperties;
  onClick?: MouseEventHandler<HTMLSpanElement>;
  id?: string;
};

// Iconify loads icon data after mount and applies it from a timer. That timer can
// fire after Vitest tears down jsdom, which fails the run with "window is not
// defined" even when every test passed. Tests do not cover icon loading.
vi.mock('@iconify/react', () => ({
  Icon: forwardRef<HTMLSpanElement, IconMockProps>(function Icon(
    { icon, width, height, color, className, style, onClick, id },
    ref
  ) {
    return createElement('span', {
      ref,
      id,
      className,
      onClick,
      'aria-hidden': true,
      'data-icon': typeof icon === 'string' ? icon : undefined,
      style: {
        display: 'inline-block',
        width,
        height,
        color,
        ...style,
      },
    });
  }),
}));

expect.extend(matchers);

Object.defineProperty(window, 'matchMedia', {
  writable: true,
  value: (query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: () => undefined,
    removeListener: () => undefined,
    addEventListener: () => undefined,
    removeEventListener: () => undefined,
    dispatchEvent: () => false,
  }),
});

afterEach(() => {
  cleanup();
  localStorage.clear();
});
