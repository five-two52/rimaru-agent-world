import json
import os

from dotenv import load_dotenv
from flask import Flask, jsonify, render_template, request
from flask_socketio import SocketIO, emit, join_room, leave_room

from chat_service import chat_completion, decide_goal, list_models, resolve_model

load_dotenv()

from pathlib import Path

app = Flask(__name__, template_folder="templates", static_folder="static")
socketio = SocketIO(app, cors_allowed_origins="*", async_mode="threading")
default_data_dir = "/tmp/rimaru-data" if os.getenv("VERCEL") else ("/app/data" if os.path.exists("/app") else "./data")
DATA_DIR = Path(os.getenv("RIMARU_DATA_DIR", default_data_dir))
try:
    DATA_DIR.mkdir(parents=True, exist_ok=True)
except OSError:
    # Serverless filesystems may be read-only outside their temporary directory.
    DATA_DIR = Path("/tmp/rimaru-data")
    DATA_DIR.mkdir(parents=True, exist_ok=True)
SAVE_FILE = DATA_DIR / "rimaru-save.json"

LAST_SAVE_STORAGE = {"backend": None, "saveId": None, "at": None}


def _env_first(*names):
    for name in names:
        value = os.getenv(name, "").strip()
        if value:
            return value
    return ""


def upstash_config():
    # Accept both the Vercel KV names and the newer Upstash marketplace names.
    url = _env_first("KV_REST_API_URL", "UPSTASH_REDIS_REST_URL").rstrip("/")
    token = _env_first("KV_REST_API_TOKEN", "UPSTASH_REDIS_REST_TOKEN")
    return url, token


def postgres_dsn():
    return _env_first("POSTGRES_URL", "DATABASE_URL", "POSTGRES_PRISMA_URL")


def configured_storage_backend():
    url, token = upstash_config()
    if url.startswith("http") and token:
        return "upstash"
    if postgres_dsn():
        return "postgres"
    return "local"


def storage_backend():
    # Trust the last real save/load over configuration alone, so a broken
    # Upstash/Postgres connection never shows as durable in the UI.
    last = LAST_SAVE_STORAGE.get("backend")
    if last in {"upstash", "postgres", "local"}:
        return last
    return configured_storage_backend()


def record_storage(backend, save_id):
    LAST_SAVE_STORAGE.update({"backend": backend, "saveId": save_id, "at": time.time()})


def local_save_path(save_id):
    safe = re.sub(r"[^a-zA-Z0-9_-]", "_", str(save_id))[:60].strip("_") or "default"
    if safe == "default":
        return SAVE_FILE
    return DATA_DIR / f"rimaru-save-{safe}.json"


import re
import time

ROOM_ID_RE = re.compile(r"^[a-zA-Z0-9_-]{3,40}$")
BLOCKED_CHAT_TERMS = ("<script", "javascript:", "system prompt", "ignore previous")

# sid -> {roomId, userId, name, joinedAt}
SOCKET_SESSIONS = {}
# roomId -> {userId: {userId, name, joinedAt, lastSeen}}
ROOM_USERS = {}
# roomId -> {agentId: {...}}
ROOM_AGENT_STATES = {}
# sid -> [timestamps] for socket chat rate limiting
ROOM_CHAT_WINDOWS = {}
ROOM_AGENT_STATE_TTL = 30.0
ROOM_USER_TTL = 90.0


def _clean_room_id(payload):
    room_id = str((payload or {}).get("roomId", "")).strip()
    return room_id if ROOM_ID_RE.match(room_id) else ""


def _clean_name(value, fallback="Explorer"):
    name = re.sub(r"[\x00-\x1f<>]", "", str(value or "")).strip()
    return name[:40] or fallback


