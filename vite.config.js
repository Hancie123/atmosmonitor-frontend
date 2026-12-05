import { fileURLToPath, URL } from 'node:url';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig, loadEnv } from 'vite';

export default defineConfig(({ mode }) => {
    const env = loadEnv(mode, process.cwd(), '');
    // Laravel backend (php artisan serve) or the microservice gateway.
    const backend = env.BACKEND_URL || 'http://localhost:8000';

    // Same-origin proxy: the browser only talks to the Vite server, so Sanctum's
    // session and XSRF cookies work exactly as they do behind the gateway in production.
    const proxy = Object.fromEntries(['/api', '/sanctum', '/up', '/health'].map((path) => [path, { target: backend, changeOrigin: false }]));

    return {
        plugins: [react(), tailwindcss()],
        resolve: {
            alias: {
                '@': fileURLToPath(new URL('./src', import.meta.url)),
            },
        },
        server: { port: 5173, proxy },
        preview: { port: 4173, proxy },
    };
});
