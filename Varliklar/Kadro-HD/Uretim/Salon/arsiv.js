// Galerinin yerel önizlemelerini kullan. Sunucuya dosya gönderilmez.
 const sheetNames=[['On','Ön'],['Sol','Sol profil'],['Arka','Arka'],['Sag','Sağ profil'],['Yuz','Portre'],['Yuz-Capraz','Çapraz'],['Yuz-Profil','Yüz profili']];
 let photo=0;
 const viewer=$('lightbox');
 function showPhoto(index){
   photo=(index+sheetNames.length)%sheetNames.length;
   const [key,label]=sheetNames[photo];
   $('print').src=image(where.code,key==='Yuz'?'kaynak':key);
   $('print').alt=where.name+' · '+label;
   text('caption',where.name+' · '+label);
   $('png').href='Cizimler/'+where.code+'/'+key+'.png';
   $('png').download=where.code+'-'+key+'.png';
   $('png').title='Cizimler klasöründen özgün PNG dosyasını indir';
   if(!viewer.open)viewer.showModal();
 }
 function artwork(){
   $('artwork').replaceChildren();
   sheetNames.forEach(([key,label],n)=>{
     const btn=tag('button',{title:label+' çizimini büyüt'});
     btn.append(tag('img',{src:image(where.code,key==='Yuz'?'kaynak':key),loading:'lazy',decoding:'async',alt:''}),tag('span',{textContent:label}));
     btn.onclick=()=>showPhoto(n);$('artwork').appendChild(btn);
   });
 }
 $('exit').onclick=()=>viewer.close();
 $('before').onclick=()=>showPhoto(photo-1);
 $('after').onclick=()=>showPhoto(photo+1);
 viewer.addEventListener('keydown',e=>{
   if(e.key==='ArrowRight')showPhoto(photo+1);
   if(e.key==='ArrowLeft')showPhoto(photo-1);
 });
 function zip(){
   const blobs=[],central=[],table=new Uint32Array(256);
   for(let i=0;i<256;i++){
     let a=i;for(let j=0;j<8;j++)a=(a>>>1)^((a&1)?0xedb88320:0);table[i]=a;
   }
   let pos=0;
   function add(name,data){
     const file=new TextEncoder().encode(name);
     let crc=0xffffffff;
     for(let i=0;i<data.length;i++)crc=(crc>>>8)^table[(crc^data[i])&255];
     crc^=0xffffffff;
     const dt=new Date();
     const stamp=((dt.getFullYear()-1980)<<9)|((dt.getMonth()+1)<<5)|dt.getDate();
     const a=new DataView(new ArrayBuffer(30)),c=new DataView(new ArrayBuffer(46));
     a.setUint32(0,0x04034b50,true);a.setUint16(4,20,true);
     a.setUint16(6,2048,true);a.setUint16(12,stamp,true);a.setUint32(14,crc,true);
     a.setUint32(18,data.length,true);a.setUint32(22,data.length,true);a.setUint16(26,file.length,true);
     c.setUint32(0,0x02014b50,true);c.setUint16(4,20,true);
     new Uint8Array(c.buffer,6,26).set(new Uint8Array(a.buffer,4));c.setUint32(42,pos,true);
     blobs.push(a,file,data);central.push(c,file);pos+=30+file.length+data.length;
   }
   function finish(){
     const end=new DataView(new ArrayBuffer(22));
     end.setUint32(0,0x06054b50,true);end.setUint16(8,central.length/2,true);end.setUint16(10,central.length/2,true);
     end.setUint32(12,central.reduce((t,x)=>t+x.byteLength,0),true);end.setUint32(16,pos,true);
     return new Blob([...blobs,...central,end],{type:'application/zip'});
   }
   return {add,finish};
 }
 $('pack').onclick=async()=>{
   const b=$('pack');b.disabled=true;
   try{
     const z=zip();
     const index=[];
     for(let i=0;i<persons.length;i++){
       const p=persons[i],m=p.new;
       text('packStatus',(i+1)+' / '+persons.length+' · '+p.name);
       const data=await inflate(p.code+'-yeni');
       const filename=p.code+'-'+p.id+'.glb';
       z.add(filename,data);
       index.push({kod:p.code,ad:p.name,dosya:filename,ucgen:p.mini,eklem:p.joints,doku:2048,boyMetre:p.height,hareketler:p.clips,sha256:m.sha});
       await tick();
     }
     z.add('Kadro.json',new TextEncoder().encode(JSON.stringify(index,null,2)+'\n'));
     z.add('Beni-oku.txt',new TextEncoder().encode('Beylikten Cihana · '+index.length+' hareketli karakter\n\nÖnizleme için sadeleştirilmiş 3B dosyalar. Meshopt destekli glTF 2.0 oynatıcı kullanın. Birim metre, +Y yukarı, +Z ileri. Dört hareket yerindedir. İlerleme hızları her klibin extras.strideSpeedMps değerindedir.\n\nAyrıntılı 8K modeller teslimdeki Modeller klasöründedir.\n'));
     const blob=z.finish(),url=URL.createObjectURL(blob);
     const link=tag('a',{download:'Kadro-'+index.length+'-Hafif.zip',href:url});document.body.appendChild(link);link.click();link.remove();
     setTimeout(()=>URL.revokeObjectURL(url),120000);
     text('packStatus',index.length+' model hazır · '+mb(blob.size));
   }catch(e){text('packStatus','Paket oluşturulamadı. '+e.message)}
   finally{b.disabled=false}
 };
