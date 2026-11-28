'use strict';
// v33: ONE Asset Settings panel. Deco sorts are per level, Vehicle sorts shared per asset.
// This script loads last, once the core editor / Deco / Buildings have been initialized.
const assetSettingState={key:'',baseKey:'',category:'',level:1,previewDirection:'right',value:1,defaultY:1,sortEnabled:true,image:null,rect:null,dragging:false,pendingY:{}};
function assetSortIdentity(category,record){
 if(category==='Deco')return 'Deco/'+record.group+'/'+record.id;
 if(category==='Roads')return 'Roads/Level_'+record.level+'/'+record.id;
 if(category==='Vehicles/Cars')return 'Vehicles/Cars/'+record.id;
 if(category==='Pedestrians')return 'Pedestrians/'+record.id;
 if(category==='Vehicles/Bikes')return 'Vehicles/Bikes/'+record.id;
 if(category.startsWith('Constructions/'))return category+'/'+record.id;
 return category+'/'+record.id;
}
function assetCasts2DShadow(key){
 return typeof WM29==='undefined'||WM29.asset?.assetShadows?.[key]!==false;
}
function setAsset2DShadow(key,enabled){
 if(enabled){if(WM29.asset.assetShadows)delete WM29.asset.assetShadows[key];}
 else (WM29.asset.assetShadows??={})[key]=false;
}
function assetSettingsShadowKey(category,record){
 if(category==='Traffic'&&/^traffic_light_(red|yellow|green)$/i.test(record.id))return 'Traffic/Level_'+record.level+'/traffic_light';
 if(category==='Roads'&&[11,12].includes(Number(record.code||record.id)%100))return assetSortIdentity(category,record);
 if(['Deco','Vehicles/Cars','Vehicles/Bikes','Pedestrians'].includes(category))return assetSortIdentity(category,record);
 return null;
}
function trafficSignalCasts2DShadow(state){
 const level=activeMapLevel(),selected=ASSET_MANIFEST.trafficLevels?.[level]||[];
 const sourceLevel=selected.some(row=>row.path===LIGHT_SOURCES[state]&&row.id.toLowerCase()==='traffic_light_'+state)?level:4;
 return assetCasts2DShadow('Traffic/Level_'+sourceLevel+'/traffic_light');
}
function assetSortPreviewPath(category,record){
 if(category==='Vehicles/Bikes')return record.right||record.path||'';
 if(category==='Pedestrians')return record.frames?.down?.[0]||record.path||'';
 return record.path||'';
}
function assetDefaultSortY(category){
 if(category==='Vehicles/Bikes'||category==='Vehicles/Cars')return .76;
 if(category==='Pedestrians')return .97;
 return 1;
}
function assetSupportsYSort(category){
 return category==='Deco'||category==='Pedestrians'||category==='Vehicles/Bikes'||category==='Vehicles/Cars'||/Constructions\/Level_\d+\/Houses/.test(category);
}
function assetSettingsCanonicalRecord(category,record){
 if(category==='Vehicles/Bikes')return (ASSET_MANIFEST.vehicles?.bikes||[]).find(x=>x.id===record.id)||record;
 if(category==='Vehicles/Cars')return (ASSET_MANIFEST.vehicles?.cars||[]).find(x=>x.id===record.id)||record;
 if(category==='Pedestrians')return (ASSET_MANIFEST.pedestrians||[]).find(x=>x.id===record.id)||record;
 if(category==='Deco')return (ASSET_MANIFEST.decoGroups?.[record.group]||[]).find(x=>x.id===record.id)||record;
 return record;
}
function assetSettingsFrameType(category){
 return ({'Deco':'deco','Vehicles/Bikes':'bike','Vehicles/Cars':'car','Pedestrians':'pedestrian'})[category]||'';
}
function assetSettingsFrameForLevel(record,level){
 return (record?.frames||[]).find(f=>Number(f.level)===Number(level))||null;
}
function assetSettingsKeyForLevel(baseKey,level){return baseKey+'/Level_'+level;}
function assetSettingsSelectVariant(variant){
 const st=assetSettingState;
 if(st.key&&st.sortEnabled){
  const oldVal=Number($('assetSortYInput').value);
  if($('assetSortYInput').value.trim()!==''&&Number.isFinite(oldVal)&&oldVal>=0&&oldVal<=100)
   st.pendingY[st.key]=oldVal/100;
 }
 if(st.category==='Deco'){
  st.level=Number(variant)||1;
  st.key=assetSettingsKeyForLevel(st.baseKey,st.level);
  st.value=st.pendingY[st.key]??assetSortY(st.key,assetSortY(st.baseKey,st.defaultY));
 }else{
  st.key=st.baseKey;
  st.previewDirection=variant;
  st.value=st.pendingY[st.key]??assetSortY(st.key,st.defaultY);
 }
 $('assetSortYInput').value=(st.value*100).toFixed(1).replace(/\.0$/,'');
 $('assetSettingsPath').textContent=st.key;
 const frame=st.category==='Deco'?assetSettingsFrameForLevel(st.sourceRecord,st.level):null;
 let path='';
 if(st.category==='Deco')path=frame?.path||st.sourceRecord.path||'';
 else if(st.category==='Vehicles/Bikes'||st.category==='Vehicles/Cars'||st.category==='Pedestrians'){
  const live=typeof wm29GetFramePairs==='function'?wm29GetFramePairs():[];
  path=live.find(f=>f.value===st.previewDirection)?.path||
       (st.category==='Pedestrians'?(st.sourceRecord.frames?.[st.previewDirection]||[])[0]:(st.sourceRecord[st.previewDirection]||st.sourceRecord.right))||'';
 }
 else path=assetSortPreviewPath(st.category,st.sourceRecord);
 $('assetSettingsEffect').textContent=st.category==='Deco'
   ?('Level '+st.level+(frame?' · '+(frame.sourcePath||frame.path).split('/').pop():' · chưa gán sprite')+' · điểm Sort Y của level này độc lập với 4 level còn lại.')
   :(st.category==='Vehicles/Bikes'||st.category==='Vehicles/Cars'||st.category==='Pedestrians')
    ?'Các hướng của '+st.sourceRecord.id+' dùng chung điểm Sort Y này. Thứ tự frame chỉnh bên dưới.'
    :'Điểm Sort Y dùng chung cho các bản sao của '+st.sourceRecord.id+'.';
 if(st.category==='Deco'){
  $('assetSettingsHelp').textContent='Mỗi Level 1–5 có điểm Sort Layer riêng. Chọn Level, kéo chấm vàng trên ảnh rồi bấm Áp dụng. Gán lại frame ngay bên dưới.';
 }else{
  $('assetSettingsHelp').textContent='Kéo chấm vàng để đặt điểm Sort Y dùng chung cho mẫu này. Chọn hướng xem trước và sắp frame ngay bên dưới.';
 }
 assetSettingsRenderLevelPills();
 const img=new Image();st.image=img;st.rect=null;
 img.onload=()=>{if(st.image===img)drawAssetSettingsPreview()};
 img.onerror=()=>{if(st.image===img)drawAssetSettingsPreview()};
 if(path)img.src=path;
 drawAssetSettingsPreview();
}
function assetSettingsRenderLevelPills(){
 const row=$('assetSettingsLevelRow'),st=assetSettingState;
 row.replaceChildren();
 if(st.category!=='Deco'){row.hidden=true;return;}
 row.hidden=false;
 for(let level=1;level<=5;level++){
  const frame=assetSettingsFrameForLevel(st.sourceRecord,level),b=document.createElement('button');
  if(!frame&&st.sourceRecord.frames?.some(f=>f.folderLevel))continue;
  b.type='button';b.className=(st.level===level?'active ':'')+(frame?'':'no-frame');
  b.textContent='Level '+level;
  const pct=document.createElement('small');
  const levelKey=assetSettingsKeyForLevel(st.baseKey,level);
  const value=st.pendingY[levelKey]??assetSortY(levelKey,assetSortY(st.baseKey,st.defaultY));
  pct.textContent=Math.round(value*1000)/10+'%'+(frame?'':' · ?');b.append(pct);
  b.onclick=()=>assetSettingsSelectVariant(level);row.append(b);
 }
}
function assetSettingsRenderVariants(){
 const st=assetSettingState,selector=$('assetSettingsVariant'),wrap=$('assetSettingsVariantWrap');
 selector.replaceChildren();
 if(st.category==='Deco'){
  wrap.hidden=true;
  return;
 }
 if(st.category==='Vehicles/Bikes'||st.category==='Vehicles/Cars'||st.category==='Pedestrians'){
  wrap.hidden=false;const dirs=st.category==='Pedestrians'?['down','right','up']:['down','right','top'];
  // v37: click the preview direction tabs or drag thumbnails between direction bins.
  wrap.hidden=true;
  st.previewDirection=dirs.includes(st.previewDirection)?st.previewDirection:dirs[0];
 }else{wrap.hidden=true;}
}
function openAssetSettings(category,record,preferredLevel=null){
 const st=assetSettingState;
 st.sourceRecord=assetSettingsCanonicalRecord(category,record);
 st.category=category;st.baseKey=assetSortIdentity(category,st.sourceRecord);
 st.shadowKey=assetSettingsShadowKey(category,st.sourceRecord);
 $('assetShadow2DWrap').hidden=!st.shadowKey;
 $('assetShadow2D').checked=assetCasts2DShadow(st.shadowKey);
 st.defaultY=assetDefaultSortY(category);st.sortEnabled=assetSupportsYSort(category);
 st.dragging=false;st.image=null;st.rect=null;st.key='';st.pendingY={};
 const isCar=category==='Vehicles/Cars';
 $('assetCarSizeWrap').hidden=!isCar;
 if($('wm51AssetBtn'))$('wm51AssetBtn').hidden=!['Deco','Vehicles/Cars','Vehicles/Bikes'].includes(category);
 $('assetCarWheelWrap').hidden=!isCar;
 if(isCar){
  const id='Vehicles/Cars/'+st.sourceRecord.id;
  const saved=Number(WM29.asset?.vehicleVisualHeights?.[id]);
  const older=Number(WM29.asset?.vehicleSizeOverrides?.[id]??100);
  const legacy=118*(simConfig.carScale/100)*(Number.isFinite(older)?older/100:1);
  $('assetCarSizeInput').value=Math.round(saved>=18&&saved<=160?saved:legacy);
 }
 st.level=Number(preferredLevel)||(category==='Deco'?Number(record.level):0)||(Array.isArray(st.sourceRecord.frames)?st.sourceRecord.frames.find(f=>f.level)?.level:1)||1;
 $('assetOpenDecoLights').hidden=category!=='Deco';
 $('assetOpenDecoMesh').hidden=category!=='Deco';
 $('assetSettingsTitle').textContent=category+' / '+st.sourceRecord.id;
 $('assetSortYInput').disabled=!st.sortEnabled;
 $('assetSortReset').disabled=!st.sortEnabled;
 $('assetSortApply').disabled=!st.sortEnabled&&!st.shadowKey;
 const t=assetSettingsFrameType(category);
 const editableFrames=t&&!(t==='deco'&&st.sourceRecord.frames?.some(f=>f.folderLevel));
 $('assetSettingsFrames').hidden=!editableFrames;
 if(editableFrames){
  $('assetFrameHeading').textContent= t==='deco'?'🌳 Gán sprite cho 5 level':t==='pedestrian'?'🚶 Phân nhóm frame animation':'🚗 Thứ tự frame · down / right / top';
  $('assetFrameHint').textContent=t==='deco'?'Kéo ảnh để đổi thứ tự và gán Level cho từng sprite; không cần đổi tên PNG.':'Kéo ảnh thả trực tiếp vào ba ô DOWN / RIGHT / TOP. Với cư dân, kéo để đổi thứ tự chạy animation.';
  wm29FrameEditor(t,st.sourceRecord,true);
  if(typeof wm35StartFramePreview==='function')wm35StartFramePreview(t);
 }else WM29.frameTarget=null;
 assetSettingsRenderVariants();
 if(isCar&&typeof wm35RefreshCarCompare==='function')wm35RefreshCarCompare();
 if(isCar&&typeof assetWheelLoad==='function')assetWheelLoad();
 $('assetSettingsModal').hidden=false;
 assetSettingsSelectVariant(category==='Deco'?st.level:st.previewDirection);
}
function closeAssetSettings(){if(typeof wm35StopFramePreview==='function')wm35StopFramePreview();assetSettingState.dragging=false;if(typeof assetWheelStopDrag==='function')assetWheelStopDrag();$('assetSettingsModal').hidden=true;}
function drawAssetSettingsPreview(){
 const c=$('assetSortCanvas'),g=c.getContext('2d');if(!g)return;
 const W=c.width,H=c.height,img=assetSettingState.image;
 g.clearRect(0,0,W,H);
 g.fillStyle='#162940';g.fillRect(0,0,W,H);
 const checker=22;for(let y=0;y<H;y+=checker)for(let x=0;x<W;x+=checker){
  if(((x/checker+y/checker)&1)===0){g.fillStyle='#203751';g.fillRect(x,y,checker,checker)}
 }
 g.fillStyle='#b4cde5';g.font='bold 12px system-ui';g.textAlign='left';g.fillText('PREVIEW / SORT Y',16,22);
 const nw=img?.naturalWidth||0,nh=img?.naturalHeight||0;
 const maxW=W-86,maxH=H-100;
 const scale=nw&&nh?Math.min(maxW/nw,maxH/nh):1;
 const dw=nw*scale,dh=nh*scale,x=(W-dw)/2,y=(H-dh)/2+10;
 if(nw&&nh){
  if(assetSettingState.category==='Deco'&&$('assetShadow2D').checked&&typeof wm38PaintGround==='function')wm38PaintGround(g,x+dw/2,y+dh,dw,dh,wm38DecoDraft);
  g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';g.drawImage(img,x,y,dw,dh);
  if(assetSettingState.category==='Deco'&&window.wm42DecoGroundDragActive&&wm38DecoDraft?.enabled)wm42GroundGuide(g,wm42GroundBox(x,y,dw,dh,wm38DecoDraft));
  assetSettingState.rect={x,y,width:dw,height:dh};
 }else{
  assetSettingState.rect=null;
  g.fillStyle='#b1c5dc';g.font='13px system-ui';g.textAlign='center';g.fillText('Đang tải ảnh preview...',W/2,H/2);
 }
 if(!assetSettingState.rect)return;
 const ay=y+dh*assetSettingState.value;
 g.save();g.beginPath();g.setLineDash([6,4]);g.strokeStyle='#e8b866';g.lineWidth=1.5;g.moveTo(x-14,ay);g.lineTo(x+dw+14,ay);g.stroke();g.setLineDash([]);
 g.beginPath();g.strokeStyle='rgba(239,242,252,.8)';g.lineWidth=1.5;g.moveTo(W/2,y-13);g.lineTo(W/2,y+dh+13);g.stroke();
 g.beginPath();g.arc(W/2,ay,11,0,2*Math.PI);g.fillStyle=assetSettingState.sortEnabled?'#fac351':'#abb8c5';g.fill();g.strokeStyle='#264451';g.lineWidth=3;g.stroke();
 g.fillStyle='#f8dfaa';g.font='bold 12px system-ui';g.textAlign='left';
 g.fillText('X = 0  |  Y = '+(assetSettingState.value*100).toFixed(1).replace(/\.0$/,'')+'%',16,H-13);
 g.restore();
}
function moveAssetSortPointer(event){
 if(!assetSettingState.sortEnabled||!assetSettingState.rect)return;
 const canvas=$('assetSortCanvas'),bounds=canvas.getBoundingClientRect();
 const cy=(event.clientY-bounds.top)*canvas.height/bounds.height;
 const rect=assetSettingState.rect;
 assetSettingState.value=Math.round(Math.max(0,Math.min(1,(cy-rect.y)/rect.height))*1000)/1000;
 $('assetSortYInput').value=(assetSettingState.value*100).toFixed(1).replace(/\.0$/,'');assetSettingState.pendingY[assetSettingState.key]=assetSettingState.value;assetSettingsRenderLevelPills();drawAssetSettingsPreview();
}
function exportAssetSortSettings(){
 const data={version:2,units:'normalized',axis:'y',x:0,points:ASSET_MANIFEST.assetSortY||{}};
 download('asset_sort_y.json',JSON.stringify(data,null,2)+'\n');
 notify('Đã xuất asset_sort_y.json · đặt vào Asset/Sprites/ rồi quét lại hoặc chạy scan_assets.py');
}
function assetSettingsValidateFrameMapping(){
 const target=WM29?.frameTarget;
 if(!assetSettingsFrameType(assetSettingState.category)||!target?.embedded)return true;
 const pairs=wm29GetFramePairs().map(c=>c.value);
 if(target.type==='deco'&&(target.row.frames||[]).length===5){
  if(new Set(pairs).size!==5||pairs.some(x=>!['1','2','3','4','5'].includes(x))){alert('Deco có 5 frame cần gán đủ Level 1–5, mỗi level đúng một frame.');return false;}
 }
 if(target.type==='bike'||target.type==='car'){
  if(pairs.length!==3||new Set(pairs).size!==3){alert('Xe cần đủ 3 hướng down, right, top, không trùng nhau.');return false;}
 }
 if(target.type==='pedestrian'&&['down','right','up'].some(d=>!pairs.includes(d))){alert('Mỗi nhân vật phải có ít nhất một frame cho mỗi hướng.');return false;}
 return true;
}
function applyAssetSortSettings(){
 const st=assetSettingState;
 const parsed=Number($('assetSortYInput').value);
 if(st.sortEnabled&&(!Number.isFinite(parsed)||parsed<0||parsed>100||$('assetSortYInput').value.trim()==='')){
  notify('Sort Y phải từ 0 đến 100%');return;
 }
 if(!assetSettingsValidateFrameMapping())return;
 if(st.category==='Vehicles/Cars'){
  const size=Number($('assetCarSizeInput').value);
  if(!Number.isFinite(size)||size<18||size>160){alert('Kích thước mẫu ô tô phải từ 18 đến 160 px.');return;}
  WM29.asset??={};WM29.asset.vehicleVisualHeights??={};
  WM29.asset.vehicleVisualHeights['Vehicles/Cars/'+st.sourceRecord.id]=size;
  if(typeof assetWheelSaveDraft==='function')assetWheelSaveDraft();
 }
 if(st.sortEnabled){
  st.pendingY[st.key]=Math.round(parsed*10)/1000;
  ASSET_MANIFEST.assetSortY??={};
  for(const [key,value] of Object.entries(st.pendingY)){
   if(Number.isFinite(value)&&value>=0&&value<=1)ASSET_MANIFEST.assetSortY[key]=value;
  }
  try{localStorage.setItem(ASSET_SORT_STORAGE,JSON.stringify({version:2,points:ASSET_MANIFEST.assetSortY}))}catch(e){console.warn('Cannot persist Asset Settings',e)}
 }
 if(st.shadowKey)setAsset2DShadow(st.shadowKey,$('assetShadow2D').checked);
 if(typeof drawDecoPreview==='function'&&$('decoModal')&&!$('decoModal').hidden)drawDecoPreview();
 if(typeof drawBuildingPreview==='function'&&$('buildingModal')&&!$('buildingModal').hidden)drawBuildingPreview();
 const frameType=assetSettingsFrameType(st.category);
 if(frameType&&WM29?.frameTarget?.embedded){
  // Commit frame mapping and all pending sort settings together to Asset_setup.json.
  wm29CommitFrames();
 }else if(typeof wm29AssetLocalPersist==='function')wm29AssetLocalPersist();
 requestDraw();
 notify('Đã lưu cấu hình chung '+st.baseKey+(st.category==='Deco'?' · Sort Y độc lập 5 level':''));
}
$('assetSettingsClose').onclick=closeAssetSettings;
$('assetSortReset').onclick=()=>{assetSettingState.value=assetSettingState.category==='Deco'?assetSortY(assetSettingState.baseKey,assetSettingState.defaultY):assetSettingState.defaultY;assetSettingState.pendingY[assetSettingState.key]=assetSettingState.value;$('assetSortYInput').value=assetSettingState.value*100;assetSettingsRenderLevelPills();drawAssetSettingsPreview()};
$('assetSortExport').onclick=exportAssetSortSettings;
$('assetSettingsExportFooter').onclick=exportAssetSortSettings;
$('assetSortApply').onclick=applyAssetSortSettings;
$('assetShadow2D').onchange=()=>drawAssetSettingsPreview();
$('assetSortYInput').oninput=e=>{
 if(!assetSettingState.sortEnabled)return;const value=Number(e.target.value);
 if(e.target.value.trim()!==''&&Number.isFinite(value)&&value>=0&&value<=100){assetSettingState.value=value/100;assetSettingState.pendingY[assetSettingState.key]=assetSettingState.value;assetSettingsRenderLevelPills();drawAssetSettingsPreview()}
};
$('assetSortCanvas').onpointerdown=e=>{if(window.wm42DecoGroundDragActive&&assetSettingState.category==='Deco')return;
 if(!assetSettingState.sortEnabled||!assetSettingState.rect)return;
 assetSettingState.dragging=true;$('assetSortCanvas').setPointerCapture(e.pointerId);moveAssetSortPointer(e);e.preventDefault()
};
$('assetSortCanvas').onpointermove=e=>{if(assetSettingState.dragging){moveAssetSortPointer(e);e.preventDefault()}};
for(const name of ['pointerup','pointercancel','lostpointercapture'])$('assetSortCanvas').addEventListener(name,()=>{assetSettingState.dragging=false});
$('assetSortCanvas').onkeydown=e=>{
 if(!assetSettingState.sortEnabled)return;
 if(e.key==='ArrowDown'||e.key==='ArrowUp'||e.key==='Home'||e.key==='End'){
  const d=e.shiftKey?.05:.01;
  if(e.key==='Home')assetSettingState.value=0;
  else if(e.key==='End')assetSettingState.value=1;
  else assetSettingState.value=Math.max(0,Math.min(1,assetSettingState.value+(e.key==='ArrowDown'?d:-d)));
  $('assetSortYInput').value=(assetSettingState.value*100).toFixed(1);assetSettingState.pendingY[assetSettingState.key]=assetSettingState.value;assetSettingsRenderLevelPills();drawAssetSettingsPreview();e.preventDefault();e.stopPropagation();
 }
};
$('assetSettingsModal').addEventListener('pointerdown',e=>{if(e.target===$('assetSettingsModal'))closeAssetSettings()});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('assetSettingsModal').hidden){closeAssetSettings();e.stopPropagation()}});

