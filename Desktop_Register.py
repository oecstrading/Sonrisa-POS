import argparse, datetime, json, os, pathlib, re, secrets, sqlite3, threading, webbrowser
from http.server import HTTPServer, BaseHTTPRequestHandler

ROOT = pathlib.Path(__file__).resolve().parent
parser = argparse.ArgumentParser()
parser.add_argument("--client", default="Sonrisa")
parser.add_argument("--port", type=int, default=8750)
parser.add_argument("--no-browser", action="store_true")
args = parser.parse_args()
if not re.fullmatch(r"[A-Za-z0-9_-]{1,40}", args.client):
    parser.error("Use a client identifier containing letters, numbers, hyphens or underscores")
folder = pathlib.Path(os.environ.get("LOCALAPPDATA", str(pathlib.Path.home()))) / "OECS-POS" / args.client
folder.mkdir(parents=True, exist_ok=True)
db = sqlite3.connect(folder / "register.sqlite3")
db.execute("PRAGMA journal_mode=WAL")
db.execute("PRAGMA synchronous=FULL")
db.execute("CREATE TABLE IF NOT EXISTS state (id INTEGER PRIMARY KEY CHECK(id=1), body TEXT NOT NULL, version INTEGER NOT NULL)")
db.commit()
token = secrets.token_hex(32)
origin = f"http://127.0.0.1:{args.port}"
def backup():
    day = datetime.datetime.now().strftime("%Y-%m-%d_%H%M%S_%f")
    target = folder / ("backup-" + day + ".sqlite3")
    if not target.exists():
        with sqlite3.connect(target) as dest:
            db.backup(dest)
backup()
bridge = """
<script>
const desktopToken = TOKEN;
let desktopVersion = 0;
const desktopStore = {
 getItem(key) {
   const x = new XMLHttpRequest();
   x.open('GET','/api/state',false); x.setRequestHeader('X-Register-Token',desktopToken); x.send();
   if(x.status!==200) throw Error('Local database unavailable');
   const r=JSON.parse(x.responseText); desktopVersion=r.version; return r.body;
 },
 setItem(key,value) {
   const x=new XMLHttpRequest(); x.open('POST','/api/state',false);
   x.setRequestHeader('X-Register-Token',desktopToken);
   x.setRequestHeader('Content-Type','application/json');
   x.send(JSON.stringify({body:value,version:desktopVersion}));
   if(x.status!==200) throw Error('Database save failed or another register changed data. Reload.');
   desktopVersion=JSON.parse(x.responseText).version;
 }
};
</script>
""".replace("TOKEN",json.dumps(token))
class Handler(BaseHTTPRequestHandler):
    def reply(self,status,body,mime="application/json"):
        if isinstance(body,str): body=body.encode()
        self.send_response(status)
        self.send_header("Content-Type",mime)
        self.send_header("Content-Length",str(len(body)))
        self.send_header("Cache-Control","no-store")
        self.send_header("X-Content-Type-Options","nosniff")
        self.end_headers()
        self.wfile.write(body)
    def authorized(self):
        return self.headers.get("Host")==f"127.0.0.1:{args.port}" and secrets.compare_digest(self.headers.get("X-Register-Token",""),token) and self.headers.get("Origin",origin)==origin
    def do_GET(self):
        if self.headers.get("Host")!=f"127.0.0.1:{args.port}":
            return self.reply(403,"{}")
        if self.path=="/api/state":
            if not self.authorized(): return self.reply(403,"{}")
            row=db.execute("SELECT body,version FROM state WHERE id=1").fetchone()
            return self.reply(200,json.dumps(dict(body=row[0] if row else None,version=row[1] if row else 0)))
        if self.path in ("/","/index.html"):
            html=(ROOT/"index.html").read_text(encoding="utf-8")
            html=html.replace("localStorage.getItem(key)","desktopStore.getItem(key)").replace("localStorage.setItem(key,","desktopStore.setItem(key,")
            html=html.replace("<script>",bridge+"<script>",1)
            html=html.replace("'serviceWorker' in navigator","false")
            html=html.replace("catch{data=initial();}","catch(e){document.body.textContent=\"Local database unavailable. Restart the register.\";throw e;}")
            return self.reply(200,html,"text/html; charset=utf-8")
        return self.reply(404,"{}")
    def do_POST(self):
        if self.path!="/api/state" or not self.authorized(): return self.reply(403,"{}")
        try:
            size=int(self.headers.get("Content-Length","0"))
            if not 0<size<=32*1024*1024: return self.reply(413,"{}")
            r=json.loads(self.rfile.read(size))
            body=r["body"]; version=r["version"]
            if not isinstance(body,str) or not isinstance(json.loads(body),dict) or type(version)!=int: raise ValueError()
            with db:
                row=db.execute("SELECT version FROM state WHERE id=1").fetchone()
                current=row[0] if row else 0
                if current!=version: return self.reply(409,"{}")
                db.execute("INSERT INTO state VALUES(1,?,?) ON CONFLICT(id) DO UPDATE SET body=excluded.body,version=excluded.version",(body,current+1))
            return self.reply(200,json.dumps({"version":current+1}))
        except (ValueError,KeyError,TypeError): return self.reply(400,"{}")
        except sqlite3.Error: return self.reply(500,"{}")
server=HTTPServer(("127.0.0.1",args.port),Handler)
print("Local register:",origin,"Database:",folder,flush=True)
if not args.no_browser: threading.Timer(0.5,lambda:webbrowser.open(origin)).start()
try: server.serve_forever()
except KeyboardInterrupt: pass
finally: server.server_close(); db.close()
