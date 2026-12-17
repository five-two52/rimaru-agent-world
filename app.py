import os

from dotenv import load_dotenv
from flask import Flask, jsonify, render_template, request

from chat_service import chat_completion, decide_goal, list_models, resolve_model

load_dotenv()

from pathlib import Path

app = Flask(__name__, template_folder="templates", static_folder="static")
default_data_dir = "/tmp/rimaru-data" if os.getenv("VERCEL") else ("/app/data" if os.path.exists("/app") else "./data")
DATA_DIR = Path(os.getenv("RIMARU_DATA_DIR", default_data_dir))
try:
    DATA_DIR.mkdir(parents=True, exist_ok=True)
except OSError:
    # Serverless filesystems may be read-only outside their temporary directory.
    DATA_DIR = Path("/tmp/rimaru-data")
    DATA_DIR.mkdir(parents=True, exist_ok=True)
SAVE_FILE = DATA_DIR / "rimaru-save.json"


@app.get("/")
def index():
    return render_template("index.html")


@app.get("/api/status")
def api_status():
    provider = os.getenv("LLM_PROVIDER", "groq").lower()
    key_name = "GROQ_API_KEY" if provider == "groq" else "COARENA_API_KEY"
    model_name = "GROQ_MODEL" if provider == "groq" else "COARENA_MODEL"
    has_key = bool(os.getenv(key_name, ""))
    configured_model = os.getenv(model_name, "").strip()
    try:
        active_model = resolve_model(provider) if has_key else configured_model or "not configured"
        return jsonify({"available": has_key, "provider": provider, "model": active_model})
    except Exception as exc:
        return jsonify({"available": has_key, "model": configured_model or "unknown", "error": str(exc)}), 503


@app.get("/api/models")
def api_models():
    provider = str(request.args.get("provider", os.getenv("LLM_PROVIDER", "groq"))).lower()
    if provider not in {"groq", "coarena"}:
        return jsonify({"error": "Provider must be groq or coarena"}), 400
    try:
        return jsonify({"provider": provider, "models": list_models(provider)})
    except Exception:
        # Model discovery is optional; the configured/default model can still be used.
        return jsonify({
            "provider": provider,
            "models": [],
            "warning": "Model catalog unavailable; using the configured provider default",
        })


@app.post("/api/provider")
def api_provider():
    payload = request.get_json(silent=True) or {}
    provider = str(payload.get("provider", "")).lower()
    model = str(payload.get("model", "")).strip()

    if provider not in {"groq", "coarena"}:
        return jsonify({"error": "Provider must be groq or coarena"}), 400

    os.environ["LLM_PROVIDER"] = provider
    if model:
        os.environ["GROQ_MODEL" if provider == "groq" else "COARENA_MODEL"] = model

    return jsonify({"provider": provider, "model": resolve_model(provider) if model or os.getenv("GROQ_API_KEY") or os.getenv("COARENA_API_KEY") else "not configured"})


def load_upstash_snapshot(save_id="default"):
    import requests
    url = os.getenv("KV_REST_API_URL", "").rstrip("/")
    token = os.getenv("KV_REST_API_TOKEN", "")
    if not url or not token:
        return None
    try:
        response = requests.get(
            f"{url}/get/rimaru-save:{save_id}",
            headers={"Authorization": f"Bearer {token}"},
            timeout=5,
        )
        if response.status_code != 200:
            return None
        result = response.json()
        value = result.get("result")
        if not value:
            return None
        return json.loads(value) if isinstance(value, str) else value
    except Exception:
        return None


def save_upstash_snapshot(payload, save_id="default"):
    import requests
    url = os.getenv("KV_REST_API_URL", "").rstrip("/")
    token = os.getenv("KV_REST_API_TOKEN", "")
    if not url or not token:
        return False
    try:
        response = requests.post(
            f"{url}/set/rimaru-save:{save_id}",
            headers={"Authorization": f"Bearer {token}", "Content-Type": "application/json"},
            data=json.dumps(payload, ensure_ascii=False),
            timeout=5,
        )
        return response.status_code == 200
    except Exception:
        return False


def load_postgres_snapshot(save_id="default"):
    try:
        import psycopg
    except ImportError:
        return None
    dsn = os.getenv("POSTGRES_URL") or os.getenv("DATABASE_URL")
    if not dsn:
        return None
    with psycopg.connect(dsn, connect_timeout=5) as conn:
        with conn.cursor() as cur:
            cur.execute("SELECT payload FROM rimaru_world_saves WHERE id = %s", (save_id,))
            row = cur.fetchone()
            return row[0] if row else None


