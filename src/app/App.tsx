import { useEffect } from 'react';
import { Toaster } from 'sonner';
import { useAuthStore } from '../stores/authStore';
import { AppRoutes } from './routes';

export function App() {
  const initialize = useAuthStore((state) => state.initialize);

  useEffect(() => {
    void initialize();
  }, [initialize]);

  return (
    <>
      <AppRoutes />
      <Toaster theme="dark" position="bottom-right" richColors />
    </>
  );
}