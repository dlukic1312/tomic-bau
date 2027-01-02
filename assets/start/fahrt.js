/* Fahrt durch den Strassenschnitt: Das Bild füllt den Bildschirm, Scrollen bewegt die Kamera Ebene für Ebene nach unten und am Ende wieder hoch.
   Texte und Marken liegen fest über dem Bild und blenden je Ebene ein. Das Scrollen selbst bleibt unberührt. Die Fahrt folgt nur dem Finger. Über die jederzeit sichtbare Ansichtssteuerung lässt sie sich abschalten; ohne JavaScript steht ein Standbild. */
{
const f=document.querySelector('.fahrt'),b=f.querySelector('.buehne'),w=f.querySelector('.welt'),vl=f.querySelector('.verlauf'),nacht=f.querySelector('.nacht'),ueber=f.querySelector('.hinweis-ebene'),tf=[...f.querySelectorAll('.tafel')],tx=tf.map(e=>e.firstElementChild),mk=[...f.querySelectorAll('.marke')].map(e=>({e,i:+e.dataset.e,p:e.dataset.p.split(',').map(Number)})),lot=[...f.querySelectorAll('.lot a')],ansagen=[...f.querySelectorAll('.ansage')];
const L=Object.fromEntries([...f.querySelectorAll('[data-l]')].map(e=>[e.dataset.l,e])),XL=-2.5,ZO=5.4,BM=17.5,HM=9.4;
const kl=(x,a=0,c=1)=>Math.max(a,Math.min(c,x)),weich=x=>{x=kl(x);return x*x*(3-2*x)},misch=(a,c,k)=>a+(c-a)*k,ab=(k,a,c)=>kl((k-a)/(c-a)),stufen=(k,l)=>{let i=0;while(i<l.length-2&&k>l[i+1][0])i++;return misch(l[i][1],l[i+1][1],ab(k,l[i][0],l[i+1][0]))};
// Kamera: [Szene, sichtbare Breite in m, Punkt x, Punkt z, Platz auf dem Bildschirm x, y]
const quer=[[0,12.4,3.75,3.42,.5,.5],[1,6.6,.8,.85,.5,.55],[2,6,6.2,.3,.6,.5],[3,6.4,4.9,-.1,.64,.48],[4,7.4,9.4,-.5,.66,.46],[5,7.0,9.3,-1.35,.66,.48],[6,6.6,4.7,-2.1,.64,.5],[6.5,8.4,4.6,.5,.6,.5],[7,11.4,6.2,2.05,.5,.5]],
 hoch=[[0,6,2.45,-.05,.5,.91],[1,3.7,-.55,.75,.5,.45],[2,4.4,6.1,.3,.5,.42],[3,3.1,5.3,-.1,.5,.4],[4,3.4,9.85,-.45,.5,.38],[5,3.4,9.85,-1.3,.5,.38],[6,3.6,4.25,-2.1,.5,.4],[6.5,3.6,4.3,.4,.5,.45],[7,4.1,9.9,1.7,.62,.5]];
let rahmen=0,an=false,leiste=60,jetzt=-1;
// Bilder der tieferen Ebenen erst laden, wenn der erste Bildschirm steht
const nach=q=>f.querySelectorAll(q+'[data-srcset]').forEach(e=>{e.sizes=e.sizes;e.srcset=e.dataset.srcset;e.src=e.dataset.src;e.removeAttribute('data-srcset')});
const erste=()=>{nach('[data-l=grund]');document.documentElement.classList.add('geladen')},alle=()=>{erste();nach('')};
if(document.readyState==='complete')erste();else addEventListener('load',()=>setTimeout(erste,60));for(const e of ['scroll','touchstart','wheel','keydown'])addEventListener(e,alle,{once:true,passive:true});setTimeout(alle,6000);
const zeig=(e,o)=>{e.style.opacity=o.toFixed(3);e.style.visibility=o>.01?'visible':'hidden'};
const schieb=(e,x,z,M,o=1)=>{zeig(e,o);e.style.transform=`translate3d(${(x*M).toFixed(1)}px,${(-z*M).toFixed(1)}px,0)`};
// Ausschnitt in Metern: x von a bis c, z von z0 bis z1; Bildkasten [x0,x1,zu,zo]
const klipp=(e,[x0,x1,u,o],a,c,z0,z1)=>{const q=(v,g)=>kl(v/g*100,0,100).toFixed(2)+'%';e.style.visibility=c-a>.001&&z1-z0>.001?'visible':'hidden';e.style.clipPath=`inset(${q(o-z1,o-u)} ${q(x1-c,x1-x0)} ${q(z0-u,o-u)} ${q(a-x0,x1-x0)})`};
const male=()=>{rahmen=0;if(!an)return;const H=b.clientHeight,B=b.clientWidth,hk=B/H<1,M=hk?150:190,s0=b.getBoundingClientRect().top-f.getBoundingClientRect().top,ys=tf.map(e=>e.offsetTop);
 let i=0;while(i<tf.length-2&&s0>=ys[i+1])i++;const K=i+ab((s0-ys[i])/(ys[i+1]-ys[i]),.14,.86);
 // K zählt die Szenen für Kamera und Texte, k ist der Bauablauf (0 vorher, 1 Asphalt, 2 Glasfaser, 3 Wasser, 4 Schacht, 5 wieder zu)
 const k=K<3?K/3:K-2,dach=K<3?11.5:ZO;hoch[0][1]=Math.min(6,12.1*B/H);hoch[0][5]=(H-leiste-6)/H;
 const T=hk?hoch:quer;let j=0;while(j<T.length-2&&K>T[j+1][0])j++;const q=weich(ab(K,T[j][0],T[j+1][0])),c=T[j].map((v,n)=>misch(v,T[j+1][n],q)).slice(1);
 const br=Math.min(c[0],(dach+(hk?9.4:4))*B/H*.999),s=B/br/M,xl=kl(c[1]-br*c[3],XL,XL+BM-br);let zo=c[2]+br*H/B*c[4];zo=Math.min(dach,hk?zo:Math.max(zo,ZO-HM+br*H/B));
 w.style.width=BM*M+'px';w.style.height=HM*M+'px';w.style.transform=`translate3d(${(-(xl-XL)*M*s).toFixed(1)}px,${(-(ZO-zo)*M*s).toFixed(1)}px,0) scale(${s.toFixed(4)})`;
 zeig(L.bau,1-weich(ab(k,1.12,1.4)));
 // Rechts wird der Boden mit der Tiefe sichtbar: erst Glasfaser, dann Wasser, dann Abwasser
 const zt=stufen(k,[[1.08,1.6],[1.75,-1.02],[2.15,-1.02],[2.75,-2],[3.15,-2],[3.7,-4]]);klipp(L.zu1,[2.15,10,-4,1.6],5.72,10,zt,k>1.08?1.6:zt);
 klipp(L.decke1,[2.18,7.85,-.2,.55],5.72,k>1.08?7.85:5.72,Math.max(-.2,zt),.55);
 zeig(L.licht,weich(ab(k,1.25,1.8)));
 // Links gräbt der Bagger mit nach unten
 const zd=stufen(k,[[1.14,.1],[2,-1],[3,-2],[3.62,-3.12]]);klipp(L.offen,[2.15,10,-4,.95],2.15,5.72,k>3.61?-4:zd,k>1.14?misch(.95,-.2,ab(k,4.38,4.46)):zd); // Der Verbau steht über und wird beim Verfüllen gezogen
 schieb(L.erdkante,0,zd,M,k>1.14?1-ab(k,3.58,3.64):0);
 const w1=k*15,rein=1-ab(k,1.02,1.2),raus=ab(k,3.6,3.85);schieb(L.loeffel,.55*Math.sin(w1)-.25+raus*.6,zd+1.42+.34*Math.max(0,Math.sin(w1+1.7))+rein*4.6+raus*raus*7,M,k>1.02&&raus<1?1:0);
 schieb(L.schacht,0,(1-weich(ab(k,3.55,3.96)))*5.2,M,k>3.55?1:0);
 // Wieder hoch: verfüllen, asphaltieren, walzen, Abend
 // Verfüllen in Lagen: Die Oberkante hält an den Schichtgrenzen des fertigen Bodens an
 const zf=stufen(k,[[4.16,-3.12],[4.2,-1.68],[4.22,-1.68],[4.25,-1.18],[4.29,-1.18],[4.33,-.8],[4.37,-.8],[4.43,-.16],[4.46,-.16],[4.5,1.6]]);klipp(L.zu,[2.15,10,-4,1.6],2.15,5.72,-4,k>4.16?zf:-4);
 if(k>4)L.schacht.style.transform=`translate3d(${(-.08*weich(ab(k,4,4.1))*M).toFixed(1)}px,0,0) scale(${misch(1,.74,weich(ab(k,4,4.1))).toFixed(3)},${misch(1,.79,weich(ab(k,4,4.1))).toFixed(3)})`;
 const wx=misch(1.5,6.4,ab(k,4.42,4.74));klipp(L.decke,[2.18,7.85,-.2,.55],2.18,kl(wx,2.18,5.72),-.2,.55);schieb(L.walze,Math.min(wx,5.85)-4.35,0,M,ab(k,4.38,4.42)*(1-ab(k,4.72,4.78)));
 const na=weich(ab(k,4.74,4.98));zeig(L.abend,na);nacht.style.opacity=(na*.5).toFixed(3);
 vl.style.opacity=hk?Math.max(1-K*2,(K-6.5)*2,0).toFixed(3):K<2?kl(K-1).toFixed(3):K>6?misch(1,.7,K-6):1;
 ansagen.forEach((e,m)=>{const [v,b_]=[[4.16,4.46],[4.46,4.78]][m];zeig(e,Math.min(ab(k,v,v+.04),1-ab(k,b_-.03,b_)))});
 // Texte, Marken und Tiefenleiste
 const n=Math.round(K),grenze=hk&&n>0&&n<7?tx[n].offsetTop+76:H-10,nah=m=>weich(1-Math.abs(K-m)/.17);
 tx.forEach((e,m)=>{const o=nah(m);zeig(e,o);e.style.translate=`0 ${((m-K)*90).toFixed(1)}px`});
 const rand=hk?46:B-lot[0].parentElement.offsetLeft+10; // Platz für die Tiefenleiste, je nach Sprache verschieden breit
 for(const m of mk){const o=nah(m.i),X=(m.p[0]-xl)/br*B,Y=(zo-m.p[1])/br*B,[dx,dy]=hk?m.p.slice(4):m.p.slice(2),ok=o>.01&&X>4&&X<B-4&&(dx||dy);zeig(m.e,ok?o:0);if(!ok)continue;
  const bw=m.e.offsetWidth,bh=m.e.offsetHeight,offen=m.e.getAttribute('aria-expanded')==='true',oben=hk?30:10,l=kl(X+dx,12,B-bw-rand);
  // Aufgeklappt ist ein Schild höher: Fehlt auf seiner Seite der Platz, wechselt es auf die andere Seite des Punkts
  let rauf=dy<0,o0=kl(Y+dy-(rauf?bh:0),oben,grenze-bh);const eng=()=>rauf?o0+bh>Y-8:o0<Y+12;
  if(offen&&eng()){rauf=!rauf;o0=kl(rauf?Y-28-bh:Y+28,oben,grenze-bh)}
  const ax=kl(X,l+8,l+bw-8),ay=rauf?o0+bh:o0,len=Math.hypot(X-ax,Y-ay);if(!offen&&(Y>grenze-6||eng())){zeig(m.e,0);continue}
  if(!hk&&B<1300&&m.i!==1&&l<B*.4){zeig(m.e,0);continue}
  m.e.style.transform=`translate(${l.toFixed(1)}px,${o0.toFixed(1)}px)`;m.e.style.setProperty('--ax',(ax-l).toFixed(1)+'px');m.e.style.setProperty('--ay',(ay-o0).toFixed(1)+'px');m.e.style.setProperty('--len',len.toFixed(1)+'px');m.e.style.setProperty('--dreh',Math.atan2(Y-ay,X-ax).toFixed(4)+'rad')}
 if(n!==jetzt){jetzt=n;ueber.classList.toggle('start',n===0);lot.forEach((e,m)=>m===n?e.setAttribute('aria-current','true'):e.removeAttribute('aria-current'));klappZu()}};
const klappZu=()=>{f.querySelectorAll('.marke[aria-expanded=true],.auf[aria-expanded=true]').forEach(e=>e.setAttribute('aria-expanded','false'));ueber.classList.remove('text-auf')};
const plane=()=>{rahmen||=requestAnimationFrame(male)};
f.addEventListener('click',e=>{const m=e.target.closest('.marke,.auf');if(m){const auf=m.getAttribute('aria-expanded')!=='true';klappZu();m.setAttribute('aria-expanded',auf);ueber.classList.toggle('text-auf',auf&&m.matches('.auf'));plane();return}
 const a=e.target.closest('.lot a,[data-ebenensprung]');if(a&&an&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey&&!e.altKey&&e.button===0){e.preventDefault();const z=f.querySelector(a.hash);history.pushState(null,'',a.hash);scrollTo({top:f.getBoundingClientRect().top+scrollY-parseFloat(getComputedStyle(b).top||0)+z.offsetTop,behavior:'smooth'})}});
const messe=()=>{leiste=document.querySelector('.leiste')?.offsetHeight||0;plane()};
// Die Fahrt startet immer vollständig; nur die Besucherentscheidung wechselt zum Standbild.
const ruhe=f.querySelector('.animation-ruhe'),statik=tx.map(e=>e.querySelector('.statik-ruhe'));
const schalte=ein=>{an=ein;jetzt=-1;klappZu();document.documentElement.classList.toggle('faehrt',an);tx.forEach((e,i)=>{(an?ueber:tf[i]).append(e);if(!an)e.removeAttribute('style')});if(an){messe();male()}else{f.querySelectorAll('.buehne [style]').forEach(e=>{for(const p of ['transform','clip-path','opacity','visibility'])e.style.removeProperty(p)});w.style.width=w.style.height='';alle()}};
const wechsel=(ein,i)=>{i=Math.max(0,Math.min(tf.length-1,i));schalte(ein);if(ein){scrollTo({top:f.getBoundingClientRect().top+scrollY-parseFloat(getComputedStyle(b).top||0)+tf[i].offsetTop,behavior:'instant'});plane();ruhe.focus({preventScroll:true})}else{tf[i].scrollIntoView({behavior:'instant'});statik[i].focus({preventScroll:true})}};
ruhe.addEventListener('click',()=>wechsel(false,jetzt));statik.forEach((e,i)=>e.addEventListener('click',()=>wechsel(true,i)));document.documentElement.classList.add('bewegungswahl');schalte(true);
addEventListener('scroll',plane,{passive:true});new ResizeObserver(messe).observe(b);
}
