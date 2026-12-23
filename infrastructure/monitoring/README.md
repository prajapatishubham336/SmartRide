# Monitoring Checklist

No metrics exporter or monitoring stack was confirmed in the supplied source archive.
This folder intentionally documents checks rather than pretending Prometheus/Grafana is already configured.

Recommended production signals:
- API availability and latency (including `/` and the health route discovered in OpenAPI).
- HTTP 4xx/5xx rates.
- Database connection failures, query latency and storage.
- Redis availability and memory.
- Background job failures, if background workers are introduced.
- Payment provider failures and webhook verification failures.
- OTP delivery failures and unusual OTP request rates.

Recommended operations:
- Centralize structured logs; redact tokens, OTPs and secrets.
- Configure uptime alerts and error-rate alerts.
- Define backup schedules and test database restoration.
- Document incident contacts and rollback steps.
