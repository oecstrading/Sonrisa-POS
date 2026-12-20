"""Use on a dedicated Windows acceptance workstation with production port free."""
import subprocess,sys,json,hashlib,csv,os,platform
from pathlib import Path
root=Path(__file__).resolve().parent
os.chdir(root)
env=dict(os.environ,PYTHONUTF8='1',SONRISA_MODE='training')
for k in ('SONRISA_BACKUP','SONRISA_HOME','SONRISA_PORT'):env.pop(k,None)
evidence=root/'evidence';evidence.mkdir(exist_ok=True)
build=json.loads(Path('build.json').read_text())
for f,h in build['hashes'].items():assert hashlib.sha256(Path(f).read_bytes()).hexdigest()==h,f
log=dict(build=build['commit'],version=build['version'],windows=platform.release(),python=platform.python_version(),runs={})
suite=['production_smoke.py','test_ui.py','browser.cjs','controls.py','upgrade.py','migration.cjs','release_tests.py','simulation.py']
for f in suite:
    print('Testing',f,flush=True)
    p=subprocess.run(['node' if f.endswith('cjs') else sys.executable,f],env=env,capture_output=True,encoding='utf8',errors='replace')
    status='Passed' if not p.returncode else 'Failed'
    log['runs'][f]=dict(status=status,exitCode=p.returncode,output=p.stdout.strip())
    (evidence/'runs.json').write_text(json.dumps(log,indent=2))
    print(status,flush=True)
    if p.returncode:print(p.stderr);sys.exit(1)
rows=list(csv.DictReader(open('reconciliation.csv')))
assert len(rows)==180 and not any(int(x['variance']) for x in rows)
assert len(json.load(open(evidence/'results.json')))>=71
print('All suites passed. 180 financial and stock comparisons matched.')
