import { useQuery } from '@tanstack/react-query';
import { useNavigate, useParams } from 'react-router';
import ConfirmButton from '@/components/ConfirmButton';
import Link from '@/components/Link';
import LocationDetail from '@/components/LocationDetail';
import QueryState from '@/components/QueryState';
import { api } from '@/lib/api';
import { useFlash } from '@/lib/flash';
import { useAdminAction } from '@/lib/useAdminAction';
import { useDocumentTitle } from '@/lib/useDocumentTitle';

export default function Show() {
    const { id } = useParams();
    const detail = useQuery({ queryKey: ['admin', 'location', id], queryFn: () => api(`/admin/locations/${id}`) });
    const forecast = useQuery({ queryKey: ['site', 'location', id, 'forecast'], queryFn: () => api(`/site/locations/${id}/forecast`).then((r) => r.data) });

    useDocumentTitle(detail.data?.location.name ?? 'Location');

    if (!detail.data) {
        return <QueryState query={detail} backHref="/admin/locations" />;
    }

    return <ShowView {...detail.data} forecast={forecast.data} />;
}

function ShowView({ location, history, sensorHistory, forecast }) {
    const navigate = useNavigate();
    const { setFlash } = useFlash();
    const refreshAction = useAdminAction();
    const destroyAction = useAdminAction({
        removes: ['admin', 'location', String(location.id)],
        onSuccess: () => {
            setFlash({ success: `Stopped monitoring ${location.name}.` });
            navigate('/admin/locations');
        },
    });
    const busy = refreshAction.isPending;

    const refresh = () => refreshAction.mutate({ path: `/admin/locations/${location.id}/refresh` });

    const actions = (
        <>
            <a
                href={`/air-quality/${location.id}`}
                target="_blank"
                rel="noreferrer"
                className="rounded-lg bg-white px-3.5 py-2 text-sm font-medium text-slate-700 shadow-sm ring-1 ring-slate-300 ring-inset hover:bg-slate-50"
            >
                Public page ↗
            </a>
            <button
                type="button"
                onClick={refresh}
                disabled={busy}
                className="rounded-lg bg-sky-600 px-3.5 py-2 text-sm font-medium text-white shadow-sm hover:bg-sky-500 disabled:opacity-60"
            >
                {busy ? 'Refreshing…' : 'Refresh now'}
            </button>
            <ConfirmButton label="Stop monitoring" prompt="Delete all readings?" onConfirm={() => destroyAction.mutate({ path: `/admin/locations/${location.id}`, method: 'DELETE' })} />
        </>
    );

    return (
        <>
            <nav className="mb-4 text-sm">
                <Link href="/admin/locations" className="text-slate-500 hover:text-slate-700">
                    ← Locations
                </Link>
            </nav>

            <LocationDetail location={location} history={history} sensorHistory={sensorHistory} forecast={forecast} actions={actions} />
        </>
    );
}
