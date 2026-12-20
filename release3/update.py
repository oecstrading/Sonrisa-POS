"""Upgrade an idle, same-schema register. Never replace customer files."""
import os,sys,json,sqlite3,hashlib,subprocess,time,re
from pathlib import Path
from contextlib import closing
root=Path(__file__).resolve().parent
sys.path.insert(0,str(root))
from start import status,check
from register import protect,verify
base=Path(os.environ['LOCALAPPDATA'])/'OECS-Sonrisa'
home=base/'production'
db=home/'register.sqlite'
url='http://127.0.0.1:18745'
history=base/'previous-production.txt'
def folder(key):
    check(re.fullmatch('[a-f0-9]{12}',key),'Invalid local version')
    return base/'releases'/key
def manifest(path):
    info=json.loads((path/'build.json').read_text())
    for name,h in info['hashes'].items():
        check(Path(name).name==name and hashlib.sha256((path/name).read_bytes()).hexdigest()==h,'File verification failed '+name)
    return info
def launch(path,*args):
    subprocess.run([sys.executable,'-I',str(path/'start.py'),*args],check=True)
def idle_backup(current):
    with closing(sqlite3.connect(db.as_uri()+'?mode=rw',uri=True,timeout=3)) as con:
        con.execute('BEGIN EXCLUSIVE')
        verify(con)
        state=json.loads(con.execute('select body from register').fetchone()[0])
        check(state['mode']=='production' and not state['orders'] and all(x.get('closed') for x in state['shifts'].values()),'Close all shifts and tickets before updating.')
        raw=con.serialize()
        dest=home/'protected'/('pre-update-'+str(time.time_ns())+'.dpapi')
        dest.parent.mkdir(exist_ok=True)
        dest.write_bytes(protect(raw))
        check(protect(dest.read_bytes(),True)==raw,'Backup failed')
        if current:
            env=dict(os.environ,SONRISA_OLD=str(current))
            script=r"""
$ErrorActionPreference='Stop'
$owner=(Get-NetTCPConnection -LocalAddress 127.0.0.1 -LocalPort 18745 -State Listen).OwningProcess
$p=Get-CimInstance Win32_Process -Filter "ProcessId=$owner"
if($p.Name -ne 'python.exe' -or !$p.CommandLine.Contains('register.py') -or !$p.CommandLine.TrimEnd('"').EndsWith($env:SONRISA_OLD)){throw 'Unexpected process. Stop the register using Settings.'}
Stop-Process -Id $owner -ErrorAction Stop
"""
            subprocess.run([str(Path(os.environ['SystemRoot'])/'System32/WindowsPowerShell/v1.0/powershell.exe'),'-NoProfile','-NonInteractive','-Command',script],env=env,check=True)
            time.sleep(1)
def main():
    rollback='--rollback' in sys.argv
    target=folder(history.read_text().strip()) if rollback else root
    info=manifest(target)
    running=status(url)
    previous=None
    if running:
        check(running.get('mode')=='production','Unexpected register mode')
        previous=folder(running['build']['commit'][:12])
        check(manifest(previous)==running['build'],'Unknown running version')
    if not running or running['build']!=info:
        if running:check(db.is_file(),'Missing database')
        if db.exists():idle_backup(previous)
        try:
            launch(target,'--install','--no-browser')
            check(status(url)['build']==info,'Installed version mismatch')
            launch(target,'--check')
        except BaseException:
            if previous and not status(url):launch(previous,'--no-browser')
            raise
        if previous:history.write_text(previous.name)
    if '--no-browser' not in sys.argv:launch(folder(info['commit'][:12]))
if __name__=='__main__':main()
