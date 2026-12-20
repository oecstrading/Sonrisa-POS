"""Single Windows till. Amounts in cents, rates in basis points, stock in thousandths."""
import base64, ctypes as C, datetime as dt, hashlib, hmac, json, os, re, secrets, sqlite3, sys, time, uuid
from http.server import BaseHTTPRequestHandler, HTTPServer
from pathlib import Path
from finance import credit,summary
LIVE=os.environ.get('SONRISA_MODE','training')=='production'
MODE='production' if LIVE else 'training'
LAST_BACKUP=''
LAST_ERROR=''
last_copy=0

ROOT = Path(__file__).resolve().parent
HOME = Path(os.getenv('SONRISA_HOME', Path(os.environ['LOCALAPPDATA'])/'OECS-Sonrisa'/MODE)).resolve()
PORT = int(os.getenv('SONRISA_PORT','18745' if LIVE else '18746'))
ORIGIN = f'http://127.0.0.1:{PORT}'
DB = HOME / 'register.sqlite'
BACK = Path(os.getenv('SONRISA_BACKUP',HOME/'protected')).resolve()
TTL = 600
sessions, attempts = {}, {}
roles = {
 'administrator':'config user migrate audit receive transfer waste void refund open close send pay approve kitchen cancel',
 'manager':'audit receive transfer waste void refund open close send pay approve kitchen cancel',
 'cashier':'open close send pay cancel', 'waiter':'send cancel', 'kitchen':'kitchen'}
for name,rights in roles.items():
    if 'send' in rights:roles[name]+=' hold'
    if 'receive' in rights:roles[name]+=' purchase delivery count batch cashmove snapshot'
def require(ok, msg='Invalid request'):
    if not ok: raise ValueError(msg)
def dump(v): return json.dumps(v, sort_keys=True, separators=(',',':'), allow_nan=False)
def digest(v): return hashlib.sha256(dump(v).encode()).hexdigest()
def number(n, high=10**9, low=0):
    require(type(n) is int and low<=n<=high,'Out of range or non-integer')
    return n
def label(x):
    require(isinstance(x,str) and 0<len(x.strip())<=100,'Missing or long field')
    return x.strip()
def uid(): return uuid.uuid4().hex
def now(): return dt.datetime.now(dt.timezone(dt.timedelta(hours=-4))).isoformat()
def pw(p,salt):
    require(isinstance(p,str) and 12<=len(p)<=128,'Use 12â€“128 characters')
    return hashlib.pbkdf2_hmac('sha256',p.encode(),bytes.fromhex(salt),600000).hex()
def account(p,role):
    require(role in roles)
    salt=secrets.token_hex(16)
    return dict(role=role,salt=salt,password=pw(p,salt))
class Blob(C.Structure):
    _fields_=[('size',C.c_uint32),('data',C.c_void_p)]
def protect(raw,restore=False):
    buf=C.create_string_buffer(raw)
    src=Blob(len(raw),C.addressof(buf))
    dest=Blob()
    fn=C.windll.crypt32.CryptUnprotectData if restore else C.windll.crypt32.CryptProtectData
    if not fn(C.byref(src),None,None,None,None,1,C.byref(dest)):
        raise ValueError('Windows backup protection failed')
    try: return C.string_at(dest.data,dest.size)
    finally: C.windll.kernel32.LocalFree(C.c_void_p(dest.data))
def verify(con):
    prev=''; last=None
    for body,checksum in con.execute('select body,checksum from events order by rowid'):
        e=json.loads(body)
        require(e['prior']==prev and digest(e)==checksum,'Journal damaged')
        prev=checksum;last=e
    state=con.execute('select body from register').fetchone()
    require((not state and not last) or (state and last and last['state']==digest(json.loads(state[0]))),'State mismatch')
    require(con.execute('pragma integrity_check').fetchone()[0]=='ok','Database damaged')
