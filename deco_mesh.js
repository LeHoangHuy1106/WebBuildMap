'use strict';
/* v28: Shared, manually-authored Deco mesh control points.
 * Mesh deformation is a Canvas2D triangle rasterizer with a 24fps offscreen cache.
 * Animates ONLY within a 3x3 world-tile neighborhood of player/camera center.
 * The Deco position, Y-sort, collision footprint, and existing shadows stay unchanged.
 */
const DECO_MESH_STORAGE='tnvq_deco_mesh_v28';
const DECO_MESH_FPS=24,DECO_MESH_BUDGET=20,DECO_MESH_CACHE_MAX=32;
let decoMeshConfigs=structuredClone(ASSET_MANIFEST.decoMesh||{});
let decoMeshEditor=null;
const decoMeshFrames=new Map();
const meshCanvas=()=>document.getElementById('decoMeshCanvas');
const meshClamp=(n,a,b)=>Math.max(a,Math.min(b,n));
function meshKey(group,id){return 'Deco/'+group+'/'+id}
function meshValidate(raw){
 const c=(raw&&typeof raw==='object')?raw:{};
 const num=(v,d,min,max)=>Number.isFinite(+v)?meshClamp(+v,min,max):d;
 const points=Array.isArray(c.points)?c.points.slice(0,10):[];
 return {enabled:!!c.enabled,grid:Math.round(num(c.grid,5,3,7)),points:points.map((p,i)=>({
  id:String(p?.id||'p'+i).replace(/[^a-zA-Z0-9_-]/g,'').slice(0,50)||'p'+i,
  x:num(p?.x,.5,0,1),y:num(p?.y,.35,0,1),
  radius:num(p?.radius,9,0,100),influence:num(p?.influence,36,2,250),
  speed:num(p?.speed,1.2,.1,4),randomness:num(p?.randomness,.8,0,1)
 }))};
}
function meshLoadSaved(){
 try{const d=JSON.parse(localStorage.getItem(DECO_MESH_STORAGE)||'null');if(!d||typeof d.assets!=='object'||!d.assets)return;
  for(const [key,c] of Object.entries(d.assets))if(/^Deco\/[A-Za-z][A-Za-z0-9_-]*\/[^/]+$/.test(key))decoMeshConfigs[key]=meshValidate(c);
 }catch(err){console.warn('Mesh config load',err)}
}
meshLoadSaved();
function meshMergeManifest(){for(const [key,c] of Object.entries(ASSET_MANIFEST.decoMesh||{}))if(!(key in decoMeshConfigs))decoMeshConfigs[key]=meshValidate(c)}
function meshForDeco(item){return decoMeshConfigs[meshKey(item.group,item.assetId)]}
function meshEnabled(c){return !!(c&&c.enabled&&c.points?.length)}
// The real game can supply window.tnvqPlayerWorldPosition={x,y}. The editor uses camera center.
function meshActiveCenter(){const p=window.tnvqPlayerWorldPosition;return Number.isFinite(p?.x)&&Number.isFinite(p?.y)?p:cam}
function meshNearPlayer3x3(item){const p=meshActiveCenter(),x=Math.floor(p.x/TS),y=Math.floor(p.y/TS);
 return Math.abs(item.tileX-x)<=1&&Math.abs(item.tileY-y)<=1;
}
function meshHash(n){let a=(n|0)^0x9e3779b9;a=Math.imul(a^(a>>>16),0x21f0aaad);a=Math.imul(a^(a>>>15),0x735a2d97);return ((a^(a>>>15))>>>0)/4294967296}
function meshStringSeed(s){let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return h|0}
function meshRandomTarget(seed,k){const u=meshHash(seed+Math.imul(k,191)),v=meshHash(seed+Math.imul(k,307)+1031),r=Math.sqrt(u);
 return{x:Math.cos(v*Math.PI*2)*r,y:Math.sin(v*Math.PI*2)*r};}
