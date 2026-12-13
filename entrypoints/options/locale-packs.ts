import type {Config} from '../../src/core';
import {el,button,rpc} from '../../src/ui';
import {setIcon} from '../../src/icons';
import {anchoredPopover} from '../../src/popover';
import {ui} from '../../src/locale/ui-language';
import {activePack,builtinPacks,installedLocalePacks,customChineseId,defaultPackId,englishPack,inspectPack,makeTemplate,packFileName,catalogRevision,type LocalePack} from '../../src/locale/packs';

export function languagePackManager(parent:HTMLElement,config:Config,changes:EventTarget,download:(name:string,value:unknown)=>void,making:HTMLElement=parent){
 const all=()=>installedLocalePacks(config.localePacks);
 const current=el('div','',parent);current.className='sf-packs-tools';
 const items=el('div','',parent);items.className='sf-pack-list';
 const tools=el('div','',parent);tools.className='sf-packs-tools';
 const maker=el('div','',making);maker.className='sf-packs-tools';
 const status=el('output','',parent);status.setAttribute('aria-live','polite');
 const exportPack=(pack:LocalePack)=>{
  const copy=Object.hasOwn(builtinPacks,pack.manifest.id)?{...pack,manifest:{...pack.manifest,id:'local.'+pack.manifest.locale+'.copy'}}:pack;
  download(packFileName(copy),copy);
 };
 button(current,ui('language.exportCurrent'),()=>exportPack(activePack(config)));
 const choose=el('select','',maker) as HTMLSelectElement;
 choose.setAttribute('aria-label',ui('language.templateSource'));
 button(maker,ui('language.template'),()=>{
  const template=makeTemplate(all()[choose.value]||englishPack);
  download(packFileName(template),template);
 });

 const file=el('input','',tools) as HTMLInputElement;
 file.type='file';file.accept='.json,application/json';file.hidden=true;
 const preview=el('div','',parent);preview.className='sf-pack-preview';
 let replacement='';
 button(tools,ui('language.import'),()=>{replacement='';file.click()});
 file.onchange=async()=>{
  preview.replaceChildren();
  try{
   const selected=file.files?.[0];if(!selected)return;
   if(selected.size>5_000_000)throw Error(ui('language.fileTooLarge'));
   const data=JSON.parse((await selected.text()).replace(/^\uFEFF/,''));
   if(replacement&&data?.manifest?.id!==replacement)throw Error(ui('language.idMismatch',{id:replacement}));
   const result=inspectPack(data);
   const m=data?.manifest;
   if(typeof m?.name==='string')el('h3',m.name+' · '+String(m.locale??'')+' · '+String(m.version??''),preview);
   const list=el('ul','',preview);
   el('li',ui('language.validMessages',{count:result.validMessages}),list);
   el('li',ui('language.missingMessages',{count:result.missingMessages}),list);
   el('li',ui('language.layoutOverrides',{count:result.validLayouts}),list);
   if(result.unknown.length)el('li',ui('language.unknown',{count:result.unknown.length}),list);
   if(Number.isInteger(m?.catalogRevision)&&m.catalogRevision!==catalogRevision)el('li',ui('language.revision',{revision:m.catalogRevision,current:catalogRevision}),list);
   if(result.errors.length){
    const details=el('details','',preview);details.open=true;
    el('summary',ui('language.errors',{count:result.errors.length}),details);
    for(const error of result.errors)el('p',error,details);
   }
   if(result.pack){
    const id=result.pack.manifest.id, exists=Object.hasOwn(config.localePacks,id);
    const actions=el('div','',preview);actions.className='sf-decision';
    button(actions,ui('common.cancel'),()=>preview.replaceChildren());
    button(actions,ui(exists?'common.replace':'common.install'),async()=>{
     await rpc('locale-pack',{action:'install',pack:result.pack,replace:exists});preview.replaceChildren();
     status.textContent=ui(exists?'language.replaced':'language.installedResult');
    }).className='sf-primary';
   }
  }catch(error){status.textContent=ui('language.readError',{error:error.message})}
  finally{replacement='';file.value=''}
 };
 const render=()=>{
  items.replaceChildren();
  const source=choose.value||englishPack.manifest.id;
  choose.replaceChildren();
  for(const [id,pack] of Object.entries(all())){
   el('option',id===englishPack.manifest.id?ui('language.englishReference'):pack.manifest.name,choose).value=id;
   const row=el('div','',items);row.className='sf-pack-row';
   const info=el('div','',row);el('strong',pack.manifest.name,info);
   el('small',[pack.manifest.locale,pack.manifest.version,ui(Object.hasOwn(builtinPacks,id)?'language.builtIn':'language.local')].join(' · '),info);
   if(config.activeLocalePack===id){const active=el('span',ui('language.active'),row);active.className='sf-pack-active'}
   const trigger=el('button','',row);setIcon(trigger,'more',ui('language.packActions',{name:pack.manifest.name}));
   const menu=anchoredPopover(trigger,row,trigger.title);
   trigger.onclick=()=>menu.open();
   const item=(label:string,action:()=>unknown)=>button(menu.panel,label,()=>{menu.close();return action()}).setAttribute('role','menuitem');
   item(ui('common.export'),()=>exportPack(pack));
   if(id===defaultPackId&&Object.hasOwn(config.localePacks,customChineseId))item(ui('language.restore'),async()=>{
    if(confirm(ui('language.restoreConfirm')))await rpc('locale-pack',{action:'restore'});
   });
   if(!Object.hasOwn(builtinPacks,id)){
    item(ui('common.replace'),()=>{replacement=id;file.click()});
    item(ui('common.remove'),async()=>{
     if(confirm(ui('language.removeConfirm',{name:pack.manifest.name})))await rpc('locale-pack',{action:'remove',id});
    });
   }
  }
  choose.value=Object.hasOwn(all(),source)?source:englishPack.manifest.id;
 };
 render();changes.addEventListener('change',render);
}
