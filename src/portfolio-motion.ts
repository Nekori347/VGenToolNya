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
   if(!old||old.node!==node||reduced||Math.hypot(at.x-old.x,at.y-old.y)<1)continue;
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
  for(const [node,a] of tracks)if(!grid.contains(node)){a.cancel();tracks.delete(node)}
 }
 const schedule=()=>{if(!frame)frame=requestAnimationFrame(()=>{frame=0;sample()})};
 const observer=new MutationObserver(records=>{
  if(records.some(r=>r.type==='attributes'?(r.target as HTMLElement).getAttribute('role')==='listitem':(r.target as HTMLElement).parentElement===grid))schedule();
 });
 observer.observe(grid,{childList:true,subtree:true,attributes:true,attributeFilter:['style']});
 sample();
 return {sample,schedule,dispose(){observer.disconnect();cancelAnimationFrame(frame);for(const a of tracks.values())a.cancel()}};
}

// Keep only a bounded raster snapshot of already decoded media. No clones with
// live src/srcset, no new player, and no retained reference to a virtual card.
function thumbnail(card:HTMLElement){
 const face=document.createElement('span');
 face.dataset.nyaOrderThumb='';
 const tile=card.querySelector<HTMLElement>('.showcaseContainer');
 if(!tile)return face;
 const paint=getComputedStyle(tile);
 if(paint.backgroundImage.startsWith('linear-gradient('))face.style.backgroundImage=paint.backgroundImage;
 const media=tile.querySelector<HTMLImageElement|HTMLVideoElement>('img.showcaseMedia,video.showcaseMedia,.showcaseMedia img,.showcaseMedia video');
 if(!media||!media.getClientRects().length)return face;
 for(let n:HTMLElement=media;n&&n!==card;n=n.parentElement){
  const css=getComputedStyle(n);
  if(css.filter!=='none'||css.visibility!=='visible'||css.opacity==='0')return face;
 }
 const [w,h]=media instanceof HTMLImageElement?[media.naturalWidth,media.naturalHeight]:[media.videoWidth,media.videoHeight];
 if(!w||!h)return face;
 const canvas=document.createElement('canvas');canvas.width=192;canvas.height=192;
 const len=Math.min(w,h);
 try{
  const ctx=canvas.getContext('2d');if(!ctx)return face;
  ctx.drawImage(media,(w-len)/2,(h-len)/2,len,len,0,0,192,192);
  face.append(canvas);
 }catch{/* A media frame may be evicted during pointer-down. */}
 return face;
}

export function liftGroup(owner:HTMLElement,x:number,y:number,moving:ReadonlySet<string>){
 const source=owner.closest<HTMLElement>(wrapper),grid=owner.closest<HTMLElement>(gridSelector);
 if(!source||!grid)return;
 const layer=document.createElement('div'),marker=document.createElement('div');
 for(const el of [layer,marker]){el.dataset.nya='';el.inert=true;el.setAttribute('aria-hidden','true')}
 layer.dataset.nyaOrderGhost='';layer.dataset.nyaOrderGroup='';
 marker.dataset.nyaOrderInsertion='';marker.hidden=true;
 const fan=[thumbnail(source)];
 for(const tile of grid.querySelectorAll<HTMLElement>('[role="listitem"] > '+wrapper)){
  if(fan.length>=5)break;
  if(tile!==source&&moving.has(tile.dataset.nyaOrderCard))fan.push(thumbnail(tile));
 }
 const remaining=moving.size-fan.length;
 if(fan.length===1&&moving.size>1)fan.push(document.createElement('span'));
 fan.forEach((face,i)=>{
  const rank=Math.ceil(i/2)*(i%2?-1:1);
  face.dataset.nyaOrderThumb='';
  face.style.transform='translate('+rank*31+'px,'+Math.abs(rank)*5+'px) rotate('+rank*8+'deg)';
  face.style.zIndex=String(6-i);layer.append(face);
 });
 if(moving.size>1){const badge=document.createElement('span');badge.dataset.nyaOrderQuantity='';badge.textContent='\u00d7'+moving.size;layer.append(badge)}
 if(remaining){
  const tail=document.createElement('span');tail.dataset.nyaOrderRemaining='';tail.textContent='+'+remaining;layer.append(tail);
 }
 function move(px:number,py:number){
  const pad=fan.length>3?118:87;
  const left=Math.min(innerWidth-pad,Math.max(pad,px));
  const top=py+133>innerHeight?py-120:py+12;
  layer.style.transform='translate3d('+(left-46)+'px,'+top+'px,0)';
 }
 function indicate(slot:ReturnType<typeof import('./portfolio-geometry').insertionSlot>){
  marker.hidden=!slot;
  if(!slot)return;
  marker.dataset.nyaOrderInsertion=String(slot.gap);
  marker.style.transform='translate3d('+slot.x+'px,'+slot.top+'px,0)';
  marker.style.height=slot.height+'px';
 }
 move(x,y);document.body.append(marker,layer);
 return {move,indicate,dispose(){marker.remove();layer.remove()}};
}
