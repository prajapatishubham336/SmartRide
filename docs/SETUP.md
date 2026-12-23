# Local Setup

## Repository layout
The repository contains `backend/`, `frontend/`, `mobile/`, `docs/` and `infrastructure/`.
Run commands from the appropriate directory.

## Backend (Windows PowerShell)
```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
```

Create a development environment file from the root template:
```powershell
Copy-Item ..\.env.example ..\.env
```
Edit `.env` with local-only credentials. Do not commit `.env`.

The root Compose file currently expects a backend build context of `./backend` and a `backend/Dockerfile`.
The supplied archive had a Dockerfile at repository root instead. The companion infrastructure ZIP supplies
`infrastructure/docker/backend.Dockerfile`; either copy it to `backend/Dockerfile` or update Compose
before using the existing Compose configuration.

Start PostgreSQL/PostGIS and Redis using Docker Compose from the repository root:
```powershell
docker compose up -d db redis
```

Run migrations from `backend/`:
```powershell
alembic upgrade head
```

Start the API:
```powershell
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

Check:
- `http://127.0.0.1:8000/`
- `http://127.0.0.1:8000/docs`
- `http://127.0.0.1:8000/api/v1/health` (confirm the exact health route in OpenAPI)

## Frontend
In a second terminal:
```powershell
cd frontend
npm install
```
Create `frontend/.env.local`:
```env
NEXT_PUBLIC_API_URL=http://127.0.0.1:8000
```
Then:
```powershell
npm run dev
```
Open `http://localhost:3000`.

## Mobile
See `MOBILE.md`. Android emulator uses `10.0.2.2` to reach the host machine. A physical phone
must use the computer's LAN IP and both devices must be able to reach each other.

## Troubleshooting
- 401/403: obtain a valid token and check the role/permissions required by the endpoint.
- API unreachable from frontend: verify API URL, backend process, CORS and Windows Firewall.
- Database connection errors: compare `DATABASE_URL` with the actual DB host/port and credentials.
- Do not expose development services directly to the public internet.
