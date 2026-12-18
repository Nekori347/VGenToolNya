import {markedHelpGuide,type HelpGuide} from './help-marked-illustrations';
import {helpSarasaFamily} from '../ui-appearance';
type Mode='original'|'localized'|'bilingual';
type Caption={title:string;lines:readonly string[]};
const localeIsChinese=(locale:string)=>/^zh(?:-(?:CN|Hans)(?:-|$)|$)/i.test(locale);
const base='https://help.vgen.co';
const attachment=(id:string)=>base+'/hc/article_attachments/'+id;
const legacyScam='https://userimg-assets.customeriomail.com/images/client-env-126973/1753134605884_Beware%20email_01K0QFE9NBSVWSFTSRWZXQ0RYP.png';
const guidance=new Map<string,ReadonlyMap<string,Caption>>([
 ['38855847115415',new Map([[attachment('38855830796695'),{
  title:'画师邀请码如何发放',lines:['不要靠抽签等随机方式把邀请码发给陌生人。','可以发给看起来可信、作品给你留下好印象的人。一个检验办法是：你自己是否愿意找对方约稿？']
 }]])],
 ['36331749274135',new Map([[attachment('36331749274007'),{
  title:'Boost 打赏示意',lines:['左侧：用小费表达喜爱。右侧：用 Boost 表达支持。','中间为 VGen 的 Boost 窗口示例；实际选项以页面为准。']
 }]])],
 ['33228113101591',new Map([
  [attachment('38838101468439'),{title:'认准官方员工徽章',lines:['左边：个人主页会显示 VGen 官方员工徽章。','右边：私信中的官方账号也会显示徽章。']}],
  [legacyScam,{title:'这不是 VGen 官方验证',lines:['截图为假验证页面和假邮件示例。请勿按图中指示提交个人或银行信息。']}],
  [attachment('36810018934935'),{title:'这不是官方通知，也不是真实举报',lines:['截图是假举报邮件与配套的私信示例。不要联系对方指向的所谓客服账号。']}],
  [attachment('38838101469975'),{title:'诈骗警告：假验证费',lines:['截图对照了诈骗者伪造的 VGen 收据和所谓客服验证邮件；不要付款。']}],
  [attachment('38838101471255'),{title:'这不是 VGen：假银行验证页面',lines:['这些要求输入银行卡资料的「验证」页面是诈骗示例，不要按提示继续。']}],
  [attachment('38838077832599'),{title:'诈骗：冒充 VGen 的消息邮件',lines:['发件人显示名称或头像不能证明邮件来自 VGen。此图是冒充验证或客服消息的样例。']}]
 ])],
 ['12820428378263',new Map([[attachment('12900099851799'),{
  title:'原图投票结果：委托服务名称',lines:['给我一个惊喜（Surprise me）：52.9%','神秘盒（Mystery box）：15.7%','盲盒（Blind box）：7.8%','随心支付（Pay what you want）：23.5%','最终结果：153 票。']
 }]])],
 ['12817991903127',new Map([[attachment('12901175294103'),{
  title:'原图说明：VGen 出款系统（2022 年 12 月）',lines:['VGen 的出款系统由 Stripe 提供技术支持。原图区分了普通 Stripe 账户与 VGen 出款账户：上方被划掉的是普通 Stripe 地区名单，不适用于图中的 VGen 出款系统。','下方圈出的地区名单为 2022 年 12 月的资料，仅保留作历史参考。当前支持地区请看帮助中心的「VGen 支持哪些国家或地区？」。','原图便签建议：收到 VGen 邀请后，按照账户设置流程开通；无需自行注册普通 Stripe 账户。']
 }]])]
]);

export function resolveHelpIllustration(page:string,source:string):Caption|undefined{
 try{
  const url=new URL(page),src=new URL(source,url);
  if(url.origin!==base||src.username||src.password)return;
  const article=/^\/hc\/en-us\/articles\/(\d+)(?:-[^/]+)?\/?$/.exec(url.pathname)?.[1];
  if(!article)return;
  const key=src.origin+src.pathname;
  const caption=guidance.get(article)?.get(key),guide=markedHelpGuide(article,key);
  return caption??(guide?{title:guide.title,lines:[guide.detail]}:undefined);
 }catch{return;}
}


