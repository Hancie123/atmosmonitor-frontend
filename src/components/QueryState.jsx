import { ApiError } from '@/lib/api';
import Link from '@/components/Link';

/**
 * Loading / error placeholder for a page whose data is still being fetched.
 */
export default function QueryState({ query, backHref = '/' }) {
    if (query.isPending) {
        return (
            <div className="mx-auto max-w-5xl animate-pulse space-y-4 px-4 py-10" aria-busy="true">
                <div className="h-8 w-1/3 rounded bg-slate-200" />
                <div className="h-40 rounded-xl bg-slate-200" />
                <div className="h-64 rounded-xl bg-slate-200" />
            </div>
        );
    }

    const notFound = query.error instanceof ApiError && query.error.status === 404;

    return (
        <div className="mx-auto max-w-xl px-4 py-20 text-center">
            <h1 className="text-xl font-semibold text-slate-900">{notFound ? 'Not found' : 'Something went wrong'}</h1>
            <p className="mt-2 text-sm text-slate-500">{notFound ? 'This page does not exist or was removed.' : 'The data could not be loaded. Please try again.'}</p>
            <div className="mt-6 flex justify-center gap-3 text-sm font-medium">
                {!notFound && (
                    <button type="button" onClick={() => query.refetch()} className="rounded-lg bg-sky-600 px-4 py-2 text-white hover:bg-sky-500">
                        Retry
                    </button>
                )}
                <Link href={backHref} className="rounded-lg px-4 py-2 text-slate-700 ring-1 ring-slate-300 hover:bg-slate-50">
                    Go back
                </Link>
            </div>
        </div>
    );
}
