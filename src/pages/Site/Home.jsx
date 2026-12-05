import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { lazy, Suspense, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router';
import Link from '@/components/Link';
import QueryState from '@/components/QueryState';
import AqiHeroCard from '@/components/site/AqiHeroCard';
import AqiScaleSection from '@/components/site/AqiScaleSection';
import HealthTips from '@/components/site/HealthTips';
import HistoryChart from '@/components/site/HistoryChart';
import { Icon } from '@/components/site/Icons';
import PollutantCards from '@/components/site/PollutantCards';
import RankingTable from '@/components/site/RankingTable';
import { api } from '@/lib/api';
import { formatNumber } from '@/lib/format';
import { useDocumentTitle } from '@/lib/useDocumentTitle';

// Leaflet touches `window`, so load the map on the client only.
const StationMap = lazy(() => import('@/components/site/StationMap'));

function MapFrame({ children }) {
    const [mounted, setMounted] = useState(false);
    useEffect(() => setMounted(true), []);
    const fallback = <div className="h-full w-full animate-pulse bg-[#e8edf3]" />;

    return <div className="h-[340px] w-full sm:h-[420px]">{mounted ? <Suspense fallback={fallback}>{children}</Suspense> : fallback}</div>;
}

export default function Home() {
    const [searchParams, setSearchParams] = useSearchParams();
    const station = searchParams.get('station');

    const overview = useQuery({
        queryKey: ['site', 'overview', station],
        queryFn: () => api(station ? `/site/overview?station=${encodeURIComponent(station)}` : '/site/overview'),
        placeholderData: keepPreviousData,
    });
    // Weather comes from a slower upstream provider, so it loads after first paint.
    const weather = useQuery({ queryKey: ['site', 'weather'], queryFn: () => api('/site/weather').then((r) => r.data), staleTime: 10 * 60_000 });

    useDocumentTitle('Real-time Air Quality Index');

    if (!overview.data) {
        return <QueryState query={overview} />;
    }

    const select = (id) => setSearchParams({ station: String(id) }, { replace: true, preventScrollReset: true });

    return <HomeView {...overview.data} weather={weather.isError ? {} : weather.data} onSelect={select} />;
}

function HomeView({ locations, selectedId, selectedHistory, weather, network, onSelect }) {
    const station = locations.find((l) => l.id === selectedId);
    const markers = locations.map((l) => ({ id: l.id, name: l.name, latitude: l.latitude, longitude: l.longitude, us_aqi: l.latest_reading?.us_aqi ?? null }));

    const select = (id) => {
        if (id !== selectedId) onSelect(id);
    };

    return (
        <>
            {/* Map + overlapping live card */}
            <section className="relative">
                <MapFrame>
                    <StationMap stations={markers} selectedId={selectedId} onSelect={select} className="h-full" />
                </MapFrame>
                <div className="pointer-events-none absolute top-4 right-4 z-[500] hidden rounded-xl bg-white/90 px-4 py-2 text-xs font-semibold shadow ring-1 ring-site-line sm:block">
                    <span className="text-brand">{locations.length}</span> stations · <span className="text-brand">{network.sensors_online}</span> sensors online ·{' '}
                    <span className="text-brand">{formatNumber(network.readings_24h, 0)}</span> readings today
                </div>
            </section>

            <div className="relative z-10 mx-auto -mt-24 max-w-7xl px-4 sm:-mt-28 sm:px-6">
                <AqiHeroCard station={station} weather={weather?.[selectedId]} weatherLoading={weather === undefined} reportHref={station ? `/air-quality/${station.id}` : '/'} />
            </div>

            {station && (
                <div className="mx-auto mt-16 max-w-7xl space-y-16 px-4 sm:px-6">
                    <PollutantCards
                        pollutants={station.latest_reading?.pollutants}
                        stationName={station.name}
                        action={
                            <Link
                                href={`/air-quality/${station.id}`}
                                className="inline-flex items-center gap-2 rounded-xl border border-brand/40 px-4 py-2 text-sm font-semibold text-brand hover:bg-brand-soft"
                            >
                                View station report <Icon name="arrow" className="size-4" />
                            </Link>
                        }
                    />

                    <HistoryChart key={station.id} points={selectedHistory} stationName={station.name} timeZone={station.timezone} />

                    <HealthTips category={station.latest_reading?.category} stationName={station.name} />

                    <RankingTable stations={locations} selectedId={selectedId} onSelect={select} />

                    <AqiScaleSection />
                </div>
            )}
        </>
    );
}
