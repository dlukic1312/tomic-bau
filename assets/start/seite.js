/* Gemeinsames Verhalten: Menü, Filter, Galerie, Kurzbewerbung. Ohne JavaScript bleibt aller Inhalt lesbar. */
{
const $=(q,w=document)=>w.querySelector(q),$$=(q,w=document)=>[...w.querySelectorAll(q)];
const kopf=$('.kopf'),mk=$('.menueknopf');
const menue=o=>{kopf.classList.toggle('offen',o);mk.setAttribute('aria-expanded',o)};
mk.addEventListener('click',()=>menue(!kopf.classList.contains('offen')));
const sw=$('.sprachwahl');addEventListener('click',e=>{if(!sw.contains(e.target))sw.open=false});addEventListener('keydown',e=>{if(e.key==='Escape'&&sw.open){sw.open=false;$('summary',sw).focus()}});
addEventListener('keydown',e=>{if(e.key==='Escape'&&kopf.classList.contains('offen')){menue(false);mk.focus()}});
$$('.menue>a').forEach(a=>a.addEventListener('click',()=>menue(false)));
const ziele=$$('.menue>a').map(a=>[a,$(a.getAttribute('href'))]).filter(z=>z[1]);
const sicht=new IntersectionObserver(es=>es.forEach(e=>{const z=ziele.find(z=>z[1]===e.target);if(e.isIntersecting)z[0].setAttribute('aria-current','location');else z[0].removeAttribute('aria-current')}),{rootMargin:'-45% 0px -54% 0px'});
ziele.forEach(z=>sicht.observe(z[1]));
$$('[data-filter]').forEach(b=>b.addEventListener('click',()=>{$$('[data-filter]').forEach(x=>x.setAttribute('aria-pressed',x===b));$('.projekte').classList.toggle('gefiltert',b.dataset.filter!=='Alle');$$('.projekt,.vergleich').forEach(p=>p.hidden=b.dataset.filter!=='Alle'&&p.dataset.kat!==b.dataset.filter)}));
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