def recover(file):
    require(not DB.exists(),'Recovery requires an empty destination')
    raw=protect(Path(file).read_bytes(),True)
    tmp=HOME/'restore.tmp'
    tmp.write_bytes(raw)
    c=sqlite3.connect(tmp)
    try:
        verify(c)
        stored=c.execute('select body from register').fetchone()
        require(stored and json.loads(stored[0]).get('mode','training')==MODE,'Wrong mode or empty backup')
    finally: c.close()
    tmp.replace(DB)
def connect():
    c=sqlite3.connect(DB)
    c.executescript("""
    PRAGMA synchronous=FULL;
    PRAGMA journal_mode=DELETE;
    CREATE TABLE IF NOT EXISTS register(id INTEGER PRIMARY KEY CHECK(id=1), body TEXT);
    CREATE TABLE IF NOT EXISTS events(tx TEXT PRIMARY KEY, body TEXT, checksum TEXT);
    CREATE TRIGGER IF NOT EXISTS immutable_update BEFORE UPDATE ON events BEGIN SELECT RAISE(ABORT,'immutable'); END;
    CREATE TRIGGER IF NOT EXISTS immutable_delete BEFORE DELETE ON events BEGIN SELECT RAISE(ABORT,'immutable'); END;
    """)
    verify(c)
    return c
def backup():
    global LAST_BACKUP,last_copy,LAST_ERROR
    if not DB.exists(): return
    BACK.mkdir(exist_ok=True,parents=True)
    dest=BACK/(MODE+'-snapshot-'+str(time.time_ns())+'.dpapi')
    tmp=dest.with_suffix('.tmp')
    raw=DB.read_bytes()
    tmp.write_bytes(protect(raw))
    require(protect(tmp.read_bytes(),True)==raw,'Backup mismatch')
    tmp.replace(dest)
    LAST_BACKUP=now()
    last_copy=time.monotonic()
    LAST_ERROR=''
    for old in sorted(BACK.glob(MODE+'-snapshot-*.dpapi'))[:-20]:old.unlink()
def initial():
    return dict(mode=MODE,version=0,users={},config={},orders={},shifts={},stock={},references=[],receipts=[],refunds=[],movements=[])
def read():
    row=db.execute('select body from register').fetchone()
    s=json.loads(row[0]) if row else initial()
    require(s.get('mode','training')==MODE,'Register mode mismatch')
    prior={}
    for r in s['refunds']:
        k=r['id']
        if 'allocation' not in r:
            sale=next(o for o in s['receipts'] if o['id']==k)
            r['allocation']=credit(sale['totals'],prior.get(k,0),r['cash']+r['card'])
            r['note']='CN-'+r['tx']
        prior[k]=prior.get(k,0)+r['cash']+r['card']
    return s
def commit(s,u,a,tx,details):
    s['version']+=1
    prior=db.execute('select checksum from events order by rowid desc limit 1').fetchone()
    e=dict(tx=tx,at=now(),actor=u,action=a,details=details,prior=prior[0] if prior else '',state=digest(s))
    with db:
        db.execute('insert into events values(?,?,?)',(tx,dump(e),digest(e)))
        db.execute('insert or replace into register values(1,?)',(dump(s),))
    global LAST_ERROR
    if (a in ('setup','config','close','snapshot','migrate') or time.monotonic()-last_copy>=300
        or (a in ('pay','refund') and s['config'].get('backupPolicy')=='each-payment')):
        try: backup()
        except Exception: LAST_ERROR='Backup failed. Stop trading and check destination.'
    if LAST_ERROR:return LAST_ERROR
    return ''
def employee_name(s,name):
    # Preserve exact legacy names, including case-colliding accounts.
    users=s['users']
    if name in users or not name.isascii():return name
    matches=[n for n in users if n.casefold()==name.casefold()]
    return matches[0] if len(matches)==1 else name

