'use strict';

const RoomLayouts=(()=>{
 const width=1600,height=900,storageKey='khoi-nghiep/room-layouts-v1';
 const actions={
  none:'Trang trí',account:'Giao dịch tiền gửi',loan:'Vay vốn',contracts:'Hợp đồng vay',
  savings:'Tiết kiệm',atm:'Máy giao dịch tự động',exit:'Lối ra'
 };
 const layers={wall:'Sát tường / phía sau',auto:'Theo vị trí',front:'Phía trước'};
 const assetsPath='/Asset/Sprites/Rooms/Bank/';
 const dataPath='/Data/Room_setup.json';
 let catalog,defaults;
 const assetUrl=asset=>assetsPath+asset+'.png';
 const copy=value=>JSON.parse(JSON.stringify(value));
 const uniqueIds=list=>new Set(list.map(item=>item.id)).size===list.length;
 const inRange=(n,min,max)=>Number.isFinite(n)&&n>=min&&n<=max;
 const textOK=(value,max)=>typeof value==='string'&&value.trim()&&value.length<=max;

 function validationError(data){
  if(data?.version!==1||!Array.isArray(data.rooms)||!data.rooms.length||data.rooms.length>50)
   return 'Tệp phải có version 1 và một danh sách phòng.';
  if(!data.rooms.every(room=>room&&typeof room==='object')||!uniqueIds(data.rooms))
   return 'Mã phòng phải khác nhau.';
  const bank=data.rooms.find(room=>room.id==='bank');
  if(!bank)return 'Cần giữ phòng có mã bank để mở Ngân hàng trong game.';
  for(const room of data.rooms){
   if(!textOK(room.id,60)||!textOK(room.name,90)||!inRange(room.floorTop,220,670)||
    !Array.isArray(room.items)||room.items.length>250||!room.items.every(item=>item&&typeof item==='object')||!uniqueIds(room.items))
    return 'Phòng có thông tin hoặc danh sách vật thể không hợp lệ.';
   const area=bounds(room);
   if(!inRange(room.spawn?.x,area.left,area.right)||!inRange(room.spawn?.y,area.top,area.bottom))
    return 'Điểm vào phòng phải nằm trên sàn đi được.';
   for(const item of room.items){
    if(!textOK(item.id,90)||!Object.hasOwn(catalog,item.asset)||!Object.hasOwn(actions,item.action)||!Object.hasOwn(layers,item.layer)||
     !inRange(item.x,0,width)||!inRange(item.y,0,height)||!inRange(item.w,8,width*2)||!inRange(item.h,8,height*2)||
     !inRange(item.collisionW,0,width)||!inRange(item.collisionH,0,height)||
     !inRange(item.approachX,-width,width)||!inRange(item.approachY,-height,height)||
     item.label!=null&&!textOK(item.label,90))
     return 'Có vật thể sai dữ liệu trong phòng '+room.name+'.';
   }
   if(room===bank&&!room.items.some(item=>item.action==='exit'))return 'Bank cần ít nhất một cửa ra.';
   const obstacles=room.items.filter(item=>item.collisionW&&item.collisionH).map(collision);
   const blocked=point=>obstacles.some(rect=>point.x>=rect.left&&point.x<=rect.right&&point.y>=rect.top&&point.y<=rect.bottom);
   if(blocked(room.spawn))return 'Điểm vào của phòng '+room.name+' đang nằm trong vật cản.';
   for(const item of room.items){
    if(item.action==='none')continue;
    const point=approach(item);
    if(!inRange(point.x,area.left,area.right)||!inRange(point.y,area.top,area.bottom)||blocked(point))
     return 'Điểm tương tác của '+(item.label||actions[item.action])+' phải nằm trên sàn trống.';
   }
  }
  return '';
 }
 async function prepare(){
  const read=async path=>{
   const response=await fetch(path,{cache:'no-store'});
   if(!response.ok)throw Error('Không tải được '+path);
   return response.json();
  };
  const [sprites,rooms]=await Promise.all([read(assetsPath+'catalog.json'),read(dataPath)]);
  catalog={...sprites,'exit-door':{label:'Cửa ra bằng gỗ',width:75,height:99}};
  const error=validationError(rooms);
  if(error)throw Error(error);
  defaults=rooms;
  const bank=readSaved().rooms.find(room=>room.id==='bank');
  const spritesToLoad=new Set(['up_013',...bank.items.map(item=>item.asset)]);
  spritesToLoad.delete('exit-door');
  await Promise.allSettled([...spritesToLoad].map(asset=>{
   const image=new Image();image.src=assetUrl(asset);return image.decode();
  }));
 }
 function readSaved(){
  try{
   const stored=JSON.parse((window.wmPlayStorage||window.localStorage).getItem(storageKey)||'null');
   if(stored&&!validationError(stored))return stored;
  }catch{}
  return copy(defaults);
 }
 async function save(data){
  const error=validationError(data);
  if(error)throw Error(error);
  let savedHere=false;
  try{localStorage.setItem(storageKey,JSON.stringify(data));savedHere=true;}catch{}
  let response;
  try{
   response=await fetch('/api/save-json',{method:'POST',headers:{'Content-Type':'application/json'},
    body:JSON.stringify({name:'Room_setup.json',value:data})});
  }catch{}
  if(response?.ok)return 'project';
  if(savedHere)return 'browser';
  throw Error('Chưa lưu được bố cục. Hãy xuất JSON để giữ bản chỉnh.');
 }
 function bounds(room){return {left:34,right:width-34,top:room.floorTop+14,bottom:height-36};}
 function collision(item){
  return {left:item.x-item.collisionW/2,right:item.x+item.collisionW/2,top:item.y-item.collisionH,bottom:item.y};
 }
 function approach(item){return {x:item.x+item.approachX,y:item.y+item.approachY};}
 function depth(y){return 20+Math.round(y);}
 function place(node,x,y,w,h){
  Object.assign(node.style,{left:100*x/width+'%',top:100*y/height+'%'});
  if(w!=null)node.style.width=100*w/width+'%';
  if(h!=null)node.style.height=100*h/height+'%';
 }
 function backdrop(scene,room){
  const floor=document.createElement('div');
  floor.className='room-layout-floor';
  floor.style.top=100*room.floorTop/height+'%';
  scene.append(floor);
 }
 function objectNode(item,activate){
  const node=document.createElement(activate?'button':'div');
  node.className='room-layout-object';
  node.dataset.objectId=item.id;
  if(item.asset==='exit-door'){
   node.classList.add('room-layout-door');
   node.append(Object.assign(document.createElement('span'),{className:'room-layout-door-arrow',textContent:'↓'}));
  }else{
   const img=new Image();
   img.alt='';img.draggable=false;img.src=assetUrl(item.asset);
   node.append(img);
  }
  if(item.label){
   node.append(Object.assign(document.createElement('span'),{className:'room-layout-object-label',textContent:item.label}));
  }
  if(activate){
   node.type='button';node.onclick=activate;
   node.setAttribute('aria-label','Đi đến '+(item.label||actions[item.action]));
  }
  place(node,item.x,item.y,item.w,item.h);
  node.style.zIndex=item.layer==='wall'?'5':item.layer==='front'?'1800':depth(item.y);
  return node;
 }
 return {width,height,actions,layers,assetUrl,prepare,readSaved,save,validationError,bounds,collision,approach,depth,place,backdrop,objectNode,get catalog(){return catalog;}};
})();
