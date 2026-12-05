import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Navigate, Outlet, useLocation } from 'react-router';
import { api, ApiError } from '@/lib/api';

const AUTH_KEY = ['auth'];

async function fetchSession() {
    try {
        return await api('/auth/user');
    } catch (error) {
        if (error instanceof ApiError && error.status === 401) {
            return null;
        }
        throw error;
    }
}

/**
 * Current admin session: `{ user, app }` when signed in, `null` for guests.
 */
export function useSession() {
    return useQuery({ queryKey: AUTH_KEY, queryFn: fetchSession, staleTime: 5 * 60_000, retry: false });
}

export function useLogin() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (credentials) => api('/auth/login', { method: 'POST', body: credentials }),
        onSuccess: (session) => queryClient.setQueryData(AUTH_KEY, session),
    });
}

export function useLogout() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: () => api('/auth/logout', { method: 'POST' }),
        onSettled: () => {
            queryClient.removeQueries({ queryKey: ['admin'] });
            queryClient.setQueryData(AUTH_KEY, null);
        },
    });
}

/** Route guard for the admin area. */
export function RequireAuth() {
    const { data: session, isPending } = useSession();
    const location = useLocation();

    if (isPending) {
        return <div className="flex min-h-screen items-center justify-center text-sm text-slate-500">Loading…</div>;
    }

    if (!session) {
        return <Navigate to="/admin/login" replace state={{ from: location.pathname + location.search }} />;
    }

    return <Outlet />;
}

/** Route guard for the login page: signed-in admins go straight to the dashboard. */
export function RedirectIfAuthenticated() {
    const { data: session, isPending } = useSession();

    if (isPending) {
        return null;
    }

    return session ? <Navigate to="/admin" replace /> : <Outlet />;
}
