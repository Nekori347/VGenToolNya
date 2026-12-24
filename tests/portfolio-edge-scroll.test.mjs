import test from 'node:test';
import assert from 'node:assert/strict';
import {edgeScrollStep,edgeScrollVelocity,portfolioEdgeScroll as tuning} from '../src/portfolio-edge-scroll.ts';

test('symmetric quadratic edge scrolling leaves the center inert and tapers entering the band',()=>{
 const {maxSpeed,band}=tuning;
 assert.equal(edgeScrollVelocity(550,100,1000),0);
 assert.equal(edgeScrollVelocity(100+band,100,1000),0);
 assert.equal(edgeScrollVelocity(1000-band*.75,100,1000),maxSpeed/16);
 assert.equal(edgeScrollVelocity(1000-band*.5,100,1000),maxSpeed/4);
 assert.equal(edgeScrollVelocity(100+band*.5,100,1000),-maxSpeed/4);
 assert.equal(edgeScrollVelocity(1000,100,1000),maxSpeed);
 assert.equal(edgeScrollVelocity(50,100,1000),-maxSpeed);
 assert.equal(edgeScrollVelocity(125,100,150),0);
 assert.equal(edgeScrollVelocity(0,100,60),0);
});
test('frame integration agrees at 60/144/165Hz including shallow subpixel motion',()=>{
 for(const velocity of [9.4,-9.4,400,1600,-1600]){
  const distances=[60,144,165].map(hz=>{
   let pos=0,carry=0;
   for(let i=0;i<hz*2;i++){
    const step=edgeScrollStep(velocity,1000/hz,carry);
    pos+=step.distance;carry=step.carry;
   }
   assert.ok(Math.abs(pos-velocity*2)<1.01);
   return pos;
  });
  assert.ok(Math.max(...distances)-Math.min(...distances)<=1);
 }
 assert.deepEqual(edgeScrollStep(0,15,.6),{distance:0,carry:0});
 assert.deepEqual(edgeScrollStep(-200,5,.99),{distance:-1,carry:0});
 assert.ok(edgeScrollStep(1600,950,0).distance<=64);
});