// Coordinates refer to the public source frames normalized to a width of 780.
// Overlay only publisher-authored labels; keep artwork, evidence and values.
type Layer=[number,number,number,number,string,string,number];
type Frame={height:number;kind:'diagram'|'evidence'|'historical';layers:Layer[]};
const frames:Record<string,Frame>={
 '38855830796695':{height:780,kind:'diagram',layers:[
  [392,12,386,366,'随机抽人，给陌生人发邀请码','paper center',34],
  [392,401,386,370,'把邀请码给可信、作品也打动你的人\n想一想：你会愿意找对方约稿吗？','paper center',30],
 ]},
 '36331749274007':{height:406,kind:'diagram',layers:[
  [20,74,239,77,'用小费表示喜欢','boost center',27],
  [510,236,226,129,'送个 Boost\n表达支持','boost green',30],
 ]},
 '38838101468439':{height:439,kind:'diagram',layers:[
  [28,77,378,102,'VGen 官方员工有徽章','lime',31],
  [187,258,218,62,'个人主页','lime center',26],
  [575,92,195,52,'私信也会显示','lime center',22],
 ]},
 legacy:{height:439,kind:'evidence',layers:[
  [391,26,291,166,'这不是 VGen 官方验证','warn center',41],
 ]},
 '36810018934935':{height:439,kind:'evidence',layers:[
  [293,8,480,153,'不是 VGen 发的\n也不是真实举报','lime red center',37],
 ]},
 '38838101469975':{height:520,kind:'evidence',layers:[
  [23,424,440,79,'诈骗警告','warn center',40],
 ]},
 '38838101471255':{height:439,kind:'evidence',layers:[
  [188,119,409,223,'这不是 VGen 官方页面','warn center',46],
 ]},
 '38838077832599':{height:439,kind:'evidence',layers:[
  [46,300,509,128,'诈骗示例','warn center',45],
 ]},
 '12900099851799':{height:287,kind:'diagram',layers:[
  [20,19,391,46,'给我惊喜','poll blue',23],
  [20,72,159,46,'神秘盒','poll gray',22],
  [20,124,127,47,'盲盒','poll gray short',22],
  [20,177,222,46,'随意支付','poll gray paid',22],
  [11,240,321,43,'153 票 · 最终结果','paper muted',21],
 ]},
 '12901175294103':{height:964,kind:'historical',layers:[
  [17,5,499,172,'VGen 支持的画师所在国家和地区\n2022 年 12 月 · 历史资料','paper',32],
  [562,8,143,114,'支付系统与 Stripe 如何配合','paper center',18],
  [84,179,343,48,'VGen 提现系统','paper center',23],
  [495,191,182,38,'由 Stripe 提供支付保障','paper',16],
  [229,407,107,83,'普通 Stripe 账户不适用','paper',18],
  [572,373,164,26,'不适用的地区列表','paper scarlet',14],
  [234,541,108,105,'VGen 提现账户\n由 Stripe 提供支持','paper',15],
  [587,502,175,44,'2022 年 12 月的地区列表','paper moss',15],
  [19,699,293,191,'收到 VGen 邀请后，再按提示完成账户设置','note',24],
  [20,886,306,69,'无需自行注册 Stripe','note scarlet',21],
 ]},
};
function frameFor(src:string,doc:Document){
 const url=new URL(src,doc.location.href);
 return frames[url.origin+url.pathname===legacyScam?'legacy':url.origin===base?url.pathname.split('/').pop()??'':''];
}
const articleOf=(doc:Document)=>/^\/hc\/en-us\/articles\/(\d+)/.exec(doc.location.pathname)?.[1]??'';
function guideFor(doc:Document,src:string){const url=new URL(src,doc.location.href);return markedHelpGuide(articleOf(doc),url.origin+url.pathname)}
const textFrames:Record<string,Frame>={
 '33552155841687':{height:575,kind:'diagram',layers:[[282,146,373,117,'使用方法\n1. 选择允许的用途（可包含在基础价格内）。\n2. 需要加价的用途，打开「额外收费」。\n3. 可添加自定义许可，但不能用作筛选条件。\n4. 愿意商议其他用途时，可添加「其他」。','license instructions',16]]},
 '23434957227287':{height:568,kind:'diagram',layers:[[181,249,424,56,'本地时间\n公开显示本地时间，方便他人估计回复时间。不会显示具体位置或时区名称。','pale instructions',14],[198,328,240,32,'在个人主页显示','plain instructions',14],[198,365,240,32,'在私信里显示','plain instructions',14],[198,408,295,26,'在设置中查看和更新时区','pale instructions',12],[181,446,210,34,'可用于工作的沟通语言','pale instructions',14],[328,491,133,23,'添加语言','gray-control center',14]]},
 '12901540369047':{height:693,kind:'diagram',layers:[[121,502,286,148,'缩短名称','pale-red center',36]]},
};
function mountFrame(doc:Document,img:HTMLImageElement,frame:Frame|undefined,guide:HelpGuide|undefined){
 const wrapped=img.closest('picture')??img;
 const host=doc.createElement('span');
 host.dataset.nyaHelp='illustration';
 const plane=doc.createElement('span');plane.dataset.nyaHelp='illustration-overlay';plane.lang='zh-CN';plane.translate=false;
 plane.classList.add('notranslate');
 // The hosted figure remains source content, including click-to-view and animated frames.
 wrapped.before(host);host.append(wrapped,plane);
 let current:Mode='original',badge:HTMLElement|undefined;
 const position=()=>{
  const valid=img.complete&&img.naturalWidth>0&&(!frame||Math.abs(img.naturalHeight/img.naturalWidth-frame.height/780)<0.012);
  plane.hidden=current!=='localized'||!valid;
  const a=host.getBoundingClientRect(),b=img.getBoundingClientRect();
  Object.assign(plane.style,{left:(b.left-a.left)+'px',top:(b.top-a.top)+'px',width:b.width+'px',height:b.height+'px'});
  if(badge&&guide&&!plane.hidden){
   const size=badge.getBoundingClientRect(),gap=6;
   let x=b.width*guide.x/100-size.width/2,y=b.height*guide.y/100-size.height/2;
   if(guide.edge==='left')x=b.width*guide.x/100-size.width-gap;
   else if(guide.edge==='right')x=b.width*guide.x/100+gap;
   else if(guide.edge==='top')y=b.height*guide.y/100-size.height-gap;
   else y=b.height*guide.y/100+gap;
   badge.style.left=Math.max(2,Math.min(b.width-size.width-2,x))+'px';
   badge.style.top=Math.max(2,Math.min(b.height-size.height-2,y))+'px';
  }
 };
 const observer=new ResizeObserver(position);
 observer.observe(img);observer.observe(host);img.addEventListener('load',position);position();
 for(const [x,y,width,height,text,variant,size] of frame?.layers??[]){
  const label=doc.createElement('span');
  label.className='nya-art-label '+variant;
  Object.assign(label.style,{left:(x/780*100)+'%',top:(y/frame!.height*100)+'%',width:(width/780*100)+'%',height:(height/frame.height*100)+'%',fontSize:(size/780*100)+'cqi'});
  label.textContent=text;plane.append(label);
 }
 if(guide&&!frame){
  const pin=doc.createElement('span');pin.dataset.nyaHelpMarker=guide.edge;
  pin.style.left=guide.x+'%';pin.style.top=guide.y+'%';
  badge=doc.createElement('span');badge.className='nya-marked-chip';badge.textContent=guide.title;
  plane.append(pin,badge);observer.observe(badge);

 }

 return {host,plane,show(mode:Mode){current=mode;position();},dispose(){observer.disconnect();img.removeEventListener('load',position);if(wrapped.parentElement===host){if(host.parentNode)host.replaceWith(wrapped);else host.removeChild(wrapped)}host.remove()}};
}

