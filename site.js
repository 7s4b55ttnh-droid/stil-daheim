/* Stil-Daheim – gemeinsame Bedienung: Menü, Hell/Dunkel, Kopfzeile über Fotos, Nach oben, Teilen, Drucken, Checklisten. */
(function(){
  var d=document,root=d.documentElement,RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
  function $(s,c){return (c||d).querySelector(s)}
  function $$(s,c){return Array.prototype.slice.call((c||d).querySelectorAll(s))}

  /* Einbett-Modus (?einbetten=1): zeigt nur das Werkzeug, für fremde Websites per iframe (Anleitung: einbetten.html).
     Das Werkzeug ist der main>section, in dem ein Element mit data-emb liegt. Partnerlinks bleiben dort ausgeblendet. */
  if(/[?&]einbetten=1/.test(location.search)){
    var ek=null;$$('[data-emb]').forEach(function(x){var s=x.closest('main>section');if(s){s.classList.add('emb-keep');ek=s}});
    if(ek){root.classList.add('emb');
      var ec=d.createElement('p');ec.className='emb-cr';
      ec.innerHTML='Ein Werkzeug von <a href="'+location.origin+location.pathname+'">Stil-Daheim</a>';ek.appendChild(ec);
      $$('.emb-keep a[href]').forEach(function(a){if(a.getAttribute('href').charAt(0)!=='#'){a.target='_blank';a.rel='noopener'}})
      d.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('a[href]');if(a&&a.getAttribute('href').charAt(0)!=='#'){a.target='_blank';a.rel='noopener'}},true)
      /* Höhe an die einbettende Seite melden, damit sie den Rahmen anpassen kann (Schnipsel auf einbetten.html) */
      var eh=0,es=function(){var h=Math.ceil(d.documentElement.scrollHeight);if(h!==eh){eh=h;try{parent.postMessage({daheimHoehe:h},'*')}catch(x){}}};
      if(window.parent!==window){es();addEventListener('load',es);if(window.ResizeObserver)new ResizeObserver(es).observe(d.body);else setInterval(es,800)}}
  }

  /* In einer eingebetteten Vorschau gibt es keinen Druckdialog: Druckknöpfe dort ausblenden */
  try{if(window.top!==window.self)root.classList.add('framed')}catch(e){root.classList.add('framed')}

  /* Hell/Dunkel */
  var th=$('#th');
  function isDark(){var a=root.dataset.theme;return a?a==='dark':matchMedia('(prefers-color-scheme: dark)').matches}
  function thState(){if(th)th.setAttribute('aria-pressed',String(isDark()))}
  if(th){th.addEventListener('click',function(){var v=isDark()?'light':'dark';root.dataset.theme=v;try{localStorage.setItem('sdth',v)}catch(e){}thState()});thState();
    try{matchMedia('(prefers-color-scheme: dark)').addEventListener('change',thState)}catch(e){}}

  /* Menü */
  var mb=$('#mb'),sheet=$('#msheet'),cl=$('#mclose'),last=null;
  function openM(){last=d.activeElement;sheet.hidden=false;mb.setAttribute('aria-expanded','true');root.style.overflow='hidden';cl.focus()}
  function closeM(){if(sheet.hidden)return;sheet.hidden=true;mb.setAttribute('aria-expanded','false');root.style.overflow='';if(last&&last.focus)last.focus()}
  if(mb&&sheet){
    mb.addEventListener('click',openM);cl.addEventListener('click',closeM);
    sheet.addEventListener('click',function(e){if(e.target===sheet||e.target.closest('a'))closeM()});
    d.addEventListener('keydown',function(e){
      if(e.key==='Escape')closeM();
      if(e.key==='Tab'&&!sheet.hidden){var f=$$('a,button',sheet);if(!f.length)return;var a=f[0],z=f[f.length-1];
        if(e.shiftKey&&d.activeElement===a){e.preventDefault();z.focus()}else if(!e.shiftKey&&d.activeElement===z){e.preventDefault();a.focus()}}
    });
    /* Auf dieser Seite: aus Abschnitten mit Überschrift */
    var toc=$('#mtoc'),wrap=$('#mtoc-wrap'),seen={};
    $$('#tabs [role=tab]').forEach(function(b){var a=d.createElement('a');a.href='#'+b.id.slice(2);a.textContent=b.textContent;toc.appendChild(a)});
    $$('main section[id], main article[id]').forEach(function(el){
      var h=el.querySelector('h2');if(!h)return;var t=h.textContent.replace(/\s+/g,' ').replace(/[.?!]$/,'').trim();if(seen[t])return;seen[t]=1;
      var a=d.createElement('a');a.href='#'+el.id;a.textContent=t;toc.appendChild(a);
    });
    if(toc.children.length>1)wrap.hidden=false;
  }

  /* Kopfzeile hell auf Fotos */
  var hd=$('#hd'),darks=$$('.hero,.pic'),tick=0;
  function hdr(){tick=0;if(!hd)return;var y=40,on=false;for(var i=0;i<darks.length;i++){var r=darks[i].getBoundingClientRect();if(r.top<=y&&r.bottom>y){on=true;break}}hd.classList.toggle('ondark',on)}

  /* Maßlinien über Fotos: Lage in Bildanteilen (data-at), umgerechnet auf den sichtbaren Ausschnitt bei object-fit: cover */
  function placeDims(){$$('.hdim[data-at]').forEach(function(d){
    var hero=d.closest('.hero'),img=hero&&hero.querySelector('img');if(!img||!img.naturalWidth||!hero.clientWidth)return;
    var W=hero.clientWidth,H=hero.clientHeight,s=Math.max(W/img.naturalWidth,H/img.naturalHeight),rw=img.naturalWidth*s,rh=img.naturalHeight*s;
    var p=getComputedStyle(img).objectPosition.split(' '),px=parseFloat(p[0])/100,py=parseFloat(p[1]||'50%')/100;if(isNaN(px))px=.5;if(isNaN(py))py=.5;
    var ox=(W-rw)*px,oy=(H-rh)*py,a=d.getAttribute('data-at').split(',').map(Number);
    var fits;
    if(d.classList.contains('v')){var t=oy+a[1]*rh,b=oy+a[2]*rh,x=ox+a[0]*rw;d.style.left=(x-15)+'px';d.style.top=t+'px';d.style.height=(b-t)+'px';fits=t>64&&b<H-8&&x>8&&x<W-8}
    else{var l=ox+a[0]*rw,r=ox+a[1]*rw,y=oy+a[2]*rh;d.style.left=l+'px';d.style.width=(r-l)+'px';d.style.top=(y-15)+'px';fits=l>8&&r<W-8&&y>64&&y<H-8}
    d.classList.toggle('on',fits)})}
  $$('.hero img').forEach(function(img){if(img.complete)placeDims();else img.addEventListener('load',placeDims)});
  addEventListener('resize',placeDims);

  /* Nach oben */
  var tt=d.createElement('button');tt.className='totop';tt.type='button';tt.setAttribute('aria-label','Nach oben');
  tt.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 19V5M5 12l7-7 7 7"/></svg>';d.body.appendChild(tt);
  tt.addEventListener('click',function(){scrollTo({top:0,behavior:RM?'auto':'smooth'})});
  function onScroll(){if(!tick){tick=requestAnimationFrame(function(){hdr();tt.classList.toggle('on',scrollY>innerHeight*1.5)})}}
  addEventListener('scroll',onScroll,{passive:true});addEventListener('resize',onScroll);hdr();onScroll();

  /* Hinweis */
  var toastEl=null,tT=0;
  window.sdToast=function(msg){if(!toastEl){toastEl=d.createElement('div');toastEl.className='toast';toastEl.setAttribute('role','status');d.body.appendChild(toastEl)}
    toastEl.textContent=msg;toastEl.classList.add('on');clearTimeout(tT);tT=setTimeout(function(){toastEl.classList.remove('on')},2600)};

  /* Farbkarte: Antippen einer Farbe kopiert ihren Farbwert (data-hex), die Karte hebt sich kurz und zeigt einen Haken (seit 11.11.2026) */
  function copyOld(s){return new Promise(function(ok,no){var ta=d.createElement('textarea');ta.value=s;ta.setAttribute('readonly','');ta.style.cssText='position:fixed;top:0;left:0;opacity:0';d.body.appendChild(ta);ta.select();
      try{d.execCommand('copy')?ok():no()}catch(x){no()}ta.remove()})}
  function copyText(s){if(navigator.clipboard&&window.isSecureContext)return navigator.clipboard.writeText(s).catch(function(){return copyOld(s)});return copyOld(s)}
  d.addEventListener('click',function(e){
    var b=e.target.closest&&e.target.closest('button[data-hex]');if(!b)return;
    var hex=b.getAttribute('data-hex'),it=b.parentElement,nm=(b.getAttribute('aria-label')||'').split(',')[0];
    function mark(){it.style.transitionDelay='0s';it.classList.remove('cpd');void it.offsetWidth;it.classList.add('cpd');clearTimeout(it.__cp);it.__cp=setTimeout(function(){it.classList.remove('cpd')},1500)}
    copyText(hex).then(function(){mark();window.sdToast((nm?nm+': ':'')+hex+' kopiert')},
      function(){mark();window.sdToast((nm?nm+': ':'')+'Farbwert '+hex)});
  });

  /* Teilen: Text aus dem Element mit der angegebenen ID plus Link */
  d.addEventListener('click',function(e){
    var b=e.target.closest('[data-share]');if(!b)return;
    var src=d.getElementById(b.getAttribute('data-share')),sec=b.closest('section[id]');
    var url=b.getAttribute('data-share-url')||(location.href.split('#')[0].split('?')[0]+(sec?'#'+sec.id:''));
    var text=b.getAttribute('data-share-text');
    if(!text&&src){var cl=src.cloneNode(true);$$('a,.tag',cl).forEach(function(x){x.remove()});$$('.big',cl).forEach(function(x){x.textContent=x.textContent+'. '});text=cl.textContent}
    text=(text||d.title).replace(/\s+/g,' ').replace(/\s+\./g,'.').trim();
    function copy(){if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(text+' '+url).then(function(){sdToast('Ergebnis und Link kopiert')},function(){sdToast('Kopieren nicht möglich')})}else sdToast('Kopieren nicht möglich')}
    if(navigator.share){navigator.share({title:d.title,text:text,url:url}).catch(function(err){if(!err||err.name!=='AbortError')copy()});return}
    copy();
  });

  /* Drucken */
  var pt=null;
  d.addEventListener('click',function(e){var b=e.target.closest('[data-print]');if(!b)return;pt=b.closest('main>section');if(pt){pt.classList.add('ptarget');root.classList.add('plist')}print()});
  addEventListener('afterprint',function(){root.classList.remove('plist');if(pt)pt.classList.remove('ptarget');pt=null});
  var closed=[];
  addEventListener('beforeprint',function(){closed=$$('details:not([open])');closed.forEach(function(x){x.open=true})});
  addEventListener('afterprint',function(){closed.forEach(function(x){x.open=false});closed=[]});

  /* Checkliste: Fortschritt oben, erledigte Punkte gedimmt, Liste leeren, Abschlussnachricht. Gespeichert nur im Browser. */
  window.sdChecklist=function(id,items,key,words){var box=d.getElementById(id);if(!box)return;var s=[];try{s=JSON.parse(localStorage.getItem(key)||'[]')||[]}catch(e){}
    words=words||{};var verb=words.verb||'geprüft',done=words.done||'Alles erledigt.';
    box.innerHTML='<div class="ck-h"><p class="ckt" aria-live="polite"></p><div class="ckbar" aria-hidden="true"><i></i></div><button type="button" data-reset>Liste leeren</button></div>'+
      items.map(function(t,i){return '<label><input type="checkbox" data-i="'+i+'"><span><b>'+t[0]+'</b><small>'+t[1]+'</small></span></label>'}).join('')+'<p class="ck-done" aria-live="polite"></p>';
    var ins=$$('input',box),bar=$('.ckbar i',box),txt=$('.ckt',box),fin=$('.ck-done',box);
    function up(){var n=0;ins.forEach(function(b){var on=!!s[b.dataset.i];b.checked=on;b.closest('label').classList.toggle('done',on);if(on)n++});
      bar.style.width=(n/items.length*100)+'%';txt.textContent=n+' von '+items.length+' '+verb;fin.textContent=n===items.length?done:''}
    function save(){try{localStorage.setItem(key,JSON.stringify(s))}catch(e){}}
    ins.forEach(function(b){b.addEventListener('change',function(){s[b.dataset.i]=b.checked;save();up()})});
    $('[data-reset]',box).addEventListener('click',function(){s=[];save();up();sdToast('Liste geleert')});
    up()};
})();

