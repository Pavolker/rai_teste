# mini-db-test

Minimal backend to validate Railway -> Postgres connectivity.

## Deploy steps (Railway)
1) Create a new service from this folder.
2) Add env var `DATABASE_URL` (use Postgres Connection URL).
3) Deploy.

## Test
- `https://<your-service>.up.railway.app/health`
- `https://<your-service>.up.railway.app/db`

Expected:
- `/health` returns `dbUrlPresent: true` and host/port/db name.
- `/db` returns `{ ok: true, result: { ok: 1 } }`.
