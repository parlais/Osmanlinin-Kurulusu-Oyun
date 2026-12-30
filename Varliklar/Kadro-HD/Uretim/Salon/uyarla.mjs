// Varliklar dizininden Atölye'nin kullandığı dönüşümü salt okunur çalıştır.
import {readFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {resolve} from 'node:path';
const base=pathToFileURL(resolve(process.argv[2])+'/');
const json=name=>JSON.parse(readFileSync(new URL(name,base),'utf8'));
const {monuments}=await import(new URL('Mekan/tarih.mjs',base));
const {adapt}=await import(new URL('Plan/anitsahneleri.mjs',base));
const records=[...json('Plan/plan.json').assets,...monuments];
const dimensions=Object.fromEntries(records.filter(r=>r.dimensions).map(r=>[r.id,r.dimensions]));
const varlik=Object.fromEntries(records.filter(r=>r.dimensions).map(r=>[r.id,[r.name,...r.dimensions]]));
const scenes=json('Plan/yerlesim.json').scenes;
const sahne=Object.fromEntries(Object.entries(scenes).map(([id,scene])=>[id,adapt(id,scene,dimensions).placements]));
process.stdout.write(JSON.stringify({varlik,sahne}));
