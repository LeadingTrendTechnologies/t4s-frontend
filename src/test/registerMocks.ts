import { vi } from 'vitest';

const mocks = vi.hoisted(() => ({
  enqueueSnackbar: vi.fn(),
}));

export const enqueueSnackbar = mocks.enqueueSnackbar;

vi.mock('notistack', () => ({
  useSnackbar: () => ({
    enqueueSnackbar: mocks.enqueueSnackbar,
    closeSnackbar: vi.fn(),
  }),
}));

vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string) => key,
    i18n: { language: 'en' },
  }),
  Trans: ({ i18nKey }: { i18nKey: string }) => i18nKey,
  initReactI18next: { type: '3rdParty', init: () => undefined },
}));
