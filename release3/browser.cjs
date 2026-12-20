const {chromium}=require('playwright-core'), fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),crypto=require('node:crypto'),proc=require('node:child_process');
const tmp=fs.mkdtempSync(path.join(require('os').tmpdir(),'sonrisa-qa-')),port=19746,url='http://127.0.0.1:'+port;
const password=crypto.randomBytes(18).toString('hex');
let service,browser,p,errors=[];
async function start(){
 service=proc.spawn('python',['register.py'],{env:{...process.env,SONRISA_PORT:String(port),SONRISA_HOME:tmp},stdio:['ignore','pipe','inherit']});
 await new Promise((ok,no)=>{service.once('exit',()=>no(Error('service exit')));service.stdout.once('data',ok)})
}
async function stop(){const done=new Promise(ok=>service.once('exit',ok));service.kill();await done}
async function launch(){
 browser=await chromium.launch({channel:'msedge'});
 p=await (await browser.newContext()).newPage();p.setDefaultTimeout(8000);
 p.on('pageerror',e=>errors.push(e.message));
 await p.goto(url);
 await p.waitForSelector('[name=name]');
 await p.waitForFunction(()=>navigator.serviceWorker.controller);
 const build=JSON.parse(fs.readFileSync('build.json'));
 assert.ok((await p.innerText('#build')).includes(build.commit));
 for(const name of Object.keys(build.hashes).filter(n=>!n.endsWith('.py'))){
 const resp=await p.request.get(url+'/'+name);
 assert.equal(crypto.createHash('sha256').update(name==='manifest.webmanifest'?(await resp.text()).replaceAll('Sonrisa Training','Sonrisa POS'):await resp.body()).digest('hex'),build.hashes[name])}
 console.log('PASS served assets',build.commit);
}
const fill=(name,v)=>p.locator('[name="'+name+'"]').first().fill(String(v)),click=s=>p.locator(s).first().click(),page=v=>click('[data-val="'+v+'"]');
async function submit(id){await click('[data-id="'+id+'"] .primary');await p.waitForFunction(id=>document.querySelector('#message').textContent.includes('Saved · '+id)||(id==='pay'&&document.querySelector('#message').textContent.includes('Remaining'))||document.querySelector('#message').classList.contains('error'),id);assert.equal(await p.locator('#message.error').count(),0,await p.innerText('#message'))}
async function enter(id){await fill('name','testadmin');await fill('password',password);await submit(id)}
(async()=>{
 await start();await launch();
 await fill('code',fs.readFileSync(path.join(tmp,'setup.txt'),'utf8'));await enter('setup');
 for(let i=0;i<5;i++)await click('[data-id=wizard] .primary');
 await p.waitForSelector('[data-id=user]');
 await page('My shift');await fill('cash',50);await submit('open');
 await page('Register');await page('Shrimp in garlic cream');await page('Orange juice');await click('[data-act=route]');await p.waitForFunction(()=>document.querySelector('#message').textContent.includes('send'));
 await page('Kitchen & bar');assert.equal(await p.locator('[data-act=kitchen]').count(),2);
 await page('Register');await click('[data-act=charge]');await fill('cash',10);await submit('pay');
 await p.waitForFunction(()=>document.querySelector('#message').textContent.includes('Remaining'));
 await click('[data-act=charge]');await fill('card','50.00');await fill('ref','QA-101');await click('[data-id=pay] button.primary');await p.waitForSelector('#receipt[open]');
 assert.ok((await p.innerText('#paper')).includes('60.00'));await click('#receipt form button');
 await page('Reports');await fill('cash',1);await fill('reason','synthetic');await submit('refund');
 const [csv]=await Promise.all([p.waitForEvent('download'),click('[data-act=csv]')]);
 assert.equal(fs.readFileSync(await csv.path(),'utf8').split('\n').length,4);
 console.log('PASS wizard, float, table, routing, partial split, receipt, refund, journal export');
 const q=await p.context().newPage();await q.goto(url);
 await q.fill('[name=name]','testadmin');await q.fill('[name=password]',password);await q.click('.primary');
 await q.waitForSelector('[data-act=page]');
 await page('My shift');await fill('cash',59);await fill('card',50.00);await click('[data-id=close] button');await p.waitForSelector('#message.error');assert.match(await p.innerText('#message'),/Conflict/);
 await click('[data-act=refresh]');await p.waitForFunction(()=>document.querySelector('#message').textContent==='Refreshed');
 await fill('cash',59);await fill('card',50.00);await submit('close');
 assert.deepEqual(await p.evaluate(()=>[st.shifts.testadmin.variance,st.shifts.testadmin.cardVariance]),[0,0]);
 console.log('PASS simultaneous windows conflict and close');
 const session=await p.context().newCDPSession(p);
 await Promise.race([session.send('Page.crash').catch(()=>{}),new Promise(r=>p.once('crash',r))]);
 await browser.close();await stop();await start();await launch();await enter('login');
 assert.equal(await p.evaluate(()=>st.receipts.length),1);
 await p.context().route('**/*',route=>route.request().url().startsWith(url+'/')?route.continue():route.abort());
 await p.reload();await enter('login');
 await page('My shift');await fill('cash',10);await submit('open');
 await page('Register');await page('Orange juice');await click('[data-act=route]');await p.waitForFunction(()=>document.querySelector('#message').textContent.includes('send'));await click('[data-act=charge]');await fill('cash',10);await submit('pay');
 await p.context().unrouteAll();await p.reload();await enter('login');
 assert.equal(await p.evaluate(()=>st.receipts.length),2);
 console.log('PASS renderer crash, service restart, restricted browser networking with loopback, reconnect');
 assert.deepEqual(errors,[]);
})().catch(async e=>{console.error(e.message);if(p&&!p.isClosed())console.error(await p.innerText('#message').catch(()=>''));process.exitCode=1}).finally(async()=>{await browser?.close();if(service?.exitCode===null)service.kill();fs.rmSync(tmp,{recursive:true,force:true,maxRetries:6})})
