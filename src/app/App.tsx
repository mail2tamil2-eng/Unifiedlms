import { RouterProvider } from 'react-router';
import { SessionProvider } from '@/platform/auth/SessionProvider';
import { router } from './router';

export function App() {
  return (
    <SessionProvider>
      <RouterProvider router={router} />
    </SessionProvider>
  );
}
