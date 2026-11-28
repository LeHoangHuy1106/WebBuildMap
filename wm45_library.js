'use strict';
// UI folders are labels only; moving a card never changes its physical path or identity.
let wm45DecoFolder=null,wm45BuildKind='houses',wm45BuildLevel=null,wm45Drag=null,wm45Page=0;
let wm45DecoLevel='all';
let wm45DecoDragImage=null;
const wm45PageSize=24;
function wm45Groups(){WM29.asset.decoLibrary??={folders:{},membership:{}};return WM29.asset.decoLibrary;}
function wm45Decos(){return Object.values(ASSET_MANIFEST.decoGroups||{}).flat();}
function wm45LegacyDecoFolder(group){return group==='_flat'||/^Level_[1-5]$/.test(group)?'':`legacy:${group}`;}
function wm45DecoFolderOf(a){return wm45Groups().membership[a.assetId]??wm45LegacyDecoFolder(a.group);}
function wm45Folders(){const d=wm45Groups();const folders={...Object.fromEntries(wm45Decos().filter(a=>wm45LegacyDecoFolder(a.group)).map(a=>[wm45LegacyDecoFolder(a.group),a.group])),...d.folders};return {'':'Chưa phân nhóm',...folders};}
function wm45Btn(name,fn){const b=document.createElement('button');b.type='button';b.className='wm45-btn';b.textContent=name;b.onclick=fn;return b;}
function wm45Bar(...children){const d=document.createElement('div');d.className='wm45-bar';d.append(...children);return d;}
function wm45Commit(){wm29AssetLocalPersist();renderAssetBrowser();if(!$('decoModal').hidden){updateDecoGroupOptions();renderDecoAssets();}requestDraw();}
function wm45DragCard(card,data){
 card.draggable=true;
 card.ondragstart=e=>{
  wm45Drag=data;
  e.dataTransfer.setData('text/plain',JSON.stringify({kind:data.kind,id:data.id}));
  e.dataTransfer.effectAllowed='move';
  if(data.kind==='deco'&&data.path){
   e.dataTransfer.setData(DECO_MAP_DRAG_TYPE,data.id);
   e.dataTransfer.effectAllowed='copyMove';
   if(tool==='decorate'){
    // The map already renders the sprite at the drop point. Suppress the browser's card preview.
    if(!wm45DecoDragImage){
     wm45DecoDragImage=document.createElement('canvas');
     wm45DecoDragImage.width=wm45DecoDragImage.height=1;
     wm45DecoDragImage.style.cssText='position:fixed;top:0;left:0;pointer-events:none';
     wm45DecoDragImage.setAttribute('aria-hidden','true');
     document.body.append(wm45DecoDragImage);
    }
    e.dataTransfer.setDragImage(wm45DecoDragImage,0,0);
   }
  }
 };
 card.ondragend=()=>{wm45Drag=null;};
}
function wm45Drop(node,kind,fn){node.ondragover=e=>{if(wm45Drag?.kind===kind){e.preventDefault();node.classList.add('wm45-drag-over');e.dataTransfer.dropEffect='move';}};node.ondragleave=()=>node.classList.remove('wm45-drag-over');node.ondrop=e=>{e.preventDefault();node.classList.remove('wm45-drag-over');const d=wm45Drag;wm45Drag=null;if(d?.kind===kind)fn(d.id);};}
function wm45Select(options,current,fn){const s=document.createElement('select');for(const [v,t] of options)s.add(new Option(t,v));s.value=String(current);s.onchange=()=>fn(s.value);return s;}
function wm45Paged(target,items,build){const max=Math.max(0,Math.ceil(items.length/wm45PageSize)-1);wm45Page=Math.min(wm45Page,max);for(const row of items.slice(wm45Page*wm45PageSize,(wm45Page+1)*wm45PageSize))target.append(build(row));if(max){const label=document.createElement('span');label.textContent=`Trang ${wm45Page+1}/${max+1}`;const prev=wm45Btn('‹',()=>{wm45Page--;renderAssetBrowser()});const next=wm45Btn('›',()=>{wm45Page++;renderAssetBrowser()});prev.disabled=wm45Page===0;next.disabled=wm45Page===max;target.append(wm45Bar(prev,label,next));}}
function wm45MoveDeco(id,folder){if(!wm45Decos().some(a=>a.assetId===id))return;wm45Groups().membership[id]=folder;wm45Commit();}
function wm45FolderCard(name,count,open,dropKind,drop){const b=wm45Btn(`📁 ${name} · ${count}`,open);b.classList.add('wm45-folder');wm45Drop(b,dropKind,drop);return b;}
renderDecoAssetBrowser=function(target){
 const rows=wm45Decos().filter(a=>wm45DecoLevel==='all'||a.frames?.some(f=>String(f.level)===wm45DecoLevel));
 const folders=wm45Folders();if(wm45DecoFolder!==null&&!Object.hasOwn(folders,wm45DecoFolder))wm45DecoFolder=null;
 $('assetCount').textContent=`${rows.length} Deco · ${Object.keys(folders).length} thư mục`;const create=wm45Btn('+ Nhóm',()=>{const name=prompt('Tên nhóm Deco');if(!name?.trim())return;const k='folder_'+Date.now().toString(36)+Math.random().toString(36).slice(2,6);wm45Groups().folders[k]=name.trim();wm45Commit();});
 const levels=wm45Select([['all','Tất cả level'],...[1,2,3,4,5].map(l=>[l,'Level '+l])],wm45DecoLevel,v=>{wm45DecoLevel=v;wm45Page=0;renderAssetBrowser()});
 levels.setAttribute('aria-label','Level Deco');
 target.append(wm45Bar(wm45Btn('⌂ Deco',()=>{wm45DecoFolder=null;wm45Page=0;renderAssetBrowser()}),create,levels));
 if(!wm45Decos().length){const empty=document.createElement('div');empty.className='asset-placeholder';empty.textContent='Thêm PNG vào Deco/Level_1 đến Deco/Level_5, rồi bấm Làm mới thư viện.';target.append(empty);}
 if(wm45DecoFolder===null){for(const [id,name] of Object.entries(folders))target.append(wm45FolderCard(name,rows.filter(a=>wm45DecoFolderOf(a)===id).length,()=>{wm45DecoFolder=id;wm45Page=0;renderAssetBrowser()},'deco',aid=>wm45MoveDeco(aid,id)));return;}
 // Drop destinations remain visible inside a folder, so dragging needs no navigation mid-drag.
 const destinations=document.createElement('div');destinations.className='wm45-drop-strip';for(const [id,name] of Object.entries(folders)){const b=wm45Btn('📁 '+name,()=>{wm45DecoFolder=id;wm45Page=0;renderAssetBrowser()});wm45Drop(b,'deco',aid=>wm45MoveDeco(aid,id));destinations.append(b);}target.append(destinations);
 const heading=document.createElement('div');heading.className='wm45-bar';heading.textContent=folders[wm45DecoFolder];target.append(heading);
 const listed=rows.filter(a=>wm45DecoFolderOf(a)===wm45DecoFolder);
 wm45Paged(target,listed,row=>{
  const frames=(row.frames||[]).filter(f=>wm45DecoLevel==='all'||String(f.level)===wm45DecoLevel);
  const frame=frames[0],card=spriteCard({...row,path:frame?.path||row.path,level:frame?.level},'Deco');
  card.querySelector('.asset-badge').textContent=frames.length===1&&frame.level?'Level '+frame.level:frames.length+' PNG';
  if(frames.length>1){const strip=document.createElement('div');strip.className='wm45-frame-strip';for(const f of frames){const im=document.createElement('img');im.src=f.path;im.loading='lazy';im.title='Level '+(f.level||'?');strip.append(im);}card.append(strip);}
  const s=wm45Select(Object.entries(folders),wm45DecoFolderOf(row),v=>wm45MoveDeco(row.assetId,v));s.title='Chuyển nhóm Deco';s.onclick=e=>e.stopPropagation();card.append(s);
  for(const image of card.querySelectorAll('img'))image.draggable=false;
  card.title='Trong chế độ Trang trí, kéo Deco lên ô trên bản đồ để đặt.';
  wm45DragCard(card,{kind:'deco',id:row.assetId,group:row.group,assetId:row.id,path:frame?.path||row.path});return card;
 });
};
function wm45MoveConstruction(id,lev){const row=['houses','doors'].flatMap(k=>ASSET_MANIFEST.constructionAssets[k]||[]).find(a=>a.assetId===id);if(!row)return;WM29.asset.constructionLevels??={};WM29.asset.constructionLevels[id]=Number(lev);row.level=Number(lev);loadConstructionRegistry(ASSET_MANIFEST);wm45Commit();}
const wm45OldConstructionBrowser=renderConstructionAssetsBrowser;
renderConstructionAssetsBrowser=function(target){
 const kind=wm45BuildKind,all=constructionRegistry[kind]||[];$('assetCount').textContent=`House ${constructionRegistry.houses.length} · Door ${constructionRegistry.doors.length}`;
 const a=wm45Btn('🏠 Houses',()=>{wm45BuildKind='houses';wm45BuildLevel=null;wm45Page=0;renderAssetBrowser()});const b=wm45Btn('🚪 Doors',()=>{wm45BuildKind='doors';wm45BuildLevel=null;wm45Page=0;renderAssetBrowser()});target.append(wm45Bar(a,b,wm45Btn('⌂ Level',()=>{wm45BuildLevel=null;wm45Page=0;renderAssetBrowser()})));
 if(wm45BuildLevel===null){for(let l=0;l<=5;l++)target.append(wm45FolderCard(l?'Level '+l:'Chưa phân loại',all.filter(x=>x.level===l).length,()=>{wm45BuildLevel=l;wm45Page=0;renderAssetBrowser()},kind,id=>wm45MoveConstruction(id,l)));return;}
 const strip=document.createElement('div');strip.className='wm45-drop-strip';for(let l=0;l<=5;l++){const d=wm45Btn(l?'L'+l:'Chưa gán',()=>{wm45BuildLevel=l;wm45Page=0;renderAssetBrowser()});wm45Drop(d,kind,id=>wm45MoveConstruction(id,l));strip.append(d);}target.append(strip);
 wm45Paged(target,all.filter(x=>x.level===wm45BuildLevel),row=>{const card=document.createElement('div');card.className='asset-generic-card construction-asset-card';const im=document.createElement('img');im.src=row.path;im.loading='lazy';const title=document.createElement('strong');title.textContent=row.sourceId||row.id;const meta=document.createElement('small');meta.textContent=`Nguồn L${row.sourceLevel??row.level} · Nhóm L${row.level}`;card.append(im,title,meta);
 if(kind==='houses')card.append(wm45Btn('⚙ Setting House',()=>openMaskEditor(row.id,row.level)));else card.append(assetSettingsButton(`Constructions/Level_${row.sourceLevel??row.level}/ClosedDoors`,{...row,id:row.sourceId||row.id}));card.append(wm45Select(Array.from({length:6},(_,l)=>[l,l?'Level '+l:'Chưa phân loại']),row.level,v=>wm45MoveConstruction(row.assetId,v)));wm45DragCard(card,{kind,id:row.assetId});return card;});
};
// Replace the old physical-group dropdown when picking Deco for a map tile.
updateDecoGroupOptions=function(){const s=$('decoGroup'),prev=s.value;s.replaceChildren(new Option('Chọn thư mục…','__none'));for(const [id,name] of Object.entries(wm45Folders()))s.add(new Option(name+' · '+wm45Decos().filter(a=>wm45DecoFolderOf(a)===id).length,id));s.value=[...s.options].some(o=>o.value===prev)?prev:'__none';};
renderDecoAssets=function(){
 const target=$('decoSpriteList'),group=$('decoGroup').value,filter=$('wm29DecoFilter').value;
 target.replaceChildren();
 for(const asset of wm45Decos()){
  if(wm45DecoFolderOf(asset)!==group)continue;
  for(const frame of asset.frames||[]){
   if(filter!=='all'&&String(frame.level)!==filter)continue;
   const b=document.createElement('button');b.type='button';b.className='deco-sprite';
   const im=document.createElement('img');im.src=frame.path;im.loading='lazy';
   const text=document.createElement('small');text.textContent=asset.id+' · L'+(frame.level||'?');
   b.append(im,text);b.onclick=()=>addDecoFromAsset({...asset,path:frame.path});target.append(b);
  }
 }
 if(!target.childElementCount){
  const hint=document.createElement('small');hint.className='deco-empty';
  hint.textContent=group==='__none'?'Chọn nhóm Deco.':'Không có sprite khớp bộ lọc.';
  target.append(hint);
 }
};
const wm45OldRender=renderAssetBrowser;renderAssetBrowser=function(...args){wm45OldRender(...args);if(assetCategory==='deco'){for(const id of ['wm29AssetGroupWrap','wm29AssetFrameLevelWrap'])if($(id))$(id).hidden=true;}if(assetCategory==='constructions')$('assetLevelWrap').hidden=true;};
const wm45Styles=document.createElement('style');wm45Styles.textContent=`.wm45-bar,.wm45-drop-strip{grid-column:1/-1;display:flex;gap:6px;flex-wrap:wrap;align-items:center;padding:6px}.wm45-btn,.wm45-folder{background:#28415e;color:#f4e7d1;border:1px solid #5a7697;border-radius:7px;padding:9px;font-size:12px;font-weight:bold;cursor:pointer}.wm45-folder{text-align:left;min-height:64px}.wm45-drag-over{outline:3px solid #efbe79;background:#385f79}.wm45-frame-strip{display:flex;gap:2px;max-width:100%;margin:5px 0}.wm45-frame-strip img{min-width:0;width:19%;height:35px;object-fit:contain}.asset-generic-card select{width:100%;margin-top:5px}.wm45-public .sidebar,.wm45-public .wm30-menubar,.wm45-public .library-switch,.wm45-public .wm30-map-level,.wm45-public .wm30-house-context,.wm45-public .wm30-active-hint,.wm45-public #simToggle,.wm45-public .map-edit-inspector,.wm45-public .toolsbar,.wm45-public .canvas-help{display:none!important}.wm45-public .sim-panel{display:block!important}.wm45-public .inspector{display:block!important}.wm45-public .wm30-map-title input{pointer-events:none}.wm45-public .status{pointer-events:none}`;document.head.append(wm45Styles);
async function wm45StartView(){document.body.classList.add('wm45-public');setLibraryView('materials');$('mapName').readOnly=true;await window.wm45Ready;setTool('pan');showGrid=false;fitMap();if(map.size){toggleSimulation(true);if(!simMode)notify('Map chưa hợp lệ để mô phỏng.');}else{const msg=document.createElement('div');msg.style.cssText='position:absolute;top:16px;left:16px;padding:12px;background:#fff;color:#34445c;border-radius:8px;max-width:85%;pointer-events:none';msg.textContent='Chưa có map đã lưu. Editor cần Save Map trước khi deploy.';viewport.append(msg);}document.addEventListener('keydown',e=>{if(!e.target.matches('input,select,textarea')&&!['Escape','Tab'].includes(e.key)){e.stopImmediatePropagation();e.preventDefault();}},true);document.querySelectorAll('.sim-panel input,.sim-panel select,.sim-panel button').forEach(el=>{if(el.id==='simNetwork'&&el.closest('label'))el.closest('label').hidden=true;});}
window.wm45Ready?.then(()=>{if(!window.WM45_VIEW)renderAssetBrowser();});
