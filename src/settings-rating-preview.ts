import type {Config} from './core';
import {el} from './ui';
import {ui,uiNumber} from './locale/ui-language';
import {setIcon} from './icons';
import {clientRating,clientRatingThresholds,toneFor} from './client-review-data';
import {clientRatingCSS} from './client-review-signals';
import {userCopyActions,userCopyCSS} from './user-copy';
import {protectOwnUI} from './locale/isolation';

const ratingPreviewCSS=`
[data-nya-rating-preview]{--theme-BLACK:var(--sf-text);--theme-BLACK-LIGHTER:var(--sf-muted);min-inline-size:0;display:grid;gap:10px;margin-block:0 7px}
[data-nya-rating-preview] .rating-tabs,[data-nya-rating-preview] .rating-legend{display:flex;flex-wrap:wrap;gap:5px}
[data-nya-rating-preview] :is(.rating-tabs,.rating-legend) button{border:1px solid var(--sf-rule);border-radius:999px;background:transparent;color:var(--sf-muted);padding:5px 9px;cursor:pointer;font:inherit;font-size:12px}
[data-nya-rating-preview] :is(.rating-tabs,.rating-legend) button[aria-pressed=true]{background:var(--sf-selected);color:var(--sf-text);border-color:transparent;font-weight:600}
[data-nya-rating-preview] .rating-key{white-space:nowrap;display:flex;align-items:center;gap:5px}
[data-nya-rating-preview] .rating-swatch{inline-size:10px;block-size:10px;flex:none;border-radius:50%;background:var(--nya-rating,var(--sf-muted))}
[data-nya-rating-preview] .rating-label{font-size:12px;color:var(--sf-muted)}
[data-nya-rating-preview] .rating-stage{min-block-size:118px;min-inline-size:0;color:var(--sf-text);background:var(--sf-surface)}
[data-nya-rating-preview] :is(.userInfoGroup,.preview-chat-header,.preview-user-details){padding:14px 15px;box-sizing:border-box;background:var(--sf-surface);border:1px solid var(--sf-rule);border-radius:14px;min-inline-size:0}
[data-nya-rating-preview] .preview-chat-header{min-block-size:59px;display:flex;align-items:center;flex-wrap:wrap;gap:12px}
[data-nya-rating-preview] .preview-chat-header>.contentGroup{display:flex;align-items:center;gap:2px;min-inline-size:0}
[data-nya-rating-preview] .preview-user-details h4{margin:1px 0 11px;font-size:13px}
[data-nya-rating-preview] .userDetailsContainer,[data-nya-rating-preview] .userDetails,[data-nya-rating-preview] .userInfoLinkContainer{display:flex;min-inline-size:0;align-items:center;gap:8px}
[data-nya-rating-preview] .userText{display:grid;min-inline-size:0;overflow-wrap:anywhere;line-height:1.25}
[data-nya-rating-preview] .preview-avatar{display:grid;place-items:center;flex:none;inline-size:36px;block-size:36px;border-radius:50%;background:linear-gradient(145deg,#bd83a5,#69669d);color:white}
[data-nya-rating-preview] .userText small{color:var(--sf-muted);font-size:11px}
[data-nya-rating-preview] .reviewStatsContainer{display:flex;align-items:center;justify-content:space-between;gap:6px 10px;flex-wrap:wrap;margin-block:10px 0;font-size:12px}
[data-nya-rating-preview] .clientReviewStats{display:flex;align-items:center;gap:6px}
[data-nya-rating-preview] .clientReviewStats small{color:var(--sf-muted)}
[data-nya-rating-preview] .rating-card-review{background:var(--sf-field);border-radius:10px;padding:7px 10px;margin-block-start:9px;font-size:12px}
[data-nya-rating-preview] .preview-search{border-radius:999px;display:flex;align-items:center;gap:5px;padding:6px 10px;background:var(--sf-field);color:var(--sf-muted);font-size:12px}
`;