/* Bewegung: Auswahl für Stil-Daheim */
window.__MOTION={reveal:'.item,.hub.rel a,.steps>li,.fact,.pstrip,.kv,.sec-h,.faq,.law,.result',
 extra:function(io){var H=innerHeight;[].filter.call(document.querySelectorAll('.palette,.fan'),function(p){return p.getBoundingClientRect().top>=H}).forEach(function(p){[].forEach.call(p.children,function(c,i){c.style.setProperty('--i',i)});p.classList.add('fn');io.observe(p)});
  var sh=document.querySelector('.sheet');if(sh){var o=new IntersectionObserver(function(es){if(!es[0].isIntersecting)return;o.disconnect();sh.classList.add('drw');setTimeout(function(){sh.classList.remove('drw')},2200)},{threshold:.3});o.observe(sh)}}};
/* Bewegung: Inhalte gleiten beim Scrollen sanft ins Bild, Ergebniszahlen zählen einmal hoch.
   Aus bei „Bewegung reduzieren“. Was beim Laden schon sichtbar ist, bleibt ruhig (schnelles Laden). */
(function(){
  if(!('IntersectionObserver' in window)||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  var C=window.__MOTION||{},d=document,H=innerHeight;
  function ready(f){d.readyState==='loading'?d.addEventListener('DOMContentLoaded',f):f()}
  function count(el){var t=el.textContent,m=t.match(/^(\D*?)(\d{1,3}(?:\.\d{3})+|\d+)(,\d+)?(\D*)$/);
    if(!m||/[–-]/.test(t))return;var dec=m[3]?m[3].length-1:0,v=parseFloat((m[2]+(m[3]||'')).replace(/\./g,'').replace(',','.'));
    if(!(v>0))return;var t0=performance.now(),last=t;
    (function step(n){if(el.textContent!==last)return;var p=Math.min(1,(n-t0)/700),e=1-Math.pow(1-p,3);
      last=m[1]+(v*e).toLocaleString('de-DE',{minimumFractionDigits:dec,maximumFractionDigits:dec})+m[4];if(p>=1)last=t;el.textContent=last;if(p<1)requestAnimationFrame(step)})(t0)}
  ready(function(){
    var io=new IntersectionObserver(function(es){es.forEach(function(e){if(!e.isIntersecting)return;var el=e.target;io.unobserve(el);
      el.classList.add('in');if(el.classList.contains('rv'))setTimeout(function(){el.classList.remove('rv','in');el.style.removeProperty('--rd')},1400);if(el.__cnt)el.__cnt.forEach(count);
      if(C.onIn)C.onIn(el)})},{rootMargin:'0px 0px -8% 0px',threshold:.08});
    /* Erst alles messen, dann ändern: verhindert wiederholtes Neuberechnen des Layouts */
    var L=[].filter.call(d.querySelectorAll(C.reveal||''),function(el){if(el.closest('.hero,.hd,.sh,.sh-sheet,.sheet-m,header,footer'))return false;
      var po=getComputedStyle(el.parentElement).overflowX;return po!=='auto'&&po!=='scroll'&&el.getBoundingClientRect().top>=H});
    L.forEach(function(el){var sib=0,p=el.previousElementSibling;while(p&&sib<5){if(p.matches(C.reveal))sib++;p=p.previousElementSibling}el.__rd=sib*70;
      if(C.count){var cs=[].slice.call(el.querySelectorAll(C.count));if(el.matches(C.count))cs.push(el);if(cs.length)el.__cnt=cs}});
    L.forEach(function(el){el.style.setProperty('--rd',el.__rd+'ms');el.classList.add('rv');io.observe(el)});
    if(C.extra)C.extra(io);
  });
})();

/* „Frag den Ratgeber“ (frag.js, lädt erst bei Bedarf): beantwortet ganze Sätze aus den geprüften Antworten der Seiten (frag.json). Nichts wird erzeugt, keine Frage verlässt das Gerät. */
window.__sdFrage=()=>window.sdFrag?Promise.resolve(window.sdFrag):(window.__sdFrageP=window.__sdFrageP||new Promise(r=>{const sc=document.querySelector('script[src*="site.js"]'),n=document.createElement('script');n.src=sc.src.replace(/site\.js.*$/,'frag.js');document.addEventListener('sdfrag',()=>r(window.sdFrag),{once:true});document.head.appendChild(n)}));

/* Suche im Menü (Index: /suche.json, wird beim Öffnen geladen). Ab zwei Wörtern kommt zuerst eine geprüfte Antwort aus frag.json, darunter die passenden Seiten. */
(()=>{const top=document.querySelector('#msheet .sheet-top');if(!top)return;
const w=document.createElement('div');w.className='sq';w.setAttribute('role','search');
w.innerHTML='<label class="vh" for="sq-in">Suchen oder eine Frage stellen</label><input id="sq-in" type="search" placeholder="Suchen oder Frage stellen" autocomplete="off" enterkeyhint="search"><ul id="sq-out" aria-live="polite"></ul>';
top.insertAdjacentElement('afterend',w);
const inp=w.querySelector('input'),out=w.querySelector('ul');let idx=null,lauf=0;
const norm=s=>s.toLowerCase().replace(/ä/g,'ae').replace(/ö/g,'oe').replace(/ü/g,'ue').replace(/ß/g,'ss');
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const kurz=u=>u.replace(/^\//,'')||'index';
const load=()=>idx?Promise.resolve(idx):fetch('suche.json').then(r=>r.json()).then(j=>(idx=j.map(e=>Object.assign(e,{n:norm(e.t+' '+e.d+' '+e.k)}))));
const zeile=e=>'<li><a href="'+esc(e.u)+'"><b>'+esc(e.t)+'</b><small>'+esc(e.d.slice(0,90))+'…</small></a></li>';
inp.addEventListener('focus',()=>{load();window.__sdFrage()},{once:true});
inp.addEventListener('input',()=>{const roh=inp.value.trim(),q=norm(roh),n=++lauf;if(q.length<2){out.innerHTML='';return}
load().then(L=>{const ws=q.replace(/[?!.,]/g,' ').trim().split(/\s+/);const r=L.filter(e=>ws.every(x=>e.n.includes(x))).sort((a,b)=>(norm(b.t).includes(ws[0])?1:0)-(norm(a.t).includes(ws[0])?1:0)).slice(0,8);
const zeig=(ant,S)=>{if(n!==lauf)return;const da={};let h='';
 if(ant)h+='<li class="sq-ant"><a href="'+esc(window.sdFrag.url(ant.u))+'"><small>Antwort aus dem Ratgeber</small><b>'+esc(ant.q)+'</b><span>'+esc(ant.a)+'</span><em>Mehr dazu: '+esc(ant.t)+'</em></a></li>';
 r.forEach(e=>{da[kurz(e.u)]=1;h+=zeile(e)});
 (S||[]).forEach(s=>{const e=L.find(x=>kurz(x.u)===kurz(s.u));if(e&&!da[kurz(e.u)]&&Object.keys(da).length<8){da[kurz(e.u)]=1;h+=zeile(e)}});
 out.innerHTML=h||'<li class="none">Nichts gefunden. Probier andere Worte.</li>'};
if(ws.length<2){zeig();return}
if(r.length)zeig();
window.__sdFrage().then(F=>F.frag(roh)).then(R=>{const a=R.antworten[0];zeig(a&&a.s>=.5?a:null,R.seiten.filter(s=>s.s>=.2))}).catch(()=>zeig())})});})();

/* Fragekasten „Noch eine Frage?“ am Ende jeder Seite mit geprüften Fragen (FAQ). Lädt erst, wenn man in die Nähe scrollt. */
(()=>{if(!/"FAQPage"/.test([...document.querySelectorAll('script[type="application/ld+json"]')].map(s=>s.textContent).join('')))return;
const ft=document.querySelector('body>footer'),m=document.querySelector('main');if(!ft&&!m)return;
const s=document.createElement('section');s.className='fragk-sec';s.innerHTML='<div></div>';if(m)m.appendChild(s);else ft.parentNode.insertBefore(s,ft);
const go=()=>window.__sdFrage().then(F=>F.kasten(s.firstChild,{beispiel:'Zum Beispiel: Wie hoch hängt man Bilder?'}));
if('IntersectionObserver' in window){const io=new IntersectionObserver(e=>{if(e.some(x=>x.isIntersecting)){io.disconnect();go()}},{rootMargin:'700px'});io.observe(s)}else go()})();
window.__VTHERO='.hero.sub';
/* ===== Seit 11.11.2026 ===== */
/* Seitenübergang: Seiten blenden weich ineinander, das angetippte Kachelbild wächst zum Titelbild der Zielseite
   (View Transitions; Browser ohne diese Technik wechseln wie bisher). Regeln dazu in site.css. */
(function(){
  if(!('onpagereveal' in window)||!window.CSS||!CSS.supports('view-transition-name','x'))return;
  var d=document,cur=null,HS=window.__VTHERO||'.hero';
  function hero(){return d.querySelector(HS)}
  function clear(){if(cur){cur.style.viewTransitionName='';cur=null}}
  function thumb(a){return a.querySelector('.ic.th,picture,img')}
  function mark(el){clear();var h=hero();if(h)h.style.viewTransitionName='none';el.style.viewTransitionName='vt-hero';cur=el}
  d.addEventListener('click',function(e){
    var a=e.target.closest&&e.target.closest('a[href]');
    if(!a||a.target||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||a.origin!==location.origin||a.pathname===location.pathname)return;
    var h=hero();if(h&&h.contains(a))return;
    var t=thumb(a);if(t)mark(t);else clear();
  },true);
  addEventListener('pagereveal',function(e){
    var h=hero();if(h)h.style.viewTransitionName='';
    if(!e.viewTransition){clear();return}
    if(!h){var f=window.navigation&&navigation.activation&&navigation.activation.from;
      if(f){try{var p=new URL(f.url).pathname,L=d.querySelectorAll('a[href="'+p+'"],a[href="'+p.slice(1)+'"]');
        for(var i=0;i<L.length;i++){var t=thumb(L[i]);if(!t)continue;var r=t.getBoundingClientRect();
          if(r.width>0&&r.bottom>0&&r.top<innerHeight){mark(t);break}}}catch(x){}}}
    e.viewTransition.finished.then(clear,clear);
  });
})();

/* Vorladen: Der Browser holt eine Seite schon, wenn man den Finger auf den Link legt oder mit der Maus darüber bleibt (wo vorhanden). */
(function(){try{if(!(HTMLScriptElement.supports&&HTMLScriptElement.supports('speculationrules')))return;
  var s=document.createElement('script');s.type='speculationrules';
  s.textContent=JSON.stringify({prefetch:[{where:{and:[{href_matches:'/*'},{not:{href_matches:'/*.xml'}},{not:{href_matches:'/*.json'}}]},eagerness:'moderate'}]});
  document.head.appendChild(s)}catch(e){}})();

/* Rechner-Ergebnisse leuchten kurz in der Akzentfarbe auf, wenn sie sich durch eine Eingabe ändern. */
(function(){
  if(!('MutationObserver' in window)||!Element.prototype.animate||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  var sel=(window.__MOTION&&window.__MOTION.tick)||'.res b';
  addEventListener('load',function(){setTimeout(function(){
    var root=document.documentElement,V=(window.__MOTION&&window.__MOTION.tickVar)||'--sun';
    var mo=new MutationObserver(function(ms){var seen=[],now=performance.now();ms.forEach(function(m){
      var el=m.target.nodeType===1?m.target:m.target.parentElement;el=el&&el.closest(sel);
      if(!el||seen.indexOf(el)>=0||(el.__c||0)>now)return;seen.push(el);
      var c=getComputedStyle(root).getPropertyValue(V).trim();if(!c)return;
      if(el.__tk)el.__tk.cancel();el.__tk=el.animate([{color:c},{color:c,offset:.3},{}],{duration:800,easing:'ease-out'})})});
    [].forEach.call(document.querySelectorAll(sel),function(el){mo.observe(el,{childList:true,characterData:true,subtree:true})});
  },1500)});
})();

/* Vorher/Nachher-Regler: Finger oder Maus irgendwo auf dem Bild ansetzen und seitlich ziehen (Zeigerereignisse auf dem Bild selbst,
   weil iPhones einen unsichtbaren Schieberegler nur am winzigen Griff greifen lassen). Der Schieberegler bleibt für die Tastatur.
   Beim ersten Sichtbarwerden bewegt sich der Regler einmal kurz, damit man sieht, dass er sich ziehen lässt. */
(function(){
  var ba=document.getElementById('ba');if(!ba)return;var r=ba.querySelector('.ba-r'),used=false,raf=0,drag=false;
  function set(v){v=Math.max(0,Math.min(100,v));ba.style.setProperty('--p',v+'%');return v}
  function stop(){used=true;cancelAnimationFrame(raf)}
  function at(x){var b=ba.getBoundingClientRect();r.value=set((x-b.left)/b.width*100)}
  r.addEventListener('input',function(){stop();set(+r.value)});
  r.addEventListener('keydown',stop);
  if(window.PointerEvent){
    ba.addEventListener('pointerdown',function(e){if(e.pointerType==='mouse'&&e.button!==0)return;stop();drag=true;try{ba.setPointerCapture(e.pointerId)}catch(x){}at(e.clientX)});
    ba.addEventListener('pointermove',function(e){if(drag)at(e.clientX)});
    ['pointerup','pointercancel','lostpointercapture'].forEach(function(n){ba.addEventListener(n,function(){drag=false})});
  }else{
    var tm=function(e){var t=e.touches[0];if(t){stop();at(t.clientX)}};
    ba.addEventListener('touchstart',tm,{passive:true});ba.addEventListener('touchmove',tm,{passive:true});
    ba.addEventListener('mousedown',function(e){stop();drag=true;at(e.clientX)});
    addEventListener('mousemove',function(e){if(drag)at(e.clientX)});addEventListener('mouseup',function(){drag=false});
  }
  ba.addEventListener('dragstart',function(e){e.preventDefault()});
  if(!('IntersectionObserver' in window)||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  var io=new IntersectionObserver(function(es){if(!es[0].isIntersecting)return;io.disconnect();
    var t0=performance.now(),K=[[0,50],[.28,24],[.7,74],[1,50]];
    (function step(n){if(used)return;var p=Math.min(1,(n-t0)/2200),i=1;while(K[i][0]<p)i++;
      var a=K[i-1],b=K[i],q=(p-a[0])/(b[0]-a[0]);q=q<.5?2*q*q:1-Math.pow(-2*q+2,2)/2;var v=a[1]+(b[1]-a[1])*q;
      set(v);r.value=v;if(p<1)raf=requestAnimationFrame(step)})(t0)},{threshold:.55});
  io.observe(ba);
})();

/* Menü: Themenlisten auf breiten Bildschirmen immer offen, auf dem Handy aufklappbar */
(function(){var D=[].slice.call(document.querySelectorAll('#msheet .m-d'));if(!D.length)return;var mq=matchMedia('(min-width:861px)');
  function set(){D.forEach(function(d){var s=d.querySelector('summary');if(mq.matches){d.open=true;s.tabIndex=-1}else{s.tabIndex=0;if(!d.querySelector('[aria-current]')&&d.__auto!==0)d.open=false}})}
  D.forEach(function(d){d.querySelector('summary').addEventListener('click',function(e){if(mq.matches)e.preventDefault();else d.__auto=0})});set();if(mq.addEventListener)mq.addEventListener('change',set)})();

/* Ratgeber auf der Startseite: zuerst 8 Kacheln, Knopf öffnet alle. Beim Suchen oder Filtern sind immer alle Treffer sichtbar. */
(function(){var hub=document.getElementById('huball'),m=document.getElementById('hubm'),q=document.getElementById('hubq'),bar=document.getElementById('hubf');if(!hub||!m)return;
  var n=hub.querySelectorAll('a').length,open=location.hash==='#ratgeber-liste';m.textContent='Alle '+n+' Ratgeber zeigen';if(n<=8){hub.classList.remove('cl');m.parentNode.hidden=true;return}
  function set(){var p=bar&&bar.querySelector('button[aria-pressed="true"]'),act=open||(q&&q.value.trim())||(p&&p.dataset.f);hub.classList.toggle('cl',!act);m.parentNode.hidden=!!act;m.setAttribute('aria-expanded',act?'true':'false')}
  m.addEventListener('click',function(){open=true;set();var a=hub.querySelectorAll('a')[8];if(a)a.focus({preventScroll:true})});
  if(q)q.addEventListener('input',set);if(bar)bar.addEventListener('click',function(){setTimeout(set,0)});set()})();

/* Alle Ratgeber: Suchfeld und Themen-Filter. Kacheln tragen data-k (Themen aus KAT in build.py). */
(function(){
  var bar=document.getElementById('hubf'),hub=document.getElementById('huball');if(!bar||!hub)return;
  var T=[].slice.call(hub.querySelectorAll('a')),inp=bar.querySelector('input'),B=[].slice.call(bar.querySelectorAll('button')),none=document.getElementById('hubn'),f='';
  function norm(s){return s.toLowerCase().replace(/ä/g,'ae').replace(/ö/g,'oe').replace(/ü/g,'ue').replace(/ß/g,'ss').replace(/­/g,'')}
  T.forEach(function(a){a.__n=norm(a.textContent)});
  function apply(){var q=norm(inp.value.trim()).split(/\s+/).filter(Boolean),n=0;
    T.forEach(function(a){var ok=(!f||(' '+(a.dataset.k||'')+' ').indexOf(' '+f+' ')>=0)&&q.every(function(w){return a.__n.indexOf(w)>=0});a.hidden=!ok;if(ok)n++});
    none.hidden=n>0}
  function go(){if(!document.startViewTransition||matchMedia('(prefers-reduced-motion: reduce)').matches){apply();return}
    T.forEach(function(a,i){a.style.viewTransitionName='hk'+i});
    function done(){T.forEach(function(a){a.style.viewTransitionName=''})}
    try{document.startViewTransition(apply).finished.then(done,done)}catch(e){done();apply()}}
  B.forEach(function(b){b.addEventListener('click',function(){f=b.dataset.f||'';B.forEach(function(x){x.setAttribute('aria-pressed',x===b?'true':'false')});go()})});
  inp.addEventListener('input',apply);
})();

/* Als App: Die Seite lässt sich auf den Startbildschirm legen (manifest.webmanifest). Erst wenn sie von dort geöffnet wird,
   meldet sich der Helfer sw.js an und legt besuchte Seiten auf dem Gerät ab, damit sie ohne Netz öffnen.
   In der Fußzeile steht dazu ein Knopf „Als App installieren“ mit kurzer Anleitung. */
(function(){
  var d=document,emb=d.documentElement.classList.contains('emb'),app=(window.matchMedia&&matchMedia('(display-mode: standalone)').matches)||navigator.standalone===true;
  if(emb)return;
  if(app){if('serviceWorker' in navigator)addEventListener('load',function(){navigator.serviceWorker.register('sw.js').catch(function(){})});return}
  var ev=null,dlg=null;addEventListener('beforeinstallprompt',function(e){e.preventDefault();ev=e});
  function open(){
    if(ev){ev.prompt();ev=null;return}
    if(!dlg){dlg=d.createElement('dialog');dlg.className='mz-dlg';dlg.setAttribute('aria-labelledby','app-h');
      var ios=/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
      dlg.innerHTML='<form method="dialog"><h2 id="app-h">Als App aufs Gerät</h2><p>'+d.title.split(' – ').pop()+' liegt dann wie eine App auf dem Startbildschirm. Seiten, die du geöffnet hast, gehen auch ohne Netz.</p>'
        +(ios?'<p><b>iPhone und iPad (Safari):</b> unten auf „Teilen“ tippen, dann „Zum Home-Bildschirm“.</p>':'<p><b>Android (Chrome):</b> oben rechts auf die drei Punkte tippen, dann „Zum Startbildschirm hinzufügen“ oder „App installieren“.</p><p><b>iPhone (Safari):</b> auf „Teilen“ tippen, dann „Zum Home-Bildschirm“.</p><p><b>Computer (Chrome, Edge):</b> in der Adresszeile auf das Installieren-Symbol klicken.</p>')
        +'<div class="mz-b"><button value="ok" class="mz-ok">Verstanden</button></div></form>';
      d.body.appendChild(dlg);dlg.addEventListener('click',function(e){if(e.target===dlg)dlg.close()})}
    if(dlg.showModal)dlg.showModal();else dlg.setAttribute('open','')}
  addEventListener('load',function(){var f=d.querySelector('footer .wrap');if(!f)return;var p=d.createElement('p');p.className='app-i';p.innerHTML='<button type="button">Als App installieren</button>';f.appendChild(p);p.firstChild.addEventListener('click',open)});
})();

/* Lexikon im Text: Fachbegriffe in Absätzen und Listen werden gepunktet unterstrichen; Antippen zeigt die Erklärung in einem Satz.
   Daten: lexikon.json (aus lexikon.json im Branch quellen, gebaut von build.py). Jeder Begriff höchstens einmal je Seite,
   höchstens 8 je Seite, nicht in Links, Überschriften, Knöpfen, Rechnern. Abschalten für einen Bereich: Attribut data-nolx. */
(function(){
  var d=document;if(d.documentElement.classList.contains('emb')||/\/lexikon\.html$/.test(location.pathname))return;
  var pop=null,cur=null;
  function close(){if(pop){pop.hidden=true}if(cur){cur.setAttribute('aria-expanded','false');cur=null}}
  function open(el){
    if(cur===el){close();return}close();
    if(!pop){pop=d.createElement('div');pop.className='lx-pop';pop.id='lx-pop';pop.setAttribute('role','tooltip');d.body.appendChild(pop)}
    var t=el.__lx;pop.innerHTML='<b></b><p></p><a>Mehr im Lexikon</a>';pop.firstChild.textContent=t.n;pop.children[1].textContent=t.k;pop.lastChild.href=t.u;
    pop.hidden=false;cur=el;el.setAttribute('aria-expanded','true');
    var r=el.getBoundingClientRect(),w=Math.min(340,innerWidth-24);pop.style.width=w+'px';
    var x=Math.max(12,Math.min(innerWidth-w-12,r.left+r.width/2-w/2)),h=pop.offsetHeight,up=r.bottom+h+14>innerHeight&&r.top-h-10>60;
    pop.style.left=(x+scrollX)+'px';pop.style.top=(up?r.top+scrollY-h-10:r.bottom+scrollY+10)+'px'}
  function mark(L){
    var rx,by={},words=[];
    L.forEach(function(t){if(t.l&&t.l.indexOf(location.pathname)>=0)return;t.w.forEach(function(w){by[w.toLowerCase()]=t;words.push(w)})});
    if(!words.length)return;words.sort(function(a,b){return b.length-a.length});
    try{rx=new RegExp('(?<![A-Za-zÄÖÜäöüß0-9-])('+words.map(function(w){return w.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')}).join('|')+')(?![A-Za-zÄÖÜäöüß0-9-])')}catch(e){return}
    var main=d.querySelector('main');if(!main)return;
    var tw=d.createTreeWalker(main,NodeFilter.SHOW_TEXT,{acceptNode:function(n){var p=n.parentElement;
      if(!p||!p.closest('p,li')||p.closest('a,button,h1,h2,h3,h4,label,summary,figcaption,.lx,.calc,.res,.hero,.kurz,.note,.cta,.chips,table,nav,script,style,[data-nolx],[hidden]'))return NodeFilter.FILTER_REJECT;
      return n.nodeValue.length>3?NodeFilter.FILTER_ACCEPT:NodeFilter.FILTER_REJECT}}),nodes=[],n,done={},cnt=0;
    while((n=tw.nextNode()))nodes.push(n);
    for(var i=0;i<nodes.length&&cnt<8;i++){var m=rx.exec(nodes[i].nodeValue);if(!m)continue;var t=by[m[1].toLowerCase()];if(!t||done[t.u])continue;done[t.u]=1;cnt++;
      var mid=nodes[i].splitText(m.index);mid.splitText(m[1].length);var sp=d.createElement('span');sp.className='lx';sp.tabIndex=0;sp.setAttribute('role','button');sp.setAttribute('aria-expanded','false');sp.setAttribute('aria-controls','lx-pop');sp.__lx=t;
      mid.parentNode.replaceChild(sp,mid);sp.appendChild(mid)}
    if(!cnt)return;
    d.addEventListener('click',function(e){var el=e.target.closest&&e.target.closest('.lx');if(el){open(el);return}if(pop&&!pop.hidden&&!e.target.closest('.lx-pop'))close()});
    d.addEventListener('keydown',function(e){if(e.key==='Escape'&&cur){var c=cur;close();c.focus()}else if((e.key==='Enter'||e.key===' ')&&e.target.classList&&e.target.classList.contains('lx')){e.preventDefault();open(e.target)}});
    addEventListener('resize',close)}
  addEventListener('load',function(){setTimeout(function(){fetch('lexikon.json').then(function(r){return r.ok?r.json():[]}).then(mark).catch(function(){})},400)});
})();

/* KI-Kennzeichnung (seit 11.11.2026, Pflicht, Wunsch des Inhabers: dezent, aber klar). Läuft automatisch für alle Fotos aus assets/:
   - Foto in einer Link-Kachel (Galerie): keine Marke aufs Bild, sondern EINE Zeile über der Galerie (.ki-hinweis).
   - Foto in <figure> mit <figcaption>: Zusatz am Ende der Bildunterschrift (.ki-cap).
   - Alle anderen (Titelbild, Vorher/Nachher, Szenen): sehr kleine Marke "KI" in der Bildecke (.ki-marke).
   Nicht entfernen. Fotos immer als <img src="assets/..."> einbinden, nie als CSS-Hintergrund. */
(function(){
  var RX=/(^|\/)assets\/[^\/]+\.(jpe?g|webp|png)(\?|$)/i,list=[],T='KI',TL='Mit KI erstellt',G='Bilder mit KI erstellt.',C='KI-Bild.',GR=/(^|\/)assets\/(app|app-maskable|balkonkraftwerk-foerderung|lexikon|solar-atlas|solar-rechner|stromkosten|strompreis-archiv|strompreis-heute|was-lohnt-sich)(-[mt])?(-\d+)?\.(jpe?g|webp|png)(\?|$)/i;   /* seit 20.11.2026 auf Wunsch des Inhabers sehr klein: nur „KI“ in der Bildecke (Abkürzung genügt). Grafiken und Symbole (GR) brauchen keinen Hinweis. */
  function box(im){var a=im.parentElement;if(a&&a.tagName==='PICTURE')a=a.parentElement;return a}
  function put(m){var a=m.__a,im=m.__i,ar=a.getBoundingClientRect(),ir=im.getBoundingClientRect();
    if(!ir.width||!ar.width){m.hidden=true;return}m.hidden=false;
    m.style.right=(Math.max(0,ar.right-ir.right)-a.clientLeft+6)+'px';m.style.bottom=(Math.max(0,ar.bottom-ir.bottom)-a.clientTop+6)+'px'}
  function mark(im){if(im.__ki)return;var s=im.getAttribute('src')||'';if(!RX.test(s)||GR.test(s))return;im.__ki=1;
    var card=im.closest('a'),fig=im.closest('figure');
    if(card&&card.parentElement){var g=card.parentElement,p=g.previousElementSibling;
      var sec=g.closest('section');if(sec&&sec.querySelector('.ki-hinweis'))return;if(!(p&&p.classList.contains('ki-hinweis'))){var h=document.createElement('p');h.className='ki-hinweis';h.textContent=G;g.parentNode.insertBefore(h,g)}return}
    var fc=fig&&fig.querySelector('figcaption');
    if(fc){if(!fc.querySelector('.ki-cap')){var c=document.createElement('span');c.className='ki-cap';c.textContent=(fc.textContent.trim()?' ':'')+C;fc.appendChild(c)}return}
    var a=box(im);if(!a||a.querySelector(':scope>.ki-marke'))return;
    if(getComputedStyle(a).position==='static')a.style.position='relative';
    var m=document.createElement('span');m.className='ki-marke';m.textContent=T;m.title=TL;m.setAttribute('role','img');m.setAttribute('aria-label',TL);
    m.__a=a;m.__i=im;a.appendChild(m);list.push(m);put(m);
    if(window.ResizeObserver){var ro=new ResizeObserver(function(){put(m)});ro.observe(a);ro.observe(im)}
    im.addEventListener('load',function(){put(m)})}
  function all(){document.querySelectorAll('img').forEach(mark)}
  all();addEventListener('load',function(){all();list.forEach(put)});
  if(window.MutationObserver)new MutationObserver(all).observe(document.body,{childList:true,subtree:true});
})();

/* Schritt-Weg (Design-Agent 13.11.2026): Schritte in ol.steps werden beim Vorbeiscrollen markiert (.on, bleibt stehen). */
(function(){
  var li=[].slice.call(document.querySelectorAll('ol.steps>li'));if(!li.length)return;
  if(!('IntersectionObserver' in window)){li.forEach(function(x){x.classList.add('on')});return}
  var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('on');io.unobserve(e.target)}})},{rootMargin:'0px 0px -42% 0px'});
  li.forEach(function(x){io.observe(x)});
})();


/* Kauf-Links, eine Regel für die ganze Website (seit 20.11.2026, gleiche Regel wie haendler() in build.py):
   Teppiche → teppich.de, Leuchten → Lampenwelt, Möbel → OTTO (jeweils über Awin, Publisher 3156925), alles andere bleibt bei Amazon.
   sdKauf(Suchbegriff) gibt {u: Adresse, n: Händlername} oder null (= Amazon bleibt).
   Links, die Rechner und Planer erst im Browser bauen (amazon.de/s?k=…), werden automatisch umgeschrieben. data-amz="bleib" lässt einen Link bei Amazon. */
(function(){
 var AUS=/tischläufer|filzgleiter|molton|vakuum|luftbett|unterbettkommode|pflanzenlampe|unterbauleuchte|led lampe|led filament|led e27|lichterkette|kerze|dimmer|fernseher|gardinenstange|leuchtmittel|tv wandhalterung/i,TEP=/teppich|läufer|kelim|bettvorleger/i,LAM=/stehleuchte|stehlampe|pendelleuchte|tischleuchte|nachttischlampe|wandleuchte|schreibtischlampe|leselampe|papierleuchte|pilzleuchte|deckenleuchte|deckenfluter/i,MOE=/sofa|sessel|\bbett\b|gästebett|esstisch|couchtisch|beistelltisch|nierentisch|sideboard|\bregal\b|wandregal|sitzbank|schreibtisch|sekretär|esszimmerstühle|barhocker|kommode|kleiderschrank|wandklapptisch|tv-board|lowboard|nachttisch|garderobe|schuhschrank|schuhkipper|hocker|paravent|standspiegel|wandspiegel|ganzkörperspiegel|wandkonsole|\bpouf\b|bürostuhl|faltmatratze|gästematratze|servierwagen/i,LWW=[["rattan", "Rattan"], ["papier", "Papier"], ["messing", "Messing"], ["keramik", "Keramik"], ["akku", "Akku"], ["industrial", "Industrial"], ["stoffschirm", "Stoffschirm"], ["schwarz", "schwarz"], ["retro", "Retro"]],   /* build.py setzt die Muster ein (K_AUS, K_TEP, K_LAM, K_MOE, LW_WORT): dort ändern, nicht hier */
  A='https://www.awin1.com/cread.php?awinmid=',B='&awinaffid=3156925&ued=',e=encodeURIComponent;
 function otto(q){return {u:A+'14336'+B+e('https://www.otto.de/suche/'+e(q.trim())+'/'),n:'OTTO'}}
 window.sdKauf=function(q){var k=String(q).toLowerCase(),i;if(AUS.test(k))return null;
  if(TEP.test(k)){if(/^(teppich|läufer|runder teppich)( rund)? ?\d/.test(k))return otto(q);   /* nur Art und Maß: OTTO-Suche behält die Größe */
   var T=[["läufer", "teppich-laeufer/"], ["jute", "search?search=Jute"], ["kurzflor", "kurzflor-teppiche/"], ["orient", "search?search=Orient"], ["vintage", "search?search=Vintage"], ["bettvorleger", "kleine-teppiche/"], ["rund", "runde-teppiche/"], ["wohnzimmer", "wohnzimmer-teppiche/"], ["woll", "search?search=Wolle"]],z='teppiche/';
   for(i=0;i<T.length;i++)if(k.indexOf(T[i][0])>=0){z=T[i][1];break}return {u:A+'53143'+B+e('https://www.teppich.de/'+z),n:'teppich.de'}}
  if(LAM.test(k)){var t=k.indexOf('pendel')>=0?['Pendelleuchte','pendelleuchten-hangelampen']:k.indexOf('wandleuchte')>=0?['Wandleuchte','wandleuchten']:(k.indexOf('stehl')>=0||k.indexOf('deckenfluter')>=0)?['Stehleuchte','stehlampen']:k.indexOf('decken')>=0?['Deckenleuchte','deckenleuchten']:['Tischleuchte','tischlampen'];
   for(i=0;i<LWW.length;i++)if(k.indexOf(LWW[i][0])>=0)return {u:A+'7619'+B+e('https://www.lampenwelt.de/catalogsearch/result/?q='+e(t[0]+' '+LWW[i][1])),n:'Lampenwelt'};
   return {u:A+'7619'+B+e('https://www.lampenwelt.de/c/innenleuchten/'+t[1]),n:'Lampenwelt'}}
  if(MOE.test(k))return otto(q);return null};
 function um(a){if(a.__k)return;a.__k=1;if(a.getAttribute('data-amz')==='bleib')return;var m=(a.getAttribute('href')||'').match(/amazon\.de\/s\?k=([^&]+)/);if(!m)return;var q;try{q=decodeURIComponent(m[1].replace(/\+/g,' '))}catch(x){return}
  var h=window.sdKauf(q);if(!h)return;a.href=h.u;var w=document.createTreeWalker(a,NodeFilter.SHOW_TEXT),n;while((n=w.nextNode()))if(/bei Amazon/i.test(n.nodeValue))n.nodeValue=n.nodeValue.replace(/bei Amazon/i,function(t){return t.charAt(0)+'ei '+h.n})}
 function alle(){[].forEach.call(document.querySelectorAll('a[href*="amazon.de/s?k="]'),um)}
 alle();if(window.MutationObserver)new MutationObserver(alle).observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['href']});
})();

