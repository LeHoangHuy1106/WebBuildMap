const fs=require('fs'),vm=require('vm'),assert=require('assert');
const nodes={};function el(id){return nodes[id] ||= {
 id,value:id==='gameCharHeight'?'38':id==='gameCharSpeed'?'82':'100',hidden:false,textContent:'',children:[],style:{},parentElement:null,
 addEventListener(){},append(...a){for(const it of a){it.parentElement=this;this.children.push(it)}},appendChild(a){a.parentElement=this;this.children.push(a)},replaceChildren(){this.children=[]},
 classList:{add(){},remove(){},toggle(){}},setAttribute(){},getBoundingClientRect(){return {left:0,top:0,width:800,height:600}},
 };}
const document={getElementById:el,createElement(name){return {...el('created'+Math.random()),tagName:name.toUpperCase(),append(){},onclick:null}},querySelectorAll(){return []},addEventListener(){},body:el('body'),head:el('head'),fullscreenElement:null};
const tiles=new Map();const key=(x,y)=>`${x},${y}`;
for(let y=0;y<8;y++)for(let x=0;x<12;x++)tiles.set(key(x,y),{code:'305'});
for(let y=0;y<6;y++)tiles.set(key(5,y),{code:'308'});
const manifest={mainCharacters:[{id:'main',name:'main',frames:{up:['up1','up2'],down:['dn1','dn2'],right:['rt1','rt2']},idle:{down:['fr1','fr2'],up:'up',left:'lt',right:'rt'}}]};
let rafCalls=[];
const drawOps={};for(const fn of ['save','restore','beginPath','arc','fill','stroke','moveTo','lineTo','ellipse','drawImage','translate','scale','shadowBlur'])drawOps[fn]=()=>{};
let context={console,window:{WM45_VIEW:true,addEventListener(){}},document,canvas:{addEventListener(){},getBoundingClientRect(){return {left:0,top:0}}},viewport:el('viewport'),
 ASSET_MANIFEST:manifest,cam:{x:0,y:0},map:tiles,key,zoom:1,TS:120,vw:800,vh:600, ctx:drawOps,
 requestDraw(){},notify(){},requestAnimationFrame(cb){rafCalls.push(cb);return rafCalls.length},cancelAnimationFrame(){},
 Image:class{constructor(){this.naturalWidth=100;this.naturalHeight=241;this.complete=true;}set src(s){this._src=s;this.onload?.()}get src(){return this._src}},
 toScreen(x,y){return{x,y}},renderAssetBrowser(){},assetCategory:'vehicles',
 simMode:true,showGrid:true,tool:'paint',toggleSimulation(to){context.simMode=to;},
 Math,Map,Number,Object,Array,Set,Date,String,parseInt,isNaN,Infinity,
};
context.$=el;
vm.createContext(context);
vm.runInContext(fs.readFileSync('/mnt/data/v47/game_sim.js','utf8'),context);
const ev=(exp)=>vm.runInContext(exp,context);
assert(ev('wm46Chars().length')===1);
assert(ev('wm46CanWalk(5,0)')===false);
assert(ev('wm46CanWalk(5,6)')===true);
assert(ev("$('gameCharHeight').value")==='38');
// Public /view initial traffic mode, fullscreen dialog docks within viewport.
document.fullscreenElement=context.viewport;
ev('wm46ShowCharacters()');
assert(el('gameCharacterModal').hidden===false);
assert(el('gameCharacterModal').parentElement===context.viewport);
ev('wm46Start()');
assert(ev('wm46Game.active') && !context.simMode);
assert(ev('wm46Game.height')===38);
assert(ev('wm46Game.resumeTraffic')===true);
assert(ev('cam.x===wm46Game.x && cam.y===wm46Game.y-wm46Game.height*.5'));
// Reject invalid spot with a brief red marker.
ev('wm46SetDestination(3000,3000)');
assert(ev('wm46Game.marker && !wm46Game.marker.valid'));
// A* detour around river; accept destination marker and update camera.
context.cam.x=120*1.5;context.cam.y=120*2.5-19;
ev('wm46SetDestination((1020-cam.x)*zoom+vw/2,(240-cam.y)*zoom+vh/2)');
assert(ev('wm46Game.marker.valid') && ev('wm46Game.waypoints.length')>0);
ev('wm47DrawClickMarker(ctx)');
const start=ev('wm46Game.x');ev('wm46Game.update(1000)');ev('wm46Game.update(2000)');
assert(ev('wm46Game.x!=='+start+' || wm46Game.y!==300'));
assert(ev('cam.x===wm46Game.x && cam.y===wm46Game.y-wm46Game.height*.5'));
// New in-game size slider updates camera and selection.
el('gameLiveHeight').value='24';ev("$('gameLiveHeight').oninput({target:{value:'24'}})");
assert(ev('wm46Game.height')===24);
// Exit viewer game restores traffic mode and fullscreen element unchanged.
ev('wm46Stop()');
assert(!ev('wm46Game.active')&&context.simMode===true);
assert(document.fullscreenElement===context.viewport);
console.log('PASS v47: viewer fullscreen modal, size 38, click success/error marker, A* movement, camera lock, live resize, traffic resume');
