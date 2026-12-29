// Lädt ein Bild erneut, wenn es beim ersten Versuch nicht ankam (schwaches Netz). Höchstens dreimal, dazu einmal neu, sobald wieder Netz da ist.
(()=>{'use strict';
const PAUSEN=[2000,6000,15000],offen=new Map();
const stamm=i=>(i.currentSrc||i.src||'').replace(/[?&]neu=\d+$/,'');
const kaputt=i=>i.isConnected&&i.complete&&i.naturalWidth===0;
const laden=(i,url)=>{
  // Inzwischen geladen oder durch ein anderes Bild ersetzt (Galerie): nichts tun
  if(!kaputt(i)||stamm(i)!==url){offen.delete(i);return}
  const s=offen.get(i);s.n++;i.removeAttribute('srcset');i.src=url+(url.includes('?')?'&':'?')+'neu='+s.n};
const fehler=i=>{
  const url=stamm(i);if(!/^https?:/.test(url))return;
  let s=offen.get(i);if(!s||s.url!==url){s={url,n:0};offen.set(i,s)}
  clearTimeout(s.t);if(s.n<PAUSEN.length)s.t=setTimeout(laden,PAUSEN[s.n],i,url)};
document.addEventListener('error',e=>{if(e.target instanceof HTMLImageElement)fehler(e.target)},true);
document.addEventListener('load',e=>{offen.delete(e.target)},true);
addEventListener('online',()=>offen.forEach((s,i)=>{clearTimeout(s.t);s.n=0;laden(i,s.url)}));
// Fehler, die vor diesem Skript passiert sind
for(const i of document.images)if(i.currentSrc&&kaputt(i))fehler(i);
})();