/* Maßlinie (Design-Agent 02.12.2026): Maß-Kacheln (.masse>div) mit einer Länge (cm, m) bekommen unter der Zahl eine
   Messing-Maßlinie mit Endstrichen, wie in den Skizzen. Sie zieht sich beim ersten Erscheinen von der Mitte auf.
   Rein optisch (aria-hidden); aus bei 'Bewegung reduzieren' (dann steht sie sofort). */
(function(){
  var d=document,gs=[].slice.call(d.querySelectorAll('main .masse'));if(!gs.length)return;
  gs.forEach(function(g){var n=0;
    [].forEach.call(g.children,function(c){var b=c.querySelector('b');if(!b||c.querySelector('.ml'))return;
      if(!/\d\s*(cm|m)\b/.test(b.textContent.replace(/ /g,' ')))return;
      var i=d.createElement('i');i.className='ml';i.setAttribute('aria-hidden','true');i.style.setProperty('--d',(n++*0.12)+'s');
      b.parentNode.insertBefore(i,b.nextSibling)});
    if(!n)return;
    if('IntersectionObserver' in window){var io=new IntersectionObserver(function(es){if(es[0].isIntersecting){io.disconnect();g.classList.add('ml-on')}},{threshold:.4});io.observe(g)}else g.classList.add('ml-on');
  });
})();

