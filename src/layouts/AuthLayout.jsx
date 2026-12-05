import { Outlet } from 'react-router';
import Link from '@/components/Link';
import Logo from '@/components/Logo';

const APP_NAME = import.meta.env.VITE_APP_NAME || 'AtmosMonitor';

export default function AuthLayout() {

    return (
        <div className="flex min-h-screen flex-col items-center justify-center bg-slate-100 px-4 py-12">
            <Link href="/" className="mb-8">
                <Logo name={APP_NAME} />
            </Link>
            <div className="w-full max-w-sm rounded-2xl bg-white p-8 shadow-sm ring-1 ring-slate-200">
                <Outlet />
            </div>
            <Link href="/" className="mt-6 text-sm text-slate-500 hover:text-slate-700">
                ← Back to website
            </Link>
        </div>
    );
}