def identify(s,u,p):
    key=u.casefold()
    recent=[t for t in attempts.get(key,[]) if time.monotonic()-t<300]
    require(len(recent)<5,'Sign-in temporarily locked')
    acct=s['users'].get(u)
    if not acct or acct.get('disabled') or not isinstance(p,str) or not 12<=len(p)<=128 or not hmac.compare_digest(pw(p,acct['salt']),acct['password']):
        attempts[key]=recent+[time.monotonic()]
        commit(s,u,'denied',uid(),{})
        raise ValueError('Access denied')
    attempts.pop(key,None)
    return acct['role']
def checkconfig(c,*,review=False):
    for k in ['business','currency','address']: label(c[k])
    require(re.fullmatch('[A-Z]{3}',c['currency']))
    for key in ['vat','service','other']:number(c[key],10000)
    for k in ['tables','suppliers','methods','ingredients']:
        require(isinstance(c[k],list) and (k=='suppliers' or len(c[k])) and len(set(c[k]))==len(c[k]),k)
        for v in c[k]:
            label(v);require(v not in ('__proto__','constructor','prototype'))
    require(type(c.get('taxService',True)) is bool)
    require(all(isinstance(m.get('category',''),str) and isinstance(m.get('icon',''),str) for m in c['menu'].values()))
    require(all(not re.search(r'[0-9]{13,19}',v) for v in c['peripherals'].values()),'No payment account details')
    require(set(c['methods'])<=set(['cash','card']))
    require({'printer','drawer','scanner'}<=set(c['peripherals']))
    require(c.get('refundRule','proportional') in ('proportional','full-only'))
    for key in ['country','contact','footer']:
        if key in c:label(c[key])
    if LIVE:
        require(all(set(c['opening'][loc])==set(c['ingredients']) for loc in ['Kitchen','Bar','Store']),'Enter each opening balance including zero')
        require(all(c.get(k) for k in ['country','contact','footer','refundRule']))
        require({'kitchenPrinter','touchscreen','terminal'}<=set(c['peripherals']))
        if not review:require(all(c.get(k) is True for k in ['confirmMenu','confirmRates','confirmStock','confirmBusiness']),'Confirm prices, taxes, business details and stock')
        require(c.get('training') is False,'Use production configuration')
    for val in c['peripherals'].values(): label(val)
    require(not c['logo'] or (len(c['logo'])<90000 and re.fullmatch('data:image/(png|jpeg);base64,[A-Za-z0-9+/=]+',c['logo'])))
    require(len(c['menu'])>0 and any(m['price'] for m in c['menu'].values()))
    for name,m in c['menu'].items():
        if m.get('photo'):require(len(m['photo'])<180000 and re.fullmatch('data:image/(png|jpeg);base64,[A-Za-z0-9+/=]+',m['photo']))
        require(name not in ['__proto__','constructor','prototype'])
        label(name);number(m['price'],10000000)
        require(m['station'] in ['Kitchen','Bar'] and m['recipe'],'Check station and recipe for '+name)
        for i,q in m['recipe'].items():
            require(i in c['ingredients'],'Unknown recipe ingredient in '+name+' / '+str(i));number(q,10000000,1)
    for place in ['Kitchen','Bar','Store']:
        for i,q in c['opening'][place].items():
            require(i in c['ingredients']);number(q)
def calc(c,lines,discount):
    gross=sum(c['menu'][n]['price']*number(q,999,1) for n,q in lines.items())
    number(discount,gross-1)
    net=gross-discount
    fee=(net*c['service']+5000)//10000
    tax=((net+(fee if c.get('taxService',True) else 0))*c['vat']+5000)//10000
    other=(net*c['other']+5000)//10000
    return dict(gross=gross,discount=discount,service=fee,vat=tax,other=other,total=net+fee+tax+other)
def move(s,place,i,q,ref):
    require(place in s['stock'] and i in s['config']['ingredients'])
    stock=s['stock'][place]
    stock[i]=number(stock.get(i,0)+q)
    s['movements'].append(dict(location=place,item=i,delta=q,ref=ref))
