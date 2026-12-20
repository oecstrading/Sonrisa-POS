'use strict';
let live=false;
const approvals={confirmMenu:'Owner verified menu prices and recipes',confirmRates:'Accountant approved rates and credit policy',confirmStock:'Opening counts and balances verified',confirmBusiness:'Customer authorizes this configuration for live trading'};
function emptyConfig(){
 return {business:'',address:'',contact:'',country:'Saint Lucia',currency:'XCD',footer:'Thank you',backupPolicy:'standard',logo:'',tables:[],suppliers:[],ingredients:[],methods:['cash'],opening:{Store:{},Kitchen:{},Bar:{}},menu:{},vat:0,other:0,service:0,taxService:true,refundRule:'proportional',training:false,peripherals:{printer:'Browser',kitchenPrinter:'Browser',terminal:'External',drawer:'Manual',scanner:'Keyboard',touchscreen:'System'}}
}
function configure(base){
 const blank=emptyConfig();
 return {...blank,...base,peripherals:{...blank.peripherals,...base.peripherals},training:!live}
}
function approvalFields(){
 return options('backupPolicy','Protected snapshots',['standard','each-payment'],draft.backupPolicy)+options('refundRule','Refund policy',['proportional','full-only'],draft.refundRule)+options('taxService','VAT applies to service',['Yes','No'],draft.taxService?'Yes':'No')+(live?Object.entries(approvals).map(([k,t])=>input(k,t,'checkbox','','required')).join(''):'')
}
function creditNote(r){
 const o=st.receipts.find(x=>x.id===r.id);
 $('#paper').innerHTML='<h2>Credit note</h2><b>'+esc(o.business?.business||c.business)+'</b><p>'+esc(r.note)+'</p><p>Original receipt '+esc(r.id)+'</p><p>'+esc(r.at)+' · '+esc(r.actor)+'</p>'+grid(['Reversed','Amount'],Object.entries(r.allocation).map(([k,v])=>[k,money(v)]))+grid(['Tender','Amount'],[['Cash',money(r.cash)],['Card',money(r.card)]])+'<p>'+esc(r.reason)+'</p>';
 $('#receipt').showModal()
}
function liabilities(){
 const n=st.liability;
 return '<h2>After credits · all dates</h2>'+metrics([['Sales excluding taxes and service',money(n.gross-n.discount)],['VAT liability',money(n.vat)],['Service',money(n.service)],['Other levies',money(n.other)]])+
 '<details><summary>Credit notes ('+st.refunds.length+')</summary>'+st.refunds.map(r=>btn('credit',r.note+' · '+money(r.cash+r.card),r.tx)).join('')+'</details>'
}
function journal(events){
 const keys=['gross','discount','service','vat','other','total'];
 const rows=[['timestamp','transaction','event','receipt','credit_note',...keys,'cash','card','terminal','employee','shift','reason','cash_variance','card_variance']];
 for(const e of events){
 const d=e.details,p=d.payment||d;
 if(e.action==='pay'||e.action==='refund'){
 const r=st.refunds.find(x=>x.tx===e.tx);
 const sign=r?-1:1,t=r?.allocation||d.receipt?.totals||{};
 rows.push([e.at,e.tx,e.action,p.order||p.id,r?.note||'',...keys.map(k=>sign*(t[k]||0)),sign*p.cash,sign*p.card,p.ref,e.actor,p.shift||'',r?.reason||'','',''])
 }else if(e.action==='cashmove'||e.action==='close'){
 rows.push([e.at,e.tx,e.action,'','',...keys.map(()=>0),d.delta||0,0,'',e.actor,d.shift||d.id,d.reason||'',d.variance??'',d.cardVariance??''])
 }}
 return rows.map(row=>row.map(x=>'"'+(typeof x==='string'&&/^[=+@\-\s]/.test(x)?"'":'')+String(x??'').replaceAll('"','""')+'"').join(',')).join('\r\n')
}
async function connection(){
 const el=document.getElementById('health');
 try{
 const res=await fetch('/api',{method:'POST',headers:{'Content-Type':'application/json'},body:'{"action":"health"}',signal:AbortSignal.timeout(4000)});
 if(!res.ok)throw Error();
 const v=await res.json();
 el.textContent=v.warning||('SQLite online · '+(v.backup?'Backup '+v.backup.slice(0,16).replace('T',' '):'No backup yet'));
 el.classList.toggle('bad',!!v.warning)
 }catch{el.className='bad';el.textContent='Register unavailable · Restart local service. Check receipts before retrying.'}
}
function scanInventory(){
 const q=document.getElementById('stockSearch');
 if(!q)return;
 q.oninput=()=>document.querySelectorAll('#screen tbody tr').forEach(row=>row.hidden=!row.textContent.toLowerCase().includes(q.value.toLowerCase()))
}
function menuPhoto(n,m){
 if(m.photo&&/^data:image\/(png|jpeg);base64,/.test(m.photo))return '<img class="dish" alt="" src="'+esc(m.photo)+'">';
 return !live&&Number.isInteger(m.sort)?'<span class="dish photo'+m.sort+'"></span>':'<span>'+esc(m.icon||'🍽️')+'</span>'
}
async function attachPhoto(file,name){
 if(!file?.size)return;
 if(!['image/png','image/jpeg'].includes(file.type)||file.size>130000)throw Error('Choose a JPEG or PNG under 130 KB');
 if(!Object.hasOwn(draft.menu,name))throw Error('Enter an existing menu item name');
 draft.menu[name].photo=await new Promise((ok,no)=>{const f=new FileReader();f.onload=()=>ok(f.result);f.onerror=no;f.readAsDataURL(file)})
}
document.addEventListener('DOMContentLoaded',()=>{
 document.querySelector('#collapse').onclick=()=>document.body.classList.toggle('compact');
 connection();setInterval(connection,15000);
 new MutationObserver(scanInventory).observe(document.querySelector('#screen'),{childList:true});
});
