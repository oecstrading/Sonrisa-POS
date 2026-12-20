"""Windows per-user installer and idempotent launcher for Sonrisa POS."""
import argparse,os,sys,subprocess,time,json,urllib.request,urllib.error,shutil,hashlib,webbrowser,sqlite3
from pathlib import Path
root=Path(__file__).resolve().parent
def check(ok,message):
    if not ok:raise SystemExit(message)
def status(url):
    req=urllib.request.Request(url+'/api',b'{"action":"status"}',{'Origin':url,'Content-Type':'application/json'})
    try:
        with urllib.request.urlopen(req,timeout=4) as res:return json.load(res)
    except urllib.error.HTTPError as e:raise SystemExit('Unexpected service on register port') from e
    except urllib.error.URLError:return None
def main():
    parser=argparse.ArgumentParser()
    parser.add_argument('--training',action='store_true')
    parser.add_argument('--install',action='store_true')
    parser.add_argument('--check',action='store_true')
    parser.add_argument('--no-browser',action='store_true')
    parser.add_argument('--backup-directory',type=Path)
    args=parser.parse_args()
    mode='training' if args.training else 'production'
    port=18746 if args.training else 18745
    url='http://127.0.0.1:'+str(port)
    base=Path(os.environ['LOCALAPPDATA'])/'OECS-Sonrisa'
    home=base/mode
    build=json.loads((root/'build.json').read_text())
    check(sys.version_info>=(3,11),'Install approved Python 3.11 or newer from python.org')
    check(len(build['commit'])==40,'Missing release identifier')
    for name,expected in build['hashes'].items():
        check(Path(name).name==name and hashlib.sha256((root/name).read_bytes()).hexdigest()==expected,'Release mismatch: '+name)
    dest=base/'releases'/build['commit'][:12]
    service=status(url)
    if service:
        check(service.get('mode')==mode and service.get('build')==build,'Another version or service is active. Close it before upgrading.')
    if args.install:
        dest.mkdir(parents=True,exist_ok=True)
        for name in [*build['hashes'],'build.json','start.py','Start-Sonrisa.cmd','Training.cmd','Diagnostics.cmd']:
            if root!=dest:
                if (dest/name).exists():check((dest/name).read_bytes()==(root/name).read_bytes(),'Release folder mismatch. Keep previous releases unchanged.')
                else:shutil.copyfile(root/name,dest/name)
        print('Application folder',dest)
    if args.backup_directory:
        check(not service,'Stop this register before changing backup destination')
        folder=args.backup_directory.resolve()/('Sonrisa-'+mode)
        folder.mkdir(parents=True,exist_ok=True)
        base.mkdir(parents=True,exist_ok=True)
        (base/(mode+'-destination.txt')).write_text(str(folder),encoding='utf8')
    prefs=base/(mode+'-destination.txt')
    backup=Path(prefs.read_text(encoding='utf8')) if prefs.is_file() else home/'protected'
    print(build['version'],build['commit'],mode,url)
    print('SQLite',sqlite3.sqlite_version,'Data',home,'Backups',backup)
    if args.check:
        check(service,'Local register offline. Run Start-Sonrisa.cmd or Training.cmd.')
        with sqlite3.connect((home/'register.sqlite').as_uri()+'?mode=ro',uri=True) as con:
            check(con.execute('pragma quick_check').fetchone()[0]=='ok','SQLite check failed')
        print('Verified service and database. Activation pending:',service['setup'])
        return
    if not service:
        env=dict(os.environ,SONRISA_MODE=mode,SONRISA_HOME=str(home),SONRISA_PORT=str(port),SONRISA_BACKUP=str(backup))
        where=dest if args.install else root
        child=subprocess.Popen([sys.executable,'-I','-c',"import sys,runpy;sys.path.insert(0,sys.argv[1]);runpy.run_path(sys.argv[1]+'/register.py',run_name='__main__')",str(where)],cwd=where,env=env,creationflags=subprocess.CREATE_NO_WINDOW,stdin=subprocess.DEVNULL,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
        for _ in range(100):
            check(child.poll() is None,'Startup failed. Check release, backup, access, port and database integrity.')
            service=status(url)
            if service:break
            time.sleep(.1)
        check(service and service['build']==build and service['mode']==mode,'Startup failed')
        print('Started service PID',child.pid)
    if service['setup']:print('Activation file',home/'setup.txt')
    if not args.no_browser:
        edge=next((Path(os.environ[k])/'Microsoft/Edge/Application/msedge.exe' for k in ['ProgramFiles(x86)','ProgramFiles','LOCALAPPDATA'] if k in os.environ and (Path(os.environ[k])/'Microsoft/Edge/Application/msedge.exe').is_file()),None)
        check(edge,'Install official Microsoft Edge')
        subprocess.Popen([str(edge),url+'/index.html'])
if __name__=='__main__':main()
