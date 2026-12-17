# Upstash Redis / KV Setup

Add these environment variables to Vercel:

- `KV_REST_API_URL=https://suitable-basilisk-123678.upstash.io`
- `KV_REST_API_TOKEN=<your-new-rotated-token>`

Then redeploy. The app writes snapshots to `rimaru-save:<saveId>` and reads the same key first.

The `/api/save` endpoint falls back to Postgres or local storage if Upstash is unavailable.
