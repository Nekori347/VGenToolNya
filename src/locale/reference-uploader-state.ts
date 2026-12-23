import type {MessageDescriptor} from './resources';
// Native 421909 attachment row carries this domain owner across React portals;
// native 293553 supplies the menu choices to both desktop and mobile renderers.
const heading='Permanently archive this file?',warning='This cannot be undone.',scope='You and future customers will no longer be able to see or access this file. However, past customers will still be able to see the file as archived and access it indefinitely.';
const actions:Record<string,string>={'Download':'uploader.action.download','Open':'uploader.action.open','Rename':'uploader.action.rename','Manage versions':'uploader.action.manageVersions','Permanently archive':'uploader.action.permanentArchive','Delete':'uploader.action.delete'};
const archive:Record<string,string>={[heading]:'uploader.archive.heading',[warning]:'uploader.archive.warning',[scope]:'uploader.archive.scope','Permanently archive':'uploader.action.permanentArchive','Cancel':'actions.cancel'};
function hasArchiveFragment(value:any){
 const rows=value?.props?.children;
 return Array.isArray(rows)&&rows.length===4&&rows[0]?.type==='span'&&rows[0].props?.children===warning&&rows[1]?.type==='br'&&rows[2]?.type==='br'&&rows[3]?.type==='span'&&rows[3].props?.children===scope;
}
export function referenceUploaderState(role:string,source:string,parents:readonly any[]):MessageDescriptor|null{
 if(role==='reference-uploader-archive'){
  const native=parents.find(p=>p?.heading===heading&&p?.confirmButtonLabel==='Permanently archive'&&hasArchiveFragment(p?.subHeading));
  const id=Object.hasOwn(archive,source)?archive[source]:null;return native&&id?{messageId:id,expected:source}:null;
 }
 if(role!=='reference-uploader-menu'||!Object.hasOwn(actions,source))return null;
 const owner=parents.find(p=>p&&['FILE','LINK','CHARACTER_PROFILE'].includes(p.item?.type)&&Number.isInteger(p.index)&&p.index>=0&&typeof p.hasVersionHistory==='boolean'&&typeof p.removeItem==='function');
 if(!owner)return null;
 const menu=parents.find(p=>Array.isArray(p?.choices)&&p.choices.some((x:any)=>x?.label===source&&typeof x.onClick==='function'));
 if(!menu)return null;
 const allowed=source==='Rename'?typeof owner.makeOpenRenameModal==='function'&&owner.item.type!=='CHARACTER_PROFILE':
  source==='Manage versions'||source==='Permanently archive'?owner.hasVersionHistory:
  source==='Delete'?!owner.hasVersionHistory:
  !owner.hasVersionHistory&&(source==='Download'?owner.item.type==='FILE':owner.item.type!=='FILE');
 return allowed?{messageId:actions[source],expected:source}:null;
}
