import assert from 'node:assert/strict';
import test from 'node:test';
import {safeWorkDocument,safeWorkLink} from '../src/work-safe-link.ts';
test('Slate preserves meaningful link text and style when protocol is not supported',()=>{
 const text={text:'This remains ordinary text',italic:true};
 const known={type:'link',url:'https://example.invalid/info',children:[{text:'Reference'}]};
 const doc=[{type:'paragraph',children:[known,{type:'link',url:'ftp://example.invalid/info',children:[text]}]}];
 assert.deepEqual(safeWorkDocument(doc),[{type:'paragraph',children:[known,text]}]);
 assert.equal(safeWorkLink('/relative'),'');
 assert.equal(safeWorkLink('mailto:sample@example.invalid'),'mailto:sample@example.invalid');
});
