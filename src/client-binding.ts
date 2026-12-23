import {applyResourceChanges,type ResourceChanges} from './resource-changes';
/** Profiles are public, but a cached profile never authorizes a chat. Only a fresh, verified pair does. */
type Client=Record<string,any>&{id:string};
export const publicProfileFields=['displayName','avatarURL','bannerURL','announcementMessage','announcementModified','lastServiceUpdate','lastPortfolioUpdate','serviceFetchFailed','portfolioFetchFailed','profileFetchedAt','refreshError'] as const;
const text=(v:unknown)=>typeof v==='string'?v.trim():'';
export const clientHandle=(v:Client)=>text(v.username||v.handle).replace(/^@/,'').toLowerCase();
const validID=(id:unknown)=>typeof id==='string'&&/^[-\w]{1,160}$/.test(id);
const revision=(c:Client)=>text(c.bindingRevision)||'legacy:'+c.id+':'+text(c.createdAt)+':'+clientHandle(c);
export function sameClientTarget(a:Client|undefined,b:Client|undefined){return !!a&&!!b&&a.id===b.id&&revision(a)===revision(b)&&clientHandle(a)===clientHandle(b)}
function matching(c:Client,p:any){return !!p&&p.row===c.id&&p.revision===revision(c)&&p.handle===clientHandle(c)&&validID(c.userID)&&p.userID===c.userID}
export function verifiedClient(c:Client){return matching(c,c.bindingProof)}
function uncached(c:Client){const res={...c};for(const k of publicProfileFields)delete res[k];delete res.bindingProof;return res}
function withNoteOrigin(c:Client){
 const o={...c};if(o.note&&!o.noteOriginHandle)o.noteOriginHandle=clientHandle(c);if(o.note&&!o.noteOwnerID&&validID(c.userID)&&!o.noteUnbound)o.noteOwnerID=c.userID;return o;
}
export function joinStoredClient(record:Client,cache:any){
 const row=withNoteOrigin(uncached(record));
 if(!matching(row,cache?.bindingProof))return row;
 for(const k of publicProfileFields)if(cache[k]!==undefined)row[k]=cache[k];row.bindingProof=cache.bindingProof;return row;
}
export function newImportedClient(record:Client){const row=withNoteOrigin(uncached(record));row.bindingRevision=crypto.randomUUID();if(!row.noteOwnerID)delete row.noteUnbound;return row}
export function retargetClient(old:Client,username:string){
 const row=withNoteOrigin(uncached(old));row.username=username;delete row.handle;delete row.url;delete row.userID;
 row.bindingRevision=crypto.randomUUID();return row;
}
export function withClientNote(c:Client,note:string){
 if(note===c.note)return c;return {...c,note,noteOriginHandle:clientHandle(c),noteOwnerID:verifiedClient(c)?c.userID:'',noteUnbound:!verifiedClient(c)};
}
export function visibleClientNote(c:Client){
 if(!c.note||!verifiedClient(c))return '';return c.noteOwnerID===c.userID?c.note:'';
}
/** The request row is captured before awaiting IO. Never accept a changed generation or shortcut to an imported ID. */
export function resolvedClient(current:Client|undefined,request:Client,profile:any,allowReplacement=false):Client|null{
 if(!sameClientTarget(current,request)||!current||!validID(profile?.userID)||!text(profile.username)||clientHandle({id:'',username:profile.username})!==clientHandle(request))return null;
 if(current.userID&&current.userID!==profile.userID&&!allowReplacement)return null;
 const row=withNoteOrigin(uncached(current));if(current.userID&&current.userID!==profile.userID)row.bindingRevision=crypto.randomUUID();row.userID=profile.userID;
 row.bindingProof={row:row.id,revision:revision(row),handle:clientHandle(row),userID:row.userID};
 for(const k of publicProfileFields)if(profile[k]!==undefined)row[k]=profile[k];
 if(row.note&&!row.noteOwnerID&&row.noteOriginHandle===clientHandle(row)&&row.noteUnbound===true&&!current.userID){row.noteOwnerID=row.userID;delete row.noteUnbound}
 return row;
}
// A positive contradiction is not an ordinary network failure. Keep the legacy ID as a candidate and the old note, not an executable binding.
export function unverifyConflict(c:Client,request:Client,profile:any){
 if(!verifiedClient(c)||!sameClientTarget(c,request)||!validID(profile?.userID)||profile.userID===c.userID||
    !text(profile.username)||clientHandle({id:'',username:profile.username})!==clientHandle(c))return null;
 const row=withNoteOrigin(uncached(c));row.bindingRevision=crypto.randomUUID();return row;
}
export function applyClientChanges(current:Client[],changes:ResourceChanges){
 const records=new Map(current.map(c=>[c.id,c]));
 for(const {id,before,after} of changes.items){
  const now=records.get(id);
  if(now&&before&&!sameClientTarget(now,before))throw Error('联系人绑定已更新，请刷新后重新选择。');
  if(after&&after.bindingProof&&!matching(after,after.bindingProof))throw Error('联系人资料已过期，请重新核验。');
  if(before&&after&&clientHandle(before)!==clientHandle(after)&&(revision(before)===revision(after)||after.bindingProof||after.userID))throw Error('更换联系人必须重新绑定。');
 }
 const renamed=new Map(changes.items.filter(x=>x.before&&x.after&&clientHandle(x.before)!==clientHandle(x.after)).map(x=>[x.id,x.after!]));
 return applyResourceChanges(current,changes).map(c=>{
  if(!renamed.has(c.id))return c;
  const cleaned=uncached(c);delete cleaned.userID;delete cleaned.url;delete cleaned.handle;return cleaned;
 });
}
