import {protectOwnUI} from './isolation';
import {styleSecondary} from './appearance';
type Pair={en:string;zh:string|null};
const controls=new Map<HTMLSelectElement,{hint:HTMLElement;refresh:()=>void;dispose:()=>void}>();
/** Keep native option picker, keyboard, focus and change handlers. Never set value or dispatch events. */
export function nativeSelectHint(select:HTMLSelectElement,locale:string|undefined,pair:(o:HTMLOptionElement)=>Pair){
 const old=controls.get(select);if(!locale){old?.dispose();controls.delete(select);return}if(old){old.refresh();return}
 const hint=protectOwnUI(document.createElement('small'));hint.dataset.nyaI18n='';hint.dataset.nyaNativeSelectHint='';hint.id='nya-select-caption-'+crypto.randomUUID();const before=select.getAttribute('aria-describedby');select.setAttribute('aria-describedby',[before,hint.id].filter(Boolean).join(' '));
 hint.lang=locale;
 const wrapper=select.closest('.selectWrapper')||select;wrapper.after(hint);
 const refresh=()=>{const p=select.selectedOptions[0];const value=p?pair(p):null;const text=value?.zh||'';if(hint.textContent!==text)hint.textContent=text;if(hint.hidden!==!text)hint.hidden=!text;hint.style.fontSize=Math.max(9,Math.min(14,parseFloat(getComputedStyle(select).fontSize)*.76))+'px';hint.style.display=text?'block':'none';hint.style.lineHeight='1.3';if(select.closest('.productStatusSelectContainer'))hint.style.backgroundColor=getComputedStyle(select).backgroundColor;styleSecondary(hint,select)};
 select.addEventListener('change',refresh);controls.set(select,{hint,refresh,dispose:()=>{hint.remove();const remaining=(select.getAttribute('aria-describedby')||'').split(/\s+/).filter(id=>id&&id!==hint.id);if(remaining.length)select.setAttribute('aria-describedby',remaining.join(' '));else select.removeAttribute('aria-describedby');select.removeEventListener('change',refresh)}});refresh();
}
export function syncSelects(){for(const [select,c]of controls)if(select.isConnected)c.refresh()}
export function pruneSelects(){for(const [select,c]of controls)if(!select.isConnected){c.dispose();controls.delete(select)}}
export function disposeSelects(){for(const c of controls.values())c.dispose();controls.clear()}
export const selectCSS='[data-nya-native-select-hint]{margin-top:.15em;font-weight:400;white-space:normal}[data-nya-language="bilingual"] .productStatusSelectContainer select{border-bottom-left-radius:0;border-bottom-right-radius:0}[data-nya-language="bilingual"] .productStatusSelectContainer [data-nya-native-select-hint]{margin:0;padding:0 .65em .3em;border-radius:0 0 1rem 1rem;text-align:center;box-sizing:border-box}';
