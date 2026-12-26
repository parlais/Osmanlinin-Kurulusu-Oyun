// Standalone comparison room uses the same measurements, references,
// mesh generator and GLB exporter as the campaign.
import fs from 'node:fs/promises';
import * as es from 'esbuild';
import assert from 'node:assert/strict';
const read=file=>fs.readFile(file,'utf8');
const paintings=JSON.parse(await read('cizimler.json'));
const records=Object.fromEntries(Object.entries(paintings).filter(([k])=>k.endsWith('-yas')));
const images=await Promise.all(Object.entries(paintings).map(async([id,{base}])=>{
 const bytes=await fs.readFile('../../Gorsel-Referanslar/'+base+'.webp');
 return '<img id="'+id+'" width="'+paintings[id].width+'" height="'+paintings[id].height+'" alt="" hidden src="data:image/webp;base64,'+bytes.toString('base64')+'">'
}));
const preface=await read('setup.js');
function block(from,to){
 const begin=preface.indexOf(from),end=preface.indexOf(to,begin+1);
 assert(begin>=0&&end>begin,from);return preface.slice(begin,end)
}
const shared="import * as T from 'three';\nimport {GLTFExporter} from 'three/examples/jsm/exporters/GLTFExporter.js';\n"+
 block('const pi=Math.PI','const col=')+block('function makeGroup','class Batch')+block('function clear(','const shadowTex=')+
 '\nconst mats={},royalSheets='+JSON.stringify(records)+';\n';
const parts=['hanedan','nisan','vakit','devirler','yontu','suret','portre','libas','terzi','takim','glb','mukayese'];
const js=shared+(await Promise.all(parts.map(id=>read(id+'.js')))).join('\n');
const result=await es.build({stdin:{contents:js,resolveDir:process.cwd(),sourcefile:'hanedan.js'},bundle:true,minify:true,target:'es2020',legalComments:'none',format:'iife',write:false});
const badge=(await read('../oyun.html')).match(/<svg class="sig"[^>]*>.*?<\/svg>/)[0];
const css=await read("mukayese.css"),license=await read("node_modules/three/LICENSE");
const html=(await read('mukayese.tpl')).replace('<!--ARMAMIZ-->',()=>badge)
 .replace('<!--STYLE-->',()=>'<style>'+css+'</style>')
 .replace('<!--SCRIPT-->',()=>'<script>'+result.outputFiles[0].text.replace(/<\/script/gi,'<\\/script')+'</script>')
 .replace('<!--CREDITS-->',()=>'<!-- Three.js (MIT)\n'+license+'\n-->')
 .replace('<!--SHEETS-->',()=>images.join(''));
await fs.writeFile('Hanedanin-Yillari.html',html);
console.log('Hanedanın yılları',html.length,'chars');
