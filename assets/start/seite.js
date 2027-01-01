/* Gemeinsames Verhalten: Menü, Filter, Galerie, Kurzbewerbung. Ohne JavaScript bleibt aller Inhalt lesbar. */
{
const $=(q,w=document)=>w.querySelector(q),$$=(q,w=document)=>[...w.querySelectorAll(q)];
const kopf=$('.kopf'),mk=$('.menueknopf');
const menue=o=>{kopf.classList.toggle('offen',o);mk.setAttribute('aria-expanded',o);mk.firstElementChild.textContent=o?'×':'☰'};
addEventListener('pointerdown',e=>{if(!kopf.contains(e.target))menue(false)});
mk.addEventListener('click',()=>menue(!kopf.classList.contains('offen')));
const sw=$('.sprachwahl');addEventListener('click',e=>{if(!sw.contains(e.target))sw.open=false});addEventListener('keydown',e=>{if(e.key==='Escape'&&sw.open){sw.open=false;$('summary',sw).focus()}});
addEventListener('keydown',e=>{if(e.key==='Escape'&&kopf.classList.contains('offen')){menue(false);mk.focus()}});
$$('.menue>a').forEach(a=>a.addEventListener('click',()=>menue(false)));
const ziele=$$('.menue>a').map(a=>[a,$(a.getAttribute('href'))]).filter(z=>z[1]);
const sicht=new IntersectionObserver(es=>es.forEach(e=>{const z=ziele.find(z=>z[1]===e.target);if(e.isIntersecting)z[0].setAttribute('aria-current','location');else z[0].removeAttribute('aria-current')}),{rootMargin:'-45% 0px -54% 0px'});
ziele.forEach(z=>sicht.observe(z[1]));
const filtern=kat=>{$$('[data-filter]').forEach(x=>x.setAttribute('aria-pressed',x.dataset.filter===kat));$('.projekte').classList.toggle('gefiltert',kat!=='Alle');$$('.projekt,.vergleich').forEach(p=>p.hidden=kat!=='Alle'&&p.dataset.kat!==kat)};
$$('[data-filter]').forEach(b=>b.addEventListener('click',()=>filtern(b.dataset.filter)));
// Sprung statt einer langen animierten Fahrt für eilige Besucher. Fragment bleibt teilbar.
addEventListener('click',e=>{const a=e.target.closest('a[data-direkt]');if(!a||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||e.button!==0)return;const ziel=document.getElementById(a.hash.slice(1));if(!ziel)return;e.preventDefault();if(a.dataset.refFilter)filtern(a.dataset.refFilter);menue(false);history.pushState(null,'',a.hash);ziel.scrollIntoView({behavior:'instant'});const h=ziel.querySelector('h2,h1');if(h){h.tabIndex=-1;h.focus({preventScroll:true})}});
// Sprachwechsel folgt der aktuell betrachteten Station bzw. dem Seitenabschnitt.
$$('.sprachen a,.sprachwahl a').forEach(a=>a.addEventListener('click',()=>{const station=$('.lot [aria-current]');const f=$('.fahrt').getBoundingClientRect();const active=$('.menue>a[aria-current]');let hash=f.top<=innerHeight/2&&f.bottom>innerHeight/2?station?.hash:active?.hash;if(hash==='#einstieg'||scrollY<100)hash='';a.hash=hash||''}));
const pr=$('.projekte');pr.classList.add('kurz');$('.mehr').addEventListener('click',()=>{pr.classList.remove('kurz');$('.mehr').remove();$$('.projekt .foto')[8].focus()});
const d=$('.lupe');let liste=[],i=0;
const zeig=()=>{const [src,alt]=liste[i];$('img',d).src=src;$('img',d).alt=alt;$('p',d).textContent=alt+(liste.length>1?` (${i+1}/${liste.length})`:'')};
const gehe=n=>{i=(i+n+liste.length)%liste.length;zeig()};
$$('.foto').forEach(b=>b.addEventListener('click',()=>{liste=[];let start=0;$$(b.closest('.vergleich')?'.vergleich .foto':'.projekt:not([hidden]) .foto').forEach(f=>{if(f===b)start=liste.length;const im=$('img',f);liste.push([im.getAttribute('src'),im.alt]);(f.dataset.mehr||'').split(',').filter(Boolean).forEach(n=>liste.push([`assets/start/${n}.webp`,im.alt]))});i=start;zeig();d.showModal()}));
$$('[data-z]',d).forEach(b=>b.addEventListener('click',()=>gehe(+b.dataset.z)));$('[data-zu]',d).addEventListener('click',()=>d.close());
d.addEventListener('click',e=>{if(e.target===d)d.close()});d.addEventListener('keydown',e=>{if(e.key==='ArrowRight')gehe(1);if(e.key==='ArrowLeft')gehe(-1)});
const b=$('.bewerbung');
b.addEventListener('submit',e=>{e.preventDefault();const w=n=>$$(`[name=${n}]:checked`,b).map(x=>x.value).join(', ')||'-';
 const text=`Guten Tag,\n\nich interessiere mich für die Arbeit bei TOMIC BAU.\n\nErfahrung: ${w('erfahrung')}\n\nName:\nTelefon:`;
 $('output',b).textContent='info@tomic-bau.de\n\n'+text;
 location.href=`mailto:info@tomic-bau.de?subject=${encodeURIComponent('Initiativbewerbung')}&body=${encodeURIComponent(text)}`});
}
