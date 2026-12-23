# SmartRide Architecture

## Current high-level design
- Web client: Next.js App Router, React and TypeScript in `frontend/`.
- API: FastAPI in `backend/app/`.
- Persistence: SQLAlchemy models and Alembic migrations in `backend/`.
- Database: PostgreSQL; the root Compose file uses the PostGIS image.
- Cache/service dependency: Redis is declared in the root Compose file.
- Mobile client: Flutter source under `mobile/` (the mobile ZIP delivered separately is a starter client).

## API composition
`backend/app/main.py` creates the FastAPI app, configures CORS and mounts `api_router` under
`settings.API_V1_PREFIX` (normally `/api/v1`).

The supplied `backend/app/api/router.py` registers:
- Health
- Users
- Authentication
- Vehicles
- Rides
- Bookings
- Payments
- Wallet

Other feature modules may exist in the repository but are not active unless included in the main API router.
Check `/docs` at runtime to see the routes actually registered.

## Main request flow
1. Client sends a request to the API base URL.
2. Protected endpoints require a bearer access token.
3. FastAPI dependencies validate the token and resolve the current user.
4. Services/repositories interact with SQLAlchemy models and the database.
5. The API returns JSON to the web or mobile client.

## Product workflow
A rider/vehicle owner publishes a trip route. Passengers search for rides that can serve their pickup/drop
locations along the published route. This route-based matching requirement is a core product requirement;
it must be tested end-to-end before declaring the platform complete.

## Boundaries and current gaps
- The API router registration is the definitive list of enabled API modules.
- A UI page is not proof that its action is backed by an API.
- Demo/local-state screens must be connected to persistent backend endpoints before production.
- Real-time tracking, notifications, maps, reviews, safety and admin workflows require independent
  verification of their backend routes, authorization and frontend integration.
