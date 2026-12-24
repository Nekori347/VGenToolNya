import {fontStack,type LocalePack} from './packs';
import type {DisplayMode,LayoutMode,LayoutOptions} from './contracts';
import {structuralComponents} from './contracts';

const properties:Record<string,string>={inlineSize:'inline-size',minInlineSize:'min-inline-size',maxInlineSize:'max-inline-size',blockSize:'block-size',minBlockSize:'min-block-size',maxBlockSize:'max-block-size',paddingInline:'padding-inline',paddingBlock:'padding-block',gap:'gap',lineHeight:'line-height',whiteSpace:'white-space',overflowWrap:'overflow-wrap',textAlign:'text-align'};
const textProperties=new Set(['fontScale','lineHeight','whiteSpace','overflowWrap','textAlign']);
const structuralSelectors:Record<keyof typeof structuralComponents,string>={
 'workflow.statusBar':'[class*="WorkflowEditForm__Container"] :is(.new,.waitlist,.pending,.ready,.wip).bar',
 'workflow.newWaitlistRow':'[class*="WorkflowEditForm__Container"] [class*="WorkflowEditForm__NewAndWaitlistBar"]',
 'commission.summaryRow':'[class*="CommissionModal__Container"] .commissionSideColumn .infoTextGroup',
 'commission.tableDate':'[class*="CommissionScreen__Container"] :is(.tableListData:has(>.dateTime),.dateTime)',
 'announcement.dialogHeader':'[class*="AnnouncementModal__Container"] [class*="ModalHeader"]',
 'chat.listFilters':'[class*="ChatChannelList__Container"] .notificationCategoryFilters :is([class*="SwipeableBar__OuterContainer"],[class*="SwipeableBar__Container"],[class*="SwipeableBar__InnerContainer"])',
 'chat.listFilterButton':'[class*="ChatChannelList__Container"] .notificationCategoryFilters .filterMenuLink:has([data-nya-i18n])',
};
export function packLayoutTarget(element:Element,policy:string){
 return ['action','compactBadge','status','navigation','menu'].includes(policy)?element.closest('button,a,[role=menuitem],[class*="Badge__Container"]')||element:element;
}
function declarations(options:LayoutOptions){
 return Object.entries(options).flatMap(([key,value])=>{
  if(key==='fontScale')return ['font-size:'+Number(value)*100+'% !important'];
  return properties[key]?[properties[key]+':'+value+' !important']:[];
 }).join(';');
}
export function packStyles(pack:LocalePack,mode:DisplayMode){
 if(mode==='original')return '';
 const native=pack.typography.native,secondary=pack.typography.secondary;
 const font=(role:LocalePack['typography']['native'],includeScale:boolean)=>[
  fontStack(role)&&'font-family:'+fontStack(role)+' !important',
  role?.synthesis&&'font-synthesis:'+role.synthesis+' !important',
  role?.lineHeight&&'line-height:'+role.lineHeight,includeScale&&role?.scale&&'font-size:'+role.scale*100+'%',
 ].filter(Boolean).join(';');
 let css=mode==='localized'?'[data-nya-pack-text],select:has(>option:checked[data-nya-pack-text]),[data-nya-pack-placeholder]::placeholder{'+font(native,true)+';direction:'+pack.manifest.direction+';unicode-bidi:isolate}':'';
 if(mode==='bilingual')css+='[data-nya-i18n]{'+font(secondary,false)+';direction:'+pack.manifest.direction+';unicode-bidi:isolate}';
 for(const [id,layout] of Object.entries(pack.layout)){
  const options=layout[mode];if(!options)continue;
  const structural=structuralSelectors[id];
  const selector=structural||'[data-nya-pack-layout~="'+id+'"]';
  const geometry=structural?options:Object.fromEntries(Object.entries(options).filter(([key])=>!textProperties.has(key)));
  const style=declarations(geometry);
  if(style)css+=selector+'{'+style+'}';
  if(!structural){
   const slot=declarations(Object.fromEntries(Object.entries(options).filter(([key])=>textProperties.has(key))));
   if(slot)css+='[data-nya-pack-slot~="'+id+'"]{'+slot+(options.whiteSpace==='normal'?';min-inline-size:0;max-inline-size:100%':'')+'}';
  }
  if(!structural&&options.displayMode&&options.displayMode!=='auto'){
   const method=options.displayMode;
   css+=selector+' [data-nya-rich-caption],'+selector+'[data-nya-rich-caption]{display:'+(method==='inline'?'inline':'block')+'}';
  }
 }
 return css;
}
export function packComponentLayout(pack:LocalePack,id:string,mode:LayoutMode){return pack.layout[id]?.[mode]}
export function structureAt(element:Element){return Object.entries(structuralSelectors).find(([,selector])=>element.closest(selector))?.[0]}
