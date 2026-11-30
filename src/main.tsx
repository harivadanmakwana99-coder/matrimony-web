import { QueryClientProvider } from '@tanstack/react-query';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { RouterProvider } from 'react-router';
import './i18n';
import './index.css';
import { AuthProvider } from '@/features/auth/AuthProvider';
import { loadTranslationOverrides } from '@/i18n/overrides';
import { queryClient } from '@/lib/queryClient';
import { router } from './router';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <RouterProvider router={router} />
      </AuthProvider>
    </QueryClientProvider>
  </StrictMode>,
);

// Non-blocking: merge admin translation overrides once they arrive.
void loadTranslationOverrides();