const css=`
[data-nya-help="illustration"]{display:inline-grid;position:relative;max-inline-size:100%;vertical-align:middle;}
[data-nya-help="illustration"]> :is(img,picture){grid-area:1/1;display:block;max-inline-size:100%;height:auto}
[data-nya-help="illustration-overlay"]{position:absolute;container-type:inline-size;pointer-events:none;text-align:start;line-height:1.19;font-family:${helpSarasaFamily}}
[data-nya-help="illustration-overlay"][hidden]{display:none!important}
.nya-art-label{position:absolute;box-sizing:border-box;display:grid;align-content:center;padding-inline:.26em;white-space:pre-line;font-weight:700;overflow:hidden;word-break:normal;color:#121418}
.nya-art-label.center{text-align:center}
.nya-art-label.paper{background:#fcfcfc}
.nya-art-label.muted{color:#546171;font-weight:500}
.nya-art-label.boost{border-radius:.45em;background:#383639;color:#fff;text-shadow:0 1px 4px #141317;font-weight:850}
.nya-art-label.boost.green{color:#c1f52a}
.nya-art-label.lime{background:#aefd00;border-radius:.4em;font-weight:850}
.nya-art-label.lime.red{color:#a90000}
.nya-art-label.warn{background:#a50d1d;color:#fff;border-radius:.23em;font-weight:850;box-shadow:0 .06em .2em #0006}
.nya-art-label.poll{padding-inline:.8em;border-radius:.24em;background:#fff;font-weight:700}
.nya-art-label.poll.blue{background:#8cc6eb}
.nya-art-label.poll.gray{background:linear-gradient(90deg,#cdd8dd 74%,#fff 74%);font-weight:500}
.nya-art-label.poll.short{background:linear-gradient(90deg,#cdd8dd 45%,#fff 45%)}
.nya-art-label.poll.paid{background:linear-gradient(90deg,#cdd8dd 79%,#fff 79%)}
.nya-art-label.note{background:#fff255;color:#27280e}
.nya-art-label.scarlet{color:#9c2142}
.nya-art-label.moss{color:#557608}
.nya-art-label.instructions{font-weight:650}
.nya-art-label.license{background:#ffe0ee;color:#671b3a}
.nya-art-label.pale{background:#f6f5f6;color:#2c2d32}
.nya-art-label.plain{background:#fff;color:#202129}
.nya-art-label.gray-control{background:#e9e8eb;color:#202129}
.nya-art-label.pale-red{background:#f0eff4;color:#bb351f}
[data-nya-help-marker]{position:absolute;width:clamp(5px,1.6cqi,13px);height:clamp(5px,1.6cqi,13px);box-sizing:border-box;border-radius:50%;background:#77265d;border:1px solid #fff;box-shadow:0 0 0 1px #77265d;transform:translate(-50%,-50%)}
.nya-marked-chip{position:absolute;width:max-content;max-width:55%;padding:.28em .52em;background:#67214f;color:white;
border-radius:.45em;border:1px solid #fff;box-shadow:0 1px 4px #2f102650;font-size:clamp(10px,2.7cqi,19px);font-weight:750;
line-height:1.24;overflow-wrap:anywhere;text-align:center}

[data-nya-help="illustration-caption"]{font-family:${helpSarasaFamily};border-inline-start:.22rem solid #718d15;padding:.65rem .9rem;margin:.75rem 0 1.4rem;line-height:1.5;border-radius:.35rem;background:color-mix(in srgb,currentColor 6%,transparent);overflow-wrap:anywhere}
[data-nya-help="illustration-caption"] strong{font-weight:700}
[data-nya-help="illustration-caption"] ul{margin:.4rem 0 0;padding-inline-start:1.2rem}
[data-nya-help="illustration-caption"] li+li{margin-top:.25rem}
`;
export function mountHelpIllustrationCaptions(doc:Document){
 const mounted=new Map<HTMLImageElement,{caption:HTMLElement;src:string;frame?:ReturnType<typeof mountFrame>}>();
 let style:HTMLStyleElement|undefined;
 function sync(mode:Mode,locale:string){
  const enabled=mode!=='original'&&localeIsChinese(locale);
  for(const [img,state] of mounted){
   if(!enabled||!img.isConnected||state.src!==img.getAttribute('src')||!resolveHelpIllustration(doc.location.href,state.src)){
    state.caption.remove();state.frame?.dispose();mounted.delete(img);
   }
  }
  if(!enabled){style?.remove();style=undefined;return;}
  for(const img of doc.querySelectorAll<HTMLImageElement>('.article-body img[src]')){
   const existing=mounted.get(img);if(existing){existing.frame?.show(mode);existing.caption.hidden=mode==='localized'&&frameFor(existing.src,doc)?.kind==='diagram';continue}
   const src=img.getAttribute('src')??'', note=resolveHelpIllustration(doc.location.href,src);
   if(!note)continue;
   if(!style){style=doc.createElement('style');style.dataset.nyaHelp='illustration-style';style.textContent=css;doc.head.append(style);}
   const outer=doc.createElement('aside');outer.dataset.nyaHelp='illustration-caption';outer.lang='zh-CN';outer.translate=false;
   const title=doc.createElement('strong');title.textContent=note.title;
   const points=doc.createElement('ul');
   for(const s of note.lines){const li=doc.createElement('li');li.textContent=s;points.append(li);}
   outer.append(title,points);
   const block=img.closest('figure,p')??img.closest('a')??img;
   block.after(outer);
   const guide=guideFor(doc,src),frame=frameFor(src,doc)??(guide?textFrames[guide.attachment]:undefined);
   const surface=(frame||guide)?mountFrame(doc,img,frame,guide):undefined;
   surface?.show(mode);
   outer.hidden=mode==='localized'&&frame?.kind==='diagram';
   mounted.set(img,{caption:outer,src,frame:surface});
  }
 }
 return {sync,dispose(){for(const s of mounted.values()){s.frame?.dispose();s.caption.remove()}mounted.clear();style?.remove();style=undefined;}};
}