$('assetOpenDecoLights').onclick=()=>{const row=assetSettingState.sourceRecord;if(assetSettingState.category==='Deco'&&row&&typeof openDecoLightEditor==='function'){closeAssetSettings();openDecoLightEditor(row)}};

$('assetFrameApply').onclick=()=>{if(typeof wm29CommitFrames==='function')wm29CommitFrames()};

// v35 live animation preview: driven by the CURRENT unsaved frame mapping/order.
const wm35Preview={timer:null,active:false,type:'',direction:'down',cursor:0,last:0};
function wm35PreviewFrames(){
 const list=$('assetFrameList');if(!list||!assetSettingState.sourceRecord)return [];
 const direction=wm35Preview.direction==='up'?'up':wm35Preview.direction;
 return wm29GetFramePairs().filter(card=>card.value===direction)
   .map(card=>card.path).filter(Boolean);
}
function wm35RenderFramePreview(force=false){
 const frame=$('wm35AnimationImage'),info=$('wm35AnimationInfo');if(!frame)return;
 const list=wm35PreviewFrames();
 if(!list.length){frame.removeAttribute('src');info.textContent='Hướng này chưa có frame. Hãy gán ảnh bên dưới.';return;}
 if(force)wm35Preview.cursor=0;
 const index=wm35Preview.cursor%list.length;
 if(frame.getAttribute('src')!==list[index])frame.src=list[index];
 info.textContent=`${wm35Preview.direction==='up'?'top':wm35Preview.direction} • frame ${index+1}/${list.length} • Dữ liệu đang chỉnh, chưa cần Save`;
}
function wm35TickPreview(){
 if(!$('assetSettingsModal')||$('assetSettingsModal').hidden||!wm35Preview.active)return;
 const now=performance.now(),fps=Number($('wm35AnimationFps').value)||7;
 if(now-wm35Preview.last<1000/fps)return;
 wm35Preview.last=now;wm35Preview.cursor++;wm35RenderFramePreview();
}
function wm35StopFramePreview(){clearInterval(wm35Preview.timer);wm35Preview.timer=null;wm35Preview.active=false;}
function wm35StartFramePreview(type){
 wm35StopFramePreview();wm35Preview.type=type;wm35Preview.direction='down';wm35Preview.cursor=0;wm35Preview.last=0;wm35Preview.active=true;
 $('wm35AnimationToggle').textContent='⏸ Tạm dừng';
 const panel=$('wm35AnimationArea');panel.hidden=type==='deco';
 if(type==='deco')return;
 for(const b of document.querySelectorAll('[data-wm35-direction]')){
  const d=b.dataset.wm35Direction;
  b.textContent=d==='up'?'Top':d[0].toUpperCase()+d.slice(1);
  b.classList.toggle('active',d==='down');
  b.onclick=()=>{wm35Preview.direction=d;wm35Preview.cursor=0;wm35RenderFramePreview(true);
   for(const button of document.querySelectorAll('[data-wm35-direction]'))button.classList.toggle('active',button===b);
   if(typeof assetSettingsSelectVariant==='function')assetSettingsSelectVariant(d);
  };
 }
 const list=$('assetFrameList');
 // Event listeners installed on the reusable container only once.
 if(!list.dataset.wm35PreviewBound){
  list.dataset.wm35PreviewBound='1';
  list.addEventListener('change',()=>{wm35Preview.cursor=0;wm35RenderFramePreview(true)});
  list.addEventListener('drop',()=>setTimeout(()=>wm35RenderFramePreview(true),0));
 }
 $('wm35AnimationToggle').onclick=()=>{wm35Preview.active=!wm35Preview.active;
  $('wm35AnimationToggle').textContent=wm35Preview.active?'⏸ Tạm dừng':'▶ Chạy animation';
  wm35RenderFramePreview();};
 $('wm35AnimationFps').oninput=e=>{$('wm35AnimationFpsValue').textContent=e.target.value};
 wm35Preview.timer=setInterval(wm35TickPreview,60);
 wm35RenderFramePreview(true);
}
function wm35RefreshCarCompare(){
 if(assetSettingState.category!=='Vehicles/Cars')return;
 const record=assetSettingState.sourceRecord;
 const bike=Object.values(BIKE_SOURCES||{})[0];
 const image=$('wm35ReferenceBike'),car=$('wm35ReferenceCar');
 const bikePath=bike?.down||bike?.top||bike?.right||'';
 image.src=bikePath;car.src=record.down||record.right||'';
 // The comparison uses game-world pixel sizes, not 100% auto-filling cards.
 const target=Math.max(18,Math.min(160,Number($('assetCarSizeInput').value)||50));
 const bikeHeight=92*(simConfig.vehicleScale/100);
 const multiplier=1.15; // enlarge both equally for legibility, keep relative dimensions
 image.style.height=(bikeHeight*multiplier)+'px';
 car.style.height=(target*multiplier)+'px';
}

