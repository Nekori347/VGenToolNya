import {ui} from '../../src/locale/ui-language';
import {el} from '../../src/ui';
import {setIcon} from '../../src/icons';

let modelId=0;
export function appendAiModelPicker(parent:HTMLElement,label:string,{inherit=false,description,changed,onOpen}: {inherit?:boolean;description:string;changed:()=>void;onOpen:()=>void}){
 const wrapper=el('div','',parent);wrapper.className='sf-ai-model';
 const title=el('span',label,wrapper),id='sf-ai-model-'+(++modelId);title.id=id+'-label';title.className='sf-setting-name';
 const trigger=el('button','',wrapper) as HTMLButtonElement;trigger.type='button';trigger.className='sf-ai-model-trigger';
 const selection=el('span','',trigger);selection.id=id+'-selected';
 setIcon(el('span','',trigger),'chevron-up','');trigger.setAttribute('aria-labelledby',title.id+' '+selection.id);trigger.setAttribute('aria-expanded','false');
 const desc=el('small',description,wrapper);desc.className='sf-setting-description';
 const panel=el('div','',wrapper);panel.className='sf-ai-model-menu';panel.hidden=true;panel.id=id+'-menu';trigger.setAttribute('aria-controls',panel.id);
 const search=el('input','',panel) as HTMLInputElement;search.type='search';search.placeholder=ui('optModel.search');search.setAttribute('aria-label',ui('optModel.searchLabel', {label}));
 const list=el('div','',panel);list.className='sf-ai-model-list';list.setAttribute('role','group');list.setAttribute('aria-label',ui('optModel.choices', {label}));
 const add=el('button',ui('optModel.addCustom'),panel) as HTMLButtonElement;add.type='button';add.className='sf-ai-model-custom';
 const custom=el('div','',panel);custom.className='sf-ai-model-custom-input';custom.hidden=true;
 const input=el('input','',custom) as HTMLInputElement;input.type='text';input.maxLength=160;input.autocomplete='off';input.spellcheck=false;
 input.setAttribute('aria-label',ui('optModel.customLabel', {label}));input.placeholder=ui('optModel.placeholder');
 const accept=el('button',ui('optModel.use'),custom) as HTMLButtonElement;accept.type='button';accept.disabled=true;
 const unavailable=el('small','',wrapper);unavailable.className='sf-ai-model-warning';unavailable.hidden=true;
 let value='',models:string[]=[],authoritative=false;
 const empty=inherit?ui('optModel.inherit'):ui('optModel.select');
 const paint=()=>{
  selection.textContent=value||empty;selection.title=value;
  unavailable.hidden=!(value&&authoritative&&!models.includes(value));
  unavailable.textContent=unavailable.hidden?'':ui('optModel.unavailable');
 };
 const close=()=>{panel.hidden=true;trigger.setAttribute('aria-expanded','false');custom.hidden=true};
 const choose=(next:string)=>{value=next;paint();close();trigger.focus();changed()};
 const renderMenu=()=>{
  const q=search.value.trim().toLocaleLowerCase();list.replaceChildren();
  const choices=models.filter(model=>model.toLocaleLowerCase().includes(q));
  const item=(key:string,text:string)=>{
   const option=el('button',text,list) as HTMLButtonElement;option.type='button';option.title=text;option.setAttribute('aria-pressed',String(key===value));option.onclick=()=>choose(key);
  };
  if(inherit&&!q)item('',ui('optModel.inherit'));
  for(const key of choices)item(key,key);
  if(!choices.length){const hint=el('span',q?ui('optModel.noMatch'):models.length?ui('optModel.noMatch'):ui('optModel.noList'),list);hint.className='sf-ai-help'}
 };
 trigger.onclick=()=>{
  if(!panel.hidden){close();return}
  onOpen();panel.hidden=false;trigger.setAttribute('aria-expanded','true');search.value='';renderMenu();search.focus();
 };
 search.oninput=renderMenu;
 search.onkeydown=e=>{if(e.key==='ArrowDown'){e.preventDefault();list.querySelector('button')?.focus()}};
 wrapper.addEventListener('keydown',e=>{if(e.key==='Escape'&&!panel.hidden){e.preventDefault();e.stopPropagation();close();trigger.focus()}});
 wrapper.addEventListener('focusout',e=>{if(!panel.hidden&&e.relatedTarget instanceof Node&&!wrapper.contains(e.relatedTarget))close()});
 add.onclick=()=>{custom.hidden=false;input.value=value&&!models.includes(value)?value:'';accept.disabled=!input.value.trim();input.focus()};
 input.oninput=()=>{accept.disabled=!input.value.trim()};input.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();if(!accept.disabled)accept.click()}};
 accept.onclick=()=>{if(input.value.trim())choose(input.value.trim())};
 paint();
 return {get value(){return value},setValue(next:string){value=next;paint()},setCatalog(next:string[],complete:boolean){models=next;authoritative=complete;paint();if(!panel.hidden)renderMenu()},
  disable(disabled:boolean){trigger.disabled=disabled;if(disabled)close()},close};
}
