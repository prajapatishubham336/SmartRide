# API Reference

## API base
Default local API prefix: `/api/v1` (controlled by `API_V1_PREFIX`).

FastAPI interactive OpenAPI documentation:
- `http://127.0.0.1:8000/docs`
- `http://127.0.0.1:8000/openapi.json`

## Routers registered in the supplied source
The inspected `backend/app/api/router.py` includes:
| Router | Prefix | Tag |
|---|---|---|
| Health | root of API prefix | Health |
| Users | `/users` | Users |
| Authentication | `/auth` | Authentication |
| Vehicles | `/vehicles` | Vehicles |
| Rides | `/rides` | Rides |
| Bookings | `/bookings` | Bookings |
| Payments | `/payments` | Payments |
| Wallet | `/wallet` | Wallet |

Use `/docs` for exact methods, request schemas, response schemas and status codes. This document intentionally
does not invent endpoint contracts that are not established by the source.

## Authentication
Protected endpoints use bearer access tokens. In Swagger, use the Authorize control and supply the token
in the format requested by the OpenAPI security scheme.

## Known integration checks
- Confirm OTP request and verification request schemas from OpenAPI.
- Confirm `/auth/me`, `/rides/search`, `/rides/my`, `/bookings/my` and wallet routes against the live API.
- Confirm rider and passenger role restrictions.
- Confirm booking ownership, ride availability and payment state transitions.
- Confirm route-based pickup/drop matching using real route points, not just text origin/destination.

## Error handling
Clients should handle at least validation errors, 401/403 authorization errors, 404 missing resources,
409 conflicts and 5xx server failures. Exact response bodies are endpoint-specific.
