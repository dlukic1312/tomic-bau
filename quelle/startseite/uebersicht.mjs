// Direkter Einstieg: die gleichen bestätigten Leistungen wie die Fahrt, ohne lange Scrollstrecke.
export default ({t,bild,anfrage,seite,I})=>{
 const [as,ka,pf,ti,ga]=I.LEISTUNGEN;
 const glas={...ka,titel:'Glasfaser-Hausanschluss',option:I.GLASFASER.option,kurz:'Ein Ansprechpartner. Ein kompletter Anschluss.'};
 const karten=[as,ka,glas,pf,ti,ga];
 const beschrieb=l=>l.kurz||l.text;
 return `<section class="leistungsuebersicht" id="leistungsuebersicht" aria-labelledby="uebersicht-titel"><div class="breite"><div class="uebersicht-kopf"><h2 id="uebersicht-titel">${t('Leistungen im Überblick')}</h2><a class="zur-fahrt-link" href="#einstieg" data-direkt>${t('Tiefbau entdecken')} <span aria-hidden="true">↑</span></a></div><div class="leistungskarten">${karten.map(l=>`<article class="leistungskarte">${bild(l.bild,l.titel,{sizes:'(max-width:680px) 100vw, (max-width:1000px) 45vw, 30vw'})}<div><h3>${t(l.titel)}</h3><p>${t(beschrieb(l))}</p><div class="leistung-aktionen">${anfrage(l.option,'Anfragen')}<a href="#referenzen" data-ref-filter="${l.kat}" data-direkt>${t('Referenzen ansehen')}</a></div></div></article>`).join('')}</div></div></section>`;
};
