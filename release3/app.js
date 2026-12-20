'use strict';
const $=s=>document.querySelector(s), screenBox=$('#screen'), esc=x=>String(x??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;').replaceAll('>','&gt;');
let auth,st,c,view='',table='',cart={},draft,step=0,timer,revision,legacy,offline=false;
const money=v=>(c.currency==='XCD'?'EC$':c.currency+' ')+(v/100).toFixed(2),can=a=>auth.permissions.includes(a);
const input=(k,title,type='text',value='',extra='')=>'<label>'+esc(title)+'<input name="'+k+'" type="'+type+'" value="'+esc(value)+'" '+extra+'></label>';
const amt=(k,t,v=0)=>input(k,t,'number',v,'required min="0" step="0.01"');
const options=(k,t,items,current)=>'<label>'+esc(t)+'<select name="'+k+'">'+items.map(i=>'<option '+(current===i?'selected':'')+'>'+esc(i)+'</option>').join('')+'</select></label>';
const btn=(act,title,val='')=>'<button type="button" data-act="'+act+'" data-val="'+esc(val)+'">'+esc(title)+'</button>';
const form=(id,body,submit)=>'<form data-id="'+id+'">'+body+'<button class="primary">'+esc(submit)+'</button></form>';
const grid=(headers,rows)=>'<div class="table-wrap"><table><thead><tr>'+headers.map(x=>'<th>'+esc(x)+'</th>').join('')+'</tr></thead><tbody>'+rows.map(row=>'<tr>'+row.map(x=>'<td>'+esc(x)+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
function say(msg,err=false){$('#message').textContent=msg;$('#message').className='notice'+(err?' error':'')}
const sample=()=>({"business": "Sonrisa", "address": "QA register", "contact":"Training desk", "currency": "XCD", "logo": "", "tables": ["Takeaway", "Table 1", "Table 2", "Table 3", "Table 4", "Table 5", "Table 6", "Table 7", "Table 8"], "suppliers": ["QA Foods"], "methods": ["cash", "card"], "ingredients": ["shrimp", "chicken", "fish", "wings", "potatoes", "greens", "orange", "cake"], "opening": {"Store": {"shrimp": 100000, "chicken": 100000, "fish": 100000, "wings": 100000, "potatoes": 100000, "greens": 100000, "orange": 100000, "cake": 100000}, "Kitchen": {"shrimp": 100000, "chicken": 100000, "fish": 100000, "wings": 100000, "potatoes": 100000, "greens": 100000, "orange": 100000, "cake": 100000}, "Bar": {"shrimp": 100000, "chicken": 100000, "fish": 100000, "wings": 100000, "potatoes": 100000, "greens": 100000, "orange": 100000, "cake": 100000}}, "menu": {"Shrimp in garlic cream": {"category": "Mains", "icon": "🍤", "price": 5000, "station": "Kitchen", "recipe": {"shrimp": 1000}, "sort": 0}, "Grilled chicken": {"category": "Mains", "icon": "🍗", "price": 5000, "station": "Kitchen", "recipe": {"chicken": 1000}, "sort": 1}, "Fish of the day": {"category": "Mains", "icon": "🐟", "price": 5000, "station": "Kitchen", "recipe": {"fish": 1000}, "sort": 2}, "Chicken wings": {"category": "Bar bites", "icon": "🍗", "price": 5000, "station": "Kitchen", "recipe": {"wings": 1000}, "sort": 3}, "Fries": {"category": "Sides", "icon": "🍟", "price": 500, "station": "Kitchen", "recipe": {"potatoes": 1000}, "sort": 4}, "Garden salad": {"category": "Sides", "icon": "🥗", "price": 500, "station": "Kitchen", "recipe": {"greens": 1000}, "sort": 5}, "Orange juice": {"category": "Drinks", "icon": "🍊", "price": 1000, "station": "Bar", "recipe": {"orange": 1000}, "sort": 6}, "Chocolate cake": {"category": "Desserts", "icon": "🍰", "price": 600, "station": "Kitchen", "recipe": {"cake": 1000}, "sort": 7}}, "vat": 0, "service": 0, "other": 0, "peripherals": {"printer": "Browser", "drawer": "Manual", "scanner": "Keyboard"}});
async function api(action,b={}){
 const r=await fetch('/api',{method:'POST',headers:{'Content-Type':'application/json','X-Session':auth?.token||''},body:JSON.stringify({...b,action,version:st?.version,tx:crypto.randomUUID()})});
 const v=await r.json();
 if(v.locked&&action==='lock')return v;
 if(v.locked||v.error==='Locked'){location.reload();throw Error('Locked')}
 if(v.error)throw Error(v.error);
 if(v.state){if(v.backup&&!v.warning)$('#health').textContent='SQLite online / Backup '+v.backup.slice(0,16).replace('T',' ');auth=v;st=v.state;c=st.config}
 return v
}
function touch(){clearTimeout(timer);if(auth)timer=setTimeout(lock,599000)}
async function lock(){$('#payment').close();$('#payment').replaceChildren();screenBox.replaceChildren();$('#receipt').close();$('#paper').replaceChildren();try{await api('lock')}catch{auth=null}finally{location.reload()}}
$('#lock').onclick=lock;
for(const type of ['keydown','pointerdown'])document.addEventListener(type,touch);
async function start(){
 const {setup,build,mode}=await api('status');
 live=mode==='production';
 $('#mode').textContent=live?'Production':'Training';
 say(live?'Customer approval required before live trading':'Training only · Synthetic transactions');
 $('#build').textContent=build.version+' · '+build.date+' · '+build.commit;
 screenBox.innerHTML='<article><h2>'+(setup?'Activate this register':'Staff sign-in')+'</h2>'+form(setup?'setup':'login',(setup?'<p>Use the private setup code from the local installer. Create your own administrator.</p>'+input('code','Activation code','password'):'')+input('name','Employee')+input('password','Password · at least 12 characters','password','','required minlength="12"'),setup?'Create administrator':'Sign in')+'</article>';
}
if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js');
start().catch(()=>say('Start the local register service and reload. No internet connection is required.',true));
const pages=()=>Object.entries({'Register':'send','Dashboard':'audit','Open tickets':'send','Tables':'send','Kitchen & bar':'kitchen','Inventory':'receive','Purchasing':'purchase','Menu & recipes':'audit','Reports':'audit','My shift':'open','Settings':'audit'}).filter(([,a])=>can(a)).map(([p])=>p);
const outstanding=o=>o.totals.total-o.payments.reduce((s,p)=>s+p.cash+p.card,0);
function draw(){
 const links=pages();
 if(!c.business)view=can('config')?'Setup':'';
 else if(!links.includes(view)&&!['Setup','Staff','Diagnostics'].includes(view))view=links[0];
 $('#brand').textContent=(c.business||'Sonrisa');$('#currency').textContent='Restaurant POS · '+(c.currency||'XCD');$('#logo').hidden=!c.logo;
 $('#logo').src=c.logo||'icon-192.png';
 $('#lock').hidden=false;$('#identity').textContent=auth.name+' · '+auth.role;
 $('nav').innerHTML=links.map(p=>btn('page',p,p)).join('')+btn('refresh','Refresh');$('h1').textContent=view;for(const item of document.querySelectorAll('nav [data-val]'))item.classList.toggle('active',item.dataset.val===(links.includes(view)?view:'Settings'));
 const sh=st.shifts[auth.name];
 if(!c.business&&!can('config')){screenBox.textContent='Administrator setup required.';return}
 if(view==='Setup'){wizard();return}
 if(view==='Staff'){
 screenBox.innerHTML=grid(['Employee','Role','Disabled'],Object.entries(st.team).map(([n,r])=>[n,...r]))+form('user',input('name','New or existing employee')+options('role','Role',['waiter','cashier','kitchen','manager','administrator'])+input('password','New password','password')+input('disable','Disable this employee','checkbox'),'Create or replace access');return}
 if(view==='My shift'){
 screenBox.innerHTML=(can('cashmove')&&sh&&!sh.closed?cashForm():'')+(sh?grid(['Float','Net cash','Card','Cash variance','Card variance'],[[sh.opening,sh.cash,sh.card,sh.variance,sh.cardVariance].map(n=>n==null?'Open':money(n))]):'')+(sh&&!sh.closed?form('close',amt('cash','Counted cash')+amt('card','Terminal settlement'),'Close shift'):form('open',amt('cash','Opening float')+(live?input('verified','Confirm counted opening balance','checkbox','','required'):''),'Open shift'));return}
 if(drawBusiness())return;
 if(view==='Kitchen & bar'){
 screenBox.innerHTML=''+Object.values(st.orders).concat(st.receipts).map(o=>Object.entries(o.stations).filter(([,v])=>v!=='Served').map(([k,v])=>'<article><h3>'+esc(o.table)+' · '+k+' · '+v+'</h3>'+Object.entries(o.lines).filter(([n])=>(o.routing?.[n]||c.menu[n]?.station)===k).map(([n,q])=>'<p>'+q+' × '+esc(n)+'</p>').join('')+btn('kitchen','Advance',JSON.stringify({table:o.table,station:k,id:o.id}))+'</article>').join('')).join('');return}
 if(view==='Inventory'){
 const places=['Store','Kitchen','Bar'];
 screenBox.innerHTML=inventoryTools()+'<input id="stockSearch" placeholder="Search inventory" aria-label="Search inventory">'+grid(['Ingredient',...places],c.ingredients.map(i=>[i,...places.map(l=>(st.stock[l][i]||0)/1000)]))+form('stock',options('mode','Movement',['receive','transfer','waste'])+options('item','Ingredient',c.ingredients)+options('location','Source or receiving location',places)+options('to','Transfer destination',places)+input('quantity','Quantity','number','','step=".001" min=".001" required')+input('ref','Unique delivery / movement ID')+options('supplier','Supplier',c.suppliers)+amt('cost','Purchase cost'),'Post movement');return}
 if(view==='Reports'){
 const sum=k=>st.receipts.reduce((n,o)=>n+o.totals[k],0),refunds=st.refunds.reduce((n,r)=>n+r.cash+r.card,0);
 screenBox.innerHTML=liabilities()+'<h2>Original charges · all trading dates</h2>'+grid(['Gross','Discount','Service','VAT','Other','Refunded','Net incl. tax'],[[sum('gross'),sum('discount'),sum('service'),sum('vat'),sum('other'),refunds,sum('total')-refunds].map(money)])+'<p>'+st.movements.length+' inventory movements · '+st.legacyCount+' archived legacy receipts</p>'+btn('csv','Accounting CSV')+btn('audit','Activity JSON')+grid(['Cashier','Opening time','Net cash','Card','Cash variance','Card variance'],Object.entries(st.shifts).filter(([,v])=>v).map(([n,h])=>[n,h.opened,...[h.cash,h.card,h.variance,h.cardVariance].map(x=>x==null?'Open':money(x))]))+
 st.receipts.slice().reverse().map(o=>'<article>'+esc(o.closed)+' · '+esc(o.table)+' · '+money(o.totals.total)+btn('receipt','Receipt',o.id)+form('refund',input('id','','hidden',o.id)+amt('cash','Cash refund')+amt('card','Card refund')+input('ref','Refund terminal alias')+input('reason','Reason'),'Post refund')+'</article>').join('');return}
 screenBox.innerHTML='<h2>Equipment diagnostics</h2>'+grid(['Device','Configured'],Object.entries(c.peripherals))+btn('print','Preview test receipt')+form('scan',input('scan','Scan a synthetic barcode and press Enter'),'Check input')+'<p>Drawer test requires an approved printer interface. No pulse sent. Check the physical drawer, cable and key with site staff.</p><p>Browser network flag · '+navigator.onLine+' · Local database revision '+st.version+'</p>'
}

const sections=[['Business','business','address','country','contact','currency','footer'],['Service','tables','suppliers','methods','peripherals'],['Inventory','ingredients','opening'],['Menu and recipes','menu'],['Rates and review','vat','service','other']];
let together=false;
function fieldJSON(k,value){
 try{return JSON.parse(value)}catch(e){throw Error(k+' - invalid JSON. '+e.message)}
}
async function collectPage(b){
 for(const k of (together?sections.flatMap(row=>row.slice(1)):sections[step].slice(1))){
 draft[k]=typeof draft[k]==='object'?fieldJSON(k,b[k]):typeof draft[k]==='number'?Number(b[k]):b[k].trim()}
 if(b.logo?.size){if(b.logo.size>64000)throw Error('Logo too large');draft.logo=await new Promise((r,j)=>{const x=new FileReader();x.onload=()=>r(x.result);x.onerror=j;x.readAsDataURL(b.logo)})}
 if(together||step===3)await attachPhoto(b.photo,b.photoName);

 if(together||step===4){draft.backupPolicy=b.backupPolicy;draft.refundRule=b.refundRule;draft.taxService=b.taxService==='Yes'}
}
function wizard(){
 draft=configure(draft??(c.business?structuredClone(c):live?structuredClone(st.onboarding||emptyConfig()):sample()));
 const [title,...keys]=sections[step];
 if(live&&together)return reviewAll();
 screenBox.innerHTML='<h2>Onboarding · '+(step+1)+' / 5 · '+title+'</h2><p>Prices in cents · rates in basis points (100 = 1%) · quantities in thousandths. Opening stock applies once. After saving, add employees and assign roles in Staff.</p>'+
 (live&&!c.business?'<p>Editable draft. Check prices, recipe portions, stock and VAT basis before trading. Rates are added to prices. Add suppliers before purchasing.</p>'+btn('saveDraft','Save draft without activation'):'')+
 (step===0&&draft.logo?'<img alt="Current logo" width="112" src="'+esc(draft.logo)+'">'+btn('removeLogo','Remove logo'):'')+
 (live?btn('configure','Configure Sonrisa'):'')+btn('template','Download JSON template')+input('import',live?'Load business configuration':'Load configuration or closed pilot backup','file')+
 form('wizard',keys.map(k=>typeof draft[k]==='object'?'<label>'+k+'<textarea name="'+k+'">'+esc(JSON.stringify(draft[k],null,2))+'</textarea></label>':input(k,k,typeof draft[k]==='number'?'number':'text',draft[k])).join('')+(step===0?input('logo','PNG or JPEG under 64 KB','file'):'')+(step===3?input('photoName','Exact menu item for photo')+input('photo','JPEG or PNG under 130 KB','file'):'')+(step===4?approvalFields():'')+(step?btn('back','Back'):'')+(step===4?'<pre>'+esc(JSON.stringify({...draft,logo:!!draft.logo},null,2))+'</pre>':''),step===4?'Validate and save':'Next')+btn('validation','Download validation report')
}
function reviewAll(){
 const titles={vat:'VAT in basis points',other:'Other levy in basis points',service:'Service in basis points',opening:'Opening counts in thousandths',menu:'Items, prices in cents and recipes'};
 const blocks=sections.map(([title,...keys],i)=>'<fieldset><legend>'+(i+1)+' / '+esc(title)+'</legend>'+
 (i===0?((draft.logo?'<img alt="Current logo" width="96" src="'+esc(draft.logo)+'">'+btn('removeLogo','Remove logo'):'')+input('logo','Replace logo','file')):'')+
 keys.map(k=>typeof draft[k]==='object'?'<label>'+esc(titles[k]||k)+'<textarea rows="'+(['opening','menu'].includes(k)?14:4)+'" name="'+k+'">'+esc(JSON.stringify(draft[k],null,2))+'</textarea></label>':input(k,titles[k]||k,typeof draft[k]==='number'?'number':'text',draft[k],'required')).join('')+
 (i===3?input('photoName','Exact menu item for photo')+input('photo','JPEG or PNG','file'):'')+
 (i===4?approvalFields():'')+'</fieldset>').join('');
 screenBox.innerHTML='<h2>Review Sonrisa setup</h2><p>'+Object.keys(draft.menu).length+' items / '+draft.ingredients.length+' ingredients. Taxes are added at checkout. 100 basis points = 1%. Verify every opening count, including zeros.</p>'+
 btn('single','Use five steps')+input('import','Load business configuration','file')+
 form('wizard',blocks+(!c.business?btn('saveDraft','Save draft without activation'):''),'Validate and save')+btn('validation','Download validation report')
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
 try{const obj=JSON.parse(await e.target.files[0].text());if(live&&(obj.orders||obj.training!==false))throw Error('Use a production template');const d=obj.orders?convert(obj):obj;
 for(const k of Object.keys(sample()))if(!Object.hasOwn(d,k))throw Error('Missing '+k);
 if(!Array.isArray(d.tables)||!Array.isArray(d.suppliers)||!Array.isArray(d.ingredients)||!d.menu||Array.isArray(d.menu)||typeof d.menu!=='object')throw Error('Check tables, suppliers, ingredients and menu')
 for(const k in approvals)delete d[k];
 if(live)await api('validateDraft',{config:d});
 draft=d;legacy=obj.orders?obj:null;step=0;wizard();say('Loaded for review. Validate all five steps.')}catch(e){say('Import failed. '+e.message,true);e.target.value=''}
});
function download(file,text){
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text]));a.download=file;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)
}
function receipt(o){
 $('#paper').innerHTML='<h2>'+esc(o.business?.business||c.business)+'</h2>'+esc(o.business?.address||c.address)+'<p>'+esc(o.closed)+' · '+esc(o.owner)+'</p>'+'<p>'+esc(o.id)+' · '+esc(o.table)+'</p>'+grid(['Item','Qty','Amount'],Object.entries(o.lines).map(([n,q])=>[n,q,o.prices?money(o.prices[n]*q):'—']))+grid(['Component','Amount'],Object.entries(o.totals).map(([k,v])=>[k,money(v)]))+grid(['Cash','Card','Change','Reference'],o.payments.map(p=>[money(p.cash),money(p.card),money(p.change),p.ref]))+'<p>'+esc(o.business?.footer||c.footer)+'</p>'+(live?'':'<p>Training receipt</p>');
 $('#receipt').showModal()
}
$('#print').onclick=()=>window.print();
function reset(){cart=structuredClone(st.orders[table]?.lines||{});revision=st.version}
async function post(action,b){
 const v=await api(action,b);touch();
 if(action==='hold')view='Open tickets'; if(action==='config'||action==='migrate'){cat='All';query='';draft=null;legacy=null;together=false;step=0;table='';view='Staff'}
 reset();draw();say(v.warning||('Saved · '+action+' · revision '+st.version),!!v.warning);
 if(action==='pay'){$('#payment').close();$('#payment').replaceChildren()}if(action==='snapshot'||action==='close'||v.warning)connection(); if(v.result.receipt)receipt(v.result.receipt);
 if(!v.warning&&v.result.remaining)say('Remaining '+money(v.result.remaining))
}
function fail(e){if(e instanceof TypeError)e=Error('Service unavailable or invalid data. Verify register before retrying.');say(e.message,true);if($('#payment').open)$('#payerr').textContent=e.message}
document.addEventListener('click',async e=>{
 const el=e.target.closest('[data-act]');if(!el)return;
 const {act,val}=el.dataset;
 try{
 if(act==='shutdown'){if(confirm('Stop the local service for maintenance?')){await api('shutdown');location.reload()}return}
 if(act==='refresh'){await api('read');reset();say('Refreshed')}
 if(await businessClick(act,val))return; if(act==='page'){if(view==='Register'&&val!=='Register'&&JSON.stringify(cart)!==JSON.stringify(st.orders[table]?.lines||{}))throw Error('Hold or send edits before leaving the ticket.');view=val;if(view!=='Setup')draft=null;reset()}
 if(act==='table'){view='Register';table=val;reset()}
 if(act==='add')cart[val]=(cart[val]||0)+1;
 if(act==='remove'&&!--cart[val])delete cart[val];
 if(act==='kitchen')return await post(act,JSON.parse(val));
 if(act==='credit')return creditNote(st.refunds.find(r=>r.tx===val)); if(act==='receipt')return receipt(st.receipts.find(o=>o.id===val));
 if(act==='print'){$('#paper').textContent='TEST PRINT | 1234567890 | EC$ 12.34 | END';return $('#receipt').showModal()}
 if(act==='configure'||act==='single'){
   await collectPage(Object.fromEntries(new FormData(document.querySelector('form[data-id=wizard]'))));
   if(act==='configure'&&!draft.business&&!draft.menu?.length&&!Object.keys(draft.menu).length){
     const defaults=restaurantDefaults(),blank=emptyConfig();
     for(const k of Object.keys(blank))if(JSON.stringify(draft[k])===JSON.stringify(blank[k]))draft[k]=defaults[k]
   }
   together=act==='configure';step=0;wizard();return
 }
 if(['back','saveDraft','removeLogo'].includes(act)){
   await collectPage(Object.fromEntries(new FormData(document.querySelector('form[data-id=wizard]'))));
   if(act==='back'){step--;return wizard()}
   if(act==='removeLogo'){draft.logo='';return wizard()}
   const saved=await api('saveDraft',{config:draft,draftId:st.draftId});
   st.draftId=saved.draftId;st.onboarding=structuredClone(draft);
   return say('Draft saved on this PC. Trading remains locked.')
 }
 if(act==='validation')return download('validation.txt',$('#message').textContent);
 if(act==='template')return download('configuration.json',JSON.stringify(live?emptyConfig():configure(sample()),null,2));
 if(act==='audit')return download('activity.json',JSON.stringify((await api('audit')).events,null,2));
 if(act==='csv'){
 return download('journal-cents.csv',journal((await api('audit')).events))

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
 await collectPage(b);
 if(!together&&step<4){step++;return wizard()}
 draft.backupPolicy=b.backupPolicy;draft.refundRule=b.refundRule;draft.taxService=b.taxService==='Yes';
 for(const k in approvals)draft[k]=Object.hasOwn(b,k);
 return await post(legacy?'migrate':'config',{config:draft,legacy})
 }
 if(await businessForm(a,b))return; if(a==='send')b.lines=cart;
 if(a==='stock'){a=b.mode;b.quantity=Math.round(Number(b.quantity)*1000)}
 if(a==='open')b.verified=Object.hasOwn(b,'verified'); if(a==='user')b.disable=Object.hasOwn(b,'disable');
 for(const k of ['discount','cash','card','cost'])if(k in b)b[k]=Math.round(Number(b[k])*100);
 if(['pay','send','cancel','void'].includes(a))b.table=table;
 await post(a,b)
 }catch(e){fail(e)}finally{submit.disabled=false}
});

