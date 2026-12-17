# Upstash Redis / KV Setup

Add these environment variables to Vercel:

- `KV_REST_API_URL=https://suitable-basilisk-123678.upstash.io`
- `KV_REST_API_TOKEN=<your-new-rotated-token>`

Then redeploy. The app writes snapshots to `rimaru-save:<saveId>` and reads the same key first.

The `/api/save` endpoint falls back to Postgres or local storage if Upstash is unavailable.

## Verify the active backend

Open `GET /api/storage` on the deployment. It reports `backend`, `configured`, `durable`, `serverless`, and the last save (`lastSave.backend`). The HUD badge next to `Share Room` shows the same state:

- `Saves: Upstash` / `Saves: Postgres` — durable
- `Saves: Ephemeral` — using `/tmp` or the local file; data can be lost on restart/redeploy

You can also test a write directly:

```bash
curl -X POST "https://<your-host>/api/save?saveId=storage-check" \
  -H "Content-Type: application/json" \
  -d '{"saveId":"storage-check","ok":true}'
# expect: {"saved":true,"storage":"upstash","durable":true,...}
```

If Upstash/Postgres is configured but the response still says `storage: "local"`, the credentials or network are failing and the badge tooltip will say so.
