import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import {build} from 'esbuild';
import {chromium} from 'playwright';
// The markup below follows the observed native components and DOM evidence
// (discount-native-structure.json); examples are invented, not account data.
const bundle=(await build({stdin:{contents:"import {installDisplayMoney} from './display-money'; window.money=installDisplayMoney(document);",resolveDir:path.join(process.cwd(),'src'),loader:'ts'},bundle:true,write:false,format:'iife',platform:'browser'})).outputFiles[0].text;
const options={headless:true,...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{})};
const b=await chromium.launch(options);
const data=[['Product','P1','$12.50+','$25.00+'],['Product','P2','HK$0.00','HK$7.00'],['Service','S1','€12.00+','€24.00'],['Service','S2','HK$35.00+','US$10.00']];
const view={main:'EUR',secondary:'JPY',locale:'en-US',columns:{USD:{JPY:150},EUR:{JPY:162.5},HKD:{JPY:20}}};
try {
const p=await b.newPage({viewport:{width:700,height:540}});
await p.route('**/*',r=>r.fulfill({contentType:'text/html',body:`<!doctype html><style>body{font:16px system-ui;background:#f8f7f8;color:#27272d;margin:16px}.itemCards{display:flex;flex-direction:column;gap:8px}.vg__sc-ee6c4ad2-1{align-items:center;background:white;border:1px solid #d4d4d4;border-radius:20px;display:flex;gap:16px;padding:16px}.itemCardImgContainer{height:48px;width:90px;background:#bbb;border-radius:8px}.infoContainer{display:flex;flex:1;min-width:0;flex-direction:column;gap:.125rem}.price{display:flex;align-items:flex-start;flex-direction:column;gap:.125rem}.price p{font-size:14px;margin:0}.price p:first-child{background:linear-gradient(90deg,#30207d,#db2584);-webkit-background-clip:text;-webkit-text-fill-color:transparent}.price p:nth-child(2){color:#636364}.price p span{text-decoration:line-through}@media(min-width:600px){.price{align-items:center;flex-direction:row;gap:4px}}</style><main class="DiscountModalEditForm__Container"><h2>Items using discount (fixture)</h2><div class="tabsContainer"><button>All</button><button>Products</button><button>Services</button></div><div class="itemCards"></div></main><div class="other"><p>$99.00</p></div>`}));
await p.goto('https://vgen.co/creator/discounts');
await p.evaluate(data=>{
 const container=document.querySelector('.itemCards');
 function render(tab){container.replaceChildren();for(const [type,key,current,original] of data.filter(x=>tab==='All'||(tab==='Products'&&x[0]==='Product')||(tab==='Services'&&x[0]==='Service'))){const card=document.createElement('section');card.className='DiscountModalEditForm__ItemCard-vg__sc-ee6c4ad2-1 vg__sc-ee6c4ad2-1';card.dataset.id=key;card.innerHTML='<div class="itemCardImgContainer"></div><div class="infoContainer"><strong></strong><div class="price"><p class="Text__StyledSpan-vg__sc-391e093d-0"></p><p class="Text__StyledSpan-vg__sc-391e093d-0"><span style="text-decoration: line-through"></span> (50% off)</p></div></div><button>Remove</button>';card.querySelector('strong').textContent=type+' '+key;const first=card.querySelector('.price p'),old=card.querySelector('.price span');first.textContent=current;old.textContent=original;
 first.__reactProps$stub={children:type==='Service'?[current.slice(0,-1),'+']:current};old.__reactProps$stub={children:original};container.append(card);}}
 for(const btn of document.querySelectorAll('.tabsContainer button'))btn.onclick=()=>setTimeout(()=>render(btn.textContent),30);
 render('All');
},data);
const originals=()=>p.evaluate(()=>[...document.querySelectorAll('.itemCards .price')].map(row=>[...row.children].map(x=>x.textContent)));
const snap=()=>p.evaluate(()=>[...document.querySelectorAll('.itemCards .price')].map(row=>[...row.children].map(x=>({text:x.textContent,q:x.getAttribute('data-nya-creator-quote'),font:getComputedStyle(x,'::after').fontSize,fill:getComputedStyle(x,'::after').webkitTextFillColor,mainFont:getComputedStyle(x).fontSize}))));
const before=await originals();await p.addScriptTag({content:bundle});await p.evaluate(v=>money.configure(v),view);
const awaitCount=async n=>{await p.waitForFunction(n=>document.querySelectorAll('.itemCards [data-nya-creator-quote]').length===n,n)};
await awaitCount(8);
let all=await snap();assert.deepEqual(await originals(),before);
assert.deepEqual(all.map(row=>row.map(x=>x.q)),[['≈ ¥1,875.00+','≈ ¥3,750.00+'],['≈ ¥0.00','≈ ¥140.00'],['≈ ¥1,950.00+','≈ ¥3,900.00'],['≈ ¥700.00+','≈ ¥1,500.00']]);
assert(all.every(row=>row.every(x=>parseFloat(x.font)<parseFloat(x.mainFont)&&!x.fill.includes('rgba(0, 0, 0, 0)'))));
await p.screenshot({path:'evidence/discount-currency-fixture-wide.png'});
await p.getByText('Products',{exact:true}).click();await awaitCount(4);let products=await snap();assert.deepEqual(products.map(r=>r.map(x=>x.q)),all.slice(0,2).map(r=>r.map(x=>x.q)));
await p.getByText('Services',{exact:true}).click();await p.waitForFunction(()=>!!document.querySelector('[data-id="S1"] [data-nya-creator-quote]'));let services=await snap();assert.deepEqual(services.map(r=>r.map(x=>x.q)),all.slice(2).map(r=>r.map(x=>x.q)));
await p.setViewportSize({width:420,height:540});await p.screenshot({path:'evidence/discount-currency-fixture-narrow.png'});
await p.evaluate(()=>{const el=document.querySelector('[data-id="S1"] .price p');el.__reactProps$stub={children:['€6.00','+']};el.textContent='€6.00+'});
await p.waitForFunction(()=>document.querySelector('[data-id="S1"] .price p').getAttribute('data-nya-creator-quote')==='≈ ¥975.00+');
await p.evaluate(()=>{const e=document.querySelector('[data-id="S1"] .price span');delete e.__reactProps$stub;e.replaceChildren(document.createTextNode('unavailable'));});
await awaitCount(3);
await p.evaluate(v=>money.configure({...v,secondary:'',main:''}),view);await awaitCount(0);
await p.evaluate(v=>money.configure(v),view);await awaitCount(3);
await p.getByText('All',{exact:true}).click();await awaitCount(8);
await p.evaluate(()=>document.querySelector('.itemCards').replaceChildren());await awaitCount(0);
await p.evaluate(()=>money.dispose());
assert.equal(await p.locator('.other [data-nya-creator-quote]').count(),0);
const result={scope:'isolated Chromium fixture, invented prices, markup from observed native discount editor',all,products,services,priceUpdate:true,unknownCleared:true,toggleOffOn:true,removedAndDisposed:true,nativeTextUnchanged:true,quoteSmallerVisible:true};
fs.writeFileSync('evidence/discount-currency-fixture.json',JSON.stringify(result,null,2));console.log('Discount currency fixture passed: all/products/services, 8 amounts, mixed original currency, source text preserved, style, price update, unknown, toggle, re-mount');
} finally {await b.close()}

