'use strict';

(async()=>{
 const byId=id=>document.getElementById(id);
 const status=byId('status'),scene=byId('scene'),view=byId('viewport');
 const roomSelect=byId('rooms'),objectSelect=byId('objects'),roomFields=byId('room-fields'),objectFields=byId('object-fields');
 const text=(value,error=false)=>{status.textContent=value;status.classList.toggle('error',error);};
 try{await RoomLayouts.prepare();}catch(error){text(error.message,true);return;}
 const {catalog,actions,layers,width,height}=RoomLayouts;
 const key=value=>value.normalize('NFD').replace(/\p{Diacritic}/gu,'').toLowerCase().replaceAll('đ','d');
 let data=RoomLayouts.readSaved(),currentRoom='bank',selected=null,drag=null,dirty=false,revision=0;
 let collisionGuide,approachGuide;
 const undo=[];
 const room=()=>data.rooms.find(entry=>entry.id===currentRoom);
 const item=()=>room().items.find(entry=>entry.id===selected);
 const labelOf=object=>object.label||catalog[object.asset].label;
 const clamp=(n,min,max)=>Math.min(max,Math.max(min,n));
 const uid=()=>globalThis.crypto?.randomUUID?.()??Date.now().toString(36)+Math.random().toString(36).slice(2);
 const snapshot=()=>({data:JSON.stringify(data),currentRoom,selected});
 function changed(prior){
  undo.push(prior);
  if(undo.length>50)undo.shift();
  dirty=true;revision++;text('Có thay đổi chưa lưu.');
 }
 function update(change){
  const prior=snapshot();
  change();
  if(JSON.stringify(data)!==prior.data)changed(prior);
  refresh();
 }
 function options(values,select){
  select.replaceChildren(...values.map(([value,label])=>new Option(label,value)));
 }
 function field(host,label,value,change,config={}){
  const node=document.createElement(config.options?'select':'input');
  if(config.options)options(config.options,node);
  else{
   node.type=config.number?'number':'text';
   if(config.maxLength)node.maxLength=config.maxLength;
   if(config.min!=null)node.min=config.min;
   if(config.max!=null)node.max=config.max;
  }
  node.value=value;
  node.addEventListener('change',()=>{
   if(config.number){
    if(!node.validity.valid||!Number.isFinite(node.valueAsNumber)){node.value=value;return;}
    change(node.valueAsNumber);
   }else change(node.value.trim());
  });
  const field=document.createElement('label');
  if(config.full)field.className='full';
  field.append(label,node);host.append(field);
  return node;
 }
 function number(host,label,key,min,max,model,getModel){
  field(host,label,model[key],value=>update(()=>{getModel()[key]=value;}),{number:true,min,max}).dataset.field=key;
 }
 function marker(name,title,x,y,w,h){
  const m=document.createElement('span');m.className='editor-marker '+name;m.title=title;
  RoomLayouts.place(m,x,y,w,h);return m;
 }
 function draw(){
  const active=room(),object=item(),fragment=document.createDocumentFragment();
  RoomLayouts.backdrop(fragment,active);
  for(const entry of active.items){
   const node=RoomLayouts.objectNode(entry);
   node.classList.toggle('selected',entry===object);
   node.title=labelOf(entry);
   fragment.append(node);
  }
  fragment.append(marker('editor-spawn','Điểm vào phòng',active.spawn.x,active.spawn.y));
  drawGuides(fragment,object);
  if(byId('grid').checked)fragment.append(marker('editor-grid','',0,0,width,height));
  scene.replaceChildren(fragment);
 }
 function drawGuides(host,object){
  collisionGuide?.remove();approachGuide?.remove();
  collisionGuide=approachGuide=null;
  if(!object)return;
  if(object.collisionW&&object.collisionH){
   const rect=RoomLayouts.collision(object);
   collisionGuide=marker('editor-collision','Vùng cản',rect.left,rect.top,object.collisionW,object.collisionH);
   host.append(collisionGuide);
  }
  if(object.action!=='none'){
   const point=RoomLayouts.approach(object);
   approachGuide=marker('editor-approach','Điểm mở dịch vụ',point.x,point.y);
   host.append(approachGuide);
  }
 }
 function inspector(){
  const active=room(),object=item();
  roomFields.replaceChildren();objectFields.replaceChildren();
  field(roomFields,'Tên phòng',active.name,v=>{if(v)update(()=>{room().name=v;});},{full:true,maxLength:90});
  number(roomFields,'Sàn bắt đầu Y','floorTop',220,670,active,room);
  number(roomFields,'Điểm vào X','x',34,width-34,active.spawn,()=>room().spawn);
  number(roomFields,'Điểm vào Y','y',234,height-36,active.spawn,()=>room().spawn);
  byId('empty').hidden=Boolean(object);
  byId('duplicate').disabled=byId('remove').disabled=!object;
  if(!object)return;
  field(objectFields,'Sprite',object.asset,value=>update(()=>{
   const current=item();current.asset=value;current.h=Math.round(current.w*catalog[value].height/catalog[value].width);
  }),{options:Object.entries(catalog).map(([id,asset])=>[id,asset.label]),full:true});
  field(objectFields,'Nhãn trong game',object.label||'',value=>update(()=>{
   if(value)item().label=value;else delete item().label;
  }),{full:true,maxLength:90});
  field(objectFields,'Hành động',object.action,value=>update(()=>{
   const activeItem=item();activeItem.action=value;
   if(value!=='none'&&!activeItem.approachX&&!activeItem.approachY)
    activeItem.approachY=value==='exit'?-50:24;
  }),{options:Object.entries(actions),full:true});
  field(objectFields,'Lớp hiển thị',object.layer,value=>update(()=>{item().layer=value;}),{options:Object.entries(layers),full:true});
  const columns=[
   ['X','x',0,width],['Y','y',0,height],['Rộng','w',8,width*2],['Cao','h',8,height*2],
   ['Vùng cản rộng','collisionW',0,width],['Vùng cản sâu','collisionH',0,height],
   ['Điểm mở lệch X','approachX',-width,width],['Điểm mở lệch Y','approachY',-height,height]
  ];
  for(const [name,property,min,max] of columns)number(objectFields,name,property,min,max,object,item);
 }
 function refresh(){
  options(data.rooms.map(entry=>[entry.id,entry.name]),roomSelect);
  roomSelect.value=currentRoom;
  options([['','Chọn vật thể'],...room().items.map(entry=>[entry.id,labelOf(entry)])],objectSelect);
  objectSelect.value=selected||'';
  byId('room-title').textContent=room().name+' · 16:9';
  byId('undo').disabled=!undo.length;
  draw();inspector();
 }
 function addAsset(asset){
  update(()=>{
   const active=room(),info=catalog[asset],id=uid(),door=asset==='exit-door';
   const w=door?94:Math.min(info.width,180),h=Math.max(8,Math.round(w*info.height/info.width));
   active.items.push({id,asset,w,h,x:active.spawn.x,y:door?height:Math.min(height-40,active.spawn.y+55),
    label:door?'Lối ra':undefined,action:door?'exit':'none',layer:'auto',collisionW:0,collisionH:0,approachX:0,approachY:door?-60:0});
   selected=id;
  });
 }
 function showPalette(){
  const query=key(byId('search').value);
  const entries=Object.entries(catalog).filter(([asset,meta])=>key(meta.label+' '+asset).includes(query));
  byId('assets').replaceChildren(...entries.map(([id,meta])=>{
   const button=Object.assign(document.createElement('button'),{type:'button',className:'asset',title:meta.label});
   button.append(Object.assign(new Image(),{src:RoomLayouts.assetUrl(id),alt:'',loading:'lazy'}));
   button.append(meta.label);
   button.onclick=()=>addAsset(id);
   return button;
  }));
 }
 function zoom(value){
  byId('zoom').value=value;
  scene.style.width=value+'%';
 }
 roomSelect.onchange=()=>{currentRoom=roomSelect.value;selected=null;refresh();};
 objectSelect.onchange=()=>{selected=objectSelect.value||null;refresh();};
 byId('search').oninput=showPalette;
 byId('grid').onchange=draw;
 byId('zoom').oninput=()=>zoom(byId('zoom').value);
 byId('fit').onclick=()=>{zoom(100);view.scrollTo(0,0);};
 byId('undo').onclick=()=>{
  const prior=undo.pop();
  if(!prior)return;
  data=JSON.parse(prior.data);currentRoom=prior.currentRoom;selected=prior.selected;
  dirty=true;revision++;text('Đã hoàn tác.');refresh();
 };
 byId('duplicate').onclick=()=>{if(item())update(()=>{
  const original=item();selected=uid();
  room().items.push({...original,id:selected,x:Math.min(width,original.x+18)});
 });};
 byId('remove').onclick=()=>{if(item())update(()=>{
  room().items=room().items.filter(entry=>entry.id!==selected);selected=null;
 });};
 function previewPosition(current){
  const {clientX,clientY,original,grabX,grabY}=current;
  const rect=scene.getBoundingClientRect();
  const scaleX=width/rect.width,scaleY=height/rect.height;
  return {
   x:clamp((clientX-rect.left)*scaleX-grabX,0,width),
   y:clamp((clientY-rect.top)*scaleY-grabY,0,height),scaleX,scaleY
  };
 }
 function updateDrag(){
  if(!drag)return;
  drag.frame=0;
  const {x,y,scaleX,scaleY}=previewPosition(drag),{node,original}=drag;
  node.style.setProperty('--drag-x',(x-original.x)/scaleX+'px');
  node.style.setProperty('--drag-y',(y-original.y)/scaleY+'px');
  if(collisionGuide)RoomLayouts.place(collisionGuide,x-original.collisionW/2,y-original.collisionH);
  if(approachGuide)RoomLayouts.place(approachGuide,x+original.approachX,y+original.approachY);
  drag.fieldX.value=Math.round(x);drag.fieldY.value=Math.round(y);
 }
 function queueDrag(){
  if(drag&&!drag.frame)drag.frame=requestAnimationFrame(updateDrag);
 }
 scene.addEventListener('pointerdown',event=>{
  if(event.button!==0||!event.isPrimary||drag)return;
  const node=event.target.closest('.room-layout-object');
  if(!node){
   selected=null;objectSelect.value='';
   scene.querySelector('.selected')?.classList.remove('selected');drawGuides(scene,null);inspector();
   return;
  }
  selected=node.dataset.objectId;objectSelect.value=selected;
  scene.querySelector('.selected')?.classList.remove('selected');
  node.classList.add('selected','editor-dragging-object');
  const original=item();
  inspector();drawGuides(scene,original);
  const rect=scene.getBoundingClientRect();
  drag={
   node,original,pointerId:event.pointerId,clientX:event.clientX,clientY:event.clientY,
   grabX:(event.clientX-rect.left)*width/rect.width-original.x,
   grabY:(event.clientY-rect.top)*height/rect.height-original.y,
   fieldX:objectFields.querySelector('[data-field="x"]'),fieldY:objectFields.querySelector('[data-field="y"]'),
   prior:snapshot(),frame:0
  };
  scene.setPointerCapture(event.pointerId);
  scene.classList.add('dragging');event.preventDefault();
 });
 scene.addEventListener('pointermove',event=>{
  if(!drag||drag.pointerId!==event.pointerId)return;
  drag.clientX=event.clientX;drag.clientY=event.clientY;queueDrag();
 });
 view.addEventListener('scroll',queueDrag,{passive:true});
 window.addEventListener('scroll',queueDrag,{passive:true});
 function finishDrag(event,commit){
  if(!drag||drag.pointerId!==event.pointerId)return;
  const current=drag;
  drag=null;
  cancelAnimationFrame(current.frame);
  const {node,original,fieldX,fieldY}=current;
  if(commit){
   current.clientX=event.clientX;current.clientY=event.clientY;
   const position=previewPosition(current),x=Math.round(position.x),y=Math.round(position.y);
   if(x!==original.x||y!==original.y){
    original.x=x;original.y=y;changed(current.prior);
   }
  }
  node.classList.remove('editor-dragging-object');
  node.style.removeProperty('--drag-x');node.style.removeProperty('--drag-y');
  RoomLayouts.place(node,original.x,original.y);
  if(original.layer==='auto')node.style.zIndex=RoomLayouts.depth(original.y);
  fieldX.value=original.x;fieldY.value=original.y;
  drawGuides(scene,original);
  scene.classList.remove('dragging');byId('undo').disabled=!undo.length;
 }
 scene.addEventListener('pointerup',event=>finishDrag(event,true));
 for(const type of ['pointercancel','lostpointercapture'])scene.addEventListener(type,event=>finishDrag(event,false));
 window.addEventListener('keydown',event=>{
  if(event.target.closest('input,select,textarea,dialog[open]'))return;
  if((event.ctrlKey||event.metaKey)&&event.key.toLowerCase()==='z'){event.preventDefault();byId('undo').click();return;}
  if(!item())return;
  if(event.key==='Delete'){event.preventDefault();byId('remove').click();return;}
  const offsets={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]};
  if(!Object.hasOwn(offsets,event.key))return;
  event.preventDefault();
  const n=event.shiftKey?10:1,[dx,dy]=offsets[event.key];
  update(()=>{const current=item();current.x=clamp(current.x+n*dx,0,width);current.y=clamp(current.y+n*dy,0,height);});
 });
 const create=byId('create-room');
 byId('new-room').onclick=()=>{byId('room-name').value='';byId('copy-room').checked=false;create.showModal();};
 byId('cancel-create').onclick=()=>create.close();
 byId('create-form').onsubmit=event=>{
  event.preventDefault();
  const name=byId('room-name').value.trim();if(!name)return;
  const copy=byId('copy-room').checked;
  update(()=>{
   const base=copy?JSON.parse(JSON.stringify(room())):{floorTop:420,spawn:{x:800,y:743},items:[]};
   currentRoom='room-'+uid();
   data.rooms.push({...base,name,id:currentRoom});selected=null;
  });
  create.close();
 };
 byId('import').onclick=()=>byId('file').click();
 byId('file').onchange=async event=>{
  const file=event.target.files[0];event.target.value='';
  if(!file)return;
  try{
   const incoming=JSON.parse(await file.text()),error=RoomLayouts.validationError(incoming);
   if(error)throw Error(error);
   update(()=>{data=incoming;currentRoom='bank';selected=null;});
   text('Đã mở JSON. Bấm Lưu bố cục để áp dụng.');
  }catch(error){text(error.message,true);}
 };
 byId('export').onclick=()=>{
  const blob=new Blob([JSON.stringify(data,null,2)+'\n'],{type:'application/json'});
  const url=URL.createObjectURL(blob);Object.assign(document.createElement('a'),{href:url,download:'Room_setup.json'}).click();
  setTimeout(()=>URL.revokeObjectURL(url),1000);
 };
 byId('save').onclick=async()=>{
  const error=RoomLayouts.validationError(data);
  if(error){text(error,true);return;}
  const atRevision=revision;
  byId('save').disabled=true;
  try{
   const result=await RoomLayouts.save(data);
   if(atRevision===revision){
    dirty=false;
    text(result==='project'?'Đã lưu vào dự án. Mở lại phòng trong game để áp dụng.':
     'Đã lưu trên trình duyệt này. Mở lại phòng trong game để áp dụng.');
   }
  }catch(error){text(error.message,true);}
  finally{byId('save').disabled=false;}
 };
 window.addEventListener('beforeunload',event=>{if(dirty){event.preventDefault();event.returnValue='';}});
 showPalette();refresh();
})().catch(error=>{document.getElementById('status').textContent=error.message;});
