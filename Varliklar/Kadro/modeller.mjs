import {people} from './kadro.mjs';
import {builder} from './dokum.mjs';
import {pose} from './durus.mjs';
import {head} from './bas.mjs';
import {body,legs} from './giysi.mjs';
import {arms} from './kollar.mjs';
import {equipment} from './techizat.mjs';
import {belongings} from './gunluk.mjs';
export {personIds,personSheet} from './kadro.mjs';
export {setPersonArt} from './dokum.mjs';

// Statik model, metre cinsinden Y yukarı, +Z ön. Her çağrı bağımsız bir
// geometri ve malzeme kümesi üretir. Tekrarlanan kişiler için Group.clone().
export function createPerson(T,id){
 if(!Object.hasOwn(people,id))throw new RangeError('Bilinmeyen kadro kimliği '+id);
 const p=pose(people[id]),b=builder(T,p);
 head(p,b);
 body(p,b);
 legs(p,b);
 arms(p,b);
 equipment(p,b);
 belongings(p,b);
 return b.finish();
}
