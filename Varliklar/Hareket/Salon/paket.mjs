// --arsiv yalnızca indirme yolunu değiştirir. --yerel, Varliklar içindeki
// mevcut Hareket/Paket dosyalarını gerektiğinde açar.
import {readFile, writeFile, mkdir, rename, unlink} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {dirname, resolve} from 'node:path';
import {parseArgs} from 'node:util';
import {build} from '../../../Kaynak/oyun3d/node_modules/esbuild/lib/main.js';
import {gom} from '../gomme.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const path = file => resolve(here, file);
const read = file => readFile(path(file), 'utf8');
const {values, positionals} = parseArgs({
 options: {cikti: {type:'string'}, arsiv: {type:'boolean', default:false}, yerel:{type:'boolean', default:false}},
 allowPositionals: true
});
const target = values.cikti || positionals[0];
if (values.yerel && values.arsiv) throw Error('--yerel ve --arsiv birlikte kullanılamaz.');
if (!target?.toLowerCase().endsWith('.html') || positionals.length > (values.cikti ? 0 : 1))
 throw Error('Kullanım  node Varliklar/Hareket/Salon/paket.mjs --cikti DOSYA.html [--arsiv | --yerel]');

async function portraits(roster) {
 const html = await read('../../Tripo/Secim.html');
 const marker = '<script id="catalog" type="application/json">';
 const start = html.indexOf(marker), end = html.indexOf('</script>', start);
 if (start === -1 || end < start) throw Error('Tripo seçim kataloğu eksik.');
 const {models} = JSON.parse(html.slice(start + marker.length, end));
 const byId = new Map(models.filter(row => row.person).map(row => [row.id,row]));
 const roles = new Map((await read('../../../Kaynak/plan/kadro.txt')).trim().split(/\r?\n/).map(line => {
  const [name,,role] = line.split('|');
  return [name.trim(), role?.trim()];
 }));
 return Object.fromEntries(Object.entries(roster).map(([id, actor]) => {
  const photo = byId.get(id);
  if (!photo?.images[0]) throw Error('Karakter görseli bulunamadı. ' + id);
  if (id !== actor.id || !actor.clips?.length) throw Error('Eksik hareket kaydı. ' + id);
  const role = roles.get(actor.name) || roles.get(photo.name) || 'Birim';
  return [id, {role, image:photo.images[0]}];
 }));
}

const rosterText = await read('../dizin.json'), roster = JSON.parse(rosterText);
const ids = Object.keys(roster);
if (!ids.length) throw Error('Henüz hareketli karakter yok.');
const [tpl, css, faces, models, app] = await Promise.all([
 read('salon.tpl'), read('salon.css'), portraits(roster), values.yerel ? '' : gom(ids),
 build({
  entryPoints:[path('salon.mjs')], nodePaths:[path('../../../Kaynak/oyun3d/node_modules')],
  platform:'browser', format:'iife', target:'es2020', charset:'utf8',
  define:{__ARCHIVE__:JSON.stringify(values.arsiv),__LOCAL__:JSON.stringify(values.yerel)},
  bundle:true, minify:true, write:false, legalComments:'inline'
 })
]);
// Bir üretim sürerken kadro değiştiyse eksik GLB gömmeyelim.
if (rosterText !== await read('../dizin.json')) throw Error('Kadro değişti. Derlemeyi tekrar çalıştır.');
const blocks = {
 MODE:values.yerel ? 'yerel' : values.arsiv ? 'arsiv' : 'tek',
 SOURCES:values.yerel ? " 'self' file:" : '',
 CSS:css, FACES:JSON.stringify(faces).replaceAll('<','\\u003c'),
 MODELS:models, JS:app.outputFiles[0].text.replace(/<\/script/gi,'<\\/script')
};
const notice = await read('../../../Kaynak/oyun3d/three-LICENSE.txt');
if(notice.includes('--')) throw Error('Three.js izin metni HTML yorumuna sığmıyor.');
const page = tpl.replace(/<!--([A-Z]+)-->/g, (_tag, key) => blocks[key])
 + '\n<!-- Three.js\n'+notice.trim()+'\n-->\n';
const output = resolve(target), draft = output + '.' + process.pid + '.part';
await mkdir(dirname(output),{recursive:true});
try {
 await writeFile(draft, page, 'utf8');
 await rename(draft, output);
} catch (error) {
 await unlink(draft).catch(()=>{});
 throw error;
}
console.log(output + ' · ' + ids.length + ' karakter · ' + (Buffer.byteLength(page)/1048576).toFixed(2) + ' MiB');