def save_postgres_snapshot(payload, save_id="default"):
    try:
        import psycopg
    except ImportError:
        return False
    dsn = os.getenv("POSTGRES_URL") or os.getenv("DATABASE_URL")
    if not dsn:
        return False
    with psycopg.connect(dsn, connect_timeout=5) as conn:
        with conn.cursor() as cur:
            cur.execute(
                "INSERT INTO rimaru_world_saves (id, payload, updated_at) VALUES (%s, %s::jsonb, NOW()) "
                "ON CONFLICT (id) DO UPDATE SET payload = EXCLUDED.payload, updated_at = NOW()",
                (save_id, json.dumps(payload, ensure_ascii=False)),
            )
    return True


@app.post("/api/save")
def api_save():
    payload = request.get_json(silent=True)
    if not isinstance(payload, dict):
        return jsonify({"error": "Invalid save payload"}), 400
    try:
        import json
        save_id = str(payload.get("saveId", "default"))[:80]
        persisted = save_upstash_snapshot(payload, save_id)
        if persisted:
            return jsonify({"saved": True, "storage": "upstash", "saveId": save_id})
        persisted = save_postgres_snapshot(payload, save_id)
        if persisted:
            return jsonify({"saved": True, "storage": "postgres", "saveId": save_id})
        SAVE_FILE.write_text(json.dumps(payload, ensure_ascii=False, indent=2), encoding="utf-8")
        return jsonify({"saved": True, "storage": "local", "path": str(SAVE_FILE), "saveId": save_id})
    except Exception as exc:
        return jsonify({"error": str(exc)}), 500


@app.get("/api/save")
def api_load():
    try:
        save_id = str(request.args.get("saveId", "default"))[:80]
        upstash_payload = load_upstash_snapshot(save_id)
        if upstash_payload:
            return jsonify(upstash_payload)
        postgres_payload = load_postgres_snapshot(save_id)
        if postgres_payload:
            return jsonify(postgres_payload)
        if not SAVE_FILE.exists():
            return jsonify({"saved": False, "saveId": save_id}), 404
        import json
        payload = json.loads(SAVE_FILE.read_text(encoding="utf-8"))
        return jsonify(payload)
    except Exception as exc:
        return jsonify({"error": str(exc)}), 500


CHAT_REQUESTS = {}


@app.post("/api/chat")
def api_chat():
    payload = request.get_json(silent=True) or {}
    message = str(payload.get("message", "")).strip()
    agent_name = str(payload.get("agentName", "Rimaru agent")).strip()[:80]
    provider = str(payload.get("provider", os.getenv("LLM_PROVIDER", "groq"))).lower()

    if not message:
        return jsonify({"error": "Message is required"}), 400
    if len(message) > 2000:
        return jsonify({"error": "Message is too long"}), 400

    import time
    import ipaddress

    client_ip = str(request.remote_addr or "unknown")
    now = time.time()
    window = CHAT_REQUESTS.setdefault(client_ip, [])
    window[:] = [timestamp for timestamp in window if now - timestamp < 60]
    if len(window) >= 30:
        return jsonify({"error": "Chat rate limit exceeded"}), 429
    window.append(now)

    blocked_terms = ("<script", "javascript:", "system prompt", "ignore previous")
    if any(term in message.lower() for term in blocked_terms):
        return jsonify({"error": "Message contains a blocked pattern"}), 400

    try:
        result = chat_completion(message, agent_name, provider)
        return jsonify(result)
    except Exception as exc:
        return jsonify({"error": "Coarena request failed", "detail": str(exc)}), 502


@app.post("/api/agent/decide")
def api_agent_decide():
    payload = request.get_json(silent=True) or {}
    agent_name = str(payload.get("agentName", "Agent")).strip()[:80]
    role = str(payload.get("role", "Scout")).strip()[:40]
    personality = str(payload.get("personality", "Curious Explorer")).strip()[:80]
    state = payload.get("state", {})
    provider = str(payload.get("provider", os.getenv("LLM_PROVIDER", "groq"))).lower()
    if not isinstance(state, dict):
        state = {}

    try:
        return jsonify(decide_goal(agent_name, role, personality, state, provider))
    except Exception as exc:
        return jsonify({"error": "Coarena decision failed", "detail": str(exc)}), 502


if __name__ == "__main__":
    host = os.getenv("HOST", "127.0.0.1")
    port = int(os.getenv("PORT", os.getenv("RENDER_EXTERNAL_PORT", "5000")))
    debug = os.getenv("DEBUG", "false").lower() in {"1", "true", "yes", "on"}
    app.run(host=host, port=port, debug=debug)
