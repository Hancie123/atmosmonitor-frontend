import './app.css';

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { createRoot } from 'react-dom/client';
import { createBrowserRouter, RouterProvider } from 'react-router';
import { ApiError } from '@/lib/api';
import { FlashProvider } from '@/lib/flash';
import { routes } from '@/routes';

const queryClient = new QueryClient({
    defaultOptions: {
        queries: {
            staleTime: 30_000,
            refetchOnWindowFocus: false,
            // Client errors (404, 401, 422) will not change on retry.
            retry: (failureCount, error) => !(error instanceof ApiError && error.status < 500) && failureCount < 2,
        },
    },
});

const router = createBrowserRouter(routes);

createRoot(document.getElementById('root')).render(
    <QueryClientProvider client={queryClient}>
        <FlashProvider>
            <RouterProvider router={router} />
        </FlashProvider>
    </QueryClientProvider>,
);
