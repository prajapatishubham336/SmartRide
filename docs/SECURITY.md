# Security Checklist

## Secrets
- Never commit `.env`, `.env.local`, private keys, credentials or real payment secrets.
- Keep `.env.example` limited to placeholder values.
- Rotate any credential that was accidentally committed or shared.
- Use a long random `SECRET_KEY` in production.
- Store Razorpay secrets and Google credentials only in a secret manager/environment.

## API and sessions
- Enforce authentication and role-based authorization on every protected operation.
- Validate ownership for rides, bookings, vehicles, payments and documents.
- Use HTTPS in production.
- Apply rate limits to OTP and authentication endpoints.
- Do not log OTPs, access tokens, passwords or payment secrets in production.
- Set short-lived access tokens and a documented refresh/revocation strategy.

## Web/mobile
- Do not hardcode production API keys in client apps.
- Validate all inputs on the server.
- Avoid trusting role values supplied by a client; use the authenticated user's server-side role.
- Handle expired tokens and unauthorized responses safely.

## Operations
- Restrict database and Redis network access.
- Enable database backups and test restoration.
- Keep dependencies patched and scan dependencies before release.
- Configure CORS for exact production origins rather than wildcard origins with credentials.
