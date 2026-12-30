// Bağımsız çalışma için istenen karakterlerin sahne kopyalarını HTML'ye koy.
import {readFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import path from 'node:path';

const here=path.dirname(fileURLToPath(import.meta.url));
export async function gom(ids=null){
 const rows=JSON.parse(await readFile(path.join(here,'dizin.json'),'utf8'));
 const tags=[];
 for(const id of new Set(ids??Object.keys(rows))){
  if(!Object.hasOwn(rows,id))continue;
  if(!/^[a-z0-9-]+$/.test(id))throw new Error('Geçersiz oyuncu kimliği');
  const src=await readFile(path.join(here,'Paket',id+'.js'),'utf8');
  const prefix='window.bcHareket("'+id+'","',suffix='");';
  if(!src.startsWith(prefix)||!src.trimEnd().endsWith(suffix))throw new Error('Eksik hareket paketi '+id);
  const data=src.trimEnd().slice(prefix.length,-suffix.length);
  if(!/^[A-Za-z0-9+/]+=*$/.test(data))throw new Error('Geçersiz hareket verisi '+id);
  tags.push('<script type="application/octet-stream" data-motion="'+id+'">'+data+'</script>')
 }
 return tags.join('\n')
}