function meshPointDisplacement(pt,seconds,instanceSeed,i){
 const seed=meshStringSeed(pt.id)+instanceSeed+Math.imul(i+1,1597);
 const duration=(1.6+.8*meshHash(seed+7))/pt.speed;
 const t=seconds/duration + meshHash(seed+31)*4;
 const k=Math.floor(t),u=t-k,e=u*u*(3-2*u);
 const a=meshRandomTarget(seed,k),b=meshRandomTarget(seed,k+1);
 const regular={x:Math.sin(seconds*pt.speed*1.9+i*2.2+seed*.00001),y:Math.sin(seconds*pt.speed*1.33+i*1.8+1.9)};
 const random=pt.randomness;
 const x=(a.x+(b.x-a.x)*e)*random+regular.x*(1-random);
 const y=(a.y+(b.y-a.y)*e)*random+regular.y*(1-random);
 const len=Math.hypot(x,y),bound=len>1?1/len:1;
 return {x:pt.radius*x*bound,y:pt.radius*y*bound};
}
function meshVertices(c,imgW,imgH,seconds,instanceId){
 const grid=c.grid,seed=meshStringSeed(String(instanceId)),motions=c.points.map((p,i)=>meshPointDisplacement(p,seconds,seed,i));
 const verts=[];
 const cell=Math.min(imgW,imgH)/grid;
 for(let iy=0;iy<=grid;iy++)for(let ix=0;ix<=grid;ix++){
  const x=ix/grid*imgW,y=iy/grid*imgH;let dx=0,dy=0;
  for(let j=0;j<c.points.length;j++){
   const pt=c.points[j],r=pt.influence,dist=Math.hypot(x-pt.x*imgW,y-pt.y*imgH);
   if(dist>=r)continue;
   const q=1-dist/r,falloff=q*q*(3-2*q);
   dx+=motions[j].x*falloff;dy+=motions[j].y*falloff;
  }
  // Lock the last ~20% of the sprite to protect the grounded trunk/roots.
  const anchor=meshClamp((1-y/imgH)/.22,0,1);const cap=cell*.42;
  dx=meshClamp(dx,-cap,cap)*anchor;dy=meshClamp(dy,-cap,cap)*anchor;
  verts.push({sx:x,sy:y,x:x+dx,y:y+dy});
 }
 return verts;
}
function meshPaintTriangle(g,img,a,b,c,scale){
 const x0=a.x*scale,y0=a.y*scale,x1=b.x*scale,y1=b.y*scale,x2=c.x*scale,y2=c.y*scale;
 const u0=a.sx,v0=a.sy,u1=b.sx,v1=b.sy,u2=c.sx,v2=c.sy;
 const det=(u1-u0)*(v2-v0)-(u2-u0)*(v1-v0);if(Math.abs(det)<.00001)return;
 const A=((x1-x0)*(v2-v0)-(x2-x0)*(v1-v0))/det;
 const B=((y1-y0)*(v2-v0)-(y2-y0)*(v1-v0))/det;
 const C=((x2-x0)*(u1-u0)-(x1-x0)*(u2-u0))/det;
 const D=((y2-y0)*(u1-u0)-(y1-y0)*(u2-u0))/det;
 const E=x0-A*u0-C*v0,F=y0-B*u0-D*v0;
 // 0.65px triangle overlap hides subpixel seams caused by independent rasterization.
 const cx=(x0+x1+x2)/3,cy=(y0+y1+y2)/3;
 const expand=(x,y)=>{const d=Math.hypot(x-cx,y-cy)||1;return [x+(x-cx)/d*.7,y+(y-cy)/d*.7]};
 const q0=expand(x0,y0),q1=expand(x1,y1),q2=expand(x2,y2);
 g.save();g.beginPath();g.moveTo(...q0);g.lineTo(...q1);g.lineTo(...q2);g.closePath();g.clip();
 g.transform(A,B,C,D,E,F);g.drawImage(img,0,0);g.restore();
}
function meshRasterize(g,img,c,seconds,seed,scale=1){
 const w=img.naturalWidth,h=img.naturalHeight,verts=meshVertices(c,w,h,seconds,seed),cols=c.grid+1;
 g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';
 for(let y=0;y<c.grid;y++)for(let x=0;x<c.grid;x++){
  const n=y*cols+x,a=verts[n],b=verts[n+1],d=verts[n+cols],e=verts[n+cols+1];
  meshPaintTriangle(g,img,a,b,e,scale);meshPaintTriangle(g,img,a,e,d,scale);
 }
}
function meshCachedSprite(img,item,c){
 const now=performance.now(),frame=Math.floor(now/(1000/DECO_MESH_FPS));
 const w=img.naturalWidth,h=img.naturalHeight;
 const factor=Math.min(2.5,Math.max(1,(item.width/w)*zoom*dpr),900/Math.max(w,h));
 const pw=Math.max(2,Math.ceil(w*factor)),ph=Math.max(2,Math.ceil(h*factor));
 let cache=decoMeshFrames.get(item.id);
 if(cache&&cache.img===img&&cache.frame===frame&&cache.pw===pw&&cache.ph===ph&&cache.config===c)return cache.canvas;
 // Reuse offscreen for each instance; don't allocate a new canvas every frame.
 const cv=cache?.canvas||document.createElement('canvas');if(cv.width!==pw)cv.width=pw;if(cv.height!==ph)cv.height=ph;
 const g=cv.getContext('2d',{alpha:true});g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,pw,ph);
 meshRasterize(g,img,c,frame/DECO_MESH_FPS,item.id,factor);
 if(decoMeshFrames.has(item.id))decoMeshFrames.delete(item.id);
 decoMeshFrames.set(item.id,{canvas:cv,img,frame,pw,ph,config:c});
 while(decoMeshFrames.size>DECO_MESH_CACHE_MAX)decoMeshFrames.delete(decoMeshFrames.keys().next().value);
 return cv;
}
let meshDrawBudget=0;
function meshBeginWorldFrame(){meshDrawBudget=0}
function meshDrawDeco(g,img,item,width,height){
 const c=meshForDeco(item);
 if(meshEnabled(c)&&meshNearPlayer3x3(item)&&meshDrawBudget<DECO_MESH_BUDGET){
  meshDrawBudget++;const src=meshCachedSprite(img,item,c);
  g.drawImage(src,-width/2,-height,width,height);
 }else g.drawImage(img,-width/2,-height,width,height);
}
let meshEditorTimer=0;
function meshAnimationTick(){
 if(document.hidden)return;
 if(decoMeshEditor&&!$('decoMeshModal').hidden&&$('decoMeshPreviewPlay').checked){meshRenderEditor()}
 // In simulation, the existing sim loop already redraws. Outside sim, refresh only when active Deco exists.
 if(simMode)return;
 const center=meshActiveCenter(),cx=Math.floor(center.x/TS),cy=Math.floor(center.y/TS);
 for(let y=cy-1;y<=cy+1;y++)for(let x=cx-1;x<=cx+1;x++)for(const obj of decoObjects.get(key(x,y))||[]){
  if(meshEnabled(meshForDeco(obj))){requestDraw();return}
 }
}
function meshStartTick(){if(!meshEditorTimer)meshEditorTimer=setInterval(meshAnimationTick,1000/DECO_MESH_FPS)}
meshStartTick();

