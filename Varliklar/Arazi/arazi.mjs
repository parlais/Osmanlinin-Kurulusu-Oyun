import {survey} from './alan.mjs';
import {ground} from './toprak.mjs';
import {waterBodies} from './su.mjs';
import {details} from './ayrinti.mjs';
import {grove} from './koru.mjs';
export {WATER_LEVEL} from './su.mjs';

let atlas=null,water=null;

// Girdiler önceden çözümlenmiş resim veya onun Three.js Texture nesnesidir.
// Paylaşılan kaynaklar üzerinde filtre, çevirme ya da renk ayarı değiştirilmez.
export function useTerrainAtlas(texture,waterTexture){
 atlas=texture?.image||texture||null;
 water=waterTexture?.image||waterTexture||null;
}

export function createTerrain(T,scene,options={}){
 const group=new T.Group();
 group.name='Arazi · '+scene.name;
 const area=survey(scene,options);
 group.add(ground(T,area,atlas,options));
 if(area.shore)group.add(...waterBodies(T,area,water));
 group.add(...details(T,area,atlas,options));
 for(const object of grove(T,area,options))group.add(object);
 area.finish();
 // Bu yardımcılar yalnızca oluşturulan grupta yaşar. GLB'ye işlev ya da
 // oyun içi önbellek yazılmaz. heightAt su üstünü değil tabanı döndürür.
 const depth=area.depth;
 Object.defineProperties(group,{
  heightAt:{value:area.floor},
  waterDepth:{value:depth},
  isWater:{value:(x,z)=>depth(x,z)>0},
  roadDistance:{value:area.road},
  obstacles:{value:[...area.outcrops,...(area.grove||[])]}
 });
 return group;
}