def shift(s,u):
    sh=s['shifts'].get(u)
    require(sh and not sh.get('closed'),'Open your shift first')
    return sh
def cardref(s,r):
    require(isinstance(r,str) and re.fullmatch('[A-Za-z][A-Za-z0-9_-]{2,39}',r) and not re.search('[0-9]{7}',r),'Use a short terminal alias only')
    require(r.casefold() not in s['references'],'Duplicate terminal reference')
    s['references'].append(r.casefold())
def execute(s,u,a,b,tx):
    c=s['config']
    if a=='user':
        user=label(b['name'])
        require(user in s['users'] or not any(n.casefold()==user.casefold() for n in s['users']),'Employee already exists with different capitalization')
        require(user not in ('__proto__','constructor','prototype'))
        require(not any(o.get('owner')==user for o in s['orders'].values()) and (not s['shifts'].get(user) or s['shifts'][user].get('closed')),'Close employee shift first')
        require(user!=u and re.fullmatch('[A-Za-z0-9._-]+',user))
        if b.get('disable'):s['users'][user]['disabled']=True
        else:s['users'][user]=account(b['password'],b['role'])
        for k in list(sessions):
            if sessions[k][0]==user: del sessions[k]
        return {'employee':user,'role':s['users'][user]['role'],'disabled':bool(b.get('disable'))}
    if a=='config':
        new=b['config'];checkconfig(new)
        require(new.get('backupPolicy','standard') in ('standard','each-payment'))
        require(set(new['opening'])=={'Store','Kitchen','Bar'})
        require(len(dump(new).encode())<6500000,'Reduce configuration size')
        require(not s['orders'] and not any(p['left'] for p in s.get('po',{}).values()) and all(x.get('closed') for x in s['shifts'].values()),'Close all checks first')
        if c:require(new['currency']==c['currency'],'Currency cannot change on an active register')
        if not c:s['stock']=new['opening']
        else:require(set(c['ingredients'])<=set(new['ingredients']),'Keep inventory IDs')
        s['config']=new
        return {'configuration':digest(new)}
    if a=='migrate':
        require(not LIVE,'Legacy training data cannot be imported here')
        require(not c and not s.get('legacy'),'Use a fresh database')
        old=b['legacy'];new=b['config'];checkconfig(new)
        require(len({o['ref'] for o in old['orders']})==len(old['orders']))
        require(all(round(o['totals']['total']*100)==sum(round(o['totals'][k]*100) for k in ['sub','tax','service']) for o in old['orders']))
        require(not old.get('held') and not old.get('cart') and all(h.get('closed') for h in old.get('shifts',[])),'Close legacy tickets and shifts')
        s.update(legacy=old,stock=new['opening'],config=new)
        return {'archived':len(old['orders']),'source':digest(old)}
    require(c,'Configure business first')
    if LIVE and LAST_ERROR:require(a=='snapshot','Backup failed. Resolve before trading.')
    if a=='snapshot':
        verify(db)
        return dict(databaseVerified=True)
    if a=='cashmove':
        sh=shift(s,u)
        q=number(b['amount'],10**9,1)
        require(b['direction'] in ('In','Out'))
        delta=q if b['direction']=='In' else -q
        sh['openingAdjustment']=sh.get('openingAdjustment',0)+delta
        return dict(shift=sh['id'],delta=delta,reason=label(b['reason']))
    if a in ('purchase','delivery'):
        po=s.setdefault('po',{})
        key=label(b['po'])
        q=number(b['quantity'],10**9,1)
        if a=='purchase':
            require(key not in po and b['supplier'] in c['suppliers'] and b['item'] in c['ingredients'],'Check PO, supplier and ingredient')
            po[key]=dict(item=b['item'],supplier=b['supplier'],ordered=q,left=q,cost=number(b['cost']))
        else:
            require(key in po and po[key]['left']>=q,'Exceeds outstanding quantity')
            ref=label(b['ref'])
            require(not any(m['ref']==ref for m in s['movements']),'Receipt already posted')
            move(s,b['location'],po[key]['item'],q,ref)
            po[key]['left']-=q
        return dict(po=key,quantity=q,record=po[key])
    if a in ('count','batch'):
        loc=b['location'];i=b['item'];ref=label(b['ref'])
        require(not any(m['ref']==ref for m in s['movements']),'Duplicate reference')
        q=number(b['quantity'])
        if a=='count':move(s,loc,i,q-s['stock'][loc].get(i,0),ref)
        else:
            recipe=c['menu'][b['product']]['recipe']
            require(i not in recipe and q>0)
            portions=number(b['portions'],10000,1)
            for ingredient,v in recipe.items():move(s,loc,ingredient,-v*portions,ref)
            move(s,loc,i,q,ref)
        return dict(location=loc,item=i,quantity=q,ref=ref)

    if a=='open':
        if LIVE:require(b.get('verified') is True,'Confirm counted opening cash')
        require(not s['shifts'].get(u) or s['shifts'][u].get('closed'),'Shift already open')
        s['shifts'][u]=dict(id=tx,opened=now(),opening=number(b['cash']),cash=0,card=0)
        return s['shifts'][u]
    if a=='close':
        sh=shift(s,u)
        require(not any(t.get('owner')==u for t in s['orders'].values()),'Finish part-paid tables')
        sh.update(closed=now(),counted=number(b['cash']),settled=number(b['card']))
        sh.update(variance=sh['counted']-sh['opening']-sh['cash']-sh.get('openingAdjustment',0),cardVariance=sh['settled']-sh['card'])
        return sh
    if a in ('receive','transfer','waste'):
        q=number(b['quantity'],10**9,1);i=b['item'];loc=b['location'];ref=label(b['ref'])
        require(not any(m['ref']==ref for m in s['movements']),'Duplicate stock reference')
        if a=='receive':
            require(b['supplier'] in c['suppliers']);number(b['cost'])
        move(s,loc,i,q if a=='receive' else -q,ref)
        if a=='transfer':
            require(loc!=b['to']);move(s,b['to'],i,q,ref)
        return {k:b[k] for k in ['item','quantity','location','ref','supplier','cost','to'] if k in b}
    if a=='refund':
        sh=shift(s,u)
        sale=next((x for x in s['receipts'] if x['id']==b['id']),None)
        require(sale,'Missing receipt')
        cash=number(b['cash']);card=number(b['card']);require(cash+card>0)
        for k in ['cash','card']:
            left=sum(p[k] for p in sale['payments'])-sum(r[k] for r in s['refunds'] if r['id']==sale['id'])
            require(b[k]<=left,'Exceeds original tender')
            sh[k]-=b[k]
        if card:cardref(s,b['ref'])
        r=dict(id=sale['id'],tx=tx,at=now(),cash=cash,card=card,ref=b['ref'] if card else '',reason=label(b['reason']),actor=u)
        previous=sum(x['cash']+x['card'] for x in s['refunds'] if x['id']==sale['id'])
        if sale.get('refundRule','proportional')=='full-only':
            require(cash+card+previous==sale['totals']['total'],'Only full refunds allowed')
        r.update(note='CN-'+tx,shift=sh['id'],allocation=credit(sale['totals'],previous,cash+card))
        s['refunds'].append(r)
        return r
    table=label(b['table']);require(table in c['tables'])
    o=s['orders'].get(table)
    if a=='hold':
        require(not o or o.get('held'),'Cannot hold a routed order')
        lines=b['lines']
        require(lines and all(n in c['menu'] for n in lines))
        s['orders'][table]=dict(held=True,table=table,id=tx,lines=lines,totals=calc(c,lines,0),payments=[],stations={},server=u)
        return s['orders'][table]
    if o and o.get('held'):
        require(a in ('send','cancel','void'),'Send held ticket before payment')
        if a=='send':o=None
        else:
            del s['orders'][table]
            return dict(reason=label(b['reason']),id=o['id'])
    if a=='send':
        require(not o or not o['payments'],'Part-paid order locked')
        lines=b['lines'];require(lines and all(n in c['menu'] for n in lines))
        discount=number(b['discount'])
        approver=''
        if discount:
            approver=u
            if 'approve' not in roles[s['users'][u]['role']].split():
                approver=employee_name(s,label(b['approver']))
                require('approve' in roles[identify(s,approver,b['approval'])].split(),'Supervisor required')
        totals=calc(c,lines,discount)
        oid=o['id'] if o else tx
        if o:
            require(all(v=='Queued' for v in o['stations'].values()),'Already preparing. Manager void required')
            for n,q in o['lines'].items():
                m=c['menu'][n]
                for i,v in m['recipe'].items():move(s,m['station'],i,q*v,tx)
        for n,q in lines.items():
            m=c['menu'][n]
            for i,v in m['recipe'].items():move(s,m['station'],i,-v*q,tx)
        order=dict(id=oid,table=table,lines=lines,totals=totals,approved=approver,server=u,payments=[],stations={c['menu'][n]['station']:'Queued' for n in lines})
        order['refundRule']=c.get('refundRule','proportional')
        order['prices']={n:c['menu'][n]['price'] for n in lines}
        order['business']={k:c.get(k,'') for k in ['business','address','currency','contact','footer']}
        order['routing']={n:c['menu'][n]['station'] for n in lines}
        s['orders'][table]=order
        return order
    if a=='kitchen' and b.get('id') and (not o or o['id']!=b['id']):
        o=next((r for r in s['receipts'] if r['id']==b['id']),None)
    require(o,'Unknown table')
    if a in ('cancel','void'):
        require(not o['payments'],'Part-paid order locked')
        if all(x=='Queued' for x in o['stations'].values()):
            for n,q in o['lines'].items():
                m=c['menu'][n]
                for i,v in m['recipe'].items():move(s,m['station'],i,q*v,tx)
        else:require(a=='void','Manager required for prepared food')
        del s['orders'][table]
        return dict(id=o['id'],reason=label(b['reason']),stations=o['stations'])
    if a=='kitchen':
        k=b['station']
        o['stations'][k]={'Queued':'Preparing','Preparing':'Ready','Ready':'Served'}[o['stations'][k]]
        return dict(id=o['id'],station=k,status=o['stations'][k])
    require(a=='pay')
    sh=shift(s,u)
    require(o.get('owner',u)==u,'Different cashier')
    due=o['totals']['total']-sum(p['cash']+p['card'] for p in o['payments'])
    card=number(b['card'],due);cash=number(b['cash'])
    require(card+cash>0 and (not card or 'card' in c['methods']) and (not cash or 'cash' in c['methods']))
    require(not card or card<due or not cash)
    if card: cardref(s,b['ref'])
    change=max(0,cash+card-due)
    pay=dict(tx=tx,at=now(),cash=cash-change,card=card,change=change,ref=b['ref'] if card else '',order=o['id'],shift=sh['id'])
    sh['cash']+=cash-change;sh['card']+=card
    o['payments'].append(pay);o['owner']=u
    if cash+card>=due:
        o['closed']=now();s['receipts'].append(o);del s['orders'][table]
        return dict(payment=pay,receipt=o)
    return dict(payment=pay,remaining=due-cash-card)

