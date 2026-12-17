# VPS Deployment

1. Install Docker and Docker Compose on the VPS.
2. Copy this project directory to `/opt/rimaru`.
3. Copy `.env.example` to `.env` and replace secret values.
4. Run:

   docker compose up --build -d

5. Open port 5000 in the firewall, or place Nginx/Caddy in front.

### Upstash KV

Set `KV_REST_API_URL` and `KV_REST_API_TOKEN` in `.env`, then restart:

```bash
docker compose up --build -d
```

Rotate exposed API tokens before using them in production.

# Recommended reverse proxy

Expose the app through HTTPS on port 443 and proxy to `127.0.0.1:5000`.

Do not commit `.env` or API keys to Git.