/* Kapitel im Kopf (Design-Agent 09.12.2026): Auf Ratgebern mit mindestens drei Abschnitten (section/div/article mit id und h2,
   dieselbe Regel wie 'Auf dieser Seite') zeigt die Kopfzeile beim Lesen das aktuelle Kapitel ('3/7 Titel'). Antippen öffnet die
   Kapitelliste mit Lesezeit, erledigte Kapitel haben einen Haken. Nicht auf der Startseite. Aus bei 'Bewegung reduzieren' ohne Gleiten. */
(function(){
  var d=document,C={head:'#hd',inner:'.hd-in',logo:'.logo',right:'#th',bp:900,home:/^\/(index\.html)?$/},hd=d.querySelector(C.head),inn=hd&&hd.querySelector(C.inner),logo=hd&&hd.querySelector(C.logo);
  if(!hd||!inn||!logo||d.documentElement.classList.contains('emb')||C.home.test(location.pathname))return;
  var RM=matchMedia('(prefers-reduced-motion: reduce)').matches,seen={},caps=[];
  [].forEach.call(d.querySelectorAll('main [id]'),function(el){
    if(!/^(SECTION|DIV|ARTICLE)$/.test(el.tagName)||/^s\d$/.test(el.id))return;
    var h=el.querySelector('h2');if(!h||seen[h.textContent]||h.closest('[id]')!==el)return;
    var t=h.textContent.replace(/\s+/g,' ').replace(/\.$/,'').trim();if(!t)return;seen[h.textContent]=1;caps.push({el:el,t:t});
  });
  if(caps.length<3)return;
  var words=(d.querySelector('main').innerText||'').split(/\s+/).length,min=Math.max(1,Math.round(words/200));
  var b=d.createElement('button');b.type='button';b.className='kap';b.setAttribute('aria-expanded','false');b.setAttribute('aria-controls','kap-pop');
  b.innerHTML='<span class="kap-n"></span><span class="kap-t"><span></span></span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m7 10 5 5 5-5"/></svg>';
  var pop=d.createElement('div');pop.className='kap-pop';pop.id='kap-pop';pop.hidden=true;
  var list='<p class="kap-h">'+caps.length+' Kapitel · ca. '+min+'&nbsp;Min. Lesezeit</p><ol>';
  caps.forEach(function(c,i){list+='<li><a href="#'+c.el.id+'"><span class="kap-i">'+(i+1)+'</span><span>'+c.t.replace(/&/g,'&amp;').replace(/</g,'&lt;')+'</span></a></li>'});
  pop.innerHTML=list+'</ol>';
  inn.appendChild(b);inn.appendChild(pop);hd.classList.add('kap-ready');
  var nEl=b.querySelector('.kap-n'),tEl=b.querySelector('.kap-t span'),as=[].slice.call(pop.querySelectorAll('a')),cur=-2,tick=0;
  function place(){var mob=innerWidth<=C.bp,ir=inn.getBoundingClientRect(),lr=logo.getBoundingClientRect(),sv=logo.querySelector('svg'),
      th=inn.querySelector(C.right),tr=th?th.getBoundingClientRect():{left:ir.right-120};
    var l=(mob&&sv?sv.getBoundingClientRect().right+10:lr.right+18)-ir.left;
    var r=Math.max(8,ir.right-tr.left+6);if(!mob)r=Math.max(r,ir.width-l-460);b.style.left=l+'px';b.style.right=r+'px';
    pop.style.left=mob?'':(l+'px');pop.style.right=mob?'':'auto';pop.style.width=mob?'':'440px';hd.classList.toggle('kap-mob',mob)}
  function set(i){if(i===cur)return;var was=cur;cur=i;hd.classList.toggle('kap-on',i>=0);if(i<0){close();return}
    nEl.textContent=(i+1)+'/'+caps.length;tEl.textContent=caps[i].t;
    if(!RM&&was>=0){tEl.classList.remove('kap-in','kap-up');void tEl.offsetWidth;tEl.classList.add(i>was?'kap-in':'kap-up')}
    as.forEach(function(a,k){a.classList.toggle('done',k<i);if(k===i)a.setAttribute('aria-current','true');else a.removeAttribute('aria-current')})}
  function upd(){tick=0;var y=innerHeight*.35,i=-1;for(var k=0;k<caps.length;k++){if(caps[k].el.getBoundingClientRect().top<=y)i=k;else break}
    if(i>=0&&caps[0].el.getBoundingClientRect().top>innerHeight*.35)i=-1;set(i)}
  function open(){pop.hidden=false;b.setAttribute('aria-expanded','true');var a=pop.querySelector('[aria-current]')||as[0];a.focus({preventScroll:true});
    var r=a.getBoundingClientRect(),pr=pop.getBoundingClientRect();if(r.bottom>pr.bottom||r.top<pr.top)pop.scrollTop=a.offsetTop-pop.clientHeight/3}
  function close(f){if(pop.hidden)return;pop.hidden=true;b.setAttribute('aria-expanded','false');if(f)b.focus()}
  b.addEventListener('click',function(){pop.hidden?open():close()});
  pop.addEventListener('click',function(e){if(e.target.closest('a'))close()});
  d.addEventListener('click',function(e){if(!pop.hidden&&!e.target.closest('.kap,.kap-pop'))close()});
  d.addEventListener('keydown',function(e){if(e.key==='Escape'&&!pop.hidden){close(true)}
    if(!pop.hidden&&(e.key==='ArrowDown'||e.key==='ArrowUp')){var k=as.indexOf(d.activeElement);if(k<0)return;e.preventDefault();as[Math.max(0,Math.min(as.length-1,k+(e.key==='ArrowDown'?1:-1)))].focus()}});
  addEventListener('scroll',function(){if(!tick)tick=requestAnimationFrame(upd)},{passive:true});
  addEventListener('resize',function(){place();upd()});
  place();upd();
})();

