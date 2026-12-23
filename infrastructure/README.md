# Infrastructure Assets

This folder contains deployment templates and helper scripts. They are not a substitute for environment-specific
review, secrets management or production hardening.

## Contents
- `docker/backend.Dockerfile` — backend image template compatible with the backend build context.
- `nginx/nginx.conf` — reverse-proxy template for frontend and API upstreams.
- `scripts/check-local.ps1` — basic local endpoint availability checks.
- `scripts/check-local.sh` — equivalent shell checks.
- `monitoring/README.md` — operational monitoring checklist.

## Important
The root Compose file from the supplied archive currently references `backend/Dockerfile`, which was absent.
See `docs/DEPLOYMENT.md` before building containers.