const assetWheelState={key:'',enabled:false,circles:[],image:null,rect:null,selected:-1,dragMode:'',dragIndex:-1,dragStart:null,spin:0};
function assetWheelRightPath(){
 const live=typeof wm29GetFramePairs==='function'?wm29GetFramePairs():[];
 return live.find(f=>f.value==='right')?.path||assetSettingState.sourceRecord?.right||assetSettingState.sourceRecord?.path||'';
}
function assetWheelConfigKey(){return 'Vehicles/Cars/'+(assetSettingState.sourceRecord?.id||'');}
function assetWheelStopDrag(){assetWheelState.dragMode='';assetWheelState.dragIndex=-1;assetWheelState.dragStart=null;}
function assetWheelSaveDraft(){
 if(assetSettingState.category!=='Vehicles/Cars')return;
 WM29.asset??={};WM29.asset.vehicleWheelMasks??={};
 const key=assetWheelConfigKey();
 const cleaned=(assetWheelState.circles||[]).slice(0,2).map(c=>({x:+Math.max(0,Math.min(1,c.x)).toFixed(4),y:+Math.max(0,Math.min(1,c.y)).toFixed(4),r:+Math.max(.01,Math.min(.45,c.r)).toFixed(4)}));
 WM29.asset.vehicleWheelMasks[key]={enabled:!!$('assetWheelEnabled').checked,circles:cleaned};
 assetWheelState.enabled=!!$('assetWheelEnabled').checked;
 assetWheelState.circles=cleaned.map(c=>({...c}));
}
function assetWheelLoad(){
 assetWheelState.key=assetWheelConfigKey();
 const saved=WM29.asset?.vehicleWheelMasks?.[assetWheelState.key]||{};
 assetWheelState.enabled=saved.enabled===true;
 assetWheelState.circles=Array.isArray(saved.circles)?saved.circles.slice(0,2).map(c=>({x:Number(c.x)||.5,y:Number(c.y)||.5,r:Math.max(.01,Number(c.r)||.08)})):[];
 assetWheelState.selected=assetWheelState.circles.length?0:-1;
 $('assetWheelEnabled').checked=assetWheelState.enabled;
 const img=new Image();assetWheelState.image=img;assetWheelState.rect=null;
 img.onload=()=>{if(assetWheelState.image===img)drawAssetWheelEditor()};
 img.onerror=()=>{if(assetWheelState.image===img)drawAssetWheelEditor()};
 const path=assetWheelRightPath();
 if(path)img.src=path; else drawAssetWheelEditor();
 assetWheelSyncInfo();
}
function assetWheelSyncInfo(){
 const n=assetWheelState.circles.length;
 $('assetWheelInfo').textContent=n?`Đã khoanh ${n}/2 bánh · chọn ${assetWheelState.selected>=0?assetWheelState.selected+1:'-'} · frame Left dùng mirror tự động.`:'Chưa khoanh bánh xe.';
}
function assetWheelCanvasPos(ev){
 const canvas=$('assetWheelCanvas'),r=canvas.getBoundingClientRect();
 return{x:(ev.clientX-r.left)*canvas.width/r.width,y:(ev.clientY-r.top)*canvas.height/r.height};
}
function assetWheelHitTest(px,py){
 const rect=assetWheelState.rect;if(!rect)return null;
 for(let i=(assetWheelState.circles||[]).length-1;i>=0;i--){
  const c=assetWheelState.circles[i],cx=rect.x+rect.width*c.x,cy=rect.y+rect.height*c.y,r=Math.max(6,Math.min(rect.width,rect.height)*c.r),dist=Math.hypot(px-cx,py-cy);
  if(Math.abs(dist-r)<=8)return{index:i,mode:'resize'};
  if(dist<r)return{index:i,mode:'move'};
 }
 return null;
}
function drawAssetWheelEditor(){
 const canvas=$('assetWheelCanvas'),g=canvas.getContext('2d');if(!g)return;
 const W=canvas.width,H=canvas.height,img=assetWheelState.image;
 g.clearRect(0,0,W,H);g.fillStyle='#102235';g.fillRect(0,0,W,H);
 const checker=18;for(let y=0;y<H;y+=checker)for(let x=0;x<W;x+=checker){if(((x/checker+y/checker)&1)===0){g.fillStyle='#17304c';g.fillRect(x,y,checker,checker)}}
 g.fillStyle='#dce7f3';g.font='bold 12px system-ui';g.fillText('WHEEL SPIN · RIGHT VIEW',14,18);
 const nw=img?.naturalWidth||0,nh=img?.naturalHeight||0;
 if(!nw||!nh){assetWheelState.rect=null;g.fillStyle='#9fb1c8';g.font='12px system-ui';g.fillText('Chưa có ảnh right để khoanh bánh.',14,40);return;}
 const scale=Math.min((W-30)/nw,(H-38)/nh);const dw=nw*scale,dh=nh*scale,x=(W-dw)/2,y=(H-dh)/2+8;
 assetWheelState.rect={x,y,width:dw,height:dh};
 g.drawImage(img,x,y,dw,dh);
 if($('assetWheelEnabled').checked){
  const spin=assetWheelState.spin;
  for(const c of assetWheelState.circles){
   const cx=x+dw*c.x,cy=y+dh*c.y,r=Math.max(5,Math.min(dw,dh)*c.r);
   g.save();g.beginPath();g.arc(cx,cy,r,0,Math.PI*2);g.clip();g.translate(cx,cy);g.rotate(spin);g.drawImage(img,x-cx,y-cy,dw,dh);g.restore();
  }
 }
 for(let i=0;i<assetWheelState.circles.length;i++){
  const c=assetWheelState.circles[i],cx=x+dw*c.x,cy=y+dh*c.y,r=Math.max(5,Math.min(dw,dh)*c.r);
  g.save();g.lineWidth=i===assetWheelState.selected?3:2;g.strokeStyle=i===assetWheelState.selected?'#ffd27a':'#8fd1ff';g.fillStyle='rgba(255,210,122,.13)';g.beginPath();g.arc(cx,cy,r,0,Math.PI*2);g.fill();g.stroke();
  g.fillStyle=i===assetWheelState.selected?'#ffd27a':'#d9eefc';g.font='bold 11px system-ui';g.fillText(String(i+1),cx-3,cy+4);g.restore();
 }
}
function assetWheelPointerDown(ev){
 if(assetSettingState.category!=='Vehicles/Cars'||$('assetCarWheelWrap').hidden)return;
 const pos=assetWheelCanvasPos(ev),rect=assetWheelState.rect;if(!rect)return;
 const hit=assetWheelHitTest(pos.x,pos.y);
 if(hit){assetWheelState.selected=hit.index;assetWheelState.dragIndex=hit.index;assetWheelState.dragMode=hit.mode;assetWheelState.dragStart=pos;drawAssetWheelEditor();assetWheelSyncInfo();return;}
 if(assetWheelState.circles.length>=2)return;
 const nx=(pos.x-rect.x)/rect.width,ny=(pos.y-rect.y)/rect.height;
 if(nx<0||nx>1||ny<0||ny>1)return;
 assetWheelState.circles.push({x:nx,y:ny,r:.04});
 assetWheelState.selected=assetWheelState.circles.length-1;assetWheelState.dragIndex=assetWheelState.selected;assetWheelState.dragMode='create';assetWheelState.dragStart=pos;
 drawAssetWheelEditor();assetWheelSyncInfo();
}
function assetWheelPointerMove(ev){
 if(!assetWheelState.dragMode||assetWheelState.dragIndex<0||!assetWheelState.rect)return;
 const rect=assetWheelState.rect,c=assetWheelState.circles[assetWheelState.dragIndex];if(!c)return;
 const pos=assetWheelCanvasPos(ev),nx=(pos.x-rect.x)/rect.width,ny=(pos.y-rect.y)/rect.height;
 if(assetWheelState.dragMode==='move'){
  c.x=Math.max(0,Math.min(1,nx));c.y=Math.max(0,Math.min(1,ny));
 }else{
  const cx=rect.x+rect.width*c.x,cy=rect.y+rect.height*c.y;
  c.r=Math.max(.01,Math.min(.45,Math.hypot(pos.x-cx,pos.y-cy)/Math.min(rect.width,rect.height)));
 }
 drawAssetWheelEditor();
}
function assetWheelPointerUp(){assetWheelStopDrag();assetWheelSaveDraft();assetWheelSyncInfo();drawAssetWheelEditor();}
$('assetWheelCanvas').addEventListener('mousedown',assetWheelPointerDown);
window.addEventListener('mousemove',assetWheelPointerMove);
window.addEventListener('mouseup',assetWheelPointerUp);
$('assetWheelEnabled').addEventListener('change',()=>{assetWheelSaveDraft();drawAssetWheelEditor();assetWheelSyncInfo();});
$('assetWheelClearOne').onclick=()=>{if(assetWheelState.selected<0)return;assetWheelState.circles.splice(assetWheelState.selected,1);assetWheelState.selected=Math.min(assetWheelState.selected,assetWheelState.circles.length-1);assetWheelSaveDraft();drawAssetWheelEditor();assetWheelSyncInfo();};
$('assetWheelClearAll').onclick=()=>{assetWheelState.circles=[];assetWheelState.selected=-1;assetWheelSaveDraft();drawAssetWheelEditor();assetWheelSyncInfo();};
setInterval(()=>{if($('assetSettingsModal')?.hidden||$('assetCarWheelWrap')?.hidden)return;assetWheelState.spin=(assetWheelState.spin+.17)%(Math.PI*2);drawAssetWheelEditor();},60);
$('assetCarSizeInput').addEventListener('input',wm35RefreshCarCompare);