def _prune_room(room_id):
    now = time.time()
    users = ROOM_USERS.get(room_id)
    if users is not None:
        for user_id in [uid for uid, info in users.items() if now - info["lastSeen"] > ROOM_USER_TTL]:
            users.pop(user_id, None)
        if not users:
            ROOM_USERS.pop(room_id, None)
    states = ROOM_AGENT_STATES.get(room_id)
    if states is not None:
        for agent_id in [aid for aid, info in states.items() if now - info["at"] > ROOM_AGENT_STATE_TTL]:
            states.pop(agent_id, None)
        if not states:
            ROOM_AGENT_STATES.pop(room_id, None)


def _emit_presence(room_id):
    _prune_room(room_id)
    users = ROOM_USERS.get(room_id, {})
    emit(
        "room-presence",
        {"roomId": room_id, "users": [{k: v for k, v in info.items() if k not in {"lastSeen", "sid"}} for info in users.values()]},
        to=room_id,
    )


def _remove_socket_session(sid):
    session_info = SOCKET_SESSIONS.pop(sid, None)
    if not session_info:
        return
    room_id = session_info["roomId"]
    user_id = session_info["userId"]
    try:
        leave_room(room_id)
    except Exception:
        pass
    users = ROOM_USERS.get(room_id)
    if users and users.get(user_id, {}).get("sid") == sid:
        users.pop(user_id, None)
        _emit_presence(room_id)


@socketio.on("connect")
def socket_connect():
    emit("connected", {"status": "ok"})


@socketio.on("join-room")
def socket_join_room(payload):
    payload = payload or {}
    room_id = _clean_room_id(payload)
    if not room_id:
        emit("room-error", {"error": "Invalid room id"})
        return
    sid = request.sid
    if sid in SOCKET_SESSIONS and SOCKET_SESSIONS[sid]["roomId"] != room_id:
        _remove_socket_session(sid)
    user_id = re.sub(r"[^a-zA-Z0-9_-]", "", str(payload.get("userId") or sid))[:80] or sid
    now = time.time()
    join_room(room_id)
    SOCKET_SESSIONS[sid] = {"roomId": room_id, "userId": user_id, "joinedAt": now}
    users = ROOM_USERS.setdefault(room_id, {})
    users[user_id] = {
        "userId": user_id,
        "name": _clean_name(payload.get("name")),
        "joinedAt": users.get(user_id, {}).get("joinedAt", now),
        "lastSeen": now,
        "sid": sid,
    }
    _prune_room(room_id)
    states = ROOM_AGENT_STATES.get(room_id, {})
    emit("room-state", {"roomId": room_id, "agents": list(states.values())})
    _emit_presence(room_id)


@socketio.on("room-heartbeat")
def socket_room_heartbeat(payload):
    sid = request.sid
    session_info = SOCKET_SESSIONS.get(sid)
    if not session_info:
        return
    users = ROOM_USERS.get(session_info["roomId"], {})
    info = users.get(session_info["userId"])
    if info and info.get("sid") == sid:
        info["lastSeen"] = time.time()


@socketio.on("leave-room")
def socket_leave_room(payload):
    _remove_socket_session(request.sid)


@socketio.on("disconnect")
def socket_disconnect(*_args):
    _remove_socket_session(request.sid)
    ROOM_CHAT_WINDOWS.pop(request.sid, None)


@socketio.on("room-chat")
def socket_room_chat(payload):
    payload = payload or {}
    session_info = SOCKET_SESSIONS.get(request.sid)
    if not session_info:
        return
    room_id = session_info["roomId"]
    message = re.sub(r"[\x00-\x1f]", " ", str(payload.get("message", ""))).strip()[:500]
    if not message:
        return
    now = time.time()
    window = ROOM_CHAT_WINDOWS.setdefault(request.sid, [])
    window[:] = [ts for ts in window if now - ts < 10]
    if len(window) >= 8:
        emit("room-error", {"error": "You are sending messages too quickly"})
        return
    if any(term in message.lower() for term in BLOCKED_CHAT_TERMS):
        emit("room-error", {"error": "Message contains a blocked pattern"})
        return
    window.append(now)
    user = ROOM_USERS.get(room_id, {}).get(session_info["userId"], {})
    name = _clean_name(user.get("name", payload.get("name")))
    emit("room-chat", {"roomId": room_id, "userId": session_info["userId"], "name": name, "message": message, "at": now}, to=room_id)


