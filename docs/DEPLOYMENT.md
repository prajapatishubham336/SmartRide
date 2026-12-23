# Deployment Guide

## Before deployment
- Complete backend and frontend tests.
- Verify all intended routers are registered.
- Verify route-based matching end-to-end.
- Remove demo-only actions and hardcoded sample data.
- Set production secrets outside source control.
- Use HTTPS for web and API.
- Restrict CORS to the real frontend origin.
- Use a managed PostgreSQL/PostGIS database and backups.
- Configure Redis only for features that actually use it.
- Configure logs, monitoring, alerting and error reporting.
- Test Android/iOS builds independently if shipping the Flutter app.

## Docker notes
The root `docker-compose.yml` in the inspected archive sets backend build context to `./backend`
and Dockerfile to `Dockerfile`. The archive contained a root-level `Dockerfile`, not `backend/Dockerfile`.
This mismatch must be fixed before `docker compose build backend`.

The companion ZIP includes `infrastructure/docker/backend.Dockerfile` as a candidate backend image file.
Copy it to `backend/Dockerfile` or adjust the Compose build configuration. Validate the resulting build.

The supplied root Compose file is development-oriented: it publishes database/Redis ports and mounts
backend source into the container. Do not use it unchanged as a production deployment.

## Suggested production topology
Internet -> HTTPS reverse proxy -> frontend and API services -> private database/Redis network.
Do not expose PostgreSQL or Redis to the public internet.

## Release checks
```bash
# Backend (from backend/)
pytest -q

# Frontend (from frontend/)
npm ci
npm run lint
npm run build
```
Also run `alembic upgrade head` against a staging database and test real flows in a browser and on physical devices.
