/// <reference types="vite/client" />
import type {Config} from '../../src/core';
import {activePack} from '../../src/locale/packs';
import {ui} from '../../src/locale/ui-language';
import {el,rpc} from '../../src/ui';
import {setIcon} from '../../src/icons';
import {anchoredPopover} from '../../src/popover';
import {convertDisplayAmount,displayExchangeFreshMs,normalizeDisplayExchangeCache,displayExchangeSelectableCurrencies,formatDisplayAmount,type DisplayExchangeRateTable} from '../../src/display-exchange-rates';
import styles from './settings-currency.css?inline';

type CurrencyDeps={
 config:Config;
 changes:EventTarget;
 save:(patch:Record<string,unknown>)=>Promise<void>;
 report:(error:unknown)=>void;
};
const codes=displayExchangeSelectableCurrencies;
type Key=string;

export function renderCurrencySettings(parent:HTMLElement,{config,changes,save,report}:CurrencyDeps){
 const t=(key:Key)=>ui('options57.'+key);
 const locale=activePack(config).manifest.locale;
 const names=new Intl.DisplayNames([locale],{type:'currency'});
 const englishNames=new Intl.DisplayNames(['en'],{type:'currency'});
 const number=new Intl.NumberFormat(locale,{minimumFractionDigits:2,maximumFractionDigits:2});
 const scoped=el('div','',parent) as HTMLDivElement;
 scoped.className='sf-fx-page';
 scoped.id='currency-display';
 scoped.tabIndex=-1;
 el('style',styles,scoped);
 const choices=el('section','',scoped);
 el('h2',t('group.prices'),choices);
 const selectGrid=el('div','',choices);
 selectGrid.className='sf-fx-selectors';
 let table:DisplayExchangeRateTable|null=null,loaded=false;

 const makeSelector=(key:'currencyMain'|'currencySecondary')=>{
  const zero=ui(key==='currencyMain'?'currency.native':'currency.none');
  const label=t(key==='currencyMain'?'item.currencyMain':'item.currencySecondary');
  const labelFor=(code:string)=>code?code+' · '+(names.of(code)||code):zero;
  const group=el('div','',selectGrid) as HTMLDivElement;
  group.className='sf-fx-field';
  const title=el('h3',label,group);
  const description=el('p',t(key==='currencyMain'?'desc.currencyMain':'desc.currencySecondary'),group);
  title.id='sf-fx-'+key;
  description.id=title.id+'-description';
  const trigger=el('button','',group) as HTMLButtonElement;
  trigger.type='button';
  trigger.className='sf-fx-trigger';
  trigger.id=title.id+'-trigger';
  const caption=el('span','',trigger);
  caption.id=title.id+'-value';
  trigger.setAttribute('aria-labelledby',title.id+' '+caption.id);
  trigger.setAttribute('aria-describedby',description.id);
  const indicator=el('span','',trigger);
  setIcon(indicator,'collapse','');
  indicator.setAttribute('aria-hidden','true');
  const menu=anchoredPopover(trigger,group,label,'dialog');
  menu.panel.classList.add('sf-fx-menu');
  menu.panel.id=title.id+'-choices';
  trigger.setAttribute('aria-controls',menu.panel.id);
  const search=el('input','',menu.panel) as HTMLInputElement;
  search.type='search';search.placeholder=t('searchCurrency');search.setAttribute('aria-label',search.placeholder);search.autocomplete='off';
  const list=el('div','',menu.panel) as HTMLDivElement;
  list.className='sf-fx-codes';
  list.setAttribute('role','group');
  list.setAttribute('aria-label',label);
  let shown:HTMLButtonElement[]=[];
  const unavailable=el('p','',group);
  unavailable.id=title.id+'-unavailable';
  let saving=false;
  const updateCaption=()=>{
   const code=config[key];caption.textContent=labelFor(code);
   unavailable.hidden=!code||codes.includes(code);
   unavailable.textContent=unavailable.hidden?'':t('currencyChoiceUnavailable');
   trigger.setAttribute('aria-describedby',description.id+(unavailable.hidden?'':' '+unavailable.id));
  };
  const draw=()=>{
   shown=[];list.replaceChildren();
   const query=search.value.trim().normalize().toLocaleLowerCase(locale);
   for(const code of ['',...codes]){
    const name=labelFor(code);
    if(query&&!name.normalize().toLocaleLowerCase(locale).includes(query)&&!(code&&englishNames.of(code)?.toLowerCase().includes(query)))continue;
    const option=el('button',name,list) as HTMLButtonElement;
    option.type='button';
    option.setAttribute('aria-pressed',String(config[key]===code));
    option.onclick=async()=>{
     menu.close();trigger.focus();
     if(saving||config[key]===code)return;
     saving=true;trigger.setAttribute('aria-busy','true');trigger.setAttribute('aria-disabled','true');
     try{await save({[key]:code})}catch(error){report(error)}
     finally{saving=false;trigger.removeAttribute('aria-busy');trigger.removeAttribute('aria-disabled');updateCaption()}
    };
    shown.push(option);
   }
   if(!shown.length)el('p',t('emptySearch'),list);
  };
  const open=()=>{
   if(saving||menu.panel.matches(':popover-open'))return;
   search.value='';draw();menu.open();search.focus();
  };
  trigger.onclick=()=>menu.panel.matches(':popover-open')?menu.close():open();
  trigger.addEventListener('keydown',event=>{
   if(event.key==='ArrowDown'){event.preventDefault();open()}
  });
  search.addEventListener('input',draw);
  menu.panel.addEventListener('keydown',event=>{
   if(event.key==='Escape'){event.stopPropagation();return}
   const inSearch=event.target===search;
   const index=shown.indexOf(event.target as HTMLButtonElement);
   if(inSearch&&event.key==='Enter'&&shown.length){event.preventDefault();shown[0].click();return}
   if(!shown.length||!['ArrowDown','ArrowUp','Home','End'].includes(event.key)||inSearch&&['Home','End'].includes(event.key))return;
   event.preventDefault();
   if(event.key==='ArrowUp'&&index===0){search.focus();return}
   const next=event.key==='Home'?0:event.key==='End'?shown.length-1:event.key==='ArrowUp'?index<0?shown.length-1:index-1:Math.min(shown.length-1,index+1);
   shown[next].focus();
  });
  return updateCaption;
 };
 const refreshFields=[makeSelector('currencyMain'),makeSelector('currencySecondary')];

 const preview=el('section','',scoped);
 el('h2',t('group.preview'),preview);
 const previewGrid=el('div','',preview);
 previewGrid.className='sf-fx-preview';
 const priceCard=el('div','',previewGrid);
 priceCard.className='sf-fx-card';
 el('h3',t('priceSample'),priceCard);
 const primary=el('strong','',priceCard);
 const secondary=el('div','',priceCard);
 secondary.className='sf-fx-secondary';
 const rateCard=el('div','',previewGrid);
 rateCard.className='sf-fx-card';
 el('h3',t('rateSample'),rateCard);
 const rate=el('div','',rateCard);
 rate.className='sf-fx-rate-sample';
 rate.dir='ltr';
 const rateBase=el('span','',rate);
 const approx=el('small','≈',rate);
 approx.setAttribute('aria-hidden','true');
 const rateResult=el('span','',rate);
 const status=el('p','',preview) as HTMLParagraphElement;
 status.className='sf-fx-hint';
 status.setAttribute('role','status');
 const note=el('p',t('currencyDisplayNotice'),preview);
 note.className='sf-fx-hint';
 const render=()=>{
  refreshFields.forEach(fn=>fn());
  const source=config.currencyMain||'USD';
  const target=config.currencySecondary;
  const on=!!target&&target!==source;
  const value=on?convertDisplayAmount(100,source,target,table):null;
  const quote=on?convertDisplayAmount(1,source,target,table):null;
  primary.textContent=formatDisplayAmount(100,source,locale)||number.format(100)+' '+source;
  secondary.hidden=value===null;
  secondary.textContent=value===null?'':'≈ '+(formatDisplayAmount(value,target,locale)||number.format(value)+' '+target);
  rate.hidden=quote===null;
  rateBase.textContent='1 '+source;
  rateResult.textContent=quote===null?'':number.format(quote)+' '+target;
  const stamp=table?.quoteAt??table?.fetchedAt;
  rate.title=stamp?ui('currency.rateUpdated',{date:new Date(stamp).toLocaleString(locale)}):'';
  status.textContent=[!config.currencyMain?t('currencyExampleSource'):'',!on?t('currencyNoSecondary'):quote!==null?'':t(loaded?'currencyRateUnavailable':'currencyRateLoading')].filter(Boolean).join(' · ');
 };
 changes.addEventListener('change',render);
 render();
 let pending:Promise<void>|undefined,revision=0;
 const requestRates=()=>{
  if(pending||!config.currencySecondary||table&&Date.now()-table.fetchedAt>=0&&Date.now()-table.fetchedAt<displayExchangeFreshMs)return;
  const rev=revision;
  pending=rpc('display-exchange-rates').then(r=>{if(rev===revision&&r)table=r},()=>{}).finally(()=>{pending=undefined;loaded=true;render()});
 };
 changes.addEventListener('change',()=>{if(!parent.hidden)requestRates()});
 parent.addEventListener('nya-currency-show',requestRates);
 parent.addEventListener('nya-currency-cache',e=>{
  const next=normalizeDisplayExchangeCache((e as CustomEvent).detail);
  if(next.table&&(!table||next.table.fetchedAt>=table.fetchedAt)){revision++;table=next.table;loaded=true;render()}
 });
 requestRates();
}

