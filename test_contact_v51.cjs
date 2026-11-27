
const fs=require('fs'),vm=require('vm');
const src=fs.readFileSync(process.argv[2],'utf8').split('// Rect configurator:')[0];
const map=new Map();for(let y=0;y<6;y++)for(let x=0;x<6;x++)map.set(`${x},${y}`,{code:'305'});
const ctx={
  window:{},WM29:{asset:{contactZones:{'Deco/flat/rock/Level_1':{enabled:true,x:0,y:0,w:1,h:1}}}},
  map, TS:120, key:(x,y)=>x+','+y,
  wm46CanWalk:(x,y)=>map.has(x+','+y),
  decoObjects:new Map([['2,2',[{tileX:2,tileY:2,x:0,y:0,width:120,height:120,rotation:0,group:'flat',assetId:'rock',variantPath:'rock.png'}]]]),
  decoAsset:(group,id)=>({frames:[{path:'rock.png',level:1}]}),
  constructionObjects:new Map(),getHouse:()=>null,constructionPlacement:()=>null,
  simBikes:[],visualBikeDirection:()=>1,bikeWorld:()=>({x:0,y:0}),bikeDrawInfo:()=>null,zoom:1,
  console,Math,Number,Object,Map,Set,Array
};vm.createContext(ctx);vm.runInContext(src,ctx);
const obstacles=vm.runInContext('wm51Obstacles()',ctx);
if(obstacles.length!==1)throw Error('obstacles '+obstacles.length);
if(!vm.runInContext('wm51HitObstacle(300,250,6,wm51Obstacles()[0])',ctx))throw Error('inside not blocked');
if(vm.runInContext('wm51HitObstacle(450,250,6,wm51Obstacles()[0])',ctx))throw Error('outside blocked');
const route=vm.runInContext('wm51FindRoute({x:60,y:250},{x:540,y:250})',ctx);
if(!route||!route.length)throw Error('no route');
const all=vm.runInContext('wm51Obstacles()',ctx);
let prev={x:60,y:250};for(const p of route){
 if(!vm.runInContext('wm51LineFree',ctx)(prev,p,all,6,6))throw Error('route cuts obstacle '+JSON.stringify({prev,p}));
 prev=p;
}
console.log('SUCCESS route points',route.length,JSON.stringify(route));
