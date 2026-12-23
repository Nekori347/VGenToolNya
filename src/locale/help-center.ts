import {watchDynamicSurface} from '../dynamic-surface';
import {helpCenterOrigin,helpCenterPublicRoute} from '../help-center-routes';
import {holdHelpArticle} from './help-first-paint';
import {mountHelpTocClearance} from './help-toc-clearance';
import {readHelpArticleCopy} from './help-article-copy';
import {vettedHelpTitle,vettedHelpArticleLabel,vettedHelpRelatedTitle} from './help-vetted-titles';
import {foreignTranslation} from './isolation';
import {mountHelpPolicyDiagrams} from './help-policy-diagrams';
const fixed:Readonly<Record<string,string>>=Object.freeze({
 "PayPal Payments":"PayPal 付款",
 "PayPal Business account:":"PayPal 商业账户：",
 "PayPal Personal account:":"PayPal 个人账户：",
 "VGen Payments":"VGen Payments",
 "Recently viewed articles":"最近浏览的文章",
 "What is a Boost?":"什么是 Boost 打赏？",
 "What happens when a commission is Boosted?":"委托收到 Boost 打赏后会怎样？",
 "Tracing (❌ Not Allowed)":"描图（❌ 不允许）",
 "Heavy Referencing (❌ Not Allowed)":"高度参考（❌ 不允许）",
 "Referencing (✅ Encouraged)":"参考（✅ 鼓励）",
 "Is it ever ok to Trace or Heavy Reference?":"哪些情况下可以描图或高度参考？",
 "No results found":"未找到结果",
 "Community":"社区",
 "Articles":"文章",
 "All types":"全部类型",
 "Type":"类型",
 "Contact support":"联系支持",
 "Help":"帮助",
 "Getting Started":"入门指南",
 "Get Started":"快速入门",
 "Account":"账户",
 "Payments + Payouts":"付款与收款",
 "Payments and Payouts":"付款与收款",
 "Payment Methods":"支付方式",
 "Shop":"商店",
 "Portfolio":"作品集",
 "Commissions":"委托",
 "Services":"服务",
 "Settings":"设置",
 "FAQs":"常见问题",
 "VGen Verified":"VGen 已认证",
 "What are Boosts?":"什么是 Boost 助力？",
 "Which countries does VGen support?":"VGen 支持哪些国家和地区？",
 "Can I offer “Skeb-like” commissions on VGen?":"可以在 VGen 提供类似 Skeb 的委托吗？",
 "Can I offer \"Skeb-like\" commissions on VGen?":"可以在 VGen 提供类似 Skeb 的委托吗？",
 "How does Final Delivery work?":"如何进行最终交付？",
 "How do Guaranteed Delivery dates work?":"保证交付日期如何计算？",
 "What are VGen’s fees?":"VGen 如何收费？",
 "Do I use showcases as folders or individual work?":"作品展示应该用作文件夹，还是每条放一件作品？",
 "Why can't I find myself on the homepage or marketplace?":"为什么我在首页或委托市场上找不到自己？",
 "Recommended pfp and banner size?":"头像和横幅的推荐尺寸是多少？",
 "Do clients need a VGen account to make requests?":"客户必须注册 VGen 账户才能提交委托请求吗？",
 "How should I contact my commission artist?":"如何联系我的委托画师？",
 "Which payment methods can I use?":"我可以使用哪些支付方式？",
 "How do I get \"VGen Linked\" roles in Discord?":"如何在 Discord 获取「VGen Linked」身份组？",
 "How do I get a code to become an Artist+ on VGen?":"如何获取 VGen 画师邀请码？",
 "What kind of artist is VGen for?":"VGen 适合哪些类型的画师？",
 "VGen Challenge":"VGen 创作挑战",
 "Challenge Page":"挑战页面",
 "What is VGen Challenge?":"什么是 VGen 创作挑战？",
 "Who can participate?":"谁可以参加？",
 "Where are the Challenges?":"在哪里找到挑战？",
 "Why was my entry removed?":"为什么我的参赛作品被移除了？",
 "What social media platforms are allowed?":"可以使用哪些社交媒体平台？",
 "Can I edit my entry or upload a different one?":"可以编辑或替换参赛作品吗？",
 "How does voting work? How are winners selected?":"怎么投票？获奖者如何选出？",
 "Can I ask people to vote for me?":"可以邀请别人给我投票吗？",
 "How will winners receive their Code?":"获奖者如何收到 VGen 邀请码？",
 "When will the results be announced?":"结果什么时候公布？",
 "VGen Challenge and Challenge FAQs":"VGen 挑战及常见问题",
 "VGSanta FAQs":"VGSanta 常见问题",
 "Milestone FAQs":"里程碑常见问题",
 "Does it cost anything to get verified?":"申请认证要收费吗？",
 "How to tell if an image is created with Generative AI? (with visual examples)":"如何辨别图像是否由生成式 AI 创作？（附图示例）",
 "What is Tracing vs Heavy Referencing vs Referencing?":"描图、大量参考和普通参考有什么区别？",
 "Where can I suggest a new feature?":"在哪里可以建议新功能？",
 "How do I contact the VGen team?":"如何联系 VGen 团队？",
 "What \"Mature Content\" and \"Sensitivities\" Mean on VGen":"VGen 如何定义成人内容和敏感内容",
 "Content that must always be tagged":"必须标记的内容",
 "Sexually Explicit Content":"露骨性内容",
 "Sexually Suggestive Content":"含性暗示的内容",
 "Fetish-Adjacent Content":"涉及性癖的内容",
 "NSFL Content (Always filter, May be Prohibited)":"严重不适内容（必须过滤，部分禁止）",
 "Photo-Sensitive Content":"可能触发光敏反应的内容",
 "Audio-Sensitive Content":"可能触发声音敏感反应的内容",
 "Evaluating nudity and sexual content":"如何判断裸露与性内容",
 "Content that you're encouraged to tag":"建议标记的内容",
 "Common Phobia Triggers":"常见恐惧症触发因素",
 "Final Thoughts":"结语",
 "How can we help?":"有什么可以帮你？",
 "Categories":"分类",
 "For Artists+":"画师指南",
 "For Clients":"客户指南",
 "General":"通用帮助",
 "Interested in Joining VGen as an Artist+?":"想以画师身份加入 VGen？",
 "Common questions":"常见问题",
 "Resources":"相关资源",
 "Have a specific issue with your account or commission?":"遇到账户或委托方面的具体问题？",
 "Contact support through chat →":"通过在线聊天联系支持 →",
 "Create a support ticket in Discord →":"在 Discord 提交求助工单 →",
 "Email us at help@vgen.co →":"发送邮件至 help@vgen.co →",
 "VGen Brand Assets":"VGen 品牌素材",
 "Panels + Graphics":"面板与图像素材",
 "Chatbot Commands":"聊天机器人指令",
 "AI Policy":"AI 政策",
 "NSFW Policy":"NSFW 内容政策",
 "How VGen works":"VGen 的使用方式",
 "Product Roadmap":"产品路线图",
 "Image":"图片",
 'VGen Help Center':'VGen 帮助中心',
 'Skip to main content':'跳转到主要内容',
 'Contact us':'联系我们',
 'Back to VGen':'返回 VGen',
 'Search':'搜索',
 'Submit a request':'提交求助请求',
 'Articles in this section':'本节文章',
 'See more':'查看更多',
 'Start a new search':'重新搜索',
 'Enter your keywords in the search field.':'在搜索框中输入关键词。',
 'You can also go to the help center home page':'也可以返回帮助中心首页',
 'This article was helpful':'这篇文章有帮助',
 'This article was not helpful':'这篇文章没有帮助',
 '3. Set up your portfolio':'3. 设置作品集',
 'OMMATOPHOBIA：':'眼睛恐惧症：',
 'OMMATOPHOBIA:':'眼睛恐惧症：',
 'Trypophobia:':'密集恐惧症：',
 'Is there a VGen app?':'VGen 有应用程序吗？',
 'General information':'一般信息',
 'See all':'查看全部',
 'Promoted articles':'推荐文章',
 'Recent activity':'近期动态',
 'Search results':'搜索结果',
 'Related articles':'相关文章',
 'Updated':'已更新',
 'Was this article helpful?':'这篇文章有帮助吗？',
 'Yes':'有帮助',
 'No':'没有帮助',
 'Return to top':'返回顶部',
 'Have more questions?':'还有其他问题？',
 'Previous':'上一页',
 'Next':'下一页',
 'Menu':'菜单',
 'Open menu':'打开菜单',
 'Close menu':'关闭菜单',
 'Toggle navigation menu':'展开或收起导航菜单',
 'Home':'首页',
 'Toggle navigation':'展开或收起导航',
 'Mature content':'成人内容',
 'Mature content (18+)':'成人内容（18+）',
 'Sensitive Content Tags':'敏感内容标签',
 'Sensitivities':'敏感内容',
 'Sexually suggestive (18+)':'性暗示（18+）',
 'Sexual nudity (18+)':'性相关裸露（18+）',
 'Heavy gore / violence (18+)':'重度血腥／暴力（18+）',
 'Revealing clothes (non-sexual)':'暴露衣着（非性相关）',
 'Artistic nudity (non-sexual)':'艺术性裸露（非性相关）',
 'Flashing / Epilepsy warning':'闪烁／癫痫警告',
 'Prohibited Content':'禁止发布的内容',
 'How Mature and Sensitive Content Tags Work on VGen?':'VGen 如何使用成人内容与敏感内容标签？',
});
const pager='.pagination,.pagination-first,.pagination-prev,.pagination-next,.pagination-last,.pagination-start,.pagination-end';
const pagerAttributes=pager.split(',').flatMap(part=>[part,part+' a',part+' button']).join(',');
const chromeText='.skip-navigation,header,footer,.sub-nav,.breadcrumbs,.article-sidebar,.related-articles,.recently-viewed-articles,.article-more-questions,.article-votes,.article-return-to-top,.pagination,.recent-activity,.promoted-articles,.hero,.search-results,main :is(h1,h2,h3,h4),main a[href],.article-meta,.article-info,.article-toc,.table-of-contents,.toc-container .toc-list,[class*="toc-"],[id*="table-of-contents"],[class*="contact-support"],time,.search-results-subheading,a[href^="#h_"]'+','+pager;
const publicText=[
 '.article-title','.article-body','.article-sidebar .sidenav-item',
 '.article-toc a','.table-of-contents a','.toc-container .toc-list a[href^="#"]','[class*="toc-"] a','[id*="table-of-contents"] a',
 'main a[href^="/hc/en-us/articles/"],main a[href^="/hc/en-us/sections/"],main a[href^="/hc/en-us/categories/"]',
 '.related-articles a','.recently-viewed-articles a','.breadcrumbs a','.section-container .page-header',
 '.category-container .page-header','.section-tree .section-tree-title','.section-tree .article-list-link',
 '.blocks-list .blocks-item-title','.blocks-list .blocks-item-description','.promoted-articles a',
 '.search-results .results-list-item-link','.search-results .search-result-link','.search-results .search-result-description','.search-results .search-results-description',
 '.search-results .search-result-breadcrumbs a','.search-results .search-results-heading',
 '.search-results-list :is(h2,h3,h4,a.search-result-link,.search-result-title,.search-result-description,.search-result-breadcrumbs a)',
 '.recent-activity .recent-activity-item-parent','.recent-activity .recent-activity-item-link',
 '.category-content .section-tree','.section-content .article-list','.section-container .article-list-link','.section-container .section-description','.page-header-description',
].join(',');
const exclude=foreignTranslation+',script,style,noscript,svg,textarea,input,select,option,[contenteditable],[data-nya-help],.user-avatar,.comment-list,.community-posts,a[href^="mailto:"],.search-result-description em,.search-result-description mark,.search-results-description em,.search-results-description mark';
const helpContent='.article-container,.categories,.blocks-list,.section-container,.category-container,.search-results,.hero-inner';
const glossary=(word:string)=>Object.hasOwn(fixed,word)?fixed[word]:null;
function fixedText(word:string,at?:Element){
 const title=vettedHelpTitle(word,at)??vettedHelpRelatedTitle(word,at)??vettedHelpArticleLabel(word,at);if(title)return title;
 if(word==='How to submit a commission request through VGen'&&at?.matches('iframe[src="https://www.youtube.com/embed/mT0vgUiiY5M"]'))return '官方视频：如何在 VGen 提交委托请求';
 if(word==='here'&&at?.closest('.article-body a[href]'))return '这里';
 if((word==='Yes'||word==='No')&&!at?.closest('.article-votes'))return null;
 if(at?.closest('.breadcrumbs,.section-container,.category-container,.search-results')){
  const names:Readonly<Record<string,string>>={'accounts':'账户','about':'关于 VGen','platform policies':'平台政策','payments + payouts':'付款与收款'};
  const name=word.toLowerCase();if(Object.hasOwn(names,name))return names[name];
 }
 if(word==='OTHER'&&at?.closest('.article-body strong'))return '其他';
 if(at?.closest(pager)){
  const exact:Readonly<Record<string,string>>={'pagination':'分页导航','pagination navigation':'分页导航','first':'首页','start':'首页','last':'末页','end':'末页','prev':'上一页','previous':'上一页','next':'下一页'};
  const phrase=word.toLowerCase(), hit=Object.hasOwn(exact,phrase)?exact[phrase]:null;
  if(hit)return hit;
  const directional=/^(?:go to |navigate to )?(?:the )?(first|last|previous|next) page$/i.exec(word);
  if(directional)return exact[directional[1].toLowerCase()];
  const numbered=/^(?:(?:go to |navigate to )?(?:page) (\d+)(?: of (\d+))?|current page(?:, page)? (\d+))$/i.exec(word);
  if(numbered)return numbered[3]?'当前第 '+numbered[3]+' 页':numbered[2]?'第 '+numbered[1]+' 页，共 '+numbered[2]+' 页':'第 '+numbered[1]+' 页';
 }
 const relative=/^(\d+) (second|minute|hour|day|week|month|year)s? ago$/i.exec(word);
 if(relative&&at?.closest('time'))return new Intl.RelativeTimeFormat('zh-CN',{numeric:'always'}).format(-Number(relative[1]),relative[2].toLowerCase() as Intl.RelativeTimeFormatUnit);
 const date=at?.closest('time')?.getAttribute('datetime');
 if(date&&/^\d{4}-\d{2}-\d{2}/.test(date)&&!Number.isNaN(Date.parse(date))){
  return new Intl.DateTimeFormat('zh-CN',{dateStyle:'medium',...(/\d{1,2}:\d{2}/.test(word)?{timeStyle:'short'}:{})}).format(new Date(date));
 }
 const count=/^(\d[\d,]*) (?:search )?results? for (.+)$/i.exec(word);
 if(count&&at?.closest('.search-results-subheading'))return '搜索 '+count[2]+'，找到 '+count[1]+' 项结果';
 const votes=/^(\d[\d,]*) votes?$/i.exec(word);
 if(votes&&at?.closest('.search-result-votes'))return votes[1]+' 票';
 const hit=glossary(word);
 if(hit!==null)return hit;
 let m=/^(\d[\d,]*) out of (\d[\d,]*) found this helpful$/.exec(word);
 if(m)return m[2]+' 人中有 '+m[1]+' 人觉得这篇文章有帮助';
 m=/^See all (\d[\d,]*) articles$/.exec(word);if(m)return '查看全部 '+m[1]+' 篇文章';
 m=/^(\d[\d,]*) results?$/i.exec(word);if(m)return m[1]+' 项结果';
 return null;
}
type RenderMode='original'|'localized'|'bilingual';
type Mode={displayMode:RenderMode;locale:string};
type Translation={node:Text;source:string;rendered?:string;hint?:HTMLElement};
type Attribute={node:Element;name:string;source:string;rendered:string};
export function mountHelpCenter(doc:Document){
 const scope=doc.defaultView;
 const diagrams=mountHelpPolicyDiagrams(doc);
 const disposeToc=mountHelpTocClearance(doc);
 const originalTitle=doc.title, originalLang=doc.documentElement.lang;
 const records=new Map<Text,Translation>();
 const roots=new Map<Element,{translate:string|null;classed:boolean}>();
 const style=doc.createElement('style');
 const selector='[data-nya-help-owned]';
 style.textContent=selector+' :is('+foreignTranslation+'),'+selector+' + :is('+foreignTranslation+'){display:none!important}'
  +':is('+selector+'[data-nya-help-owned="localized"],[data-nya-policy]){font-family:var(--nya-help-native-family,inherit)!important;font-synthesis:var(--nya-help-native-synthesis,auto);}'
  +'[data-nya-help-native-line] [data-nya-help-owned="localized"]{line-height:var(--nya-help-native-line)}'
  +'[data-nya-help-owned="localized"]:not([data-nya-help-owned="localized"] *){zoom:var(--nya-help-native-scale,1)}'
  +'[data-nya-help="bilingual"]{font-family:var(--nya-help-secondary-family,inherit)!important;line-height:var(--nya-help-secondary-line,1.3);font-synthesis:var(--nya-help-secondary-synthesis,auto)}'
  +'[data-nya-help="control"]{font-family:var(--nya-help-extension-family,inherit)}';
 doc.head.append(style);
 function claim(e:Element|null,whole=false){
  if(!e||e.closest(exclude)||(!whole&&e.querySelector('textarea,input,[contenteditable],.comment-list,.community-posts')))return;
  if(!roots.has(e))roots.set(e,{translate:e.getAttribute('translate'),classed:e.classList.contains('notranslate')});
  if(e.getAttribute('translate')!=='no')e.setAttribute('translate','no');
  if(!e.classList.contains('notranslate'))e.classList.add('notranslate');
  if(e.getAttribute('data-nya-help-owned')!==mode.displayMode)e.setAttribute('data-nya-help-owned',mode.displayMode);
 }
 function release(e:Element,state:{translate:string|null;classed:boolean}){
  if(e.getAttribute('translate')==='no'){if(state.translate===null)e.removeAttribute('translate');else e.setAttribute('translate',state.translate);}
  if(!state.classed)e.classList.remove('notranslate');
  e.removeAttribute('data-nya-help-owned');roots.delete(e);
 }
 const attrs:Attribute[]=[];
 let revision=0;
 let mode:Mode={displayMode:'original',locale:'en-US'};
 function apply(r:Translation,translated:string,allowHint=true){
  if(!r.node.isConnected||r.node.data!==r.source||!translated||translated===r.source.trim())return;
  claim(r.node.parentElement);
  if(mode.displayMode==='localized'){
   const value=r.source.replace(r.source.trim(),()=>translated);
   if(r.node.data!==r.source)return;
   r.rendered=value;r.node.data=value;
  }else if(mode.displayMode==='bilingual'&&allowHint){
   const hint=doc.createElement('span');
   hint.dataset.nyaHelp='bilingual';hint.lang='zh-CN';hint.translate=false;
   hint.style.cssText='display:inline;opacity:.85;margin-inline:.35em;font-size:calc(1em * var(--nya-help-secondary-scale,.9));overflow-wrap:anywhere';
   hint.textContent='（'+translated+'）';r.node.after(hint);r.hint=hint;
  }
 }
 function collect(){
  for(const [e,state] of roots)if(!e.isConnected)release(e,state);
  for(const [node,record] of records)if(!node.isConnected||node.data!==(record.rendered??record.source)){record.hint?.remove();records.delete(node);}
  for(let i=attrs.length-1;i>=0;i--){const item=attrs[i];if(!item.node.isConnected||item.node.getAttribute(item.name)!==item.rendered)attrs.splice(i,1);}
  const results:Array<{record:Translation;content:boolean}>=[];
  for(const root of doc.querySelectorAll(chromeText+','+publicText)){
   const walker=doc.createTreeWalker(root,NodeFilter.SHOW_TEXT);
   for(let node=walker.nextNode();node;node=walker.nextNode()){
    const n=node as Text, parent=n.parentElement, text=n.data.trim();
    if(!parent||records.has(n)||!/[A-Za-z]/.test(text))continue;
    if(parent.closest(exclude)){
     // Only the public Help home contact card is eligible. Article contact addresses stay intact.
     if(!parent.closest('.contact-us a[href="mailto:help@vgen.co"] .blocks-item-title')||text!=='Email us at help@vgen.co →')continue;
    }
    // Search query strings are never copied or translated; search snippets and result titles are public content.
    const anchor=parent.closest('a[href^="#h_"]');
    const heading=anchor&&doc.getElementById((anchor.getAttribute('href')??'').slice(1));
    const content=!!parent.closest(publicText)||!!heading?.closest('.article-body');
    if(!content&&!fixedText(text,parent))continue;
    const record:Translation={node:n,source:n.data};records.set(n,record);results.push({record,content});
   }
  }
  for(const e of doc.querySelectorAll('header [aria-label],button[type="button"][aria-label],a[href="#main-content"],form[role="search"] input,.search input,.article-body img[alt],.article-body iframe[title][src^="https://www.youtube.com/embed/"],footer [aria-label],footer [title],.article-votes .article-vote,.article-sidebar-item[aria-label],.article-sidebar-item[title],'+pagerAttributes)){
   if(e.closest('[data-nya-help]'))continue;
   for(const name of ['aria-label','placeholder','title','alt']){
    const source=e.getAttribute(name);if(!source||attrs.some(x=>x.node===e&&x.name===name))continue;
    const rendered=fixedText(source.trim(),e);if(!rendered)continue;
    attrs.push({node:e,name,source,rendered});e.setAttribute(name,rendered);
   }
  }
  return results;
 }
 function restore(within?:Element){
  for(const [node,{source,rendered,hint}] of records){
   if(within&&!within.contains(node))continue;
   if(rendered!==undefined&&node.data===rendered)node.data=source;
   hint?.remove();records.delete(node);
  }
  for(let i=attrs.length-1;i>=0;i--){
   const {node,name,source,rendered}=attrs[i];
   if(within&&!within.contains(node))continue;
   if(node.getAttribute(name)===rendered)node.setAttribute(name,source);
   attrs.splice(i,1);
  }
  for(const [e,state] of roots)if(!within||within.contains(e))release(e,state);
  if(!within){doc.title=originalTitle;doc.documentElement.lang=originalLang;}
 }
 async function paint(token:number){
  diagrams.sync(mode.displayMode,mode.locale);
  const collected=collect();
  try{
   const groups=new Map<Element,Translation[]>(), singles:Translation[]=[];
   for(const {record,content} of collected){
    const parent=record.node.parentElement;
    const block=content?parent?.closest(':is(p,li,h1,h2,h3,h4,h5,h6,summary,figcaption,th,td,dt,dd,blockquote)'):null;
    if(block?.closest('.article-body')){
     const group=groups.get(block)??[];group.push(record);groups.set(block,group);
    }else singles.push(record);
   }
   const article=readHelpArticleCopy(doc.URL);
   const applySet=async(group:Translation[],block?:Element)=>{
    if(token!==revision)return;
    const sources=group.map(r=>r.source);
    const link=group.length===1?group[0].node.parentElement?.closest('a[href^="#"]'):null;
    const entry=article&&(block||link||group[0].node.parentElement?.closest('.article-body'))?await article(sources):undefined;
    if(token!==revision)return;
    if(entry&&entry.length===group.length){
     if(block)claim(block);
     group.forEach((r,index)=>apply(r,entry[index]));return;
    }
    // Upstream edits and still-unreviewed paragraphs remain in the original language.
    for(const r of group){
     const value=fixedText(r.source.trim(),r.node.parentElement??undefined);
     if(value)apply(r,value);
    }
   };
   const tocTarget=(record:Translation)=>{
    const anchor=record.node.parentElement?.closest('a[href^="#"]'), hash=anchor?.getAttribute('href');
    if(!hash||!/^#[\w:.-]+$/.test(hash))return null;
    const h=doc.getElementById(hash.slice(1));
    return h?.closest('.article-body')?h.closest(':is(h1,h2,h3,h4,h5,h6)'):null;
   };
   const copyTOC=async(record:Translation,target:Element)=>{
    const walker=doc.createTreeWalker(target,NodeFilter.SHOW_TEXT), parts:Text[]=[];
    for(let n=walker.nextNode();n;n=walker.nextNode())if(n.parentElement&&!n.parentElement.closest(exclude))parts.push(n as Text);
    const keyed=parts.filter(n=>records.has(n));
    const originals=keyed.map(n=>records.get(n)!.source);
    const entry=article&&originals.length?await article(originals):undefined;
    if(token!==revision)return;
    if(entry&&entry.length===keyed.length){
     const words=new Map(keyed.map((node,i)=>[node,entry[i]] as const));
     const label=parts.map(n=>{const source=records.get(n)?.source??n.data,word=words.get(n);return word?source.replace(source.trim(),()=>word):source;}).join('').trim();
     if(label){apply(record,label);return;}
    }
    await applySet([record]);
   };
   const toc: Array<[Translation,Element]>=[];
   const primary=singles.filter(r=>{const t=tocTarget(r);if(t)toc.push([r,t]);return !t;});
   const jobs=[...primary.map(r=>()=>applySet([r])),...[...groups].map(([block,group])=>()=>applySet(group,block))];
   let index=0;
   await Promise.all(Array.from({length:Math.min(5,jobs.length)},async()=>{while(token===revision&&index<jobs.length)await jobs[index++]();}));
   if(token!==revision)return;
   for(const [record,target] of toc){if(token!==revision)return;await copyTOC(record,target);}
   if(mode.displayMode==='localized'){const heading=doc.querySelector('h1.article-title,h1');if(heading?.textContent?.trim())doc.title=heading.textContent+' · VGen 帮助中心';}
  }finally{
   // A same-mode remount can supersede a content lookup. Preserve applied
   // translations but let the next pass retry interrupted records.
   if(token!==revision)for(const {record} of collected){
    if(!record.hint&&record.rendered===undefined&&records.get(record.node)===record)records.delete(record.node);
   }
  }
 }

 let root:Element|null=null,disposed=false,inSetMode=false;
 let painting:Promise<void>|undefined,repaint=false;
 const publicPage=()=>doc.location.origin!==helpCenterOrigin||helpCenterPublicRoute(doc.URL);
 const shell='main,[role="main"],#main-content';
 const rootSelector=()=>{
  const pathname=doc.location.pathname;
  if(/^\/hc\/en-us\/search\/?$/.test(pathname))return '.search-results,.search-results-list';
  if(/^\/hc\/en-us\/articles\//.test(pathname))return '.article-body';
  return helpContent;
 };
 function requestPaint(){
  if(!root||disposed||mode.displayMode==='original')return;
  repaint=true;
  // Only one pass is active. A remount invalidates its revision before any
  // pending article lookup can write to a newly selected surface.
  if(!painting)painting=(async()=>{
   while(repaint&&root&&!disposed){
    repaint=false;
    try{await paint(revision);}catch{/* Leave original content visible on a failed lookup. */}
   }
  })().finally(()=>{painting=undefined;if(repaint)void requestPaint();});
  return painting;
 }
 function relevantText(x:MutationRecord){
  const e=x.target.nodeType===1?x.target as Element:x.target.parentElement;
  if(!e||e.closest(exclude))return false;
  if(x.type==='characterData'){
   if(!e.closest(chromeText+','+publicText))return false;
   const node=x.target as Text,record=records.get(node);return node.data!==(record?.rendered??record?.source);
  }
  if(x.type==='attributes'){
   if(!e.closest(pager)&&!e.matches('.article-sidebar-item'))return false;
   return !attrs.some(a=>a.node===e&&a.name===x.attributeName&&e.getAttribute(a.name)===a.rendered);
  }
  const textScope=chromeText+','+publicText;
  return [...x.addedNodes,...x.removedNodes].some(node=>{
   if(node.nodeType!==1)return !!e.closest(textScope);
   const element=node as Element;
   return !element.matches('[data-nya-help],'+foreignTranslation)
    &&(!!e.closest(textScope)||element.matches(textScope)||!!element.querySelector(textScope));
  });
 }
 const lifecycle=watchDynamicSurface({
  doc,route:()=>mode.displayMode!=='original'&&publicPage()?doc.location.pathname+doc.location.search:null,
  host:()=>doc.querySelector(shell)??doc.querySelector(rootSelector()),
  locate:host=>host.matches(rootSelector())?host:host.querySelector(rootSelector()),
  anchors:target=>[target],
  candidates:shell+','+helpContent+',.search-results-list,.article-body',
  attributes:['class','id','role'],
  mount(target,host,signal){
   root=target;revision++;
   let timer:number|undefined;
   let release=()=>{};
   const observer=new MutationObserver(changes=>{
    if(signal.aborted||!changes.some(relevantText))return;
    scope?.clearTimeout(timer);timer=scope?.setTimeout(()=>void requestPaint(),140);
   });
   const options:MutationObserverInit={childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:['aria-label','title']};
   observer.observe(host,options);
   for(const region of doc.querySelectorAll('header,footer')){
    if(!host.contains(region)&&!region.closest(exclude))observer.observe(region,options);
   }
   if(mode.displayMode==='localized'){
    doc.documentElement.lang='zh-CN';
    // Preference was already known when this root arrived. The finite
    // visual wait is independent of the ongoing component discovery.
    if(!inSetMode&&/^\/hc\/en-us\/articles\//.test(doc.location.pathname))release=holdHelpArticle(doc);
   }
   void requestPaint()?.finally(release);
   return {dispose(){
    root=null;revision++;repaint=false;observer.disconnect();scope?.clearTimeout(timer);release();
    if(!publicPage()){diagrams.sync('original',mode.locale);restore();}
    else if(!target.isConnected||!target.matches(rootSelector()))restore(target);
   }};
  },
 });
 return {
  setMode(value:Mode){
   const next=/^zh(?:-(?:CN|Hans)(?:-|$)|$)/i.test(value.locale)?value:{displayMode:'original' as const,locale:value.locale};
   const changed=next.displayMode!==mode.displayMode||next.locale!==mode.locale,previousRoot=root;
   if(changed){
    revision++;repaint=false;restore();mode=next;
    diagrams.sync(mode.displayMode,mode.locale);
   }
   inSetMode=true;
   try{lifecycle.refresh();}
   finally{inSetMode=false;}
   if(changed&&root&&root===previousRoot){
    if(mode.displayMode==='localized')doc.documentElement.lang='zh-CN';
    return requestPaint();
   }
   return painting;
  },
  dispose(){
   if(disposed)return;
   disposed=true;revision++;repaint=false;lifecycle.dispose();
   disposeToc();diagrams.dispose();restore();style.remove();
  },
 };
}

