const fs=require('fs'),path=require('path'),{buildSync}=require('esbuild'),{chromium}=require('playwright');
const base=process.cwd(),project=path.resolve(base,'../../..'),dest=__dirname;
const entry=`
import React from 'react';
import {createRoot} from 'react-dom/client';
import {flushSync} from 'react-dom';
import {hostFiber,hostProps} from './locale/react-source';
import {tipSource,createCreatorMoney} from './creator-money'; import {walkAncestorProps,committedDiscoveryProps} from './upload-adapter';
const h=React.createElement, app=document.createElement('div');document.body.append(app);const root=createRoot(app);
const staticLeaf=h('div',{id:'leaf',className:'notificationTitle'},h('span',{},'Fixed native label'));
const MemoLeaf=React.memo(()=>h('div',{id:'leaf',className:'notificationTitle'},h('span',{},'Fixed native label')));
const variants={static:()=>staticLeaf,memo:()=>h(MemoLeaf),fresh:()=>h('div',{id:'leaf',className:'notificationTitle'},h('span',{},'Fixed native label'))};
function Notification({notification,variant}){return variants[variant]()}
function render(v,variant){flushSync(()=>root.render(h(Notification,{variant,notification:{activityCode:110,relatedCommissionData:{tipAmount:v,tipCurrency:'USD'}}})))}
function ancestor(f){let depth=0,amount=null,current=null;for(;f&&depth++<25;f=f.return){if(amount===null&&f.memoizedProps?.notification)amount=f.memoizedProps.notification.relatedCommissionData.tipAmount;if(!f.return)current=f.stateNode?.current===f}return {amount,current}}
const creator=createCreatorMoney(document),view={main:'USD',secondary:'CNY',locale:'en-US',columns:{USD:{CNY:7}}}; function run(variant){let rows=[];for(let n of [100,200,300,400,500,600]){render(n,variant);creator.refresh(view);const el=document.querySelector('#leaf'),f=hostFiber(el),props=hostProps(el),raw=el[Object.keys(el).find(k=>k.startsWith('__reactFiber$'))];rows.push({nativeExpected:n/100,read:tipSource(el)?.amount,committed:walkAncestorProps(el,(_p,f)=>{const q=committedDiscoveryProps(f)?.notification?.relatedCommissionData?.tipAmount;return typeof q==='number'?q/100:null}),rendered:el.getAttribute('data-nya-creator-quote'),selected:ancestor(f),raw:ancestor(raw),alt:ancestor(raw?.alternate),propsEqual:raw?.memoizedProps===props,bothPropsEqual:!!raw?.alternate&&raw.alternate.memoizedProps===props})}return rows}
window.results={react:React.version,static:run('static'),memo:run('memo'),fresh:run('fresh')};
`;
const js=buildSync({stdin:{contents:entry,loader:'ts',resolveDir:path.join(base,'src')},nodePaths:[path.join(project,'AgentWorkspaces/VGenToolNya-036-BusinessMedia/node_modules')],bundle:true,format:'iife',platform:'browser',write:false,define:{'process.env.NODE_ENV':'"production"'}}).outputFiles[0].text;
(async()=>{let browser;try{browser=await chromium.launch({headless:true,executablePath:path.join(project,'.cache/browsers/chromium-1254/chrome-win64/chrome.exe')});const ctx=await browser.newContext();await ctx.route('**/*',r=>r.abort());let page=await ctx.newPage();await page.setContent('<!doctype html><body>');await page.addScriptTag({content:js});const r=await page.evaluate(()=>window.results);for(const variant of ['static','fresh','memo'])for(const row of r[variant])require('node:assert/strict').equal(row.read,row.nativeExpected); console.log(JSON.stringify(r));await ctx.close()}finally{await browser?.close()}})().catch(e=>{console.error(e);process.exitCode=1})


