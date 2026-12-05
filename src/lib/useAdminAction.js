import { useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { useFlash } from '@/lib/flash';

/**
 * Mutation for admin actions: calls the API, shows the server's message as a
 * flash, keeps any one-time device token in memory and refreshes admin data.
 *
 * @param {{ onSuccess?: (data: any) => void, removes?: unknown[] }} [options]
 *   `removes` drops a query (e.g. a deleted record) before admin data is refetched.
 */
export function useAdminAction({ onSuccess, removes } = {}) {
    const queryClient = useQueryClient();
    const { setFlash } = useFlash();

    return useMutation({
        mutationFn: ({ path, method = 'POST', body }) => api(path, { method, body }),
        onSuccess: (data) => {
            if (removes) {
                queryClient.removeQueries({ queryKey: removes, exact: true });
            }
            if (data?.message || data?.token) {
                setFlash({ success: data.message, deviceToken: data.token });
            }
            onSuccess?.(data);
            return queryClient.invalidateQueries({ queryKey: ['admin'] });
        },
        onError: (error) => {
            // Validation errors are shown next to the form fields instead.
            if (error.status !== 422) {
                setFlash({ error: error.message });
            }
        },
    });
}
