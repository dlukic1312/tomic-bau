import fs from 'fs';import vm from 'vm';const w={};const c={window:w,console};vm.createContext(c);
for(const f of ['main','home','services','legal','careers'])vm.runInContext(fs.readFileSync(`../tomic-bau/assets/i18n-${f}.js`,'utf8'),c);
fs.writeFileSync('shared/texte-bestand.json',JSON.stringify(w.TOMIC_TRANSLATIONS,null,0));console.log(Object.keys(w.TOMIC_TRANSLATIONS).length);console.log(Object.keys(w.TOMIC_TRANSLATIONS).filter(k=>k.length<70).join(' | '))
