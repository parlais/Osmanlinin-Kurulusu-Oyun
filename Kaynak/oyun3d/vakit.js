// Each portrait represents a stretch of the campaign. The printed year is
// the sitter's reference date, not an assertion that every task took place
// in that year. No birth year is inferred for the early dynasty.
const chronology={
 osman:[
  ['1280’ler','Söğüt çevresinde','1.01'],
  ['1302','Bafeus ve Dimbos','1.07'],
  ['1320’ler','Bursa önlerinde','1.12']
 ],
 orhan:[
  ['1326','Bursa’nın teslimi','2.01'],
  ['1337','İzmit ve Kocaeli','2.06'],
  ['1354','Gelibolu’ya geçiş','2.10']
 ],
 murad1:[
  ['1362','İki yakada yönetim','3.01'],
  ['1370’ler','Rumeli ve Anadolu','3.05'],
  ['1389','Birinci Kosova','3.10']
 ],
 bayezid1:[
  ['1389','Tahta çıkış','4.01'],
  ['1396','Niğbolu','4.04'],
  ['1402','Ankara seferi','4.08']
 ],
 celebi:[
  ['1413','Yeniden birleşme','5.01'],
  ['1416','Gelibolu açıkları','5.04'],
  ['1421','Saltanatın son yılları','5.07']
 ],
 murad2:[
  ['1421','Bursa’da cülus','6.01'],
  ['1430','Selanik ve Rumeli','6.05'],
  ['1446','İkinci saltanat','6.10']
 ],
 fatih:[
  ['1444','İlk saltanat','6.08',12],
  ['1453','İstanbul’un fethi','7.01',21],
  ['1465','Yeni başkentin imarı','7.09',33],
  ['1480','Son seferler','7.14',48]
 ],
 bayezid2:[
  ['1481','Taht mücadelesi','8.01'],
  ['1500','Deniz seferleri','8.05'],
  ['1512','Tahtın devri','8.08']
 ],
 yavuz:[
  ['1512','Tahta çıkış','9.01'],
  ['1514','Çaldıran','9.03'],
  ['1517','Ridâniye ve Mısır','9.06']
 ],
 kanuni:[
  ['1520','İlk divan','10.01'],
  ['1538','Preveze ve Akdeniz','10.06'],
  ['1555','Amasya ve Süleymaniye','10.12'],
  ['1566','Zigetvar','10.16']
 ]
};
const rulerKeys=Object.keys(chronology);
const officialStudy={osman:1,orhan:0,murad1:1,bayezid1:1,celebi:1,murad2:2,fatih:1,bayezid2:1,yavuz:1,kanuni:2};
const stageLegend=(k,n)=>{
 const [stamp,scene,,age]=chronology[k][n];
 return stamp+(age?' · '+age+' yaşında':'')+' · '+scene
};
const stageCode=(k,n)=>k+'@'+chronology[k][n][0].slice(0,4);
function stageInCode(code){
 const [k,year]=code.split('@');
 if(!Object.hasOwn(chronology,k))return null;
 const n=year?chronology[k].findIndex(row=>row[0].slice(0,4)===year):officialStudy[k];
 if(n<0)throw Error('Tarihsiz hanedan modeli');
 return {k,n}
}
function stageAtMission(id){
 const [era,item]=id.split('.');
 if(era==='F')return null;
 if(era==='6'&&(+item===8||+item===9))return {k:'fatih',n:0};
 const k=rulerKeys[+era-1];
 let n=0;
 for(const [index,entry] of chronology[k].entries()){
  const [step,from]=entry[2].split('.');
  if(step===era&&+from<=+item)n=index
 }
 return {k,n}
}
// A reference plate contains one matched front/profile pair per period.
function registration(k,n,view='medallion'){
 const {art,f,t}=studies[k][n],{width,height}=royalSheets[art];
 const bounds=k==='kanuni'?[0,360,740,1134,1536]:null;
 const w=bounds?bounds[n+1]-bounds[n]:width/chronology[k].length,h=height/2,start=bounds?bounds[n]:w*n;
 if(view==='front'){
  if(k==='fatih'){
   const [l,r]=[[2,374],[381,751],[769,1138],[1145,1535]][n];
   return [art,width,height,l,1,r-l,h-3]
  }
  return [art,width,height,start+2,1,w-4,h-3]
 }
 if(view==='profile'){
  // Side views on a plate aren't necessarily centred under the faces
  // above them. Cut in the gap between the preceding nose and next wrap.
  const cut=i=>{
   if(i===0)return 0;
   if(i===studies[k].length)return width;
   const a=studies[k][i-1],b=studies[k][i];
   return Math.round((Math.max(a.s[3],a.t[5])+b.t[4])/2)
  };
  const left=cut(n),right=cut(n+1)-(k==='fatih'&&n===1?5:0);
  return [art,width,height,left+2,h+1,right-left-4,h-3]
 }
 const crop=Math.min(w-7,(f[5]-t[0])*1.02);
 const x=Math.max(start+2,Math.min(start+w-crop-2,f[0]-crop/2));
 const y=Math.max(0,Math.min(h-crop-3,f[1]-crop*.514));
 return [art,width,height,x,y,crop,crop]
}
function portraitStyle(k,n,view){
 const [art,width,height,x,y,w,h]=registration(k,n,view);
 return '--plate-w:'+w+';--sheet:var(--art-'+art+');background-size:'+width/w*100+'% auto;background-position:'+
  x/(width-w)*100+'% '+y/(height-h)*100+'%;aspect-ratio:'+w+'/'+h+';'
}
