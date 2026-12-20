'use strict';
let cat='All',query='',discount=0;
const field=(n,t)=>input(n,t,'number','','min="0" step=".001" required');
const metrics=rows=>'<div class="grid">'+rows.map(([k,v])=>'<div class="panel metric">'+esc(k)+'<strong>'+esc(v)+'</strong></div>').join('')+'</div>';
const locations=['Store','Kitchen','Bar'];
const stockFields=()=>options('item','Ingredient',c.ingredients)+options('location','Location',locations)+field('quantity','Quantity')+input('ref','Reference');
function inventoryTools(){
 return '<div class="actions">'+btn('inventory','Stock count','count')+btn('inventory','Batch production','batch')+btn('inventory','Receive stock','receive')+btn('inventory','Transfer','transfer')+'</div><div id="movement"></div>'+metrics([['Ingredients',c.ingredients.length],['Movements',st.movements.length],['Empty positions',locations.reduce((n,l)=>n+c.ingredients.filter(i=>!st.stock[l][i]).length,0)]])
}
function cashForm(){return '<details><summary>Cash movement</summary>'+form('cashmove',options('direction','Direction',['In','Out'])+amt('amount','Amount')+input('reason','Reason'),'Post cash movement')+'</details>'}
function products(){
 $('#products').innerHTML=Object.entries(c.menu).sort((a,b)=>(a[1].sort||0)-(b[1].sort||0)).filter(([n,m])=>(cat==='All'||cat===m.category)&&n.toLowerCase().includes(query.toLowerCase())).map(([n,m])=>'<button class="product" data-act="add" data-val="'+esc(n)+'">'+menuPhoto(n,m)+'<b>'+esc(n)+'</b>'+money(m.price)+'</button>').join('')||'<p class="muted">No menu items match your search.</p>'
}
function renderRegister(){
 table=table||c.tables[0];
 const o=st.orders[table],sub=Object.entries(cart).reduce((v,[n,q])=>v+c.menu[n].price*q,0);
 const sent=o&&!o.held;
 const net=Math.max(0,sub-(o?.totals.discount||0)),fee=Math.floor((net*c.service+5000)/10000),vat=Math.floor(((net+(c.taxService!==false?fee:0))*c.vat+5000)/10000),other=Math.floor((net*c.other+5000)/10000);
 const due=sent?outstanding(o):net+fee+vat+other;
 const list=Object.entries(cart).map(([n,q])=>'<div class="line"><b>'+esc(n)+'<br><small>'+money(q*c.menu[n].price)+'</small></b>'+btn('remove','−',n)+q+btn('add','+',n)+'</div>').join('');
 screenBox.innerHTML='<p>Choose items, review the ticket and complete service.</p><div class="register"><section><input id="search" placeholder="Search menu" aria-label="Search menu" value="'+esc(query)+'"><div class="categories">'+['All',...new Set(Object.values(c.menu).sort((a,b)=>a.sort-b.sort).map(m=>m.category).filter(Boolean))].map(k=>'<button data-act="cat" class="'+(cat===k?'active':'')+'" data-val="'+esc(k)+'">'+esc(k)+'</button>').join('')+'</div><div class="grid" id="products"></div></section><section class="panel ticket"><h2>Current ticket</h2><select aria-label="Table" id="table">'+c.tables.map(n=>'<option '+(table===n?'selected':'')+'>'+esc(n)+'</option>').join('')+'</select>'+list+'<div class="total"><span>Subtotal</span><b>'+money(sub)+'</b></div><p class="muted">Service '+money(fee)+' · VAT '+money(vat)+' · Other '+money(other)+'</p><details><summary>Discount '+money(o?.totals.discount||0)+'</summary>'+amt('discount','Discount',(o?.totals.discount||0)/100)+(!can('approve')?input('approver','Supervisor')+input('approval','Password','password'):'')+'</details><div class="actions">'+(!sent?btn('hold','Hold ticket'):'')+btn('route',sent?'Update order':'Send order')+'</div>'+(can('pay')?'<button class="wide primary" data-act="charge">Charge '+money(due)+'</button>':'')+(o?'<details><summary>Cancel ticket</summary>'+form(can('void')?'void':'cancel',input('reason','Reason'),'Confirm cancellation')+'</details>':'')+'</section></div>';
 products();$('#search').oninput=e=>{query=e.target.value;products()};
 $('#table').onchange=e=>{const next=e.target.value;const prior=st.orders[table]?.lines||{};const copy=cart;if((Object.keys(prior).length||st.orders[next])&&JSON.stringify(copy)!==JSON.stringify(prior)){e.target.value=table;say('Hold edits first.',true);return}table=next;reset();if(!Object.keys(prior).length&&!st.orders[next])cart=copy;draw()}
}
function drawBusiness(){
 if(view==='Register'){renderRegister();return true}
 if(view==='Tables'){screenBox.innerHTML='<p>Choose a table to resume service.</p><div class="grid">'+c.tables.map(t=>'<button class="floor '+(st.orders[t]?'busy':'')+'" data-act="table" data-val="'+esc(t)+'"><b>'+esc(t)+'</b><br>'+ (st.orders[t]?money(outstanding(st.orders[t])):'Available')+'</button>').join('')+'</div>';return true}
 if(view==='Open tickets'){screenBox.innerHTML=Object.entries(st.orders).map(([t,o])=>'<div class="panel line"><b>'+esc(t)+' · '+(o.held?'Held':'Sent')+' · '+money(outstanding(o))+'</b>'+btn('table','Retrieve',t)+'</div>').join('')||'<p>No open tickets.</p>';return true}
 if(view==='Dashboard'){
 const today=new Date(Date.now()-14400000).toISOString().slice(0,10);
 const sales=st.receipts.filter(o=>o.closed.startsWith(today)),refunds=st.refunds.filter(o=>o.at.startsWith(today));
 const net=sales.reduce((s,o)=>s+o.totals.total,0)-refunds.reduce((s,r)=>s+r.cash+r.card,0);
 screenBox.innerHTML='<p>Saint Lucia · '+today+'</p>'+metrics([['Net sales',money(net)],['Orders',sales.length],['Refunds',refunds.length],['Open tickets',Object.keys(st.orders).length]])+'<div class="actions">'+btn('page','Daily summary','Reports')+btn('csv','Export report')+'</div>'+grid(['Tender','Today including partial payments'],['cash','card'].map(k=>[k,money(st.receipts.concat(Object.values(st.orders)).flatMap(o=>o.payments).filter(p=>p.at.startsWith(today)).reduce((v,p)=>v+p[k],0)-refunds.reduce((v,r)=>v+r[k],0))]));return true}
 if(view==='Purchasing'){
 const po=Object.entries(st.po||{});
 screenBox.innerHTML=grid(['Reference','Supplier','Ingredient','Ordered','Outstanding','Purchase cost'],po.map(([id,p])=>[id,p.supplier,p.item,p.ordered/1000,p.left/1000,money(p.cost)]))+'<div class="grid">'+form('purchase','<h2>Purchase orders</h2>'+input('po','Reference')+options('supplier','Supplier',c.suppliers)+options('item','Ingredient',c.ingredients)+field('quantity','Quantity')+amt('cost','Total cost'),'Create order')+form('delivery','<h2>Receive goods</h2>'+options('po','Order',po.filter(([,p])=>p.left).map(([k])=>k))+options('location','Destination',locations)+field('quantity','Received')+input('ref','Delivery reference'),'Receive goods')+'</div>'+grid(['Suppliers'],c.suppliers.map(n=>[n]));return true}
 if(view==='Menu & recipes'){
 const costs={};for(const p of Object.values(st.po||{}))costs[p.item]=p.cost/p.ordered;
 screenBox.innerHTML='<p>Recipe costing uses the latest available order in the list. Missing costs are flagged.</p>'+(can('config')?'<div class="actions">'+btn('editmenu','Add item')+btn('editmenu','Import menu')+btn('template','Template')+'</div>':'')+grid(['Item','Price','Station','Recipe','Estimated cost'],Object.entries(c.menu).map(([n,m])=>[n,money(m.price),m.station,Object.entries(m.recipe).map(([i,q])=>i+' × '+q/1000).join(', '),Object.keys(m.recipe).every(k=>k in costs)?money(Math.round(Object.entries(m.recipe).reduce((s,[k,v])=>s+costs[k]*v,0))):'Cost required']));return true}
 if(view==='Settings'){
 screenBox.innerHTML='<div class="actions">'+(can('config')?btn('setup','Business profile','0')+btn('page','Staff roles','Staff')+btn('setup','Taxes and backups','4')+btn('shutdown','Stop for maintenance'):'')+btn('snapshot','Backup')+btn('page','Diagnostics','Diagnostics')+'</div>'+grid(['Setting','Value'],[['Business',c.business],['Currency',c.currency],['VAT',c.vat/100+'%'],['Service',c.service/100+'%'],['Build',$('#build').textContent],['Mode',live?'Production · single register':'Training · single register']]);return true}
 return false
}
async function businessClick(act,val){
 if(act==='exact'){$('#payment [name=cash]').value=Math.max(0,(outstanding(st.orders[table])/100-Number($('#payment [name=card]').value))).toFixed(2);return true}
 if(act==='cat'){cat=val;draw();return true}
 if(act==='setup'||act==='editmenu'){draft=structuredClone(c);step=act==='editmenu'?3:Number(val);view='Setup';draw();return true}
 if(act==='snapshot'){await post('snapshot',{});return true}
 if(act==='inventory'){
 if(['transfer','receive'].includes(val)){const sel=$('[name=mode]');sel.value=val;sel.focus()}
 else $('#movement').innerHTML=form(val,stockFields()+(val==='batch'?options('product','Recipe',Object.keys(c.menu))+input('portions','Portions','number',1):''),val==='batch'?'Post batch':'Post count');
 return true}
 if(['hold','route','charge'].includes(act)){
 if(!Object.keys(cart).length)throw Error('Select a product first.');
 const b={table,lines:cart,discount:Math.round(Number($('[name=discount]').value)*100),approver:$('[name=approver]')?.value,approval:$('[name=approval]')?.value};
 if(act==='hold'){if(b.discount)throw Error('Apply discount when sending.');await post('hold',b);return true}
 if(act==='route'){await post('send',b);return true}
 const o=st.orders[table];
 if(!o||o.held||o.totals.discount!==b.discount||JSON.stringify(Object.entries(o.lines).sort())!==JSON.stringify(Object.entries(cart).sort())){
 $('#payment').innerHTML='<h2>Review payment</h2><p>Send this ticket to reserve stock before recording payment.</p><p id="payerr"></p>'+btn('sendconfirm','Send and continue')+btn('dismiss','Close preview');
 $('#payment').showModal();return true}
 $('#payment').innerHTML='<h2>Charge '+money(outstanding(o))+'</h2><p id="payerr"></p>'+form('pay',(c.methods.includes('cash')?amt('cash','Cash received')+btn('exact','Exact cash'):input('cash','','hidden',0))+(c.methods.includes('card')?amt('card','External card amount')+input('ref','Terminal alias only · no card data'):input('card','','hidden',0)),'Record payment')+btn('dismiss','Close preview');
 $('#payment').showModal();return true}
 if(act==='sendconfirm'){
  await businessClick('route','');$('#payment').close();return businessClick('charge','')
 }
 if(act==='dismiss'){$('#payment').close();$('#payment').replaceChildren();return true}
 return false
}
async function businessForm(a,b){
 if(!['count','batch','cashmove','purchase','delivery'].includes(a))return false;
 if(b.quantity)b.quantity=Math.round(Number(b.quantity)*1000);
 if(b.portions)b.portions=Number(b.portions);
 for(const k of ['cost','amount'])if(k in b)b[k]=Math.round(Number(b[k])*100);
 await post(a,b);return true
}
