# Database

## Technology
The supplied Compose configuration declares `postgis/postgis:16-3.4`.
The backend uses SQLAlchemy 2.x and Alembic. Redis 7 is declared as an additional service.

## Configuration
The root `.env.example` provides:
- `POSTGRES_DB`
- `POSTGRES_USER`
- `POSTGRES_PASSWORD`
- `DATABASE_URL`
- `REDIS_URL`

For Docker Compose, service hostnames are normally `db` and `redis`. For a backend running directly
on Windows, use a host-reachable database address such as `localhost` and the published port.

## Migrations
Alembic configuration is in `backend/alembic.ini` and uses:
```ini
script_location = migrations
```
Migration scripts are under `backend/migrations/versions/`.

Run from `backend/`:
```powershell
alembic current
alembic heads
alembic upgrade head
```

Before production:
- Back up the database.
- Review every pending migration.
- Test upgrade and rollback strategy on a staging copy.
- Never edit an already-applied migration in place.
- Verify spatial columns/indexes and route-point query performance.
