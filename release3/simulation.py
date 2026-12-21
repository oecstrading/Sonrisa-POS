import tempfile,os,secrets,csv,sys,shutil,sqlite3,json,time
from decimal import Decimal as D,ROUND_HALF_UP
from pathlib import Path
tmp=tempfile.TemporaryDirectory()
os.environ['SONRISA_HOME']=tmp.name
import register as r
r.BACK.mkdir();r.db=r.connect()
r.BUILD={}
secret=secrets.token_hex(15)
code=secrets.token_hex(12)
(r.HOME/'setup.txt').write_text(code)
token=''
def call(action,**b):
    return r.api(dict(action=action,version=r.read()['version'],tx=r.uid(),**b),token)
def fails(fn):
    try:fn()
    except (ValueError,KeyError,sqlite3.DatabaseError):return
    raise AssertionError('Expected rejection')
def login(name):return call('login',name=name,password=secret)['token']
token=call('setup',name='admin',password=secret,code=code)['token']
admin=token
for role in ['cashier','manager','waiter','kitchen']:call('user',name=role,password=secret,role=role)
c=dict(business='Synthetic',address='Training',currency='XCD',logo='',tables=['A','B'],suppliers=['QA'],methods=['cash','card'],ingredients=['rice','juice'],opening={'Store':{'rice':100000},'Kitchen':{'rice':500000},'Bar':{'juice':500000}},menu={'Bowl':dict(price=1299,station='Kitchen',recipe={'rice':250}),'Drink':dict(price=425,station='Bar',recipe={'juice':200})},vat=1250,service=1000,other=150,peripherals=dict(printer='test',drawer='manual',scanner='test'))
call('config',config=c)
fails(lambda:call('login',name='admin',password='invalid-password'))
waiter=login('waiter');cook=login('kitchen');mgr=login('manager');cashier=login('cashier')
token=waiter
fails(lambda:call('open',cash=100))
fails(lambda:call('audit'))
fails(lambda:call('send',table='A',lines={'Bowl':1},discount=1))
call('send',table='A',lines={'Bowl':1},discount=0)
call('send',table='A',lines={'Bowl':2},discount=0)
call('cancel',table='A',reason='practice')
assert r.read()['stock']['Kitchen']['rice']==500000
token=admin
op=dict(action='waste',tx=r.uid(),version=r.read()['version'],quantity=1,item='rice',location='Store',ref='test')
r.api(op,token)
fails(lambda:r.api(op,token))
fails(lambda:r.api(dict(op,tx=r.uid()),token))
fails(lambda:r.db.execute('delete from events'))
r.sessions[waiter]=('waiter',time.monotonic()-r.TTL-1)
assert call('read')['state']['version']>0
assert r.api({'action':'read'},waiter)['locked']
waiter=login('waiter')
print('PASS auth, permissions, timeout, edit/cancel, duplicate, stale revision, immutable trigger')
def rate(v,n):return int((D(v)*D(n)/100).quantize(D(1),rounding=ROUND_HALF_UP))
rows=[]
for day in range(1,11):
    r.now=lambda:f'2026-12-{day:02}T12:00:00-04:00'
    token=mgr
    call('receive',supplier='QA',item='rice',location='Store',quantity=10000,cost=100,ref='PO'+str(day))
    call('transfer',item='rice',location='Store',to='Kitchen',quantity=10000,ref='TR'+str(day))
    start=r.read()['stock']
    call('open',cash=10000)
    expected=dict.fromkeys('gross discount vat service other total cash card refunds net rice juice closing'.split(),0)
    call('cashmove',amount=500,direction='In',reason='Float')
    call('cashmove',amount=500,direction='Out',reason='Return')
    call('send',table='B',lines={'Bowl':1},discount=0)
    call('cancel',table='B',reason='Cancelled')
    for k in ['gross','discount','vat','service','other']:expected['credit_'+k]=0
    for i in range(50):
        qty=(i+day)%3+1;discount=125 if i%4==0 else 0
        gross=1299*qty+425;net=gross-discount
        service=rate(net,10);vat=rate(net+service,'12.5');other=rate(net,'1.5')
        total=net+service+vat+other
        cash=[total,0,500,300][i%4];card=total-cash
        ref=f'QA-{day}-{i}'
        token=waiter if not discount else mgr
        order=call('send',table='A',lines={'Bowl':qty,'Drink':1},discount=discount)['result']
        assert order['totals']['total']==total
        token=cook
        for station in ['Kitchen','Bar']:call('kitchen',table='A',station=station)
        token=mgr
        if i%4==3:
            v=call('pay',cash=cash,card=0,table='A')
            assert v['result']['remaining']==card
        pay=call('pay',table='A',cash=(cash+50 if not card else 0 if i%4==3 else cash),card=card,ref=ref)['result']
        assert pay['payment']['change']==(0 if card else 50)
        refunded=0
        if i in [0,1,2]:
            rc=total if i==0 else 100 if i==2 else 0
            rd=200 if i==1 else 0
            call('refund',id=order['id'],cash=rc,card=rd,ref='R'+ref,reason='QA')
            if i==0:fails(lambda:call('refund',id=order['id'],cash=1,card=0,reason='repeat'))
            weights=[gross-discount,vat,service,other]
            # Independent cent-by-cent highest-average reference, using Decimal.
            portions=[0]*4
            for _ in range(rc+rd):
                j=max(range(4),key=lambda n:D(weights[n])/(portions[n]+1))
                portions[j]+=1
            disc=int((D(discount)*(rc+rd)/total).quantize(D(1),rounding=ROUND_HALF_UP))
            for k,v in zip(['gross','discount','vat','service','other'],[portions[0]+disc,disc,portions[1],portions[2],portions[3]]):
                expected['credit_'+k]+=v
            cash-=rc;card-=rd;refunded=rc+rd
        for key,value in dict(gross=gross,discount=discount,vat=vat,service=service,other=other,total=total,cash=cash,card=card,refunds=refunded,net=total-refunded,rice=250*qty,juice=200).items():expected[key]+=value
    expected['closing']=10000+expected['cash']
    sh=call('close',cash=expected['closing'],card=expected['card'])['result']
    assert sh['variance']==sh['cardVariance']==0
    s=r.read()
    actual={k:sum(o['totals'][k] for o in s['receipts'][-50:]) for k in ['gross','discount','vat','service','other','total']}
    actual.update(cash=sh['cash'],card=sh['card'],closing=sh['opening']+sh['cash'],net=sh['cash']+sh['card'],refunds=sum(o['cash']+o['card'] for o in s['refunds'][-3:]),rice=start['Kitchen']['rice']-s['stock']['Kitchen']['rice'],juice=start['Bar']['juice']-s['stock']['Bar']['juice'])
    for k in ['gross','discount','vat','service','other']:
        actual['credit_'+k]=sum(row['allocation'][k] for row in s['refunds'][-3:])
    for k,v in expected.items():
        rows.append([day,k,v,actual[k],actual[k]-v])
    assert expected==actual,(expected,actual)
    print('PASS day',day,actual,flush=True)
assert len(s['receipts'])==500
token=cashier
for count in [999,1001]:
    call('open',cash=1000)
    assert call('close',cash=count,card=0)['result']['variance']==count-1000
s=r.read()
r.verify(r.db);r.db.close()
snap=sorted(r.BACK.glob('*.dpapi'))[-1]
bad=r.HOME/'bad';bad.write_bytes(snap.read_bytes()[:-40])
r.DB=r.HOME/'recovered.sqlite'
fails(lambda:r.recover(bad))
r.recover(snap);r.db=r.connect()
assert r.read()==s
r.db.close()
print('PASS over/short, backup integrity and full recovery')
with open('reconciliation.csv','w',newline='') as f:
    w=csv.writer(f);w.writerow(['day','measure','expected','actual','variance']);w.writerows(rows)
tmp.cleanup()
