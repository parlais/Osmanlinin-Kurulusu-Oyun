// Each tailor's pattern has independent front and back measurements.
// [centre, collar, belt start/end, hem, chest, waist, hem width, centre at hem]
// A sleeve is fitted from the right arm on each orthographic source.
const tunics={
 osman:{art:'osman',f:[782,138,371,401,803,98,86,160,774],b:[1252,132,369,400,802,99,87,160,1252],
  sleeve:[[171,886,8],[210,903,33],[273,913,35],[334,919,32],[382,933,31],[447,944,24],[488,946,19]],
  back:[[167,1348,8],[210,1374,35],[273,1384,35],[334,1391,31],[382,1401,31],[447,1411,22],[488,1414,19]],
  mantle:'wolf',style:[1.025,.997,1.023,1,1.03,0],tone:0xffffff}
};
function uniformOf(key,stage){
 return tunics[key+stage]||tunics[key]||tunics.osman
}
function royalDress(root,key,n,d,k){
 const robe=uniformOf(key,n),im=plate(robe.art),child=!!d.young;
 const {f,b,sleeve,back,tone=0xffffff,style=[1,1,1,1,1,0]}=robe;
 const [shoulder,waist,hip,depth,reach,lean]=style;
 const slim=child?.91:1;
 const dy=child?13:0;
 // Each layer occupies its own physical depth, including the fold at the
 // opening, a fitted belt line and the baggy shirt beneath the sleeve.
 function point(x,y,z){
  // Lower the collar and shoulder line onto the measured slope.
  const drop=22*sm(255,140,y);
  return [(x*slim+lean*sm(382,170,y))*k,(1010-y-drop-dy*sm(818,135,y))*k,z*k]
 }
 const S=skinMaker(root,im,point);
 const garment=(spec,y,x,cos)=>{const [cx,neck,bb,end,hem,chest,mid,skirt,bottom=cx]=spec;
  const tuck=lim((end-bb-30)/2,0,22);
  const [yy,xx]=loftRow([[125,neck+6,31],[142,neck+15,37],[149,neck+24,53],[173,neck+(bb-neck)*.20,chest*.85],[234,neck+(bb-neck)*.43,chest],[286,neck+(bb-neck)*.64,chest],[337,neck+(bb-neck)*.83,mid*1.02],
   [370-tuck,bb,mid],[400+tuck,end,mid],[503,tween(end,hem,.24),tween(mid,skirt,.31)],[672,tween(end,hem,.68),tween(mid,skirt,.72)],[802,hem-8*Math.pow(x,2)-3,skirt]],y);
  return [tween(cx,bottom,sm(268,775,y))+xx*x*(cos>=0?1:-1),yy]
 };
 const rows=[
  [125,37,36,1],[138,38,38,1],[145,41,40,0],[151,52*shoulder,43,-1],[163,73*shoulder,47,-3],
  [177,91*shoulder,51,-5],[194,101*shoulder,56,-5],
  [219,104*shoulder,61,-3],[246,101*shoulder,64,-1],[273,96*shoulder,64,0],
  [296,91*shoulder,62,0],[324,83*waist,59,1],[342,80*waist,58,2],
  [356,80*waist,58,2],[365,79*waist,58,3],[370,76*waist,56,4],
  [373,79*waist,58,4],[395,79.8*waist,59,4],[399,78*waist,59,4],
  [402,79*waist,59,4],[411,83*waist,62,4],[455,96*hip,69,3],
  [499,105*hip,75,1],[557,116*hip,81,1],[665,132*hip,89,0],[767,148*hip,96,-2],
  [799,153*hip,98,-2],[804,150*hip,95,-2]];
 function trunk(a,y){
  const t=Math.sin(a),c=Math.cos(a),h=Math.abs(a);
  const [rx,rz,cz]=loftRow(rows,y);
  const lower=sm(389,707,y),belly=sm(287,334,y)*sm(376,361,y);
  const drape=(Math.cos(12*a+.5*Math.sin(y*.02))*.6+Math.cos(21*a+Math.sin(y*.011+6*a))*.56+.37*Math.sin(29*a+.006*y));
  const collar=sm(164,206,y)*sm(373,348,y);
  let rad=(4.1*lower+.64*sm(398,511,y))*drape*sm(.05,.49,h)
   +belly*1.93*Math.cos(y*.41+4*Math.sin(a*2.5))*sm(.1,.75,h)
   +collar*(.9*Math.sin(15*a+y*.019)+2.2*gauss(Math.abs(t)-.37,.27));
  rad+=Math.max(0,c*4-3)*(1.72*gauss(Math.abs(t-.032)-.09,.071)-.83*gauss(t-.032,.021));
  const x=(rx+rad)*t;
  const z=cz+(rz*depth+rad)*Math.sign(c)*Math.pow(Math.abs(c),.864);
  return [x,z]
 }
 const detail=plate(d.art);
 S('Kaftan · dokuma, kuşak ve etek',136,151,(a,v)=>{
  const t=Math.sin(a),c=Math.cos(a),h=Math.abs(a);
  const y0=tween(125,804,v),crease=(3.4*Math.cos(6*a+.09)+2*Math.sin(13*a)+.93*Math.cos(27*a))*sm(498,800,y0);
  const [x,z]=trunk(a,y0);
  // Spread the weave by arc length around the flanks instead of
  // projecting a few edge pixels across the full depth of the skirt.
  const arc=Math.sign(a)*(1-Math.abs(h-pi/2)/(pi/2));
  const flat=tween(t,arc,.8*sm(.35,1.25,pi/2-Math.abs(h-pi/2))*sm(150,215,y0));
  const sample=flat*(.989-.075*sm(.55,1,Math.abs(flat)));
  const fore=garment(f,y0,sample,1),rear=garment(b,y0,sample,-1);
  const dip=sm(177,125,y0)*Math.max(0,c)*(12+7*gauss(h,.226));
  // The painted collar ends below the throat. Sample a continuous piece
  // of brocade from there down to the belt without duplicating the collar.
  const join=f[1]+21+15*gauss(h,.7);
  const hemline=370-lim((f[3]-f[2]-30)/2,0,22);
  fore[1]=tween(fore[1],tween(join,f[2],(y0-125)/(hemline-125)),sm(1.35,.85,h)*sm(353,313,y0));
  rear[1]+=sm(177,125,y0)*3;
  const over=34*(1-Math.abs(c))*sm(150,164,y0)*sm(214,176,y0);
  fore[1]+=over;rear[1]+=over;
  const side=sm(1.21,1.84,h);
  // Register the high-resolution neckline from the same age as the face.
  const [cx,ey,span,,,chin]=d.f,fx=cx+x*span/34;
  const start=chin+span*(.54+.22*gauss(h,.21)-.44*Math.abs(t));
  const stop=detail.h/2-5,fy=Math.min(stop,start+(y0-125)*span/64);
  const weight=sm(1.37,.94,h)*sm(58,35,Math.abs(x))*sm(174,146,y0)*sm(48,8,Math.max(0,fy-stop+56));
  const dim=1-.135*gauss(h,.7)*sm(151,125,y0)-.118*sm(166,125,y0);
  return [x,y0+crease+dip+(robe.length||0)*sm(436,804,y0),z,...fore,...rear,side,(.99-.14*gauss(h-pi/2,.29)-.14*gauss(y0-405,4))*dim,fx,fy,weight]
 },1152,864,{color:tone,detail});
 // Roll the inner edge of the collar under the neckline.
 S('Dik yaka · iç kenar',136,12,(a,v)=>{
  const c=Math.cos(a),h=Math.abs(a),t=Math.sin(a);
  const [x,z]=trunk(a,125);
  const dip=Math.max(0,c)*(12+7*gauss(h,.226));
  const r=1-.48*v*v;
  const [xf,yf]=garment(f,126,.84*t,1),[xr,yr]=garment(b,126,.84*t,-1);
  return [x*r,125+dip-1.2*Math.sin(2*pi*v)+14*v*v,z*r,xf,yf+11,xr,yr+6,sm(1.2,1.83,h),.74-.43*v]
 },336,44,{invert:true,color:tone});
 const sleeveShape=[
  [166,82,1,2,-5],[172,84,12,16,-5],[184,88,20,26,-4],[203,93,25,31,-3],
  [229,98,27,32,-2],[269,105,26,31,-2],[303,110,24.5,29,-4],[331,114,24,28,-5],[348,117,24,27.5,-4],
  [357,119,23.5,27,-2],[370,121,24,27,2],[391,124,23.5,26,8],[420,127,22,24.5,15],[439,129,20.5,23,20],[460,130,18.5,21,26],[465,130.5,18.5,21.5,27],
  [474,131,18,20.5,29],[487,131,17.5,20,32],[490,131,15.5,18,33]];
 for(let side of [-1,1]){
  S(side===1?'Sol kol · manşet':'Sağ kol · manşet',56,74,(a,v)=>{
   let y=tween(166,490,v),c=Math.cos(a),sn=Math.sin(a);
   let [loc,rx,rz,cz]=loftRow(sleeveShape,y);
   const fold=gauss(y-362,36)*1.5*Math.sin(y*.45+2.9*Math.sin(a)+.4*Math.sin(y))*sm(.04,.7,v);
   const drape=Math.sin(7*a+.029*y)*.67+Math.cos(12*a+.08*y)*.45;
   const edge=(drape+fold)*sm(168,210,y)*sm(473,445,y);
   loc=loc*reach+(shoulder-1)*84*sm(379,216,y);
   if(robe.mantle==='wolf')loc-=7*sm(324,262,y);const x=side*loc+sn*(rx+edge),z=cz+(rz+edge)*c;
   const [xf,wf]=loftRow(sleeve,y),[xb,wb]=loftRow(back,y);
   const frontY=tween(sleeve[0][3]||sleeve[0][0],sleeve.at(-1)[3]||sleeve.at(-1)[0],v);
   const backY=tween(back[0][3]||back[0][0],back.at(-1)[3]||back.at(-1)[0],v);
   const mix=sm(1.23,1.88,Math.abs(a));
   return [x,y+sn*side*3*sm(386,463,y),z,xf-(robe.art==='osman'?3:0)+sn*side*wf*.768,frontY,xb-(robe.art==='osman'?2:0)-sn*side*wb*.74,backY,mix,.965-.09*(1-Math.abs(c))]
  },300,370,{color:tone})
 }
 if(robe.mantle==='wolf'&&n!==0){
  const furRows=[[136,52,42,34,-3],[145,72,51,35,-3],[170,104,60,41,-3],[205,126,69,50,-2],[236,136,76,64,-1],[268,141,76,77,0],[296,143,73,84,1],[323,143,69,87,1],[336,137,60,91,1]];
  const fibre=plate('post'),wool=skinMaker(root,fibre,point);
  wool('Omuz kürkü · kurt postu',134,66,(a,v,u)=>{
   const y=tween(136,336,v),[rx,rz,start,cz]=loftRow(furRows,y);
   const first=Math.asin(start/rx),q=tween(first,tau-first,u);
   const sn=Math.sin(q),c=Math.cos(q),rim=sm(.026,.002,Math.min(u,1-u));
   const ends=v*v*sm(.77,1,v),fray=Math.sin(47*q)*3+2.4*Math.sin(101*q)+Math.sin(q*13)*5;
   const yy=y+ends*(fray-9+9*Math.cos(5*q));
   const x=(rx+4*gauss(y-205,47)-11*sm(235,286,y))*sn;
   const sx=fibre.w*(.034+.93*u)+19*Math.sin(3*q+v*1.81);
   const sy=fibre.h*(.051+.373*v)+28*Math.sin(3*q)+7*Math.cos(12*q);
   const rough=(Math.sin(q*81+.094*y)+Math.cos(47*q-.05*y))*1.3+1.33*Math.cos(45*q+.05*y)+5*(fibre.light(sx,sy)-.32);
   const pad=rough-12*rim-21*ends;
   return [x+sn*pad,yy,cz+(rz+pad)*Math.sign(c)*Math.pow(Math.abs(c),.57),sx,sy,sx,sy,0,1.01-.27*rim-.24*ends]
  },1120,438,{open:true})
 }
 if(robe.mantle&&robe.mantle!=='wolf')pelisse(root,point,key,robe,shoulder,waist,depth,rows);
 details(root,point,reach,key,n,robe,S,trunk)
}
// A continuous strip running from the left lapel over the shoulders,
// across the nape and back down the right lapel. The inner and outer
// rails follow the panels in the reference coat, with the long hair
// pointing down the chest on both sides.
function pelisse(root,point,key,robe,shoulder,waist,depth,rows){
 const fibre=plate('post'),wool=skinMaker(root,fibre,point);
 const shape=robe.mantle,long=shape==='sable',short=shape==='short';
 const tone=long?0x887780:short?key==='fatih'?0xb2a4a0:0x796f72:0xb49478;
 const end=long?1:short?.68:.81;
 const path=[
  [0,0,118,-33,0,191,-61],
  [.086,26,116,-25,79,183,-43],
  [.178,38,117,-5,111,173,-16],
  [.262,39,122,18,118,176,13],
  [.344,33,144,39,111,194,44],
  [.45,29,178,58,94,232,55],
  [.586,27,235,70,77,279,51],
  [.73,32,293,68,70,319,49],
  [.85,35,350,66,65,366,51],
  [1,40,413,69,63,412,56]
 ];
 wool('Kürk · ense ve yaka',192,42,(a,v,u)=>{
  const side=u<.5?-1:1,s=Math.abs(2*u-1)*end;
  const [ix,iy,iz,ox,oy,oz]=loftRow(path,s);
  const phase=s*83+side*1.7;
  const t=v*(long?.94:short?.89:.865)*(1-.48*sm(end-.11,end,s));
  let y=tween(iy,oy,t),x=tween(ix,ox,t)*tween(shoulder,waist,sm(164,332,y)),z=tween(iz,oz,t)*depth;
  y+=sm(.45,.28,s)*(7+4*Math.cos(2*v));
  const along=sm(.29,.485,s);
  const [rx,rz,cz]=loftRow(rows,y);
  const under=cz+rz*depth*Math.pow(Math.max(.02,1-(x/rx)**2),.432);
  z=tween(z,under,along);
  const tuft=.42*Math.sin(phase*.42+v*22)+.2*Math.cos(17*phase/13-v*7)+.3*Math.cos(71*v+s*42);
  const tip=sm(end-.055,end,s);
  const rim=sm(.143,.004,Math.min(v,1-v));
  const across=sm(.09,.28,s);
  const sx=fibre.w*(.50+side*tween(1.46*s,.282-.14*(2*v-1),across))+7*Math.cos(17*s+2*v)+1.83*Math.sin(64*s);
  const sy=fibre.h*(.059+tween(.223*v+.012,.838*s,across))+10*Math.sin(9*v+5*s);
  const puff=7+9*Math.sin(pi*v)+tuft+4*(fibre.light(sx,sy)-.32)-rim*9-tip*21;
  y-=puff*sm(.442,.199,s)*.84;
  x+=puff*.39*sm(.04,.21,s)*sm(.51,.267,s);
  z+=puff*(sm(.224,.40,s)-.69*sm(.175,.008,s));
  y+=tip*(5*Math.cos(67*v)+2*Math.sin(125*v))+.93*rim*Math.sin(217*s);
  return [x*side,y,z,sx,sy,sx,sy,0,1.03-rim*.35-.31*tip]
 },1260,420,{invert:true,open:true,color:tone})
}
