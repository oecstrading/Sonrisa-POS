from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Timer
import webbrowser

FOLDER = Path(__file__).resolve().parent
HOST = "127.0.0.1"
PORT = 8743
URL = f"http://{HOST}:{PORT}/Sonrisa_POS.html"

class AppHandler(SimpleHTTPRequestHandler):
    extensions_map = {**SimpleHTTPRequestHandler.extensions_map, ".webmanifest": "application/manifest+json"}
    published = {"/Sonrisa_POS.html", "/manifest.webmanifest", "/sw.js", "/icon-192.png", "/icon-512.png"}

    def send_head(self):
        if self.headers.get("Host") != f"{HOST}:{PORT}" or self.path not in self.published:
            self.send_error(404)
            return None
        return super().send_head()

if __name__ == "__main__":
    handler = partial(AppHandler, directory=str(FOLDER))
    try:
        with ThreadingHTTPServer((HOST, PORT), handler) as server:
            print(f"Sonrisa POS is running at {URL}\nPress Ctrl+C to stop the launcher.", flush=True)
            Timer(0.15, webbrowser.open, args=(URL,)).start()
            server.serve_forever()
    except KeyboardInterrupt:
        pass
    except OSError as error:
        raise SystemExit(f"Could not start Sonrisa POS on port {PORT}: {error}") from error
