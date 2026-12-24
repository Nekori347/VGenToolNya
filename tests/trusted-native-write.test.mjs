import assert from 'node:assert/strict';
import test from 'node:test';
import {parseNativeChatWrite} from '../src/native-chat-write.ts';
import {trustedVGenDocument,registerTrustedNativeWriteWorker} from '../src/trusted-native-write-worker.ts';

test('trusted native document boundary accepts only the installed extension’s top-level VGen UI',()=>{
 const id='bcnlejchifdbkmmbfgehcdoibdcmbnni';
 globalThis.chrome={runtime:{id}};
 const documentId='69ad3751-ebb4-4f9d-953f-816cb511bf90';
 const sender={id,documentId,frameId:0,tab:{id:12},url:'https://vgen.co/creator/commissions'};
 assert.deepEqual(trustedVGenDocument(sender),{tabId:12,documentIds:[documentId]});
 const chromeDocumentId='43A35A385C5202E7920EA196311678DB';
 assert.deepEqual(trustedVGenDocument({...sender,documentId:chromeDocumentId}),{tabId:12,documentIds:[chromeDocumentId]});
 for(const domain of ['https://vsona.vgen.co/','https://api.vgen.co/','https://api.deepseek.com/v1','https://api.openai.com/v1','https://api.x.ai/v1','https://dashscope.aliyuncs.com/','https://example.invalid/','http://vgen.co/','chrome-extension://'+id+'/options.html'])
  assert.equal(trustedVGenDocument({...sender,url:domain}),null,domain);
 for(const changes of [{frameId:1},{documentId:undefined},{tab:undefined},{id:'another-extension'}])
  assert.equal(trustedVGenDocument({...sender,...changes}),null);
});
test('membership broker accepts only an exact intended operation, actor, target and boolean state',()=>{
 const value={action:'pin',account:'artist-fixture',cid:'messaging:conversation-fixture',enabled:true};
 assert.deepEqual(parseNativeChatWrite(value),value);
 assert.deepEqual(parseNativeChatWrite({...value,action:'archive',enabled:false}),{...value,action:'archive',enabled:false});
 for(const changes of [{action:'unknown'},{enabled:'true'},{cid:'no-type'},{account:''},{cid:'x: '+ 'a'.repeat(256)}])
  assert.equal(parseNativeChatWrite({...value,...changes}),null);
 assert.deepEqual(parseNativeChatWrite({...value,unrecognized:'not relayed'}),value);
});

test('quick same-conversation commands finish in order; another conversation is not blocked',async()=>{
 const id='bcnlejchifdbkmmbfgehcdoibdcmbnni',documentId='43A35A385C5202E7920EA196311678DB';
 const sender={id,documentId,frameId:0,tab:{id:12},url:'https://vgen.co/fixture'};
 let listener,release;const started=[];
 globalThis.chrome={runtime:{id,onMessage:{addListener:(fn)=>{listener=fn}}},scripting:{async executeScript(options){
  const [{account,cid,enabled}]=options.args;
  assert.deepEqual(options.target,{tabId:12,documentIds:[documentId]});assert.equal(options.world,'MAIN');
  started.push([cid,enabled]);if(cid==='messaging:first'&&enabled)await new Promise(r=>{release=r});
  return [{documentId,frameId:0,result:{account,cid,pinned:enabled?1:0,archived:false}}];
 }}};
 registerTrustedNativeWriteWorker();
 const call=(cid,enabled)=>new Promise(resolve=>listener({type:'native-chat-write',payload:{action:'pin',account:'tester',cid,enabled}},sender,resolve));
 const one=call('messaging:first',true),two=call('messaging:first',false),independent=call('messaging:second',true);
 assert.equal((await independent).value.pinned,1);
 assert.deepEqual(started,[['messaging:first',true],['messaging:second',true]]);
 release();assert.equal((await one).value.pinned,1);assert.equal((await two).value.pinned,0);
 assert.deepEqual(started.at(-1),['messaging:first',false]);
});
