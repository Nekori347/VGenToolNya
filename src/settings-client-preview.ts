
import type {Config} from './core';
import {el} from './ui';
import {uiLabel} from './locale/ui-language';
import {setIcon} from './icons';
import {clientPanelLayoutCSS} from './client-manager-style';
export type ClientManagerOptions={
 sizes?:HTMLElement;
 enabled?:()=>boolean;
 label?:(key:string)=>string;
};

const CSS=`
.vgt-size-controls{min-width:0;margin:0;padding:0;border:0;display:grid;gap:15px}
.vgt-size-controls:disabled{opacity:.55}
.vgt-size-control{display:grid;gap:5px;min-width:0}
.vgt-size-control h3{margin:0;font-size:14px;font-weight:500}
.vgt-size-control p{margin:0;color:var(--sf-muted,var(--muted));font-size:12px}
.vgt-size-input{display:grid;grid-template-columns:minmax(0,1fr) minmax(70px,auto);align-items:center;gap:12px}
.vgt-size-input input[type=range]{min-width:0;width:100%;margin:0;accent-color:var(--nya-accent-text)}
.vgt-size-input input[type=number]{min-width:0;width:7.5ch;max-width:100%;margin:0;box-sizing:border-box;padding:5px 7px}
.vgt-size-unit{display:flex;align-items:center;gap:5px;color:var(--sf-muted,var(--muted));font-size:12px}
.vgt-size-preview{display:grid;gap:9px;margin:2px 0 0;padding:12px;border-radius:12px;background:var(--sf-subtle,var(--soft))}
.vgt-size-preview figcaption{font-size:12px;color:var(--sf-muted,var(--muted))}
.vgt-size-preview .vgt-panel{margin:0;max-inline-size:310px}
.vgt-size-preview .vgt-list{padding:0;overflow:hidden}
.vgt-size-preview .vgt-row{position:relative;display:flex;box-sizing:border-box;list-style:none;align-items:center;gap:8px;padding:0 8px}
.vgt-size-preview .vgt-avatar-chat{display:grid;place-items:center;flex:0 0 28px;width:28px;height:28px;padding:0;border-radius:8px;color:var(--vgt-text);background:var(--sf-selected,var(--hover))}
.vgt-size-preview .vgt-avatar-chat svg{width:15px;height:15px}
.vgt-size-preview .vgt-client-text{display:flex;min-width:0;flex:1;flex-direction:column}
.vgt-size-preview .vgt-client-identity{display:flex;min-width:0}
.vgt-size-preview .vgt-client-name,.vgt-size-preview .vgt-client-hint{min-width:0;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}
`;

export function clientSizeEditor(parent:HTMLElement,cfg:Config,save:()=>Promise<void>,options:ClientManagerOptions){
 const label=(key:string,copy:string)=>options.label?.(key)||uiLabel(copy);
 el('style',clientPanelLayoutCSS+CSS,parent);
 const controls=el('fieldset','',parent) as HTMLFieldSetElement;
 controls.className='vgt-size-controls';
 const names=[
  ['minHeight','列表最大高度','侧栏空间不足时自动适配可用高度。',120,520,10],
  ['rowHeight','名片高度','调整侧栏每张常用用户名片的高度。',42,88,2],
 ] as const;
 const reads:Array<()=>void>=[];
 const updatePreview=(rowHeight=cfg.clientsSettings.rowHeight,maxHeight=cfg.clientsSettings.minHeight)=>{
  card.style.setProperty('--vgt-row-height',rowHeight+'px');
  card.style.setProperty('--nya-clients-list-max',maxHeight+'px');
 };
 const saveStatus=el('output','') as HTMLOutputElement;
 saveStatus.setAttribute('aria-live','polite');
 for(const [key,caption,hint,min,max,step] of names){
  const block=el('div','',controls);block.className='vgt-size-control';
  const name=label('item.'+key,caption);el('h3',name,block);
  const help=el('p',label('desc.'+key,hint),block);help.id='vgt-size-'+key+'-help';
  const inputRow=el('div','',block);inputRow.className='vgt-size-input';
  const range=el('input','',inputRow) as HTMLInputElement;range.type='range';
  range.min=String(min);range.max=String(max);range.step=String(step);
  range.setAttribute('aria-label',name);range.setAttribute('aria-describedby',help.id);
  const unit=el('label','',inputRow);unit.className='vgt-size-unit';
  const number=el('input','',unit) as HTMLInputElement;number.type='number';
  number.min=String(min);number.max=String(max);number.step='1';number.required=true;
  number.setAttribute('aria-label',name+' (px)');number.setAttribute('aria-describedby',help.id);
  el('span','px',unit).setAttribute('aria-hidden','true');
  const assign=(value:number)=>{range.value=number.value=String(value)};
  const refresh=()=>assign(cfg.clientsSettings[key]);reads.push(refresh);
  const preview=(value:number)=>updatePreview(key==='rowHeight'?value:cfg.clientsSettings.rowHeight,key==='minHeight'?value:cfg.clientsSettings.minHeight);
  let writing=false;
  const commit=async(value:number)=>{
   if(controls.disabled||writing||!Number.isFinite(value)){refresh();return}
   const next=Math.min(max,Math.max(min,Math.round(value))),previous=cfg.clientsSettings[key];
   assign(next);preview(next);
   if(previous===next)return;
   writing=true;
   const old=cfg.clientsSettings;const edited={...old,[key]:next};
   cfg.clientsSettings=edited;
   try{await save();saveStatus.textContent=''}
   catch(error){if(cfg.clientsSettings===edited)cfg.clientsSettings=old;saveStatus.textContent=String(error instanceof Error?error.message:error)}
   finally{writing=false;saveStatus.hidden=!saveStatus.textContent;refresh();updatePreview()}
  };
  range.oninput=()=>{number.value=range.value;preview(range.valueAsNumber)};
  range.onchange=()=>void commit(range.valueAsNumber);
  number.oninput=()=>{if(number.validity.valid)preview(number.valueAsNumber)};
  number.onchange=()=>void commit(number.valueAsNumber);
 }
 const figure=el('figure','',controls);figure.className='vgt-size-preview';
 const demoName=label('previewClientName','示例用户'),demoNote=label('previewClientNote','常用访问的备注');
 el('figcaption',label('previewClient','名片预览'),figure);
 const card=el('div','',figure);card.className='vgt-panel';
 const list=el('ul','',card);list.className='vgt-list';
 const row=el('li','',list);row.className='vgt-row';
 const avatar=el('span','',row);avatar.className='vgt-avatar-chat';setIcon(avatar,'chat','');avatar.setAttribute('aria-hidden','true');
 const content=el('span','',row);content.className='vgt-client-text';
 const identity=el('span','',content);identity.className='vgt-client-identity';
 el('span',demoName,identity).className='vgt-client-name';el('span','@Sample',identity).className='vgt-client-handle';
 el('span',demoNote,content).className='vgt-client-hint';
 controls.append(saveStatus);saveStatus.hidden=true;
 return ()=>{
  controls.disabled=options.enabled?!options.enabled():false;
  for(const read of reads)read();
  updatePreview();
 };
}

