// Bausteine der Startseite: Kopf, Galerie, Fragen, Kontaktwege, Fuß und Seitenrahmen.
import fs from 'node:fs';
import neu from './texte-neu.mjs';
import * as I from './inhalt.mjs';
const bestand=JSON.parse(fs.readFileSync(new URL('./texte-bestand.json',import.meta.url)));
export const fehlend=new Set();
export const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;');
export const SEITEN={de:'index.html',en:'en.html',fr:'fr.html',hr:'hr.html'};
const WEB='https://tomic-bau.de/',adresse=l=>WEB+(l==='de'?'':SEITEN[l]);
// Schlüssel der Leistungen im bestehenden Kontaktformular (kontakt.html, data-leistung)
const SCHLUESSEL={'Asphaltierung Einfahrt / Hoffläche':'asphaltierung','Asphaltreparatur / Ausbesserung':'asphaltreparatur','Kabelbau / Kabelgraben':'kabelbau','Glasfaser-Hausanschluss aus einer Hand':'glasfaser','Pflaster-, Wege- und Stützwandbau':'pflasterbau','Erd-, Tief- und Schachtbau':'tiefbau','Zaun- und Gabionenbau':'zaunbau','Sonstige Arbeiten':'sonstige'};
export function bausteine(lang,masse){
 const ix={en:0,fr:1,hr:2}[lang];
 const roh=s=>{if(lang==='de')return s;const e=neu[s]||bestand[s];if(!e){fehlend.add(s);return s}return e[ix]};
 const t=s=>esc(roh(s));
 // Unterseiten übersetzen sich über ?lang=
 const seite=(p,q={})=>{const [a,h]=p.split('#'),u=new URLSearchParams(q);if(lang!=='de')u.set('lang',lang);return a+(u.size?'?'+u:'')+(h?'#'+h:'')};
 const bild=(n,alt,{sizes='100vw',eager=false,cls=''}={})=>`<img src="assets/start/${n}.webp" srcset="assets/start/${n}-s.webp 640w, assets/start/${n}.webp ${masse[n][0]}w" sizes="${sizes}" width="${masse[n][0]}" height="${masse[n][1]}" alt="${alt?t(alt):''}"${cls?` class="${cls}"`:''}${eager?' fetchpriority="high"':' loading="lazy" decoding="async"'}>`;
 const anfrage=(option,text='Projekt anfragen',cls='knopf')=>{if(option&&!SCHLUESSEL[option])throw Error('Unbekannte Leistung: '+option);return `<a class="${cls}" href="${seite('kontakt.html#anfrage',option?{leistung:SCHLUESSEL[option]}:{})}">${t(text)}</a>`};
 const kopf=()=>`<a class="sprung" href="#inhalt">${t('Zum Inhalt springen')}</a>
<header class="kopf"><a class="logo" href="#start"><img src="assets/approved-header.png" width="600" height="184" alt="${t('TOMIC BAU – zur Startseite')}"></a>
<nav class="menue" id="menue" aria-label="${t('Hauptnavigation')}"><a href="#leistungsuebersicht" data-direkt>${t('Leistungen')}</a><a href="#referenzen">${t('Referenzen')}</a><a href="#betrieb">${t('Betrieb')}</a><a href="#karriere">${t('Karriere')}</a><a href="#kontakt">${t('Kontakt')}</a>
<div class="sprachen" role="group" aria-label="${t('Sprache')}">${Object.entries(I.LANGS).map(([k,n])=>`<a href="${SEITEN[k]}" hreflang="${k}" lang="${k}" data-lang="${k}" title="${n}"${k===lang?' aria-current="true"':''}>${k.toUpperCase()}<span> ${n}</span></a>`).join('')}</div><div class="menue-recht"><a href="${seite('impressum.html')}">${t('Impressum')}</a><a href="${seite('datenschutz.html')}">${t('Datenschutz')}</a></div></nav>
<a class="kopf-tel" href="${I.TELLINK}">${I.TEL}</a>
<details class="sprachwahl"><summary aria-label="${t('Sprache')}: ${I.LANGS[lang]}">${lang.toUpperCase()}</summary><div>${Object.entries(I.LANGS).map(([k,n])=>`<a href="${SEITEN[k]}" hreflang="${k}" lang="${k}"${k===lang?' aria-current="true"':''}>${n}</a>`).join('')}</div></details>
<button class="menueknopf" type="button" aria-expanded="false" aria-controls="menue" aria-label="${t('Menü')}"><span aria-hidden="true">☰</span></button></header>`;
 const filter=()=>`<div class="filter" role="group" aria-label="${t('Referenzen filtern')}">${I.KATEGORIEN.map((k,i)=>`<button type="button" data-filter="${k}" aria-pressed="${!i}">${t(k)}</button>`).join('')}</div>`;
 // Trennstellen für lange Wörter in schmalen Spalten
 const weich=s=>s.replace('Asphaltinstandsetzung','Asphalt&shy;instandsetzung').replace('Leitungsinfrastruktur','Leitungs&shy;infrastruktur');
 const vergleich=()=>{const [ti,tx,...bilder]=I.VERGLEICH;return `<div class="vergleich" data-kat="Pflaster"><div>${bilder.map(([n,b],i)=>`<figure><button type="button" class="foto" aria-label="${t('Bild vergrößern')}: ${t(b)}">${bild(n,b,{sizes:'(max-width:800px) 50vw, 33vw'})}<span class="vergleich-label" aria-hidden="true">${t(i===0?'Vorher':'Nachher')}</span></button></figure>`).join('')}</div><h3>${t(ti)}</h3><p>${t(tx)}</p></div>`};
 const projekte=(sizes)=>`<div class="projekte">${I.PROJEKTE.map(([n,k,ti,tx,mehr],i)=>`<figure class="projekt" data-kat="${k}"><button type="button" class="foto" aria-label="${t('Bild vergrößern')}: ${t(ti)}"${mehr?` data-mehr="${mehr.join(',')}"`:''}>${bild(n,ti,{sizes})}</button><figcaption><strong>${weich(t(ti))}</strong><span>${t(tx)}</span></figcaption></figure>${i===7?vergleich():''}`).join('')}</div><button type="button" class="knopf mehr">${t('Alle 15 Projekte')}</button>`;
 const lupe=()=>`<dialog class="lupe" aria-label="${t('Referenzen')}"><img src="data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==" alt=""><p></p><div><button type="button" data-z="-1">${t('Vorheriges Bild')}</button><button type="button" data-z="1">${t('Nächstes Bild')}</button><button type="button" data-zu>${t('Schließen')}</button></div></dialog>`;
 const faq=()=>`<div class="faq">${I.FAQ.map(([f,a])=>`<details><summary>${t(f)}</summary><p>${t(a)}</p></details>`).join('')}</div>`;
 const wege=()=>`<div class="wege"><a href="${I.TELLINK}">${I.TEL}</a><a href="mailto:${I.MAIL}">${I.MAIL}</a><a href="${I.WA}">WhatsApp</a></div>`;
 const chips=(typ,name,liste)=>liste.map((v,i)=>`<label><input type="${typ}" name="${name}" id="${name}${i}" value="${esc(v)}"><span>${t(v)}</span></label>`).join('');
 const aufgaben=()=>`<h3>${t('Daran würden Sie bei uns arbeiten')}</h3><ul class="aufgaben">${I.AUFGABEN.map(([ti,n,tx])=>`<li><img src="assets/start/${n}-s.webp" width="640" height="640" alt="" loading="lazy" decoding="async"><div><strong>${t(ti)}</strong><p>${t(tx)}</p></div></li>`).join('')}</ul><p>${t('Dafür haben wir unter anderem eigene Minibagger, Lkw mit Kippaufbau und eine Asphalt-Thermobox.')}</p>`;
 const bewerbung=()=>`<form class="bewerbung"><fieldset><legend>${t('Was bringen Sie mit?')}</legend>${chips('checkbox','erfahrung',['Erfahrung im Tiefbau','Andere Bau- oder Handwerkserfahrung','Quereinstieg','Baggererfahrung','Lkw-Führerschein'])}</fieldset>
<button class="knopf" type="submit">${t('Bewerbung als E-Mail vorbereiten')}</button><p class="klein">${t('Öffnet Ihr E-Mail-Programm. Über die Website wird nichts gesendet.')} <a href="${seite('datenschutz.html')}">${t('Datenschutz')}</a></p><output></output>
<p>${t('Lieber kurz sprechen?')} <a href="${I.TELLINK}">${I.TEL}</a></p></form>`;
 const fuss=()=>`<footer class="fuss"><nav aria-label="${t('Weitere Seiten')}"><a href="${seite('asphaltbau.html')}">${t('Asphaltbau')}</a><a href="${seite('kabelbau.html')}">${t('Kabelbau und Glasfaser')}</a><a href="${seite('leistungen-und-betrieb.html')}">${t('Über uns & mehr')}</a><a href="${seite('referenzen.html#referenzen')}">${t('Referenzen')}</a><a href="${seite('karriere.html')}">${t('Karriere')}</a><a href="${seite('kontakt.html')}">${t('Kontakt')}</a></nav><span>TOMIC BAU, ${t('Inhaberin: Marijana Tomic')}</span><span>Reutebachgasse 26B, 79108 Freiburg im Breisgau</span><a href="${seite('impressum.html')}">${t('Impressum')}</a><a href="${seite('datenschutz.html')}">${t('Datenschutz')}</a></footer>
<nav class="leiste" aria-label="${t('Schnellkontakt')}"><a href="${I.TELLINK}">${t('Anrufen')}</a><a href="${I.WA}">WhatsApp</a><a href="${seite('kontakt.html#anfrage')}">${t('Anfrage')}</a></nav>${lupe()}`;
 const titel=t('TOMIC BAU | Tiefbau, Asphalt- und Kabelbau in Kirchzarten und Freiburg'),besch=t('TOMIC BAU: Asphaltbau, Kabelbau und Glasfaser-Hausanschlüsse in Freiburg und Kirchzarten. Erfahrenes Team, eigene Maschinen und direkte Projektabwicklung.');
 const betrieb={"@context":"https://schema.org","@type":"GeneralContractor","name":"TOMIC BAU","url":WEB,"image":WEB+'assets/start/kabeltrasse.webp',"description":lang==='de'?"Asphalt- und Kabelbau, Glasfaser-Hausanschlüsse, Pflaster-, Wege- und Stützwandbau sowie Erd- und Schachtarbeiten im Dreisamtal und in Freiburg.":roh('TOMIC BAU: Asphaltbau, Kabelbau und Glasfaser-Hausanschlüsse in Freiburg und Kirchzarten. Erfahrenes Team, eigene Maschinen und direkte Projektabwicklung.'),"telephone":I.TEL,"email":I.MAIL,"address":{"@type":"PostalAddress","streetAddress":"Reutebachgasse 26B","postalCode":"79108","addressLocality":"Freiburg im Breisgau","addressCountry":"DE"},"areaServed":[["Place","Freiburg im Breisgau"],["Place","Kirchzarten"],["Place","Dreisamtal"],["AdministrativeArea","Landkreis Breisgau-Hochschwarzwald"],["AdministrativeArea","Landkreis Emmendingen"]].map(([a,b])=>({"@type":a,"name":b}))};
 const dokument=inhalt=>`<!doctype html>
<!-- Erzeugt aus quelle/startseite (node quelle/startseite/build.mjs). Bitte dort ändern. -->
<html lang="${lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="robots" content="index,follow">
<title>${titel}</title><meta name="description" content="${besch}"><link rel="canonical" href="${adresse(lang)}">
${Object.keys(SEITEN).map(l=>`<link rel="alternate" hreflang="${l}" href="${adresse(l)}">`).join('')}<link rel="alternate" hreflang="x-default" href="${WEB}">
<meta property="og:type" content="website"><meta property="og:locale" content="${{de:'de_DE',en:'en_GB',fr:'fr_FR',hr:'hr_HR'}[lang]}"><meta property="og:title" content="${titel}"><meta property="og:description" content="${besch}"><meta property="og:url" content="${adresse(lang)}"><meta property="og:image" content="${WEB}assets/start/kabeltrasse.webp">
<script type="application/ld+json">${JSON.stringify(betrieb).replace(/</g,'\\u003c')}</script>
<script>${lang==='de'?"{const l=new URLSearchParams(location.search).get('lang');if(['en','fr','hr'].includes(l))location.replace(l+'.html'+location.hash)}":''}document.documentElement.classList.add('faehrt')</script>
<link rel="preload" href="assets/start/mona-sans-latin-wdth-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="assets/start/basis.css"><link rel="stylesheet" href="assets/start/stil.css"></head>
<body id="start" class="desktop-home">${kopf()}<main id="inhalt">${inhalt}</main>${fuss()}<script src="assets/start/bilder.js" defer></script><script src="assets/start/seite.js" defer></script><script src="assets/start/fahrt.js" defer></script><script src="assets/start/wisch.js" defer></script></body></html>
`;
 return {t,roh,bild,anfrage,seite,filter,vergleich,projekte,faq,wege,aufgaben,bewerbung,dokument,I,lang};
}
