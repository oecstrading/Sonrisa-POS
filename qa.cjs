const {chromium}=require('playwright-core'), assert=require('node:assert/strict');
const fs=require('node:fs'),http=require('node:http'),path=require('node:path');
const server=http.createServer((req,res)=>{
 const file=req.url==='/'?'index.html':req.url.slice(1);
 if(!['index.html','sw.js','manifest.webmanifest','icon-192.png','icon-512.png'].includes(file))return res.writeHead(404).end();
 res.setHeader('Content-Type',({'html':'text/html; charset=utf-8','js':'application/javascript','png':'image/png','webmanifest':'application/manifest+json'})[file.split('.').pop()]);
 res.end(fs.readFileSync(path.join(__dirname,file)));
});
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const url='http://127.0.0.1:'+server.address().port+'/';
 const profile=fs.mkdtempSync(path.join(require('node:os').tmpdir(),'sonrisa-qa-'));
 const launch=()=>chromium.launchPersistentContext(profile,{channel:'msedge',headless:true});
 let ctx=await launch();
 try{
 console.log('Edge',ctx.browser().version());
 let p=await ctx.newPage(),errors=[];
 p.setDefaultTimeout(3500);
 p.on('pageerror',e=>errors.push(e.message));
 const ev=fn=>p.evaluate(fn),click=s=>p.locator(s).first().click();
 const login=async()=>{await p.selectOption('[name=role]','manager');await p.fill('[name=pin]','2468');await click('[data-form=login] button')};
 await p.goto(url);
 await p.waitForFunction(()=>!!navigator.serviceWorker.controller);
 await login();
 await click('[data-page="My shift"]');
 await p.fill('[name=cash]','100');await click('[data-form=shift-open] button');
 assert.equal(await ev(()=>openShift(data).opening),100);
 assert.deepEqual(await ev(()=>totals([{price:19.99,qty:3}],{service:10,tax:12.5})),{sub:59.97,service:6,tax:8.25,total:74.22});
 await ev(()=>transact(d=>{d.settings.service=10;d.settings.tax=12.5;d.cart.push(lineFor(d,'beer'))}));
 await click('[data-page=Sales]');
 await p.fill('[name=ref]','QA-01');await click('[data-form=hold] button');
 await click('[data-page="Open tickets"]');await click('[data-resume]');
 await p.fill('[name=tender]','60');await click('[data-form=sale] button');
 assert.equal(await ev(()=>data.orders.length),0);
 await p.fill('[name=tender]','80');await click('[data-form=sale] button');
 assert.deepEqual(await ev(()=>[data.orders[0].change,data.stock.Bar.piton,data.held.length]),[18.12,11,0]);
 console.log('PASS float, tax, hold/resume, underpayment, cash, change, stock');
 await ev(()=>transact(d=>{
 const main=d.menu.find(m=>m.group===meal&&!m.disabled&&m.recipe.length);
 const sides=d.menu.filter(m=>m.group===side&&!m.disabled).slice(0,3);
 d.cart.push(lineFor(d,main.id,sides.map(m=>m.id)));
 return sale(d,{type:'Dine-in',reference:'QA',payment:'Card (external terminal)'});
 }));
 assert.equal(await ev(()=>data.orders.length),2);
 await click('[data-page="Kitchen & bar"]');
 for(const station of ['Kitchen','Bar'])for(const status of ['Preparing','Ready','Served']){
 await click('[data-ticket$="|'+station+'"]');
 assert.equal(await p.evaluate(st=>data.orders.find(o=>o.stations[st]).stations[st],station),status);
 }
 await click('[data-page=Reports]');await click('[data-receipt="SON-00001"]');
 assert.match(await p.innerText('#dialogBody'),/61\.88/);await click('[data-close]');
 console.log('PASS card record, meal with sides, kitchen and bar, receipt');
 const failures=[];
 const card=await ev(()=>data.orders[1].totals.total);
 assert.equal(card,92.81);
 assert.equal(await ev(()=>{const d=copy(data);refund(d,d.orders[1].ref,'prepared','QA');return JSON.stringify(d.stock)===JSON.stringify(data.stock)}),true);
 await click('[data-refund="SON-00001"]');
 await p.selectOption('[name=mode]','restore');await p.fill('[name=reason]','QA return');await click('[data-form=refund] button');
 assert.deepEqual(await ev(()=>[data.stock.Bar.piton,shiftCash(data,openShift(data))]),[12,10000]);
 assert.equal(await ev(()=>transact(d=>refund(d,'SON-00001','restore','twice'))),false);
 assert.equal(await ev(()=>transact(d=>adjust(d,[{location:'Bar',ingredient:'piton',delta:-20}],'Waste','QA'))),false);
 assert.equal(await ev(()=>transact(d=>{
 operate(d,'purchase',{ref:'PO',supplier:'QA',ingredient:'piton',location:'Storeroom',qty:3,cost:4});
 operate(d,'purchase-receive',{ref:'GR',qty:3},d.purchases[0].id);
 operate(d,'transfer-order',{ref:'T',ingredient:'piton',location:'Storeroom',to:'Bar',qty:2});
 operate(d,'transfer-receive',{ref:'GR2',qty:2},d.transfers[0].id);
 })),true);
 assert.deepEqual(await ev(()=>[data.stock.Bar.piton,data.stock.Storeroom.piton]),[14,21]);
 await click('[data-page="My shift"]');await p.fill('[name=cash]','100');await click('[data-form=shift-close] button');
 assert.equal(await ev(()=>data.shifts[0].variance),0);
 console.log('PASS refund, duplicate rejection, negative stock, purchase, transfer, close. Net XCD',card);
 await click('[data-page=Settings]');
 const before=await ev(()=>JSON.stringify(data));
 await p.setInputFiles('#restore',{name:'bad.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify({...JSON.parse(before),number:1}))});
 await p.waitForFunction(()=>document.querySelector('#notice').textContent.includes('Invalid'));
 assert.equal(await ev(()=>JSON.stringify(data)),before);
 for(const kind of ['sales','stock','ledger']){
 const [csv]=await Promise.all([p.waitForEvent('download'),evString(kind)]);
 const rows=fs.readFileSync(await csv.path(),'utf8').trim().split(/\r?\n/);
 assert.ok(rows.length>=3);
 if(kind==='sales')assert.ok(rows[1].includes('SON-00001')&&rows[1].includes('true'));
 }
 function evString(kind){return p.evaluate(k=>exportCsv(k),kind)}
 console.log('PASS prepared refund, invalid backup rejection and CSV exports');
 const [download]=await Promise.all([p.waitForEvent('download'),click('[data-backup]')]);
 const backup=fs.readFileSync(await download.path());
 const clean=await chromium.launch({channel:'msedge'});
 try{
 const target=await clean.newPage();
 await target.goto(url);
 await target.evaluate(()=>{session='manager';page='Settings';render()});
 target.on('dialog',d=>d.accept());
 await target.setInputFiles('#restore',{name:'qa.json',mimeType:'application/json',buffer:backup});
 await target.waitForFunction(()=>data.orders.length===2,null,{timeout:4000});
 const restored=await target.evaluate(()=>JSON.parse(JSON.stringify(data)));
 for(const k of ['stock','orders','shifts','movements','number'])assert.deepEqual(restored[k],JSON.parse(before)[k]);
 console.log('PASS independent profile recovery');
 }finally{await clean.close()}
 await ev(()=>transact(d=>{d.number=99}));
 p.on('dialog',d=>d.accept());
 await p.setInputFiles('#restore',{name:'qa.json',mimeType:'application/json',buffer:backup});
 await p.waitForFunction(()=>data.number===3);
 await ctx.setOffline(true);await new Promise(r=>server.close(r));
 await ctx.close();
 ctx=await launch();await ctx.setOffline(true);
 p=await ctx.newPage();p.setDefaultTimeout(4000);
 p.on('pageerror',e=>errors.push(e.message));
 await p.goto(url+'index.html');await login();
 assert.deepEqual(await ev(()=>[data.orders.length,data.stock.Bar.piton,data.shifts[0].variance,data.number]),[2,14,0,3]);
 assert.deepEqual(errors,[]);
 console.log('PASS JSON download/restore, offline Edge restart with server stopped, persistent orders');
 await click('[data-page=Reports]');
 assert.match(await p.innerText('body'),/92\.81 net recorded sales/);
 assert.equal(await ev(()=>transact(d=>{
 operate(d,'shift-open',{cash:50});
 adjust(d,[{ingredient:'piton',location:'Bar',delta:-1}],'Waste','QA');
 for(let i=0;i<2;i++){
 d.cart=[lineFor(d,'beer')];
 sale(d,{payment:'Cash',type:'Pickup',reference:'offline',tender:70});
 }
 operate(d,'shift-close',{cash:173.76});
 })),true);
 await ctx.setOffline(false);
 await p.reload();await login();
 assert.deepEqual(await ev(()=>[data.orders.length,data.stock.Bar.piton,data.shifts.at(-1).variance]),[4,11,0]);
 console.log('PASS offline sales, waste, reconnect, second shift close');
 await check('waiter refund refused',()=>{session='waiter';try{refund(copy(data),'SON-00002','prepared','QA');return false}catch(e){return e.message.includes('authorized')}finally{session='manager'}});
 await check('storage quota rollback',()=>{const original=Storage.prototype.setItem;try{Storage.prototype.setItem=()=>{throw new DOMException('Quota','QuotaExceededError')};return !transact(d=>d.number++)&&data.number===5}finally{Storage.prototype.setItem=original}});
 await check('stale window refused',()=>{const saved=localStorage.getItem(key);try{localStorage.setItem(key,JSON.stringify({...data,number:6}));return !transact(d=>d.number++)&&data.number===5}finally{localStorage.setItem(key,saved)}});
 await check('original sale period',()=>{data.orders[0].time='2026-12-01T12:00:00Z';data.orders[0].refund.time='2026-12-02T12:00:00Z';historyFrom=historyTo='2026-12-01';return reportsView().includes('EC$61.88 net')});
 async function check(label,fn){if(await ev(fn))console.log('PASS',label);else failures.push(label)}
 await check('next-day refund',()=>{data.orders[0].time='2026-12-01T12:00:00Z';data.orders[0].refund.time='2026-12-02T12:00:00Z';historyFrom=historyTo='2026-12-02';return reportsView().includes('EC$-61.88 net')});
 await check('invalid payment rejected',()=>{let d=copy(data);operate(d,'shift-open',{cash:0});d.cart=[lineFor(d,'beer')];try{sale(d,{payment:'invalid'});return false}catch{return true}});
 await ev(()=>localStorage.setItem(key,'broken'));
 await p.reload();
 await check('damaged storage preserved',()=>localStorage.getItem('sonrisa-pos-v1')==='broken');
 assert.deepEqual(failures,[]);
 }finally{await ctx.close();fs.rmSync(profile,{recursive:true,force:true,maxRetries:5})}
})().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>server.close());
