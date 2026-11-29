'use strict';
const WM46_MAX_ZOOM=5;
const WM54_DETAIL_ZOOM_MIN=.25;
let wm54Overview=null;
const WM46_WALK_OCTANTS=['right','down_right','down','down_left','left','up_left','up','up_right'];
function wm46WalkDirection(dx,dy,tracks){
 const sector=Math.round(Math.atan2(dy,dx)/(Math.PI/4));
 const facing=WM46_WALK_OCTANTS[(sector+8)%8];
 if(!facing.includes('_')||tracks[wm48WalkFacing(facing)]?.length)return facing;
 return Math.abs(dx)>=Math.abs(dy)?(dx>0?'right':'left'):(dy>0?'down':'up');
}
// v46 Game Simulation. Separate from traffic simulation and all map editing.
// Game positions are in WORLD pixels (TS=120); character images are plain PNGs.
const wm46Game = {
 active:false, switching:false, paused:false, character:null, imgs:{up:[],down:[],right:[],idle:{}},
 x:0,y:0,waypoints:[],blockedTime:0,facing:'down',moving:false,elapsed:0,animTime:0,raf:0,lastFrame:0,
 speed:82,height:38,groundScale:1,walkFps:8.5,idleFps:.8,sortY:.97,shadow:{enabled:true,opacity:.74,width:.84},marker:null,resumeTraffic:false,previousSimPaused:false,selected:null,lastEditorGrid:true,lastEditorTool:'paint',lastZoom:1,lastCamera:{x:0,y:0},
 visualHeight(){const target=wm52RoadSurfaceScaleAt(this.x,this.y);return this.height*(target>=1?1:(Number.isFinite(this.groundScale)?this.groundScale:target));},
 sceneItem(){return {worldY:this.y+(this.sortY-1)*this.visualHeight(),draw:()=>this.drawCharacter(),drawGroundShadow:(c)=>this.drawFeet(c),drawShadow:()=>this.drawCastShadow()};},
 centerCamera(){
  if(wm54Overview){
   const {minX,maxX,minY,maxY}=wm54Overview;
   cam.x=(minX+maxX+1)*TS/2;cam.y=(minY+maxY+1)*TS/2;
   zoom=Math.min(wm46ZoomLimit(),vw/((maxX-minX+3)*TS),vh/((maxY-minY+3)*TS));
   return;
  }
  cam.x=this.x;cam.y=this.y-this.visualHeight()*.5;
 },
 frame(animation=this){
  if(!this.character)return null;
  const id=animation.facing;
  const direction=wm48WalkFacing(id),diagonal=direction.includes('_');
  const diagonalIdle=diagonal&&!animation.moving?this.imgs.idle[direction]:null;
  const track=diagonalIdle||(animation.moving||diagonal?(this.imgs[direction]||this.imgs.down):
   (this.imgs.idle[id]||this.imgs.idle.down));
  const step=animation.moving?animation.animTime*this.walkFps:animation.elapsed*this.idleFps;
  const source=Array.isArray(track)?track[diagonal&&!animation.moving&&!diagonalIdle?1:wm48WalkIndex(step,track.length,diagonal)]:track;
  if(window.WM54_PLAY_ONLY){
   const image=wm54RequestSprite(source,-2);
   if(Array.isArray(track))for(const path of track)wm54RequestSprite(path,-1);
   if(image?.naturalWidth)animation.lastSprite=image;
   return animation.lastSprite||null;
  }
  return source||null;
 },
 drawCharacter(){
  const img=this.frame();if(!img?.complete||!img.naturalWidth)return;
  const h=this.visualHeight()*zoom, w=h*(img.naturalWidth/img.naturalHeight);
  const s=toScreen(this.x,this.y);
  ctx.save();ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';
  if(this.flipSprite()){
   ctx.translate(s.x,s.y);ctx.scale(-1,1);wm48DrawMainArt(ctx,img,-w*.5,-h,w,h,this.appearance);
  }else wm48DrawMainArt(ctx,img,s.x-w*.5,s.y-h,w,h,this.appearance);
  ctx.restore();
 },
 flipSprite(animation=this){return wm48MirroredFacing(animation.facing)&&(animation.moving||animation.facing.includes('_')||!!this.character?.mirrorIdleLeft);},
 drawFeet(g){
  if(this.shadow?.enabled===false)return;
  const s=toScreen(this.x,this.y);
  wm49PaintMainContactShadow(g,s.x,s.y,this.visualHeight()*zoom,this.shadow?.opacity??.74,this.shadow?.width??.84);
 },
 drawCastShadow(){
  if(this.shadow?.enabled===false||!simConfig.shadows)return;
  const img=this.frame();if(!img?.complete||!img.naturalWidth)return;
  const h=this.visualHeight()*zoom,w=h*(img.naturalWidth/img.naturalHeight);
  const flip=this.flipSprite();
  castFullSpriteShadow(img,this.x,this.y,w,h,.5,1,flip,.85*(this.shadow?.opacity??.74)/.74);
 },
 update(ts){
  if(!this.active)return;
  const dt=this.lastFrame?Math.min(.07,(ts-this.lastFrame)/1000):0;this.lastFrame=ts;
  if(!this.paused){
   this.elapsed+=dt;
   let touchingObstacle=false;
   if(this.waypoints.length){
    let available=dt*this.speed;
    // Main alone collides with configured contact zones; vehicles still overlap.
    const contacts=typeof wm51HasZones==='function'&&wm51HasZones()?wm51Obstacles():null;
    while(available>.00001&&this.waypoints.length){
     const p=this.waypoints[0],dx=p.x-this.x,dy=p.y-this.y,d=Math.hypot(dx,dy);
     if(d<.2){
      if(contacts&&!wm51CanStand(p.x,p.y,6,contacts)){touchingObstacle=true;break;}
      this.x=p.x;this.y=p.y;this.waypoints.shift();continue;
     }
     this.facing=wm46WalkDirection(dx,dy,this.imgs);
     const travel=Math.min(available,d),nx=this.x+dx*travel/d,ny=this.y+dy*travel/d;
     if(contacts&&!wm51LineFree({x:this.x,y:this.y},{x:nx,y:ny},contacts,6,6)){
      touchingObstacle=true;available=0;break;
     }
     this.x=nx;this.y=ny;this.animTime+=travel/this.speed;
     if(travel>=d-.000001){this.waypoints.shift();available-=travel;}
     else available=0;
    }
    if(touchingObstacle){
     this.blockedTime=(this.blockedTime||0)+dt;
     if(this.blockedTime>.7&&this.marker?.valid){
      this.blockedTime=0;
      const route=wm51FindRoute({x:this.x,y:this.y},{x:this.marker.x,y:this.marker.y});
      if(route?.length)this.waypoints=route;
     }
    }else this.blockedTime=0;
   }else this.blockedTime=0;
   this.moving=this.waypoints.length>0;
   if(!this.moving&&this.marker?.valid&&this.marker.arrivedAt==null)this.marker.arrivedAt=this.elapsed+.65;
   this.groundScale=wm54GroundScaleStep(this.groundScale,this.x,this.y,dt);
   this.centerCamera();
   if($('gamePosInfo'))$('gamePosInfo').textContent=`X: ${Math.round(this.x)} • Y: ${Math.round(this.y)}`;
   if($('gameMotionInfo'))$('gameMotionInfo').textContent=touchingObstacle?'Đang chờ vật cản':this.moving?'Đang đi bộ':'Đứng yên';
   requestDraw();
  }
  this.raf=requestAnimationFrame(t=>this.update(t));
 }
};
window.wm46Game=wm46Game;
function wm46Chars(){return ASSET_MANIFEST?.mainCharacters||[];}
function wm46CanWalk(x,y){
 const t=map.get(key(x,y));if(!t)return false;
 const code=String(t.code||''),n=Number(code)%100;
 // Paths include sidewalks, roads, crossings, junctions and bridges; exclude rivers.
 return (n>=0&&n<=5)||(n===11||n===12)||(n===13||n===14);
}
function wm46WorldWalkable(x,y){return wm46CanWalk(Math.floor(x/TS),Math.floor(y/TS));}
function wm46NearestSpawn(){
 if(!map.size)return null;
 const obstacles=typeof wm51Obstacles==='function'?wm51Obstacles():null;
 let best=null,bestD=Infinity;
 for(const [coord,t] of map){
  const [ix,iy]=coord.split(',').map(Number);if(!wm46CanWalk(ix,iy))continue;
  const d=Math.hypot((ix+.5)*TS-cam.x,(iy+.5)*TS-cam.y);
  const boost=Number(t.code)%100===5?-10:0;
  if(d+boost<bestD){
   const center={x:(ix+.5)*TS,y:(iy+.5)*TS};
   const offsets=[[0,0],[22,0],[-22,0],[0,22],[0,-22],[30,30],[-30,-30]];
   for(const [ox,oy] of offsets){
    const pos={x:center.x+ox,y:center.y+oy};
    if(obstacles?.length&&!wm51CanStand(pos.x,pos.y,6,obstacles))continue;
    bestD=d+boost;best=pos;break;
   }
  }
 }
 return best;
}
function wm46LineOpen(a,b){
 const steps=Math.max(1,Math.ceil(Math.hypot(a.x-b.x,a.y-b.y)/12));
 for(let i=0;i<=steps;i++)if(!wm46WorldWalkable(a.x+(b.x-a.x)*i/steps,a.y+(b.y-a.y)*i/steps))return false;
 return true;
}
function wm46AStar(start,goal){
 const sx=Math.floor(start.x/TS),sy=Math.floor(start.y/TS),gx=Math.floor(goal.x/TS),gy=Math.floor(goal.y/TS);
 if(!wm46CanWalk(sx,sy)||!wm46CanWalk(gx,gy))return null;
 const dest=key(gx,gy),origin=key(sx,sy),open=[{x:sx,y:sy,g:0,f:Math.abs(gx-sx)+Math.abs(gy-sy)}];
 const score=new Map([[origin,0]]),previous=new Map(),closed=new Set();
 let count=0;
 while(open.length&&count++<14000){
  // Dense map sizes are typically a few hundred cells; use a bounded A* search.
  let bi=0;for(let i=1;i<open.length;i++)if(open[i].f<open[bi].f)bi=i;
  const c=open.splice(bi,1)[0],ck=key(c.x,c.y);
  if(closed.has(ck))continue;if(ck===dest){
   const route=[];let cur=dest;
   while(cur!==origin){const [x,y]=cur.split(',').map(Number);route.push({x:(x+.5)*TS,y:(y+.5)*TS});cur=previous.get(cur);if(!cur)return null;}
   route.reverse();return route;
  }
  closed.add(ck);
  for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){
   const nx=c.x+dx,ny=c.y+dy,nk=key(nx,ny);
   if(!wm46CanWalk(nx,ny)||closed.has(nk))continue;
   const ng=c.g+1;
   if(ng<(score.get(nk)??Infinity)){score.set(nk,ng);previous.set(nk,ck);open.push({x:nx,y:ny,g:ng,f:ng+Math.abs(gx-nx)+Math.abs(gy-ny)});}
  }
 }
 return null;
}
function wm46Smoothed(points){
 if(points.length<3)return points;
 const result=[];let origin={x:wm46Game.x,y:wm46Game.y},i=0;
 while(i<points.length){let j=points.length-1;while(j>i&&!wm46LineOpen(origin,points[j]))j--;
  result.push(points[j]);origin=points[j];i=j+1;}
 return result;
}
function wm46SetDestination(px,py){
 const g=wm46Game;
 if(!g.active||g.paused)return;
 const pos={x:(px-vw/2)/zoom+cam.x,y:(py-vh/2)/zoom+cam.y};
 const cellX = Math.floor(pos.x / TS), cellY = Math.floor(pos.y / TS);
 const tile = map.get(key(cellX,cellY));
 const place = tile && typeof supplementalTiles !== 'undefined' ? supplementalTiles[tile.code] : null;
 if (!window.WM54_PLAY_ONLY && place?.group === 'public') {
  showSupplementalPublicTile(place, cellX, cellY, document.fullscreenElement || document.body);
  return;
 }
 // Always acknowledge a tap. Invalid spots display a short red crossed target.
 if(!wm46WorldWalkable(pos.x,pos.y)||(typeof wm51HasZones==='function'&&wm51HasZones()&&!wm51CanStand(pos.x,pos.y,6))){
  g.marker={...pos,valid:false,arrivedAt:g.elapsed+.85};
  notify('Điểm này không đi được. Hãy chọn đường, cầu, vỉa hè hoặc đất tự do.');requestDraw();return;
 }
 const origin={x:g.x,y:g.y};
 let route;
 if(typeof wm51HasZones==='function'&&wm51HasZones()){
  route=wm51FindRoute(origin,pos);
 }else if(wm46LineOpen(origin,pos))route=[pos];
 else{
  const tiles=wm46AStar(origin,pos);
  if(tiles)route=wm46Smoothed(tiles.concat(pos));
 }
 if(!route?.length){
  g.marker={...pos,valid:false,arrivedAt:g.elapsed+.85};
  notify('Chưa tìm được lối đi đến điểm đã chọn.');requestDraw();return;
 }
 // Retargeting replaces the route without restarting the current stride.
 if(!g.moving)g.animTime=0;
 g.waypoints=route;g.moving=true;g.blockedTime=0;
 g.marker={...pos,valid:true,arrivedAt:null};
 requestDraw();
}
// Draw last in the map canvas, above terrain and props, but never into stored Map data.
function wm47DrawClickMarker(c){
 const g=wm46Game,m=g.marker;if(!g.active||!m)return;
 if(m.arrivedAt!=null&&g.elapsed>m.arrivedAt){g.marker=null;return;}
 const p=toScreen(m.x,m.y),pulse=(Math.sin(g.elapsed*11)+1)*.5;
 const remain=m.arrivedAt==null?1:Math.max(0,Math.min(1,(m.arrivedAt-g.elapsed)/.85));
 const radius=9+pulse*3;
 c.save();c.globalAlpha=remain;
 c.lineWidth=2.4;c.strokeStyle=m.valid?'#ffe4a5':'#ff7373';
 c.fillStyle=m.valid?'rgba(35,135,97,.24)':'rgba(170,36,48,.20)';
 c.shadowColor=m.valid?'#173b30':'#5d1c22';c.shadowBlur=6;
 c.beginPath();c.arc(p.x,p.y,radius,0,Math.PI*2);c.fill();c.stroke();
 c.shadowBlur=0;
 c.beginPath();
 if(m.valid){
  c.moveTo(p.x-5,p.y);c.lineTo(p.x-1,p.y+4);c.lineTo(p.x+6,p.y-5);
 }else{
  c.moveTo(p.x-5,p.y-5);c.lineTo(p.x+5,p.y+5);c.moveTo(p.x+5,p.y-5);c.lineTo(p.x-5,p.y+5);
 }
 c.stroke();c.restore();
}

