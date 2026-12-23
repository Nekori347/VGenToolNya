export const PROFILE_CACHE_MS=6*60*60*1000;
// Identity policy and public-data cache may evolve independently.
export const CONTACT_IDENTITY_TTL_MS=6*60*60*1000;
export const PROFILE_RETRY_MS=15*60*1000;
export const freshAt=(stamp:unknown,now:number,lifetime:number)=>typeof stamp==='number'&&Number.isFinite(stamp)&&stamp>0&&stamp<=now&&now-stamp<lifetime;
export function profileSlug(value:string){
 const raw=String(value||'').trim();let slug=raw.replace(/^@/,'');
 if(/^https?:/.test(raw)){const url=new URL(raw);if(url.origin!=='https://vgen.co')throw Error('请输入 VGen 主页');slug=url.pathname.split('/').filter(Boolean)[0]||''}
 if(!/^[A-Za-z0-9_-]+$/.test(slug)||['creator','messages','settings','my-orders','my-requests','search','shop','commission','portfolio','login','signup'].includes(slug.toLowerCase()))throw Error('用户名或主页无效');return slug;
}
export function remoteImage(value:string){try{const u=new URL(value);return u.protocol==='https:'?u.href:''}catch{return ''}}
export async function refreshProfile(client:any,fetcher=fetch,force=false,now=Date.now()){
 if(!force&&freshAt(client.profileFetchedAt,now,PROFILE_CACHE_MS))return client;
 const slug=profileSlug(client.username||client.handle||client.url);const api=async(path:string)=>{const r=await fetcher('https://api.vgen.co'+path,{method:'GET',headers:{'v-client-id':'vgen-web'},credentials:'omit',signal:AbortSignal.timeout(15000)});if(!r.ok)throw Error(`客户资料读取失败（HTTP ${r.status}）`);return r.json()};
 const profile=await api('/user/'+encodeURIComponent(slug));if(typeof profile?.userID!=='string'||!profile.userID)throw Error('资料未提供内部 User ID');
 if(typeof profile.username!=='string'||!/^[-\w]+$/.test(profile.username))throw Error('资料未提供有效用户名');
 const [services,portfolio]=await Promise.allSettled([api('/commission/services/'+encodeURIComponent(profile.userID)),api('/discoverability/portfolio/showcases/'+encodeURIComponent(profile.userID)+'?limit=1&verifyAge=true')]);
 const dates=(items:any[])=>items?.reduce((last,item)=>{const d=item?.modified||item?.created;return d&&(!last||Date.parse(d)>Date.parse(last))?d:last},'')||'';
 return {...client,id:client.id||crypto.randomUUID(),username:profile.username||slug,userID:profile.userID,url:'https://vgen.co/'+encodeURIComponent(profile.username||slug),displayName:profile.displayName||'',avatarURL:remoteImage(profile.avatarURL),bannerURL:remoteImage(profile.bannerURL),announcementMessage:String(profile.announcement?.message||'').slice(0,500),announcementModified:profile.announcement?.modified||'',lastServiceUpdate:services.status==='fulfilled'?dates(services.value):client.lastServiceUpdate,lastPortfolioUpdate:portfolio.status==='fulfilled'?(portfolio.value?.showcases?.[0]?.modified || portfolio.value?.showcases?.[0]?.created || ''):client.lastPortfolioUpdate,serviceFetchFailed:services.status==='rejected',portfolioFetchFailed:portfolio.status==='rejected',profileFetchedAt:now,identityVerifiedAt:typeof profile.username==='string'&&profile.username.toLowerCase()===slug.toLowerCase()?now:undefined};
}
