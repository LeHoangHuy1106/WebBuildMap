'use strict';
const fs=require('fs'),vm=require('vm'),assert=require('assert');
const html=fs.readFileSync('index.html','utf8');
const view=fs.readFileSync('view/index.html','utf8');
const coreStart=html.indexOf('const PORTS={');
const coreEnd=html.indexOf('function pairLane()',coreStart);
assert(coreStart>0&&coreEnd>coreStart);
const core=html.slice(coreStart,coreEnd);
const c={console};vm.createContext(c);
vm.runInContext(`const TS=120,simConfig={roadCurbWidth:5,roadCharacterScale:85};
const map=new Map();const key=(x,y)=>x+','+y;
const META_MAP={300:{group:'road'},301:{group:'road'},302:{group:'road'},303:{group:'road'},304:{group:'road'},305:{group:'sidewalk'},311:{group:'bridge'},306:{group:'river'},400:{group:'road'}};
const safeRotation=v=>((Math.round((v||0)/90)*90)%360+360)%360;
${core}
function register(x,y,code,rotation=0){map.set(key(x,y),{code:String(code),rotation});}
function lookup(x,y){return wm52RoadSurfaceScaleAt(x,y);}
function setWidth(n){wm54RestoreRoadCurbWidth(n);}
function width(){return wm54RoadCurbWidth();}
function setRatio(n){wm53RestoreRoadCharacterScale(n);}
function step(previous,x,y,dt){return wm54GroundScaleStep(previous,x,y,dt);}
`,c);
function test(title,fn){fn();console.log('PASS:',title)}

test('5px default, two curb edges on E/W road, 85% traffic center',()=>{
 c.register(0,0,300);
 assert.equal(c.width(),5);
 for(const y of [0,2,4.99,115,117,119.99])assert.equal(c.lookup(60,y),1);
 for(const y of [5,6,60,114.999])assert.equal(c.lookup(60,y),.85);
 assert.equal(c.lookup(2,60),.85);assert.equal(c.lookup(118,60),.85);
});

test('configurable widths 0, 1, 10, 20, 30; safe limits 0..30',()=>{
 for(const w of [0,1,10,20,30]){
  c.setWidth(w);assert.equal(c.width(),w);
  assert.equal(c.lookup(60,0),w?1:.85);
  assert.equal(c.lookup(60,w),.85);
  assert.equal(c.lookup(60,w?120-w:119.99),w?1:.85);
 }
 c.setWidth(-5);assert.equal(c.width(),0);
 c.setWidth(500);assert.equal(c.width(),30);
 c.setWidth(null);assert.equal(c.width(),5);
 c.setWidth('foobar');assert.equal(c.width(),5);
});

test('tile rotations N/E/S/W after rotation, corners and junctions',()=>{
 c.register(1,0,301,90);c.register(2,0,303,270);c.register(3,0,302,0);
 c.setWidth(5);
 // 301 original N/W are ports; 90° -> E/N ports, 0 = S/W.
 assert.equal(c.lookup(120+3,60),1);
 assert.equal(c.lookup(120+116,60),.85);
 assert.equal(c.lookup(120+60,118),1);
 assert.equal(c.lookup(120+60,3),.85);
 // 303 original E/S/W ports, 270° -> N/E/S ports (missing W).
 assert.equal(c.lookup(240+3,60),1);
 assert.equal(c.lookup(240+6,60),.85);
 for(const x of [0,3,60,117,119])for(const y of [0,3,60,117,119])assert.equal(c.lookup(360+x,y),.85);
});

test('sidewalk full tile, bridge and missing tile always 100%',()=>{
 c.register(-1,0,305);c.register(-2,0,311);c.register(-3,0,306);
 for(const x of [-60,-180,-300,660])assert.equal(c.lookup(x,60),1);
});

test('NPC & Main cached 85% scale restore immediately on curb, sidewalk, when stopped',()=>{
 c.setWidth(5);c.setRatio(85);
 let s=1;
 for(let i=0;i<100;i++)s=c.step(s,60,60,.016);
 assert(Math.abs(s-.85)<.002);
 assert.equal(c.step(s,60,4.9,0),1,'curb restores even when dt 0');
 assert.equal(c.step(s,-60,60,0),1,'sidewalk restores even when dt 0');
 assert.equal(c.step(s,60,60,0),s,'standing on road should not snap to sidewalk');
 assert.equal(c.step(s,60,119.9,.016),1);
});

test('live scale remains adjustable with width independently',()=>{
 c.setRatio(70);assert.equal(c.lookup(60,60),.7);
 c.setWidth(12);assert.equal(c.lookup(60,10),1);
 assert.equal(c.lookup(60,12),.7);
 c.setRatio(undefined);assert.equal(c.lookup(60,60),.85);
});

test('render restores even if stale cached groundScale remains when Main stops on sidewalk',()=>{
 const game=fs.readFileSync('game_sim.js','utf8');
 assert(game.includes('visualHeight(){const target=wm52RoadSurfaceScaleAt(this.x,this.y);return this.height*(target>=1?1:'));
 assert(game.includes('this.groundScale=wm54GroundScaleStep(this.groundScale,this.x,this.y,dt);'));
 assert(html.includes('const scale=target>=1?1:(Number.isFinite(p.groundScale)'));
 assert(html.includes('const pedHeight=pedestrianConfig.height*(pedTarget>=1?1:'));
});

test('UI, live controls, map persistence, map switch restoration',()=>{
 for(const src of [html,view]){
  assert(src.includes('id="roadCurbWidth" type="range" min="0" max="30" step="1" value="5"'));
  assert(src.includes('roadCurbWidth:simConfig.roadCurbWidth'));
  assert(src.includes('wm54RestoreRoadCurbWidth(data.simulation.roadCurbWidth)'));
  assert(src.includes('wm54RestoreRoadCurbWidth(obj.simulation.roadCurbWidth)'));
  assert(src.includes("$('roadCurbWidth').addEventListener('input'"));
  assert(src.includes('wm54GroundScaleStep(p.groundScale,p.wx,p.wy,step)'));
 }
 assert(fs.readFileSync('v29_data.js','utf8').includes('wm54RestoreRoadCurbWidth(entry.simulation.roadCurbWidth)'));
});

test('public /view preserves read-only and script version',()=>{
 assert(view.includes('WM45_VIEW=true'));
 assert(view.includes('game_sim.js?v=54'));
 const srv=fs.readFileSync('editor_server.py','utf8');
 assert(srv.includes("if PUBLIC:return self.respond(403"));
});
console.log('ALL V54 TESTS PASSED');
