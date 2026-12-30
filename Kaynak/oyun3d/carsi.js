// Bir pazarda stoklar sınırlı. Aynı gün için hangi siparişlerin birlikte
// karşılanabileceği, ipucuyla ödül için aynı hesap üzerinden bulunur.
const Carsi=(()=>{
 const goods=['Tahıl','Kumaş','Demir'];
 const orders=[
  ['Fırıncı',3,0,0,19],['Terzi',0,3,0,21],['Nalbant',0,0,2,18],
  ['Kervancı',1,2,1,31],['Seyis',2,0,1,24],['Saraç',0,1,1,16],
  ['Çadırcı',0,2,1,23],['Değirmenci',2,1,1,29],['Köylü',1,1,0,15],
  ['Sancaktar',0,2,0,14],['Ulak',1,0,1,15],['Yolcu',2,0,0,13]
 ];
 const days=[
  [[4,3,2],[0,1,2,3,4,8]],
  [[3,4,2],[6,3,1,5,7,11]],
  [[4,2,3],[2,4,7,9,0,10]],
  [[3,3,3],[3,6,5,2,8,11]],
  [[5,3,2],[0,4,8,7,9,2]],
  [[4,4,2],[1,10,6,5,7,0]]
 ];
 function plan(day){
  const [stock,indices]=days[day%days.length];
  return {stock,list:indices.map(i=>orders[i])};
 }
 function score(day,mask){
  const {stock,list}=plan(day),left=stock.slice();
  let total=0;
  list.forEach((job,i)=>{
   if(mask&(1<<i)){
    for(let j=0;j<3;j++)left[j]-=job[j+1];
    total+=job[4];
   }
  });
  return {left,total,valid:left.every(n=>n>=0)};
 }
 function best(day){
  let maximum=0,mask=0;
  for(let m=1;m<1<<plan(day).list.length;m++){
   const q=score(day,m);
   if(q.valid&&q.total>maximum){maximum=q.total;mask=m}
  }
  return {maximum,mask};
 }
 function settle(s,day,mask){
  const o=s.orhan;
  if(!s.done||!o.bazaar||day!==o.days||!Number.isInteger(mask)||mask<=0||mask>=1<<plan(day).list.length)return;
  const {valid,total}=score(day,mask);
  if(!valid)return;
  const perfect=total===best(day).maximum;
  const coins=total+(o.bazaar===2?8:0)+(perfect?10:0);
  s.gold+=coins;o.days++;
  return {perfect,coins,xp:perfect?16:8};
 }
 return {goods,days,plan,score,best,settle};
})();
