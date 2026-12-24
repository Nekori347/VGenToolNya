import {ui,uiDate} from '../../src/locale/ui-language';
import {createActionIcon,labelIcon} from '../../src/icons';
import {el,rpc} from '../../src/ui';
import {releaseDownload,releasePage,releaseRepository} from '../../src/release-index';
import type {ReleaseStatus} from '../../src/release-update-worker';
import {appendSettingsSwitch} from './settings-switch';
import {mountReleaseInstaller} from './settings-release-installer';

const tr=(key:string,values:Record<string,string>={})=>ui('releaseUpdate.'+key,values);
function external(parent:HTMLElement,text:string,icon:string){
 const link=el('a','',parent) as HTMLAnchorElement;
 link.className='sf-about-link';link.target='_blank';link.rel='noopener noreferrer';
 labelIcon(link,icon,text);return link;
}
export function mountReleaseUpdate(parent:HTMLElement){
 const area=el('div','',parent) as HTMLElement;area.className='sf-release-update';area.hidden=true;
 const bar=el('div','',area);bar.className='sf-release-actions';
 const check=el('button','',bar) as HTMLButtonElement;
 check.className='sf-release-check';check.type='button';labelIcon(check,'refresh',tr('check'));
 const summary=el('span','',bar);summary.className='sf-release-status';summary.setAttribute('role','status');
 const auto=appendSettingsSwitch(area,tr('auto'),tr('autoDescription'));
 const available=el('div','',area);available.className='sf-release-available';available.hidden=true;
 const controls=el('div','',available);controls.className='sf-release-actions';
 const log=external(controls,tr('changelog'),'note');
 const download=external(controls,tr('download'),'download');
 const instruction=el('p',tr('install'),available);instruction.className='sf-note';
 const installer=mountReleaseInstaller(area);
 let last:ReleaseStatus|undefined,busy=false,epoch=0;
 let pendingReveal=false;
 function reveal(){
  pendingReveal=area.hidden;
  if(!pendingReveal)area.scrollIntoView({block:'start',behavior:'instant'});
 }
 area.addEventListener('nya-release-update-reveal',reveal);
 function render(state:ReleaseStatus){
  installer.sync(state);
  last=state;area.hidden=!state.supported;
  auto.input.checked=state.auto;
  const label=state.state==='available'&&state.available?tr('available',{version:state.available.tag.slice(1)}):
   state.state==='unsupported'?'':tr(state.state);
  summary.textContent=label;summary.toggleAttribute('data-failed',state.state==='failed');
  if(state.checkedAt)summary.title=tr('last',{date:uiDate(state.checkedAt)});
  else summary.removeAttribute('title');
  log.href=state.available?releasePage(state.available):releaseRepository+'/releases';
  download.hidden=!state.available;
  if(state.available)download.href=releaseDownload(state.available);else download.removeAttribute('href');
  instruction.hidden=!state.available;
  available.hidden=false;
  if(pendingReveal)reveal();
 }
 async function read(){
  const n=++epoch;try{const v=await rpc('release-update-status');if(n===epoch&&area.isConnected&&!busy)render(v)}catch{}
 }
 check.onclick=async event=>{
  if(!event.isTrusted||busy)return;
  busy=true;++epoch;check.disabled=true;auto.input.disabled=true;summary.textContent=tr('checking');
  try{render(await rpc('release-update-check'))}catch{summary.textContent=tr('failed')}
  finally{busy=false;check.disabled=false;auto.input.disabled=false}
 };
 auto.input.onchange=async event=>{
  if(!event.isTrusted||busy)return;
  busy=true;++epoch;auto.input.disabled=true;check.disabled=true;
  try{render(await rpc('release-update-auto',{enabled:auto.input.checked}))}
  catch{if(last)render(last);summary.textContent=tr('failed')}
  finally{busy=false;check.disabled=false;auto.input.disabled=false;void read()}
 };
 parent.addEventListener('nya-release-update-show',()=>void read());
 void read();
}
