import assert from 'node:assert/strict';
import test from 'node:test';
import {conversationPreview, isSystemPreview, previewMessage, snapshotRow} from '../src/conversation-preview.ts';

test('preserve all ordinary preview lines, emoji, and characters past the legacy 320 cap', ()=>{
 const text='Paragraph one.\\n'+'Artist update with context and sketches. 🎨 '.repeat(22)+'Final line ✨';
 const message={id:'message-1',text,type:'regular',created_at:'2026-12-07T12:00:00Z'};
 const preview=conversationPreview('fixture','self',message,'Artist');
 assert.equal(preview.text,text);
 assert.equal(snapshotRow({preview}).preview.text.length,320);
 assert.equal(preview.text,text);
});
test('system decoration recognizes VGen metadata but not notification-sounding text or the security fallback', ()=>{
 const regular={id:'a',type:'regular',text:'You left a review and paid a fee'};
 const system={id:'b',type:'system',activityCode:24,text:'Review'};
 const security={id:'c',type:'system',activityCode:165,text:'Reminder'};
 assert.equal(isSystemPreview(regular),false);
 assert.equal(isSystemPreview(system),true);
 assert.equal(isSystemPreview(security),false);
 assert.equal(previewMessage([regular,system,security]),system);
 assert.equal(conversationPreview('fixture','self',system,'Artist').kind,'system');
});
