'use strict';

const DECO_SCATTER_DIRECTIONS=[[0,-1],[1,0],[0,1],[-1,0]];
// Each entry names an asset in the existing rural art set and its height/width ratio.
const DECO_SCATTER_RURAL={
 tree:[['1_001',.916],['1_002',1.142],['1_003',1.522],['1_005',1.065]],
 landmark:[['1_004',1.310],['1_006',.927]],
 flowers:[['2_055',.499],['4_040',.573]],
 lamp:[['2_026',1.395]],
 stall:[['2_001',.727]],
 notice:[['2_013',.725]],
 bike:[['2_040',.570]],
 pump:[['2_043',.843]],
 hay:[['2_046',.773]],
 supplies:[['2_066',.516],['4_072',.627]],
 log:[['4_064',.386]],
 leaves:[['4_025',.460]]
};
// A composition places the primary prop first. T is along the edge, D is toward it.
const DECO_SCATTER_COMPOSITIONS={
 shore:[
  [['landmark',62,-18,34],['flowers',34,29,41]],
  [['tree',50,20,36],['lamp',21,-22,43]],
  [['flowers',40,-19,41],['flowers',30,26,45]]
 ],
 street:[
  [['stall',55,-14,34],['bike',29,33,41]],
  [['notice',36,21,36],['flowers',31,-23,42]],
  [['lamp',23,-24,43],['flowers',34,20,41]]
 ],
 field:[
  [['hay',51,-17,34],['supplies',28,27,42]],
  [['pump',34,17,35],['supplies',27,-30,39]],
  [['tree',48,-20,36],['log',33,27,44]]
 ],
 courtyard:[
  [['landmark',65,-12,33],['leaves',26,30,38]],
  [['pump',36,19,34],['flowers',33,-24,41]],
  [['tree',55,16,35],['flowers',29,-30,42]]
 ]
};
const DECO_SCATTER_LABELS={shore:'Ven sông',street:'Mặt phố',field:'Ven ruộng',courtyard:'Sân trong'};
const DECO_SCATTER_PRIORITY={shore:3,field:2,street:1,courtyard:0};

function decoScatterRandom(x,y,seed){
 let n=Math.imul(x,0x9e3779b1)^Math.imul(y,0x85ebca6b)^seed;
 n=Math.imul(n^(n>>>16),0x7feb352d);
 n=Math.imul(n^(n>>>15),0x846ca68b);
 return ((n^(n>>>16))>>>0)/4294967296;
}

function decoScatterPalette(level){
 const palette=new Map(),byId=new Map();
 for(const list of Object.values(ASSET_MANIFEST.decoGroups||{}))for(const asset of list){
  const frame=asset.frames?.find(row=>Number(row.level)===level);
  if(frame?.path)byId.set(asset.id,{asset,frame});
 }
 if(level===1)for(const [role,entries] of Object.entries(DECO_SCATTER_RURAL)){
  const available=entries.flatMap(([suffix,aspect])=>{
   const row=byId.get('asset_level_1_'+suffix);
   return row?[{...row,aspect}]:[];
  });
  if(available.length)palette.set(role,available);
 }
 return palette;
}

function decoScatterIsFree(tile,id){
 return tile?.code==='305'&&!Number(tile.landType)&&!tile.builtLot&&!constructionObjects.has(id);
}
function decoScatterBlocks(){
 const free=new Map();
 for(const [id,tile] of map){
  if(!decoScatterIsFree(tile,id))continue;
  const [x,y]=id.split(',').map(Number);
  free.set(id,{id,x,y});
 }
 const blocks=[];
 for(const [id,cell] of free){
  const block=[cell];free.delete(id);
  for(const {x,y} of block)for(const [dx,dy] of DECO_SCATTER_DIRECTIONS){
   const neighbor=key(x+dx,y+dy);
   if(free.has(neighbor)){block.push(free.get(neighbor));free.delete(neighbor);}
  }
  blocks.push(block);
 }
 return blocks;
}

