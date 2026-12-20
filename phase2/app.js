'use strict';
const $=s=>document.querySelector(s), screenBox=$('#screen'), esc=x=>String(x??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;').replaceAll('>','&gt;');
let auth,st,c,view='',table='',cart={},draft,step=0,timer,revision,legacy,offline=false;
const money=v=>(c.currency||'XCD')+' '+(v/100).toFixed(2),can=a=>auth.permissions.includes(a);
const input=(k,title,type='text',value='',extra='')=>'<label>'+esc(title)+'<input name="'+k+'" type="'+type+'" value="'+esc(value)+'" '+extra+'></label>';
const amt=(k,t,v=0)=>input(k,t,'number',v,'required min="0" step="0.01"');
const options=(k,t,items,current)=>'<label>'+esc(t)+'<select name="'+k+'">'+items.map(i=>'<option '+(current===i?'selected':'')+'>'+esc(i)+'</option>').join('')+'</select></label>';
const btn=(act,title,val='')=>'<button type="button" data-act="'+act+'" data-val="'+esc(val)+'">'+esc(title)+'</button>';
const form=(id,body,submit)=>'<form data-id="'+id+'">'+body+'<button class="primary">'+esc(submit)+'</button></form>';
const grid=(headers,rows)=>'<div class="table-wrap"><table><thead><tr>'+headers.map(x=>'<th>'+esc(x)+'</th>').join('')+'</tr></thead><tbody>'+rows.map(row=>'<tr>'+row.map(x=>'<td>'+esc(x)+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
function say(msg,err=false){$('#message').textContent=msg;$('#message').className='status-band'+(err?' error':'')}
const sample=()=>({business:'Sonrisa QA',address:'Training register',currency:'XCD',logo:'',tables:['Table 1','Table 2','Pickup'],suppliers:['QA Foods'],methods:['cash','card'],ingredients:['rice','juice'],opening:{Store:{rice:500000,juice:300000},Kitchen:{rice:100000},Bar:{juice:100000}},menu:{'Rice bowl':{price:1200,station:'Kitchen',recipe:{rice:250}},'Fruit juice':{price:400,station:'Bar',recipe:{juice:200}}},vat:1250,service:1000,other:0,peripherals:{printer:'Browser',drawer:'Manual',scanner:'Keyboard'}});
async function api(action,b={}){
 const r=await fetch('/api',{method:'POST',headers:{'Content-Type':'application/json','X-Session':auth?.token||''},body:JSON.stringify({...b,action,version:st?.version,tx:crypto.randomUUID()})});
 const v=await r.json();
 if(v.locked||v.error==='Locked'){location.reload();throw Error('Locked')}
 if(v.error)throw Error(v.error);
 if(v.state){auth=v;st=v.state;c=st.config}
 return v
}
function touch(){clearTimeout(timer);if(auth)timer=setTimeout(lock,599000)}
async function lock(){screenBox.replaceChildren();$('dialog').close();$('#paper').replaceChildren();try{await api('lock')}finally{location.reload()}}
$('#lock').onclick=lock;
for(const type of ['keydown','pointerdown'])document.addEventListener(type,touch);
async function start(){
 const {setup,build}=await api('status');
 $('#build').textContent=build.version+' · '+build.date+' · '+build.commit;
 screenBox.innerHTML='<article><h2>'+(setup?'Activate this QA register':'Staff sign-in')+'</h2>'+form(setup?'setup':'login',(setup?'<p>Use the one-time value in QA-Data/setup.txt beside the application folder. Create your own administrator.</p>'+input('code','Activation code','password'):'')+input('name','Employee')+input('password','Password · at least 12 characters','password','','required minlength="12"'),setup?'Create administrator':'Sign in')+'</article>';
}
if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js');
start().catch(()=>say('Start the local QA service and reload. No internet connection is required.',true));
const pages=()=>Object.entries({'Register':'send','Kitchen & bar':'kitchen','My shift':'open','Inventory':'receive','Reports':'audit','Setup':'config','Staff':'user','Diagnostics':'audit'}).filter(([,a])=>can(a)).map(([p])=>p);
const outstanding=o=>o.totals.total-o.payments.reduce((s,p)=>s+p.cash+p.card,0);
function draw(){
 const links=pages();
 if(!c.business)view=can('config')?'Setup':'';
 else if(!links.includes(view))view=links[0];
 $('#brand').textContent=(c.business||'Sonrisa')+' · QA';
 $('#logo').src=c.logo||'icon-192.png';
 $('#lock').hidden=false;$('#identity').textContent=auth.name+' · '+auth.role;
 $('nav').innerHTML=links.map(p=>btn('page',p,p)).join('')+btn('refresh','Refresh');
 const sh=st.shifts[auth.name];
 if(!c.business&&!can('config')){screenBox.textContent='Administrator setup required.';return}
 if(view==='Setup'){wizard();return}
 if(view==='Staff'){
 screenBox.innerHTML=grid(['Employee','Role','Disabled'],Object.entries(st.team).map(([n,r])=>[n,...r]))+form('user',input('name','New or existing employee')+options('role','Role',['waiter','cashier','kitchen','manager','administrator'])+input('password','New password','password')+input('disable','Disable this employee','checkbox'),'Create or replace access');return}
 if(view==='My shift'){
 screenBox.innerHTML='<h2>My shift</h2>'+(sh?grid(['Float','Net cash','Card','Cash variance','Card variance'],[[sh.opening,sh.cash,sh.card,sh.variance,sh.cardVariance].map(n=>n==null?'Open':money(n))]):'')+(sh&&!sh.closed?form('close',amt('cash','Counted cash')+amt('card','Terminal settlement'),'Close shift'):form('open',amt('cash','Opening float'),'Open shift'));return}
 if(view==='Register'){
 table=table||c.tables[0];const o=st.orders[table];
 screenBox.innerHTML='<div class="row">'+c.tables.map(t=>btn('table',t+(st.orders[t]?' · '+money(outstanding(st.orders[t])):''),t)).join('')+'</div><div class="layout"><section><h2>Menu</h2><div class="cards">'+Object.entries(c.menu).map(([n,m])=>'<button class="item" data-act="add" data-val="'+esc(n)+'"><strong>'+esc(n)+'</strong><p class="card-price">'+money(m.price)+'</p>'+esc(m.station)+'</button>').join('')+'</div></section><aside class="register-summary"><h2>'+esc(table)+'</h2>'+Object.entries(cart).map(([n,q])=>'<p>'+q+' × '+esc(n)+' '+money(c.menu[n].price*q)+btn('remove','−',n)+'</p>').join('')+
 form('send',amt('discount','Discount',(o?.totals.discount||0)/100)+(!can('approve')?input('approver','Supervisor for discount')+input('approval','Supervisor password','password'):''),'Send / update kitchen')+
 (o?'<p>Service '+money(o.totals.service)+' · VAT '+money(o.totals.vat)+' · Other '+money(o.totals.other)+'</p><p class="money">Due '+money(outstanding(o))+'</p>'+form(can('void')?'void':'cancel',input('reason','Cancellation reason'),'Cancel ticket')+(can('pay')?form('pay',amt('cash','Cash received')+amt('card','External card amount')+input('ref','Terminal alias only · no card data'),'Record payment'):''):'')+'</aside></div>';return}
 if(view==='Kitchen & bar'){
 screenBox.innerHTML='<h2>Kitchen & bar</h2>'+Object.values(st.orders).concat(st.receipts).map(o=>Object.entries(o.stations).filter(([,v])=>v!=='Served').map(([k,v])=>'<article><h3>'+esc(o.table)+' · '+k+' · '+v+'</h3>'+Object.entries(o.lines).filter(([n])=>(o.routing?.[n]||c.menu[n]?.station)===k).map(([n,q])=>'<p>'+q+' × '+esc(n)+'</p>').join('')+btn('kitchen','Advance',JSON.stringify({table:o.table,station:k,id:o.id}))+'</article>').join('')).join('');return}
 if(view==='Inventory'){
 const places=['Store','Kitchen','Bar'];
 screenBox.innerHTML='<h2>Inventory</h2>'+grid(['Ingredient',...places],c.ingredients.map(i=>[i,...places.map(l=>(st.stock[l][i]||0)/1000)]))+form('stock',options('mode','Movement',['receive','transfer','waste'])+options('item','Ingredient',c.ingredients)+options('location','Source or receiving location',places)+options('to','Transfer destination',places)+input('quantity','Quantity','number','','step=".001" min=".001" required')+input('ref','Unique delivery / movement ID')+options('supplier','Supplier',c.suppliers)+amt('cost','Purchase cost'),'Post movement');return}
 if(view==='Reports'){
 const sum=k=>st.receipts.reduce((n,o)=>n+o.totals[k],0),refunds=st.refunds.reduce((n,r)=>n+r.cash+r.card,0);
 screenBox.innerHTML='<h2>Management · all trading dates</h2>'+grid(['Gross','Discount','Service','VAT','Other','Refunded','Net incl. tax'],[[sum('gross'),sum('discount'),sum('service'),sum('vat'),sum('other'),refunds,sum('total')-refunds].map(money)])+'<p>'+st.movements.length+' inventory movements · '+st.legacyCount+' archived legacy receipts</p>'+btn('csv','Accounting CSV')+btn('audit','Activity JSON')+grid(['Cashier','Opening time','Net cash','Card','Cash variance','Card variance'],Object.entries(st.shifts).filter(([,v])=>v).map(([n,h])=>[n,h.opened,...[h.cash,h.card,h.variance,h.cardVariance].map(x=>x==null?'Open':money(x))]))+
 st.receipts.slice().reverse().map(o=>'<article>'+esc(o.closed)+' · '+esc(o.table)+' · '+money(o.totals.total)+btn('receipt','Receipt',o.id)+form('refund',input('id','','hidden',o.id)+amt('cash','Cash refund')+amt('card','Card refund')+input('ref','Refund terminal alias')+input('reason','Reason'),'Post refund')+'</article>').join('');return}
 screenBox.innerHTML='<h2>Equipment diagnostics</h2>'+grid(['Device','Configured'],Object.entries(c.peripherals))+btn('print','Preview test receipt')+form('scan',input('scan','Scan a synthetic barcode and press Enter'),'Check input')+'<p>Drawer test requires an approved printer interface. No pulse sent. Check the physical drawer, cable and key with site staff.</p><p>Browser network flag · '+navigator.onLine+' · Local database revision '+st.version+'</p>'
}

const sections=[['Business','business','address','currency'],['Service','tables','suppliers','methods','peripherals'],['Inventory','ingredients','opening'],['Menu and recipes','menu'],['Rates and review','vat','service','other']];
function wizard(){
 draft??=c.business?structuredClone(c):sample();
 const [title,...keys]=sections[step];
 screenBox.innerHTML='<h2>Onboarding · '+(step+1)+' / 5 · '+title+'</h2><p>Prices in cents · rates in basis points (100 = 1%) · quantities in thousandths. Opening stock applies once. After saving, add employees and assign roles in Staff.</p>'+
 btn('template','Download JSON template')+input('import','Load configuration or closed pilot backup','file')+
 form('wizard',keys.map(k=>typeof draft[k]==='object'?'<label>'+k+'<textarea name="'+k+'">'+esc(JSON.stringify(draft[k],null,2))+'</textarea></label>':input(k,k,typeof draft[k]==='number'?'number':'text',draft[k])).join('')+(step===0?input('logo','PNG or JPEG under 64 KB','file'):'')+(step?btn('back','Back'):'')+(step===4?'<pre>'+esc(JSON.stringify({...draft,logo:!!draft.logo},null,2))+'</pre>':''),step===4?'Validate and save':'Next')+btn('validation','Download validation report')
}
function convert(old){
 const d=sample();d.vat=Math.round(old.settings.tax*100);d.service=Math.round(old.settings.service*100);
 d.ingredients=old.ingredients.map(i=>i.id);
 d.opening=Object.fromEntries(Object.entries(old.stock).map(([l,x])=>[l==='Storeroom'?'Store':l,Object.fromEntries(Object.entries(x).map(([k,q])=>[k,Math.round(q*1000)]))]));
 d.menu={};
 for(const m of old.menu.filter(m=>!m.disabled&&m.recipe.length)){
 const id=m.name+' ['+m.id+']';d.menu[id]={price:Math.round(m.price*100),station:m.station,recipe:Object.fromEntries(m.recipe.map(r=>[r.ingredient,Math.round(r.qty*1000)]))}}
 return d
}
document.addEventListener('change',async e=>{
 if(e.target.name!=='import'||!e.target.files.length)return;
 try{const obj=JSON.parse(await e.target.files[0].text());const d=obj.orders?convert(obj):obj;
 for(const k of Object.keys(sample()))if(!(k in d))throw Error('Missing '+k);
 draft=d;legacy=obj.orders?obj:null;step=0;wizard();say('Loaded for review. Validate all five steps.')}catch(e){say(e.message,true)}
});
function download(file,text){
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text]));a.download=file;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)
}
function receipt(o){
 $('#paper').innerHTML='<h2>'+esc(c.business)+'</h2>'+esc(c.address)+'<p>'+esc(o.id)+' · '+esc(o.table)+'</p>'+grid(['Item','Qty'],Object.entries(o.lines))+grid(['Component','Amount'],Object.entries(o.totals).map(([k,v])=>[k,money(v)]))+grid(['Cash','Card','Change','Reference'],o.payments.map(p=>[money(p.cash),money(p.card),money(p.change),p.ref]))+'<p>QA · simulated</p>';
 $('dialog').showModal()
}
$('#print').onclick=()=>window.print();
function reset(){cart=structuredClone(st.orders[table]?.lines||{});revision=st.version}
async function post(action,b){
 const v=await api(action,b);touch();
 if(action==='config'||action==='migrate'){draft=null;legacy=null;step=0;table='';view='Staff'}
 reset();draw();say(v.warning||('Saved · '+action+' · revision '+st.version),!!v.warning);
 if(v.result.receipt)receipt(v.result.receipt);
 if(v.result.remaining)say('Remaining '+money(v.result.remaining))
}
function fail(e){say(e.message,true)}
document.addEventListener('click',async e=>{
 const el=e.target.closest('[data-act]');if(!el)return;
 const {act,val}=el.dataset;
 try{
 if(act==='refresh'){await api('read');reset();say('Refreshed')}
 if(act==='page'){view=val;reset()}
 if(act==='table'){table=val;reset()}
 if(act==='add')cart[val]=(cart[val]||0)+1;
 if(act==='remove'&&!--cart[val])delete cart[val];
 if(act==='kitchen')return await post(act,JSON.parse(val));
 if(act==='receipt')return receipt(st.receipts.find(o=>o.id===val));
 if(act==='print'){$('#paper').textContent='SONRISA QA | 1234567890 | EC$ 12.34 | END';return $('dialog').showModal()}
 if(act==='back')step--;
 if(act==='validation')return download('validation.txt',$('#message').textContent);
 if(act==='template')return download('configuration.json',JSON.stringify(sample(),null,2));
 if(act==='audit')return download('activity.json',JSON.stringify((await api('audit')).events,null,2));
 if(act==='csv'){
 const rows=[['time','transaction','event','order','gross','discount','service','vat','other','cash','card','terminal','employee']];
 for(const e of (await api('audit')).events){
 const p=e.details.payment||e.details,t=e.details.receipt?.totals||{};
 if(['pay','refund'].includes(e.action)){const sign=e.action==='pay'?1:-1;rows.push([e.at,e.tx,e.action,p.order||p.id,...['gross','discount','service','vat','other'].map(k=>t[k]||0),sign*p.cash,sign*p.card,p.ref,e.actor])}}
 return download('journal-cents.csv',rows.map(row=>row.map(x=>'"'+String(x).replaceAll('"','""')+'"').join(',')).join('\r\n'))
 }
 draw()
 }catch(e){fail(e)}
});
document.addEventListener('submit',async e=>{
 const f=e.target;let a=f.dataset.id;if(!a)return;e.preventDefault();
 const b=Object.fromEntries(new FormData(f));const submit=f.querySelector('.primary');submit.disabled=true;
 try{
 if(a==='scan')return say('Received '+b.scan.length+' characters · '+b.scan);
 if(a==='wizard'){
 for(const k of sections[step].slice(1)){
 draft[k]=typeof draft[k]==='object'?JSON.parse(b[k]):typeof draft[k]==='number'?Number(b[k]):b[k].trim()}
 if(b.logo?.size){if(b.logo.size>64000)throw Error('Logo too large');draft.logo=await new Promise((r,j)=>{const x=new FileReader();x.onload=()=>r(x.result);x.onerror=j;x.readAsDataURL(b.logo)})}
 if(step<4){step++;return wizard()}
 return await post(legacy?'migrate':'config',{config:draft,legacy})
 }
 if(a==='send')b.lines=cart;
 if(a==='stock'){a=b.mode;b.quantity=Math.round(Number(b.quantity)*1000)}
 if(a==='user')b.disable=!!b.disable;
 for(const k of ['discount','cash','card','cost'])if(k in b)b[k]=Math.round(Number(b[k])*100);
 if(['pay','send','cancel','void'].includes(a))b.table=table;
 await post(a,b)
 }catch(e){fail(e)}finally{submit.disabled=false}
});