def api(b,token):
    s=read();a=b['action'];warning='';result={}
    if a=='health':
        require(db.execute('select count(*) from register').fetchone()[0] in (0,1))
        return dict(mode=MODE,backup=LAST_BACKUP,warning=LAST_ERROR)
    if a=='status':
        return dict(setup=not s['users'],build=BUILD,mode=MODE)
    if a in ('setup','login'):
        u=label(b['name'])
        if a=='setup':
            require(not s['users'] and secrets.compare_digest(b['code'],(HOME/'setup.txt').read_text().strip()),'Invalid activation')
            require(re.fullmatch('[A-Za-z0-9._-]+',u))
            s['users'][u]=account(b['password'],'administrator')
        else:
            u=employee_name(s,u)
            identify(s,u,b['password'])
        warning=commit(s,u,a,uid(),{})
        if a=='setup': (HOME/'setup.txt').unlink(missing_ok=True)
        token=secrets.token_urlsafe(32)
        sessions[token]=(u,time.monotonic())
    require(token in sessions,'Locked')
    u,t=sessions[token]
    if a=='lock' or time.monotonic()-t>=TTL:
        del sessions[token]
        commit(s,u,'lock',uid(),{})
        return {'locked':True}
    sessions[token]=(u,time.monotonic())
    role=s['users'][u]['role'];permissions=roles[role].split()
    pending=HOME/'onboarding.dpapi'
    if a=='validateDraft':
        require(LIVE and role=='administrator','Administrator required')
        try:checkconfig(b['config'],review=True)
        except KeyError as exc:raise ValueError('Missing configuration field '+str(exc))
        except (TypeError,AttributeError):raise ValueError('Check menu, recipes, devices and opening counts')
        return {'valid':True}
    if a=='saveDraft':
        require(LIVE and role=='administrator' and not s['config'],'Draft only available before activation')
        data=b['config']
        for key in ('confirmBusiness','confirmMenu','confirmRates','confirmStock'):data.pop(key,None)
        checkconfig(data,review=True)
        require(len(dump(data).encode())<6500000,'Reduce draft size')
        current=hashlib.sha256(pending.read_bytes()).hexdigest() if pending.exists() else ''
        require(current==b.get('draftId'),'Draft changed in another window. Reload before editing.')
        encrypted=protect(dump(data).encode())
        tmp=pending.with_suffix('.tmp')
        tmp.write_bytes(encrypted)
        require(json.loads(protect(tmp.read_bytes(),True))==data,'Draft verification failed')
        tmp.replace(pending)
        return {'draftId':hashlib.sha256(encrypted).hexdigest()}
    if a=='shutdown':
        require(role=='administrator' and b.get('version')==s['version'],'Administrator refresh required')
        require(not s['orders'] and all(v.get('closed') for v in s['shifts'].values()),'Close orders and shifts before shutting down')
        verify(db);backup()
        commit(s,u,'shutdown',uid(),{})
        import threading
        threading.Thread(target=server.shutdown,daemon=True).start()
        return {'stopped':True}
    if a not in ('setup','login','read'):
        require(a in permissions and a!='approve','Permission denied')
        if a=='audit':
            verify(db)
            return {'events':[json.loads(row[0]) for row in db.execute('select body from events order by rowid')]}
        tx=b['tx']
        require(re.fullmatch('[a-f0-9-]{32,36}',tx) and not db.execute('select 1 from events where tx=?',(tx,)).fetchone(),'Duplicate transaction')
        require(b['version']==s['version'],'Conflict. Refresh before continuing.')
        result=execute(s,u,a,b,tx)
        warning=commit(s,u,a,tx,result)
    if 'audit' in permissions:s['liability']=summary(s)
    if LIVE and role=='administrator' and not s['config']:
        s['draftId']=''
        if pending.exists():
            try:
                raw=pending.read_bytes()
                data=json.loads(protect(raw,True))
                checkconfig(data,review=True)
                s['onboarding']=data
                s['draftId']=hashlib.sha256(raw).hexdigest()
            except Exception:warning='Cannot read protected draft. Reimport your JSON.'
    users=s.pop('users')
    if role=='administrator':s['team']={n:[v['role'],v.get('disabled',False)] for n,v in users.items()}
    s['legacyCount']=len(s.pop('legacy',{}).get('orders',[]))
    if 'audit' not in permissions:
        s['shifts']={u:s['shifts'].get(u)}
        if role=='kitchen':
            def prep(o):return {k:o[k] for k in ['id','table','lines','stations','routing'] if k in o}
            s['receipts']=[prep(o) for o in s['receipts'] if any(v!='Served' for v in o['stations'].values())]
            s['orders']={t:prep(o) for t,o in s['orders'].items() if o['stations']}
        else:s['receipts']=[o for o in s['receipts'] if o['owner']==u]
        s.pop('po',None)
        s['refunds']=[];s['movements']=[];s['references']=[]
    return dict(backup=LAST_BACKUP,mode=MODE,token=token,name=u,role=role,permissions=permissions,state=s,warning=warning,result=result)
