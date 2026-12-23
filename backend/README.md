# SmartRide

Project documentation.


# SmartRide

India-first ride-sharing platform.

## Applications

- Passenger application
- Rider application
- Admin dashboard
- Android and iOS mobile applications

## Technology

- Backend: Python FastAPI
- Database: PostgreSQL + PostGIS
- Cache: Redis
- Web: Next.js + TypeScript
- Mobile: Flutter
- Maps: Google Maps
- Payments: Razorpay

## Initial setup

1. Copy `.env.example` to `.env`.
2. Install Docker Desktop.
3. Start the backend infrastructure:

   docker compose up --build

4. Open API documentation:

   http://localhost:8000/docs

5. Health check:

   http://localhost:8000/api/v1/health

## Development

Backend documentation and API endpoints will be
implemented phase by phase.

Never commit your real `.env` credentials.