function decoScatterContext(cell,seed){
 const {x,y}=cell;
 const isFarm=tile=>tileGroup(tile)==='farm';
 const edges=DECO_SCATTER_DIRECTIONS.map(([dx,dy])=>{
  const near=map.get(key(x+dx,y+dy)),far=map.get(key(x+2*dx,y+2*dy));
  const road=isRoad(near);
  const bank=isRiver(near)||(road&&isRiver(far));
  return {dx,dy,near,road,bank,farm:isFarm(near)||(road&&isFarm(far))};
 });
 // Leave both the junction and the sidewalk at its approach open.
 if(edges.some(({near,road})=>road&&(isBridge(near)||baseDirs(near).length>=3)))return null;
 const start=Math.floor(decoScatterRandom(x,y,seed^361)*edges.length);
 const faces=edges.slice(start).concat(edges.slice(0,start));
 for(const [kind,flag] of [['shore','bank'],['field','farm'],['street','road']]){
  const face=faces.find(edge=>edge[flag]);
  if(face)return {...cell,kind,dx:face.dx,dy:face.dy};
 }
 const face=faces.find(edge=>!edge.near||edge.near.code!=='305'||edge.near.landType)||faces[0];
 return {...cell,kind:'courtyard',dx:face.dx,dy:face.dy};
}

function decoScatterFootprint(item,level){
 const zone=wm51GetZone(wm51DecoKey(item.group,item.assetId,level));
 return wm51Prepared({wx:(item.tileX+.5)*TS+item.x,wy:(item.tileY+.5)*TS+item.y,
  w:item.width,h:item.height,angle:(Number(item.rotation)||0)*Math.PI/180,
  zone:zone?.enabled?zone:{x:.16,y:.82,w:.68,h:.18}});
}
function decoScatterFits(box,cell,occupied){
 const {x,y,dx,dy}=cell,cx=(x+.5)*TS,cy=(y+.5)*TS;
 if(box.minX<cx-58||box.maxX>cx+58||box.minY<cy-58||box.maxY>cy+58)return false;
 const nearEdge=dx===1?box.minX-cx:dx===-1?cx-box.maxX:dy===1?box.minY-cy:cy-box.maxY;
 if(nearEdge<10)return false;
 return !occupied.some(other=>box.minX<other.maxX+5&&box.maxX>other.minX-5&&box.minY<other.maxY+5&&box.maxY>other.minY-5);
}

function decoScatterSprite(entry,cell,spec,seed,index){
 const [,baseWidth,tangent,depth]=spec;
 const {x,y,dx,dy}=cell,{asset,frame,aspect}=entry;
 const flip=decoScatterRandom(x,y,seed^8401)<.5?-1:1;
 const t=flip*tangent;
 const width=Math.round(baseWidth*(.91+.18*decoScatterRandom(x,y,seed^622^(index*673))));
 // Offset the base forward a little on south-facing edges to fit elongated props.
 const d=dy===1?depth+4:dx!==0?Math.min(depth,34):depth;
 return {id:`auto-deco-${seed}-${x}-${y}-${index}`,tileX:x,tileY:y,
  x:dx*d-dy*t,y:dy*d+dx*t,
  width,height:Math.round(width*aspect*10)/10,rotation:0,
  group:asset.group,assetId:asset.id,variantPath:frame.sourcePath||frame.path};
}

function decoScatterCompose(cell,palette,occupied,level,seed,primary){
 const {x,y,kind}=cell,recipes=DECO_SCATTER_COMPOSITIONS[kind];
 const start=primary?Math.floor(decoScatterRandom(x,y,seed^994)*2):recipes.length-1;
 for(let n=0;n<recipes.length;n++){
  const recipe=recipes[(start+n)%recipes.length],items=[],boxes=[];
  const count=primary?recipe.length:1;
  for(let i=0;i<count;i++){
   const options=palette.get(recipe[i][0]);
   if(!options?.length)break;
   const choice=Math.floor(decoScatterRandom(x,y,seed^273^(i*81))*options.length);
   const item=decoScatterSprite(options[choice],cell,recipe[i],seed,i);
   const box=decoScatterFootprint(item,level);
   if(!decoScatterFits(box,cell,occupied)||!decoScatterFits(box,cell,boxes))break;
   boxes.push(box);items.push(item);
  }
  if(!items.length)continue;
  occupied.push(...boxes);
  return items;
 }
 return [];
}