class Handler(BaseHTTPRequestHandler):
    def setup(self):
        super().setup()
        self.connection.settimeout(4)
    def log_message(self,*args): pass
    def reply(self,body,mime='application/json',code=200):
        if not isinstance(body,bytes):body=dump(body).encode()
        self.send_response(code)
        self.send_header('Content-Type',mime)
        self.send_header('Content-Length',str(len(body)))
        self.send_header('Cache-Control','no-store')
        self.send_header('X-Content-Type-Options','nosniff')
        self.send_header('Content-Security-Policy',"default-src 'self'; frame-ancestors 'none'; img-src 'self' data:; object-src 'none'; base-uri 'none'")
        self.end_headers();self.wfile.write(body)
    def do_GET(self):
        name='index.html' if self.path=='/' else self.path[1:]
        mime={'html':'text/html; charset=utf-8','css':'text/css','js':'application/javascript','jpg':'image/jpeg','png':'image/png','webmanifest':'application/manifest+json'}
        if name not in PUBLIC or self.headers.get('Host')!=ORIGIN[7:]:return self.reply({},code=404)
        raw=(ROOT/name).read_bytes()
        if name=='manifest.webmanifest' and not LIVE:
            raw=raw.replace(b'Sonrisa POS',b'Sonrisa Training')
        self.reply(raw,mime[name.split('.')[-1]])
    def do_POST(self):
        try:
            require(self.path=='/api' and self.headers.get('Host')==ORIGIN[7:] and self.headers.get('Origin')==ORIGIN)
            require(self.headers.get('Content-Type')=='application/json')
            n=number(int(self.headers['Content-Length']),8000000,1)
            response=api(json.loads(self.rfile.read(n)),self.headers.get('X-Session',''))
        except (ValueError,KeyError,TypeError,AttributeError,IndexError,OverflowError) as e:
            return self.reply({'error':str(e) if type(e)==ValueError else 'Invalid input or missing record'},code=400)
        except Exception:
            return self.reply({'error':'Service error. Verify receipt history before retrying.'},code=500)
        self.reply(response)
