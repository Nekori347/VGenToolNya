export const helpCenterOrigin='https://help.vgen.co';
export const helpCenterMatches=[
 'https://help.vgen.co/hc/en-us',
 'https://help.vgen.co/hc/en-us/',
 'https://help.vgen.co/hc/en-us/articles/*',
 'https://help.vgen.co/hc/en-us/categories/*',
 'https://help.vgen.co/hc/en-us/sections/*',
 'https://help.vgen.co/hc/en-us/search*',
];
export function helpCenterPublicRoute(value:string){
 try{
  const url=new URL(value);
  if(url.origin!==helpCenterOrigin)return false;
  return /^\/hc\/en-us(?:\/?|\/(?:articles|sections|categories)\/\d+(?:-[^/]+)?\/?|\/search\/?)$/.test(url.pathname);
 }catch{return false;}
}