export function mountClientReviewPreview(parent:HTMLElement,config:Config,changes:EventTarget){
 const format=(key:string,values:Record<string,string|number>={})=>ui('options58.preview.'+key,values);
 el('style',clientRatingCSS+userCopyCSS+ratingPreviewCSS,parent);
 const preview=protectOwnUI(el('div','',parent) as HTMLElement);preview.dataset.nyaRatingPreview='';
 const locations=el('div','',preview);locations.className='rating-tabs';locations.setAttribute('role','group');locations.setAttribute('aria-label',format('ratingLocations'));
 const stage=el('div','',preview);stage.className='rating-stage';
 el('span',format('ratingGuide'),preview).className='rating-label';
 const legend=el('div','',preview);legend.className='rating-legend';legend.setAttribute('role','group');legend.setAttribute('aria-label',format('ratingGuide'));
 const modes=['order','header','right'] as const;let where:typeof modes[number]='order';
 const cases=[...clientRatingThresholds.map((row,index)=>({percent:row.min,min:row.min,max:clientRatingThresholds[index+1]?.min,count:20,tone:row.tone})),{percent:0,min:0,max:0,count:0,tone:''}];
 let chosen=cases.length-2;
 const tabs=modes.map(id=>{
  const tab=el('button',format(id),locations) as HTMLButtonElement;tab.type='button';tab.onclick=()=>{where=id;paint()};return tab;
 });
 const chips=cases.map((item,index)=>{
  const b=el('button','',legend) as HTMLButtonElement;b.type='button';b.className='rating-key';
  const swatch=el('span','',b) as HTMLElement;swatch.className='rating-swatch';
  if(item.tone)swatch.dataset.nyaClientTone=item.tone;
  const range=item.count===0?format('anyNone'):item.max===undefined?item.min+'%':item.min+'–<'+item.max+'%';
  el('span',range,b);b.title=item.count?format(item.tone)+' · '+range:range;
  b.onclick=()=>{chosen=index;paint()};return {b,swatch};
 });
 function mark(node:HTMLElement,kind:string,tone:string,dark:boolean){
  if(config.clientReviewSignals&&tone){node.dataset.nyaClientRating=kind;node.dataset.nyaClientTone=tone;node.toggleAttribute('data-nya-client-dark',dark)}
 }
 function paint(){
  const selected=cases[chosen],kind=where;
  const root=parent.getRootNode();
  const dark=root instanceof ShadowRoot&&root.host.hasAttribute('data-dark');
  for(const [i,item] of tabs.entries())item.setAttribute('aria-pressed',String(modes[i]===kind));
  for(const [i,{b,swatch}] of chips.entries()){b.setAttribute('aria-pressed',String(i===chosen));swatch.toggleAttribute('data-nya-client-dark',dark)}
  const rating=clientRating({userID:'sample',clientReviewStats:{totalReviews:selected.count,percentagePositive:selected.percent}});
  const tone=rating?toneFor(rating.percent):'';
  stage.replaceChildren();preview.dataset.location=kind;
  const shell=el('div','',stage) as HTMLElement;shell.className=kind==='order'?'userInfoGroup':kind==='header'?'ChatModalHeader__Container preview-chat-header':'ChatModalInfoPanelUserDetails__Container preview-user-details';
  mark(shell,kind,tone,dark);
  if(kind==='right')el('h4',format('right'),shell);
  const identity=el('div','',shell) as HTMLElement;identity.className=kind==='header'?'contentGroup':'userDetailsContainer';
  const account=el('div','',identity);account.className=kind==='header'?'userInfoLinkContainer':'userDetails';
  const avatar=el('span','',account);avatar.className='preview-avatar';setIcon(avatar,'person','');avatar.setAttribute('aria-hidden','true');
  const text=el('span','',account);text.className='userText';el('strong',format('client'),text);el('small','@sample_client',text);
  if(config.userInfoCopy&&kind!=='right'){
   const copy=el('span','',identity);copy.dataset.nyaUserCopy='';
   for(const [id,icon] of userCopyActions){const glyph=el('span','',copy);setIcon(glyph,icon,format(id));glyph.style.cssText='width:18px;height:18px;display:grid;place-items:center'}
  }
  if(kind==='header'){
   const search=el('span','',shell);search.className='preview-search';const glyph=el('span','',search);setIcon(glyph,'search','');el('span',format('search'),search);
   const align=()=>{const rect=identity.getBoundingClientRect(),box=shell.getBoundingClientRect();if(rect.width>0){shell.style.setProperty('--nya-client-line-x',rect.left-box.left-1+'px');shell.style.setProperty('--nya-client-line-w',rect.width+'px')}};
   align();new ResizeObserver((_,observer)=>{if(!shell.isConnected)observer.disconnect();else align()}).observe(identity);
   return;
  }
  if(!rating){el('p',format('anyNone'),shell).className='rating-label';return}
  const cluster=el('div','',shell);cluster.className='reviewStatsContainer';
  const rate=el('span','',cluster) as HTMLElement;rate.className='clientReviewStats';mark(rate,'rate',tone,dark);
  const thumb=el('span','',rate);thumb.className='clientReviewStatsIcon';setIcon(thumb,'thumb-up','');thumb.setAttribute('aria-hidden','true');
  el('strong',uiNumber(rating.percent/100,{style:'percent'}),rate).className='clientReviewsPercent';
  el('small',format('count',{count:rating.count}),rate);
  el('strong',format('all')+' →',cluster);
  if(kind==='order')el('div',rating.percent===100?format('examplePositive'):format('exampleFeedback'),shell).className='rating-card-review';
 }
 changes.addEventListener('change',paint);paint();
}

