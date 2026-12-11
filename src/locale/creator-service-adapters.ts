import type {Adapter} from './adapters';
import type {MessageDescriptor} from './resources';

const services='[class*="ServicesScreen__Container"]';
const tabSet='[class*="FilterScrollTabs__Container"]';
const section='[class*="FilterScrollTabsSection__Container"]';
const heading=':scope > .headingGroup';
const rail=':scope > .filterMenuContainer > .filterMenu > ul.filterMenuLinks > li.filterMenuLink > a[href^="#"]';
const controls=':scope > .headingContents > [class*="CategoryHeadingContents__Container"]';
const folder='creator.services.folder.';
const prefix='creator-service-folder-';
const exactEmpty='Default folder: cannot delete; hidden on profile if left empty';
const exactDefault='Default folder: cannot delete';

export const creatorServiceAdapters:Adapter[]=[{
 id:'creator-service-folder-labels',
 roots:services+' .scrollableContainer > '+tabSet,
 source:'VGen modules 347582 & 999089; dashboard category role proved by native HeadingContents controls.',
 slots:[
  {selector:'.sections '+section+' > .headingGroup > .sectionTitleGroup > h2.sectionTitle > .sectionTitleText',state:prefix+'heading',layout:'heading'},
  {selector:'.sections '+section+' > .headingGroup > .sectionTitleGroup > p.sectionDescription',state:prefix+'description',layout:'description'},
  {selector:rail,state:prefix+'jump',layout:'navigation'},
 ],
}];

function isOriginalHash(link:Element,identity:string){
 const hash=link.getAttribute('href');
 if(!hash?.startsWith('#'))return false;
 const value=hash.slice(1);
 if(value===identity)return true;
 try{return decodeURIComponent(value)===identity}catch{return false}
}
function jumpSection(link:Element){
 const tabs=link.closest(tabSet);
 if(!tabs)return;
 const sections=tabs.querySelector(':scope > .sections');
 if(!sections)return;
 const items=[...sections.querySelectorAll(section)].filter(e=>e.closest('.sections')===sections);
 const links=[...tabs.querySelectorAll(rail)];
 const index=links.indexOf(link);
 // This native component builds the anchor and section in the same loop.
 // Validate the complete hash sequence before using its positional identity.
 if(index<0||links.length!==items.length||!items.every((e,i)=>{
  const target=e.querySelector(':scope > .sectionLink[id]');
  return !!target&&isOriginalHash(links[i],target.id);
 }))return;
 return items[index];
}
export function resolveCreatorServiceMessage(role:string,element:Element,original:string):MessageDescriptor|null{
 if(!role.startsWith(prefix)||!/^\/creator\/commissions\/services\/?$/.test(location.pathname))return null;
 if(!element.closest(services))return null;
 const part=role.slice(prefix.length),ownSection=part==='jump'?jumpSection(element):element.closest(section);
 const group=ownSection?.querySelector(heading);
 const actions=group?.querySelector(controls);
 if(!actions?.querySelector(':scope > .dragIcon')||actions.querySelector('.editButton,.editIcon,.deleteIcon'))return null;
 const isDefault=!!actions.querySelector(':scope > .newItemButton');
 const isCustom=!!actions.querySelector(':scope > [class*="Switch__Container"] > input[type="checkbox"]');
 if(isDefault===isCustom)return null;
 const text=original.trim();
 let key='';
 if(part==='description'&&isDefault)key=text===exactEmpty?'defaultEmpty':text===exactDefault?'default':'';
 if(part==='heading'||part==='jump')key=isDefault&&text==='Other'?'other':isCustom&&text==='Custom Inquiries'?'customInquiries':'';
 return key?{messageId:folder+key,expected:text}:null;
}
