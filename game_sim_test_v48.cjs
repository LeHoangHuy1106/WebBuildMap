'use strict';
const fs=require('fs'),vm=require('vm'),assert=require('assert');
const nodes={};function el(id){return nodes[id] ||= {
 id,value:id==='gameCharHeight'?'38':id==='gameCharSpeed'?'82':'100',hidden:false,textContent:'',children:[],style:{},parentElement:null,
 addEventListener(){},append(...a){for(const it of a){it.parentElement=this;this.children.push(it)}},appendChild(a){a.parentElement=this;this.children.push(a)},replaceChildren(){this.children=[]},
 classList:{add(){},remove(){},toggle(){}},setAttribute(){},getBoundingClientRect(){return {left:0,top:0,width:800,height:600}},
 };}
const document={getElementById:el,createElement(name){return {...el('created'+Math.random()),tagName:name.toUpperCase(),append(){},onclick:null}},querySelectorAll(){return []},querySelector(sel){return sel==='.inspector'?el('inspector'):null},addEventListener(){},body:el('body'),head:el('head'),fullscreenElement:null};
el('inspector').parentElement=el('body');
const tiles=new Map();const key=(x,y)=>`${x},${y}`;
for(let y=0;y<8;y++)for(let x=0;x<12;x++)tiles.set(key(x,y),{code:'305'});
for(let y=0;y<6;y++)tiles.set(key(5,y),{code:'308'});
const files=Array.from({length:20},(_,i)=>'frame'+(i+1));
const main={id:'main',name:'main',files,frames:{up:files.slice(0,5),down:files.slice(5,10),right:files.slice(10,15)},idle:{down:files.slice(15,17),up:files[17],right:files[18],left:files[19]}};
const manifest={mainCharacters:[main]};
let rafCalls=[];
const drawOps={};for(const fn of ['save','restore','beginPath','arc','fill','stroke','moveTo','lineTo','ellipse','drawImage','translate','scale'])drawOps[fn]=()=>{};
let toggles=0;
const context={console,window:{WM45_VIEW:true,addEventListener(){}},document,canvas:{addEventListener(){},getBoundingClientRect(){return {left:0,top:0}}},viewport:el('viewport'),
 ASSET_MANIFEST:manifest,WM29:{asset:{}},cam:{x:0,y:0},map:tiles,key,zoom:1,TS:120,vw:800,vh:600,ctx:drawOps,
 requestDraw(){},notify(){},requestAnimationFrame(cb){rafCalls.push(cb);return rafCalls.length},cancelAnimationFrame(){},
 Image:class{constructor(){this.naturalWidth=100;this.naturalHeight=241;this.complete=true;}set src(s){this._src=s}get src(){return this._src}},
 toScreen(x,y){return{x,y}},renderAssetBrowser(){},assetCategory:'vehicles',
 simMode:true,simPaused:false,simLast:0,simBikes:[{id:1}],simPedestrians:[{id:2}],showGrid:true,tool:'paint',
 toggleSimulation(to){toggles++;context.simMode=to;},Math,Map,Number,Object,Array,Set,Date,String,parseInt,isNaN,Infinity,
};
context.$=el;
vm.createContext(context);
for(const file of ['main_character_settings.js','game_sim.js'])vm.runInContext(fs.readFileSync(__dirname+'/'+file,'utf8'),context);
const ev=(exp)=>vm.runInContext(exp,context);
assert(ev('wm46Chars().length')===1);
assert(ev('wm46CanWalk(5,0)')===false);
assert(ev('wm46CanWalk(5,6)')===true);
assert.strictEqual(ev('wm48SettingsFor(wm46Chars()[0]).height'),38);
// Saved custom mapping, size, FPS and Sort Y must load without modifying sprites.
context.WM29.asset.mainCharacterSettings={'MainCharacters/main':{height:32,walkFps:12,idleFps:1.5,speed:95,sortY:.82,frames:{up:files.slice(1,6),down:files.slice(5,10),right:files.slice(10,15)},idle:{down:files.slice(15,17),up:[files[17]],right:[files[18]],left:[files[19]]}}};
assert.strictEqual(ev('wm48SettingsFor(wm46Chars()[0]).walkFps'),12);
assert.strictEqual(ev('wm48SettingsFor(wm46Chars()[0]).sortY'),.82);
document.fullscreenElement=context.viewport;
ev('wm46ShowCharacters()');
assert(el('gameCharacterModal').hidden===false);
assert.strictEqual(el('gameCharacterModal').parentElement,context.viewport);
assert.strictEqual(el('gameCharHeight').value,32);
ev('wm46Start()');
assert(ev('wm46Game.active') && context.simMode,'Game must keep shared live traffic sim ON');
assert.strictEqual(toggles,0,'Do not restart an already-running traffic simulation');
assert.strictEqual(context.simBikes.length,1,'Cars must survive entering game');
assert.strictEqual(context.simPedestrians.length,1,'Pedestrians must survive entering game');
assert.strictEqual(ev('wm46Game.height'),32);
assert.strictEqual(ev('wm46Game.walkFps'),12);
assert.strictEqual(ev('wm46Game.sortY'),.82);
assert(ev('cam.x===wm46Game.x && cam.y===wm46Game.y-wm46Game.height*.5'));
assert(ev('wm46Game.sceneItem().worldY < wm46Game.y'));
ev('wm46SetDestination(3000,3000)');
assert(ev('wm46Game.marker && !wm46Game.marker.valid'));
ev('wm46SetDestination((1020-cam.x)*zoom+vw/2,(240-cam.y)*zoom+vh/2)');
assert(ev('wm46Game.marker.valid') && ev('wm46Game.waypoints.length')>0);
ev('wm46Stop()');
assert(!ev('wm46Game.active')&&context.simMode===true);
assert.strictEqual(context.simBikes.length,1);
assert.strictEqual(toggles,0);
// Enter from editor with traffic off should launch shared world; exit tears it down.
context.window.WM45_VIEW=false;
context.simMode=false;
context.showGrid=true;
ev('wm46ShowCharacters()');ev('wm46Start()');
assert(ev('wm46Game.active')&&context.simMode);
assert.strictEqual(toggles,1);
ev('wm46Stop()');
assert(!ev('wm46Game.active')&&!context.simMode);
assert.strictEqual(toggles,2);
console.log('PASS v48: game shares traffic, NPCs, config + FPS, fullscreen/view, camera, exit lifecycle');
