// Prüft den Vergleich „Gläser und Tassen“ auf kaffee.html und matcha.html ({{GLAS:…}} aus build.py).  node glaeser-test.js [Basis-URL]
const {chromium,devices}=require('playwright');const B=process.argv[2]||'http://localhost:8766';let bad=0;
const ok=(c,t)=>{console.log((c?'ok   ':'FEHLER ')+t);if(!c)bad++};
(async()=>{const b=await chromium.launch();const errs=[];
for(const [pg,sec,n,ids,drum] of [['kaffee','tassen',6,['espresso','cappuccino','doppelwand','latte','becher','eisglas'],4],['matcha','glaeser',4,['chawan','ausguss','doppelwand','eisglas'],4]]){
 const c=await b.newContext({viewport:{width:1440,height:900}});const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));
 const r=await p.goto(B+'/'+pg+'.html',{waitUntil:'networkidle'});ok(r.status()===200,pg+': Seite lädt');
 ok(await p.evaluate(([sec,n,ids])=>{const s=document.getElementById(sec);return s&&s.querySelectorAll('.gl-k').length===n&&ids.every(i=>{const k=document.getElementById('gl-'+i);return k&&k.querySelector('.gl-z svg path.gl-o')&&k.querySelector('h3')&&k.querySelector('.gl-ml')&&k.querySelector('.gl-f').textContent.length>30&&/Achte auf:/.test(k.querySelector('.gl-a').textContent)})},[sec,n,ids]),pg+': '+n+' Karten mit Zeichnung, Größe, Zweck und Hinweis');
 ok(await p.$$eval('#'+sec+' a.gl-go',A=>A.every(a=>/sponsored/.test(a.rel)&&/nofollow/.test(a.rel)&&a.target==='_blank'&&/amazon\.de\/s\?.*tag=stildaheim-21/.test(a.href)&&/Anzeige/.test(a.textContent))),pg+': Knöpfe als Anzeige mit Partner-Kennung');
 ok(await p.$$eval('#'+sec+' .shop a.item',(A,d)=>A.length===d&&A.every(a=>/sponsored/.test(a.rel)&&/tag=stildaheim-21/.test(a.href)&&/Anzeige/.test(a.textContent)),drum),pg+': Drumherum mit '+drum+' gekennzeichneten Links');
 ok(await p.evaluate(sec=>{const s=document.getElementById(sec);const ids=[...s.querySelectorAll('clipPath')].map(c=>c.id);return new Set(ids).size===ids.length&&!/\{\{/.test(s.innerHTML)},sec),pg+': Zeichnungen eindeutig, keine offenen Platzhalter');
 ok(await p.evaluate(sec=>{const k=[...document.querySelectorAll('#'+sec+' .gl-k')].map(e=>e.getBoundingClientRect());return k.every(r=>r.width>150)},sec),pg+': Karten breit genug am PC');
 await c.close();
 const m=await b.newContext({...devices['iPhone 13']});const q=await m.newPage();q.on('pageerror',e=>errs.push(e.message));await q.goto(B+'/'+pg+'.html',{waitUntil:'networkidle'});
 ok(await q.evaluate(sec=>document.documentElement.scrollWidth<=innerWidth+1&&[...document.querySelectorAll('#'+sec+' .gl-go')].every(a=>{const r=a.getBoundingClientRect();return r.height>=44&&r.height<60})&&document.querySelectorAll('#'+sec+' .gl-k').length>0&&document.querySelector('#'+sec+' .gl-k').getBoundingClientRect().width<200,sec),pg+': Handy zweispaltig, Knöpfe einzeilig und groß genug, kein seitliches Scrollen');
 await m.close()}
ok(errs.length===0,'Keine Skriptfehler'+(errs.length?': '+errs.join(' | '):''));
await b.close();console.log(bad?('\n'+bad+' FEHLER'):'\nALLE TESTS BESTANDEN');process.exit(bad?1:0)})();
