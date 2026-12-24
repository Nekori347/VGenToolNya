import {mountHelpIllustrationCaptions} from './help-illustration-captions';
import {agePolicy,guide,helpPolicyArticle,helpPolicyAttachments} from './help-policy-data';

type Mode='original'|'localized'|'bilingual';
type Kind=keyof typeof helpPolicyAttachments;
const assetHost='https://help.vgen.co';
const registry=new Map<string,Kind>(Object.entries(helpPolicyAttachments).map(([name,id])=>[id,name as Kind]));
const svgNs='http://www.w3.org/2000/svg';
const id=(name:string)=>'nya-help-age-'+name;

export function resolveHelpPolicyDiagram(page:string,src:string):Kind|undefined{
 try{
  const doc=new URL(page), image=new URL(src,doc);
  if(doc.origin!==assetHost||!new RegExp('^/hc/en-us/articles/'+helpPolicyArticle+'(?:-[^/]+)?/?$').test(doc.pathname))return;
  if(image.origin!==assetHost)return;
  return registry.get(/^\/hc\/article_attachments\/(\d+)\/?$/.exec(image.pathname)?.[1]??'');
 }catch{return;}
}
const CSS=`
[data-nya-policy]{container-type:inline-size;margin:1.25rem 0;color:#f5f7fc;overflow-wrap:anywhere;isolation:isolate;font-family:var(--nya-help-native-family,inherit)}
[data-nya-policy] .nya-policy-inner{background:#303f69;border-radius:1.35rem;padding:clamp(1rem,4cqi,2.2rem);color:#f5f7fc;line-height:1.62}
[data-nya-policy] .nya-policy-inner :is(h2,h3,h4,p,li){color:inherit;margin:0}
[data-nya-policy] .nya-policy-inner p+p,[data-nya-policy] .nya-policy-inner ul{margin-top:.45em}
[data-nya-policy] .nya-policy-inner :is(h2,h3){color:#c0ff29;font-weight:850;line-height:1.24;letter-spacing:0}
[data-nya-policy] .nya-policy-inner h2{font-size:clamp(1.75rem,6cqi,3.35rem);margin-block:.18em .55em}
[data-nya-policy] .nya-policy-inner h3{font-size:clamp(1.25rem,3.7cqi,2rem);margin-block:1.15em .55em}
[data-nya-policy] .nya-policy-inner h4{font-size:1.04rem;font-weight:800;margin-bottom:.28em}
[data-nya-policy] .nya-policy-kicker{font-weight:700;font-size:.875rem;opacity:.92}
[data-nya-policy] .nya-policy-well{margin:.5rem 0;padding:.8rem 1rem;border-radius:.9rem;background:#475576}
[data-nya-policy] .nya-policy-lime{background:#c0ff29;color:#1c280c}
[data-nya-policy] .nya-policy-pink{background:#7e315c}
[data-nya-policy] .nya-policy-violet{background:#513e7d}
[data-nya-policy] .nya-policy-cols{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:.5rem}
[data-nya-policy] ol.nya-policy-steps{list-style:decimal;margin:0;padding-inline-start:1.7em}
[data-nya-policy] ol.nya-policy-steps li{padding:.45rem .55rem;margin:.35rem 0;border:1px solid #adb8cd;border-radius:1rem}
[data-nya-policy] table.nya-policy-matrix{width:100%;table-layout:fixed;border-collapse:separate;border-spacing:0;background:#fff;color:#263149;border-radius:1rem;overflow:hidden;border:none;margin:0}
[data-nya-policy] .nya-policy-matrix :is(th,td){padding:.55rem .35rem;text-align:center;color:#263149;font-size:clamp(.69rem,2.35cqi,.92rem);line-height:1.42;border:0;border-bottom:1px solid #e2e6ec;vertical-align:middle}
[data-nya-policy] .nya-policy-matrix tbody th{text-align:left;padding-left:.75em;color:#203453}
[data-nya-policy] .nya-policy-matrix th small{display:block;opacity:.82;font-size:.78em;font-weight:normal;margin-top:.2em}
[data-nya-policy] .nya-policy-row-title{font-weight:850}
[data-nya-policy] .nya-policy-tag{display:inline-block;padding:.3em .52em;border-radius:1rem;font-weight:750;color:#fff}
[data-nya-policy] .nya-policy-tag.none{background:#e9edf1;color:#334059}
[data-nya-policy] .nya-policy-tag.revealing{background:#a33e59}
[data-nya-policy] .nya-policy-tag.art{background:#14786e}
[data-nya-policy] .nya-policy-tag.suggestive{background:#96285e}
[data-nya-policy] .nya-policy-tag.sexual{background:#6546a5}
[data-nya-policy] .nya-policy-original{display:block;color:#c0ff29!important;font-size:.86rem;margin-top:.75rem;text-decoration:underline}
[data-nya-policy] .nya-policy-open{cursor:pointer;font-size:1rem;font-weight:750;background:#303f69;color:#eafdce;padding:.65rem 1rem;border-radius:.75rem}
[data-nya-policy] details[open]>.nya-policy-open{margin-bottom:.5rem}
[data-nya-policy] :is(a,summary):focus-visible{outline:2px solid #fff;outline-offset:2px}
[data-nya-policy] svg.nya-policy-svg{width:100%;height:auto;display:block;overflow:visible;margin:.65rem 0}
[data-nya-policy] svg.nya-policy-svg text{font-family:inherit}
[data-nya-policy] .nya-policy-branches{display:block;padding:0;margin:0}
[data-nya-policy] .nya-policy-branches a{color:#eafb9f;text-decoration:underline}
[data-nya-policy] .nya-policy-branches summary{cursor:pointer; color:#eafb9f; font-weight:750}
[data-nya-policy] .nya-policy-branches header{font-weight:800;color:#c0ff29}
[data-nya-policy] .nya-policy-branches ul{padding-inline-start:1.3em}
[data-nya-policy] .nya-policy-coverage{background:#f9fafc;color:#263149;border-radius:.85rem;padding:.7rem}
[data-nya-policy] .nya-policy-coverage :is(h4,li){color:#263149}
[data-nya-policy] .nya-policy-coverage svg{display:block;width:100%;max-height:12rem;padding:.1rem}
[data-nya-policy] .nya-policy-coverage ol{padding-inline-start:1.3rem;margin-bottom:0}
[data-nya-help=policy-original-hidden]{display:none!important}
@container(max-width:560px){
 [data-nya-policy] .nya-policy-branches{display:block}
 [data-nya-policy] svg.nya-policy-svg{display:none}
 [data-nya-policy] .nya-policy-cols:not(.coverage){grid-template-columns:minmax(0,1fr)}
 [data-nya-policy] .nya-policy-inner{padding:.9rem}
 [data-nya-policy] .nya-policy-matrix :is(th,td){padding:.38rem .18rem}
}
`;
function el(doc:Document, tag:string,text?:string,className?:string){
 const e=doc.createElement(tag);
 if(text!==undefined)e.textContent=text;
 if(className)e.className=className;
 return e;
}
function vec(doc:Document,tag:string,attrs:Record<string,string>,value?:string){
 const node=doc.createElementNS(svgNs,tag);
 for(const [key,data] of Object.entries(attrs))node.setAttribute(key,data);
 if(value!==undefined)node.textContent=value;
 return node;
}
function well(doc:Document,parent:Element,title:string,text:string,className=''){
 const block=el(doc,'section',undefined,'nya-policy-well '+className);
 block.append(el(doc,'h4',title),el(doc,'p',text));parent.append(block);return block;
}
function bullets(doc:Document,items:readonly string[]){
 const ul=el(doc,'ul');
 for(const v of items)ul.append(el(doc,'li',v));
 return ul;
}
function coverageFigure(doc:Document,index:number){
 const fig=el(doc,'section',undefined,'nya-policy-coverage');
 const data=guide.coverage[index];
 fig.append(el(doc,'h4',data.name));
 const svg=vec(doc,'svg',{viewBox:'0 0 225 225',role:'img','aria-label':data.name+'的橙色衣着覆盖区域示意'});
 svg.append(vec(doc,'path',{d:'M91 18V31L58 43Q43 50 40 75L24 162Q24 176 32 174L47 143L51 114L56 204H94L113 171L132 204H169L176 114L181 143L195 174Q205 176 202 162L185 75Q182 50 167 43L134 31V18',fill:'#f9fafc',stroke:'#263149','stroke-width':'4','stroke-linejoin':'round','stroke-linecap':'round'}));
 svg.append(vec(doc,'path',{d:'M56 128Q75 126 88 133L113 138L138 133Q152 126 174 128L175 174L131 188L113 170L94 188L54 173Z',fill:'#f1772b'}));
 if(index===0)svg.append(vec(doc,'path',{d:'M58 67Q71 52 93 55Q106 57 113 66Q117 57 134 55Q155 52 168 67L166 101Q138 108 113 103Q88 108 60 101Z',fill:'#f1772b'}));
 else svg.append(vec(doc,'rect',{x:'71',y:'75',width:'23',height:'19',rx:'3',fill:'#f1772b'}),vec(doc,'rect',{x:'130',y:'75',width:'23',height:'19',rx:'3',fill:'#f1772b'}));
 const callouts=index===0?[[87,62,39,57],[58,78,24,79],[68,98,38,109],[60,137,20,143],[106,159,72,200]]:[[91,83,50,80],[172,138,204,143],[124,157,168,207],[152,173,201,190]];
 const numbered=el(doc,'ol');
 for(const [i,[tx,ty,x,y]] of callouts.entries()){
  svg.append(vec(doc,'path',{d:'M'+tx+' '+ty+' L'+x+' '+y,stroke:'#71411e','stroke-width':'1.4',fill:'none','data-coverage-callout':String(i+1)}),vec(doc,'circle',{cx:String(x),cy:String(y),r:'9',fill:'#273854'}),vec(doc,'text',{x:String(x),y:String(y+4),fill:'#fff','text-anchor':'middle','font-size':'11','font-weight':'800'},String(i+1)));
  numbered.append(el(doc,'li',data.labels[i]));
 }
 fig.append(svg,numbered);return fig;
}
function renderGuide(doc:Document,inner:HTMLElement){
 inner.append(el(doc,'p','画师参考','nya-policy-kicker'),el(doc,'h2',guide.title),el(doc,'h3','前言'));
 const pre=el(doc,'div',undefined,'nya-policy-cols');
 for(const [title,text] of guide.opening)well(doc,pre,title,text,'nya-policy-lime');
 inner.append(pre,el(doc,'h3','如何判断标签'));
 const steps=el(doc,'ol',undefined,'nya-policy-steps');
 for(const text of guide.steps)steps.append(el(doc,'li',text));
 inner.append(steps,el(doc,'h3','标签对照表'));
 const table=el(doc,'table',undefined,'nya-policy-matrix');
 table.setAttribute('aria-label','按裸露程度和性化语境对照 VGen 标签');
 const thead=el(doc,'thead'), tr=el(doc,'tr');
 for(const name of ['衣着与裸露程度',...guide.levels]){
  const th=el(doc,'th',name);th.setAttribute('scope','col');tr.append(th);
 }
 thead.append(tr);table.append(thead);
 const body=el(doc,'tbody');
 for(const row of guide.rows){
  const line=el(doc,'tr'), title=el(doc,'th',undefined,'nya-policy-row-title');
  title.setAttribute('scope','row');title.append(el(doc,'span',row.title),el(doc,'small',row.note));line.append(title);
  for(const tag of row.tags){
   const td=el(doc,'td');td.append(el(doc,'span',guide.tags[tag],'nya-policy-tag '+tag));line.append(td);
  }
  body.append(line);
 }
 table.append(body);inner.append(table,el(doc,'p',guide.matrixNote,'nya-policy-well'),el(doc,'h3','定义：性化语境与意图'));
 const types=el(doc,'div',undefined,'nya-policy-cols');
 const suggestive=well(doc,types,'性暗示','依语境与意图判断','nya-policy-pink');
 suggestive.append(bullets(doc,guide.suggestive));
 const explicit=well(doc,types,'露骨性内容','依语境与意图判断','nya-policy-violet');
 explicit.append(bullets(doc,guide.sexual));
 inner.append(types);well(doc,inner,'提醒',guide.reminder,'nya-policy-lime');well(doc,inner,'浪漫亲昵与性内容',guide.romance);
 inner.append(el(doc,'h3','定义：裸露程度'));
 well(doc,inner,'完整着装',guide.coverageIntro);
 const figures=el(doc,'div',undefined,'nya-policy-cols coverage');figures.append(coverageFigure(doc,0),coverageFigure(doc,1));
 inner.append(figures,el(doc,'p',guide.coverageNote,'nya-policy-well'));
 for(const [title,text] of guide.definitions)well(doc,inner,title,text);
}
const canvasNodes=[
 ['canon','设定年龄','设定是儿童吗？',281,10,198],
 ['ageUp','年龄设定变更','是否明确设定为更年长？',22,156,220],
 ['visual','外观年龄','按角色的设定年龄判断',342,155,204],
 ['visualUnknown','设定不明确','看起来像儿童吗？',225,261,202],
 ['visualAdult','成人设定','看起来像儿童吗？',526,261,201],
 ['behavior','行为年龄','是否试图表现得像儿童？',296,399,229],
] as const;
const canvasEdges=[
 ['canon','ageUp','是','M304 69 C260 105 153 86 133 152',247,95],
 ['canon','visualAdult','否','M360 70 C360 104 406 98 414 150',356,112],
 ['canon','visualUnknown','不明确','M438 70 C439 107 481 108 487 151',492,106],
 ['ageUp','visual','是','M243 184 L338 184',285,176],
 ['ageUp','deny','否','M90 218 C91 305 110 418 111 519',73,245],
 ['visualUnknown','deny','是','M254 324 C175 343 151 437 141 519',219,358],
 ['visualUnknown','allow','否','M418 325 C477 335 589 383 630 520',470,340],
 ['visualAdult','behavior','是','M549 324 C539 352 495 358 481 394',532,363],
 ['visualAdult','allow','否','M695 324 C716 385 706 472 668 521',709,365],
 ['behavior','deny','是','M318 463 C280 482 222 503 195 529',276,494],
 ['behavior','allow','否','M499 463 C535 480 550 504 578 529',546,493],
] as const;
function renderAge(doc:Document,inner:HTMLElement){
 inner.append(el(doc,'p','画师参考','nya-policy-kicker'),el(doc,'h2',agePolicy.title),el(doc,'p',agePolicy.intro));
 inner.append(el(doc,'p',agePolicy.canonNote,'nya-policy-well'));
 const chart=vec(doc,'svg',{viewBox:'0 0 760 579',class:'nya-policy-svg',role:'img','aria-label':'VGen 角色年龄判断流程。完整文字分支可展开下方的文字版。'});
 const defs=vec(doc,'defs',{}),marker=vec(doc,'marker',{id:'nya-help-age-arrow',viewBox:'0 0 10 10',refX:'8',refY:'5',markerWidth:'7',markerHeight:'7',orient:'auto'});
 marker.append(vec(doc,'path',{d:'M0,1 L9,5 L0,9',fill:'none',stroke:'#fff','stroke-width':'1.4','stroke-linejoin':'round'}));defs.append(marker);chart.append(defs);
 for(const [from,to,label,d,x,y] of canvasEdges){
  const edge=vec(doc,'path',{d,fill:'none',stroke:'#eef2fb','stroke-width':'1.75','stroke-linecap':'round','marker-end':'url(#nya-help-age-arrow)','data-policy-from':from,'data-policy-to':to,'data-policy-choice':label});
  const text=vec(doc,'text',{x:String(x),y:String(y),fill:'#fff','font-size':'17','font-weight':'750','text-anchor':'middle',stroke:'#303f69','stroke-width':'4','paint-order':'stroke fill'},label);
  chart.append(edge,text);
 }
 chart.append(vec(doc,'path',{d:'M399 218 L332 254 M500 218 L601 254',fill:'none',stroke:'#aab7cf','stroke-dasharray':'5 5','stroke-width':'1.2'}));
 for(const [key,title,question,x,y,w] of canvasNodes){
  const group=vec(doc,'g',{'data-policy-node':key});
  group.append(vec(doc,'rect',{x:String(x),y:String(y),width:String(w),height:'61',rx:'18',fill:'#bfff2a'}),vec(doc,'text',{x:String(x+w/2),y:String(y+25),fill:'#242c12','font-size':'21','font-weight':'850','text-anchor':'middle'},title),vec(doc,'text',{x:String(x+w/2),y:String(y+47),fill:'#292d1d','font-size':'16','font-weight':'550','text-anchor':'middle'},question));chart.append(group);
 }
 for(const [key,title,x] of [['deny',agePolicy.outcomes.deny,136],['allow',agePolicy.outcomes.allow,640]] as const){
  chart.append(vec(doc,'text',{x:String(x),y:'554',fill:'#c0ff29','font-size':'27','font-weight':'850','text-anchor':'middle','data-policy-node':key},title));
 }
 inner.append(chart);
 const details=el(doc,'details',undefined,'nya-policy-branches') as HTMLDetailsElement;
 details.open=!!doc.defaultView?.matchMedia('(max-width:600px)').matches;
 const summary=el(doc,'summary','展开文字版流程');
 details.append(summary);
 const list=el(doc,'ol');
 for(const step of agePolicy.steps){
  const item=el(doc,'li',undefined,'nya-policy-well');item.id=id(step.id);
  item.append(el(doc,'header',step.title),el(doc,'p',step.question));
  const paths=el(doc,'ul');
  for(const [label,target] of step.branches){
   const line=el(doc,'li',label+' → ');
   if(target==='visual'){
    for(const [j,fallback] of (['visualUnknown','visualAdult'] as const).entries()){
     if(j>0)line.append(doc.createTextNode(' ／ '));
     const stepName=agePolicy.steps.find(item=>item.id===fallback)?.title;
     const link=el(doc,'a',stepName) as HTMLAnchorElement;link.href='#'+id(fallback);line.append(link);
    }
   }else{
    const label=target==='allow'||target==='deny'?agePolicy.outcomes[target]:agePolicy.steps.find(x=>x.id===target)?.title;
    const link=el(doc,'a',label) as HTMLAnchorElement;link.href='#'+id(target);line.append(link);
   }
   paths.append(line);
  }
  item.append(paths);list.append(item);
 }
 for(const key of ['deny','allow'] as const){const item=el(doc,'li',agePolicy.outcomes[key],'nya-policy-well nya-policy-lime');item.id=id(key);list.append(item);}
 details.append(list);inner.append(details);
 inner.append(el(doc,'p',agePolicy.behaviorNote,'nya-policy-well'),el(doc,'p',agePolicy.siteNote,'nya-policy-well'));
}
function insertionTarget(image:HTMLImageElement){
 const anchor=image.closest('a');
 const content=(anchor??image).parentElement;
 return content?.matches('p,figure')&&content.querySelectorAll('img').length===1&&!content.textContent?.trim()?content:anchor??image;
}
function makeDiagram(doc:Document,kind:Kind,src:string,bilingual:boolean){
 const outer=el(doc,'section');outer.dataset.nyaHelp='policy-diagram';outer.dataset.nyaPolicy=kind;outer.lang='zh-CN';outer.translate=false;
 const inner=el(doc,'div',undefined,'nya-policy-inner');
 if(kind==='guide')renderGuide(doc,inner);else renderAge(doc,inner);
 const original=el(doc,'a','查看 VGen 原图（英文）','nya-policy-original') as HTMLAnchorElement;
 original.href=src;original.target='_blank';original.rel='noopener noreferrer';inner.append(original);
 if(bilingual){
  const details=el(doc,'details');details.append(el(doc,'summary','展开简体中文说明图','nya-policy-open'),inner);outer.append(details);
 }else outer.append(inner);
 return outer;
}
export function mountHelpPolicyDiagrams(doc:Document){
 const captions=mountHelpIllustrationCaptions(doc);
 const mounted=new Map<HTMLElement,{figure:HTMLElement;saved:string|null;mode:Mode}>();
 let style:HTMLStyleElement|undefined;
 function restore(target:HTMLElement){
  const state=mounted.get(target);if(!state)return;
  state.figure.remove();if(state.saved===null)target.removeAttribute('data-nya-help');else target.setAttribute('data-nya-help',state.saved);mounted.delete(target);
 }
 function sync(mode:Mode,locale:string){
  captions.sync(mode,locale);
  const enabled=mode!=='original'&&/^zh(?:-(?:CN|Hans)(?:-|$)|$)/i.test(locale);
  for(const [target,state] of mounted)if(!enabled||!target.isConnected||state.mode!==mode)restore(target);
  if(!enabled){style?.remove();style=undefined;return;}
  for(const image of doc.querySelectorAll<HTMLImageElement>('.article-body img[src]')){
   const src=image.getAttribute('src')??'';
   const kind=resolveHelpPolicyDiagram(doc.location.href,src);
   if(!kind)continue;
   const target=insertionTarget(image);if(mounted.has(target))continue;
   if(!style){style=doc.createElement('style');style.dataset.nyaHelp='policy-style';style.textContent=CSS;doc.head.append(style);}
   const figure=makeDiagram(doc,kind,new URL(src,doc.location.href).href,mode==='bilingual');
   const saved=target.getAttribute('data-nya-help');
   if(mode==='localized')target.setAttribute('data-nya-help','policy-original-hidden');
   target.after(figure);mounted.set(target,{figure,saved,mode});
  }
 }
 return {sync,dispose(){captions.dispose();for(const [target] of mounted)restore(target);style?.remove();style=undefined;}};
}
