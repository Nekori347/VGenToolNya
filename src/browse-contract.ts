export const services='[class*="ServiceGridCard__GridCard"],[class*="ServiceListing__Container"]';
export const products='[class*="ProductListing__Container"],[class*="ProductCard__Container"]';
export const listings=services+','+products;
export function publicBrowsePath(path:string){
 return /^\/(?:(?:commission|shop)(?:\/[\w-]+)*|(?!(?:creator|dashboard|admin|settings|messages|orders|notifications|account|checkout|challenge|help|requests)(?:\/|$))[\w-]+(?:\/(?:shop|services|commissions))?)?\/?$/i.test(path);
}
export function detailKind(value:unknown){
 if(typeof value!=='string'||value.length>2048)return;
 try{
  const u=new URL(value);
  if(u.origin!=='https://vgen.co'||u.username||u.password||/%(?:2f|5c|00)/i.test(u.pathname))return;
  return /^\/[\w-]+\/(service|product)\/[^/]+\/[a-f\d]{8}(?:-[a-f\d]{4}){3}-[a-f\d]{12}\/?$/i.exec(u.pathname)?.[1] as 'service'|'product'|undefined;
 }catch{return}
}
export const licenseKeys=['personal','commercialContent','commercialMerchandising','custom'] as const;
export type CardFacts={minor?:number;currency?:string;off?:number;inquiry?:boolean;licenses:number[]};
export const askFacts='nya-browse-public-card',replyFacts='nya-browse-public-facts';

