// routes
import Router from './routes';
// theme
import ThemeProvider from './theme';
// components
import RtlLayout from './components/RtlLayout';
import ScrollToTop from './components/ScrollToTop';
import { ProgressBarStyle } from './components/ProgressBar';
import NotistackProvider from './components/NotistackProvider';
import ThemeColorPresets from './components/ThemeColorPresets';
import MotionLazyContainer from './components/animate/MotionLazyContainer';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { isConnectionError } from 'src/utils/axios';
import { ShoppingProvider } from './contexts/ShoppingContext';
import { Suspense } from 'react';
import PwaUpdatePrompt from './components/PwaUpdatePrompt';
import PwaStandaloneGuard from './components/PwaStandaloneGuard';

// ----------------------------------------------------------------------
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: (failureCount, error) => !isConnectionError(error) && failureCount < 3,
    },
  },
});

export default function App() {
  return (
    <Suspense fallback={null}>
      <QueryClientProvider client={queryClient}>
        <ThemeProvider>
          <ThemeColorPresets>
            <RtlLayout>
              <NotistackProvider>
                <MotionLazyContainer>
                  <ProgressBarStyle />
                  <ScrollToTop />
                  <ShoppingProvider>
                    <PwaUpdatePrompt />
                    <PwaStandaloneGuard>
                      <Router />
                    </PwaStandaloneGuard>
                  </ShoppingProvider>
                </MotionLazyContainer>
              </NotistackProvider>
            </RtlLayout>
          </ThemeColorPresets>
        </ThemeProvider>
      </QueryClientProvider>
    </Suspense>
  );
}