@socketio.on("room-coord")
def socket_room_coord(payload):
    payload = payload or {}
    session_info = SOCKET_SESSIONS.get(request.sid)
    if not session_info:
        return
    room_id = session_info["roomId"]
    text = re.sub(r"[\x00-\x1f]", " ", str(payload.get("text", ""))).strip()[:500]
    if not text:
        return
    now = time.time()
    window = ROOM_CHAT_WINDOWS.setdefault(f"coord-sock:{request.sid}", [])
    window[:] = [ts for ts in window if now - ts < 10]
    if len(window) >= 20:
        emit("room-error", {"error": "You are sending messages too quickly"})
        return
    if any(term in text.lower() for term in BLOCKED_CHAT_TERMS):
        emit("room-error", {"error": "Message contains a blocked pattern"})
        return
    window.append(now)
    # Human posts use the authoritative room profile name; agent-authored posts
    # keep the agent's display name but are attributed to that agent id.
    agent_id = re.sub(r"[^a-zA-Z0-9_-]", "", str(payload.get("agentId") or ""))[:120]
    user = ROOM_USERS.get(room_id, {}).get(session_info["userId"], {})
    if agent_id:
        entry_user_id = f"agent:{agent_id}"
        name = _clean_name(payload.get("name"), user.get("name") or "Explorer")
    else:
        entry_user_id = session_info["userId"]
        name = _clean_name(user.get("name") or payload.get("name"), "Explorer")
    entry = publish_coord(room_id, entry_user_id, name, payload)
    if not entry:
        emit("room-error", {"error": "Live store unavailable"})
        return
    emit("room-coord", entry, to=room_id)


@socketio.on("agent-movement")
def socket_agent_movement(payload):
    payload = payload or {}
    session_info = SOCKET_SESSIONS.get(request.sid)
    if not session_info:
        return
    room_id = session_info["roomId"]
    agent_id = re.sub(r"[^a-zA-Z0-9_-]", "", str(payload.get("agentId", "")))[:80]
    if not agent_id:
        return
    try:
        x = max(-400.0, min(400.0, float(payload.get("x"))))
        z = max(-400.0, min(400.0, float(payload.get("z"))))
        heading = float(payload.get("heading", 0) or 0)
    except (TypeError, ValueError):
        return
    state = {
        "roomId": room_id,
        "agentId": agent_id,
        "userId": session_info["userId"],
        "x": round(x, 3),
        "z": round(z, 3),
        "heading": round(heading, 3),
        "goal": _clean_name(payload.get("goal"), "")[:40],
        "at": time.time(),
    }
    ROOM_AGENT_STATES.setdefault(room_id, {})[agent_id] = state
    emit("agent-movement", state, to=room_id, include_self=False)


@app.get("/api/room/<room_id>")
def api_room_info(room_id):
    if not ROOM_ID_RE.match(room_id):
        return jsonify({"error": "Invalid room id"}), 400
    _prune_room(room_id)
    save_meta = None
    save_backend = None
    try:
        payload, save_backend = read_snapshot(f"{room_id}-auto")
        save_meta = snapshot_meta(payload)
    except Exception:
        save_meta = None
    return jsonify({
        "roomId": room_id,
        "realtime": not os.getenv("VERCEL"),
        "users": [{k: v for k, v in info.items() if k not in {"lastSeen", "sid"}} for info in ROOM_USERS.get(room_id, {}).values()],
        "agentStates": list(ROOM_AGENT_STATES.get(room_id, {}).values()),
        "save": save_meta,
        "saveBackend": save_backend,
    })


