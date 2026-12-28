/* Der Hinweis erscheint, wenn man in einer Szene stehen bleibt. Nach kurzem Wischen verschwindet er bis zur nächsten Szene. */
{const w=document.querySelector('.wisch'),t=[...document.querySelectorAll('.tafel')];let weg=-1,y0=0,uhr=0;
const szene=()=>{let n=0,b=1e9;t.forEach((e,i)=>{const r=e.getBoundingClientRect(),d=Math.abs(r.top+r.height/2-innerHeight/2);if(d<b){b=d;n=i}});return n};
const warte=ms=>{clearTimeout(uhr);uhr=setTimeout(()=>{const s=szene(),r=t.at(-1).getBoundingClientRect();if(s!==weg&&s<t.length-1&&r.bottom>0){y0=scrollY;w.classList.toggle('erste',s===0);w.classList.add('da')}},ms)};
addEventListener('scroll',()=>{if(w.classList.contains('da')&&Math.abs(scrollY-y0)>36){w.classList.remove('da');weg=szene()}warte(1500)},{passive:true});warte(2600);
w.addEventListener('click',()=>t[Math.min(t.length-1,szene()+1)].scrollIntoView({behavior:'smooth'}))}
