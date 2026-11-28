'use strict';

const DECO_SCATTER_DIRECTIONS=[[0,-1],[1,0],[0,1],[-1,0]];
const DECO_SCATTER_DENSITY={courtyard:.20,street:.31,shore:.38,front:.25,roadBank:.29};

function decoScatterContext(id,tile){
 const [x,y]=id.split(',').map(Number);
 const neighbors=DECO_SCATTER_DIRECTIONS.map(([dx,dy])=>map.get(key(x+dx,y+dy)));
 if(tileGroup(tile)==='road'&&Number(tile.code)%100===0){
  const ports=baseDirs(tile);
  if(ports.includes(1)&&ports.includes(3)){
   if(isRiver(neighbors[0]))return {x,y,kind:'roadBank',side:-1};
   if(isRiver(neighbors[2]))return {x,y,kind:'roadBank',side:1};
  }
 }
 if(tile.code!=='305'||Number(tile.landType||0)!==0)return null;
 if(constructionObjects.has(id)||tile.builtLot)return {x,y,kind:'front'};
 const open=neighbors.filter(t=>t?.code==='305'&&!t.landType&&!t.builtLot).length;
 if(neighbors.some(isRiver))return {x,y,open,kind:'shore'};
 if(neighbors.some(isRoad))return {x,y,open,kind:'street'};
 return {x,y,open,kind:'courtyard'};
}

function decoScatterRandom(x,y,seed){
 let n=Math.imul(x,0x9e3779b1)^Math.imul(y,0x85ebca6b)^seed;
 n=Math.imul(n^(n>>>16),0x7feb352d);
 n=Math.imul(n^(n>>>15),0x846ca68b);
 return ((n^(n>>>16))>>>0)/4294967296;
}

function decoScatterFootprint(item,level){
 const zone=wm51GetZone(wm51DecoKey(item.group,item.assetId,level));
 return wm51Prepared({wx:(item.tileX+.5)*TS+item.x,wy:(item.tileY+.5)*TS+item.y,
  w:item.width,h:item.height,angle:(Number(item.rotation)||0)*Math.PI/180,
  zone:zone?.enabled?zone:{x:.16,y:.82,w:.68,h:.18}});
}

function decoScatterTemplates(level){
 const banks=new Map(),ground=new Map();
 for(const [id,list] of decoObjects){
  const ctx=decoScatterContext(id,map.get(id)||{});
  const bankRow=new Map();
  // Hand-placed junction decorations can teach the coastal motif as well.
  const [x,y]=id.split(',').map(Number),tile=map.get(id);
  const north=tileGroup(tile)==='road'&&isRiver(map.get(key(x,y-1)));
  const south=tileGroup(tile)==='road'&&isRiver(map.get(key(x,y+1)));
  for(const item of list){
   if(item.id.startsWith('auto-deco-'))continue;
   const asset=decoAsset(item.group,item.assetId),frames=asset?.frames||[];
   const frame=item.variantPath?frames.find(f=>f.path===item.variantPath||f.sourcePath===item.variantPath):frames[0];
   if(!frame||Number(frame.level)!==level)continue;
   const template={...item,variantPath:frame.sourcePath||frame.path},assetKey=frame.path;
   if(((north&&item.y<=-48)||(south&&item.y>=48))&&item.width<=50&&item.height<=30){
    if(!bankRow.has(assetKey))bankRow.set(assetKey,[]);
    bankRow.get(assetKey).push(template);
   }else if(ctx&&ctx.kind!=='roadBank'&&item.width<=125&&item.height<=150){
    if(!ground.has(assetKey))ground.set(assetKey,template);
   }
  }
  for(const [assetKey,row] of bankRow){
   if(row.length>(banks.get(assetKey)?.length||0))banks.set(assetKey,row.slice(0,3));
  }
 }
 const groundMotifs=[...ground.values()].map(item=>[item]);
 return {banks:[...banks.values()],ground:groundMotifs,fronts:groundMotifs.filter(([item])=>item.width<=54&&item.height<=65)};
}

function decoScatterSlots(ctx,seed){
 const {x,y,kind,side,open}=ctx;
 const flip=decoScatterRandom(x,y,seed^13579)<.5?-1:1;
 const vertical=decoScatterRandom(x,y,seed^24680)<.5?-1:1;
 const jitter=(decoScatterRandom(x,y,seed^8888)-.5)*8;
 if(kind==='roadBank')return [{x:jitter,y:side*55}];
 if(kind==='front')return [{x:flip*44,y:50},{x:-flip*44,y:50}];
 const corners=[{x:flip*(34+jitter),y:vertical*39},{x:-flip*34,y:vertical*39},
  {x:flip*34,y:-vertical*39},{x:-flip*34,y:-vertical*39}];
 if(open>=2&&decoScatterRandom(x,y,seed^741)<.28)corners.unshift({x:0,y:vertical*40,wide:true});
 return corners;
}

