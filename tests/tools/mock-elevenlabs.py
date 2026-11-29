# C10.5 test helper: a local stand-in for the two ElevenLabs history endpoints get-narration.pl uses.
#   python3 mock-elevenlabs.py RECORDINGS_JSON PORTFILE KEY [--skip N] [--mp3 FILE]
# Serves the recordings' texts as history (two pages, plus an older duplicate take and an unrelated voice), returns a tiny
# MP3-like file per item, and answers 401 unless the xi-api-key header equals KEY. Prints nothing; writes its port.
import sys, json, http.server, socketserver, urllib.parse
plan = json.load(open(sys.argv[1], encoding="utf-8"))["clips"]; KEY = sys.argv[3]
mp3 = open(sys.argv[sys.argv.index("--mp3") + 1], "rb").read() if "--mp3" in sys.argv else None
skip = int(sys.argv[sys.argv.index("--skip") + 1]) if "--skip" in sys.argv else 0
items = []
for i, c in enumerate(plan[skip:]):
    items.append({"history_item_id": f"h{i:04d}", "voice_id": c["voice"], "text": c["text"], "date_unix": 2000 + i, "model_id": c["model"]})
items.append({"history_item_id": "old0", "voice_id": plan[-1]["voice"], "text": plan[-1]["text"], "date_unix": 1})   # older take: never chosen
items.append({"history_item_id": "other", "voice_id": "someoneElse", "text": plan[0]["text"], "date_unix": 9999})  # other voice: ignored
seen = []
class H(http.server.BaseHTTPRequestHandler):
    def log_message(self, *a): pass
    def do_GET(self):
        if self.headers.get("xi-api-key") != KEY: self.send_response(401); self.end_headers(); return
        u = urllib.parse.urlparse(self.path); q = urllib.parse.parse_qs(u.query)
        if u.path == "/v1/history":
            after = q.get("start_after_history_item_id", [None])[0]
            start = 0 if not after else [x["history_item_id"] for x in items].index(after) + 1
            page = items[start:start + 250]
            body = json.dumps({"history": page, "has_more": start + 250 < len(items), "last_history_item_id": page[-1]["history_item_id"]}).encode()
            self.send_response(200); self.send_header("Content-Type", "application/json"); self.end_headers(); self.wfile.write(body); return
        if u.path.startswith("/v1/history/") and u.path.endswith("/audio"):
            hid = u.path.split("/")[3]; assert hid != "old0" and hid != "other", hid
            n = next(x for x in items if x["history_item_id"] == hid)
            body = mp3 if mp3 else b"ID3" + b"\x00" * int(len(n["text"]) * 0.06 * 16000)
            self.send_response(200); self.send_header("Content-Type", "audio/mpeg"); self.end_headers(); self.wfile.write(body); return
        self.send_response(404); self.end_headers()
srv = socketserver.TCPServer(("127.0.0.1", 0), H)
open(sys.argv[2], "w").write(str(srv.server_address[1]))
srv.serve_forever()