@app.post("/api/room/<room_id>/presence")
def api_room_presence(room_id):
    if not ROOM_ID_RE.match(room_id):
        return jsonify({"error": "Invalid room id"}), 400
    payload = request.get_json(silent=True) or {}
    user_id = re.sub(r"[^a-zA-Z0-9_-]", "", str(payload.get("userId") or ""))[:80]
    if not user_id:
        return jsonify({"error": "userId is required"}), 400
    name = _clean_name(payload.get("name"), "Explorer")
    publish_presence(room_id, user_id, name)
    return jsonify({"ok": True})


@app.post("/api/room/<room_id>/agents")
def api_room_agents(room_id):
    if not ROOM_ID_RE.match(room_id):
        return jsonify({"error": "Invalid room id"}), 400
    payload = request.get_json(silent=True) or {}
    entries = payload.get("agents") if isinstance(payload, dict) else payload
    if not isinstance(entries, list):
        entries = [payload] if isinstance(payload, dict) else []
    published = 0
    for entry in entries[:40]:
        if not isinstance(entry, dict):
            continue
        agent_id = re.sub(r"[^a-zA-Z0-9_-]", "", str(entry.get("agentId") or ""))[:80]
        user_id = re.sub(r"[^a-zA-Z0-9_-]", "", str(entry.get("userId") or ""))[:80] or "anon"
        if not agent_id:
            continue
        try:
            x = max(-400.0, min(400.0, float(entry.get("x", 0))))
            z = max(-400.0, min(400.0, float(entry.get("z", 0))))
            heading = max(-6.2832, min(6.2832, float(entry.get("heading", 0) or 0)))
        except (TypeError, ValueError):
            continue
        publish_agent_state(room_id, agent_id, user_id, x, z, heading, entry.get("goal"))
        published += 1
    return jsonify({"ok": True, "count": published})


@app.post("/api/room/<room_id>/chat")
def api_room_chat(room_id):
    if not ROOM_ID_RE.match(room_id):
        return jsonify({"error": "Invalid room id"}), 400
    payload = request.get_json(silent=True) or {}
    user_id = re.sub(r"[^a-zA-Z0-9_-]", "", str(payload.get("userId") or ""))[:80]
    if not user_id:
        return jsonify({"error": "userId is required"}), 400
    name = _clean_name(payload.get("name"), "Explorer")
    message = re.sub(r"[\x00-\x1f]", " ", str(payload.get("message", ""))).strip()[:500]
    if not message:
        return jsonify({"error": "Message is required"}), 400
    if any(term in message.lower() for term in BLOCKED_CHAT_TERMS):
        return jsonify({"error": "Message contains a blocked pattern"}), 400
    now = time.time()
    window = ROOM_CHAT_WINDOWS.setdefault(f"chat:{room_id}:{user_id}", [])
    window[:] = [ts for ts in window if now - ts < 10]
    if len(window) >= 8:
        return jsonify({"error": "You are sending messages too quickly"}), 429
    window.append(now)
    publish_chat(room_id, user_id, name, message)
    return jsonify({"ok": True})


@app.post("/api/room/<room_id>/coord")
def api_room_coord(room_id):
    if not ROOM_ID_RE.match(room_id):
        return jsonify({"error": "Invalid room id"}), 400
    payload = request.get_json(silent=True) or {}
    user_id = re.sub(r"[^a-zA-Z0-9_:-]", "", str(payload.get("userId") or ""))[:120]
    if not user_id:
        return jsonify({"error": "userId is required"}), 400
    name = _clean_name(payload.get("name"), "Explorer")
    text = re.sub(r"[\x00-\x1f]", " ", str(payload.get("text", ""))).strip()[:500]
    if not text:
        return jsonify({"error": "Message is required"}), 400
    if any(term in text.lower() for term in BLOCKED_CHAT_TERMS):
        return jsonify({"error": "Message contains a blocked pattern"}), 400
    now = time.time()
    window = ROOM_CHAT_WINDOWS.setdefault(f"coord:{room_id}:{user_id}", [])
    window[:] = [ts for ts in window if now - ts < 10]
    if len(window) >= 20:
        return jsonify({"error": "You are sending messages too quickly"}), 429
    window.append(now)
    entry = publish_coord(room_id, user_id, name, payload)
    if not entry:
        return jsonify({"error": "Live store unavailable"}), 503
    return jsonify({"ok": True, "entry": entry})


