import {button,el} from './ui';
import {setIcon} from './icons';
import {uiLabel} from './locale/ui-language';
import {safeWorkLink as safeLink} from './work-safe-link';

const tagByType:Record<string,string>={
 paragraph:'p','heading-one':'h1','bulleted-list':'ul','numbered-list':'ol','list-item':'li',link:'a'
};
const typeByTag:Record<string,string>={
 P:'paragraph',DIV:'paragraph',H1:'heading-one',UL:'bulleted-list',OL:'numbered-list',LI:'list-item',A:'link'
};
const marks=['bold','italic','underline','strikethrough'] as const;
type Marks=Partial<Record<typeof marks[number],boolean>>;
type DocNode=Record<string,any>;
const blank=()=>({text:''});
const paragraph=(text='')=>({type:'paragraph',children:[{text}]});
function normalize(value:string):DocNode[]{
 try{const parsed=JSON.parse(value);if(Array.isArray(parsed))return parsed.length?parsed:[paragraph()]}catch{}
 return value.replace(/\r\n?/g,'\n').split('\n').map(paragraph);
}
function sameMeta(a:DocNode,b:DocNode){
 const keys=Object.keys(a).filter(k=>k!=='text'),others=Object.keys(b).filter(k=>k!=='text');
 return keys.length===others.length&&keys.every(key=>Object.hasOwn(b,key)&&JSON.stringify(a[key])===JSON.stringify(b[key]));
}
function inlinePush(out:DocNode[],node:DocNode){
 const last=out.at(-1);
 if(typeof node.text==='string'&&typeof last?.text==='string'&&sameMeta(last,node))last.text+=node.text;
 else out.push(node);
}
function plainText(node:Node){return node.textContent||''}

/** Local editor projecting native Slate nodes into a single browser editing surface.
 * The projection carries source metadata; only the edited DOM is serialized. */
