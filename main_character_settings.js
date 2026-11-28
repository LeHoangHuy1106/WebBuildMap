'use strict';
// v48: Main Character config is an Asset_setup property, never written to a PNG.
// The same file IDs are used in editor, game and public /view.
const wm48Groups=[
 ['walk_up','↑ Đi lên · nhìn từ sau'],
 ['walk_down','↓ Đi xuống · nhìn phía trước'],
 ['walk_right','→ Đi phải · trái tự lật ảnh'],
 ['idle_down','● Đứng yên · nhìn trước'],
 ['idle_up','● Đứng yên · nhìn sau'],
 ['idle_right','● Đứng yên · nhìn phải'],
 ['idle_left','● Đứng yên · nhìn trái']
];
const wm48MainModal={character:null,images:new Map(),previewMode:'walk_down',frameCursor:0,dragging:false,rect:null,elapsed:0};
function wm48MainKey(char){return 'MainCharacters/'+char.id;}
function wm48Clamp(value,min,max,fallback){const n=Number(value);return Number.isFinite(n)?Math.min(max,Math.max(min,n)):fallback;}
function wm48DefaultMain(char){
 const frames=char.frames||{},idle=char.idle||{};
 const list=v=>Array.isArray(v)?[...v]:v?[v]:[];
 return {frames:{up:list(frames.up),down:list(frames.down),right:list(frames.right)},
  idle:{down:list(idle.down),up:list(idle.up),right:list(idle.right),left:list(idle.left)},
  height:38,walkFps:8.5,idleFps:1,sortY:.97,speed:82,shadow:{enabled:true,opacity:.74,width:.84}};
}
function wm48WalkFrames(char,direction,walk,sideIdle){
 // The original side walk has only stride poses. Reuse the grounded pose
 // between strides while keeping each PNG in its original settings group.
 const passing=sideIdle?.[0];
 const original=char.frames?.right;
 if(char.id!=='main'||direction!=='right'||!passing||walk.length!==5||
    !original||!walk.every(frame=>original.includes(frame))||walk.includes(passing))return walk;
 return [walk[0],walk[1],passing,walk[2],walk[3],walk[4],passing];
}
function wm48MirroredFacing(facing){return facing==='left'||facing.endsWith('_left');}
function wm48WalkFacing(facing){return wm48MirroredFacing(facing)?facing.replace(/left$/,'right'):facing;}
// A running local server may still have the older scanner loaded in memory.
const wm48MainDiagonalFiles=Object.fromEntries(['up_right','down_right'].map(direction=>[
 direction,[1,2,3,4].map(i=>'Asset/Sprites/MainCharacters/main/diagonal/'+direction+'_'+i+'.png')
]));
const wm48MainDiagonalCache=new WeakMap();
function wm48DiagonalTracks(char){
 if(char.id!=='main')return char.diagonal||{};
 if(!wm48MainDiagonalCache.has(char)){
  const tracks=char.diagonal||wm48MainDiagonalFiles;
  wm48MainDiagonalCache.set(char,Object.fromEntries(Object.entries(tracks).map(([direction,paths])=>[
   direction,paths.map(path=>path.startsWith('Asset/Sprites/MainCharacters/main/diagonal/')?path+'?scale=2':path)
  ])));
 }
 return wm48MainDiagonalCache.get(char);
}
function wm48WalkIndex(step,trackLength,diagonal){
 return Math.floor(step*(diagonal?trackLength/6:1))%Math.max(1,trackLength);
}
const wm48StyledMainFrames=new WeakMap();
function wm48DrawMainArt(g,img,x,y,width,height,appearance=null){
 const art=appearance&&typeof mainLookBitmap==='function'?mainLookBitmap(img,appearance):img;
 let styled=wm48StyledMainFrames.get(art);
 if(!styled){
  const w=img.naturalWidth,h=img.naturalHeight;
  const radius=Math.max(1,h*.007);
  const padding=Math.ceil(radius+1);
  const canvas=document.createElement('canvas');
  canvas.width=w+2*padding;
  canvas.height=h+2*padding;
  const brush=canvas.getContext('2d');
  for(let side=0;side<8;side++){
   const angle=side*Math.PI/4;
   brush.drawImage(art,padding+Math.cos(angle)*radius,padding+Math.sin(angle)*radius);
  }
  brush.globalCompositeOperation='source-in';
  brush.fillStyle='rgba(56,36,26,.72)';
  brush.fillRect(0,0,canvas.width,canvas.height);
  brush.globalCompositeOperation='source-over';
  brush.filter='contrast(1.10) saturate(1.04)';
  brush.drawImage(art,padding,padding);
  styled={canvas,padding};
  wm48StyledMainFrames.set(art,styled);
 }
 const offsetX=styled.padding*width/img.naturalWidth;
 const offsetY=styled.padding*height/img.naturalHeight;
 g.drawImage(styled.canvas,x-offsetX,y-offsetY,width+2*offsetX,height+2*offsetY);
}
function wm48SavedToLive(char,path){
 const fileList=char.files||[],orig=char.sourceFiles||fileList;
 let index=orig.indexOf(path);if(index<0)index=fileList.indexOf(path);
 return index>=0?fileList[index]:null;
}
function wm48LiveToSaved(char,path){
 const fileList=char.files||[],orig=char.sourceFiles||fileList;
 const index=fileList.indexOf(path);
 return index>=0?(orig[index]||path):path;
}
function wm48SettingsFor(char){
 const fallback=wm48DefaultMain(char);
 const stored=WM29?.asset?.mainCharacterSettings?.[wm48MainKey(char)];
 if(!stored||typeof stored!=='object')return fallback;
 const remap=(value,base)=>{
  if(!Array.isArray(value))return base;
  const resolved=value.map(p=>wm48SavedToLive(char,p)).filter(Boolean);
  return resolved.length?resolved:base;
 };
 return {frames:{
  up:remap(stored.frames?.up,fallback.frames.up),
  down:remap(stored.frames?.down,fallback.frames.down),
  right:remap(stored.frames?.right,fallback.frames.right)},
  idle:{down:remap(stored.idle?.down,fallback.idle.down),up:remap(stored.idle?.up,fallback.idle.up),
        right:remap(stored.idle?.right,fallback.idle.right),left:remap(stored.idle?.left,fallback.idle.left)},
  height:wm48Clamp(stored.height,18,90,38),walkFps:wm48Clamp(stored.walkFps,1,24,8.5),
  idleFps:wm48Clamp(stored.idleFps,.2,8,1),sortY:wm48Clamp(stored.sortY,0,1,.97),
  speed:wm48Clamp(stored.speed,35,160,82),
  shadow:{enabled:stored.shadow?.enabled!==false,
    opacity:wm48Clamp(stored.shadow?.opacity ?? .74,0,1,.74),
    width:wm48Clamp(stored.shadow?.width ?? .84,.35,1.6,.84)}};
}
function wm48BuildMainModal(){
 if(document.getElementById('wm48MainModal'))return;
 const style=document.createElement('style');style.textContent=`
 #wm48MainModal[hidden]{display:none!important}
 #wm48MainModal{position:fixed;inset:0;z-index:7000;background:#091629e8;display:flex;align-items:center;justify-content:center;padding:14px}
 .wm48-main-panel{width:min(1060px,98vw);max-height:96vh;overflow-y:auto;background:#172943;color:#eaf2fb;border:1px solid #4e6580;border-radius:16px;box-shadow:0 16px 70px #020811b9}
 .wm48-main-head{display:flex;align-items:center;justify-content:space-between;padding:15px 20px;border-bottom:1px solid #435873;gap:10px}
 .wm48-main-head strong{font-size:18px}.wm48-main-head small{display:block;color:#a6bdd7;margin-top:5px}
 .wm48-main-content{display:grid;grid-template-columns:minmax(220px,340px) minmax(380px,1fr);gap:18px;padding:18px}
 .wm48-main-preview{position:sticky;top:0;align-self:start}.wm48-main-preview canvas{width:100%;max-width:340px;display:block;border:1px solid #526883;border-radius:10px;background:#14253a;touch-action:none;cursor:crosshair}
 .wm48-main-form{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin:14px 0}
 .wm48-main-form label{display:grid;gap:6px;font-size:12px;font-weight:650}
 .wm48-main-form input{width:100%;background:#233b58;border:1px solid #526780;color:#fff;padding:9px;border-radius:7px}
 .wm48-main-bin{min-height:88px;border:1px dashed #607891;border-radius:10px;background:#203852;padding:8px;margin-bottom:9px}
 .wm48-main-bin h4{margin:0 0 8px;font-size:12px;color:#f2d0a3}.wm48-main-list{display:flex;flex-wrap:wrap;gap:6px;min-height:39px}
 .wm48-main-card{border:1px solid #627d9c;background:#2d4b6a;border-radius:7px;padding:4px;cursor:grab;display:flex;flex-direction:column;align-items:center;width:62px}
 .wm48-main-card img{height:44px;width:48px;object-fit:contain}.wm48-main-card span{font-size:9px;overflow:hidden;max-width:54px;white-space:nowrap;text-overflow:ellipsis}
 .wm48-main-bin.over{outline:3px solid #edbd83}.wm48-main-card.dragging{opacity:.45}
 .wm48-main-actions{padding:12px 18px;position:sticky;bottom:0;background:#15253c;display:flex;gap:9px;justify-content:flex-end;border-top:1px solid #435873}
 .wm48-main-panel button{background:#2a4766;border:1px solid #66819d;border-radius:8px;padding:9px 12px;color:#fff;cursor:pointer;font-weight:700}
 .wm48-main-panel button.primary{background:#e8ba81;color:#30271e;border-color:#e8ba81}
 .wm48-main-hint{color:#aec2d9;font-size:11px;line-height:1.6}
 .wm49-shadow-controls{border:1px solid #526983;border-radius:10px;padding:12px;background:#213952;display:grid;gap:10px}
 .wm49-shadow-controls strong{font-size:13px;color:#f0cc9a}
 .wm49-shadow-controls label{display:flex;align-items:center;gap:8px;font-size:12px}
 .wm49-shadow-controls label input[type=range]{flex:1;min-width:50px;accent-color:#ebbe84}
 .wm49-shadow-controls input[type=checkbox]{accent-color:#e9bd84}
 .wm49-shadow-controls output{min-width:40px;text-align:right}
 @media(max-width:780px){.wm48-main-content{display:block}.wm48-main-preview{position:static}.wm48-main-form{grid-template-columns:1fr 1fr}}
 `;document.head.append(style);
 const el=document.createElement('div');el.id='wm48MainModal';el.hidden=true;
 el.innerHTML=`<div class="wm48-main-panel" role="dialog" aria-modal="true" aria-label="Main Character Settings">
 <div class="wm48-main-head"><div><strong>⚙ Main Character Settings</strong><small id="wm48MainName"></small></div><button type="button" id="wm48MainClose">✕ Đóng</button></div>
 <div class="wm48-main-content"><div class="wm48-main-preview"><canvas width="340" height="330" id="wm48MainCanvas" aria-label="Xem animation, kéo đường Sort Y"></canvas>
 <p class="wm48-main-hint">Kéo chấm vàng trên preview để chỉnh <b>Sort Y</b>. Preview chạy animation thực tế. Đi trái tự lật các frame Right.</p>
 <div class="wm48-main-form">
 <label>Animation preview<select id="wm48MainPreview"><option value="walk_up">Đi lên</option><option value="walk_down">Đi xuống</option><option value="walk_right">Đi phải</option><option value="walk_left">Đi trái</option><option value="walk_up_right">Chéo lên phải</option><option value="walk_up_left">Chéo lên trái</option><option value="walk_down_right">Chéo xuống phải</option><option value="walk_down_left">Chéo xuống trái</option><option value="idle_down">Idle trước</option><option value="idle_up">Idle sau</option><option value="idle_right">Idle phải</option><option value="idle_left">Idle trái</option></select></label>
 <label>Chiều cao Main (px)<input type="number" id="wm48MainHeight" min="18" max="90" step="1"/></label>
 <label>FPS đi bộ<input type="number" id="wm48MainWalkFps" min="1" max="24" step="0.5"/></label>
 <label>FPS đứng yên<input type="number" id="wm48MainIdleFps" min="0.2" max="8" step="0.2"/></label>
 <label>Tốc độ đi (px/s)<input type="number" id="wm48MainSpeed" min="35" max="160" step="1"/></label>
 <label>Sort Y (0–100%)<input type="number" id="wm48MainSort" min="0" max="100" step="0.5"/></label>
 </div>
 <section class="wm49-shadow-controls"><strong>◼ Bóng nhân vật · không phân cấp Level</strong>
 <label><input id="wm49MainShadowEnabled" type="checkbox" checked/> Hiển thị bóng chân và bóng đổ</label>
 <label>Độ đậm bóng chân (%) <input id="wm49MainShadowOpacity" type="range" min="0" max="100" step="1" value="74"/><output id="wm49MainShadowOpacityValue">74%</output></label>
 <label>Chiều rộng bóng (%) <input id="wm49MainShadowWidth" type="range" min="35" max="160" step="5" value="84"/><output id="wm49MainShadowWidthValue">84%</output></label>
 <p class="wm48-main-hint">Bóng chân luôn bám mặt đất dưới Main. Bóng đổ theo sprite dùng thiết lập bóng chung của thế giới (như cư dân).</p>
 </section></div><div><p class="wm48-main-hint">Kéo PNG giữa các nhóm để đổi hướng hoặc thứ tự. Mỗi frame thuộc đúng một nhóm. Ít nhất một frame cho mỗi hướng; không tạo/cắt PNG mới.</p><div id="wm48MainBins"></div></div></div>
 <div class="wm48-main-actions"><button type="button" id="wm48MainReset">↺ Mặc định</button><button type="button" id="wm48MainSave" class="primary">✓ Lưu Setting Main</button></div></div>`;
 document.body.appendChild(el);
 $('wm48MainClose').onclick=wm48CloseMainSettings;
 $('wm48MainReset').onclick=()=>wm48RenderMainSettings(wm48MainModal.character,wm48DefaultMain(wm48MainModal.character));
 $('wm48MainSave').onclick=wm48SaveMainSettings;
 $('wm48MainSort').addEventListener('input',()=>wm48DrawMainPreview());
 for(const id of ['wm49MainShadowEnabled','wm49MainShadowOpacity','wm49MainShadowWidth']){
  $(id).addEventListener('input',()=>{
   $('wm49MainShadowOpacityValue').textContent=$('wm49MainShadowOpacity').value+'%';
   $('wm49MainShadowWidthValue').textContent=$('wm49MainShadowWidth').value+'%';
   wm48DrawMainPreview();
  });
 }
 $('wm48MainPreview').addEventListener('change',()=>{wm48MainModal.elapsed=0;wm48DrawMainPreview()});
 for(const id of ['wm48MainWalkFps','wm48MainIdleFps','wm48MainHeight'])$(id).addEventListener('input',wm48DrawMainPreview);
 $('wm48MainCanvas').addEventListener('pointerdown',e=>{
  if(!wm48MainModal.rect)return;wm48MainModal.dragging=true;
  $('wm48MainCanvas').setPointerCapture?.(e.pointerId);wm48MoveSortPoint(e);
 });
 $('wm48MainCanvas').addEventListener('pointermove',e=>{if(wm48MainModal.dragging)wm48MoveSortPoint(e)});
 const up=()=>wm48MainModal.dragging=false;
 $('wm48MainCanvas').addEventListener('pointerup',up);
 $('wm48MainCanvas').addEventListener('pointercancel',up);
 let dragged=null;
 const bins=$('wm48MainBins');
 bins.addEventListener('dragstart',e=>{
  const card=e.target.closest?.('.wm48-main-card');if(!card)return;
  dragged=card;card.classList.add('dragging');e.dataTransfer.effectAllowed='move';e.dataTransfer.setData('text/plain',card.dataset.path);
 });
 bins.addEventListener('dragover',e=>{const bin=e.target.closest?.('.wm48-main-bin');if(!bin)return;e.preventDefault();bin.classList.add('over');e.dataTransfer.dropEffect='move';});
 bins.addEventListener('dragleave',e=>{const bin=e.target.closest?.('.wm48-main-bin');if(bin)bin.classList.remove('over')});
 bins.addEventListener('drop',e=>{
  const bin=e.target.closest?.('.wm48-main-bin');if(!bin)return;e.preventDefault();
  const card=dragged||[...bins.querySelectorAll('.wm48-main-card')].find(x=>x.dataset.path===e.dataTransfer.getData('text/plain'));
  if(!card)return;
  const before=e.target.closest?.('.wm48-main-card');
  const list=bin.querySelector('.wm48-main-list');
  if(before&&before!==card&&before.parentElement===list)list.insertBefore(card,before);else list.appendChild(card);
  bin.classList.remove('over');dragged=null;wm48DrawMainPreview();
 });
 bins.addEventListener('dragend',()=>{dragged=null;bins.querySelectorAll('.wm48-main-card').forEach(c=>c.classList.remove('dragging'));bins.querySelectorAll('.wm48-main-bin').forEach(b=>b.classList.remove('over'));});
 setInterval(()=>{if($('wm48MainModal').hidden)return;wm48MainModal.elapsed+=.08;wm48DrawMainPreview()},80);
}
function wm48MoveSortPoint(e){
 const canvas=$('wm48MainCanvas'),bounds=canvas.getBoundingClientRect(),r=wm48MainModal.rect;
 if(!r)return;
 const y=(e.clientY-bounds.top)*canvas.height/bounds.height;
 $('wm48MainSort').value=String(Math.round(wm48Clamp((y-r.y)/r.h,0,1,.97)*1000)/10);
 wm48DrawMainPreview();
}
function wm48OpenMainSettings(char){
 if(window.WM45_VIEW)return;
 wm48BuildMainModal();
 wm48RenderMainSettings(char,wm48SettingsFor(char));
 $('wm48MainModal').hidden=false;
}
function wm48CloseMainSettings(){if($('wm48MainModal'))$('wm48MainModal').hidden=true;}
function wm48RenderMainSettings(char,settings){
 const state=wm48MainModal;state.character=char;state.images.clear();state.elapsed=0;
 $('wm48MainName').textContent=(char.name||char.id)+' · Một bộ animation duy nhất · KHÔNG có Level';
 const opts={Height:settings.height,WalkFps:settings.walkFps,IdleFps:settings.idleFps,Sort:settings.sortY*100,Speed:settings.speed};
 for(const [name,value] of Object.entries(opts))$('wm48Main'+name).value=value;
 $('wm49MainShadowEnabled').checked=settings.shadow?.enabled!==false;
 $('wm49MainShadowOpacity').value=Math.round((settings.shadow?.opacity??.74)*100);
 $('wm49MainShadowWidth').value=Math.round((settings.shadow?.width??.84)*100);
 $('wm49MainShadowOpacityValue').textContent=$('wm49MainShadowOpacity').value+'%';
 $('wm49MainShadowWidthValue').textContent=$('wm49MainShadowWidth').value+'%';
 const bins=$('wm48MainBins');bins.replaceChildren();
 for(const [group,label]of wm48Groups){
  const section=document.createElement('section');section.className='wm48-main-bin';section.dataset.group=group;
  const title=document.createElement('h4');title.textContent=label;
  const list=document.createElement('div');list.className='wm48-main-list';section.append(title,list);bins.append(section);
  const [mode,dir]=group.split('_'),paths=mode==='walk'?settings.frames[dir]:settings.idle[dir];
  for(const path of paths||[]){
   const card=document.createElement('div');card.className='wm48-main-card';card.draggable=true;card.dataset.path=path;
   const img=document.createElement('img');img.src=path;img.alt='Frame';img.loading='lazy';
   const cap=document.createElement('span');cap.textContent=path.split('/').pop().split('?')[0];
   card.append(img,cap);list.append(card);
  }
 }
 const preview=$('wm48MainPreview');
 for(const option of preview.options){
  if(/^walk_(up|down)_(left|right)$/.test(option.value)){
   option.disabled=!wm48DiagonalTracks(char)[wm48WalkFacing(option.value.slice(5))]?.length;
  }
 }
 preview.value='walk_down';wm48DrawMainPreview();
}
function wm48GroupsFromDOM(){
 const m={};for(const el of $('wm48MainBins').querySelectorAll('.wm48-main-bin'))m[el.dataset.group]=[...el.querySelectorAll('.wm48-main-card')].map(card=>card.dataset.path);
 return m;
}
// Main has no asset Level; shadows are per character, with a grounded foot pivot.
function wm49PaintMainContactShadow(g,x,y,height,opacity=.74,width=.84){
 const alpha=wm48Clamp(opacity,0,1,.74),ww=wm48Clamp(width,.35,1.6,.84);
 if(alpha<=.001||height<=0)return;
 const rx=Math.max(2,height*ww*.46),ry=Math.max(1.5,height*.15);
 g.save();g.translate(x,y-height*.022);g.scale(rx,ry);
 const gradient=g.createRadialGradient(0,0,.04,0,0,1);
 gradient.addColorStop(0,`rgba(7,11,18,${(alpha*.94).toFixed(3)})`);
 gradient.addColorStop(.48,`rgba(7,11,18,${(alpha*.67).toFixed(3)})`);
 gradient.addColorStop(1,'rgba(7,11,18,0)');
 g.fillStyle=gradient;g.beginPath();g.arc(0,0,1,0,Math.PI*2);g.fill();g.restore();
}
function wm48DrawMainPreview(){
 const state=wm48MainModal,char=state.character;if(!char)return;
 const canvas=$('wm48MainCanvas'),g=canvas.getContext('2d'),w=canvas.width,h=canvas.height;
 g.clearRect(0,0,w,h);g.fillStyle='#1a2e45';g.fillRect(0,0,w,h);
 for(let y=0;y<h;y+=20)for(let x=0;x<w;x+=20)if((Math.floor(y/20)+Math.floor(x/20))%2===0){g.fillStyle='#25415b';g.fillRect(x,y,20,20)}
 const mode=$('wm48MainPreview').value||'walk_down',walking=mode.startsWith('walk_');
 const facing=mode.slice(5),mirrored=walking&&wm48MirroredFacing(facing);
 const direction=walking?wm48WalkFacing(facing):facing,mapped=walking?'walk_'+direction:mode;
 const groups=wm48GroupsFromDOM();
 const listed=groups[mapped]||[];
 const diagonal=walking?wm48DiagonalTracks(char)[direction]:null;
 const paths=diagonal||(mapped==='walk_right'?wm48WalkFrames(char,'right',listed,groups.idle_right):listed);
 const fps=wm48Clamp($('wm48Main'+(mode.startsWith('walk_')?'WalkFps':'IdleFps')).value,.2,24,8.5);
 const path=paths[wm48WalkIndex(state.elapsed*fps,paths.length,!!diagonal)];
 const H=wm48Clamp($('wm48MainHeight').value,18,90,38)*2.3;
 const rect={x:w/2-75,y:h/2-H/2,w:150,h:H};state.rect=rect;
 if(path){let img=state.images.get(path);
  if(!img){img=new Image();img.onload=()=>{if(!document.getElementById('wm48MainModal').hidden)wm48DrawMainPreview()};img.src=path;state.images.set(path,img)}
  if(img.complete&&img.naturalWidth){const dw=H*img.naturalWidth/img.naturalHeight,dx=(w-dw)/2,dy=(h-H)/2;
   rect.x=dx;rect.y=dy;rect.w=dw;rect.h=H;
   if($('wm49MainShadowEnabled').checked)wm49PaintMainContactShadow(g,w/2,dy+H,H,
      Number($('wm49MainShadowOpacity').value)/100,Number($('wm49MainShadowWidth').value)/100);
   g.save();if(mirrored){g.translate(w/2,0);g.scale(-1,1);g.translate(-w/2,0)}g.imageSmoothingEnabled=true;wm48DrawMainArt(g,img,dx,dy,dw,H);g.restore();
  }
 }
 const sort=wm48Clamp($('wm48MainSort').value/100,0,1,.97),yy=rect.y+rect.h*sort;
 g.setLineDash([6,4]);g.strokeStyle='#f3c27f';g.lineWidth=2;g.beginPath();g.moveTo(rect.x-12,yy);g.lineTo(rect.x+rect.w+12,yy);g.stroke();g.setLineDash([]);
 g.fillStyle='#ffd283';g.beginPath();g.arc(w/2,yy,7,0,Math.PI*2);g.fill();g.fillStyle='white';g.font='12px Arial';g.fillText('Sort Y '+Math.round(sort*100)+'%',10,h-10);
}
function wm48SaveMainSettings(){
 const char=wm48MainModal.character,m=wm48GroupsFromDOM();if(!char)return;
 if(wm48Groups.some(([group])=>!m[group]?.length)){alert('Mỗi hướng đi và mỗi hướng idle cần ít nhất 1 frame.');return;}
 const all=wm48Groups.flatMap(([group])=>m[group]);
 if(all.length!==(char.files||[]).length||new Set(all).size!==all.length||all.some(path=>!(char.files||[]).includes(path))){alert('Phải gán đúng một lần tất cả PNG vào các nhóm, không để thiếu hoặc trùng frame.');return;}
 const height=wm48Clamp($('wm48MainHeight').value,18,90,NaN),walkFps=wm48Clamp($('wm48MainWalkFps').value,1,24,NaN),idleFps=wm48Clamp($('wm48MainIdleFps').value,.2,8,NaN),speed=wm48Clamp($('wm48MainSpeed').value,35,160,NaN),sortY=wm48Clamp($('wm48MainSort').value/100,0,1,NaN);
 if([height,walkFps,idleFps,speed,sortY].some(x=>!Number.isFinite(x))){alert('Các thông số Setting phải là số hợp lệ.');return;}
 const refs=group=>m[group].map(path=>wm48LiveToSaved(char,path));
 const value={frames:{up:refs('walk_up'),down:refs('walk_down'),right:refs('walk_right')},
  idle:{down:refs('idle_down'),up:refs('idle_up'),right:refs('idle_right'),left:refs('idle_left')},
  height,walkFps,idleFps,sortY,speed,
  shadow:{enabled:$('wm49MainShadowEnabled').checked,
    opacity:Number($('wm49MainShadowOpacity').value)/100,
    width:Number($('wm49MainShadowWidth').value)/100}};
 WM29.asset??={};WM29.asset.mainCharacterSettings??={};WM29.asset.mainCharacterSettings[wm48MainKey(char)]=value;
 if(WM29.asset.gamePreview?.characters)delete WM29.asset.gamePreview.characters[char.id];
 wm29AssetLocalPersist();
 // Settings are live for the active Main, with no need to reload the map.
 if(wm46Game.active&&wm46Game.character?.id===char.id){
  wm46Game.height=height;wm46Game.walkFps=walkFps;wm46Game.idleFps=idleFps;
  wm46Game.speed=speed;wm46Game.sortY=sortY;wm46Game.shadow={...value.shadow};wm46LoadCharacter(char);wm46Game.centerCamera();
  $('gameLiveHeight').value=height;$('gameLiveHeightLabel').textContent=height+' px';requestDraw();
 }
 wm48CloseMainSettings();notify('Đã lưu Main Character · '+char.id+' vào Asset Setup');
}
