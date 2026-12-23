
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import {chromium} from 'playwright';
import {drawerCSS} from '../src/chat-drawer-style.ts';
import {chatCSS} from '../src/chat-style.ts';
import {extensionAccentCSS} from '../src/native-accent.ts';
const out=path.resolve(process.argv[2]);
const chrome=process.argv[3];
await fs.mkdir(out,{recursive:true});
const noticeSource=await fs.readFile(new URL('../src/notification-drawer.ts',import.meta.url),'utf8');
const noticeCSS=noticeSource.split('const css=drawerStateCSS+`')[1].split('`;')[0];
const oldCSS=drawerCSS.replace('block-size:40px;border-radius:50%;overflow:visible;background:var(--drawer-field)','block-size:40px;border-radius:50%;overflow:hidden;background:var(--drawer-field)').replace('object-fit:cover;border-radius:inherit','object-fit:cover').replace('content:\'\';box-sizing:content-box;position:absolute;inset:2px','content:\'\';position:absolute;inset:2px').replace('height:9px;border-radius:50%;pointer-events:none','height:9px;border-radius:50%');
assert.notEqual(oldCSS,drawerCSS);
const img='data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="48" height="48"><rect width="48" height="48" fill="#5577cc"/><path d="M7 30h34" stroke="white" stroke-width="6"/></svg>');
const browser=await chromium.launch({headless:true,executablePath:chrome});
const results=[];
try {
 const page=await browser.newPage({viewport:{width:880,height:600},deviceScaleFactor:2});
 await page.setContent('<!doctype html><style>body{margin:0;font:14px Arial;background:#12121b} .fixture{position:absolute;left:30px;top:35px} .notices{position:absolute;left:470px;top:35px;width:330px;background:#252531;color:white;padding:10px;height:290px} .str-chat__message-bubble{position:relative;background:#675f78;width:130px;height:40px;margin:25px;}</style><section id="old"></section><section id="next"></section><section class="notices"></section>');
 await page.evaluate(({oldCSS,drawerCSS,extensionAccentCSS,noticeCSS,chatCSS,img})=>{
   const row=(state,photo)=>'<li class="conversation" '+(state?'data-unread':'')+'><button class="conversation-open"><span class="avatar">'+(photo?'<img src="'+img+'">':'N')+'</span><span class="conversation-info"><span class="name">Example</span><span class="preview">Preview</span></span></button></li>';
   for(const [id,css,x] of [['old',oldCSS,20],['next',drawerCSS,245]]){
    const wrap=document.getElementById(id);wrap.style.cssText='position:absolute;left:'+x+'px;top:20px;width:210px;height:540px';
    for(const [theme,y] of [['dark',0],['light',270]]){
     const host=document.createElement('div');host.dataset.nya='';if(theme==='dark')host.dataset.dark='';host.style.cssText='position:absolute;inset:'+y+'px 0 auto 0;width:210px;height:250px;font:14px Arial;--theme-SUCCESS-LIGHT:#d3f887;--theme-SUCCESS-DARKER:#537807';
     const shadow=host.attachShadow({mode:'open'});shadow.innerHTML='<style>'+extensionAccentCSS+css+' :host{position:absolute!important;inset:'+y+'px 0 auto 0!important;inline-size:210px!important;height:250px!important}</style><div class="drawer"><ul class="drawer-rows">'+row(true,true)+row(true,false)+row(false,true)+row(false,false)+'</ul></div>';
     wrap.append(host);
    }
   }
   const n=document.querySelector('.notices');n.innerHTML='<style>'+noticeCSS+chatCSS+'</style><div style="position:relative;min-height:134px"><button data-nya-notice-group="likes" data-nya-unread style="position:absolute;top:0"><span class="nya-disc"></span><span class="nya-info">Likes</span></button><button data-nya-notice-group="follows" data-nya-unread style="position:absolute;top:68px"><span class="nya-disc"></span><span class="nya-info">Follows</span></button></div><div class="str-chat__message-bubble"><button class="vgen-nya-read-marker" data-direction="incoming" data-status="unread"></button></div><div class="str-chat__message-bubble"><button class="vgen-nya-read-marker" data-direction="outgoing" data-status="pending"></button></div>';
 },{oldCSS,drawerCSS,extensionAccentCSS,noticeCSS,chatCSS,img});
 await page.evaluate(async()=>{await Promise.all([...document.querySelectorAll('#old > div,#next > div')].flatMap(x=>[...x.shadowRoot.querySelectorAll('img')].map(img=>img.decode())));});
 await page.waitForTimeout(250);
 const b=await page.screenshot({path:path.join(out,'unread-comparison.png')});
 const measured=await page.evaluate(async({data})=>{
  const image=new Image();image.src='data:image/png;base64,'+data;await image.decode();const canvas=document.createElement('canvas');canvas.width=image.width;canvas.height=image.height;const ctx=canvas.getContext('2d');ctx.drawImage(image,0,0);
  function count(rect,color){const scale=devicePixelRatio;const a=ctx.getImageData(Math.round(rect.x*scale),Math.round(rect.y*scale),Math.round(rect.width*scale),Math.round(rect.height*scale)).data;let n=0;for(let i=0;i<a.length;i+=4)if(a[i]===color[0]&&a[i+1]===color[1]&&a[i+2]===color[2]&&a[i+3]===255)n++;return n}
  const m=[];for(const name of ['old','next'])for(const host of document.getElementById(name).children){const theme=host.hasAttribute('data-dark')?'dark':'light',rows=[...host.shadowRoot.querySelectorAll('.avatar')];for(const [index,e] of rows.entries()){const r=e.getBoundingClientRect(),p=getComputedStyle(e,'::after'),img=e.querySelector('img');const color=theme==='dark'?[211,248,135]:[83,120,7];m.push({name,theme,index,green:count({x:r.right-15,y:r.top+2,width:13,height:13},color),badge:p.content,avatarOverflow:getComputedStyle(e).overflow,imgRadius:img?getComputedStyle(img).borderRadius:null,boxWidth:p.width,boxHeight:p.height});}}
  const related=[...document.querySelectorAll('.nya-disc,.vgen-nya-read-marker')].map(e=>{const style=getComputedStyle(e),pseudo=getComputedStyle(e,e.classList.contains('nya-disc')?'::after':'::before');return {className:e.className,overflow:style.overflow,parentOverflow:getComputedStyle(e.parentElement).overflow,content:pseudo.content,width:pseudo.width,height:pseudo.height,ring:pseudo.borderWidth}});
  return {m,related};
 },{data:b.toString('base64')});
 console.log(JSON.stringify(measured,null,2));
 for(const theme of ['dark','light'])for(const index of [0,1]){
  const old=measured.m.find(x=>x.name==='old'&&x.theme===theme&&x.index===index);
  const next=measured.m.find(x=>x.name==='next'&&x.theme===theme&&x.index===index);
  assert(next.green>old.green,theme+' '+index+' should recover clipped green pixels');
  assert(next.green>=200,theme+' '+index+' green core fully visible');
  assert.equal(next.avatarOverflow,'visible');
  assert.equal(next.boxWidth,'9px');assert.equal(next.boxHeight,'9px');
 }
 for(const x of measured.m.filter(x=>x.name==='next'&&x.index>=2)){assert.equal(x.green,0);assert.equal(x.badge,'none');}
 for(const x of measured.m.filter(x=>x.name==='next'&&x.imgRadius!==null))assert.equal(x.imgRadius,'50%');
 for(const x of measured.related){assert.equal(x.overflow,'visible');assert.equal(x.parentOverflow,'visible');assert.notEqual(x.content,'none');}
 await fs.writeFile(path.join(out,'unread-comparison.json'),JSON.stringify(measured,null,2));
} finally {await browser.close()}