// -------- Per-asset point editor --------
function meshLayout(){const e=decoMeshEditor,im=e?.image,cv=meshCanvas();if(!im?.naturalWidth)return null;
 const sc=Math.min((cv.width-72)/im.naturalWidth,(cv.height-86)/im.naturalHeight),w=im.naturalWidth*sc,h=im.naturalHeight*sc;
 return{x:(cv.width-w)/2,y:(cv.height-h)/2+10,w,h,scale:sc};
}
function meshCanvasPos(ev){const cv=meshCanvas(),r=cv.getBoundingClientRect();return{x:(ev.clientX-r.left)*cv.width/r.width,y:(ev.clientY-r.top)*cv.height/r.height}}
function meshSelectedPoint(){return decoMeshEditor?.config.points.find(p=>p.id===decoMeshEditor?.selected)}
function meshRenderEditor(){
 const edit=decoMeshEditor;if(!edit)return;
 const cv=meshCanvas(),g=cv.getContext('2d'),W=cv.width,H=cv.height;
 g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,W,H);g.fillStyle='#17273e';g.fillRect(0,0,W,H);
 for(let y=0;y<H;y+=20)for(let x=0;x<W;x+=20)if(((x+y)/20)%2===0){g.fillStyle='#233b55';g.fillRect(x,y,20,20)}
 const lay=meshLayout();edit.layout=lay;
 if(!lay){g.fillStyle='#b6cbe6';g.font='14px system-ui';g.fillText('Đang tải sprite...',20,35);return}
 const c=edit.config,playing=$('decoMeshPreviewPlay').checked&&c.enabled&&c.points.length;
 const sec=playing?performance.now()/1000:0;
 g.save();g.translate(lay.x,lay.y);
 if(playing){g.save();g.beginPath();g.rect(0,0,lay.w,lay.h);g.clip();meshRasterize(g,edit.image,c,sec,'mesh-editor-preview',lay.scale);g.restore()}
 else{g.imageSmoothingEnabled=true;g.drawImage(edit.image,0,0,lay.w,lay.h)}
 if($('decoMeshShowGrid').checked){
  const verts=playing?meshVertices(c,edit.image.naturalWidth,edit.image.naturalHeight,sec,'mesh-editor-preview'):null;
  g.strokeStyle='rgba(72,228,248,.55)';g.lineWidth=1;g.beginPath();
  const xy=(x,y)=>{const v=verts?.[y*(c.grid+1)+x];return v?{x:v.x*lay.scale,y:v.y*lay.scale}:{x:x/c.grid*lay.w,y:y/c.grid*lay.h}};
  for(let y=0;y<=c.grid;y++)for(let x=0;x<c.grid;x++){const a=xy(x,y),b=xy(x+1,y);g.moveTo(a.x,a.y);g.lineTo(b.x,b.y)}
  for(let x=0;x<=c.grid;x++)for(let y=0;y<c.grid;y++){const a=xy(x,y),b=xy(x,y+1);g.moveTo(a.x,a.y);g.lineTo(b.x,b.y)}g.stroke();
 }
 for(const p of c.points){const x=p.x*lay.w,y=p.y*lay.h,selected=p.id===edit.selected;
  g.strokeStyle=selected?'#ffe48c':'rgba(253,194,84,.6)';g.lineWidth=selected?2:1;
  g.setLineDash([5,4]);g.beginPath();g.arc(x,y,p.influence*lay.scale,0,Math.PI*2);g.stroke();
  g.setLineDash([2,3]);g.beginPath();g.arc(x,y,p.radius*lay.scale,0,Math.PI*2);g.stroke();g.setLineDash([]);
  if(playing){const m=meshPointDisplacement(p,sec,meshStringSeed('mesh-editor-preview'),c.points.indexOf(p));g.beginPath();g.moveTo(x,y);g.lineTo(x+m.x*lay.scale,y+m.y*lay.scale);g.strokeStyle='#f8e2a3';g.stroke()}
  g.beginPath();g.arc(x,y,selected?8:6,0,Math.PI*2);g.fillStyle=selected?'#6bfbfa':'#ffd070';g.fill();g.lineWidth=2;g.strokeStyle='#08263b';g.stroke();
 }
 g.restore();g.strokeStyle='#90aec6';g.strokeRect(lay.x,lay.y,lay.w,lay.h);
 g.fillStyle='#f1cb85';g.font='bold 13px system-ui';g.fillText('DECO MESH · Chọn / kéo điểm trên ảnh',15,24);
 g.font='12px system-ui';g.fillStyle='#c4d3e9';g.fillText('Bán kính dao động (nét ngắn) · Ảnh hưởng (nét dài)',15,H-12);
}
function meshRefreshEditor(){const edit=decoMeshEditor;if(!edit)return;
 const {config:c}=edit;
 $('decoMeshEnabled').checked=c.enabled;$('decoMeshGrid').value=c.grid;
 const list=$('decoMeshList');list.replaceChildren();c.points.forEach((p,i)=>list.add(new Option(`${i+1}. ● (${Math.round(p.x*100)}%, ${Math.round(p.y*100)}%)`,p.id)));
 const point=meshSelectedPoint();if(point)list.value=point.id;
 $('decoMeshFields').hidden=!point;
 if(point){$('decoMeshX').value=Math.round(point.x*100);$('decoMeshY').value=Math.round(point.y*100);
  $('decoMeshRadius').value=point.radius;$('decoMeshInfluence').value=point.influence;$('decoMeshSpeed').value=point.speed;
  $('decoMeshRandom').value=Math.round(point.randomness*100);}
 meshUpdateOutputs();meshRenderEditor();
}
function meshUpdateOutputs(){for(const [input,out,unit] of [['decoMeshRadius','decoMeshRadiusOut','px'],['decoMeshInfluence','decoMeshInfluenceOut','px'],['decoMeshSpeed','decoMeshSpeedOut','×'],['decoMeshRandom','decoMeshRandomOut','%']])$(out).textContent=$(input).value+unit}
function openDecoMeshEditor(row){
 const key=meshKey(row.group,row.id),img=decoImageCache.get(row.path)||new Image();
 const config=meshValidate(decoMeshConfigs[key]||{enabled:false,grid:5,points:[]});
 decoMeshEditor={key,record:row,image:img,config,selected:config.points[0]?.id||null,layout:null,dragging:null};
 $('decoMeshTitle').textContent=key+' · cấu hình dùng chung cho mọi bản sao';$('decoMeshModal').hidden=false;
 const current=decoMeshEditor;if(!img.naturalWidth){img.onload=()=>{if(decoMeshEditor===current)meshRenderEditor()};img.onerror=()=>notify('Không tải được ảnh mesh preview');img.src=row.path;}
 meshRefreshEditor();
}
function closeDecoMeshEditor(){$('decoMeshModal').hidden=true;decoMeshEditor=null}
function meshAddPoint(x=.5,y=.35){const edit=decoMeshEditor;if(!edit)return;
 if(edit.config.points.length>=10){notify('Tối đa 10 Control Points cho một Deco');return}
 const p={id:'p'+Date.now().toString(36)+Math.random().toString(36).slice(2,5),x,y,radius:9,influence:36,speed:1.2,randomness:.8};
 edit.config.points.push(p);edit.config.enabled=true;edit.selected=p.id;meshRefreshEditor();
}
function meshReadFields(){const point=meshSelectedPoint();if(!point)return;
 point.x=meshClamp(Number($('decoMeshX').value)/100,0,1);point.y=meshClamp(Number($('decoMeshY').value)/100,0,1);
 point.radius=meshClamp(Number($('decoMeshRadius').value),0,100);point.influence=meshClamp(Number($('decoMeshInfluence').value),2,250);
 point.speed=meshClamp(Number($('decoMeshSpeed').value),.1,4);point.randomness=meshClamp(Number($('decoMeshRandom').value)/100,0,1);
 meshUpdateOutputs();meshRenderEditor();
}
function meshPointPointerDown(ev){const edit=decoMeshEditor,lay=edit?.layout;if(!lay)return;
 const p=meshCanvasPos(ev);for(let i=edit.config.points.length-1;i>=0;i--){const cp=edit.config.points[i];
  if(Math.hypot(p.x-(lay.x+cp.x*lay.w),p.y-(lay.y+cp.y*lay.h))<=15){edit.selected=cp.id;edit.dragging=true;meshCanvas().setPointerCapture(ev.pointerId);meshRefreshEditor();ev.preventDefault();return}
 }
 // Click on image to add a point at the clicked position; outside the image does nothing.
 if(p.x>=lay.x&&p.x<=lay.x+lay.w&&p.y>=lay.y&&p.y<=lay.y+lay.h)meshAddPoint((p.x-lay.x)/lay.w,(p.y-lay.y)/lay.h);
}
function meshPointPointerMove(ev){const edit=decoMeshEditor,lay=edit?.layout,point=meshSelectedPoint();if(!edit?.dragging||!point||!lay)return;
 const p=meshCanvasPos(ev);point.x=meshClamp((p.x-lay.x)/lay.w,0,1);point.y=meshClamp((p.y-lay.y)/lay.h,0,1);
 $('decoMeshX').value=Math.round(point.x*100);$('decoMeshY').value=Math.round(point.y*100);meshRenderEditor();ev.preventDefault();
}
function meshExport(){const data=structuredClone(decoMeshConfigs);if(decoMeshEditor)data[decoMeshEditor.key]=meshValidate(decoMeshEditor.config);
 download('deco_mesh.json',JSON.stringify({format:'tnvq-deco-mesh',schemaVersion:1,coordinateSystem:'normalized-top-left',radiusUnits:'source-image-pixels',assets:data},null,2)+'\n');
 notify('Đã xuất deco_mesh.json · chép vào Asset/Sprites rồi build lại');
}
function meshSave(){const edit=decoMeshEditor;if(!edit)return;
 decoMeshConfigs[edit.key]=meshValidate(edit.config);decoMeshFrames.clear();
 try{localStorage.setItem(DECO_MESH_STORAGE,JSON.stringify({schemaVersion:1,assets:decoMeshConfigs}))}catch(e){console.warn('Mesh localStorage',e)}
 requestDraw();notify('Đã lưu Mesh Animation cho '+edit.key+' · mọi bản sao dùng chung');closeDecoMeshEditor();
}
async function meshImport(event){const file=event.target.files?.[0];if(!file)return;
 try{const data=JSON.parse(await file.text());if(!data||data.format!=='tnvq-deco-mesh'||!data.assets||typeof data.assets!=='object')throw Error('Không đúng định dạng deco_mesh.json');
  let count=0;for(const [name,c] of Object.entries(data.assets))if(/^Deco\/[A-Za-z][A-Za-z0-9_-]*\/[^/]+$/.test(name)){decoMeshConfigs[name]=meshValidate(c);count++}
  localStorage.setItem(DECO_MESH_STORAGE,JSON.stringify({schemaVersion:1,assets:decoMeshConfigs}));decoMeshFrames.clear();
  if(decoMeshEditor){decoMeshEditor.config=meshValidate(decoMeshConfigs[decoMeshEditor.key]);decoMeshEditor.selected=decoMeshEditor.config.points[0]?.id||null;meshRefreshEditor()}
  requestDraw();notify('Đã nhập cấu hình Mesh cho '+count+' asset');
 }catch(err){alert('Không nhập được Deco Mesh: '+err.message)}finally{event.target.value=''}
}
$('assetOpenDecoMesh').onclick=()=>{const row=assetSettingState.sourceRecord;if(assetSettingState.category==='Deco'&&row){closeAssetSettings();openDecoMeshEditor(row)}};
$('decoMeshClose').onclick=closeDecoMeshEditor;
$('decoMeshModal').addEventListener('pointerdown',e=>{if(e.target===$('decoMeshModal'))closeDecoMeshEditor()});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('decoMeshModal').hidden){closeDecoMeshEditor();e.stopPropagation()}});
$('decoMeshAdd').onclick=()=>meshAddPoint();
$('decoMeshRemove').onclick=()=>{const e=decoMeshEditor;if(!e)return;e.config.points=e.config.points.filter(p=>p.id!==e.selected);e.selected=e.config.points[0]?.id||null;meshRefreshEditor()};
$('decoMeshSave').onclick=meshSave;$('decoMeshExport').onclick=meshExport;$('decoMeshImport').onchange=meshImport;
$('decoMeshEnabled').onchange=e=>{if(!decoMeshEditor)return;decoMeshEditor.config.enabled=e.target.checked;meshRenderEditor()};
$('decoMeshGrid').onchange=e=>{if(!decoMeshEditor)return;decoMeshEditor.config.grid=meshClamp(Math.round(+e.target.value),3,7);meshRenderEditor()};
$('decoMeshPreviewPlay').onchange=meshRenderEditor;$('decoMeshShowGrid').onchange=meshRenderEditor;
$('decoMeshList').onchange=e=>{if(decoMeshEditor){decoMeshEditor.selected=e.target.value;meshRefreshEditor()}};
for(const id of ['decoMeshX','decoMeshY','decoMeshRadius','decoMeshInfluence','decoMeshSpeed','decoMeshRandom'])$(id).addEventListener('input',meshReadFields);
meshCanvas().addEventListener('pointerdown',meshPointPointerDown);meshCanvas().addEventListener('pointermove',meshPointPointerMove);
for(const name of ['pointerup','pointercancel','lostpointercapture'])meshCanvas().addEventListener(name,()=>{if(decoMeshEditor)decoMeshEditor.dragging=false});
