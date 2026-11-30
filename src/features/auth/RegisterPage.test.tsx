import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { describe, expect, it, vi } from 'vitest';
import { AuthProvider } from './AuthProvider';
import { RegisterPage } from './pages/RegisterPage';

describe('RegisterPage', () => {
  it('renders in Gujarati by default and shows translated validation errors', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response('{}', { status: 401 })));
    const router = createMemoryRouter([{ path: '/', element: <RegisterPage /> }]);
    render(
      <QueryClientProvider client={new QueryClient()}>
        <AuthProvider>
          <RouterProvider router={router} />
        </AuthProvider>
      </QueryClientProvider>,
    );

    expect(screen.getByRole('heading', { name: 'નવું એકાઉન્ટ બનાવો' })).toBeInTheDocument();
    await userEvent.type(screen.getByLabelText('ઇમેઇલ સરનામું'), 'not-an-email');
    await userEvent.click(screen.getByRole('button', { name: 'મફત નોંધણી કરો' }));
    expect(await screen.findByText('માન્ય ઇમેઇલ સરનામું દાખલ કરો.')).toBeInTheDocument();
    expect(screen.getAllByText('આ માહિતી જરૂરી છે.').length).toBeGreaterThan(0);
    expect(screen.getByText('આગળ વધવા માટે નિયમો સ્વીકારવા જરૂરી છે.')).toBeInTheDocument();
    vi.unstubAllGlobals();
  });
});
