import type {PortfolioSlot} from './portfolio-order';

export type CardBox={id:string;left:number;right:number;top:number;bottom:number};
type Cursor={x:number;y:number};
const inset=(value:number)=>Math.max(0,Math.min(1,value));
const phase=(card:CardBox,p:Cursor)=>{
 const u=inset((p.x-card.left)/Math.max(1,card.right-card.left));
 const v=inset((p.y-card.top)/Math.max(1,card.bottom-card.top));
 return (u-.5)*.46+(v-.5)*.54;
};
const slack=(card:CardBox,x:number,y:number)=>Math.hypot(Math.max(card.left-x,0,x-card.right),Math.max(card.top-y,0,y-card.bottom));
type Hit={cards:CardBox[];ids:readonly string[];source:string;point:Cursor;sinceChange:Cursor;previous?:PortfolioSlot;scrolling:boolean};
export function insertionSlot({cards,ids,source,point,sinceChange,previous,scrolling}:Hit):PortfolioSlot|undefined{
 let hit:CardBox,dist=9;
 const hole=cards.find(card=>card.id===source);
 const pen=hole&&slack(hole,point.x,point.y)===0;
 for(const card of cards){
  if(card.id===source)continue;
  const d=slack(card,point.x,point.y);
  if(d<dist&&(!pen||d===0)){hit=card;dist=d}
 }
 if(hit){
  const half=phase(hit,point);
  if(previous?.target===hit.id&&Math.abs(half)<.026)return previous;
  return {target:hit.id,side:half>=-1e-8?'after':'before'};
 }
 // The pointer can be over the vacated (hidden) source after native reflow.
 // Its current slot supplies an edge direction, never a target ID. Resolve
 // that edge to the closest visible native predecessor/successor instead.
 if(!pen||scrolling||!previous)return;
 const index=ids.indexOf(source);if(index<0)return;
 const movement=point.x-sinceChange.x+point.y-sinceChange.y;
 const half=phase(hole,point);
 const available=new Set(cards.map(card=>card.id));
 if(half<-.075&&movement<-7){
  const target=ids.slice(0,index).reverse().find(id=>available.has(id));
  if(target)return {target,side:'before'};
 }
 if(half>.075&&movement>7){
  const target=ids.slice(index+1).find(id=>available.has(id));
  if(target)return {target,side:'after'};
 }
}