function decoScatterFits(box,ctx,slot){
 const {x,y,kind,side}=ctx,cx=(x+.5)*TS,cy=(y+.5)*TS;
 const l=box.minX-cx,r=box.maxX-cx,t=box.minY-cy,b=box.maxY-cy;
 if(kind==='roadBank')return l>=-59&&r<=59&&(side<0?t>=-64&&b<=-39:t>=39&&b<=64);
 if(l<-56||r>56||t<-55||b>56)return false;
 if(kind==='front')return t>=24&&(r<=-20||l>=20);
 if(t<18&&b>-18)return false;
 return slot.wide?l>=-48&&r<=48:r<=-15||l>=15;
}

function decoScatterOverlap(box,occupied){
 return occupied.some(other=>box.minX<other.maxX+3&&box.maxX>other.minX-3&&box.minY<other.maxY+3&&box.maxY>other.minY-3);
}

function makeDecoScatterLayout(seed,level){
 const layout=new Map(),templates=decoScatterTemplates(level);
 if(!templates.ground.length&&!templates.banks.length)return layout;
 const existing=wm51StaticObstacles();
 for(const list of decoObjects.values())for(const item of list)existing.push(decoScatterFootprint(item,level));
 for(const [id,tile] of map){
  if(decoObjects.has(id))continue;
  const ctx=decoScatterContext(id,tile);
  if(!ctx||decoScatterRandom(ctx.x,ctx.y,seed)>=DECO_SCATTER_DENSITY[ctx.kind])continue;
  const pool=ctx.kind==='roadBank'?templates.banks:ctx.kind==='front'?templates.fronts:templates.ground;
  if(!pool.length)continue;
  const start=Math.floor(decoScatterRandom(ctx.x,ctx.y,seed^1234)*pool.length);
  const slots=decoScatterSlots(ctx,seed);
  for(let i=0;i<pool.length;i++){
   const motif=pool[(start+i)%pool.length];
   for(const slot of slots){
    const items=[],boxes=[];
    for(const template of motif){
     const item={...template,id:`auto-deco-${seed}-${ctx.x}-${ctx.y}-${items.length}`,tileX:ctx.x,tileY:ctx.y,
      x:motif.length>1?template.x:slot.x,y:slot.y};
     const box=decoScatterFootprint(item,level);
     if(!decoScatterFits(box,ctx,slot)||decoScatterOverlap(box,existing)||decoScatterOverlap(box,boxes))continue;
     boxes.push(box);items.push(item);
    }
    if(!items.length)continue;
    existing.push(...boxes);layout.set(id,items);break;
   }
   if(layout.has(id))break;
  }
 }
 return layout;
}

function previewDecoScatter(seed=Math.floor(Math.random()*0x7fffffff)){
 const level=activeMapLevel(),layout=makeDecoScatterLayout(seed,level);
 if(!layout.size){clearDecoScatterPreview();notify(`Level ${level} chưa có ô trống phù hợp với Deco mẫu`);return;}
 decoScatterPreview={level,seed,layout};
 $('decoScatterSummary').textContent=`Rải thử ${layout.size} ô · Level ${level}`;
 $('decoScatterControls').hidden=false;requestDraw();
}

function applyDecoScatter(){
 const preview=decoScatterPreview;
 if(!preview)return;
 const current=makeDecoScatterLayout(preview.seed,activeMapLevel());
 if(activeMapLevel()!==preview.level||JSON.stringify([...current])!==JSON.stringify([...preview.layout])){
  previewDecoScatter(preview.seed);notify('Bố trí đã đổi theo map hiện tại. Xem lại trước khi áp dụng.');return;
 }
 const changes=[...current].map(([key,after])=>({key,before:[],after}));
 clearDecoScatterPreview();
 restoreDecoScatterBatch(changes,false);
 history.push({type:'decoBatch',changes});if(history.length>80)history.shift();future=[];
 updateStats();saveSoon();notify(`Đã rải Deco cho ${changes.length} ô · Level ${preview.level}`);
}

function restoreDecoScatterBatch(changes,reverse){
 for(const change of changes)restoreDecorationsAt(change.key,reverse?change.before:change.after);
 wm51ResetCache();
}

$('editorScatterDeco').onclick=()=>previewDecoScatter();
$('applyDecoScatter').onclick=applyDecoScatter;
$('cancelDecoScatter').onclick=clearDecoScatterPreview;