@app.get("/api/room/<room_id>/live")
def api_room_live(room_id):
    if not ROOM_ID_RE.match(room_id):
        return jsonify({"error": "Invalid room id"}), 400
    return jsonify(read_room_live(room_id))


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
        return jsonify({
            "available": has_key,
            "provider": provider,
            "model": active_model,
            "realtime": not os.getenv("VERCEL"),
        })
    except Exception as exc:
        return jsonify({
            "available": has_key,
            "provider": provider,
            "model": configured_model or "unknown",
            "error": str(exc),
            "realtime": not os.getenv("VERCEL"),
        }), 503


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
    url, token = upstash_config()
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
    url, token = upstash_config()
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
    dsn = postgres_dsn()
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
    dsn = postgres_dsn()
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


def upstash_command(command, *args):
    import requests
    url, token = upstash_config()
    if not url or not token:
        return None
    try:
        payload = [command] + [a if isinstance(a, (int, float)) and not isinstance(a, bool) else str(a) for a in args]
        response = requests.post(
            url,
            headers={"Authorization": f"Bearer {token}", "Content-Type": "application/json"},
            json=payload,
            timeout=5,
        )
        if response.status_code != 200:
            return None
        body = response.json()
        if "error" in body:
            return None
        return body.get("result")
    except Exception:
        return None


def _ts(value):
    try:
        return float(value)
    except (TypeError, ValueError):
        return 0.0


def live_room_keys(room_id):
    base = f"rimaru-live:{room_id}"
    return f"{base}:presence", f"{base}:agents", f"{base}:chat"


def live_coord_key(room_id):
    return f"rimaru-live:{room_id}:coord"


def publish_presence(room_id, user_id, name):
    presence_key, _, _ = live_room_keys(room_id)
    entry = json.dumps({"userId": user_id, "name": name, "lastSeen": time.time()}, separators=(",", ":"))
    if upstash_command("HSET", presence_key, user_id, entry) is None:
        return False
    upstash_command("EXPIRE", presence_key, 120)
    return True


def publish_agent_state(room_id, agent_id, user_id, x, z, heading, goal):
    _, agents_key, _ = live_room_keys(room_id)
    entry = json.dumps({
        "agentId": agent_id,
        "userId": user_id,
        "x": round(x, 3),
        "z": round(z, 3),
        "heading": round(heading, 3),
        "goal": (goal or "")[:40],
        "at": time.time(),
    }, separators=(",", ":"))
    if upstash_command("HSET", agents_key, agent_id, entry) is None:
        return False
    upstash_command("EXPIRE", agents_key, 40)
    return True


def publish_chat(room_id, user_id, name, message):
    _, _, chat_key = live_room_keys(room_id)
    entry = json.dumps({
        "id": f"{int(time.time() * 1000)}-{user_id}-{os.urandom(4).hex()}",
        "roomId": room_id,
        "userId": user_id,
        "name": name,
        "message": message,
        "at": time.time(),
    }, separators=(",", ":"))
    if upstash_command("LPUSH", chat_key, entry) is None:
        return False
    upstash_command("LTRIM", chat_key, 0, 199)
    upstash_command("EXPIRE", chat_key, 600)
    return True


COORD_KINDS = {"team", "assign", "claim", "progress", "done", "review", "help"}
COORD_LIMIT = 200
COORD_TTL = 600


def _coord_number(value, low=-1000.0, high=1000.0):
    try:
        number = float(value)
    except (TypeError, ValueError):
        return None
    if number != number or number in (float("inf"), float("-inf")):
        return None
    return round(max(low, min(high, number)), 2)


