import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import {build} from 'esbuild';
import {chromium} from 'playwright';

const source=path.resolve(process.argv[2]||'.');
const baseline=process.env.VGEN_EXPECT_SLOT_RECOVERY==='0';
const bundle=await build({absWorkingDir:source,stdin:{resolveDir:source,contents:`
 import {mountHomeFeedCardFlow,observeHomeFeedCard} from './src/home-card-layout';
 import {mountTitleStyle,observePortfolioTitle} from './src/portfolio-title';
 window.fixtureHooks={mountHomeFeedCardFlow,observeHomeFeedCard,mountTitleStyle,observePortfolioTitle};
`},bundle:true,write:false,platform:'browser',format:'iife'});
const browser=await chromium.launch({headless:true,executablePath:process.env.VGEN_TEST_CHROME||chromium.executablePath()});
try{
 const page=await browser.newPage({viewport:{width:382,height:530}});
 await page.setContent(`<!doctype html><meta charset="utf-8"><style>
  *{box-sizing:border-box}body{margin:16px;background:#1d1b2a;color:#f8f5ff;font:16px/20px system-ui}
  section{max-width:100%;width:300px;margin-bottom:15px;padding:8px;border:1px solid #a497ac;border-radius:7px}
  .titleContainer{height:32px;overflow:hidden}.titleContainer:has(> [data-nya-portfolio-title=allow]){height:auto;overflow:visible}
  .title{margin:0;white-space:nowrap;overflow:hidden}.art{height:26px;border-radius:4px;background:#5c507d}
 </style><section id="homepage"><article class="Showcase__Container-vg__sc-fixture showcaseListing"></article></section>
 <section id="portfolio"><article class="Showcase__Container-vg__sc-fixture showcaseListing">
  <div class="titleContainer"><p class="title">Known original title</p></div></article></section>`);
 await page.addScriptTag({content:bundle.outputFiles[0].text});
 await page.evaluate(()=>{
  const rootHome=document.getElementById('homepage'),rootPortfolio=document.getElementById('portfolio'),hooks=window.fixtureHooks;
  const disposers=[hooks.mountHomeFeedCardFlow(document),hooks.mountTitleStyle(document)];
  window.values={home:[],portfolio:[]};
  disposers.push(hooks.observeHomeFeedCard(rootHome,32,n=>values.home.push(n)));
  disposers.push(hooks.observePortfolioTitle(rootPortfolio,n=>values.portfolio.push(n)));
  window.createFooter=(n)=>{
   const footer=document.createElement('div');footer.className='titleContainer';footer.dataset.owner=n;
   const title=document.createElement('p');title.className='title';title.textContent='Original test card title '+n;
   const output=document.createElement('font');output.className='immersive-translate-target-wrapper';
   output.textContent='This is an artificial long translation that needs to wrap on the current card. '.repeat(n==='replacement'?4:2);
   title.append(output);footer.append(title);return footer;
  };
  window.cleanup=()=>disposers.reverse().forEach(dispose=>dispose());
 });
 const attributes=()=>page.evaluate(()=>{
   const home=document.querySelector('#homepage .titleContainer'),port=document.querySelector('#portfolio .titleContainer > p');
   return {homeBound:home?.hasAttribute('data-nya-home-feed-extra'),homeTranslated:home?.querySelector('[data-nya-home-translation]')!==null,
    homeExtra:values.home.at(-1),portBound:port?.hasAttribute('data-nya-portfolio-title'),portTranslated:port?.querySelector('[data-nya-portfolio-translation]')!==null,portExtra:values.portfolio.at(-1)};
 });
 await page.evaluate(()=>{
  const first=document.querySelector('#portfolio .titleContainer');
  window.oldPortfolio=first;
  document.querySelector('#portfolio article').replaceChildren(createFooter('replacement'));
  document.querySelector('#homepage article').append(createFooter('late'));
 });
 await page.waitForTimeout(200);
 const attached=await attributes();
 if(baseline){
  assert.equal(attached.homeBound,false);assert.equal(attached.portBound,false);
 }else{
  assert.equal(attached.homeBound,true);assert.equal(attached.homeTranslated,true);assert.ok(attached.homeExtra>0);
  assert.equal(attached.portBound,true);assert.equal(attached.portTranslated,true);assert.ok(attached.portExtra>0);
  assert.equal(await page.evaluate(()=>oldPortfolio.querySelector('p').hasAttribute('data-nya-portfolio-title')),false);
 }
 if(process.env.VGEN_VISUAL_DIR){
  await fs.mkdir(process.env.VGEN_VISUAL_DIR,{recursive:true});
  await page.screenshot({path:path.join(process.env.VGEN_VISUAL_DIR,baseline?'beta2-detached-card.png':'beta3-rebound-card.png')});
 }
 if(!baseline){
  await page.evaluate(()=>{
   const root=document.querySelector('#homepage article');window.oldHomepage=root.querySelector('.titleContainer');
   root.replaceChildren(createFooter('replacement'));
  });
  await page.waitForFunction(()=>!oldHomepage.hasAttribute('data-nya-home-feed-extra')&&values.home.at(-1)>values.home[1]);
  await page.evaluate(()=>{for(const id of ['homepage','portfolio'])document.querySelector('#'+id+' article').replaceChildren()});
  await page.waitForFunction(()=>values.home.at(-1)===0&&values.portfolio.at(-1)===0);
  await page.evaluate(()=>{cleanup();for(const id of ['homepage','portfolio'])document.querySelector('#'+id+' article').append(createFooter('disposed'))});
  await page.waitForTimeout(160);
  const disposed=await attributes();assert.equal(disposed.homeBound,false);assert.equal(disposed.portBound,false);
 }
 console.log(JSON.stringify({baseline,attached,result:'PASS',browser:'Chromium',syntheticOnly:true}));
}finally{await browser.close()}
