export function safeWorkLink(value:unknown):string{
 if(typeof value!=='string')return '';
 try{
  const url=new URL(value);
  return ['http:','https:','mailto:'].includes(url.protocol)?value:'';
 }catch{return ''}
}
type SlateNode={type?:string;text?:string;children?:SlateNode[];url?:unknown;[key:string]:unknown};
export function safeWorkDocument(nodes:SlateNode[]):SlateNode[]{
 function node(value:SlateNode,depth:number):SlateNode[]{
  if(depth>60||!value||typeof value!=='object'||Array.isArray(value))return [];
  if(typeof value.text==='string')return [value];
  if(!Array.isArray(value.children))return [];
  const children=value.children.flatMap(n=>node(n,depth+1));
  if(value.type==='link'&&!safeWorkLink(value.url))return children.length?children:[{text:''}];
  return [{...value,children:children.length?children:[{text:''}]}];
 }
 return nodes.flatMap(n=>node(n,0));
}
