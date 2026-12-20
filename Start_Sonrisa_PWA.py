"""Launch the Sonrisa offline register on this PC only (requires Python 3)."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Timer
import webbrowser

FOLDER = Path(__file__).resolve().parent
HOST = "127.0.0.1"
PORT = 8743
URL = f"http://{HOST}:{PORT}/index.html"

class AppHandler(SimpleHTTPRequestHandler):
    extensions_map = {**SimpleHTTPRequestHandler.extensions_map, ".webmanifest": "application/manifest+json"}
    published = {"/", "/index.html", "/manifest.webmanifest", "/sw.js", "/icon-192.png", "/icon-512.png"}
    def send_head(self):
        if self.headers.get("Host", "").split(":")[0] not in ("127.0.0.1", "localhost") or self.path.split("?")[0] not in self.published:
            self.send_error(404)
            return None
        return super().send_head()
    def log_message(self, format, *args):
        pass

if __name__ == "__main__":
    handler = partial(AppHandler, directory=str(FOLDER))
    try:
        with ThreadingHTTPServer((HOST, PORT), handler) as server:
            print(f"Sonrisa POS running locally: {URL}\nKeep this window open while using the register. Ctrl+C exits.", flush=True)
            Timer(0.15, webbrowser.open, args=(URL,)).start()
            server.serve_forever()
    except KeyboardInterrupt:
        pass
    except OSError as error:
        raise SystemExit(f"Cannot launch Sonrisa at {URL}: {error}") from error
