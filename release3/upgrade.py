"""Exercise a release folder replacement against a populated temporary database."""
import json,urllib.request,tempfile,os,sys,shutil,secrets,time,subprocess
from pathlib import Path
from register import ROOT,PUBLIC
with tempfile.TemporaryDirectory() as base:
    root=Path(base)
    origin='http://127.0.0.1:19748'
    password=secrets.token_urlsafe(24)
    def post(action,**kw):
        data=json.dumps(dict(action=action,**kw)).encode()
        req=urllib.request.Request(origin+'/api',data,{'Content-Type':'application/json','Origin':origin,'X-Session':token})
        with urllib.request.urlopen(req,timeout=10) as resp:return json.load(resp)
    for idx in [1,2]:
        folder=root/str(idx);folder.mkdir()
        for name in PUBLIC+['register.py','finance.py','build.json']:shutil.copyfile(ROOT/name,folder/name)
        if idx==1:
            manifest=json.loads((folder/'build.json').read_text())
            manifest['version']='QA-upgrade-fixture'
            (folder/'build.json').write_text(json.dumps(manifest))
        token=''
        with subprocess.Popen([sys.executable,'register.py'],cwd=folder,env=dict(os.environ,SONRISA_PORT='19748',SONRISA_HOME=str(root/'data')),stdout=subprocess.PIPE) as p:
            try:
                assert p.stdout.readline()
                if idx==1:
                    login=post('setup',name='QA',password=password,code=(root/'data'/'setup.txt').read_text())
                    token=login['token']
                    c=dict(business='QA',address='Test',currency='XCD',logo='',tables=['One'],suppliers=['Example'],methods=['cash'],ingredients=['rice'],opening={'Store':{},'Kitchen':{'rice':1000},'Bar':{}},menu={'Rice':dict(price=125,station='Kitchen',recipe={'rice':100})},vat=0,service=0,other=0,peripherals=dict(printer='test',drawer='manual',scanner='test'))
                    for i,(a,b) in enumerate([('config',dict(config=c)),('open',dict(cash=100)),('send',dict(table='One',lines={'Rice':1},discount=0)),('pay',dict(table='One',cash=150,card=0))]):
                        old=post(a,**b,tx=secrets.token_hex(16),version=i+1)['state']
                else:
                    assert post('status')['build']==json.loads((ROOT/'build.json').read_text())
                    new=post('login',name='QA',password=password)['state']
                    for k in ['stock','receipts','orders','movements','team','config','shifts']:assert old[k]==new[k]
                    print('PASS same-schema application folder upgrade with paid sale and open shift')
            finally:p.terminate();p.wait()
