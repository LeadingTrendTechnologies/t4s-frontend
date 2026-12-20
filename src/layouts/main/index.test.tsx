import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router';
import 'src/test/registerMocks';
import { vi } from 'vitest';
import MainLayout from './index';

const standaloneState = vi.hoisted(() => ({
  standalone: false,
}));

vi.mock('src/utils/pwaDisplay', async () => {
  const actual = await vi.importActual<typeof import('src/utils/pwaDisplay')>('src/utils/pwaDisplay');
  return {
    ...actual,
    isStandaloneDisplay: () => standaloneState.standalone,
  };
});

vi.mock('./MainHeader', () => ({
  default: () => <div>header</div>,
}));

vi.mock('./MainFooter', () => ({
  default: () => <div>footer</div>,
}));

const renderLayout = (path = '/login') =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route element={<MainLayout />}>
          <Route path="login" element={<div>login</div>} />
          <Route path="faqs" element={<div>faqs</div>} />
        </Route>
      </Routes>
    </MemoryRouter>
  );

describe('MainLayout', () => {
  beforeEach(() => {
    standaloneState.standalone = false;
    vi.stubGlobal(
      'ResizeObserver',
      class {
        observe() {}
        unobserve() {}
        disconnect() {}
      }
    );
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('MainLayout_browserVisit_showsCookieConsent', () => {
    renderLayout();

    expect(screen.getByRole('complementary', { name: 'notice' })).toBeInTheDocument();
  });

  it('MainLayout_standalone_hidesCookieConsent', () => {
    standaloneState.standalone = true;

    renderLayout();

    expect(screen.queryByRole('complementary', { name: 'notice' })).not.toBeInTheDocument();
  });
});
