'use strict';
const fs=require('fs'),vm=require('vm'),assert=require('assert');
const html=fs.readFileSync('index.html','utf8');
const begin=html.indexOf('const PORTS={');
const end=html.indexOf('function containsPort(t,d)',begin);
assert(begin>0&&end>begin);
const source=html.slice(begin,end);
const ctx={console};vm.createContext(ctx);
vm.runInContext(`
const TS=120,simConfig={roadCharacterScale:85};
const map=new Map(),key=(x,y)=>x+','+y;
const META_MAP={300:{group:'road'},301:{group:'road'},302:{group:'road'},303:{group:'road'},304:{group:'road'},305:{group:'sidewalk'},311:{group:'bridge'},306:{group:'river'}};
const safeRotation=angle=>((Math.round((angle||0)/90)*90)%360+360)%360;
${source}
function register(x,y,code,rotation=0){map.set(key(x,y),{code:String(code),rotation});}
function lookup(x,y){return wm52RoadSurfaceScaleAt(x,y);}
function setRoadPct(pct){wm53RestoreRoadCharacterScale(pct);}
function getRoadPct(){return simConfig.roadCharacterScale;}
function nextScale(s,t,dt){return wm52ApproachGroundScale(s,t,dt);}
`,ctx);
function test(msg,fn){fn();console.log('PASS:',msg)}
test('default 85%, 100% on 20px curb, 85% on road',()=>{
 vm.runInContext('register(0,0,300)',ctx);
 assert.equal(ctx.lookup(60,5),1);assert.equal(ctx.lookup(60,19.99),1);
 assert.equal(ctx.lookup(60,20),.85);assert.equal(ctx.lookup(60,60),.85);
 assert.equal(ctx.lookup(60,100),1);
});
test('live slider setting 50-100 and validation',()=>{
 ctx.setRoadPct(70);assert.equal(ctx.getRoadPct(),70);assert.equal(ctx.lookup(60,60),.7);
 ctx.setRoadPct(100);assert.equal(ctx.lookup(60,60),1);
 ctx.setRoadPct(1);assert.equal(ctx.getRoadPct(),50);assert.equal(ctx.lookup(60,60),.5);
 ctx.setRoadPct(200);assert.equal(ctx.getRoadPct(),100);
 ctx.setRoadPct(undefined);assert.equal(ctx.getRoadPct(),85);
});
test('rotated corner and T-junction use 20px curb after rotation',()=>{
 vm.runInContext('register(1,0,301,90);register(2,0,303,0)',ctx);
 ctx.setRoadPct(80);
 assert.equal(ctx.lookup(120+5,60),1);
 assert.equal(ctx.lookup(120+115,60),.8);
 assert.equal(ctx.lookup(120+60,115),1);
 assert.equal(ctx.lookup(240+60,10),1);
 assert.equal(ctx.lookup(240+60,25),.8);
});
test('smooth transition never overshoots at 50% and 100%',()=>{
 let scale=1;for(let i=0;i<100;i++){const next=ctx.nextScale(scale,.5,.016);assert(next<=scale&&next>=.5);scale=next;}
 assert(Math.abs(scale-.5)<.001);
 for(let i=0;i<100;i++){const next=ctx.nextScale(scale,1,.016);assert(next>=scale&&next<=1);scale=next;}
 assert(Math.abs(scale-1)<.001);
});
test('Main + NPC share helper, no changes to vehicle scale',()=>{
 const main=fs.readFileSync('game_sim.js','utf8');
 assert(main.includes('wm52RoadSurfaceScaleAt(this.x,this.y)'));
 assert(html.includes('wm52RoadSurfaceScaleAt(p.wx,p.wy)'));
 assert(html.includes('roadCharacterScale:simConfig.roadCharacterScale'));
 assert(html.includes('id="roadCharacterScale" type="range" min="50" max="100"'));
 assert(html.includes('wm53RestoreRoadCharacterScale(data.simulation.roadCharacterScale)'));
 assert(html.includes('wm53RestoreRoadCharacterScale(obj.simulation.roadCharacterScale)'));
});
test('per-map level restores adjustable value',()=>{
 const code=fs.readFileSync('v29_data.js','utf8');
 assert(code.includes('wm53RestoreRoadCharacterScale(entry.simulation.roadCharacterScale)'));
});
test('/view has same slider and gameplay logic, read-only still guarded',()=>{
 const view=fs.readFileSync('view/index.html','utf8');
 assert(view.includes('id="roadCharacterScale"'));
 assert(view.includes('function wm53RoadCharacterScale()'));
 assert(view.includes('window.WM45_VIEW')||view.includes('WM45_VIEW=true'));
});
console.log('v53 ALL TESTS PASSED');
