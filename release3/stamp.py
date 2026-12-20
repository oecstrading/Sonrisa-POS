import json,hashlib,sys,datetime
from register import PUBLIC,ROOT
files=PUBLIC+['register.py','finance.py']
build=dict(version='3.0.4',date=datetime.date.today().isoformat(),commit=sys.argv[1],hashes={n:hashlib.sha256((ROOT/n).read_bytes()).hexdigest() for n in files})
(ROOT/'build.json').write_text(json.dumps(build,indent=2))
