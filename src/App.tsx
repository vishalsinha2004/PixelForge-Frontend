import { useEffect } from 'react';
import { Toaster } from 'sonner';
import { AppRoutes } from './app/routes';
import { ErrorBoundary } from './components/common/ErrorBoundary';
import { useAuthStore } from './stores/authStore';

export function App() {
  const initialize = useAuthStore((s) => s.initialize);

  useEffect(() => {
    void initialize();
  }, [initialize]);

  return (
    <ErrorBoundary>
      <Toaster position="top-right" richColors theme="dark" />
      <AppRoutes />
    </ErrorBoundary>
  );
}

export default App;