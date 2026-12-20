// Extract synthetic fixtures from the repaired Phase I register, never from a user's browser.
const {chromium}=require('playwright-core'),fs=require('fs'),path=require('path'),assert=require('assert/strict');
(async()=>{
const browser=await chromium.launch({channel:'msedge'});
try{
 const page=await browser.newPage();
 await page.goto(require('url').pathToFileURL(path.resolve('../index.html')).href);
 const legacy=await page.evaluate(()=>{
 session='manager';const d=normalize(initial());
 operate(d,'shift-open',{cash:0});d.cart=[lineFor(d,'beer')];sale(d,{payment:'Cash',tender:50,type:'Pickup',reference:'QA'});
 operate(d,'shift-close',{cash:50});return d
 });
 const convert=fs.readFileSync('app.js','utf8');
 const make=new Function('old',convert.slice(convert.indexOf('const sample='),convert.indexOf('async function api'))+convert.slice(convert.indexOf('function convert'),convert.indexOf("document.addEventListener('change'"))+';return convert(old)');
 const config=make(legacy);
 assert.equal(config.opening.Bar.piton,11_000);
 const result=require('child_process').spawnSync('python',['migration.py'],{input:JSON.stringify({legacy,config}),encoding:'utf8'});
 if(result.status)throw Error(result.stderr);console.log(result.stdout)
}finally{await browser.close()}
})()
