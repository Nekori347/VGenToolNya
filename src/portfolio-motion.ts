type Position={node:HTMLElement;x:number;y:number};
export const gridSelector='[class*="portfolio__Container"] .masonryContainer';
const wrapper='[data-nya-order-card]';
const reduce=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;

export function readCardBoxes(grid:HTMLElement){
 const cards:{id:string;left:number;right:number;top:number;bottom:number}[]=[];
 for(const outer of grid.querySelectorAll<HTMLElement>('[role="listitem"]')){
  const id=outer.querySelector<HTMLElement>(':scope > '+wrapper)?.dataset.nyaOrderCard;
  if(!id)continue;
  const {left,right,top,bottom}=outer.getBoundingClientRect();
  cards.push({id,left,right,top,bottom});
 }
 return cards;
}

// Native listitem geometry is authoritative and never animated. Move only the card
// inside it, so interpolation cannot alter native hit testing or lane assignment.
export function animateMasonry(grid:HTMLElement){
 const tracks=new Map<HTMLElement,Animation>();
 let positions=new Map<string,Position>(),frame=0;
 function sample(){
  if(!grid.isConnected)return;
  const bounds=grid.getBoundingClientRect(),next=new Map<string,Position>(),moves:{node:HTMLElement;x:number;y:number}[]=[];
  const reduced=reduce();
  for(const node of grid.querySelectorAll<HTMLElement>('[role="listitem"] > '+wrapper)){
   const slot=node.parentElement.getBoundingClientRect(),id=node.dataset.nyaOrderCard;
   const at={node,x:slot.left-bounds.left,y:slot.top-bounds.top},old=positions.get(id);
   next.set(id,at);
   if(!old||old.node!==node||node.hasAttribute('data-nya-order-picked')||reduced||Math.hypot(at.x-old.x,at.y-old.y)<1)continue;
   const t=getComputedStyle(node).transform,d=t==='none'?null:new DOMMatrixReadOnly(t);
   moves.push({node,x:old.x+(d?.m41??0)-at.x,y:old.y+(d?.m42??0)-at.y});
  }
  positions=next;
  for(const {node,x,y} of moves){
   tracks.get(node)?.cancel();
   const animation=node.animate([{transform:'translate3d('+x+'px,'+y+'px,0)'},{transform:'none'}],{duration:190,easing:'cubic-bezier(.2,.78,.2,1)'});
   tracks.set(node,animation);
   animation.onfinish=()=>{if(tracks.get(node)===animation)tracks.delete(node)};
  }
  for(const [node,a] of tracks)if(!grid.contains(node)||node.hasAttribute('data-nya-order-picked')){a.cancel();tracks.delete(node)}
 }
 const schedule=()=>{if(!frame)frame=requestAnimationFrame(()=>{frame=0;sample()})};
 const observer=new MutationObserver(records=>{
  if(records.some(r=>r.type==='attributes'?(r.target as HTMLElement).getAttribute('role')==='listitem':(r.target as HTMLElement).parentElement===grid))schedule();
 });
 observer.observe(grid,{childList:true,subtree:true,attributes:true,attributeFilter:['style']});
 sample();
 return {sample,schedule,dispose(){observer.disconnect();cancelAnimationFrame(frame);for(const a of tracks.values())a.cancel()}};
}

export function liftCard(owner:HTMLElement,x:number,y:number){
 const card=owner.closest<HTMLElement>(wrapper);
 if(!card)return;
 const r=card.getBoundingClientRect(),outer=card.parentElement.getBoundingClientRect();
 const dx=x-r.left,dy=y-r.top;
 const layer=document.createElement('div');
 layer.dataset.nya='';layer.dataset.nyaOrderGhost='';layer.inert=true;
 layer.setAttribute('aria-hidden','true');
 layer.style.width=outer.width+'px';layer.style.height=outer.height+'px';
 const copy=card.cloneNode(true) as HTMLElement;
 delete copy.dataset.nyaOrderCard;
 delete copy.dataset.nyaOrderPicked;
 copy.querySelectorAll('[id]').forEach(n=>n.removeAttribute('id'));
 // Cosmetic clone only; never mount embedded documents or create a second player.
 copy.querySelectorAll('iframe,audio,object,embed').forEach(n=>n.remove());
 copy.querySelectorAll('video').forEach(node=>{
  if(!node.poster){node.remove();return}
  const poster=document.createElement('img');poster.className=node.className;
  poster.style.cssText=node.style.cssText;poster.src=node.poster;poster.alt='';node.replaceWith(poster);
 });
 layer.append(copy);
 function move(px:number,py:number){layer.style.transform='translate3d('+(px-dx)+'px,'+(py-dy)+'px,0)'}
 move(x,y);document.body.append(layer);
 return {move,dispose(){layer.remove()}};
}
