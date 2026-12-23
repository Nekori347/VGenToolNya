type Resource={id:string;[key:string]:any};
type Change={id:string;before?:Resource;after?:Resource};
export type ResourceChanges={items:Change[];order?:string[];orderBefore?:string[]};
export function sameResourceValue(a:unknown,b:unknown){
 const canonical=(_key:string,value:unknown)=>value&&typeof value==='object'&&!Array.isArray(value)
  ?Object.fromEntries(Object.entries(value).sort(([first],[second])=>first.localeCompare(second)))
  :value;
 return JSON.stringify(a,canonical)===JSON.stringify(b,canonical);
}
const equal=sameResourceValue;

export function resourceChanges(before:Resource[],after:Resource[]):ResourceChanges{
 const previous=new Map(before.map(item=>[item.id,item]));
 const next=new Map(after.map(item=>[item.id,item]));
 const items:Change[]=[];
 for(const [id,item] of previous)if(!next.has(id))items.push({id,before:item});
 for(const [id,item] of next)if(!equal(previous.get(id),item))items.push({id,before:previous.get(id),after:item});
 const order=after.filter(item=>previous.has(item.id)).map(item=>item.id);
 const changed=!equal(order,before.filter(item=>next.has(item.id)).map(item=>item.id));
 return {items,order:changed?after.map(item=>item.id):undefined,...(changed?{orderBefore:before.filter(item=>next.has(item.id)).map(item=>item.id)}:{})};
}

export function applyResourceChanges(current:Resource[],change:ResourceChanges){
 if(change.order){
  const {order,orderBefore:base}=change;
  const supplied=new Set(order);
  if(!Array.isArray(base)||new Set(base).size!==base.length||supplied.size!==order.length||base.some(id=>!supplied.has(id)))throw Error('请刷新资源后再排序，排序依据无效');
  const ids=new Set(base),existing=new Set(current.map(item=>item.id));
  const actual=current.filter(item=>ids.has(item.id)).map(item=>item.id);
  // A concurrent deletion is not an order edit; a newly inserted row keeps its own slot.
  const expected=base.filter(id=>existing.has(id)),requested=order.filter(id=>ids.has(id)&&existing.has(id));
  if(!equal(actual,expected)&&!equal(actual,requested))throw Error('请刷新资源后再排序，同组顺序已在其他窗口变更');
 }
 const result=new Map(current.map(item=>[item.id,item]));
 for(const {id,before,after} of change.items){
  const existing=result.get(id);
  if(!before){if(existing)throw Error('请刷新资源后再保存，资源已存在');if(after)result.set(id,after);continue}
  if(!after){
   if(existing&&!equal(existing,before))throw Error('请刷新资源后再删除，资源已变更');
   result.delete(id);continue;
  }
  if(!existing)throw Error('请刷新资源后再保存，资源已删除');
  const merged={...existing};
  for(const key of new Set([...Object.keys(before),...Object.keys(after)])){
   if(equal(before[key],after[key]))continue;
   if(!equal(existing[key],before[key])&&!equal(existing[key],after[key]))throw Error('请刷新资源后再保存，字段已在其他窗口变更');
   if(Object.hasOwn(after,key))merged[key]=after[key];else delete merged[key];
  }
  result.set(id,merged);
 }
 if(!change.order)return [...result.values()];
 const ids=change.order.filter(id=>result.has(id));
 const known=new Set(ids);let index=0;
 return [...result.values()].map(item=>known.has(item.id)?result.get(ids[index++])!:item);
}
