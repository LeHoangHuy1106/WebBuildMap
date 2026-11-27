const fs=require('fs'),vm=require('vm'),assert=require('assert');
const nodes={};function el(id){return nodes[id] ||= {
 id,value:id==='gameCharHeight'?'90':id==='gameCharSpeed'?'82':'100',hidden:false,textContent:'',children:[],style:{},
 addEventListener(){},append(...a){this.children.push(...a)},appendChild(a){this.children.push(a)},replaceChildren(){this.children=[]},
 classList:{add(){},remove(){},toggle(){}},setAttribute(){},getBoundingClientRect(){return {left:0,top:0,width:800,height:600}},
 };}
const document={getElementById:el,createElement(name){return {...el('created'+Math.random()), tagName:name.toUpperCase(), append(){}, onclick:null}},querySelectorAll(){return []},body:{classList:{add(){},remove(){}}},head:{append(){}}};
const tiles=new Map();const key=(x,y)=>`${x},${y}`;
for(let y=0;y<8;y++)for(let x=0;x<12;x++)tiles.set(key(x,y),{code:'305'});
// river wall interrupt direct path, with passable detour through the bottom
for(let y=0;y<6;y++)tiles.set(key(5,y),{code:'308'});
const manifest={mainCharacters:[{id:'main',name:'main',frames:{up:['up1','up2'],down:['dn1','dn2'],right:['rt1','rt2']},idle:{down:['fr1','fr2'],up:'up',left:'lt',right:'rt'}}]};
let rafCalls=[];
const context={
 console,window:{addEventListener(){}},document,canvas:{addEventListener(){},getBoundingClientRect(){return {left:0,top:0}}},
 ASSET_MANIFEST:manifest,cam:{x:0,y:0},map:tiles,key,zoom:1,TS:120,vw:800,vh:600,
 requestDraw(){},notify(){},requestAnimationFrame(cb){rafCalls.push(cb);return rafCalls.length},cancelAnimationFrame(){},
 Image:class{constructor(){this.naturalWidth=100;this.naturalHeight=241;this.complete=true;}set src(s){this._src=s;this.onload?.()}get src(){return this._src}},
 ctx:{},toScreen(x,y){return{x,y}},renderAssetBrowser(){},assetCategory:'vehicles',
 simMode:false,showGrid:true,tool:'paint',toggleSimulation(){},
 Math,Map,Number,Object,Array,Set,Date,String,parseInt,isNaN,Infinity,
};
context.$=el;
vm.createContext(context);
vm.runInContext(fs.readFileSync('/mnt/data/v46/game_sim.js','utf8'),context);
const ev=(exp)=>vm.runInContext(exp,context);
assert(ev('wm46Chars().length')===1);
assert(ev('wm46CanWalk(0,0)')===true);
assert(ev('wm46CanWalk(5,0)')===false);
assert(ev('wm46CanWalk(10,0)')===true);
// open a character -> start -> camera at visible body center
context.cam.x=120*1.5;context.cam.y=120*2.5;
ev('wm46ShowCharacters()');assert(el('gameCharacterModal').hidden===false);
ev('wm46Start()');assert(ev('wm46Game.active'));
assert(ev('wm46Game.character.id')==='main');
assert(ev('wm46Game.imgs.up.length')===2);
assert(ev('cam.x===wm46Game.x && cam.y===wm46Game.y-wm46Game.height*.5'));
// A* route around water should still succeed
assert(ev('wm46AStar({x:300,y:240},{x:1020,y:240})')!==null);
assert(ev('wm46LineOpen({x:300,y:240},{x:1020,y:240})')===false);
assert(ev('wm46CanWalk(5,6)')===true);
ev('wm46SetDestination(3000,3000)'); // destination is out of map, must be ignored
assert(ev('wm46Game.waypoints.length')===0);
// world click target, behind water wall
context.cam.x=120*1.5;context.cam.y=120*2.5-45;
ev('wm46SetDestination((1020-cam.x)*zoom+vw/2,(240-cam.y)*zoom+vh/2)');
assert(ev('wm46Game.waypoints.length')>0);
const start=ev('wm46Game.x');ev('wm46Game.update(1000)');ev('wm46Game.update(2000)');assert(ev('wm46Game.x!=='+start+' || wm46Game.y!==300'));
assert(ev('cam.x===wm46Game.x && cam.y===wm46Game.y-wm46Game.height*.5'));
ev('wm46Stop()');assert(ev('!wm46Game.active'));
console.log('PASS: registry, sprite loading, camera center, walkability, A* detour, controls, exit');
