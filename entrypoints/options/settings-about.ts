import {refreshAboutAvatar} from '../../src/about-avatar';
import {buildLabel} from '../../src/build-info';
import {createActionIcon,labelIcon} from '../../src/icons';
import {ui} from '../../src/locale/ui-language';
import {el} from '../../src/ui';
import css from './settings-about.css?inline';
import {mountReleaseUpdate} from './settings-release-update';
import {mountReleaseRuntimeDiagnostics} from './settings-release-runtime';

const project='https://github.com/Nekori347/VGenToolNya';
const id='Nekori_Net';
const channels=[
 {name:'Bilibili',url:'https://space.bilibili.com/17409970',asset:'bilibili.png'},
 {name:'VGen',url:'https://vgen.co/Nekori_Net',asset:'vgen.png'},
 {name:'GitHub',url:'https://github.com/Nekori347',asset:'github.svg'},
];
const asset=(name:string)=>chrome.runtime.getURL('about/'+name);
const tr=(key:string)=>ui('about.'+key);
function external(parent:HTMLElement,url:string){
 const link=el('a','',parent);link.href=url;link.target='_blank';link.rel='noopener noreferrer';return link;
}
export function mountAboutSettings(host:HTMLElement){
 el('style',css,host);
 const view=el('div','',host);view.className='sf-about';
 const author=el('section','',view);author.className='sf-section';
 const identity=el('div','',author);identity.className='sf-about-identity';
 const profile=external(identity,channels[0].url);profile.className='sf-about-avatar-link';
 profile.setAttribute('aria-label',tr('bilibiliProfile'));
 const avatar=el('img','',profile);avatar.className='sf-about-avatar';avatar.alt='';avatar.src=asset('avatar.jpg');
 const refreshAvatar=refreshAboutAvatar(avatar);
 el('h2',id,identity).className='sf-about-name';
 const row=el('ul','',author);row.className='sf-about-platforms';
 for(const channel of channels){
  const item=el('li','',row),link=external(item,channel.url);link.className='sf-about-link';
  if(channel.name==='GitHub'){
   const logo=el('span','',link);logo.className='sf-about-brand-github';logo.setAttribute('aria-hidden','true');
   logo.style.setProperty('--sf-about-github','url("'+asset(channel.asset)+'")');
  }else{
   const mark=el('img','',link);mark.src=asset(channel.asset);mark.alt='';
  }
  el('span',channel.name,link);
 }
 const contact=el('section','',view);contact.className='sf-section';
 const issues=external(contact,project+'/issues');issues.className='sf-nav-row sf-about-issues';
 issues.append(createActionIcon(document,'chat'));
 const copy=el('span','',issues);copy.className='sf-action-copy';el('strong',tr('feedback'),copy);el('small',tr('feedbackDescription'),copy).className='sf-setting-description';
 issues.append(createActionIcon(document,'external'));
 const information=el('section','',view);information.className='sf-section';
 const header=el('div','',information);header.className='sf-about-identity';
 const manifest=chrome.runtime.getManifest();
 const logo=el('img','',header);logo.className='sf-about-product-logo';logo.alt='';logo.src=chrome.runtime.getURL('icons/icon-128.png');logo.width=48;logo.height=48;
 const headings=el('div','',header);
 el('h2',manifest.name,headings).className='sf-about-name';
 const version=el('p',manifest.version_name||buildLabel||manifest.version,headings);version.className='sf-about-version';
 el('p',tr('description'),information).className='sf-about-description';
 mountReleaseUpdate(information);
 const diagnostics=mountReleaseRuntimeDiagnostics(information);
 let openedDiagnostics=false;
 host.addEventListener('nya-release-update-show',()=>{
  information.dispatchEvent(new Event('nya-release-update-show'));
  void refreshAvatar();
  if(!openedDiagnostics){openedDiagnostics=true;void diagnostics.refresh();}
 });
 const repository=external(information,project);repository.className='sf-about-link sf-about-repository';
 labelIcon(repository,'archive',tr('repository'));repository.append(createActionIcon(document,'external'));
 el('p',tr('unofficial'),view).className='sf-about-legal';
}
