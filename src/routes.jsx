import { useEffect } from 'react';
import { Outlet, useLocation } from 'react-router';
import Link from '@/components/Link';
import AdminLayout from '@/layouts/AdminLayout';
import AuthLayout from '@/layouts/AuthLayout';
import SiteLayout from '@/layouts/SiteLayout';
import { RedirectIfAuthenticated, RequireAuth } from '@/lib/auth';
import { useDocumentTitle } from '@/lib/useDocumentTitle';
import Login from '@/pages/Admin/Auth/Login';
import Dashboard from '@/pages/Admin/Dashboard';
import DeviceIndex from '@/pages/Admin/Devices/Index';
import DeviceShow from '@/pages/Admin/Devices/Show';
import LocationIndex from '@/pages/Admin/Locations/Index';
import LocationShow from '@/pages/Admin/Locations/Show';
import Home from '@/pages/Site/Home';
import Location from '@/pages/Site/Location';

/** Scroll to the top on navigation, or to the #anchor when one is present. */
function ScrollManager() {
    const { pathname, hash } = useLocation();

    useEffect(() => {
        if (hash) {
            document.getElementById(hash.slice(1))?.scrollIntoView();
        } else {
            window.scrollTo(0, 0);
        }
    }, [pathname, hash]);

    return null;
}

function NotFound() {
    useDocumentTitle('Page not found');

    return (
        <div className="mx-auto max-w-xl px-4 py-24 text-center">
            <p className="text-sm font-semibold text-brand">404</p>
            <h1 className="mt-2 text-2xl font-bold text-site-ink">Page not found</h1>
            <Link href="/" className="mt-6 inline-block rounded-xl bg-brand px-5 py-2.5 text-sm font-bold text-white hover:bg-brand-dark">
                Back to all stations
            </Link>
        </div>
    );
}

function Root({ children }) {
    return (
        <>
            <ScrollManager />
            {children ?? <Outlet />}
        </>
    );
}

export const routes = [
    {
        element: (
            <Root>
                <SiteLayout />
            </Root>
        ),
        children: [
            { path: '/', element: <Home /> },
            { path: '/air-quality/:id', element: <Location /> },
            { path: '*', element: <NotFound /> },
        ],
    },
    {
        path: '/admin',
        element: <Root />,
        children: [
            {
                element: <RedirectIfAuthenticated />,
                children: [{ element: <AuthLayout />, children: [{ path: 'login', element: <Login /> }] }],
            },
            {
                element: <RequireAuth />,
                children: [
                    {
                        element: <AdminLayout />,
                        children: [
                            { index: true, element: <Dashboard /> },
                            { path: 'locations', element: <LocationIndex /> },
                            { path: 'locations/:id', element: <LocationShow /> },
                            { path: 'devices', element: <DeviceIndex /> },
                            { path: 'devices/:uuid', element: <DeviceShow /> },
                        ],
                    },
                ],
            },
        ],
    },
];
