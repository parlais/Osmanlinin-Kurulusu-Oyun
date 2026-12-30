import assert from 'node:assert/strict';
import * as library from './modeller.mjs';
import {sizes} from './olcek.mjs';
import {verify} from '../kesit-test.mjs';

await verify('Payitaht','I',library,sizes,({T,id,box,hit,level,root})=>{
 if(id==='basilica-cistern'){
  // Her sıra boyunca taşıyıcıların gövdelerine ve boş koridora yatay ışın.
  assert(Math.abs(box.max.z-7)<1e-5&&Math.abs(box.min.x+3.25)<1e-5);
  for(let i=0;i<12;i++)for(let j=0;j<28;j++){
   const x=(i-5.5)*.486,z=(j-13.5)*.478;
   const first=hit(x-.15,.536,z,1,0,0,.299)[0]?.distance;
   assert(first>.095&&first<.112,'Sütun '+(i+1)+' / '+(j+1));
   assert.equal(hit(x-.15,.536,z+.177,1,0,0,.299).length,0)
  }
  assert(hit(.32,.415,-3.012,0,1,0,1).length>0,'Arka tonoz');
  assert.equal(hit(1.955,.445,5.413,0,1,0,1).length,0,'Açık kesit')
 }
 if(id==='sphendone'){
  const n=[30,17,0][level-1];
  assert.equal(root.userData.columns,n);
  // Yatay kesitte gerçekten ayakta olan kolonları say.
  let found=0;
  for(let j=0;j<30;j++){
   const angle=(j-14.5)*Math.PI/30,x=Math.sin(angle),z=Math.cos(angle);
   const y=3.475;
   if(hit(x*7.067,y,z*7.067-2.87,x,0,z,.42).length)found++
  }
  assert.equal(found,n,'Sfendon · ayakta kalan sütunlar')
 }
 if(id==='pege-gate'||id==='kharisios-gate'){
  for(const x of [-.38,0,.38]){
   assert.equal(hit(x,1.571,14,0,0,-1).length,0,id+' geçidi');
   assert(hit(x,4.72,14,0,0,-1).length>0,id+' üst duvar')
  }
 }
 if(id==='mihrimah-port'){
  const m=box.max.y;
  for(const sign of [-1,1])assert(hit(sign*4.751,m+1,1.257,0,-1,0,3.75).length,'Minare')
 }
});
assert.throws(()=>library.createSite({},'sphendone',4),RangeError);
