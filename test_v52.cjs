'use strict';
const fs=require('fs'), vm=require('vm'), assert=require('assert');
const html=fs.readFileSync('index.html','utf8');
const begin=html.indexOf('const PORTS={');
const end=html.indexOf('function containsPort(t,d)',begin);
assert(begin>0&&end>begin,'Source code for road ports not found');
const source=html.slice(begin,end);
const ctx={console};
vm.createContext(ctx);
vm.runInContext(`const TS=120; const map=new Map();
const key=(x,y)=>x+','+y;
const META_MAP={300:{group:'road'},301:{group:'road'},302:{group:'road'},303:{group:'road'},304:{group:'road'},305:{group:'sidewalk'},311:{group:'bridge'},306:{group:'river'},400:{group:'road'}};
const safeRotation=angle=>((Math.round((angle||0)/90)*90)%360+360)%360;
${source}
function register(x,y,code,rotation=0){map.set(key(x,y),{code:String(code),rotation});}
function lookup(x,y){return wm52RoadSurfaceScaleAt(x,y);}
function nextScale(s,t,dt){return wm52ApproachGroundScale(s,t,dt);}
function edgeBits(tile){return portsBits(tile);}
`,ctx);
function test(desc,fn){fn();console.log('PASS:',desc)}
test('tile straight E/W: N+S 20px sidewalks and center 95%',()=>{
 vm.runInContext('register(0,0,300)',ctx);
 assert.strictEqual(ctx.lookup(60,0),1);assert.strictEqual(ctx.lookup(60,19.9),1);
 assert.strictEqual(ctx.lookup(60,20),.95);assert.strictEqual(ctx.lookup(60,99.9),.95);
 assert.strictEqual(ctx.lookup(60,100),1);assert.strictEqual(ctx.lookup(60,119.9),1);
 assert.strictEqual(ctx.lookup(0,60),.95);
});
test('90-degree rotated road swaps curb edges in N/E/S/W',()=>{
 vm.runInContext('register(1,0,301,90)',ctx);
 // Unrotated: N+W = 1, E+S = 0. Rotated 90: N+E = 1, S+W = 0.
 assert.strictEqual(ctx.lookup(120+5,60),1);
 assert.strictEqual(ctx.lookup(120+115,60),.95);
 assert.strictEqual(ctx.lookup(120+60,5),.95);
 assert.strictEqual(ctx.lookup(120+60,115),1);
});
test('one curb edge on T junction',()=>{
 vm.runInContext('register(2,0,303,0)',ctx);
 assert.strictEqual(ctx.lookup(240+60,10),1);
 assert.strictEqual(ctx.lookup(240+60,25),.95);
 assert.strictEqual(ctx.lookup(240+10,60),.95);
});
test('all 1 junction has no curb, remains 95% throughout',()=>{
 vm.runInContext('register(3,0,302,0)',ctx);
 for(const x of [0,19,60,100,119])for(const y of [0,19,60,100,119])assert.strictEqual(ctx.lookup(360+x,y),.95);
});
test('regular sidewalk, bridge, river, nonexistent tile stay 100%',()=>{
 vm.runInContext('register(-1,0,305);register(-2,0,311);register(-3,0,306)',ctx);
 for(const x of [-60,-180,-300,600])assert.strictEqual(ctx.lookup(x,60),1);
});
test('scale eases smoothly towards both endpoints and never overshoots',()=>{
 let s=1;for(let i=0;i<100;i++){const n=ctx.nextScale(s,.95,.016);assert(n<=s&&n>=.95);s=n;}
 assert(Math.abs(s-.95)<1e-3);for(let i=0;i<100;i++){const n=ctx.nextScale(s,1,.016);assert(n>=s&&n<=1);s=n;}
 assert(Math.abs(s-1)<1e-3);
});
test('Main + NPC use same surface helper and keep feet attached',()=>{
 const main=fs.readFileSync('game_sim.js','utf8');
 assert(main.includes('const targetScale=wm52RoadSurfaceScaleAt(this.x,this.y)'));
 assert(main.includes('this.height*(Number.isFinite(this.groundScale)'));
 assert(main.includes('ctx.drawImage(img,s.x-w*.5,s.y-h,w,h)'));
 assert(html.includes('const target=wm52RoadSurfaceScaleAt(p.wx,p.wy)'));
 assert(html.includes('const h=pedestrianConfig.height*scale*zoom'));
 assert(html.includes('y:s.y-h*.97'));
});
test('/view uses exact same core logic + game script v52',()=>{
 const view=fs.readFileSync('view/index.html','utf8');
 assert(view.includes('wm52RoadSurfaceScaleAt'));
 assert(view.includes('WM45_VIEW=true'));
 assert(view.includes('game_sim.js?v=52'));
 assert(view.includes('World Map Builder')||view.includes('WORLD MAP BUILDER'));
});
console.log('v52 ALL TESTS PASSED');
