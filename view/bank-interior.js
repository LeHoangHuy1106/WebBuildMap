'use strict';

function createBankInterior({playerSprite,position,roomConfig,openCounter,openATM,exit,isPaused}) {
 const make=(tag,className)=>Object.assign(document.createElement(tag),{className});
 const room=make('section','bank-interior');
 const viewport=make('div','bank-interior-viewport');
 const scene=make('div','bank-interior-scene room-layout-map');
 RoomLayouts.backdrop(scene,roomConfig);
 const avatar=Object.assign(make('canvas','bank-interior-player'),{width:192,height:192});
 const ctx=avatar.getContext('2d');
 avatar.setAttribute('aria-hidden','true');
 const marker=make('span','bank-interior-target');
 marker.hidden=true;
 room.tabIndex=-1;
 room.setAttribute('aria-label','Không gian trong ngân hàng');
 room.setAttribute('aria-description','Chạm vào sàn hoặc dùng phím mũi tên để đi.');
 viewport.append(scene);room.append(viewport);scene.append(marker,avatar);
 const {width,height}=RoomLayouts,floor=RoomLayouts.bounds(roomConfig);
 const counters=roomConfig.items.filter(item=>item.action!=='none').map(item=>({...item,...RoomLayouts.approach(item)}));
 const obstacles=roomConfig.items.filter(item=>item.collisionW&&item.collisionH).map(RoomLayouts.collision);
 const fit=(n,min,max)=>Math.min(max,Math.max(min,n));
 const xPercent=x=>100*x/width+'%';
 const yPercent=y=>100*y/height+'%';
 const canWalk=(x,y)=>x>=floor.left&&x<=floor.right&&y>=floor.top&&y<=floor.bottom&&
  !obstacles.some(rect=>x>=rect.left&&x<=rect.right&&y>=rect.top&&y<=rect.bottom);
 const clearLine=(from,to)=>{
  const dx=to.x-from.x,dy=to.y-from.y,steps=Math.ceil(Math.hypot(dx,dy)/7);
  for(let i=1;i<=steps;i++)if(!canWalk(from.x+dx*i/steps,from.y+dy*i/steps))return false;
  return true;
 };
 const step=20,columns=Math.floor((floor.right-floor.left)/step)+1,rows=Math.floor((floor.bottom-floor.top)/step)+1;
 const grid=Array.from({length:columns*rows},(_,i)=>{
  const x=floor.left+i%columns*step,y=floor.top+Math.floor(i/columns)*step;
  return canWalk(x,y)?{x,y}:null;
 });
 function nearestNode(point,requireConnection=false){
  let best=-1,distance=Infinity;
  for(const [i,node] of grid.entries()){
   if(!node)continue;
   const d=(node.x-point.x)**2+(node.y-point.y)**2;
   if(d<distance&&(!requireConnection||clearLine(point,node))){best=i;distance=d;}
  }
  return best;
 }
 function findRoute(destination){
  const start=nearestNode(position,true);
  const exact=canWalk(destination.x,destination.y);
  if(exact&&clearLine(position,destination))return [destination];
  const end=nearestNode(destination,exact);
  if(start<0||end<0)return [];
  const parent=new Int32Array(grid.length).fill(-1);
  parent[start]=start;
  const pending=[start];
  for(let cursor=0;cursor<pending.length&&parent[end]<0;cursor++){
   const i=pending[cursor],col=i%columns;
   for(const n of [col>0?i-1:-1,col<columns-1?i+1:-1,i-columns,i+columns]){
    if(!grid[n]||parent[n]!==-1||!clearLine(grid[i],grid[n]))continue;
    parent[n]=i;pending.push(n);
   }
  }
  if(parent[end]<0)return [];
  const path=[grid[end]];
  for(let i=end;i!==start;){i=parent[i];path.push(grid[i]);}
  path.reverse();
  if(exact)path.push(destination);
  const waypoints=[];
  for(let i=0;i<path.length;){
   const from=waypoints.at(-1)||position;
   let next=i;
   while(next+1<path.length&&clearLine(from,path[next+1]))next++;
   waypoints.push(path[next]);i=next+1;
  }
  return waypoints;
 }

 const keys=new Set();
 const directions={ArrowUp:[0,-1],w:[0,-1],ArrowDown:[0,1],s:[0,1],ArrowLeft:[-1,0],a:[-1,0],ArrowRight:[1,0],d:[1,0]};
 const animation={facing:playerSprite.facing,moving:false,elapsed:0,animTime:0,lastSprite:playerSprite.lastSprite};
 const stationAtPosition=()=>counters.find(station=>
  (station.action!=='atm'||targetCounter===station.id)&&
  Math.abs(station.x-position.x)<(station.action==='exit'?26:31)&&Math.abs(station.y-position.y)<17);
 let lastTime=0,route=[],targetCounter=null;
 let lastCounter=stationAtPosition()?.id??null;
 let paintedImage,paintedFlip;
 function followPlayer(){
  viewport.scrollLeft=position.x*scene.clientWidth/width-viewport.clientWidth/2;
  viewport.scrollTop=position.y*scene.clientHeight/height-viewport.clientHeight*.80;
 }
 function paint(){
  const left=xPercent(position.x),top=yPercent(position.y);
  if(avatar.style.left!==left)avatar.style.left=left;
  if(avatar.style.top!==top)avatar.style.top=top;
  avatar.style.zIndex=RoomLayouts.depth(position.y);
  const image=playerSprite.frame(animation),flip=playerSprite.flipSprite(animation);
  if(!image?.naturalWidth||image===paintedImage&&flip===paintedFlip)return;
  paintedImage=image;paintedFlip=flip;
  ctx.clearRect(0,0,192,192);
  ctx.fillStyle='#3a261e65';ctx.beginPath();ctx.ellipse(96,178,26,7,0,0,Math.PI*2);ctx.fill();
  const h=173,w=h*image.naturalWidth/image.naturalHeight;
  ctx.save();
  if(flip){ctx.translate(192,0);ctx.scale(-1,1);}
  wm48DrawMainArt(ctx,image,96-w/2,178-h,w,h,playerSprite.appearance);
  ctx.restore();
 }
 function stop(){
  keys.clear();route=[];targetCounter=null;marker.hidden=true;animation.moving=false;
 }
 function move(dx,dy){
  const oldX=position.x,oldY=position.y;
  if(canWalk(position.x+dx,position.y))position.x+=dx;
  if(canWalk(position.x,position.y+dy))position.y+=dy;
  const moved=oldX!==position.x||oldY!==position.y;
  if(moved)animation.facing=wm46WalkDirection(position.x-oldX,position.y-oldY,playerSprite.imgs);
  return moved;
 }
 function animate(time){
  if(!room.isConnected||!room.closest('dialog')?.open)return;
  const dt=lastTime?Math.min(.05,(time-lastTime)/1000):1/60;lastTime=time;
  if(isPaused())stop();
  else{
   const speed=285*dt;
   let dx=0,dy=0;
   if(keys.size){
    for(const key of keys){const [x,y]=directions[key];dx+=x;dy+=y;}
    const length=Math.hypot(dx,dy);
    if(length){dx=dx/length*speed;dy=dy/length*speed;}
   }else if(route.length){
    const destination=route[0];
    dx=destination.x-position.x;dy=destination.y-position.y;
    const length=Math.hypot(dx,dy);
    if(length<=speed)route.shift();
    else{dx=dx/length*speed;dy=dy/length*speed;}
   }
   animation.elapsed+=dt;
   animation.moving=move(dx,dy);
   if(animation.moving){animation.animTime+=dt;followPlayer();}
   const station=stationAtPosition();
   if(!station)lastCounter=null;
   else if(lastCounter!==station.id&&(!targetCounter||targetCounter===station.id)){
    lastCounter=station.id;stop();
    if(station.action==='exit')exit();
    else if(station.action==='atm')openATM();
    else openCounter(station.action);
   }
   if(!route.length&&!keys.size){targetCounter=null;marker.hidden=true;}
  }
  paint();
  requestAnimationFrame(animate);
 }
 function go(x,y,counter=null){
  if(isPaused())return;
  keys.clear();
  route=findRoute({x:fit(x,floor.left,floor.right),y:fit(y,floor.top,floor.bottom)});
  const destination=route.at(-1);
  if(!destination)return;
  targetCounter=counter?.id??null;
  if(counter)lastCounter=null;
  marker.style.left=xPercent(destination.x);marker.style.top=yPercent(destination.y);marker.hidden=false;
  room.focus({preventScroll:true});
 }
 for(const item of roomConfig.items){
  const destination=RoomLayouts.approach(item);
  const activate=item.action==='none'?null:()=>go(destination.x,destination.y,item);
  const object=RoomLayouts.objectNode(item,activate);
  object.dataset.action=item.action;
  scene.append(object);
 }
 scene.addEventListener('click',event=>{
  if(event.target.closest('button'))return;
  const bounds=scene.getBoundingClientRect();
  const y=(event.clientY-bounds.top)*height/bounds.height;
  if(y>=floor.top-18)go((event.clientX-bounds.left)*width/bounds.width,y);
 });
 const keyName=event=>event.key.length===1?event.key.toLowerCase():event.key;
 room.addEventListener('keydown',event=>{
  const key=keyName(event);
  if(!Object.hasOwn(directions,key)||event.altKey||event.ctrlKey||event.metaKey||isPaused())return;
  event.preventDefault();route=[];marker.hidden=true;targetCounter=null;keys.add(key);
 });
 room.addEventListener('keyup',event=>keys.delete(keyName(event)));
 room.addEventListener('focusout',event=>{if(!room.contains(event.relatedTarget))stop();});
 const resize=new ResizeObserver(()=>{
  if(room.isConnected)followPlayer();
  else resize.disconnect();
 });
 resize.observe(viewport);
 paint();
 requestAnimationFrame(animate);
 return {room,focus:()=>{room.focus({preventScroll:true});followPlayer();}};
}
