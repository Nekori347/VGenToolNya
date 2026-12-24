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

type Hit={cards:CardBox[];positions:ReadonlyMap<string,number>;point:Cursor;previous?:PortfolioSlot};
// Only the gap number in the remaining authoritative order identifies a drop.
// Two adjacent edges share a marker even when their native lanes differ.
export function insertionSlot({cards,positions,point,previous}:Hit){
 let hit:CardBox,dist=Infinity;
 const visible=new Map<number,CardBox>();
 for(const card of cards){
  const rank=positions.get(card.id);
  if(rank===undefined||visible.has(rank))return; // old projection / recycled cell
  if(card.right<=card.left||card.bottom<=card.top)continue;
  visible.set(rank,card);
  const d=slack(card,point.x,point.y);
  if(d<dist){hit=card;dist=d}
 }
 if(!hit||dist>Math.min(36,Math.max(14,(hit.right-hit.left)*.13)))return;
 const index=positions.get(hit.id),half=phase(hit,point);
 // A narrow seam resolves horizontally even if its neighbours have different heights.
 let gap=point.x<=hit.left+10?index:point.x>=hit.right-10?index+1:
  Math.abs(half)<.045&&(previous===index||previous===index+1)?previous:index+Number(half>=0);
 if(dist>0&&previous!==undefined&&gap!==previous){
  const prior=[visible.get(previous),visible.get(previous-1)].filter(Boolean);
  if(prior.some(c=>slack(c,point.x,point.y)<=dist+4&&
    (c===visible.get(previous)?point.x<=c.left+10:point.x>=c.right-10)))gap=previous;
 }
 const right=visible.get(gap),left=visible.get(gap-1);
 if(!right&&!left)return;
 // Prefer the successor's leading edge; share the midpoint for aligned neighbours.
 const box=right??left;
 let x=right?right.left-4:left.right+1;
 if(left&&right&&right.left>=left.right&&right.left-left.right<=40&&Math.min(left.bottom,right.bottom)>Math.max(left.top,right.top)){
  x=(left.right+right.left)/2-2;
 }
 return {gap,x,top:box.top+3,height:Math.max(12,box.bottom-box.top-6)};
}