PUBLIC=['commercial.js','food.jpg','index.html','theme.css','screens.js','app.js','sw.js','icon-192.png','icon-512.png','manifest.webmanifest']
if __name__=='__main__':
    import msvcrt
    HOME.mkdir(exist_ok=True,parents=True)
    lockfile=(HOME/'service.lock').open('a+b')
    msvcrt.locking(lockfile.fileno(),msvcrt.LK_NBLCK,1)
    if len(sys.argv)>1 and sys.argv[1]=='restore':
        recover(sys.argv[2]);print('Verified and recovered');sys.exit()
    BUILD=json.loads((ROOT/'build.json').read_text())
    for name in PUBLIC+['register.py','finance.py']:
        require(hashlib.sha256((ROOT/name).read_bytes()).hexdigest()==BUILD['hashes'][name],'Release file mismatch: '+name)
    with HTTPServer(('127.0.0.1',PORT),Handler) as server:
        db=connect()
        if not read()['users'] and not (HOME/'setup.txt').exists():
            (HOME/'setup.txt').write_text(secrets.token_hex(12))
        if read()['users']:
            try:backup()
            except Exception:LAST_ERROR='Backup unavailable. Check destination.'
        print(ORIGIN,'First-use activation file:',HOME/'setup.txt',flush=True)
        server.serve_forever()

