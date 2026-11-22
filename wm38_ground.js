 'use strict';
// v42: draggable contact-shadow rectangle, rendered consistently in Editor and Simulation.
// The rectangle is stored as percentages relative to the SOURCE sprite bounding box.
// Legacy v38/v39 values are converted on read; shadows remain independent from 2D cast shadows.
const WM38_GROUND_DEFAULT={enabled:false,x:10,y:99,width:80,height:13,startColor:'#000000',endColor:'#000000',startAlpha:70,endAlpha:0};
function wm42Clamp(v,min,max,alt){const n=Number(v);return Math.max(min,Math.min(max,Number.isFinite(n)?n:alt))}
function wm42Color(v,fallback='#000000'){return typeof v==='string'&&/^#[0-9a-f]{6}$/i.test(v)?v:fallback}
function wm38NormalizeGround(raw){
 const v=raw&&typeof raw==='object'?raw:{},d=WM38_GROUND_DEFAULT;
 const legacy=!Object.hasOwn(v,'x')&&!Object.hasOwn(v,'startColor');
 const oldW=wm42Clamp(v.width,10,200,d.width);
 return {
  enabled:!!v.enabled,
  x:wm42Clamp(legacy?50-oldW/2+Number(v.offsetX||0):v.x,-80,180,d.x),
  y:wm42Clamp(legacy?100+Number(v.offsetY||0):v.y,-40,180,d.y),
  width:oldW,
  height:wm42Clamp(v.height,1,100,d.height),
  startColor:wm42Color(v.startColor||v.colorA,d.startColor),
  endColor:wm42Color(v.endColor||v.colorB,d.endColor),
  startAlpha:wm42Clamp(v.startAlpha??v.alphaA??v.opacity,0,100,d.startAlpha),
  endAlpha:wm42Clamp(v.endAlpha??v.alphaB,0,100,d.endAlpha)
 };
}
function wm42RGBA(hex,a){const c=wm42Color(hex),v=parseInt(c.slice(1),16);return `rgba(${(v>>16)&255},${(v>>8)&255},${v&255},${wm42Clamp(a,0,100,0)/100})`}
function wm42GroundBox(left,top,w,h,cfg){const a=wm38NormalizeGround(cfg);return{x:left+w*a.x/100,y:top+h*a.y/100,w:Math.max(1,w*a.width/100),h:Math.max(1,h*a.height/100)}}
function wm38PaintGround(c,footX,footY,baseW,baseH,raw){
 if(!raw?.enabled)return;
 const cfg=wm38NormalizeGround(raw),r=wm42GroundBox(footX-baseW/2,footY-baseH,baseW,baseH,cfg);
 if(cfg.startAlpha===0&&cfg.endAlpha===0)return;
 c.save();const grad=c.createLinearGradient(0,r.y,0,r.y+r.h);
 grad.addColorStop(0,wm42RGBA(cfg.startColor,cfg.startAlpha));
 grad.addColorStop(1,wm42RGBA(cfg.endColor,cfg.endAlpha));
 c.fillStyle=grad;c.fillRect(r.x,r.y,r.w,r.h);c.restore();
}
function wm38DecoShadowKey(item,level){return 'Deco/'+item.group+'/'+(item.assetId||item.id)+'/Level_'+level}
function wm38DecoGround(item){
 const record=decoAsset(item.group,item.assetId);
 const frame=(record?.frames||[]).find(f=>f.path===item.variantPath||f.sourcePath===item.variantPath);
 const lvl=Number(frame?.level)||1;
 return WM29.asset?.groundShadows?.[wm38DecoShadowKey(item,lvl)]||null;
}
function wm38GroundControls(prefix){
 const wrap=document.createElement('div');wrap.className='wm38-ground-controls';wrap.dataset.prefix=prefix;
 wrap.innerHTML=`<strong>▰ Bóng tiếp xúc · Kéo trực tiếp trên hình</strong>
 <p class="wm38-ground-note">Kéo khung xanh trên ảnh để đặt vị trí. Kéo 4 góc để chỉnh chiều rộng/cao. Gradient chạy từ cạnh trên xuống cạnh dưới. Chọn màu và alpha bắt đầu/kết thúc.</p>
 <label class="wm42-enable"><input type="checkbox" data-field="enabled"> Bật bóng chân</label>
 <div class="wm42-colors"><label>Màu bắt đầu<div class="wm42-picker"><input type="color" data-field="startColor" value="#000000"><input type="number" data-field="startAlpha" min="0" max="100" step="1" title="Alpha bắt đầu (%)"><span>% alpha</span></div></label>
 <label>Màu kết thúc<div class="wm42-picker"><input type="color" data-field="endColor" value="#000000"><input type="number" data-field="endAlpha" min="0" max="100" step="1" title="Alpha kết thúc (%)"><span>% alpha</span></div></label></div>
 <div class="wm42-ground-hint">Mẹo: để màu đen ở cả hai đầu, alpha 70% → 0% sẽ có dải đen sát chân nhà rồi tan xuống nền.</div>`;
 wrap._wmGroundDraft={...WM38_GROUND_DEFAULT};return wrap;
}
function wm38SetControls(wrap,raw){
 if(!wrap)return;const cfg=wm38NormalizeGround(raw);wrap._wmGroundDraft={...cfg};
 for(const input of wrap.querySelectorAll('[data-field]')){let val=cfg[input.dataset.field];if(input.type==='checkbox')input.checked=!!val;else input.value=val}
 return cfg;
}
function wm38ControlsRead(wrap){
 const cfg={...WM38_GROUND_DEFAULT,...(wrap._wmGroundDraft||{})};
 for(const input of wrap.querySelectorAll('[data-field]'))cfg[input.dataset.field]=input.type==='checkbox'?input.checked:input.type==='number'?Number(input.value):input.value;
 wrap._wmGroundDraft=wm38NormalizeGround(cfg);return {...wrap._wmGroundDraft};
}
function wm42GroundGuide(c,rect){
 if(!rect)return;
 c.save();c.strokeStyle='#0adcf0';c.lineWidth=2.4;c.setLineDash([7,4]);c.strokeRect(rect.x,rect.y,rect.w,rect.h);c.setLineDash([]);
 for(const [x,y] of [[rect.x,rect.y],[rect.x+rect.w,rect.y],[rect.x+rect.w,rect.y+rect.h],[rect.x,rect.y+rect.h]]){
 c.fillStyle='#fff';c.strokeStyle='#048ea2';c.lineWidth=2;c.fillRect(x-6,y-6,12,12);c.strokeRect(x-6,y-6,12,12)
 }
 c.fillStyle='#08788c';c.font='bold 12px sans-serif';c.fillText('BÓNG CHÂN · KÉO / RESIZE',Math.max(4,rect.x+4),Math.max(16,rect.y-8));c.restore();
}
function wm42GroundHit(p,rect){
 if(!rect)return null;
 for(const [x,y,id] of [[rect.x,rect.y,'nw'],[rect.x+rect.w,rect.y,'ne'],[rect.x+rect.w,rect.y+rect.h,'se'],[rect.x,rect.y+rect.h,'sw']])if(Math.hypot(p.x-x,p.y-y)<17)return id;
 if(p.x>=rect.x&&p.x<=rect.x+rect.w&&p.y>=rect.y&&p.y<=rect.y+rect.h)return 'move';
 return null;
}
function wm42DragGround(cfg,gesture,dx,dy,baseW,baseH){
 const src=wm38NormalizeGround(gesture.initial),sx=dx/Math.max(1,baseW)*100,sy=dy/Math.max(1,baseH)*100;
 let x=src.x,y=src.y,w=src.width,h=src.height;
 if(gesture.type==='move'){x+=sx;y+=sy}
 else{
  if(gesture.type.includes('w')){x+=sx;w-=sx}else w+=sx;
  if(gesture.type.includes('n')){y+=sy;h-=sy}else h+=sy;
  if(w<3){if(gesture.type.includes('w'))x-=3-w;w=3}
  if(h<1){if(gesture.type.includes('n'))y-=1-h;h=1}
 }
 return wm38NormalizeGround({...src,x,y,width:w,height:h});
}
function wm38InitGroundEditor(){
 const css=document.createElement('style');css.textContent=`
 .wm38-ground-controls{display:flex;flex-direction:column;gap:10px;padding:13px;background:#f0ebe3;color:#203449;border-radius:10px;font-size:12px}
 .wm38-ground-controls>strong{font-size:13px}.wm38-ground-note{margin:0;color:#53687c;line-height:1.55;font-size:11px}
 .wm42-enable{display:flex;align-items:center;gap:8px;font-weight:700}.wm42-enable input{accent-color:#c18b55}
 .wm42-colors{display:grid;grid-template-columns:1fr 1fr;gap:10px}.wm42-colors label{font-size:11px;font-weight:700}
 .wm42-picker{display:flex;align-items:center;gap:4px;margin-top:5px;padding:6px;background:#fff;border:1px solid #d7d2cc;border-radius:7px}
 .wm42-picker input[type=color]{width:38px;height:32px;flex-shrink:0;padding:2px;border:1px solid #d3d8e1;border-radius:5px;background:#fff;cursor:pointer}
 .wm42-picker input[type=number]{width:42px;min-width:0;flex:1;padding:5px;border:1px solid #d3d8e1;border-radius:4px;font-size:12px}
 .wm42-picker span{font-size:9px;white-space:nowrap;color:#64768a}
 .wm42-ground-hint{font-size:11px;color:#3e6473;background:#d9e9ea;border-radius:6px;padding:8px;line-height:1.45}
 .wm38-save{background:#243e5d;color:#fff;border-radius:7px;border:0;padding:10px;font-weight:700;cursor:pointer}
 .wm38-sort-row{display:grid;grid-template-columns:1fr 1fr;align-items:center;gap:8px;font-size:11px}.wm38-sort-row input{width:90px;padding:7px;border:1px solid #c9cbd0;border-radius:6px}
 .wm38-house-foot{font-size:11px;color:#64788e}
 `;document.head.append(css);
 const tabs=document.querySelector('.house-editor-tabs'),lightSection=$('lightFieldsSection');
 if(tabs&&lightSection){
  const tab=document.createElement('button');tab.id='wm38GroundTab';tab.type='button';tab.textContent='▰ Bóng chân';tabs.append(tab);
  const section=document.createElement('div');section.id='wm38HouseControls';section.className='house-editor-section';section.hidden=true;
  const controls=wm38GroundControls('wm38House');section.append(controls);
  const sort=document.createElement('label');sort.className='wm38-sort-row';sort.innerHTML='<span>📍 Sort Y của House (%)</span><input id="wm38HouseSort" type="number" min="0" max="100" step="0.5" value="100">';section.append(sort);
  const save=document.createElement('button');save.className='wm38-save';save.type='button';save.textContent='✓ Lưu bóng chân & Sort Layer';section.append(save);
  lightSection.after(section);
  tab.onclick=()=>{switchHouseEditorMode('ground');document.querySelector('.mask-right').scrollTop=0};
  const previous=updateMaskHouseSelect;updateMaskHouseSelect=function(value){previous(value);wm38LoadHouseControls()};
  const change=()=>{maskEditGround=wm38ControlsRead(controls);renderMaskCanvas()};
  controls.addEventListener('input',change);controls.addEventListener('change',change);
  save.onclick=()=>{
   maskEditGround=wm38ControlsRead(controls);const id=maskHouseId,item=getHouse(id);if(!item)return;
   const pct=Number($('wm38HouseSort').value);if(!Number.isFinite(pct)||pct<0||pct>100){alert('Sort Y phải trong khoảng 0–100%.');return}
   ASSET_MANIFEST.assetSortY??={};ASSET_MANIFEST.assetSortY[wm45HouseSortKey(id,item.level)]=pct/100;
   saveMaskFromForm();if(typeof wm29AssetLocalPersist==='function')wm29AssetLocalPersist();requestDraw();notify('Đã lưu bóng chân House '+id);
  };
 }
 const details=document.querySelector('.asset-settings-details');
 if(details){
  const block=document.createElement('section');block.id='wm38DecoBlock';block.hidden=true;block.className='wm38-deco-ground-block';block.style.marginTop='15px';
  const controls=wm38GroundControls('wm38Deco');block.append(controls);
  const dragToggle=document.createElement('button');dragToggle.id='wm42DecoGroundDrag';dragToggle.type='button';dragToggle.textContent='✥ Kéo bóng trên ảnh preview';dragToggle.className='wm38-save';block.append(dragToggle);
  const hint=document.createElement('p');hint.className='wm38-house-foot';hint.textContent='Chọn Level 1–5, bật chế độ kéo bóng rồi kéo trực tiếp trên ảnh. Bấm Lưu toàn bộ cấu hình Asset để lưu các level.';block.append(hint);
  details.append(block);
  let active=false;const setActive=value=>{active=!!value;window.wm42DecoGroundDragActive=active;dragToggle.style.background=active?'#16828b':'#243e5d';dragToggle.textContent=active?'✓ Đang kéo bóng (bấm để tắt)':'✥ Kéo bóng trên ảnh preview';drawAssetSettingsPreview()};
  dragToggle.onclick=()=>setActive(!active);
  const oldOpen=openAssetSettings;openAssetSettings=function(category,record,level){wm38DecoPending={};setActive(false);oldOpen(category,record,level);block.hidden=category!=='Deco';if(category==='Deco')wm38LoadDecoControls()};
  const oldSelect=assetSettingsSelectVariant;assetSettingsSelectVariant=function(next){oldSelect(next);if(assetSettingState.category==='Deco')wm38LoadDecoControls()};
  const change=()=>{wm38DecoDraft=wm38ControlsRead(controls);const key=wm38CurrentDecoKey();if(key)wm38DecoPending[key]={...wm38DecoDraft};drawAssetSettingsPreview()};
  controls.addEventListener('input',change);controls.addEventListener('change',change);
  $('assetSortApply').addEventListener('click',()=>{
   if(assetSettingState.category!=='Deco')return;
   const key=wm38CurrentDecoKey();if(!key)return;
   WM29.asset??={};WM29.asset.groundShadows??={};wm38DecoPending[key]=wm38ControlsRead(controls);
   Object.assign(WM29.asset.groundShadows,wm38DecoPending);
   wm29AssetLocalPersist();requestDraw();
  },true);
  const canvas=$('assetSortCanvas');let gesture=null;
  canvas.addEventListener('pointerdown',e=>{
   if(!window.wm42DecoGroundDragActive||assetSettingState.category!=='Deco'||!assetSettingState.rect||!wm38DecoDraft?.enabled)return;
   const b=canvas.getBoundingClientRect(),p={x:(e.clientX-b.left)*canvas.width/b.width,y:(e.clientY-b.top)*canvas.height/b.height};
   const r=assetSettingState.rect,box=wm42GroundBox(r.x,r.y,r.width,r.height,wm38DecoDraft),type=wm42GroundHit(p,box);
   if(!type)return;gesture={type,start:p,initial:{...wm38DecoDraft}};canvas.setPointerCapture(e.pointerId);e.preventDefault();e.stopImmediatePropagation();
  },true);
  canvas.addEventListener('pointermove',e=>{
   if(!gesture)return;
   const b=canvas.getBoundingClientRect(),p={x:(e.clientX-b.left)*canvas.width/b.width,y:(e.clientY-b.top)*canvas.height/b.height},r=assetSettingState.rect;
   if(!r)return;wm38DecoDraft=wm42DragGround(wm38DecoDraft,gesture,p.x-gesture.start.x,p.y-gesture.start.y,r.width,r.height);
   wm38SetControls(controls,wm38DecoDraft);const key=wm38CurrentDecoKey();if(key)wm38DecoPending[key]={...wm38DecoDraft};drawAssetSettingsPreview();e.preventDefault();e.stopImmediatePropagation();
  },true);
  const end=()=>{gesture=null};canvas.addEventListener('pointerup',end,true);canvas.addEventListener('pointercancel',end,true);canvas.addEventListener('lostpointercapture',end,true);
 }
}
let wm38DecoDraft=null,wm38DecoPending={};
function wm38CurrentDecoKey(){const record=assetSettingState.sourceRecord;if(!record)return null;return wm38DecoShadowKey({group:record.group,assetId:record.id},assetSettingState.level)}
function wm38LoadDecoControls(){const el=$('wm38DecoBlock');if(!el||assetSettingState.category!=='Deco')return;
 const key=wm38CurrentDecoKey();wm38DecoDraft=wm38NormalizeGround(wm38DecoPending[key]||WM29.asset?.groundShadows?.[key]);
 wm38SetControls(el.querySelector('.wm38-ground-controls'),wm38DecoDraft);drawAssetSettingsPreview();
}
function wm38LoadHouseControls(){const el=$('wm38HouseControls');if(!el||!maskHouseId)return;
 maskEditGround=wm38NormalizeGround(houseRects.get(maskHouseId)?.groundShadow);wm38SetControls(el.querySelector('.wm38-ground-controls'),maskEditGround);
 const item=getHouse(maskHouseId);if(item)$('wm38HouseSort').value=Math.round(assetSortY(wm45HouseSortKey(item.id,item.level),1)*1000)/10;
}
// House draggable rectangle (pointer in the editor canvas) like the Night Light interaction.
let wm42HouseGroundGesture=null;
function wm42HouseGroundStart(e){
 if(!maskEditGround?.enabled||!maskGeometry?.layout)return;
 const p=maskPointerAt(e),lay=maskGeometry.layout,box=wm42GroundBox(lay.x,lay.y,lay.w,lay.h,maskEditGround),type=wm42GroundHit(p,box);
 if(!type)return;
 wm42HouseGroundGesture={type,start:p,initial:{...maskEditGround}};
 $('maskCanvas').setPointerCapture(e.pointerId);e.preventDefault();
}
function wm42HouseGroundMove(e){
 if(!wm42HouseGroundGesture||!maskGeometry?.layout)return;
 const p=maskPointerAt(e),lay=maskGeometry.layout,g=wm42HouseGroundGesture;
 maskEditGround=wm42DragGround(maskEditGround,g,p.x-g.start.x,p.y-g.start.y,lay.w,lay.h);
 wm38SetControls(document.querySelector('#wm38HouseControls .wm38-ground-controls'),maskEditGround);renderMaskCanvas();e.preventDefault();
}
function wm42HouseGroundEnd(){wm42HouseGroundGesture=null}
wm38InitGroundEditor();
