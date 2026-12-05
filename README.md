# AtmosMonitor — Frontend

React single-page app for AtmosMonitor: the public air-quality website and the admin panel.
It talks to the Laravel backend only through its JSON API.

| Repository | Purpose |
|---|---|
| **atmosmonitor-frontend** (this) | React SPA, served as static files by nginx |
| [atmosmonitor](https://github.com/Hancie123/atmosmonitor) | Laravel backend: JSON API, admin auth, devices, AQI sync |
| [atmosmonitor-services](https://github.com/Hancie123/atmosmonitor-services) | NestJS microservices (ingestion, processor, alerts) and the API gateway |
| [atmosmonitor-infra](https://github.com/Hancie123/atmosmonitor-infra) | Kubernetes manifests for Azure Kubernetes Service (AKS), deploy workflow, full-stack Docker Compose, k6 load tests |
| [atmosmonitor-firmware](https://github.com/Hancie123/atmosmonitor-firmware) | ESP32 sensor-node firmware |

## Stack

- React 19, Vite 8, Tailwind CSS 4
- React Router (client-side routing) and TanStack Query (server state, caching, background refetch)
- Leaflet / react-leaflet for the station map

## How it talks to the backend

The SPA and the API are served from **the same site**:

```
browser ──▶ gateway ──┬─ /api/*, /sanctum/*, /up, /health ──▶ backend (Laravel)
                      ├─ /api/v1/telemetry, /api/v1/device ──▶ ingestion service
                      └─ everything else ─────────────────────▶ frontend (this app, nginx)
```

Admin sign-in therefore uses **Laravel Sanctum's cookie session**. There are no tokens in `localStorage`.

1. `GET /sanctum/csrf-cookie` sets the `XSRF-TOKEN` cookie.
2. `POST /api/v1/auth/login` with the `X-XSRF-TOKEN` header starts the session.

[src/lib/api.js](src/lib/api.js) does both automatically. It also retries once on `419` (expired CSRF token).

One-time device tokens returned on provisioning are kept **in memory only**: in React state, never in history or storage. They are cleared when you leave the device page.

## Run locally

```bash
cp .env.example .env
npm install
npm run dev            # http://localhost:5173
```

The Vite dev server proxies `/api`, `/sanctum`, `/up` and `/health` to `BACKEND_URL`:
- `http://localhost:8000` (`php artisan serve` in the backend repo);
- or the microservice gateway at `http://localhost:8080`.

The backend must list the dev origin as stateful:

```dotenv
# backend .env
SANCTUM_STATEFUL_DOMAINS=localhost:5173,localhost:8080
```

## Build and container

```bash
npm run build                                   # static files in dist/
docker build -t atmos-frontend .                # nginx-unprivileged on :8080, /healthz for probes
```

nginx serves fingerprinted assets with long-lived caching. `index.html` is sent with `no-cache`. Unknown paths fall back to `index.html` for client-side routing.

CI ([.github/workflows/ci.yml](.github/workflows/ci.yml)) builds on every push. On `main` and tags, it publishes `ghcr.io/<owner>/atmos-frontend`, which the infra repository deploys.

## Structure

```
src/
  main.jsx            QueryClient, FlashProvider, router
  routes.jsx          Route table and auth guards
  lib/api.js          fetch wrapper (XSRF, errors)
  lib/auth.jsx        useSession / useLogin / useLogout, RequireAuth
  lib/flash.jsx       In-memory flash messages and the one-time device token
  layouts/            Site, Admin, Auth layouts
  pages/              Site/* (public) and Admin/* (signed-in) pages
  components/         Shared UI (charts, map, cards, badges)
```