async function wm46ShowCharacters(){
 if(wm46Game.active){wm46Stop();return;}
 try{await window.wm45Ready;}catch(error){console.error(error);notify('Không mở được Game: chưa nạp xong cấu hình Builder.');return;}
 if(!map.size){notify('Map chưa có tile. Tạo hoặc mở bản đồ trước khi mô phỏng Game.');return;}
 const list=$('gameCharList');list.replaceChildren();const chars=wm46Chars();
 const savedId=typeof WM29!=='undefined'?WM29.asset.gamePreview?.selectedCharacterId:null;
 wm46Game.selected=chars.find(x=>x.id===(wm46Game.selected?.id||savedId))||chars[0]||null;
 for(const char of chars){
  const b=document.createElement('button');b.type='button';b.className='game-char-card'+(wm46Game.selected?.id===char.id?' selected':'');
  const im=document.createElement('img');im.alt=char.name||char.id;im.src=char.idle?.down?.[0]||char.frames?.down?.[0]||'';
  const label=document.createElement('span');label.textContent=char.name||char.id;b.append(im,label);
  b.onclick=()=>{wm46Game.selected=char;wm48UseCharacterDefaults(char);for(const card of list.children)card.classList.toggle('selected',card===b);};
  list.append(b);
 }
 if(wm46Game.selected)wm48UseCharacterDefaults(wm46Game.selected);
 $('gameCharHint').textContent=chars.length?'Click một nhân vật, sau đó Vào Game.':'Không tìm thấy Main Character. Kiểm tra Asset/Sprites/MainCharacters/<tên>/20 PNG.';
 $('gameCharStart').disabled=!chars.length;
 wm47DockGameModal();
 $('gameCharacterModal').hidden=false;
}
function wm46SavePreview(changes, char=wm46Game.selected){
 if(typeof WM29==='undefined'||!WM29.ready||window.WM45_VIEW)return;
 const preview=WM29.asset.gamePreview??={};
 if(changes.zoom!=null){
  preview.zoom=changes.zoom;
 }else if(changes.selectedCharacterId!=null){
  if(preview.selectedCharacterId===changes.selectedCharacterId)return;
  preview.selectedCharacterId=changes.selectedCharacterId;
 }else if(char){
  preview.characters??={};
  preview.characters[char.id]={...preview.characters[char.id],...changes};
 }
 wm29AssetLocalPersist();
}
function wm48UseCharacterDefaults(char){
 const settings=wm48SettingsFor(char);
 const preview=typeof WM29!=='undefined'?WM29.asset.gamePreview?.characters?.[char.id]:null;
 const height=preview?.height??settings.height;
 const speed=preview?.speed??settings.speed;
 $('gameCharHeight').value=height;
 $('gameCharHeightLabel').textContent=height+' px';
 $('gameCharSpeed').value=speed;
 $('gameCharSpeedLabel').textContent=speed+' px/giây';
}
function wm46LoadCharacter(char){
 const g=wm46Game;g.character=char;g.imgs={up:[],down:[],right:[],idle:{}};
 g.lastSprite=null;
 const settings=wm48SettingsFor(char);
 const images=new Map();
 const load=path=>{
  if(window.WM54_PLAY_ONLY)return path;
  if(!images.has(path)){
   const image=new Image();image.onload=()=>requestDraw();image.src=path;
   images.set(path,image);
  }
  return images.get(path);
 };
 for(const [dir,paths] of Object.entries(settings.frames||{})){
  g.imgs[dir]=wm48WalkFrames(char,dir,paths||[],settings.idle?.right).map(load);
 }
 for(const [dir,paths] of Object.entries(wm48DiagonalTracks(char)))g.imgs[dir]=paths.map(load);
 for(const [dir,paths] of Object.entries(settings.idle||{})){
  g.imgs.idle[dir]=Array.isArray(paths)?paths.map(load):load(paths);
 }
 for(const dir of ['down_right','up_right'])if(char.idle?.[dir]?.length)g.imgs.idle[dir]=char.idle[dir].map(load);
}
function wm46ZoomLimit(){return window.WM54_PLAY_ONLY?4.5:WM46_MAX_ZOOM;}
function wm46SetZoom(value){
 const minimum=window.WM54_PLAY_ONLY?WM54_DETAIL_ZOOM_MIN:.35;
 wm54Overview=window.WM54_PLAY_ONLY&&value<=0&&map.size?(wm54Overview||extent()):null;
 zoom=Math.max(minimum,Math.min(wm46ZoomLimit(),value));
 wm46Game.centerCamera();
 const label=wm54Overview?'0%':Math.round(zoom*100)+'%';
 $('zoomLabel').textContent=label;
 $('gameZoom').value=Math.round(zoom*100);
 $('gameZoomLabel').textContent=label;
 if(window.WM54_PLAY_ONLY&&$('wm54PlayZoom')){
  const display=$('wm54PlayZoom');
  display.textContent=label;
  display.title=wm54Overview?'Toàn bản đồ':'Mức zoom';
  display.setAttribute('aria-label',display.title);
  $('wm54PlayZoomIn').disabled=!wm54Overview&&zoom>=wm46ZoomLimit();
  $('wm54PlayZoomOut').disabled=!!wm54Overview;
 }
 requestDraw();
}
function wm46Start(){
 const g=wm46Game,selected=g.selected,origin=wm46NearestSpawn();
 if(!selected||!origin){notify('Không có đường hoặc vỉa hè để đặt Main.');return;}
 // Game Simulation must be an extension of the full running traffic world.
 // Preserve the existing cars, pedestrians and world clock if traffic already runs.
 g.resumeTraffic=simMode;
 g.previousSimPaused=simMode?simPaused:false;
 g.lastEditorGrid=showGrid;g.lastEditorTool=tool;g.lastZoom=zoom;g.lastCamera={...cam};
 if(!simMode){toggleSimulation(true);if(!simMode){notify('Chưa bật được mô phỏng thế giới. Kiểm tra các ô Map lỗi trước khi chơi.');return;}}
 // A live game starts the shared world clock; restore the old paused state on exit.
 simPaused=false;simLast=0;
 g.x=origin.x;g.y=origin.y;g.groundScale=wm52RoadSurfaceScaleAt(g.x,g.y);g.waypoints=[];g.blockedTime=0;g.marker=null;g.facing='down';g.moving=false;g.paused=false;g.elapsed=0;g.animTime=0;g.lastFrame=0;
 const charSettings=wm48SettingsFor(g.appearanceMotionSource||selected);
 g.height=Math.max(18,Math.min(90,Number($('gameCharHeight').value)||charSettings.height));
 g.speed=Math.max(35,Math.min(160,Number($('gameCharSpeed').value)||charSettings.speed));
 g.walkFps=charSettings.walkFps;g.idleFps=charSettings.idleFps;g.sortY=charSettings.sortY;g.shadow={...charSettings.shadow};
 wm46LoadCharacter(selected);
 wm46SavePreview({selectedCharacterId:selected.id});
 g.active=true;if(typeof wm51ResetCache==='function')wm51ResetCache();showGrid=false;document.body.classList.add('game-sim-active');
 if(!window.WM54_PLAY_ONLY)wm48DockGameInspector(true);
 document.body.classList.remove('game-config-open');
 $('gameCharacterModal').hidden=true;$('gameHud').hidden=!!window.WM54_PLAY_ONLY;
 $('gameSimToggle').textContent='■ Thoát Game';$('gamePause').textContent='⏸ Tạm dừng';
 $('gameLiveHeight').value=String(g.height);$('gameLiveHeightLabel').textContent=g.height+' px';
 // Unlike traffic simulation, camera follows the PLAYER, never the mouse.
 g.centerCamera();
 const savedZoom=typeof WM29!=='undefined'?WM29.asset.gamePreview?.zoom:null;
 wm46SetZoom(Number.isFinite(savedZoom)?savedZoom:1);
 // Static editor objects are rendered as a Y-sorted world scene with the player inserted.
 g.raf=requestAnimationFrame(t=>g.update(t));requestDraw();
 if(!window.WM54_PLAY_ONLY)notify('Game Simulation: click trên đường/vỉa hè để di chuyển.');
}
function wm46Stop(){
 const g=wm46Game;if(!g.active)return;
 g.active=false;if(typeof wm51ResetCache==='function')wm51ResetCache();cancelAnimationFrame(g.raf);g.raf=0;g.waypoints=[];g.marker=null;g.moving=false;g.character=null;
 wm48DockGameInspector(false);
 document.body.classList.remove('game-sim-active','game-config-open');$('gameHud').hidden=true;
 $('gameSimToggle').textContent='🎮 Mô phỏng Game';
 // Exit game without destroying the existing traffic world. If game was
 // launched from the editor, tear down only the simulation it started.
 if(!g.resumeTraffic&&!window.WM45_VIEW&&simMode){
  g.switching=true;try{toggleSimulation(false);}finally{g.switching=false;}
 }else if(g.resumeTraffic&&simMode){
  simPaused=g.previousSimPaused;simLast=0;
 }
 cam.x=g.lastCamera.x;cam.y=g.lastCamera.y;zoom=g.lastZoom;
 showGrid=!simMode&&g.lastEditorGrid;
 $('zoomLabel').textContent=Math.round(zoom*100)+'%';requestDraw();
 g.resumeTraffic=false;
}
$('gameSimToggle').onclick=wm46ShowCharacters;
$('gameCharClose').onclick=()=>{$('gameCharacterModal').hidden=true;};
$('gameCharStart').onclick=wm46Start;
$('gameExit').onclick=wm46Stop;
// The full traffic configuration also remains available in Game, including /view/fullscreen.
let wm48InspectorParent=null;
function wm48DockGameInspector(inGame){
 const inspector=document.querySelector('.inspector');if(!inspector)return;
 if(inGame){if(!wm48InspectorParent)wm48InspectorParent=inspector.parentElement;viewport.appendChild(inspector);}
 else if(wm48InspectorParent){wm48InspectorParent.appendChild(inspector);}
}
$('gameSimControls').onclick=()=>{document.body.classList.toggle('game-config-open');};
$('gamePause').onclick=()=>{const g=wm46Game;g.paused=!g.paused;simPaused=g.paused;simLast=0;g.lastFrame=0;$('gamePause').textContent=g.paused?'▶ Tiếp tục':'⏸ Tạm dừng';};
$('gameCancelMove').onclick=()=>{wm46Game.waypoints=[];wm46Game.moving=false;if(wm46Game.marker?.valid)wm46Game.marker.arrivedAt=wm46Game.elapsed+.6;};
$('gameCharHeight').oninput=e=>$('gameCharHeightLabel').textContent=e.target.value+' px';
$('gameLiveHeight').oninput=e=>{wm46Game.height=Number(e.target.value);wm46Game.centerCamera();$('gameCharHeight').value=e.target.value;$('gameCharHeightLabel').textContent=e.target.value+' px';$('gameLiveHeightLabel').textContent=e.target.value+' px';requestDraw();};
$('gameCharSpeed').oninput=e=>$('gameCharSpeedLabel').textContent=e.target.value+' px/giây';
$('gameZoom').oninput=e=>wm46SetZoom(Number(e.target.value)/100);
$('gameCharHeight').addEventListener('change',e=>wm46SavePreview({height:Number(e.target.value)}));
$('gameCharSpeed').addEventListener('change',e=>wm46SavePreview({speed:Number(e.target.value)}));
$('gameLiveHeight').addEventListener('change',e=>wm46SavePreview({height:Number(e.target.value)}));
$('gameZoom').addEventListener('change',()=>wm46SavePreview({zoom}));
// Capture clicks before the map editor's paint/drag handlers. No map writes in Game Simulation.
canvas.addEventListener('pointerdown',e=>{
 if(!wm46Game.active&&!window.WM54_PLAY_ONLY)return;
 e.preventDefault();e.stopImmediatePropagation();
 if(!wm46Game.active||e.button!==0)return;
 const rect=canvas.getBoundingClientRect(),p={x:e.clientX-rect.left,y:e.clientY-rect.top};
 wm46SetDestination(p.x,p.y);
},true);
canvas.addEventListener('pointermove',e=>{
 if(!wm46Game.active)return;e.stopImmediatePropagation();
},true);
canvas.addEventListener('wheel',e=>{
 if(!wm46Game.active)return;
 e.preventDefault();e.stopImmediatePropagation();
 const nextZoom=zoom*Math.exp(-e.deltaY*.0012);
 wm46SetZoom(window.WM54_PLAY_ONLY&&e.deltaY>0&&nextZoom<WM54_DETAIL_ZOOM_MIN?0:nextZoom);
 wm46SavePreview({zoom});
},{capture:true,passive:false});
// Stop editor drag/drop from accidentally placing tiles in game mode.
canvas.addEventListener('drop',e=>{if(!wm46Game.active)return;e.preventDefault();e.stopImmediatePropagation();},true);
$('fitBtn').addEventListener('click',e=>{if(!wm46Game.active)return;e.preventDefault();e.stopImmediatePropagation();wm46Game.centerCamera();},true);
$('zoomIn').addEventListener('click',()=>{if(wm46Game.active){wm46Game.centerCamera();$('gameZoom').value=Math.round(zoom*100);$('gameZoomLabel').textContent=Math.round(zoom*100)+'%';wm46SavePreview({zoom});}},false);
$('zoomOut').addEventListener('click',()=>{if(wm46Game.active){wm46Game.centerCamera();$('gameZoom').value=Math.round(zoom*100);$('gameZoomLabel').textContent=Math.round(zoom*100)+'%';wm46SavePreview({zoom});}},false);
// Internal switch from game to traffic sim is opt-in; the two buttons remain independent.
$('simToggle').addEventListener('click',()=>{if(wm46Game.active)wm46Stop();},true);
window.addEventListener('keydown',e=>{
 if(window.WM54_PLAY_ONLY)return;
 if(e.key==='Escape'&&wm46Game.active){e.stopImmediatePropagation();wm46Stop();}
 else if(e.key==='Escape'&&!$('gameCharacterModal').hidden){e.stopImmediatePropagation();$('gameCharacterModal').hidden=true;}
},true);
// Fullscreen renders only the fullscreen element and its descendants.
function wm47DockGameModal(){
 const dialog=$('gameCharacterModal');
 const parent=document.fullscreenElement===viewport?viewport:document.body;
 if(dialog.parentElement!==parent)parent.appendChild(dialog);
}
document.addEventListener('fullscreenchange',wm47DockGameModal);
$('hudPlayGame').onclick=()=>wm46ShowCharacters();
$('publicFullscreenBtn').onclick=()=>{$('fullscreenBtn').click();};
// v50: gameFullscreen is optional. v49 referenced it unconditionally, throwing
// before the Main Character asset browser could register.
if($('gameFullscreen'))$('gameFullscreen').onclick=()=>{$('fullscreenBtn').click();};
const wm46ViewStyle=document.createElement('style');wm46ViewStyle.textContent='.wm45-public.game-sim-active .inspector{display:none!important}.wm45-public.game-sim-active .sidebar{display:none!important}';document.head.append(wm46ViewStyle);

