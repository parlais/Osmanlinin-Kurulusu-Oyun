// Yükseklik sayıları güncel rölyefi tarif eder. Arazinin gölgesi ve
// eşyükselti eğrileri düzlemde kaldığı için noktalar haritada kaymaz.
import * as T from 'three';
import {dataset,intervals} from './kot.mjs';
import {regionalGrid} from './Seferler/cografya.mjs';
const {min,max,hypot,floor,cos,sin,tanh,PI}=Math;
const clip=x=>min(1,max(0,x));
export function relief(map,ground,material,region){
 const baseGrid=region?regionalGrid(map,region):dataset[map.city.id];
 const grid=map.inset?baseGrid?.inset:baseGrid;
 if(!grid)return;
 const {rows:h,radius,grid:n}=grid;
 const extent=radius*map.scale,units=2*extent/(n-1),meters=2*radius/(n-1);
 const contour=region?(radius>1000000?800:400):(map.inset?map.city.inset.interval:intervals[map.city.id])||25,v=[],tint=[];
 map.contour=contour;
 const height=(x,z)=>h[min(n-1,max(0,z))][min(n-1,max(0,x))];
 function line(i,j){
  const p=[h[j][i],h[j][i+1],h[j+1][i+1],h[j+1][i]];
  const lowest=min(...p),highest=max(...p);
  const x=i*units-extent,z=j*units-extent;
  const points=[[x,z],[x+units,z],[x+units,z+units],[x,z+units]];
  for(let c=(floor(lowest/contour)+1)*contour;c<=highest;c+=contour){
   const pts=[];
   for(let a=0;a<4;a++){
    const b=(a+1)%4;
    if((p[a]>=c)===(p[b]>=c))continue;
    const f=(c-p[a])/(p[b]-p[a]);
    pts.push([points[a][0]+f*(points[b][0]-points[a][0]),points[a][1]+f*(points[b][1]-points[a][1])])
   }
   for(let j=1;j<pts.length;j+=2){
    const [[u,q],[r,l]]=[pts[j-1],pts[j]],dx=r-u,dz=l-q;
    const span=hypot(dx,dz);
    if(span<.000001)continue;
    const w=(c%(contour*5)===0?.051:.024)/span;
    const a=u+w*dz,b=q-w*dx,d=r+w*dz,e=l-w*dx;
    const f=u-w*dz,g=q+w*dx,k=r-w*dz,m=l+w*dx;
    v.push(a,.008,b,d,.008,e,k,.008,m,a,.008,b,k,.008,m,f,.008,g);
   }
  }
 }
 // El boyaması kâğıdın üzerine sadece aydınlık, gölge ve ince izohipsler.
 const g=new T.PlaneGeometry(2*extent,2*extent,n-1,n-1);
 g.rotateX(-PI/2);
 const base=h[(n-1)/2][(n-1)/2];
 for(let j=0;j<n;j++)for(let i=0;i<n;i++){
  const dx=(height(i+1,j)-height(i-1,j))/(2*meters),dz=(height(i,j+1)-height(i,j-1))/(2*meters);
  const light=1+(region?.28:.19)*tanh((dx*.69+dz*.73)*(region?22:6.5));
  const x=i*units-extent,z=j*units-extent;
  const noise=.03*(sin(x*.26+z*.83)+cos(z*.37+x*.86)+sin(z*.227-x*.35));
  const altitude=region?tanh((h[j][i]-360)/940):tanh((h[j][i]-base)/(contour*6));
  const rock=clip(hypot(dx,dz)*.88+altitude*.29+noise+.1);
  const green=clip(.29+noise-.4*altitude);
  tint.push(clip((.988-.18*rock-.51*green)*light),clip((.993-.29*rock-.13*green)*light),clip((.999-.44*rock-.4*green)*light));
  g.attributes.uv.setXY(j*n+i,x/35,-z/35);
  if(i<n-1&&j<n-1)line(i,j)
 }
 g.setAttribute('color',new T.Float32BufferAttribute(tint,3));
 const terrain=new T.Mesh(g,material);terrain.position.y=.003;
 terrain.name='Arazi gölgesi · Mapzen';terrain.receiveShadow=true;
 terrain.userData={credit:grid.credit,tiles:grid.tiles,reference:'https://github.com/tilezen/joerd/blob/master/docs/attribution.md'};
 ground.add(terrain);
 if(v.length){
  const ink=new T.MeshBasicMaterial({color:0x7a4c21,transparent:true,opacity:.264,depthWrite:false,side:T.DoubleSide});
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(v,3));
  const traces=new T.Mesh(geometry,ink);
  traces.name='Eş yükselti · '+contour+' m';ground.add(traces)
 }
}
