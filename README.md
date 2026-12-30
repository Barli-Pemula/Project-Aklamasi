# SAGARA

SAGARA (Sistem Analitik Geospasial untuk Arah Pariwisata Berkelanjutan) is a
demonstration decision-support interface for sustainable tourism governance in
Bali. It brings spatial distribution, environmental pressure, conservation
funding, community participation, and intervention review into one navigable
workspace.

## Run locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Useful checks:

```bash
npm run lint
npx tsc --noEmit
npm run build
```

## Routes

- `/` — welcome screen with a locally served Bali cultural photo; transitions to sign-in
- `/login` — demonstration sign-in with three roles and prefilled demo credentials
- `/dashboard` — executive overview
- `/dashboard/spatial` — interactive MapLibre map and destination details
- `/dashboard/equity` — regional comparison
- `/dashboard/ai` — evidence-labeled recommendations and policy scenario
- `/dashboard/environment` — environmental pressure indicators
- `/dashboard/pwa` — simulated funding and conservation programs
- `/dashboard/community` — local demonstration reports
- `/dashboard/interventions` — intervention workflow
- `/dashboard/impact` — SDG indicator framework
- `/dashboard/reports` — CSV exports
- `/dashboard/settings` — prototype preferences and system status

## Data and production readiness

The interface uses representative Bali locations and simulated analytical
values. It visibly labels demonstration mode and does not present demo values as
official government statistics, measured carrying capacity, guaranteed
simulation outcomes, or achieved SDG targets. The spatial module renders local
Bali district boundaries and demonstration destination points; it does not
depend on external map tiles or a map API.

Administrative boundaries are indicative data derived from Badan Informasi
Geospasial (BIG), processed in
[indonesia-admin-boundaries](https://github.com/dmxsan/indonesia-admin-boundaries/tree/51b860456c869ee00e5a524a23939bb406af6c88/processed-data/high-detail/02-provinces/with-districts).
The original GeoJSON is stored locally in `public/maps/bali-districts.geojson`.
BIG attribution is shown on the map. These boundaries are not a legal
administrative reference and remain subject to BIG's terms of use.

This prototype does not yet include Supabase, PostGIS, production persistent storage,
production authentication or role authorization, official data integrations,
or an external LLM. The sign-in and workflow controls are local demonstrations;
they do not approve policy or allocate funds. Deterministic recommendations are
served by `/api/recommendations`. Approving one adds a shared demo intervention;
community reports and intervention assignments/progress are shared across
modules and stored in this browser's local storage. The optional report
attachment stores only the filename, not the image. Do not enter personal data.

The welcome and sign-in screens use a locally stored Pexels photo by Pragyan
Bezbaruah (`public/balinese-welcome.webp`). The selected sign-in role is only a
demo persona; it does not enforce authorization.

The welcome photo requires no runtime image API. Do not use this prototype for
production decisions without implementing and validating the missing identity,
authorization, database, official data, and scientific measurement services.
