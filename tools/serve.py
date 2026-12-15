"""Local test server for "Say It Clearly", with the phone part. No PHP and no packages needed.

    python tools/serve.py          (from the app folder; the port is 8000, or pass another one)

It serves the app like `python -m http.server`, and it also answers live/api.php itself (the same
rules as the PHP file on the hosted site), so phones on the same Wi-Fi can join and send emails.
It prints the addresses to open. The state lives in memory: restart the server = new session.
"""
import json, os, re, socket, sys, threading, time, uuid
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import urlparse, parse_qs

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PORT = int(sys.argv[1]) if len(sys.argv) > 1 else 8000
LOCK = threading.Lock()


def blank():
    return {"rev": 1, "session": uuid.uuid4().hex[:8], "prompt": {"kind": "idle", "title": "The lesson starts soon"},
            "teams": ["Team A", "Team B", "Team C", "Team D"], "players": {}, "answers": {}, "reacts": [], "reactId": 0}


S = blank()


def strip_tags(t):
    return re.sub(r"<[^>]*>", "", str(t or ""))


def clean(t, n):
    return re.sub(r"\s+", " ", strip_tags(t)).strip()[:n]


class Fail(Exception):
    def __init__(self, msg, code=500):
        super().__init__(msg); self.code = code


def api(a, q, body):
    global S
    if a in ("poll", "results"):
        s = S
        if a == "poll":
            pid = q.get("pid", "")
            me = s["players"].get(pid) if pid else None
            p = s["prompt"]; qid = p.get("qid", "")
            mine = None
            if me and qid and pid in s["answers"].get(qid, {}):
                mine = s["answers"][qid][pid].get("c", True)
            return {"rev": s["rev"], "session": s["session"], "prompt": p, "teams": s["teams"], "me": me, "mine": mine,
                    "players": len(s["players"])}
        qid = q.get("qid", ""); since = int(float(q.get("since", 0) or 0))
        return {"rev": s["rev"], "session": s["session"], "players": s["players"],
                "answers": s["answers"].get(qid, {}) if qid else {},
                "reacts": [r for r in s["reacts"] if r["id"] > since], "reactId": s["reactId"]}

    with LOCK:
        s = S; res = {"ok": True}
        if a == "reset":
            S = s = blank()
            if body.get("teams"): s["teams"] = [clean(t, 24) for t in body["teams"][:8]]
            if body.get("prompt"): s["prompt"] = body["prompt"]
        elif a == "host":
            if "prompt" in body: s["prompt"] = body["prompt"]
            if body.get("teams"): s["teams"] = [clean(t, 24) for t in body["teams"][:8]]
        elif a == "join":
            name = clean(body.get("name", ""), 20)
            try: team = int(body.get("team", -1))
            except (TypeError, ValueError): team = -1
            if not name or team < 0 or team >= len(s["teams"]): raise Fail("Pick a name and a team", 400)
            if len(s["players"]) >= 300: raise Fail("The room is full", 400)
            pid = body.get("pid") or ""
            if not re.fullmatch(r"[a-z0-9]{6,16}", str(pid)): pid = uuid.uuid4().hex[:10]
            s["players"][pid] = {"name": name, "team": team}
            res = {"ok": True, "pid": pid, "session": s["session"]}
        elif a == "answer":
            pid = body.get("pid", ""); qid = body.get("qid", ""); p = s["prompt"]
            try: c = int(body.get("c", -1))
            except (TypeError, ValueError): c = -1
            if pid not in s["players"]: raise Fail("Join first", 400)
            if p.get("qid", "") != qid or not p.get("open"): raise Fail("This question is closed", 409)
            if c < 0 or c >= len(p.get("options") or []): raise Fail("Bad option", 400)
            ans = s["answers"].setdefault(qid, {})
            if p.get("kind") == "quiz" and pid in ans: return {"ok": True, "locked": True}
            ans[pid] = {"c": c, "t": round(time.time() * 1000), "team": s["players"][pid]["team"]}
        elif a == "submit":
            pid = body.get("pid", ""); qid = body.get("qid", ""); p = s["prompt"]
            if pid not in s["players"]: raise Fail("Join first", 400)
            if p.get("kind") != "write" or p.get("qid", "") != qid or not p.get("open"): raise Fail("This round is closed", 409)
            text = strip_tags(body.get("text", "")).replace("\r", "").strip()[:3000]
            if not text: raise Fail("Write your email first", 400)
            pl = s["players"][pid]
            s["answers"].setdefault(qid, {})[pid] = {"text": text, "t": round(time.time() * 1000), "team": pl["team"], "name": pl["name"]}
        elif a == "react":
            pid = body.get("pid", "")
            if pid not in s["players"]: raise Fail("Join first", 400)
            e = clean(body.get("e", ""), 8)
            if not e: raise Fail("No emoji", 400)
            s["reactId"] += 1
            pl = s["players"][pid]
            s["reacts"] = (s["reacts"] + [{"id": s["reactId"], "e": e, "team": pl["team"], "name": pl["name"]}])[-40:]
        else:
            raise Fail("Unknown action", 400)
        s["rev"] += 1
        return res


class Handler(SimpleHTTPRequestHandler):
    def __init__(self, *a, **k):
        super().__init__(*a, directory=ROOT, **k)

    def log_message(self, fmt, *args):  # keep the window readable: only show errors
        if not str(args[1] if len(args) > 1 else "").startswith(("2", "3")): super().log_message(fmt, *args)

    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        super().end_headers()

    def _api(self, method):
        u = urlparse(self.path)
        q = {k: v[0] for k, v in parse_qs(u.query).items()}
        body = {}
        if method == "POST":
            n = int(self.headers.get("Content-Length") or 0)
            try: body = json.loads(self.rfile.read(n) or b"{}") or {}
            except ValueError: body = {}
        try:
            out, code = api(q.get("a", "poll"), q, body if isinstance(body, dict) else {}), 200
        except Fail as e:
            out, code = {"error": str(e)}, e.code
        data = json.dumps(out, ensure_ascii=False).encode("utf-8")
        self.send_response(code)
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(data)))
        self.end_headers()
        self.wfile.write(data)

    def _is_api(self):
        return urlparse(self.path).path.endswith("/live/api.php")

    def do_OPTIONS(self):
        self.send_response(204)
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Headers", "Content-Type")
        self.send_header("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
        self.end_headers()

    def do_GET(self):
        if self._is_api(): return self._api("GET")
        return super().do_GET()

    def do_POST(self):
        if self._is_api(): return self._api("POST")
        self.send_error(405)


def lan_ip():
    s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
    try:
        s.connect(("10.255.255.255", 1))  # no traffic is sent; this only picks the network card
        return s.getsockname()[0]
    except OSError:
        return "127.0.0.1"
    finally:
        s.close()


if __name__ == "__main__":
    ip = lan_ip()
    srv = ThreadingHTTPServer(("0.0.0.0", PORT), Handler)
    print(f"""
  Say It Clearly: local server with phones
  ----------------------------------------
  Presenter (this PC):  http://{ip}:{PORT}/?live=http://{ip}:{PORT}/
  Test 'phone' here:    http://{ip}:{PORT}/join.html
  Real phones: same Wi-Fi, scan the QR code (press Q in the deck).
  Without phones:       http://localhost:{PORT}/   (works like before)

  Ctrl+C to stop.
""")
    try:
        srv.serve_forever()
    except KeyboardInterrupt:
        pass