/* Maß-Kacheln passend (Design-Agent 09.12.2026): Lange Werte wie '120–135 cm' brechen nicht mehr um. Passt ein Wert nicht in
   seine Kachel, werden alle Werte desselben Rasters gleich verkleinert, damit Zahlen und Maßlinien auf einer Höhe bleiben. */
(function(){
  var gs=[].slice.call(document.querySelectorAll('.masse'));if(!gs.length)return;
  function fit(){gs.forEach(function(g){var bs=[].slice.call(g.querySelectorAll(':scope>div>b'));if(!bs.length)return;
    bs.forEach(function(b){b.style.fontSize=''});var k=1;
    bs.forEach(function(b){var w=b.clientWidth,s=b.scrollWidth;if(w&&s>w)k=Math.min(k,w/s)});
    if(k<1){var f=parseFloat(getComputedStyle(bs[0]).fontSize)*Math.max(.55,k*.98);bs.forEach(function(b){b.style.fontSize=f.toFixed(1)+'px'})}})}
  var t=0;addEventListener('resize',function(){clearTimeout(t);t=setTimeout(fit,120)});
  if(document.fonts&&document.fonts.ready)document.fonts.ready.then(fit);fit();
})();

/* Ergebnis-Zeilen und Live-Ergebnis (Design-Agent 23.12.2026). (1) Ergebnis-Raster [aria-live] mit Klasse ?res bekommen .zres,
   ihre einfachen Kacheln (nur b + span) .zr, erste/letzte einer Folge .zf/.zl; site.css macht daraus am Handy Zeilen.
   Ändert eine Eingabe einen Wert, leuchtet links an der Zeile kurz eine Messinglinie. (2) Am Handy liegt das Ergebnis oft unter
   dem Bildschirm: Solange man im Rechner eingibt und die Ergebnisse noch darunter liegen, zeigt eine Leiste unten den ersten
   Wert und wie viele weitere es gibt. Antippen springt zu den Ergebnissen. Bis 900 px Breite, nicht im Einbett-Modus. */
