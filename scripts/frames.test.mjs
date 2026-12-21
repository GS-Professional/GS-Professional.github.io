import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import ts from 'typescript';
const src = readFileSync(new URL('../lib/frames.ts', import.meta.url), 'utf8');
const compiled = ts.transpileModule(src, { compilerOptions: { module: ts.ModuleKind.ESNext } }).outputText;
const moduleExports = await import('data:text/javascript;base64,' + Buffer.from(compiled).toString('base64'));
const { cover, clamp, smooth, frameForProgress, FRAME_COUNT } = moduleExports;
test('scroll progress is clamped to the frame range', () => {
  assert.equal(frameForProgress(-1), 0);
  assert.equal(frameForProgress(0), 0);
  assert.equal(frameForProgress(.5), 45);
  assert.equal(frameForProgress(1), 89);
  assert.equal(frameForProgress(2), 89);
  assert.equal(FRAME_COUNT, 90);
});
test('smooth easing stays monotonic and honors endpoints', () => {
  assert.equal(smooth(0), 0); assert.equal(smooth(1), 1);
  let prev = 0;
  for(let i=0; i<=100; i++) { const current=smooth(i/100); assert.ok(current>=prev); prev=current; }
  assert.equal(clamp(-2), 0); assert.equal(clamp(2), 1);
});
test('cover fills mobile, desktop, and landscape without gaps', () => {
  for(const [w,h] of [[390,844],[1440,900],[1280,720],[360,640]]) {
    for(const zoom of [1, 1.05, 1.1]){
      const r=cover(1536,1024,w,h,zoom,.68,.34);
      assert.ok(r.width>=w && r.height>=h);
      assert.ok(r.x<=0 && r.y<=0 && r.x+r.width>=w-1e-6 && r.y+r.height>=h-1e-6);
      assert.ok(Math.abs(r.width/r.height-1.5)<1e-8);
    }
  }
});

test('avatar placement keeps head and hand within the visual area', () => {
  const { avatarRect } = moduleExports;
  for (const [w,h] of [[1440,900],[390,844],[360,640],[768,1024]]) {
    const a=avatarRect(960,960,w,h,0), b=avatarRect(960,960,w,h,1);
    assert.ok(a.y>=0 && b.y>=0 && b.width>a.width);
    assert.ok(Math.abs(a.width/a.height-1)<1e-8);
    assert.ok(a.x>=0 && a.x+a.width<=w+1);
    assert.ok(b.x>=0 && b.x+b.width<=w+1);
    if (a.compact) {
      assert.ok(Math.abs(a.x+a.width/2-w/2)<1e-8);
      assert.ok(a.y+a.height<h*.72);
    } else assert.ok(a.x+a.width/2>w*.65);
  }
});
test('one reversible transition leads to the campus', () => {
  const {sceneMix,approach}=moduleExports;
  assert.equal(sceneMix(0),0);
  assert.ok(Math.abs(sceneMix(.27)-.5)<1e-8);
  assert.equal(sceneMix(.4),1);
  assert.equal(sceneMix(1),1);
  const steps=Array.from({length:101},(_,i)=>approach(i/100));
  assert.equal(new Set(steps.map(x=>x.frame)).size,8);
  assert.equal(approach(.65).opening,0);
  assert.equal(approach(.8).opening,1);
  assert.equal(approach(.8).feet,898);
  assert.equal(steps.at(-1).opening,0);
  assert.ok(steps.at(-1).inside);
  for(const step of steps.filter(x=>x.inside)){
    assert.ok(step.feet-step.height>831 && step.feet<=898);
    assert.ok(step.x-step.height*.2>603 && step.x+step.height*.2<651);
    assert.ok(step.height<67*.76);
  }
  for(let i=1;i<steps.length;i++){
    assert.ok(steps[i].height<=steps[i-1].height);
    assert.ok(steps[i].feet<=steps[i-1].feet);
  }
});
test('greeting alternates the wave direction and then rests', () => {
  const {waveSway}=moduleExports;
  assert.equal(waveSway(0),0);
  assert.ok(waveSway(.25)>0);
  assert.ok(waveSway(.75)<0);
  assert.equal(waveSway(3.8),0);
  for(let i=0;i<100;i++) assert.ok(Math.abs(waveSway(i*.045))<=1);
});
test('the backpack turn finishes before walking starts and reverses on scroll',()=>{
  const {turnPose,approach}=moduleExports;
  assert.equal(turnPose(.1).reveal,0);
  assert.equal(turnPose(.175).reveal,1);
  assert.equal(turnPose(.38).stride,1);
  assert.equal(turnPose(.38).pullback,1);
  assert.equal(approach(.38).frame,0);
  const poses=Array.from({length:39},(_,i)=>Math.round(turnPose(i/100).pose));
  assert.deepEqual([...new Set(poses)],[0,1,2,3,4,5]);
  for(let i=38;i>=0;i--) assert.equal(Math.round(turnPose(i/100).pose),poses[i]);
});
