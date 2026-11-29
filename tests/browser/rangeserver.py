import http.server, os, re, sys
class H(http.server.SimpleHTTPRequestHandler):
    def send_head(self):
        path = self.translate_path(self.path); rng = self.headers.get("Range")
        if not rng or not os.path.isfile(path): return super().send_head()
        size = os.path.getsize(path); m = re.match(r"bytes=(\d*)-(\d*)", rng); a = int(m.group(1) or 0); z = int(m.group(2)) if m.group(2) else size - 1
        f = open(path, "rb"); f.seek(a); self.send_response(206); self.send_header("Content-Type", self.guess_type(path))
        self.send_header("Content-Range", f"bytes {a}-{z}/{size}"); self.send_header("Content-Length", str(z - a + 1)); self.send_header("Accept-Ranges", "bytes"); self.end_headers()
        self._len = z - a + 1; return f
    def copyfile(self, src, dst):
        n = getattr(self, "_len", None)
        if n is None: return super().copyfile(src, dst)
        while n > 0:
            b = src.read(min(65536, n))
            if not b: break
            dst.write(b); n -= len(b)
os.chdir(sys.argv[1]); http.server.ThreadingHTTPServer(("", int(sys.argv[2])), H).serve_forever()
