import {freshAt,CONTACT_IDENTITY_TTL_MS,PROFILE_CACHE_MS,PROFILE_RETRY_MS} from './client-profile';
import {applyResourceChanges,type ResourceChanges} from './resource-changes';
/** Profiles are public, but a cached profile never authorizes a chat. Only a fresh, verified pair does. */
type Client=Record<string,any>&{id:string};
export const publicProfileFields=['displayName','avatarURL','bannerURL','announcementMessage','announcementModified','lastServiceUpdate','lastPortfolioUpdate','serviceFetchFailed','portfolioFetchFailed','profileFetchedAt','identityVerifiedAt','profileRetryAt','refreshError'] as const;
const text=(v:unknown)=>typeof v==='string'?v.trim():'';
export const clientHandle=(v:Client)=>text(v.username||v.handle).replace(/^@/,'').toLowerCase();
const validID=(id:unknown)=>typeof id==='string'&&/^[-\w]{1,160}$/.test(id);
const revision=(c:Client)=>text(c.bindingRevision)||'legacy:'+c.id+':'+text(c.createdAt)+':'+clientHandle(c);
export function sameClientTarget(a:Client|undefined,b:Client|undefined){return !!a&&!!b&&a.id===b.id&&revision(a)===revision(b)&&clientHandle(a)===clientHandle(b)}
function matching(c:Client,p:any){return !!p&&p.row===c.id&&p.revision===revision(c)&&p.handle===clientHandle(c)&&validID(c.userID)&&p.userID===c.userID}
export function verifiedClient(c:Client){return matching(c,c.bindingProof)}
/** Historical ownership is not permission to open a chat. Older caches have no identity timestamp; recheck once. */
export function currentClientIdentity(c:Client,now=Date.now()){return verifiedClient(c)&&freshAt(c.identityVerifiedAt,now,CONTACT_IDENTITY_TTL_MS)}
export function shouldRefreshProfile(c:Client,now=Date.now()){
 if(!verifiedClient(c)||freshAt(c.profileFetchedAt,now,PROFILE_CACHE_MS))return false;
 return !(typeof c.profileRetryAt==='number'&&c.profileRetryAt>now&&c.profileRetryAt<=now+PROFILE_RETRY_MS);
}
export function failedProfileRefresh(c:Client,request:Client,error:unknown,now=Date.now()){
 if(!sameClientTarget(c,request)||!verifiedClient(c)||c.identityVerifiedAt!==request.identityVerifiedAt)return c;
 return {...c,refreshError:String(error instanceof Error?error.message:error),profileRetryAt:now+PROFILE_RETRY_MS};
}
function uncached(c:Client){const res={...c};for(const k of publicProfileFields)delete res[k];delete res.bindingProof;return res}
function withNoteOrigin(c:Client){
 const o={...c};if(o.note&&!o.noteOriginHandle)o.noteOriginHandle=clientHandle(c);if(o.note&&!o.noteOwnerID&&validID(c.userID)&&!o.noteUnbound)o.noteOwnerID=c.userID;return o;
}
export function joinStoredClient(record:Client,cache:any){
 const row=withNoteOrigin(uncached(record));
 if(!matching(row,cache?.bindingProof))return row;
 for(const k of publicProfileFields)if(cache[k]!==undefined)row[k]=cache[k];row.bindingProof=cache.bindingProof;
 // Pre-separation failures rewrote profileFetchedAt as a synthetic retry deadline. Never trust this as a successful read.
 if(row.refreshError&&!row.identityVerifiedAt&&!row.profileRetryAt)delete row.profileFetchedAt;
 return row;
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
const olderObservation=(c:Client,profile:any)=>Number.isFinite(c.identityVerifiedAt)&&Number.isFinite(profile?.identityVerifiedAt??profile?.profileFetchedAt)&&(profile.identityVerifiedAt??profile.profileFetchedAt)<c.identityVerifiedAt;
export function replacementObserved(c:Client,profile:any){return !!c.userID&&validID(profile?.userID)&&profile.userID!==c.userID&&!!text(profile.username)&&clientHandle({id:'',username:profile.username})===clientHandle(c)&&!olderObservation(c,profile)}
/** The request row is captured before awaiting IO. Never accept a changed generation or shortcut to an imported ID. */
export function resolvedClient(current:Client|undefined,request:Client,profile:any,allowReplacement=false):Client|null{
 if(!sameClientTarget(current,request)||!current||!validID(profile?.userID)||!text(profile.username)||clientHandle({id:'',username:profile.username})!==clientHandle(request))return null;
 if(olderObservation(current,profile)||current.userID&&current.userID!==profile.userID&&!allowReplacement)return null;
 const row=withNoteOrigin(uncached(current));if(current.userID&&current.userID!==profile.userID)row.bindingRevision=crypto.randomUUID();row.userID=profile.userID;
 row.bindingProof={row:row.id,revision:revision(row),handle:clientHandle(row),userID:row.userID};
 for(const k of publicProfileFields)if(k!=='profileRetryAt'&&k!=='refreshError'&&profile[k]!==undefined)row[k]=profile[k];
 if(row.note&&!row.noteOwnerID&&row.noteOriginHandle===clientHandle(row)&&row.noteUnbound===true&&!current.userID){row.noteOwnerID=row.userID;delete row.noteUnbound}
 return row;
}
// A positive contradiction is not an ordinary network failure. Keep the legacy ID as a candidate and the old note, not an executable binding.
export function unverifyConflict(c:Client,request:Client,profile:any){
 // A canonical rename/alias also contradicts the saved handle, even for the original ID. It never qualifies for a replacement prompt.
 const canonicalMismatch=validID(profile?.userID)&&typeof profile?.username==='string'&&/^[-\w]+$/.test(profile.username)&&profile.username.toLowerCase()!==clientHandle(c)&&Number.isFinite(profile.profileFetchedAt)&&!olderObservation(c,profile);
 if(!verifiedClient(c)||!sameClientTarget(c,request)||!canonicalMismatch&&!replacementObserved(c,profile))return null;
 const row=withNoteOrigin(uncached(c));row.bindingRevision=crypto.randomUUID();return row;
}
export function profileOutcome(c:Client,request:Client,profile:any){
 return resolvedClient(c,request,profile)??unverifyConflict(c,request,profile)??c;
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