def publish_coord(room_id, user_id, name, payload):
    coord_key = live_coord_key(room_id)
    kind = str(payload.get("kind") or "team")
    if kind not in COORD_KINDS:
        kind = "team"
    target_x = _coord_number(payload.get("targetX"))
    target_z = _coord_number(payload.get("targetZ"))
    if target_x is None or target_z is None:
        target_x = target_z = None
    entry = {
        "id": re.sub(r"[^a-zA-Z0-9_-]", "", str(payload.get("id") or ""))[:120]
        or f"{int(time.time() * 1000)}-{user_id}-{os.urandom(4).hex()}",
        "roomId": room_id,
        "userId": re.sub(r"[^a-zA-Z0-9_:-]", "", str(user_id))[:120],
        "name": _clean_name(name, "Explorer"),
        "kind": kind,
        "threadId": re.sub(r"[^a-zA-Z0-9_-]", "", str(payload.get("threadId") or ""))[:120],
        "agentId": re.sub(r"[^a-zA-Z0-9_-]", "", str(payload.get("agentId") or ""))[:120],
        "targetAgentId": re.sub(r"[^a-zA-Z0-9_-]", "", str(payload.get("targetAgentId") or ""))[:120],
        "text": re.sub(r"[\x00-\x1f]", " ", str(payload.get("text", ""))).strip()[:500],
        "targetX": target_x,
        "targetZ": target_z,
        "place": re.sub(r"[\x00-\x1f<>]", "", str(payload.get("place") or "")).strip()[:80],
        "phase": re.sub(r"[^a-z-]", "", str(payload.get("phase") or "").lower())[:20],
        "taskType": re.sub(r"[^a-z-]", "", str(payload.get("taskType") or "")).strip()[:20],
        "at": time.time(),
    }
    if not entry["text"]:
        return None
    if upstash_command("LPUSH", coord_key, json.dumps(entry, separators=(",", ":"))) is None:
        return None
    upstash_command("LTRIM", coord_key, 0, COORD_LIMIT - 1)
    upstash_command("EXPIRE", coord_key, COORD_TTL)
    return entry


def read_room_live(room_id):
    presence_key, agents_key, chat_key = live_room_keys(room_id)
    coord_key = live_coord_key(room_id)
    now = time.time()
    users = []
    raw_presence = upstash_command("HGETALL", presence_key)
    if isinstance(raw_presence, dict):
        raw_presence = [item for pair in raw_presence.items() for item in pair]
    if isinstance(raw_presence, list):
        for index in range(0, len(raw_presence) - 1, 2):
            try:
                entry = json.loads(raw_presence[index + 1])
            except (TypeError, ValueError):
                continue
            if not isinstance(entry, dict):
                continue
            if now - _ts(entry.get("lastSeen")) > 90:
                continue
            users.append({k: v for k, v in entry.items() if k != "lastSeen"})
    agent_states = []
    raw_agents = upstash_command("HGETALL", agents_key)
    if isinstance(raw_agents, dict):
        raw_agents = [item for pair in raw_agents.items() for item in pair]
    if isinstance(raw_agents, list):
        for index in range(0, len(raw_agents) - 1, 2):
            try:
                entry = json.loads(raw_agents[index + 1])
            except (TypeError, ValueError):
                continue
            if not isinstance(entry, dict):
                continue
            if now - _ts(entry.get("at")) > 30:
                continue
            agent_states.append(entry)
    chat = []
    raw_chat = upstash_command("LRANGE", chat_key, 0, 199)
    if isinstance(raw_chat, list):
        for value in raw_chat:
            try:
                entry = json.loads(value)
            except (TypeError, ValueError):
                continue
            if isinstance(entry, dict):
                chat.append(entry)
        chat.reverse()
    coord = []
    raw_coord = upstash_command("LRANGE", coord_key, 0, COORD_LIMIT - 1)
    if isinstance(raw_coord, list):
        for value in raw_coord:
            try:
                entry = json.loads(value)
            except (TypeError, ValueError):
                continue
            if isinstance(entry, dict):
                coord.append(entry)
        coord.reverse()
    return {"roomId": room_id, "users": users, "agentStates": agent_states, "chat": chat, "coord": coord}


