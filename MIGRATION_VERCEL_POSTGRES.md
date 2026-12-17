# Vercel Postgres Setup

1. In Vercel, open the project and create or link a Postgres database.
2. Add `POSTGRES_URL` to the project's environment variables.
3. Run the migration:

```sql
CREATE TABLE IF NOT EXISTS rimaru_world_saves (
  id TEXT PRIMARY KEY,
  payload JSONB NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
```

4. Redeploy the project.

The `/api/save` and `/api/save?saveId=default` endpoints automatically prefer Postgres. If no database is configured, they fall back to local or `/tmp` storage.
