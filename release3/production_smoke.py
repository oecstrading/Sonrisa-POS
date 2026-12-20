"""Test the exact installer in a temporary Windows profile, without touching an installed till."""
from pathlib import Path
import tempfile,os,subprocess,sys,socket,json,time,re,secrets,sqlite3,urllib.request,csv
from playwright.sync_api import sync_playwright
def unopened():
    with socket.socket() as s:
        if s.connect_ex(('127.0.0.1',18745))==0:raise RuntimeError('Live port occupied. Use a dedicated acceptance PC.')
unopened()
ev=Path('evidence')
ev.mkdir(exist_ok=True)
with tempfile.TemporaryDirectory() as d:
    env=dict(os.environ,LOCALAPPDATA=d)
    home=Path(d)/'OECS-Sonrisa'/'production'
    def run(*args):
        return subprocess.check_output([sys.executable,'-I','start.py','--no-browser',*args],env=env,text=True)
    def start():
        text=run('--install')
        pid=int(re.search('Started service PID ([0-9]+)',text)[1])
        return pid
    def stop(pid):
        # Only the disposable child launched by this test.
        import signal
        os.kill(pid,signal.SIGTERM)
        time.sleep(.6)
    pid=start()
    try:
        assert 'Activation pending: True' in run('--check')
        assert 'Started service PID' not in run()
        with sqlite3.connect(home/'register.sqlite') as db:
            assert not db.execute('select count(*) from events').fetchone()[0]
            assert not db.execute('select count(*) from register').fetchone()[0]
        db.close()
        print('PASS installed clean production service, empty register, idempotent launcher, database diagnostics',flush=True)
        with sync_playwright() as pw:
            b=pw.chromium.launch(channel='msedge')
            ctx=b.new_context(viewport={'width':1440,'height':900})
            p=ctx.new_page();p.set_default_timeout(8000)
            url='http://127.0.0.1:18745/index.html'
            p.goto(url);p.wait_for_selector('[name=code]')
            assert p.inner_text('#mode').lower()=='production'
            p.screenshot(path=str(ev/'Clean-production.png'))
            def fill(k,x):p.locator('[name="'+k+'"]').first.fill(str(x))
            def submit(a):
                p.locator('[data-id="'+a+'"] .primary').first.click()
            password=secrets.token_urlsafe(24)
            fill('name','QAfixture');fill('password',password);fill('code',(home/'setup.txt').read_text());submit('setup')
            p.wait_for_selector('[name=business]')
            assert p.locator('[name=business]').input_value()==''
            for k in ['business','address','contact']:fill(k,'Synthetic')
            submit('wizard');fill('tables','["Desk"]');fill('suppliers','["QA"]');submit('wizard')
            fill('ingredients','["food"]');fill('opening','{"Store":{"food":0},"Kitchen":{"food":100000},"Bar":{"food":0}}');submit('wizard')
            fill('menu','{"Lunch":{"station":"Kitchen","price":1001,"recipe":{"food":1000}}}');submit('wizard')
            fill('vat',1250);fill('service',1000);fill('other',100)
            submit('wizard')
            assert p.locator('[name=confirmBusiness]').is_visible()
            for k in ['Menu','Rates','Stock','Business']:p.locator('[name=confirm'+k+']').check()
            submit('wizard');p.wait_for_selector('[data-id=user]')
            def nav(n):p.locator('nav').get_by_text(n,exact=True).click()
            nav('My shift');fill('cash',10);p.locator('[name=verified]').check();submit('open');p.wait_for_selector('[data-id=close]')
            ctx.route('**/*',lambda route:route.continue_() if route.request.url.startswith('http://127.0.0.1:18745/') else route.abort())
            nav('Register');p.locator('.product').click();fill_discount=p.locator('details summary').first;fill_discount.click();fill('discount','1')
            p.locator('[data-act=route]').click();p.get_by_text('Update order',exact=True).wait_for()
            p.locator('[data-act=charge]').click();p.locator('[data-act=exact]').click()
            assert p.locator('[name=cash]').input_value()=='11.24'
            submit('pay');p.wait_for_selector('#receipt[open]');p.locator('#receipt button').first.click()
            nav('Reports');fill('cash',11.24);fill('reason','QA return');submit('refund')
            p.get_by_text('Credit notes (1)',exact=True).wait_for()
            with p.expect_download() as info:p.locator('[data-act=csv]').click()
            rows=list(csv.DictReader(info.value.path().open(encoding='utf8')))
            assert len(rows)==2 and rows[1]['credit_note'].startswith('CN-')
            for k in ['gross','discount','service','vat','other','total','cash','card']:assert int(rows[0][k])+int(rows[1][k])==0,k
            print('PASS production wizard approvals, isolated offline sale and reversing journal',flush=True)
            p.wait_for_function('()=>!!navigator.serviceWorker.controller')
            stop(pid);pid=None
            p.reload();p.get_by_text('Start the local QA service',exact=False).or_(p.get_by_text('Start the local register',exact=False)).first.wait_for()
            assert p.locator('[data-id=pay]').count()==0
            pid=start();p.reload();p.wait_for_selector('[data-id=login]')
            fill('name','qafixture');fill('password',password);submit('login')
            p.wait_for_selector('[data-act=refresh]')
            assert p.evaluate('auth.name')=='QAfixture'
            assert p.evaluate('st.receipts.length===1&&st.refunds.length===1')
            print('PASS service interruption, blocked financial UI, restart and transaction recovery',flush=True)
            nav('My shift');fill('cash',10);fill('card',0);submit('close');p.wait_for_selector('[data-id=open]')
            nav('Settings');p.once('dialog',lambda modal:modal.accept());p.locator('[data-act=shutdown]').click()
            time.sleep(1)
            unopened();pid=None
            print('PASS administrator shutdown and service port release')
            b.close()
    finally:
        if pid:stop(pid)
