export type DrawerStatus='idle'|'loading'|'next'|'retrying'|'failed'|'empty'|'no-match'|'end'|'continue';
export type DrawerStateLabels=Record<Exclude<DrawerStatus,'idle'>,string>;
export function drawerStateLabels(t:(key:string)=>string,kind:'notices'|'chats'):DrawerStateLabels{
 return {loading:t('listState.loading.'+kind),next:t('listState.next'),retrying:t('listState.retrying'),
  failed:t('listState.failed'),empty:t('listState.empty.'+kind),'no-match':t('listState.noMatch'),
  end:t('listState.end.'+kind),continue:t('listState.continue')};
}
export const drawerStateCSS=`
.nya-list-state[hidden]{display:none!important}
.nya-list-state{box-sizing:border-box;display:flex;align-items:center;justify-content:center;gap:8px;min-height:34px;padding:8px 12px;color:var(--drawer-muted,var(--theme-BLACK-LIGHTEST-2,color-mix(in srgb,currentColor 65%,transparent)));text-align:center;font:inherit;font-size:.75rem;font-weight:400;line-height:1.35}
.nya-list-state[data-centered]{min-height:100%}
.nya-list-state[data-stage=end]::before,.nya-list-state[data-stage=end]::after{content:"";width:20px;flex:0 1 20px;height:1px;background:currentColor;opacity:.38}
.nya-list-state>i{width:11px;height:11px;border:1.5px solid currentColor;border-inline-end-color:transparent;flex:none;border-radius:50%;animation:nya-list-wait .75s linear infinite}
@keyframes nya-list-wait{to{transform:rotate(360deg)}}
@media(prefers-reduced-motion:reduce){.nya-list-state>i{animation:none}}
.nya-list-state>span{font:inherit}
.nya-list-state>button{font:inherit;color:inherit;cursor:pointer;min-height:28px;border:0;background:none;text-underline-offset:3px;padding:2px 4px}
.nya-list-state>button:hover,.nya-list-state>button:focus-visible{text-decoration:underline}
.nya-list-state>button:focus-visible{outline:1px solid currentColor;outline-offset:2px;border-radius:4px}
`;
export function createDrawerListState(parent:HTMLElement){
 const element=parent.ownerDocument.createElement('div');element.className='nya-list-state';element.dataset.nya='';element.hidden=true;
 element.setAttribute('role','status');element.setAttribute('aria-live','polite');element.setAttribute('aria-atomic','true');parent.append(element);
 let signature='',act:()=>unknown;
 function render(stage:DrawerStatus,hasRows:boolean,labels:DrawerStateLabels,action?:()=>unknown,override?:string){
  act=action;
  const label=override??(stage==='idle'?'':labels[stage]),key=JSON.stringify([stage,hasRows,label,!!action]);
  if(key===signature)return;signature=key;
  element.hidden=stage==='idle';element.toggleAttribute('data-centered',!hasRows);element.dataset.stage=stage;
  element.replaceChildren();
  if(!label)return;
  const doc=element.ownerDocument,clickable=action&&(stage==='failed'||stage==='continue');
  if(clickable){
   const button=doc.createElement('button');button.type='button';button.textContent=label;button.onclick=()=>void act?.();element.append(button);
  }else{
   if(stage==='loading'||stage==='next'||stage==='retrying'){const spinner=doc.createElement('i');spinner.setAttribute('aria-hidden','true');element.append(spinner)}
   const text=doc.createElement('span');text.textContent=label;element.append(text);
  }
 }
 return {element,render,dispose:()=>element.remove()};
}