export function richPresetField(parent:HTMLElement,label:string,value:string){
 const region=el('div','',parent) as HTMLDivElement;
 region.className='vtq-field rich-preset-field';
 if(label)el('span',label,region);
 const surface=el('div','',region) as HTMLDivElement;
 surface.className='wp-rich-surface';surface.contentEditable='true';surface.setAttribute('role','textbox');
 surface.setAttribute('aria-multiline','true');surface.setAttribute('aria-label',label||uiLabel('作品描述'));
 const toolbar=el('div','',region) as HTMLDivElement;
 toolbar.className='wp-rich-toolbar';toolbar.setAttribute('role','toolbar');toolbar.setAttribute('aria-label',uiLabel('文本格式'));
 const source=new Map<string,DocNode>();let seq=0;
 function remember(element:HTMLElement,node:DocNode){
  const {children,text,...meta}=node;
  if(Object.keys(meta).length){const key=String(++seq);source.set(key,meta);element.dataset.nyaRichNode=key}
 }
 function originalOf(node:HTMLElement){return source.get(node.dataset.nyaRichNode??'')||{}}
 function draw(node:DocNode,host:HTMLElement){
  if(!node||typeof node!=='object')return;
  if(typeof node.text==='string'){
   const span=document.createElement('span');
   remember(span,node);
   if(node.bold)span.style.fontWeight='700';
   if(node.italic)span.style.fontStyle='italic';
   if(node.underline||node.strikethrough)span.style.textDecoration=[node.underline?'underline':'',node.strikethrough?'line-through':''].filter(Boolean).join(' ');
   span.textContent=node.text;host.append(span);return;
  }
  if(!Array.isArray(node.children))return;
  const tag=tagByType[node.type]||(host.closest('a')?'span':'div');
  const element=document.createElement(tag);remember(element,node);
  if(tag==='a'){
   const link=element as HTMLAnchorElement;const href=safeLink(String(node.url??''));
   if(href)link.setAttribute('href',href);
   link.tabIndex=-1;
  }
  host.append(element);
  for(const child of node.children)draw(child,element);
  if(tag!=='a'&&!element.textContent&&!element.querySelector('br'))element.append(document.createElement('br'));
 }
 normalize(value).forEach(node=>draw(node,surface));
 const originalHTML=surface.innerHTML;

 function markState(node:HTMLElement,inherited:Marks):Marks{
  const active={...inherited},style=node.style,tag=node.tagName;
  if(tag==='B'||tag==='STRONG')active.bold=true;
  if(tag==='I'||tag==='EM')active.italic=true;
  if(tag==='U')active.underline=true;
  if(tag==='S'||tag==='STRIKE'||tag==='DEL')active.strikethrough=true;
  if(style.fontWeight)active.bold=style.fontWeight==='bold'||Number(style.fontWeight)>=600;
  if(style.fontStyle)active.italic=style.fontStyle==='italic'||style.fontStyle==='oblique';
  const decoration=style.textDecorationLine||style.textDecoration;
  if(decoration){active.underline=decoration.includes('underline');active.strikethrough=decoration.includes('line-through')}
  return active;
 }
 const typeOf=(node:HTMLElement)=>{
  const stored=originalOf(node).type;
  return typeof stored==='string'&&!Object.hasOwn(tagByType,stored)?stored:typeByTag[node.tagName];
 };
 function inline(node:Node,inherited:Marks,metadata:DocNode={}):DocNode[]{
  const leaf=(text:string,m=inherited,meta=metadata)=>{
   const result={...meta,text};
   for(const key of marks){delete result[key];if(m[key])result[key]=true}
   return result;
  };
  if(node.nodeType===Node.TEXT_NODE)return [leaf(node.textContent||'')];
  if(!(node instanceof HTMLElement))return [];
  if(node.tagName==='BR')return [leaf('\n')];
  const {type,url,...preserved}=originalOf(node);
  const active=markState(node,inherited),merged=type?metadata:{...metadata,...preserved};
  const children:DocNode[]=[];
  for(const child of node.childNodes)for(const result of inline(child,active,merged))inlinePush(children,result);
  if(node.tagName==='A'){
   const href=node.getAttribute('href')??url;
   return typeof href==='string'&&href?[{...preserved,type:'link',url:href,children:children.length?children:[leaf('',active,merged)]}]:children;
  }
  if(typeof type==='string'&&!Object.hasOwn(tagByType,type))return [{...preserved,type,children:children.length?children:[leaf('',active,merged)]}];
  if(node.tagName==='SPAN'&&!node.childNodes.length&&Object.keys(preserved).length)return [leaf('',active,merged)];
  return children;
 }
 function lines(parent:HTMLElement){
  const doc:DocNode[]=[];
  let loose:DocNode[]=[];
  const flush=()=>{if(loose.length){doc.push({type:'paragraph',children:loose});loose=[]}};
  for(const node of parent.childNodes){
   if(node instanceof HTMLElement&&typeOf(node)&&typeOf(node)!=='link'){
    flush();
    if(typeOf(node)==='paragraph'&&[...node.children].some(child=>/^(UL|OL)$/.test(child.tagName))){
     // Chromium occasionally creates a list inside the source paragraph.
     // Slate lists are block siblings, never children of a paragraph.
     const {type,...metadata}=originalOf(node);
     const active=markState(node,{});let leaves:DocNode[]=[];
     const flushPart=()=>{if(leaves.length){doc.push({...metadata,type:'paragraph',children:leaves});leaves=[]}};
     for(const child of node.childNodes){
      if(child instanceof HTMLElement&&/^(UL|OL)$/.test(child.tagName)){flushPart();doc.push({...metadata,...block(child)});}
      else for(const result of inline(child,active))inlinePush(leaves,result);
     }
     flushPart();
    }else doc.push(block(node));
   }else for(const child of inline(node,{}))inlinePush(loose,child);
  }
  flush();return doc;
 }
 function block(node:HTMLElement):DocNode{
  const type=typeOf(node)||'paragraph',active=markState(node,{});
  const children:DocNode[]=[];
  if(type==='numbered-list'||type==='bulleted-list'){
   for(const child of node.children)if(child instanceof HTMLElement&&child.tagName==='LI')children.push(block(child));
  }else{
   for(const child of node.childNodes){
    if(child instanceof HTMLElement&&/^(UL|OL)$/.test(child.tagName)){children.push(block(child));continue}
    if(child instanceof HTMLElement&&/^(P|DIV)$/.test(child.tagName)&&type==='list-item'&&children.length)inlinePush(children,{text:'\n'});
    for(const item of inline(child,active))inlinePush(children,item);
   }
   if(children.length===1&&children[0].text==='\n'&&!plainText(node))children[0].text='';
  }
  return {...originalOf(node),type,children:children.length?children:type==='numbered-list'||type==='bulleted-list'?[{type:'list-item',children:[blank()]}]:[blank()]};
 }

 const doc=surface.ownerDocument;
 const activeSelection=()=>{const tree=surface.getRootNode() as ShadowRoot & {getSelection?:()=>Selection|null};return tree.getSelection?.()??doc.getSelection()};
 let knownRange:Range|undefined;
 function rememberSelection(){
  const selection=activeSelection();
  if(selection?.rangeCount&&surface.contains(selection.getRangeAt(0).commonAncestorContainer))knownRange=selection.getRangeAt(0).cloneRange();
 }
 function restore(prior=knownRange){
  const sel=activeSelection();
  if(!sel)return;
  surface.focus();
  const range=prior&&surface.contains(prior.commonAncestorContainer)?prior:doc.createRange();
  if(range!==prior){range.selectNodeContents(surface);range.collapse(false)}
  sel.removeAllRanges();sel.addRange(range);
 }
 const controls=new Map<string,HTMLButtonElement>();
 function activeFormats(){
  const blockName=String(doc.queryCommandValue('formatBlock')||'').toLowerCase();
  for(const [command,control] of controls){
   const pressed=command==='formatBlock'?blockName==='h1':doc.queryCommandState(command);
   control.setAttribute('aria-pressed',String(pressed));
  }
 }
 function format(command:string,arg?:string){
  if(surface.matches(':focus'))rememberSelection();restore();doc.execCommand(command,false,arg);rememberSelection();activeFormats();
 }
 const selectionChanged=()=>{rememberSelection();if(surface.contains(doc.activeElement)||surface.getRootNode() instanceof ShadowRoot&&surface.contains((surface.getRootNode() as ShadowRoot).activeElement))activeFormats()};
 surface.addEventListener('keydown',event=>{
  if(event.key==='Enter'&&!event.isComposing&&event.shiftKey){
   event.preventDefault();doc.execCommand('insertLineBreak',false);rememberSelection();
  }
 });
 surface.addEventListener('paste',event=>{
  event.preventDefault();
  const text=event.clipboardData?.getData('text/plain');
  if(text)doc.execCommand('insertText',false,text);
  rememberSelection();
 });
 surface.addEventListener('drop',event=>event.preventDefault());
 surface.addEventListener('auxclick',event=>{if((event.target as Element).closest?.('a'))event.preventDefault()});
 surface.addEventListener('dragover',event=>event.preventDefault());
 surface.addEventListener('click',event=>{
  if((event.target as Element).closest?.('a'))event.preventDefault();
  selectionChanged();
 });
 for(const kind of ['keyup','pointerup','input'] as const)surface.addEventListener(kind,selectionChanged);
 const labelAction=(glyph:string,text:string,cmd:string,act:()=>void)=>{
  const action=button(toolbar,glyph,act) as HTMLButtonElement;
  const labelText=uiLabel(text);action.title=labelText;action.setAttribute('aria-label',labelText);
  action.addEventListener('mousedown',event=>event.preventDefault());
  action.dataset.format=cmd;
  if(cmd==='bold')action.style.fontWeight='700';
  if(cmd==='italic')action.style.fontStyle='italic';
  if(cmd==='underline')action.style.textDecoration='underline';
  return action;
 };
 for(const [glyph,text,command] of [['H','标题格式','formatBlock'],['B','加粗','bold'],['I','斜体','italic'],['U','下划线','underline']]){
  controls.set(command,labelAction(glyph,text,command,()=>format(command,command==='formatBlock'?(doc.queryCommandValue('formatBlock')==='h1'?'p':'h1'):undefined)));
 }
 const linkRow=el('form','',region) as HTMLFormElement;
 linkRow.className='wp-rich-link';linkRow.hidden=true;
 const linkInput=el('input','',linkRow) as HTMLInputElement;
 linkInput.type='text';linkInput.inputMode='url';linkInput.placeholder='https://';
 linkInput.setAttribute('aria-label',uiLabel('链接地址'));
 const ok=el('button',uiLabel('添加链接'),linkRow) as HTMLButtonElement;ok.type='submit';
 let linkRange:Range|undefined;
 const link=labelAction('','添加链接','createLink',()=>{
  if(surface.matches(':focus'))rememberSelection();linkRange=knownRange?.cloneRange();linkInput.value='';linkInput.setCustomValidity('');linkRow.hidden=false;linkInput.focus();
 });
 setIcon(link,'link',uiLabel('添加链接'));
 function closeLink(){linkRow.hidden=true;restore(linkRange);linkRange=undefined}
 const cancel=button(linkRow,'',closeLink);setIcon(cancel,'close',uiLabel('取消'));
 linkInput.oninput=()=>linkInput.setCustomValidity('');
 linkInput.addEventListener('keydown',event=>{if(event.key==='Escape'){event.stopPropagation();closeLink()}});
 linkRow.onsubmit=event=>{
  event.preventDefault();
  const value=safeLink(linkInput.value.trim());
  if(!value){linkInput.setCustomValidity(uiLabel('请输入有效链接'));linkInput.reportValidity();return}
  closeLink();
  const selection=activeSelection();
  if(selection?.isCollapsed){
   doc.execCommand('insertText',false,value);
   // Chromium doesn't link an empty range. Select the just-inserted URL and use the same native edit action.
   const range=selection.getRangeAt(0);
   if(range.startContainer.nodeType===Node.TEXT_NODE&&range.startOffset>=value.length){
    const start=range.startOffset-value.length;
    if(range.startContainer.textContent?.slice(start,range.startOffset)===value){
     range.setStart(range.startContainer,start);selection.removeAllRanges();selection.addRange(range);
     doc.execCommand('createLink',false,value);selection.collapseToEnd();
    }
   }
  }else doc.execCommand('createLink',false,value);
  rememberSelection();activeFormats();
 };
 for(const [glyph,text,cmd] of [['≡','项目列表','insertUnorderedList'],['≣','编号列表','insertOrderedList']])controls.set(cmd,labelAction(glyph,text,cmd,()=>format(cmd)));
 activeFormats();
 return {element:region,read:()=>{
  if(surface.innerHTML===originalHTML)return value;
  const result=lines(surface);
  return JSON.stringify(result.length?result:[paragraph()]);
 }};
}