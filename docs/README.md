# SmartRide Documentation

This directory documents the SmartRide repository as inspected in the supplied project ZIP.
It describes the current code that was present at inspection time and clearly marks incomplete integrations.

## Documents
- `SETUP.md` — local development setup
- `ARCHITECTURE.md` — current application structure and request flow
- `BLUEPRINT.md` — product scope and planned capabilities
- `API.md` — registered API routers and API discovery
- `DATABASE.md` — PostgreSQL, PostGIS, Redis and migrations
- `DEPLOYMENT.md` — deployment guidance and pre-release checklist
- `SECURITY.md` — secrets, authentication and production security checklist
- `MOBILE.md` — Flutter client setup and current scope

## Source-of-truth rule
The running backend's OpenAPI document at `/docs` and the actual source code are authoritative.
Do not assume a feature is available just because it appears in the product blueprint.
