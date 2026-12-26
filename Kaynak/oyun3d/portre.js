function mannequin(key,n){
 const d=studies[key][n],im=plate(d.art),root=makeGroup();
 const height=d.young?1.53:d.youth?1.749:({osman:1.868,orhan:1.819,murad1:1.875,bayezid1:1.831,celebi:1.904,murad2:1.834,fatih:1.87,bayezid2:1.878,yavuz:1.828,kanuni:1.915})[key];
 const k=height/1010,eye=height-(d.young?87:73)*k;
 const f=(d.young?.39:.345)*k;
 const S=skinMaker(root,im,(x,y,z)=>[x*f,eye-y*f,(z-19)*f]);
 const head=effigy(S,d,im);
 root.userData={eye,top:eye-head.top*f,unit:f,height,royal:key,period:n};
 root.name=typeof sultans==='undefined'?key:sultans[key].name+' · '+chronology[key][n][0];
 royalDress(root,key,n,d,k);
 return root
}