function makeDecoScatterLayout(seed,level){
 const layout=new Map(),contexts=new Map(),palette=decoScatterPalette(level);
 if(!palette.size)return {layout,contexts};
 const occupied=wm51StaticObstacles().filter(box=>box.kind==='house');
 const anchors=[];
 for(const list of decoObjects.values()){
  if(list.length)anchors.push(list[0]);
  for(const item of list)if(decoFrameForItem(item)?.path)occupied.push(decoScatterFootprint(item,level));
 }
 for(const block of decoScatterBlocks()){
  const candidates=block.filter(({id})=>!decoObjects.has(id)).map(cell=>decoScatterContext(cell,seed)).filter(Boolean);
  const score=cell=>DECO_SCATTER_PRIORITY[cell.kind]*.24+decoScatterRandom(cell.x,cell.y,seed);
  candidates.sort((a,b)=>score(b)-score(a));
  const budget=Math.min(3,Math.ceil(block.length/9));
  let placed=0;
  for(const cell of candidates){
   const {x,y,id,kind}=cell;
   if(anchors.some(other=>(x-other.tileX)**2+(y-other.tileY)**2<5))continue;
   if(block.length<=3&&decoScatterRandom(x,y,seed^27391)<(4-block.length)*.19)continue;
   const items=decoScatterCompose(cell,palette,occupied,level,seed,placed===0);
   if(!items.length)continue;
   layout.set(id,items);contexts.set(id,kind);anchors.push(items[0]);
   if(++placed>=budget)break;
  }
 }
 return {layout,contexts};
}

function previewDecoScatter(seed=Math.floor(Math.random()*0x7fffffff)){
 if(window.WM45_VIEW||simMode||!WM29.ready||window.wm46Game?.active)return;
 const level=activeMapLevel();
 if(!decoScatterPalette(level).size){
  clearDecoScatterPreview();notify(`Level ${level} chưa có bộ Deco đã chọn cho cảnh quan.`);return;
 }
 const {layout,contexts}=makeDecoScatterLayout(seed,level);
 if(!layout.size){clearDecoScatterPreview();notify(`Level ${level} chưa có vị trí phù hợp để bố trí thêm Deco.`);return;}
 const count=[...layout.values()].reduce((total,items)=>total+items.length,0);
 decoScatterPreview={mapId:WM29.activeId,level,seed,layout,contexts,focusIndex:-1};
 $('decoScatterSummary').textContent=`L${level} · ${layout.size} cụm · ${count} Deco`;
 $('decoScatterControls').hidden=false;requestDraw();
}

function focusDecoScatter(){
 const preview=decoScatterPreview;
 if(!preview)return;
 const entries=[...preview.layout].sort((a,b)=>b[1].length-a[1].length||b[1][0].height-a[1][0].height);
 const representative=new Map();
 for(const entry of entries){
  const kind=preview.contexts.get(entry[0]);
  if(!representative.has(kind))representative.set(kind,entry);
 }
 const samples=new Set(representative.values());
 const tour=[...samples,...entries.filter(entry=>!samples.has(entry))];
 const [id,[item]]=tour[++preview.focusIndex%tour.length];
 cam.x=(item.tileX+.5)*TS;cam.y=(item.tileY+.5)*TS-15;
 zoomTo(2.4);
 notify(`${DECO_SCATTER_LABELS[preview.contexts.get(id)]} · Ô (${item.tileX}, ${item.tileY})`);
}

function applyDecoScatter(){
 const preview=decoScatterPreview;
 if(!preview||simMode||window.wm46Game?.active)return;
 if(WM29.activeId!==preview.mapId||activeMapLevel()!==preview.level){clearDecoScatterPreview();return;}
 const {layout}=makeDecoScatterLayout(preview.seed,preview.level);
 if(JSON.stringify([...layout])!==JSON.stringify([...preview.layout])){
  previewDecoScatter(preview.seed);notify('Bố trí đã đổi theo map hiện tại. Xem lại trước khi áp dụng.');return;
 }
 const changes=[...layout].map(([key,after])=>({key,before:[],after}));
 clearDecoScatterPreview();
 restoreDecoScatterBatch(changes,false);
 history.push({type:'decoBatch',changes});if(history.length>80)history.shift();future=[];
 updateStats();saveSoon();notify(`Đã lưu cảnh quan cho ${changes.length} cụm · Level ${preview.level}`);
}

function restoreDecoScatterBatch(changes,reverse){
 for(const change of changes)restoreDecorationsAt(change.key,reverse?change.before:change.after);
 wm51ResetCache();
}

$('editorScatterDeco').onclick=()=>previewDecoScatter();
$('focusDecoScatter').onclick=focusDecoScatter;
$('applyDecoScatter').onclick=applyDecoScatter;
$('cancelDecoScatter').onclick=clearDecoScatterPreview;
