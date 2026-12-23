import {hostFiber} from './react-source';
import type {MessageDescriptor} from './resources';

// Native workflow reducer 923353 seeds six distinct phase IDs. Added phases get
// a fresh generated ID; even a built-in phase can be renamed by an artist.
const defaults:Record<string,readonly [string,string,string]>={
 temp:['NEW','To-decide','phaseTodecide'],temp2:['NEW','Shortlist','phaseShortlist'],
 temp3:['READY','To-do','phaseTodo'],temp4:['PENDING','Waiting','phaseWaiting'],
 temp5:['PENDING','Reminded','phaseReminded'],temp6:['WIP','Working','phaseWorking']
};
type Phase={phaseID?:unknown;parentCommStatus?:unknown;name?:unknown;sortIndex?:unknown};
export function nativePhaseCaption(commission:any,p:any,source:string,menuIndex?:number):MessageDescriptor|null{
 if(!p||!Array.isArray(p.choices)||!p.choices.length||p.choices.length>256||!Array.isArray(commission?.workflow?.phases)||commission.workflow.phases.length>512)return null;
 const phases:Phase[]=commission.workflow.phases,selected=phases.find(x=>x?.phaseID===commission?.body?.phaseID && typeof x?.phaseID==='string');
 // Dropdown module maps sorted phases to label/mobileLabel only; a portal does
 // not expose IDs. Bind back to the uniquely matching native group, optionally
 // narrowed by its selected ID. Never infer authored-vs-built-in from names.
 const groups=new Map<string,Phase[]>();for(const phase of phases){
  if(!phase||typeof phase.parentCommStatus!=='string'||typeof phase.sortIndex!=='number')return null;
  if(selected&&phase.parentCommStatus!==selected.parentCommStatus)continue;
  const group=groups.get(phase.parentCommStatus)??[];group.push(phase);groups.set(phase.parentCommStatus,group);
 }
 const matches=[...groups.values()].filter(g=>g.length===p.choices.length&&g.sort((a,b)=>Number(a.sortIndex)-Number(b.sortIndex)).every((row,i)=>p.choices[i]?.label===row.name&&p.choices[i]?.mobileLabel==='Move to '+row.name));
 if(matches.length!==1)return null;const group=matches[0];const phase=menuIndex===undefined?(selected??group[0]):group[menuIndex];
 if(!phase||typeof phase.phaseID!=='string'||!Object.hasOwn(defaults,phase.phaseID)||phase.name!==source)return null;
 if(menuIndex===undefined&&p.label!==source)return null;
 const [status,name,key]=defaults[phase.phaseID];return phase.parentCommStatus===status&&source===name?{messageId:'commission.editor.'+key,expected:name}:null;
}
export function phaseForElement(e:Element,source:string):MessageDescriptor|null{
 let picker:any,commission:any;
 for(let f=hostFiber(e),n=0;f&&n<100;f=f.return,n++){
  const p=f.memoizedProps;if(!picker&&p?.variant==='accent-4-lightest-2'&&p.disableMobileOverlay===true&&p.dropdownPlacement==='bottom-start'&&p.dropdownOffsetRem===.75&&Array.isArray(p.choices))picker=p;
  if(picker&&!commission){
   const read=(store:any)=>{if(!commission&&typeof store?.getState==='function'&&typeof store?.subscribe==='function')commission=store.getState()?.commission};
   read(p?.value?.store);read(p?.store);for(let ctx=f.dependencies?.firstContext,i=0;!commission&&ctx&&i<12;ctx=ctx.next,i++)read(ctx.memoizedValue?.store);
  }
  if(picker&&commission)break;
 }
 const row=e.closest('.dropdownMenuItem');let index:number|undefined;
 if(row){const menu=row.closest('.dropdownMenu');if(!menu)return null;index=[...menu.querySelectorAll('.dropdownMenuItem')].indexOf(row);if(index<0)return null;}
 return nativePhaseCaption(commission,picker,source,index);
}