(function(){
  var d=document,root=d.documentElement;if(!window.MutationObserver)return;
  var RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
  function simple(k){return k.tagName==='DIV'&&(!k.className||/^(zr|z[fl]| )+$/.test(k.className))&&k.children.length===2&&k.children[0].tagName==='B'&&k.children[1].tagName==='SPAN'}
  function txt(e){return e?e.textContent.replace(/\s+/g,' ').trim():''}
  function mark(g){var K=[].slice.call(g.children),S=K.map(simple);if(S.filter(Boolean).length<2)return false;g.classList.add('zres');
    K.forEach(function(k,i){k.classList.toggle('zr',S[i]);k.classList.toggle('zf',S[i]&&!S[i-1]);k.classList.toggle('zl',S[i]&&!S[i+1])});return true}
  var G=[].filter.call(d.querySelectorAll('main [aria-live="polite"]'),function(g){return /^[a-z]res$/.test(g.className)&&mark(g)});
  if(!G.length)return;
  var P=G.map(function(g){return{g:g,c:g.parentElement}}),cur=null,tick=0,last='',bar=null,V,L;
  if(!root.classList.contains('emb')){
    bar=d.createElement('button');bar.type='button';bar.className='lvb';
    bar.innerHTML='<span class="lvb-t"><span class="lvb-v"></span><span class="lvb-l"></span></span><span class="lvb-g">Ergebnis<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M6 13l6 6 6-6"/></svg></span>';
    d.body.appendChild(bar);V=bar.querySelector('.lvb-v');L=bar.querySelector('.lvb-l')}
  function first(g){var z=g.querySelectorAll(':scope>.zr');for(var i=0;i<z.length;i++)if(z[i].offsetParent&&txt(z[i].children[0])&&!/^[…–-]$/.test(txt(z[i].children[0])))return{z:z[i],n:z.length};return null}
  function fill(){var f=first(cur.g);if(!f)return false;var v=txt(f.z.children[0]);
    if(v!==last){V.textContent=v;if(last&&!RM){bar.classList.remove('puls');void bar.offsetWidth;bar.classList.add('puls')}last=v}
    L.textContent=txt(f.z.children[1])+(f.n>1?' · +'+(f.n-1)+' Werte':'');return true}
  function upd(){tick=0;if(!bar)return;var vh=innerHeight,f=null;
    if(innerWidth<=900)for(var i=0;i<P.length;i++){var p=P[i],r=p.g.getBoundingClientRect();
      if(!r.height||!p.c.querySelector('input,select'))continue;
      if(p.c.getBoundingClientRect().top<vh*.55&&r.top>vh-70&&first(p.g)){f=p;break}}
    if(f!==cur){cur=f;last=''}var ok=!!(cur&&fill());
    bar.classList.toggle('on',ok);root.classList.toggle('lvb-on',ok)}
  function ask(){if(!tick)tick=requestAnimationFrame(upd)}
  if(bar)bar.addEventListener('click',function(){if(!cur)return;if(d.activeElement&&d.activeElement.blur)d.activeElement.blur();
    scrollBy({top:cur.g.getBoundingClientRect().top-90,behavior:RM?'auto':'smooth'});cur.g.tabIndex=-1;cur.g.focus({preventScroll:true})});
  var ready=false;setTimeout(function(){ready=true},1200);
  var mo=new MutationObserver(function(ms){ms.forEach(function(m){var g=m.target.nodeType===1?m.target:m.target.parentElement;g=g&&g.closest('.zres');if(!g)return;
      if(m.type==='childList'&&m.target===g)mark(g);
      var z=ready&&!RM&&m.target!==g&&(m.target.nodeType===1?m.target:m.target.parentElement).closest('.zr');
      if(z){z.classList.add('neu');clearTimeout(z.__t);z.__t=setTimeout(function(){z.classList.remove('neu')},700)}});ask()});
  G.forEach(function(g){mo.observe(g,{childList:true,characterData:true,subtree:true})});
  var vv=window.visualViewport;function kb(){if(!bar)return;var k=Math.max(0,innerHeight-vv.height-vv.offsetTop);bar.style.setProperty('--kb',(vv.scale>1.05||k<80?0:k)+'px')}
  if(vv){vv.addEventListener('resize',kb);vv.addEventListener('scroll',kb)}
  addEventListener('scroll',ask,{passive:true});addEventListener('resize',ask);upd();
})();
