const fs=require('fs'),path=require('path'),base=path.resolve(__dirname,'..'),dist=base+'/node_modules/',es=require(dist+'esbuild'),{chromium}=require(dist+'playwright');
const entry=`
import React from 'react';import {createRoot} from 'react-dom/client';import {flushSync} from 'react-dom';
import {nativeAttachmentBatch} from './native-attachment-field';import {nativeScopeSnapshot} from './native-proposal-draft';import {installDeliveryDraftFacts,readDeliveryFacts} from './native-delivery-draft';
const h=React.createElement;let sx;const store={subscribe(){return ()=>{}},getState:()=>sx},id=n=>'order'+n;
function state(n,o){return {session:{userID:'artist'},commission:{isModalOpen:true,clientUser:{userID:'buyer',username:'sample'},body:{commissionID:o,userID:'artist',clientUserID:'buyer',service:{title:'service'+n}}},proposal:{activeProposalIndex:0,body:{scope:'unchanged',commissionID:o}}}}
function Provider({store,children}){return children}
function aBody(){return h('div',{className:'References__Container'},h('button',{className:'downloadAllButton'},'Download'))}
const af={'data-request-form-screen-item':'',className:'FileLinkUploadField__Container'},as=aBody(),asWrap=h('div',af,as);
function Refs({references,variant}){return variant==='allStatic'?asWrap:variant==='splitStatic'?as:aBody()}
function FileField({uploads,variant}){const r=h(Refs,{references:uploads,variant});return variant==='allStatic'?r:h('div',af,r)}
function dBody(){return h('div',{className:'fileUploader'},'Files')}
const ds=dBody();function Upload({items,addFile,addLink,variant}){return variant==='fresh'?dBody():ds}
function Delivery({items,variant}){return h('div',{className:'FinalDeliveryScreen__Container'},h('div',{className:'sectionContainer'},h('div',{className:'finalDeliverySection'},h('div',{className:'InputField__Container'},h('textarea',{className:'formField',id:'delivery'})),h(Upload,{items,variant,addFile:()=>{},addLink:()=>{},className:'fileUploader'}))))}
function pBody(){return h('div',{className:'CommissionModal__Container'},h('div',{className:'proposalContainer'},h('div',{className:'inputSection'},h('div',{className:'InputField__Container scope'},h('textarea',{className:'formField',id:'proposal',defaultValue:'unchanged'})),h('div',{className:'ReferenceUploader__Container'})),h('div',{className:'inputSection'},h('div',{className:'paymentInputGroup'}))))}
const ps=pBody();function Proposal({variant}){return variant==='fresh'?pBody():ps}
const box=document.createElement('div');document.body.append(box);const root=createRoot(box);installDeliveryDraftFacts(document);
const out={react:React.version,cases:[]};for(const variant of ['allStatic','splitStatic','fresh'])for(const mode of ['sameOrder','switchOrder']){
 const rows=[];for(let n=1;n<=6;n++){const o=id(mode==='sameOrder'?1:n);sx=state(n,o);const files=[1,2].map(k=>({type:'FILE',originalFileName:'sample-'+n+'-'+k,encodedFileName:'sample'+n+'_'+k,extraIdentifiers:{reference:true,party:'client',commissionID:o}}));
 flushSync(()=>root.render(h(Provider,{store,key:variant+mode},[h(FileField,{uploads:files,variant,key:'a'}),h(Delivery,{items:files,variant,key:'d'}),h(Proposal,{variant,key:'p'})])));
 const attach=nativeAttachmentBatch(document.querySelector('.downloadAllButton')), delivery=readDeliveryFacts(document.querySelector('#delivery')), prop=nativeScopeSnapshot(document.querySelector('#proposal'));rows.push({n,order:o,attachment:attach?.files[0]?.filename??null,delivery:delivery.files[0]??null,deliveryContext:delivery.context??null,proposalIdentity:prop?.identity??null,proposalService:prop?.facts.confirmed.find(x=>x.startsWith('Service'))??null});
 }out.cases.push({variant,mode,rows})}window.out=out;
`;
const script=es.buildSync({stdin:{contents:entry,loader:'ts',resolveDir:path.join(base,'src')},nodePaths:[process.env.VGEN_TEST_REACT_MODULES||base+'/node_modules'],bundle:true,platform:'browser',format:'iife',write:false,define:{'process.env.NODE_ENV':'"production"'}}).outputFiles[0].text;
(async()=>{const b=await chromium.launch({headless:true,executablePath:process.env.VGEN_TEST_CHROME||chromium.executablePath()});try{const c=await b.newContext();await c.route('**/*',r=>r.abort());const p=await c.newPage();await p.route('https://vgen.co/fixture',r=>r.fulfill({body:'<!DOCTYPE html><body>'}));await p.goto('https://vgen.co/fixture');await p.addScriptTag({content:script});const out=await p.evaluate(()=>window.out);for(const c of out.cases)for(const r of c.rows){const a=require('assert/strict'),n=r.n;a.equal(r.delivery,'sample-'+n+'-1');a.equal(r.attachment,'sample-'+n+'-1');a.equal(r.deliveryContext,'service'+n);a.ok(r.proposalIdentity.includes(':'+r.order+':'));a.ok(r.proposalService.endsWith('service'+n));}for(const v of out.cases)console.log(v.variant,v.mode,JSON.stringify(v.rows.map(x=>[x.attachment,x.delivery,x.proposalIdentity,x.proposalService])));await c.close()}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1});

