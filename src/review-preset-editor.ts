import {el} from './ui';
import {setIcon} from './icons';
import {nativeUI,ui} from './locale/ui-language';
import {reviewNotables,reviewDifficulties,type ClientReviewDraft} from './review-preset-state';

const orderPresetLabel=(label:string)=>ui('orderPreset.'+label);
export const reviewChoiceName=(choice:boolean)=>orderPresetLabel(choice?'willWorkAgain':'willNotWorkAgain');
export const reviewTagName=(tag:string)=>{
 const position=[...reviewNotables,...reviewDifficulties].findIndex(name=>name===tag);
 return position<0?tag:nativeUI('feedback.reviewTag.'+position);
};
export function reviewCaption(row:ClientReviewDraft){
 const choice=row.wouldRecommend===null?'':reviewChoiceName(row.wouldRecommend);
 return [choice,...row.notables.map(reviewTagName),...row.difficulties.map(reviewTagName),
  orderPresetLabel(row.isAnonymous?'anonymousOn':'anonymousOff')].filter(Boolean).join(' · ');
}
export function reviewPreview(row:ClientReviewDraft){
 return [reviewCaption(row),row.reviewText].filter(Boolean).join('\n');
}
// Native ReviewScreen/ThumbsUpDownSelectInput, CheckableTag and small Switch use
// these semantic color roles. The extension options page owns its theme palette.
export const reviewControlsCSS=`
:host{--rv-neutral:rgb(12 9 13 / .05);--rv-neutral-hover:rgb(12 9 13 / .1);--rv-neutral-selected:rgb(12 9 13 / .6);--rv-selected-ink:#fff;--rv-icon:#717071;--rv-caption:#646265;--rv-error:#e13c40;--rv-error-hover:#f7cecf;--rv-success:#d3f887;--rv-warning:#ffdf85;--rv-switch-off:rgb(12 9 13 / .35);--rv-switch-on:#5e1bfd}
:host([data-dark]){--rv-neutral:rgb(255 255 255 / .1);--rv-neutral-hover:rgb(255 255 255 / .15);--rv-neutral-selected:rgb(255 255 255 / .6);--rv-selected-ink:#272734;--rv-icon:#eaeaec;--rv-caption:#b7b7c0;--rv-error:#f07d80;--rv-switch-off:rgb(255 255 255 / .35);--rv-switch-on:#537807}
.opm-review-choices{display:grid;gap:0;border:0;padding:0;margin:0 0 5px;min-inline-size:0}
.opm-review-choices legend{color:var(--rv-caption);font-size:.875rem;font-weight:440;line-height:1rem;padding:0;margin:0 0 10px}
.opm-review-choice legend{color:var(--wp-ink);font-size:1rem;font-weight:640;line-height:1.25rem;margin-block-end:12px}
@container(min-width:600px){.opm-review-choice legend{font-size:1.375rem;font-weight:440;line-height:1.625rem}}
.opm-review-choices .opm-choice-row{display:flex;align-items:start;gap:8px;flex-wrap:wrap}
.opm-review-choice .opm-choice-row{gap:12px 32px;margin-block-end:8px}
.opm-review-option{position:relative;cursor:pointer;max-inline-size:100%}
.opm-review-option > input:is([type=radio],[type=checkbox]){position:absolute;inset:0;inline-size:1px;block-size:1px;margin:0;opacity:0}
.opm-review-option:has(input:disabled){cursor:default;opacity:.52}
.opm-review-option:has(input:focus-visible) :is(.opm-review-orb,.opm-review-chip){outline:2px solid var(--nya-accent-text);outline-offset:2px}
.opm-review-gesture{display:inline-grid;justify-items:center;gap:2px;font-size:.75rem;font-weight:440;line-height:.9375rem;color:var(--rv-caption)}
.opm-review-orb{display:grid;place-items:center;inline-size:4rem;block-size:4rem;border-radius:50%;background:var(--rv-neutral);color:var(--rv-icon);transition:background-color .25s,color .25s}
.opm-review-orb svg{inline-size:2.5rem;block-size:2.5rem;display:block}
.opm-review-option[data-recommend="false"] .opm-review-orb svg{transform:rotate(180deg)}
.opm-review-gesture:is(:hover,:has(input:checked)){color:var(--wp-ink)}
.opm-review-gesture:not(:has(input:disabled)):is(:hover,:has(input:checked)) .opm-review-orb{background:var(--rv-success);color:#0c090d}
.opm-review-gesture[data-recommend="false"]:not(:has(input:disabled)):is(:hover,:has(input:checked)) .opm-review-orb{background:var(--rv-warning)}
.opm-review-chip{display:inline-flex;align-items:center;padding:.5rem .875rem;min-inline-size:0;max-inline-size:100%;box-sizing:border-box;border-radius:999px;background:var(--rv-neutral);color:var(--wp-ink);font-size:.875rem;font-weight:640;line-height:1rem;overflow-wrap:anywhere;transition:background-color .25s,color .25s}
.opm-review-option:not(:has(input:checked,input:disabled)):hover .opm-review-chip{background:var(--rv-neutral-hover)}
.opm-review-negative .opm-review-option:not(:has(input:checked,input:disabled)):hover .opm-review-chip{background:var(--rv-error-hover);color:#0c090d}
.opm-review-option:has(input:checked) .opm-review-chip{padding-inline-start:.5rem;background:var(--rv-neutral-selected);color:var(--rv-selected-ink)}
.opm-review-negative .opm-review-option:has(input:checked) .opm-review-chip{background:var(--rv-error)}
.opm-review-chip-check{display:none;inline-size:1rem;block-size:1rem;margin-inline-end:.25rem;flex:none}
.opm-review-chip-check svg{display:block;inline-size:100%;block-size:100%}
.opm-review-option:has(input:checked) .opm-review-chip-check{display:grid}
.wp .opm-review-body span{font-size:.875rem;font-weight:440;line-height:1rem;color:var(--rv-caption)}
.wp .order-preset-editor .opm-review-body textarea{min-block-size:152px;background:var(--rv-neutral);padding:.625rem 1rem;font-size:1rem;font-weight:440;line-height:1.375}
.wp .opm-review-body textarea::placeholder{color:var(--rv-caption)}
.opm-review-switch{display:flex;align-items:center;justify-content:space-between;gap:8px;font-size:.875rem;font-weight:640;line-height:1.25rem;margin-block:4px 2px}
.opm-review-switch input[type=checkbox][role=switch]{--sw-w:22px;--sw-h:14px;--sw-inset:1px;--nc-off:var(--rv-switch-off);--nc-on:var(--rv-switch-on);--nc-thumb:var(--rv-selected-ink);--nc-on-thumb:var(--rv-selected-ink)}
.opm-resource-note{border-block-start:1px solid var(--wp-line);margin-block-start:7px;padding-block-start:15px}
@media(prefers-reduced-motion:reduce){.opm-review-orb,.opm-review-chip{transition:none}}
`;
export function mountReviewChoices(form:HTMLFormElement,row:ClientReviewDraft,changed:()=>void){
 const fields:HTMLInputElement[]=[];
 const fieldset=(legend:string,className='')=>{
  const field=el('fieldset','',form);field.className='opm-review-choices '+className;
  el('legend',legend,field);
  const lane=el('div','',field);lane.className='opm-choice-row';return lane;
 };
 const make=(lane:HTMLElement,label:string,kind:'radio'|'checkbox',checked:boolean,action:(value:boolean)=>void,mark?:boolean)=>{
  const item=el('label','',lane);item.className='opm-review-option';
  if(mark!==undefined){item.classList.add('opm-review-gesture');item.dataset.recommend=String(mark)}
  const input=el('input','',item) as HTMLInputElement;input.type=kind;
  if(kind==='radio')input.name='nya-review-recommend';
  input.checked=checked;
  if(mark!==undefined){
   const orb=el('span','',item);orb.className='opm-review-orb';setIcon(orb,'thumb-up','');orb.setAttribute('aria-hidden','true');
   el('span',label,item);
  }else{
   const chip=el('span','',item);chip.className='opm-review-chip';
   const check=el('span','',chip);check.className='opm-review-chip-check';setIcon(check,'copyConfirmed','');check.setAttribute('aria-hidden','true');
   el('span',label,chip);
  }
  fields.push(input);input.addEventListener('change',()=>{action(input.checked);changed()});
 };
 const lane=fieldset(orderPresetLabel('workAgain'),'opm-review-choice');
 for(const value of [true,false])make(lane,nativeUI(value?'feedback.yes':'feedback.no'),'radio',row.wouldRecommend===value,checked=>{if(checked)row.wouldRecommend=value},value);
 const good=fieldset(nativeUI('feedback.great'));
 for(const tag of reviewNotables)make(good,reviewTagName(tag),'checkbox',row.notables.includes(tag),checked=>{
  row.notables=row.notables.filter(i=>i!==tag);if(checked)row.notables.push(tag);
 });
 const bad=fieldset(nativeUI('feedback.difficult'),'opm-review-negative');
 for(const tag of reviewDifficulties)make(bad,reviewTagName(tag),'checkbox',row.difficulties.includes(tag),checked=>{
  row.difficulties=row.difficulties.filter(i=>i!==tag);if(checked)row.difficulties.push(tag);
 });
 return ()=>{
  const label=el('label',orderPresetLabel('anonymous'),form);label.className='opm-review-switch';
  const input=el('input','',label) as HTMLInputElement;input.type='checkbox';input.setAttribute('role','switch');input.checked=row.isAnonymous;
  input.addEventListener('change',()=>{row.isAnonymous=input.checked;changed()});fields.push(input);
  return fields;
 };
}
