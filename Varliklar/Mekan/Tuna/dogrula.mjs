import assert from 'node:assert/strict';
import * as library from './modeller.mjs';
import {sizes} from './olcek.mjs';
import {verify} from '../kesit-test.mjs';

await verify('Tuna','N',library,sizes,({id,box,hit,T})=>{
 if(id==='jaksic'){
  const tower=library.createSite(T,id,1,true);
  tower.updateMatrixWorld(true);
  const raw=new T.Box3().setFromObject(tower,true),r=new T.Raycaster();
  const k=sizes[id].span/(2*raw.max.x);
  const shot=(x,y,z,far=8)=>{
   r.set(new T.Vector3(x,y,z),new T.Vector3(0,0,-1));r.far=far;
   return r.intersectObject(tower,true)[0]?.distance??Infinity
  };
  assert(Math.abs(k*(5-shot(0,2.472,5))*2-9.4)<.06,'Gövdede düz cepheler arası genişlik');
  for(let j=0;j<5;j++)for(let angle of [-Math.PI/4,0,Math.PI/4]){
   r.set(new T.Vector3(3*Math.sin(angle),1.345+j*1.686,3*Math.cos(angle)),new T.Vector3(-Math.sin(angle),0,-Math.cos(angle)));
   r.far=1.748;
   assert.equal(r.intersectObject(tower,true).length,0,'Top mazgalı '+j)
  }
 }
 if(['belgrade-east-gate','fehervar-gate'].includes(id)){
  for(let x of [-.4,0,.4]){
   assert.equal(hit(x,1.48,13,0,0,-1).length,0,id+' kapı açıklığı');
   assert(hit(x,5.137,13,0,0,-1).length>0,id+' kemer üstü')
  }
 }
 if(id==='buda-damaged')for(let i=-1;i<=1;i++)assert(hit(-.831,4.052,i*3.303,1,0,0,1.472).length>0,'Sinagog sütunu');
 if(id==='buda-rondella'||id==='buda-northwest'){
  const h=box.max.y;
  assert(hit(0,h+.2,0,0,-1,0)[0].distance>1.17,id+' açık üst')
 }
});