def snapshot_meta(payload):
    """Small summary of a saved world for room listings and share panels."""
    if not isinstance(payload, dict):
        return None
    world = payload.get("world") if isinstance(payload.get("world"), dict) else {}
    agents = payload.get("agents") if isinstance(payload.get("agents"), list) else []
    artifacts = world.get("artifacts") if isinstance(world.get("artifacts"), dict) else {}
    work_stats = world.get("workStats") if isinstance(world.get("workStats"), dict) else {}
    working = 0
    for agent in agents:
        if isinstance(agent, dict) and isinstance(agent.get("mind"), dict) and agent["mind"].get("state") == "WORKING":
            working += 1
    return {
        "savedAt": payload.get("savedAt"),
        "token": payload.get("saveToken") or payload.get("savedAt"),
        "agents": len(agents),
        "working": working,
        "worldRadius": world.get("worldRadius"),
        "tasks": int(work_stats.get("tasks") or 0),
        "greetings": int(work_stats.get("greetings") or 0),
        "research": len(artifacts.get("research") or []),
        "code": len(artifacts.get("code") or []),
    }


def read_snapshot(save_id="default"):
    """Return (payload, backend) for a saved world, or (None, None)."""
    try:
        payload = load_upstash_snapshot(save_id)
        if payload:
            return payload, "upstash"
    except Exception:
        pass
    try:
        payload = load_postgres_snapshot(save_id)
        if payload:
            return payload, "postgres"
    except Exception:
        pass
    try:
        path = local_save_path(save_id)
        if path.exists():
            return json.loads(path.read_text(encoding="utf-8")), "local"
    except Exception:
        pass
    return None, None


@app.post("/api/save")
def api_save():
    payload = request.get_json(silent=True)
    if not isinstance(payload, dict):
        return jsonify({"error": "Invalid save payload"}), 400
    try:
        # The URL wins so room-scoped autosaves cannot collide on a body-level id.
        save_id = str(request.args.get("saveId") or payload.get("saveId") or "default")[:80]
        # Optimistic concurrency for shared rooms: when the client supplies baseToken
        # (even empty, meaning "I expect no save yet"), reject the write if someone
        # else saved the room in the meantime, so autosaves never clobber a newer world.
        if "baseToken" in request.args:
            base_token = str(request.args.get("baseToken") or "").strip()[:120]
            current, current_backend = read_snapshot(save_id)
            if current is not None:
                current_token = str(current.get("saveToken") or current.get("savedAt") or "")
                if current_token and current_token != base_token:
                    record_storage(current_backend or "local", save_id)
                    return jsonify({
                        "saved": False,
                        "conflict": True,
                        "saveId": save_id,
                        "save": snapshot_meta(current),
                        "storage": current_backend,
                        "durable": current_backend != "local",
                    }), 409
        if save_upstash_snapshot(payload, save_id):
            record_storage("upstash", save_id)
            return jsonify({"saved": True, "storage": "upstash", "durable": True, "saveId": save_id})
        if save_postgres_snapshot(payload, save_id):
            record_storage("postgres", save_id)
            return jsonify({"saved": True, "storage": "postgres", "durable": True, "saveId": save_id})
        path = local_save_path(save_id)
        path.write_text(json.dumps(payload, ensure_ascii=False, indent=2), encoding="utf-8")
        record_storage("local", save_id)
        return jsonify({
            "saved": True,
            "storage": "local",
            "durable": False,
            "path": str(path),
            "saveId": save_id,
        })
    except Exception as exc:
        return jsonify({"error": str(exc)}), 500


@app.get("/api/save")
def api_load():
    try:
        save_id = str(request.args.get("saveId", "default"))[:80]
        payload, backend = read_snapshot(save_id)
        if payload is None:
            return jsonify({"saved": False, "saveId": save_id}), 404
        if backend:
            record_storage(backend, save_id)
        return jsonify(payload)
    except Exception as exc:
        return jsonify({"error": str(exc)}), 500


