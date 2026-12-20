"""Windows release acceptance. No customer database or live terminal."""
import tempfile,os,secrets,time,sqlite3,json,random,hashlib,subprocess,sys
from pathlib import Path
from finance import allocation,credit
report=[]
def passed(k):
    report.append({'name':k,'status':'Passed'})
    print('PASS',k,flush=True)
def reject(f):
    try:f()
    except (ValueError,sqlite3.DatabaseError):return
    raise AssertionError('Forbidden operation allowed')
rng=random.Random(3824)
for i in range(125):
    net=rng.randrange(1,500);disc=rng.randrange(100)
    t=dict(gross=net+disc,discount=disc,service=rng.randrange(50),vat=rng.randrange(60),other=rng.randrange(20))
    t['total']=net+t['service']+t['vat']+t['other']
    prev=0;tot=dict.fromkeys(t,0)
    while prev<t['total']:
        n=min(t['total']-prev,rng.randint(1,22))
        z=credit(t,prev,n)
        assert min(z.values())>=0 and z['gross']-z['discount']+z['vat']+z['service']+z['other']==n
        for k,v in z.items():tot[k]+=v
        prev+=n
    assert tot==t
    reject(lambda:credit(t,prev,1))
passed('125 randomized sequences, capped and exactly reversed')
with tempfile.TemporaryDirectory() as temp:
    os.environ.update(SONRISA_HOME=temp,SONRISA_MODE='production',SONRISA_BACKUP=str(Path(temp)/'alternate'))
    import register as r
    r.db=r.connect()
    try:
        assert r.read()==r.initial() and not r.read()['users'] and not r.read()['stock']
        passed('Clean production initialization')
        code=secrets.token_hex(12);pw=secrets.token_hex(20)
        (r.HOME/'setup.txt').write_text(code)
        token=''
        def act(action,**b):return r.api(dict(action=action,tx=r.uid(),version=r.read()['version'],**b),token)
        reject(lambda:act('setup',name='test',password=pw,code='x'))
        token=act('setup',name='test',password=pw,code=code)['token']
        assert not (r.HOME/'setup.txt').exists()
        reject(lambda:act('setup',name='test',password=pw,code=code))
        act('user',name='worker',role='waiter',password=pw)
        assert pw.encode() not in r.DB.read_bytes() and r.read()['users']['worker']['salt']!=r.read()['users']['test']['salt']
        for _ in range(5):reject(lambda:act('login',name='worker',password='incorrect'))
        reject(lambda:act('login',name='worker',password=pw))
        passed('One-use setup, distinct salts, failed login lockout')
        reject(lambda:act('migrate',legacy={},config={}))
        c=dict(business='Fixture',logo='',currency='XCD',address='Test',country='LC',contact='QA',footer='Test',ingredients=['grain'],menu={'Food':dict(station='Kitchen',recipe={'grain':1},price=1001)},tables=['T'],suppliers=['S'],opening={'Kitchen':{'grain':50},'Bar':{'grain':0},'Store':{'grain':0}},methods=['cash','card'],peripherals={k:'Manual' for k in ['drawer','printer','scanner','kitchenPrinter','terminal','touchscreen']},service=1000,vat=1250,other=100,refundRule='proportional',training=False)
        reject(lambda:act('config',config=c))
        c.update(confirmBusiness=True,confirmRates=True,confirmStock=True,confirmMenu=True)
        act('config',config=c)
        reject(lambda:act('open',cash=0))
        act('open',cash=1000,verified=True)
        passed('Production approvals, legacy import refusal, float confirmation')
        oid=act('send',table='T',lines={'Food':1},discount=101)['result']['id']
        p=act('pay',table='T',cash=500,card=623,ref='EXT-T1')['result']['receipt']
        assert p['totals']['total']==1123
        reject(lambda:act('refund',id=oid,cash=1,card=0,reason=' '))
        for i,(cash,card) in enumerate([(10,5),(490,618)]):
            act('refund',id=oid,cash=cash,card=card,ref='EXT-R'+str(i),reason='Synthetic')
        reject(lambda:act('refund',id=oid,cash=1,card=0,reason='Duplicate'))
        assert r.read()['receipts'][0]==p and set(act('read')['state']['liability'].values())=={0}
        assert len({x['note'] for x in r.read()['refunds']})==2
        passed('Cumulative mixed-tender credit notes and net liability')
        act('close',cash=1000,card=0)
        c.update(refundRule='full-only',taxService=False)
        act('config',config=c);act('open',cash=0,verified=True)
        order=act('send',table='T',lines={'Food':1},discount=101)['result']
        assert order['totals']['total']==1112
        act('pay',table='T',cash=1112,card=0)
        reject(lambda:act('refund',id=order['id'],cash=1,card=0,reason='partial'))
        act('refund',id=order['id'],cash=1112,card=0,reason='full')
        passed('Full-only policy and alternate VAT basis')
        original=r.BACK
        r.BACK=r.DB
        failed=act('close',cash=0,card=0)
        assert failed['warning']
        reject(lambda:act('open',cash=0,verified=True))
        r.BACK=original
        act('snapshot')
        assert not r.LAST_ERROR and len(list(original.glob('production-*.dpapi')))>0
        passed('Destination failure warning, trading lock and recovery')
        r.verify(r.db)
        r.db.execute("update register set body='{}'")
        reject(lambda:r.verify(r.db));r.db.rollback()
        r.verify(r.db)
        passed('State alteration detection and audit verification')
    finally:r.db.close()
Path('security.json').write_text(json.dumps(report,indent=2))
