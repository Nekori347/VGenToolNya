import test from 'node:test';
import assert from 'node:assert/strict';
import {ChatNetworkHooks} from '../src/network-hooks.js';
test('upload observer only watches native File transfers and returns original Fetch promise; no XHR changes',async()=>{
 class XHR{open(){} send(){} abort(){}}
 const original=XHR.prototype.send,seen=[];
 const result=Promise.resolve(new Response(null,{status:204}));
 const fetch=()=>result;
 const win={fetch,FormData,XMLHttpRequest:XHR};
 const observer=new ChatNetworkHooks({windowObject:win,onNativeUpload:(body,p)=>{seen.push(body);assert.equal(p,result)}});
 const data=new FormData();data.append('file',new File(['ok'],'same.png'));
 observer.configureUpload(true);
 for(const route of ['https://api.vgen.co/commission/final-delivery-file','https://vgen.co/api/commission/verified-media','/api/discoverability/portfolio/media']){
  assert.equal(win.fetch(route,{method:'POST',body:data}),result);
 }
 for(const route of ['https://api.vgen.co.evil.invalid/commission/verified-media','https://api.vgen.co/other','/api/commission/verified-media?other'])win.fetch(route,{method:'POST',body:data});
 win.fetch('/api/commission/verified-media',{method:'PUT',body:data});
 assert.deepEqual(seen,[data,data,data]);assert.equal(XHR.prototype.send,original);
 observer.configureRead(true);assert.notEqual(XHR.prototype.send,original);
 observer.configureRead(false);assert.equal(XHR.prototype.send,original);
 observer.configureUpload(false);assert.equal(win.fetch,fetch);
 observer.dispose();
});
