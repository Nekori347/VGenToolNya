import type {Preset} from './core';
import type {ResourceChanges} from './resource-changes';

// An order-only resource patch permutes existing chat slots. Other preset kinds,
// concurrent field edits, and records added elsewhere are left to the shared merger.
export function reorderQuickPhrase(items:Preset[],source:string,target:string,after:boolean):ResourceChanges|undefined{
 if(source===target)return;
 const before=items.filter(p=>p.kind==='chat').map(p=>p.id);
 if(!before.includes(source)||!before.includes(target))return;
 const order=before.filter(id=>id!==source);
 order.splice(order.indexOf(target)+(after?1:0),0,source);
 if(order.every((id,i)=>id===before[i]))return;
 return {items:[],order,orderBefore:before};
}