@app.get("/api/storage")
def api_storage():
    backend = storage_backend()
    configured = configured_storage_backend()
    durable = backend != "local"
    if durable:
        hint = f"Durable saves via {backend}"
    else:
        hint = (
            "Saves currently use a temporary directory and can be lost on restart. "
            "Set KV_REST_API_URL + KV_REST_API_TOKEN (Upstash) or POSTGRES_URL in your host's environment."
        )
        if configured != "local":
            hint = f"{configured} is configured but the last save fell back to local storage. Check its credentials and connectivity."
    url, token = upstash_config()
    detected = {
        "KV_REST_API_URL": bool(os.getenv("KV_REST_API_URL", "").strip()),
        "KV_REST_API_TOKEN": bool(os.getenv("KV_REST_API_TOKEN", "").strip()),
        "UPSTASH_REDIS_REST_URL": bool(os.getenv("UPSTASH_REDIS_REST_URL", "").strip()),
        "UPSTASH_REDIS_REST_TOKEN": bool(os.getenv("UPSTASH_REDIS_REST_TOKEN", "").strip()),
        "POSTGRES_URL": bool(os.getenv("POSTGRES_URL", "").strip()),
        "DATABASE_URL": bool(os.getenv("DATABASE_URL", "").strip()),
    }
    return jsonify({
        "backend": backend,
        "configured": configured,
        "upstashUrlLooksValid": url.startswith("http"),
        "upstashTokenPresent": bool(token),
        "detectedEnv": detected,
        "durable": durable,
        "serverless": bool(os.getenv("VERCEL")),
        "lastSave": LAST_SAVE_STORAGE,
        "hint": hint,
    })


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

    now = time.time()
    if len(CHAT_REQUESTS) > 5000:
        for ip in [key for key, stamps in CHAT_REQUESTS.items() if not stamps or now - stamps[-1] > 120]:
            CHAT_REQUESTS.pop(ip, None)
    client_ip = str(request.remote_addr or "unknown")
    window = CHAT_REQUESTS.setdefault(client_ip, [])
    window[:] = [timestamp for timestamp in window if now - timestamp < 60]
    if len(window) >= 30:
        return jsonify({"error": "Chat rate limit exceeded"}), 429
    window.append(now)

    if any(term in message.lower() for term in BLOCKED_CHAT_TERMS):
        return jsonify({"error": "Message contains a blocked pattern"}), 400

    raw_history = payload.get("history")
    history = []
    if isinstance(raw_history, list):
        for item in raw_history[-8:]:
            if not isinstance(item, dict):
                continue
            role = "user" if str(item.get("role", "")).lower() in {"user", "human"} else "assistant"
            text = str(item.get("text", ""))[:400].strip()
            if text:
                history.append({"role": role, "text": text})
    raw_skills = payload.get("skills")
    skills = [str(s).strip()[:40] for s in raw_skills if isinstance(raw_skills, list) and isinstance(s, str) and s.strip()][:10]
    raw_memories = payload.get("memories")
    memories = [str(m).strip()[:160] for m in raw_memories if isinstance(raw_memories, list) and isinstance(m, str) and m.strip()][:5]
    try:
        relationship = max(-100, min(100, float(payload.get("relationship") or 0)))
    except (TypeError, ValueError):
        relationship = 0

    context = {
        "chat": True,
        "role": str(payload.get("role", "")).strip()[:40],
        "job": str(payload.get("job", "")).strip()[:80],
        "activity": str(payload.get("activity", "")).strip()[:80],
        "workingOn": str(payload.get("workingOn", "")).strip()[:120],
        "personality": str(payload.get("personality", "")).strip()[:80],
        "skills": skills,
        "memories": memories,
        "relationship": relationship,
        "history": history,
    }
    try:
        result = chat_completion(message, agent_name, provider, context=context)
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
    socketio.run(app, host=host, port=port, debug=debug, allow_unsafe_werkzeug=True)