// Main Character is also a first-class Asset category in the editor library.
const wm46PreviousAssetBrowser=renderAssetBrowser;
renderAssetBrowser=function(...args){
 if(assetCategory!=='mainCharacters')return wm46PreviousAssetBrowser(...args);
 const target=$('assetCards');if(!target)return;
 document.querySelectorAll('[data-asset-category]').forEach(btn=>btn.classList.toggle('chosen',btn.dataset.assetCategory==='mainCharacters'));
 $('vehicleTypeWrap').hidden=true;$('assetLevelWrap').hidden=true;$('assetBulkActions').hidden=true;
 target.replaceChildren();$('assetErrors').hidden=true;
 const chars=wm46Chars();$('assetCount').textContent=chars.length+' Main Character';
 if(!chars.length){const empty=document.createElement('p');empty.textContent='Thêm Asset/Sprites/MainCharacters/<tên nhân vật>/20 PNG, rồi mở lại editor.';target.append(empty);return;}
 for(const ch of chars){
  const card=document.createElement('div');card.className='asset-generic-card';
  const img=document.createElement('img');img.src=ch.idle?.down?.[0]||ch.frames?.down?.[0]||'';img.alt=ch.name||ch.id;img.loading='lazy';
  const title=document.createElement('strong');title.textContent=ch.name||ch.id;
  const detail=document.createElement('span');detail.className='asset-badge';detail.textContent='20 frame · một bộ walk / idle · không có Level';
  const start=document.createElement('button');start.type='button';start.className='btn primary';start.textContent='🎮 Chơi bằng nhân vật này';
  start.onclick=()=>{wm46Game.selected=ch;wm46ShowCharacters();};
  const setting=document.createElement('button');setting.type='button';setting.className='btn';setting.textContent='⚙ Setting · Animation';
  setting.title='Sort Y, kéo thả hướng đi/Idle, FPS, kích thước, tốc độ';
  setting.onclick=()=>wm48OpenMainSettings(ch);
  card.append(img,title,detail,setting,start);target.append(card);
 }
};
