import assert from 'node:assert/strict';
import test from 'node:test';
import {nativePhaseCaption} from '../src/locale/workflow-phase-caption.ts';
const A=['temp6','WIP','Working',0],B=['artist-1','WIP','Coloring',1],C=['artist-2','WIP','Working',2],D=['artist-3','WIP','Rendering',3];
function model(rows,active=A[0]){const phases=rows.map(([phaseID,parentCommStatus,name,sortIndex])=>({phaseID,parentCommStatus,name,sortIndex}));return {workflow:{phases},body:{phaseID:active}}}
const picker=(rows,label='Working')=>({label,choices:rows.map(([, ,name])=>({label:name,mobileLabel:'Move to '+name}))});
test('only a current stock identity plus unedited native caption is translated, including within mixed portals',()=>{
 const a=[A,B,C,D],p=picker(a);assert.equal(nativePhaseCaption(model(a),p,'Working')?.messageId,'commission.editor.phaseWorking');
 assert.equal(nativePhaseCaption(model(a),p,'Working',0)?.expected,'Working');
 assert.equal(nativePhaseCaption(model(a),p,'Working',2),null);assert.equal(nativePhaseCaption(model(a,C[0]),p,'Working'),null);
 for(const i of [1,3])assert.equal(nativePhaseCaption(model(a),p,a[i][2],i),null);
 const renamed=[['temp6','WIP','Rendering',0]],custom=[['artist-new','WIP','Working',0]];
 assert.equal(nativePhaseCaption(model(renamed),picker(renamed,'Rendering'),'Rendering'),null);
 assert.equal(nativePhaseCaption(model(custom),picker(custom),'Working'),null);
 assert.equal(nativePhaseCaption(null,p,'Working'),null);
 assert.equal(nativePhaseCaption(model(a),picker([B,C,D]),'Working'),null);
});
