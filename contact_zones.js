'use strict';
// v51: Sprite-local rectangular contact zones, independent of Sort Y and graphics.
// Houses block at their base by default. Other sprites opt in to contact zones.
const WM51_ZONE_KEY='contactZones';
const wm51Clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
function wm51NormZone(raw){
 const z=raw||{},x=wm51Clamp(Number(z.x??.18)||0,0,.98),y=wm51Clamp(Number(z.y??.76)||0,0,.98);
 return {enabled:z.enabled===true,x,y,w:wm51Clamp(Number(z.w??.64)||.1,.01,1-x),h:wm51Clamp(Number(z.h??.2)||.1,.01,1-y)};
}
function wm51DefaultZone(kind,dir){
 if(kind==='vehicle')return wm51NormZone({enabled:false,x:.14,y:dir==='right'?.65:.58,w:.72,h:.31});
 if(kind==='house')return wm51NormZone({enabled:true,x:.13,y:.81,w:.74,h:.18});
 return wm51NormZone({enabled:false,x:.16,y:.78,w:.68,h:.2});
}
function wm51Storage(){return typeof WM29!=='undefined'?(WM29.asset?.[WM51_ZONE_KEY]||{}):{};}
function wm51GetZone(zoneKey){const z=wm51Storage()[zoneKey];return z?wm51NormZone(z):null;}
function wm51DecoKey(group,id,level){return `Deco/${group}/${id}/Level_${level}`;}
function wm51HouseKey(id){return 'House/'+id;}
function wm51VehicleKey(kind,id,dir){return `Vehicles/${kind}/${id}/${dir}`;}
function wm51DecoLevel(item){
 const asset=decoAsset(item.group,item.assetId);
 const frame=(asset?.frames||[]).find(f=>f.path===item.variantPath||f.sourcePath===item.variantPath);
 return Number(frame?.level)||1;
}
let wm51StaticCache=null;
function wm51ResetCache(){wm51StaticCache=null;}
function wm51Prepared(ob){
 const {wx,wy,w,h,angle,zone:z}=ob,c=Math.cos(angle),s=Math.sin(angle);
 ob.c=c;ob.s=s;
 const x0=-w/2+w*z.x,x1=x0+w*z.w,y0=-h+h*z.y,y1=y0+h*z.h;
 const corners=[[x0,y0],[x1,y0],[x1,y1],[x0,y1]];
 const px=corners.map(p=>wx+p[0]*c-p[1]*s),py=corners.map(p=>wy+p[0]*s+p[1]*c);
 ob.minX=Math.min(...px);ob.maxX=Math.max(...px);ob.minY=Math.min(...py);ob.maxY=Math.max(...py);
 return ob;
}
function wm51StaticObstacles(){
 const out=[];
 for(const list of decoObjects.values())for(const item of list){
  const config=wm51GetZone(wm51DecoKey(item.group,item.assetId,wm51DecoLevel(item)));
  if(!config?.enabled||!map.has(key(item.tileX,item.tileY)))continue;
  const wx=(item.tileX+.5)*TS+item.x,wy=(item.tileY+.5)*TS+item.y;
  out.push(wm51Prepared({kind:'deco',wx,wy,w:item.width,h:item.height,angle:(Number(item.rotation)||0)*Math.PI/180,zone:config}));
 }
 for(const building of renderedConstructionBuildings()){
  const h=getHouse(building.houseId,building.level)||getHouse(building.houseId);
  if(!h)continue;
  const config=wm51GetZone(wm51HouseKey(h.id))??wm51DefaultZone('house');
  if(!config?.enabled)continue;
  const pos=constructionPlacement(building);
  if(pos)out.push(wm51Prepared({kind:'house',wx:pos.left+pos.width/2,wy:pos.top+pos.height,w:pos.width,h:pos.height,angle:0,zone:config}));
 }
 return out;
}
function wm51Obstacles(includeMoving=true){
 // Reuse static geometry during Game play; traffic sprites are recomputed live.
 let staticObs;
 if(window.wm46Game?.active){
  staticObs=wm51StaticCache??(wm51StaticCache=wm51StaticObstacles());
 }else staticObs=wm51StaticObstacles();
 if(!includeMoving)return staticObs;
 const out=staticObs.slice();
 for(const b of simBikes){
  const kind=b.kind==='car'?'Cars':'Bikes',direction=visualBikeDirection(b);
  const dir=direction===0?'top':direction===2?'down':'right';
  const config=wm51GetZone(wm51VehicleKey(kind,b.type,dir));
  if(!config?.enabled)continue;
  const pos=bikeWorld(b),info=bikeDrawInfo(b,pos);
  if(!info)continue;
  const w=info.dw/zoom,h=info.dh/zoom;
  const zone=direction===3?{...config,x:1-config.x-config.w}:config;
  out.push(wm51Prepared({kind:'vehicle',wx:pos.x,wy:pos.y+.24*h,w,h,angle:0,zone}));
 }
 return out;
}
function wm51HitObstacle(px,py,r,ob){
 const {wx,wy,w,h,angle,zone:z}=ob;
 if(!(w>0&&h>0)||px<ob.minX-r||px>ob.maxX+r||py<ob.minY-r||py>ob.maxY+r)return false;
 const dx=px-wx,dy=py-wy,c=ob.c,s=ob.s;
 // Inverse rotate around the bottom-center image pivot.
 const lx=dx*c+dy*s+w/2,ly=-dx*s+dy*c+h;
 const l=w*z.x,t=h*z.y,right=l+w*z.w,bottom=t+h*z.h;
 const ax=wm51Clamp(lx,l,right),ay=wm51Clamp(ly,t,bottom);
 return (lx-ax)**2+(ly-ay)**2<r*r;
}
function wm51CanStand(x,y,r=6,obstacles=null){
 if(!wm46CanWalk(Math.floor(x/TS),Math.floor(y/TS)))return false;
 const items=obstacles||wm51Obstacles();
 for(const o of items)if(wm51HitObstacle(x,y,r,o))return false;
 return true;
}
function wm51LineFree(a,b,obstacles,step=9,r=6){
 const n=Math.max(1,Math.ceil(Math.hypot(b.x-a.x,b.y-a.y)/step));
 for(let i=0;i<=n;i++){
  const t=i/n;
  if(!wm51CanStand(a.x+(b.x-a.x)*t,a.y+(b.y-a.y)*t,r,obstacles))return false;
 }
 return true;
}
function wm51HasZones(){
 const cfg=wm51Storage();
 return wm51Obstacles(false).length>0||Object.entries(cfg).some(([key,z])=>key.startsWith('Vehicles/')&&z?.enabled===true);
}
function wm51FindRoute(start,dest,obstacles=null){
 const obs=obstacles||wm51Obstacles();
 const clearance=6;
 if(!wm51CanStand(dest.x,dest.y,clearance,obs)||!wm51CanStand(start.x,start.y,clearance,obs))return null;
 if(wm51LineFree(start,dest,obs,9,clearance))return [dest];
 const STEP=20,MAX=65000;
 const sx=Math.round(start.x/STEP),sy=Math.round(start.y/STEP),
       gx=Math.round(dest.x/STEP),gy=Math.round(dest.y/STEP);
 const K=(x,y)=>x+','+y;
 // Binary heap A* for crowded maps, with diagonal movement and no corner cutting.
 const queue=[],scores=new Map(),previous=new Map(),seen=new Set();
 function push(v){queue.push(v);let i=queue.length-1;while(i>0){let p=(i-1)>>1;if(queue[p].f<=v.f)break;queue[i]=queue[p];i=p;}queue[i]=v;}
 function pop(){const root=queue[0],last=queue.pop();if(queue.length){let i=0;while(2*i+1<queue.length){let c=2*i+1;if(c+1<queue.length&&queue[c+1].f<queue[c].f)c++;if(last.f<=queue[c].f)break;queue[i]=queue[c];i=c;}queue[i]=last;}return root;}
 function heuristic(x,y){return Math.hypot(gx-x,gy-y);}
 const startCandidates=[];
 for(let d=0;d<=2;d++)for(let ox=-d;ox<=d;ox++)for(let oy=-d;oy<=d;oy++){
  if(Math.max(Math.abs(ox),Math.abs(oy))!==d)continue;
  const x=sx+ox,y=sy+oy,p={x:x*STEP,y:y*STEP};
  if(wm51CanStand(p.x,p.y,clearance,obs)&&wm51LineFree(start,p,obs,8,clearance))startCandidates.push({x,y,p});
 }
 if(!startCandidates.length)return null;
 const startNode=startCandidates[0],sk=K(startNode.x,startNode.y);
 push({x:startNode.x,y:startNode.y,g:0,f:heuristic(startNode.x,startNode.y)});
 scores.set(sk,0);
 let winner=null,count=0;
 const directions=[[1,0],[0,1],[-1,0],[0,-1],[1,1],[-1,1],[-1,-1],[1,-1]];
 while(queue.length&&count++<MAX){
  const node=pop(),nk=K(node.x,node.y);
  if(seen.has(nk))continue;seen.add(nk);
  const here={x:node.x*STEP,y:node.y*STEP};
  if(wm51LineFree(here,dest,obs,10,clearance)){winner=nk;break;}
  for(const [dx,dy] of directions){
   const nx=node.x+dx,ny=node.y+dy,k=K(nx,ny),next={x:nx*STEP,y:ny*STEP};
   if(seen.has(k)||!wm51CanStand(next.x,next.y,clearance,obs))continue;
   if(dx&&dy){
    if(!wm51CanStand((node.x+dx)*STEP,node.y*STEP,clearance,obs)||!wm51CanStand(node.x*STEP,(node.y+dy)*STEP,clearance,obs))continue;
   }
   if(!wm51LineFree(here,next,obs,10,clearance))continue;
   const cost=Math.hypot(dx,dy),ng=node.g+cost;
   if(ng>=(scores.get(k)??Infinity))continue;
   scores.set(k,ng);previous.set(k,nk);push({x:nx,y:ny,g:ng,f:ng+heuristic(nx,ny)});
  }
 }
 if(!winner)return null;
 const rev=[dest];
 let node=winner;
 while(node!==sk){
  const [x,y]=node.split(',').map(Number);rev.push({x:x*STEP,y:y*STEP});
  node=previous.get(node);if(!node)return null;
 }
 rev.push(startNode.p);rev.push(start);rev.reverse();
 const compact=[];let i=0;
 while(i<rev.length-1){
  let j=rev.length-1;while(j>i+1&&!wm51LineFree(rev[i],rev[j],obs,8,clearance))j--;
  compact.push(rev[j]);i=j;
 }
 return compact;
}
// Rect configurator: same sprite geometry as runtime, draggable and resizeable.
const wm51Edit={kind:'',id:'',group:'',level:1,dir:'right',entry:null,image:null,rect:null,pointer:null,zone:null,pending:{}};
function wm51MakeUI(){
 const style=document.createElement('style');
 style.textContent=`.wm51-backdrop{position:fixed;inset:0;background:#081527dd;display:grid;place-items:center;z-index:35000;padding:16px}.wm51-backdrop[hidden]{display:none!important}.wm51-panel{width:min(1000px,96vw);max-height:94vh;overflow:auto;border-radius:16px;border:1px solid #73849c;background:#172740;color:#eff4fc;box-shadow:0 18px 55px #07101a99}.wm51-head{padding:14px 18px;border-bottom:1px solid #344b67;display:flex;align-items:center;justify-content:space-between}.wm51-content{display:grid;grid-template-columns:minmax(320px,1.5fr) minmax(220px,1fr);gap:16px;padding:18px}.wm51-preview{width:100%;height:auto;touch-action:none;cursor:crosshair;background:#e0d5c5;border-radius:10px}.wm51-options{display:grid;align-content:start;gap:12px}.wm51-options button,.wm51-foot button{font-size:12px;border:1px solid #526985;border-radius:9px;padding:9px 13px;background:#2a405a;color:#fff;cursor:pointer}.wm51-options .selected{background:#e7bc85;color:#2b3648}.wm51-foot{padding:12px 18px;border-top:1px solid #354961;display:flex;justify-content:flex-end;gap:9px}.wm51-foot button.primary{background:#ebbe86;color:#362716;font-weight:800}.wm51-options label{display:flex;align-items:center;gap:9px}.wm51-options small{line-height:1.6;color:#c4d2e2}@media(max-width:680px){.wm51-content{grid-template-columns:1fr}}`;
 document.head.appendChild(style);
 const div=document.createElement('div');div.id='wm51Modal';div.className='wm51-backdrop';div.hidden=true;
 div.innerHTML=`<div class="wm51-panel" role="dialog" aria-modal="true" aria-label="Vùng tiếp xúc">
 <div class="wm51-head"><div><b>▣ Vùng tiếp xúc · Chặn Main Character</b><small id="wm51Caption" style="display:block;margin-top:5px;color:#c2d3e3"></small></div><button id="wm51Close" class="btn">✕</button></div>
 <div class="wm51-content"><canvas id="wm51Canvas" width="650" height="510" class="wm51-preview"></canvas>
 <div class="wm51-options"><div><b>Sprite cần chỉnh</b><div id="wm51Frames" style="display:flex;flex-wrap:wrap;gap:5px;margin-top:8px"></div></div>
 <label><input type="checkbox" id="wm51Enabled"/> Bật vùng tiếp xúc</label>
 <p style="font-size:12px;color:#c5d4e4;line-height:1.6">Kéo bên trong khung màu xanh để di chuyển. Kéo bốn góc để thay đổi kích thước. Vùng này là vật cản thực sự, không phải bóng hoặc Sort Y.</p>
 <div style="display:grid;grid-template-columns:repeat(2,1fr);gap:8px"><label style="display:block">X (%)<input type="number" id="wm51X" min="0" max="100" step=".1"/></label><label style="display:block">Y (%)<input type="number" id="wm51Y" min="0" max="100" step=".1"/></label><label style="display:block">Rộng (%)<input type="number" id="wm51W" min="1" max="100" step=".1"/></label><label style="display:block">Cao (%)<input type="number" id="wm51H" min="1" max="100" step=".1"/></label></div>
 <small>Deco lưu riêng từng Level 1–5. House lưu theo ID. Xe có 3 hướng Down / Right / Top, Left lấy từ Right đối xứng. Không tác động va chạm giữa các xe.</small>
 <button id="wm51Reset">↺ Đặt lại khung mặc định</button>
 </div></div><div class="wm51-foot"><button id="wm51Cancel">Hủy</button><button id="wm51Save" class="primary">✓ Lưu vùng tiếp xúc</button></div></div>`;
 document.body.append(div);
 $('wm51Close').onclick=$('wm51Cancel').onclick=()=>{div.hidden=true;wm51Edit.pointer=null;};
 $('wm51Reset').onclick=()=>{wm51Edit.zone=wm51DefaultZone(wm51Edit.kind,wm51Edit.dir);wm51Fill();wm51Draw();};
 $('wm51Save').onclick=()=>wm51Save();
 $('wm51Enabled').onchange=e=>{wm51Edit.zone.enabled=e.target.checked;wm51Draw();};
 for(const prop of ['X','Y','W','H'])$('wm51'+prop).oninput=()=>{
  const a=wm51Edit.zone;
  for(const [k,v] of [['x','X'],['y','Y'],['w','W'],['h','H']])a[k]=Number($('wm51'+v).value)/100;
  wm51Edit.zone=wm51NormZone(a);wm51Draw();
 };
 const c=$('wm51Canvas');c.addEventListener('pointerdown',wm51PointerDown);c.addEventListener('pointermove',wm51PointerMove);
 c.addEventListener('pointerup',wm51PointerUp);c.addEventListener('pointercancel',wm51PointerUp);
 const b=document.createElement('button');b.id='wm51AssetBtn';b.type='button';b.className='asset-deco-light-button';b.textContent='▣ Vùng tiếp xúc · Chặn Main';
 b.hidden=true;$('assetOpenDecoMesh')?.insertAdjacentElement('afterend',b);
 b.onclick=()=>wm51OpenAsset();
 const hb=document.createElement('button');hb.id='wm51HouseBtn';hb.type='button';hb.className='btn';hb.textContent='▣ Vùng tiếp xúc · Chặn Main';
 $('maskHouseCount')?.insertAdjacentElement('afterend',hb);
 hb.onclick=()=>wm51OpenHouse();
}
function wm51ActiveKey(){
 if(wm51Edit.kind==='deco')return wm51DecoKey(wm51Edit.group,wm51Edit.id,wm51Edit.level);
 if(wm51Edit.kind==='house')return wm51HouseKey(wm51Edit.id);
 return wm51VehicleKey(wm51Edit.kind==='car'?'Cars':'Bikes',wm51Edit.id,wm51Edit.dir);
}
function wm51ImagePath(){
 const e=wm51Edit;
 if(e.kind==='deco'){
  const a=decoAsset(e.group,e.id),f=(a?.frames||[]).find(f=>Number(f.level)===Number(e.level));
  return f?.path||((a?.frames||[]).length?'' : a?.path||'');
 }
 if(e.kind==='house'){return getHouse(e.id)?.path||'';}
 const a=(e.kind==='car'?ASSET_MANIFEST.vehicles?.cars:ASSET_MANIFEST.vehicles?.bikes)?.find(x=>x.id===e.id);
 return a?.[e.dir]||'';
}
function wm51OpenAsset(){
 const st=assetSettingState;
 if(st.category==='Deco'){
  wm51Edit.kind='deco';wm51Edit.group=st.sourceRecord.group;wm51Edit.id=st.sourceRecord.id;
  wm51Edit.level=st.level||1;
 }else if(st.category==='Vehicles/Cars'||st.category==='Vehicles/Bikes'){
  wm51Edit.kind=st.category==='Vehicles/Cars'?'car':'bike';wm51Edit.id=st.sourceRecord.id;
  wm51Edit.dir=['down','right','top'].includes(st.previewDirection)?st.previewDirection:'right';
 }else return;
 wm51Show();
}
function wm51OpenHouse(){
 const h=getHouse(maskHouseId,maskHouseLevel)||getHouse(maskHouseId);if(!h){notify('Chưa chọn House để đặt vùng tiếp xúc.');return;}
 wm51Edit.kind='house';wm51Edit.id=h.id;wm51Show();
}
function wm51SetVariant(value){
 if(wm51Edit.zone)wm51Edit.pending[wm51ActiveKey()]=wm51NormZone(wm51Edit.zone);
 if(wm51Edit.kind==='deco')wm51Edit.level=Number(value);
 else if(wm51Edit.kind==='car'||wm51Edit.kind==='bike')wm51Edit.dir=value;
 wm51Edit.zone=wm51Edit.pending[wm51ActiveKey()]||wm51GetZone(wm51ActiveKey())||wm51DefaultZone(wm51Edit.kind==='deco'?'deco':wm51Edit.kind==='house'?'house':'vehicle',wm51Edit.dir);
 wm51Edit.pointer=null;
 const img=new Image();wm51Edit.image=img;wm51Edit.rect=null;
 img.onload=()=>{if(wm51Edit.image===img)wm51Draw();};
 img.onerror=()=>{if(wm51Edit.image===img)wm51Draw();};
 const path=wm51ImagePath();if(path)img.src=path;
 wm51Fill();wm51Draw();
 document.querySelectorAll('#wm51Frames button').forEach(b=>b.classList.toggle('selected',b.dataset.value===String(value)));
}
function wm51Show(){
 if(window.WM45_VIEW)return;
 const e=wm51Edit;e.pending={};e.zone=null;const opts=e.kind==='deco'?[1,2,3,4,5]:e.kind==='house'?[]:['down','right','top'];
 $('wm51Caption').textContent=e.kind==='deco'?`Deco/${e.group}/${e.id}`:e.kind==='house'?`House/${e.id}`:`Vehicles/${e.kind==='car'?'Cars':'Bikes'}/${e.id}`;
 $('wm51Frames').replaceChildren();
 for(const v of opts){
  const b=document.createElement('button');b.type='button';b.dataset.value=String(v);b.textContent=e.kind==='deco'?'Level '+v:String(v).toUpperCase();
  b.onclick=()=>wm51SetVariant(v);$('wm51Frames').append(b);
 }
 $('wm51Modal').hidden=false;
 wm51SetVariant(e.kind==='deco'?e.level:e.kind==='house'?'house':e.dir);
}
function wm51Fill(){
 const z=wm51Edit.zone;if(!z)return;
 $('wm51Enabled').checked=z.enabled;
 for(const [field,value] of [['X',z.x],['Y',z.y],['W',z.w],['H',z.h]])$('wm51'+field).value=(value*100).toFixed(1);
}
function wm51Layout(){
 const img=wm51Edit.image,c=$('wm51Canvas');
 if(!img?.naturalWidth)return null;
 const scale=Math.min((c.width-65)/img.naturalWidth,(c.height-78)/img.naturalHeight);
 const w=img.naturalWidth*scale,h=img.naturalHeight*scale;
 return{x:(c.width-w)/2,y:(c.height-h)/2,w,h};
}
function wm51Draw(){
 const canvas=$('wm51Canvas'),c=canvas.getContext('2d'),w=canvas.width,h=canvas.height;
 c.clearRect(0,0,w,h);c.fillStyle='#e9ded0';c.fillRect(0,0,w,h);
 for(let y=0;y<h;y+=24)for(let x=0;x<w;x+=24){if(((x+y)/24)%2===0){c.fillStyle='#e3d7c7';c.fillRect(x,y,24,24)}}
 const layout=wm51Layout();wm51Edit.rect=layout;
 if(!layout){c.fillStyle='#294057';c.font='15px Arial';c.fillText('Đang nạp sprite...',20,30);return;}
 c.drawImage(wm51Edit.image,layout.x,layout.y,layout.w,layout.h);
 const z=wm51Edit.zone,b={x:layout.x+z.x*layout.w,y:layout.y+z.y*layout.h,w:z.w*layout.w,h:z.h*layout.h};
 c.save();c.fillStyle=z.enabled?'rgba(14,177,207,.26)':'rgba(158,162,169,.17)';c.fillRect(b.x,b.y,b.w,b.h);
 c.strokeStyle=z.enabled?'#05abcf':'#7e91a7';c.lineWidth=3;c.setLineDash([8,4]);c.strokeRect(b.x,b.y,b.w,b.h);c.setLineDash([]);
 c.fillStyle='#183d50';c.font='bold 14px Arial';c.fillText('VÙNG TIẾP XÚC',b.x+6,b.y+19);
 for(const [x,y] of [[b.x,b.y],[b.x+b.w,b.y],[b.x+b.w,b.y+b.h],[b.x,b.y+b.h]]){
  c.fillStyle='#fff';c.strokeStyle='#068bad';c.lineWidth=2;c.fillRect(x-6,y-6,12,12);c.strokeRect(x-6,y-6,12,12);
 }
 c.restore();
}
function wm51PointerAt(e){const b=$('wm51Canvas').getBoundingClientRect(),c=$('wm51Canvas');return{x:(e.clientX-b.left)*c.width/b.width,y:(e.clientY-b.top)*c.height/b.height};}
function wm51PointerDown(e){
 const l=wm51Edit.rect,z=wm51Edit.zone;if(!l||!z)return;
 const p=wm51PointerAt(e),x=l.x+z.x*l.w,y=l.y+z.y*l.h,w=z.w*l.w,h=z.h*l.h;
 const handles=[[x,y,'nw'],[x+w,y,'ne'],[x+w,y+h,'se'],[x,y+h,'sw']];
 let mode=handles.find(q=>Math.hypot(q[0]-p.x,q[1]-p.y)<16)?.[2];
 if(!mode&&p.x>=x&&p.x<=x+w&&p.y>=y&&p.y<=y+h)mode='move';
 if(!mode&&p.x>=l.x&&p.x<=l.x+l.w&&p.y>=l.y&&p.y<=l.y+l.h)mode='draw';
 if(!mode)return;
 wm51Edit.pointer={mode,start:p,z:{...z}};
 $('wm51Canvas').setPointerCapture(e.pointerId);e.preventDefault();
 if(mode==='draw'){
  z.x=wm51Clamp((p.x-l.x)/l.w,0,.99);z.y=wm51Clamp((p.y-l.y)/l.h,0,.99);z.w=.01;z.h=.01;
  wm51Edit.pointer.z={...z};wm51Draw();
 }
}
function wm51PointerMove(e){
 const pointer=wm51Edit.pointer,l=wm51Edit.rect;if(!pointer||!l)return;
 const p=wm51PointerAt(e),dx=(p.x-pointer.start.x)/l.w,dy=(p.y-pointer.start.y)/l.h,a=pointer.z;
 let left=a.x,right=a.x+a.w,top=a.y,bottom=a.y+a.h;
 if(pointer.mode==='move'){left+=dx;right+=dx;top+=dy;bottom+=dy;
  const w=right-left,h=bottom-top;left=wm51Clamp(left,0,1-w);top=wm51Clamp(top,0,1-h);right=left+w;bottom=top+h;
 }else if(pointer.mode==='draw'){
  const nx=(p.x-l.x)/l.w,ny=(p.y-l.y)/l.h;
  left=Math.min(a.x,nx);right=Math.max(a.x,nx);top=Math.min(a.y,ny);bottom=Math.max(a.y,ny);
 }else{
  if(pointer.mode.includes('w'))left+=dx;else right+=dx;
  if(pointer.mode.includes('n'))top+=dy;else bottom+=dy;
 }
 left=wm51Clamp(left,0,.99);top=wm51Clamp(top,0,.99);right=wm51Clamp(right,left+.01,1);bottom=wm51Clamp(bottom,top+.01,1);
 wm51Edit.zone={...wm51Edit.zone,x:left,y:top,w:right-left,h:bottom-top};
 wm51Fill();wm51Draw();e.preventDefault();
}
function wm51PointerUp(){wm51Edit.pointer=null;}
function wm51Save(){
 if(window.WM45_VIEW)return;
 WM29.asset??={};WM29.asset[WM51_ZONE_KEY]??={};
 wm51Edit.pending[wm51ActiveKey()]=wm51NormZone(wm51Edit.zone);
 for(const [key,zone] of Object.entries(wm51Edit.pending))WM29.asset[WM51_ZONE_KEY][key]=wm51NormZone(zone);
 wm51ResetCache();
 if(typeof wm29AssetLocalPersist==='function')wm29AssetLocalPersist();
 $('wm51Modal').hidden=true;
 requestDraw();
 notify('Đã lưu vùng tiếp xúc · '+wm51ActiveKey()+' vào Asset Setup');
}
wm51MakeUI();
