import test from 'node:test';
import assert from 'node:assert/strict';
import {referenceUploaderState} from '../src/locale/reference-uploader-state';
import {semanticState} from '../src/locale/semantic-state';
const q=(type,history)=>({item:{type},index:0,hasVersionHistory:history,removeItem(){},makeOpenRenameModal(){}});
const choices=(...labels)=>({choices:labels.map(label=>({label,onClick(){}}))});
const read=(label,...parents)=>referenceUploaderState('reference-uploader-menu',label,parents)?.messageId;
test('attachment dropdown binds native owner and current actions instead of generic menu text',()=>{
 const d=choices('Download','Rename','Delete'),l=choices('Open','Rename','Delete'),h=choices('Manage versions','Permanently archive');
 assert.equal(read('Download',d,q('FILE',false)),'uploader.action.download');
 assert.equal(read('Open',l,q('LINK',false)),'uploader.action.open');
 assert.equal(read('Rename',d,q('FILE',false)),'uploader.action.rename');
 assert.equal(read('Delete',d,q('FILE',false)),'uploader.action.delete');
 assert.equal(read('Manage versions',h,q('FILE',true)),'uploader.action.manageVersions');
 assert.equal(read('Permanently archive',h,q('FILE',true)),'uploader.action.permanentArchive');
 assert.equal(read('Delete',d,q('FILE',true)),undefined);
 assert.equal(read('Open',l,q('FILE',false)),undefined);
 assert.equal(read('Delete',d),undefined);
 assert.equal(read('Delete',q('FILE',false)),undefined);
});
test('archive confirmation requires matching future/past access consequence and button, not title alone',()=>{
 const heading='Permanently archive this file?',warning='This cannot be undone.',scope='You and future customers will no longer be able to see or access this file. However, past customers will still be able to see the file as archived and access it indefinitely.';
 const owner={heading,confirmButtonLabel:'Permanently archive',subHeading:{props:{children:[{type:'span',props:{children:warning}},{type:'br'},{type:'br'},{type:'span',props:{children:scope}}]}}};
 assert.equal(referenceUploaderState('reference-uploader-archive',scope,[owner]).messageId,'uploader.archive.scope');
 assert.equal(referenceUploaderState('reference-uploader-archive',heading,[{heading,confirmButtonLabel:'Permanently archive'}]),null);
 assert.equal(referenceUploaderState('reference-uploader-archive','Save',[owner]),null);
 assert.equal(referenceUploaderState('reference-uploader-archive',scope,[{...owner,confirmButtonLabel:'Delete'}]),null);
});
test('challenge edit confirmation cannot capture ordinary Save in a co-mounted overlay',()=>{
 const p={heading:'Are you sure?',subHeading:"Once you save your submission, editing access will be locked again. Please ensure you've updated everything that was required.",confirmButtonLabel:'Submit entry'};
 const owner={contest:{contestID:'fixture'},isOpen:true,onRequestClose(){},fetchContestSubmissionIDs(){}};
 const node=(...parents)=>{const host={isConnected:true},root={tag:3};root.stateNode={current:root};let cursor=root;for(const props of [...parents].reverse()){const child={tag:0,memoizedProps:props,return:cursor};cursor.child=child;cursor=child}const leaf={tag:5,stateNode:host,memoizedProps:{},return:cursor};cursor.child=leaf;host['__reactFiber$audit']=leaf;return host};
 assert.equal(semanticState(node(p,owner),'native-challenge-confirm',p.heading)?.messageId,'challenge.dialog.confirm');
 assert.equal(semanticState(node(p,owner),'native-challenge-confirm','Save'),null);
 assert.equal(semanticState(node(p),'native-challenge-confirm','Submit entry'),null);
 assert.equal(semanticState(node({heading:'Other',confirmButtonLabel:'Save'},owner),'native-challenge-confirm','Save'),null);
});
