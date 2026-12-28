// Baut die Startseite in vier Sprachen als fertiges HTML ins Hauptverzeichnis. Aufruf: node quelle/startseite/build.mjs
import fs from 'node:fs';
import {bausteine,fehlend,SEITEN} from './bausteine.mjs';
import seite from './seite.mjs';
const wurzel=new URL('../../',import.meta.url);
// Bildmaße aus dem WebP-Kopf lesen (VP8, VP8L, VP8X)
const mass=f=>{const b=fs.readFileSync(f),a=b.toString('latin1',12,16);
 if(a==='VP8 ')return [b.readUInt16LE(26)&0x3fff,b.readUInt16LE(28)&0x3fff];
 if(a==='VP8L'){const v=b.readUInt32LE(21);return [(v&0x3fff)+1,((v>>14)&0x3fff)+1]}
 return [b.readUIntLE(24,3)+1,b.readUIntLE(27,3)+1]};
const ordner=new URL('assets/start/',wurzel),masse=Object.fromEntries(fs.readdirSync(ordner).filter(f=>/\.webp$/.test(f)&&!/-s\.webp$/.test(f)).map(f=>[f.slice(0,-5),mass(new URL(f,ordner))]));
for(const [lang,datei] of Object.entries(SEITEN))fs.writeFileSync(new URL(datei,wurzel),seite(bausteine(lang,masse)));
if(fehlend.size){console.error('Fehlende Übersetzungen:\n'+[...fehlend].join('\n'));process.exit(1)}
console.log('Startseite in 4 Sprachen gebaut.');
