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
test('two scene transitions are continuous, bounded and reversible', () => {
  const {sceneMix}=moduleExports;
  assert.deepEqual(sceneMix(0),{from:0,to:0,mix:0});
  assert.deepEqual(sceneMix(.42),{from:1,to:1,mix:0});
  assert.deepEqual(sceneMix(1),{from:2,to:2,mix:0});
  assert.ok(Math.abs(sceneMix(.25).mix-.5)<1e-8);
  assert.ok(Math.abs(sceneMix(.64).mix-.5)<1e-8);
  for(const [lo,hi] of [[.16,.3399],[.53,.7499]]){
    let last=0;
    for(let i=0;i<100;i++){
      const p=lo+(hi-lo)*i/99, v=sceneMix(p).mix;
      assert.ok(v>=last-1e-8&&v>=0&&v<=1);last=v;
    }
    assert.ok(last>.999);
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
