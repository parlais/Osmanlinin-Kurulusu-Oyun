// Bağımsız tarayıcı betikleri. Asıl oynanışla aynı kaynakları değerlendirir.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

const read=name=>readFileSync(new URL(name,import.meta.url),'utf8');
const {Orhan:O,Carsi:C}=new Function(read('orhan.js')+'\n'+read('carsi.js')+'\nreturn {Orhan,Carsi}')();
const strong={market:3,economy:6,power:100,guide:2,envoy:3};
const weak={market:1,economy:5,power:54,guide:0,envoy:0};
const start=()=>({orhan:O.initial(),done:true,era:2,troops:['horse','bow','horse','bow','horse'],gold:10000,food:10000});
const restore=s=>O.load(JSON.parse(JSON.stringify(s.orhan)));
const unchanged=(s,fn)=>{
 const before=structuredClone(s);
 assert(!fn());
 assert.deepEqual(s,before);
};
const years=JSON.parse(read('../plan/eras.json')).find(e=>e.id==='2');
assert.equal(O.last,21);
assert.deepEqual(O.chapters.map(r=>r.slice(0,2)),years.list.slice(0,6).map(r=>r.slice(0,2)));
assert.deepEqual(O.load(null),O.initial());
assert.deepEqual(O.load({orders:['bogus','trade'],days:5,school:true,dock:true,bazaar:1}),O.initial());
const before=start();
before.done=false;
unchanged(before,()=>O.act(before,strong,0,'grain'));
assert.equal(O.projects(before,strong).length,0);
let walks=0;
for(let lane=0;lane<3;lane++){
 const s=start();
 s.merchant=['market','inn',''][lane];
 for(let i=0;i<O.last;i++){
  const o=s.orhan,t=O.steps[i],c=O.chapter(i);
  assert.equal(o.orders.length,i);
  assert.equal(years.list[c.index][1+c.number],t.title);
  assert.equal(c.id,O.chapters[c.index][0]);
  const opt=t.options[lane%t.options.length];
  if(t.deploy){
   assert(!O.lines(s).ready);
   unchanged(s,()=>O.act(s,strong,i,opt.id));
   o.formation=s.troops.map(t=>t==='bow');
   assert(O.lines(s).ready)
  }
  for(const choice of O.offers(s,weak).filter(a=>a.lock))unchanged(s,()=>O.act(s,weak,i,choice.id));
  for(const v of O.offers(s,strong)){
   assert(!v.lock&&[v.gold,v.food].every(n=>Number.isInteger(n)&&n>=0));
   const empty={...structuredClone(s),gold:0,food:0};
   if(v.gold||v.food)unchanged(empty,()=>O.act(empty,strong,i,v.id))
  }
  const selected=O.offers(s,strong).find(a=>a.id===opt.id);
  if(i===3&&lane===0)assert.equal(selected.food,4);
  const {gold,food}=s;
  let result=O.act(s,strong,i,selected.id);
  assert.equal(s.gold,gold-selected.gold);
  assert.equal(s.food,food-selected.food);
  unchanged(s,()=>O.act(s,strong,i,selected.id));
  if(t.route){
   assert(result.moving&&!result.xp);
   assert(!O.tick(s,2));s.orhan=restore(s);
   assert.equal(s.orhan.march.elapsed,2);
   result=O.tick(s,O.walkTime-2);
   assert(!O.tick(s,5));walks++
  }
  assert.equal(result.xp,14);
  assert.equal(result.complete,i===O.last-1);
  assert.equal(s.orhan.orders[i],opt.id);
  assert.deepEqual(restore(s),s.orhan)
 }
 assert.equal(O.chapter(O.last).id,'2.06');
 assert.equal(O.offers(s,strong).length,0);
 while(O.projects(s,strong).length){
  const project=O.projects(s,strong)[0];
  assert(O.invest(s,strong,project.id));
  unchanged(s,()=>O.invest(s,strong,project.id))
 }
 assert(s.orhan.bazaar===2&&s.orhan.school&&s.orhan.dock&&s.orhan.loom);
 for(let j=0;j<2;j++){
  const id=O.fabric(s);
  assert(O.weave(s,id));
  unchanged(s,()=>O.weave(s,id))
 }
 assert.equal(O.fabric(s),undefined);
 assert.deepEqual(restore(s),s.orhan);
 assert(O.benefits(s.orhan).caravan>=25)
}
const s=start();
unchanged(s,()=>C.settle(s,0,1));
s.orhan.bazaar=2;
for(let day=0;day<12;day++){
 const {stock,list}=C.plan(day);
 assert.deepEqual(C.plan(day),C.plan(day%6));
 const max=C.best(day);
 const tries=[];
 for(let mask=1;mask<1<<list.length;mask++){
  const jobs=list.filter((_,i)=>(mask>>i)&1);
  const ok=stock.every((n,i)=>jobs.reduce((a,b)=>a+b[i+1],0)<=n);
  assert.equal(C.score(day,mask).valid,ok);
  if(ok)tries.push(jobs.reduce((a,b)=>a+b[4],0));
  else unchanged(s,()=>C.settle(s,day,mask))
 }
 assert.equal(Math.max(...tries),max.maximum);
 unchanged(s,()=>C.settle(s,day,0));
 unchanged(s,()=>C.settle(s,day,1<<list.length));
 const income=s.gold,r=C.settle(s,day,max.mask);
 assert(r.perfect&&r.coins===max.maximum+18&&s.gold===income+r.coins);
 unchanged(s,()=>C.settle(s,day,max.mask))
}
console.log('21 emir, 3 tercih dizisi, '+walks+' yürüyüş kaydı, 5 yatırım ve 2 dokuma siparişi doğrulandı.');
console.log('6 çarşı günü iki kez çözüldü. Aynı sipariş veya gün için ödül tekrarlanmadı.');
