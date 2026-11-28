'use strict';
// World Map Builder v29: one Asset_setup, multi-map / 5-level Map_setup, and separate House_setup.
// An HTTP editor_server.py is required to write Data/*.json. Without it, edits remain in
// localStorage; the three Save buttons download their respective canonical JSON as a fallback.
const WM29_KEY='tnvq_world_builder_v29_all';
const WM29_ASSET_KEY='tnvq_asset_setup_v29';
const WM29_HOUSE_KEY='tnvq_house_setup_v29';
const WM54_PLAY_DRAFT_KEY='khoi_nghiep_play_draft_v1';
const WM29_LEVELS=[1,2,3,4,5];
const WM29={activeLevel:4,activeId:null,maps:{},houses:{},asset:{},busy:false,server:false,ready:false,saveQueue:new Map()};
function wm29Clone(v){return JSON.parse(JSON.stringify(v))}
function wm29SavedTime(value){
 return Date.parse(value?.updatedAt||'')||0;
}
function wm29MergeRecords(disk={},draft={}){
 const merged={...disk};
 for(const [id,item] of Object.entries(draft)){
  if(!merged[id]||wm29SavedTime(item)>wm29SavedTime(merged[id]))merged[id]=item;
 }
 return merged;
}
function wm29MergeHouseSets(disk={},draft={}){
 const merged={...disk};
 for(const [id,group] of Object.entries(draft)){
  const original=disk[id];
  if(!original){merged[id]=group;continue;}
  const active=entry=>entry.versions?.[entry.activeVersion||'main'];
  const latest=wm29SavedTime(active(group))>wm29SavedTime(active(original))?group:original;
  merged[id]={...latest,versions:wm29MergeRecords(original.versions,group.versions)};
 }
 return merged;
}
function wm29Id(){return 'map_'+Date.now().toString(36)+'_'+Math.random().toString(36).slice(2,7)}
function wm29EmptyLayer(){return{tiles:[],decorations:[]}}
function wm29EmptyMap(id,name){return{id,name,format:'tnvq-map-v29',schemaVersion:5,tileSize:120,createdAt:new Date().toISOString(),updatedAt:new Date().toISOString(),generatedBounds:null,topology:[],levels:Object.fromEntries(WM29_LEVELS.map(i=>[String(i),wm29EmptyLayer()]))}}
function wm29Row(k,t){const [x,y]=k.split(',').map(Number);return{x,y,code:t.code,landType:Number(t.landType||0),builtLot:t.builtLot||undefined,rotation:t.rotation||0}}
function wm29Rows(){return[...map.entries()].map(([k,v])=>wm29Row(k,v)).sort((a,b)=>a.y-b.y||a.x-b.x)}
function wm29FramePath(tile,lev){
 if(supplementalTiles[tile.code])return supplementalTileArtCode(tile.code,lev);
 let suffix=String(tile.code).slice(-2);
 if(suffix==='14')suffix='05';
 if(suffix==='05'&&Number(tile.landType)===1)suffix='13';
 return String(lev-1)+suffix;
}
function wm29MainTopology(rows){
 return rows.map(row=>{
  const {x,y,code,landType,builtLot,rotation}=normalizeLandTile(row);
  return {x,y,code,landType,builtLot,rotation,...tileEconomyData(code,landType,builtLot)};
 });
}
function wm29Snap(persist=true){
 if(WM29.busy||!WM29.activeId)return;
 const entry=WM29.maps[WM29.activeId];if(!entry)return;
 const tiles=wm29Rows();entry.levels[WM29.activeLevel]={tiles,decorations:allDecorations()};
 entry.topology=wm29MainTopology(tiles);entry.name=$('mapName').value.trim()||entry.name;
 entry.generatedBounds=generatedBounds?{...generatedBounds}:null;
 entry.updatedAt=new Date().toISOString();
 wm29Reconcile(entry);
 if(persist)wm29LocalSave();
}
function wm29Reconcile(entry){
 const topology=entry.topology=wm29MainTopology(entry.topology||[]);
 for(const lev of WM29_LEVELS){
  const layer=entry.levels[lev]||(entry.levels[lev]=wm29EmptyLayer());
  layer.tiles=topology.map(tile=>({...tile,level:lev,artCode:wm29FramePath(tile,lev)}));
  const valid=new Set(topology.map(t=>key(t.x,t.y)));
  layer.decorations=(layer.decorations||[]).filter(o=>valid.has(key(o.tileX,o.tileY)));
 }
}
function wm29ReadTileDecoLevel(x,y,level){
 const id=key(x,y);
 if(level===WM29.activeLevel)return decorationsAt(id);
 const rows=WM29.maps[WM29.activeId]?.levels?.[level]?.decorations||[];
 return decoClone(rows.filter(item=>key(item.tileX,item.tileY)===id));
}
function wm29ApplyTileDecoLevels(change,reverse){
 const {x,y,levels}=change,id=key(x,y);
 if(!map.has(id))return;
 const entry=WM29.maps[WM29.activeId];
 for(const {level,before,after} of levels){
  const items=reverse?before:after;
  if(level===WM29.activeLevel){restoreDecorationsAt(id,items);continue;}
  const layer=entry.levels[level]||(entry.levels[level]=wm29EmptyLayer());
  layer.decorations=layer.decorations.filter(item=>key(item.tileX,item.tileY)!==id);
  layer.decorations.push(...decoClone(items));
 }
 clearDecoScatterPreview();
 if(typeof wm51ResetCache==='function')wm51ResetCache();
}
function wm29ShowLevel(lev,skipSnap=false){
 if(!WM29_LEVELS.includes(lev)||!WM29.activeId)return;
 if(!skipSnap)wm29Snap();WM29.busy=true;
 try{
  WM29.activeLevel=lev;const entry=WM29.maps[WM29.activeId];wm29Reconcile(entry);
  const layer=entry.levels[lev];map.clear();
  for(const t of layer.tiles)map.set(key(t.x,t.y),{code:t.code,artCode:t.artCode,level:lev,landType:t.landType,builtLot:t.builtLot,rotation:t.rotation||0});
  restoreAllDecorations(layer.decorations||[]);
  generatedBounds=entry.generatedBounds||null;
  wm29SyncTrafficLights(lev);
  $('mapName').value=entry.name;
  $('wm29MapLevel').value=String(lev);
  $('materialLevel').value=String(lev);
  $('materialLevel').dispatchEvent(new Event('change'));
  validationDirty=true;history.length=0;future.length=0;updateStats();updateConstructionCounters();requestDraw();
  $('saveStatus').textContent='Map '+entry.name+' · Level '+lev+' (đang chỉnh local)';
 }finally{WM29.busy=false}
 wm29LocalSave();
}
function wm29SyncTrafficLights(lev){
 const entries=ASSET_MANIFEST.trafficLevels?.[String(lev)]||[];
 for(const color of ['red','yellow','green']){
  const path=entries.find(row=>row.id.toLowerCase()==='traffic_light_'+color)?.path||ASSET_MANIFEST.trafficLights?.[color];
  if(path)LIGHT_SOURCES[color]=path;else delete LIGHT_SOURCES[color];
 }
 initTrafficLights();
}
function wm29LocalSave(){
 if(window.WM45_VIEW)return false;
 try{
  localStorage.setItem(WM29_KEY,JSON.stringify({schemaVersion:5,activeId:WM29.activeId,activeLevel:WM29.activeLevel,maps:WM29.maps}));
  localStorage.setItem(WM29_HOUSE_KEY,JSON.stringify({schemaVersion:5,houses:WM29.houses}));
  return true;
 }catch(e){console.warn('v29 local map storage failed',e);return false;}
}
function wm29CaptureHouse(persist=true){
 if(!WM29.activeId)return;
 const group=WM29.houses[WM29.activeId]||(WM29.houses[WM29.activeId]={activeVersion:'main',versions:{}});
 group.versions[group.activeVersion||'main']={id:group.activeVersion||'main',name:'Thiết lập nhà',
  buildings:[...constructionObjects.values()].map(wm29Clone),updatedAt:new Date().toISOString()};
 if(persist)wm29LocalSave();
 wm29RefreshHouseList();
}
function wm29RestoreHouse(){
 for(const [id,tile] of map)if(tile.builtLot)setConstructionGround(id,false);
 constructionObjects.clear();
 const config=WM29.houses[WM29.activeId];const v=config?.versions?.[config.activeVersion||'main'];
 if(v){
  for(const b of v.buildings||[]){
   const id=key(b.x,b.y),tile=map.get(id);
   if(tile?.code!=='305'||tile.landType!==1)continue;
   constructionObjects.set(id,wm44ResolveBuilding(wm29Clone(b)));
   setConstructionGround(id,true);
  }
 }
 refreshConstructionSettingsUI();updateConstructionCounters();requestDraw();wm29RefreshHouseList();
}
function wm29RefreshHouseList(){
 const sel=$('wm29HouseList');if(!sel)return;sel.replaceChildren();const config=WM29.houses[WM29.activeId];
 for(const row of Object.values(config?.versions||{}))sel.add(new Option(row.name||row.id,row.id));
 sel.value=config?.activeVersion||'';
}
function wm29NewHouse(){
 if(!WM29.activeId)return;wm29CaptureHouse();
 const name=prompt('Tên bộ House mới:','House Set '+((Object.keys(WM29.houses[WM29.activeId]?.versions||{}).length)+1));
 if(name===null)return;const group=WM29.houses[WM29.activeId]||(WM29.houses[WM29.activeId]={versions:{},activeVersion:'main'});
 const id='house_'+Date.now().toString(36);const source=group.versions[group.activeVersion];
 group.versions[id]={...wm29Clone(source||{buildings:[]}),id,name:name.trim()||'House mới'};
 group.activeVersion=id;wm29RestoreHouse();wm29LocalSave();notify('Đã tạo bộ nhà mới; Save House để lưu vào Data/');
}
function wm29SelectHouseVersion(id){const group=WM29.houses[WM29.activeId];if(!group?.versions?.[id]||group.activeVersion===id)return;wm29CaptureHouse();group.activeVersion=id;wm29RestoreHouse();wm29LocalSave();}
function wm29New(){
 if(WM29.activeId){wm29Snap();wm29CaptureHouse()}
 const name=prompt('Tên map mới:','Map '+(Object.keys(WM29.maps).length+1));if(name===null)return;
 const id=wm29Id();WM29.maps[id]=wm29EmptyMap(id,name.trim()||'Map mới');WM29.activeId=id;
 wm29SelectMap(id,false);wm29RefreshMapList();notify('Tạo map mới; chọn Save Map để ghi Data/Map_setup.json');
}
function wm29SelectMap(id,save=true){
 if(!WM29.maps[id])return;
 if(save&&id===WM29.activeId)return;
 if(save&&WM29.activeId&&WM29.activeId!==id){wm29Snap();wm29CaptureHouse()}
 WM29.activeId=id;
 WM29.busy=true;
 try{map.clear();decoObjects.clear()}finally{WM29.busy=false}
 wm29ShowLevel(WM29.activeLevel,true);
 wm29RestoreHouse();wm29LocalSave();
 $('wm29MapList').value=id;
}
function wm29RefreshMapList(){
 const box=$('wm29MapList');box.replaceChildren();
 for(const entry of Object.values(WM29.maps))box.add(new Option(entry.name+' · '+entry.topology.length+' ô',entry.id));
 box.value=WM29.activeId||'';
}
function wm29CanonicalMaps(){return{format:'tnvq-map-setup',schemaVersion:5,tileSize:120,
  description:'Maps by ID, with shared topology and five visual levels. Global simulation is in Asset_setup.json.',
  activeMapId:WM29.activeId,activeLevel:WM29.activeLevel,maps:wm29Clone(WM29.maps)}}
function wm29CanonicalHouses(){return{format:'tnvq-house-setup',schemaVersion:5,
  description:'Buildings placed on construction lots; shared per-asset House masks are in Asset_setup',
  activeMapId:WM29.activeId,houses:wm29Clone(WM29.houses)}}
function wm29AssetRecord(){
 const assets={};const put=(r,kind,extra={})=>{const id=r.assetId||kind+'_'+r.id;
  assets[id]={id,kind,name:r.id,path:r.sourcePath||r.path||r.sourceFiles?.[0]||r.files?.[0]||'',...extra};};
 for(const [group,list] of Object.entries(ASSET_MANIFEST.decoGroups||{}))for(const asset of list)put(asset,'Deco',{group,frames:(asset.frames||[]).map(f=>({id:f.id,path:f.sourcePath||f.path,level:f.level,order:f.order}))});
 for(const list of Object.values(ASSET_MANIFEST.roads||{}))for(const item of list)put(item,'Road',{level:item.level,code:item.code});
 for(const type of ['houses','doors','interiors'])for(const a of ASSET_MANIFEST.constructionAssets?.[type]||[])put(a,type,{level:a.level,industry:a.industry||null});
 for(const a of ASSET_MANIFEST.vehicles?.bikes||[])put(a,'Bike',{files:a.sourceFiles||a.files||[]});
 for(const a of ASSET_MANIFEST.vehicles?.cars||[])put(a,'Car',{files:a.sourceFiles||a.files||[]});
 for(const a of ASSET_MANIFEST.pedestrians||[])put(a,'Pedestrian',{files:a.sourceFiles||a.files||[]});
 for(const a of ASSET_MANIFEST.mainCharacters||[])put(a,'MainCharacter',{files:a.sourceFiles||a.files||[]});
 for(const list of Object.values(ASSET_MANIFEST.trafficLevels||{}))for(const a of list)put(a,'Traffic',{level:a.level});
 return assets;
}
function wm29CanonicalAsset(){
 const obj=WM29.asset;
 obj.format='tnvq-asset-setup';obj.schemaVersion=5;
 obj.assets??={};
 for(const [id,record] of Object.entries(wm29AssetRecord())){
  if(record.kind==='Deco'&&obj.assets[id]?.frames?.length){
   const paths=new Set(record.frames.map(frame=>frame.path));
   record.frames.push(...obj.assets[id].frames.filter(frame=>!paths.has(frame.path)));
  }
  obj.assets[id]={...obj.assets[id],...record};
 }
 obj.assetSortY=wm29Clone(ASSET_MANIFEST.assetSortY||{});
 obj.decoLights=wm29Clone(typeof decoLightConfigs!=='undefined'?decoLightConfigs:ASSET_MANIFEST.decoLights||{});
 obj.decoMesh=wm29Clone(typeof decoMeshConfigs!=='undefined'?decoMeshConfigs:ASSET_MANIFEST.decoMesh||{});
 obj.houseConfigs=Object.fromEntries(houseRects);
 obj.groundShadows=wm29Clone(WM29.asset?.groundShadows||{});
 obj.simulation=serializeSimulationSettings();
 delete obj.shadowSettings;
 obj.constructionSettings=wm29Clone(constructionSettings);
 obj.decoFrames??={};obj.vehicleFrames??={};obj.pedestrianFrames??={};
 obj.updatedAt=new Date().toISOString();return wm29Clone(obj);
}
function wm29CacheAsset(){
 const value=wm29CanonicalAsset();
 try{localStorage.setItem(WM29_ASSET_KEY,JSON.stringify({draft:true,value}))}catch(e){console.warn('v29 Asset storage failed',e)}
 return value;
}
function wm29AssetLocalPersist(){
 if(window.WM45_VIEW||!WM29.ready)return;
 const value=wm29CacheAsset();
 clearTimeout(wm29AssetLocalPersist.timer);
 if(WM29.server)wm29AssetLocalPersist.timer=setTimeout(()=>wm29Write('Asset_setup.json',value,true),450);
}
function wm29Write(name,value,silent=false){
 if(window.WM45_VIEW)return Promise.resolve(false);
 // Keep writes to each file ordered, including a manual save during autosave.
 const previous=WM29.saveQueue.get(name)||Promise.resolve();
 const writing=previous.then(()=>wm29Send(name,value,silent));
 WM29.saveQueue.set(name,writing);
 return writing;
}
async function wm29Send(name,value,silent){
 try{
  if(!WM29.server)throw Error('Builder đang mở ở chế độ file');
  const r=await fetch('/api/save-json',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({name,value})});
  if(!r.ok)throw Error((await r.json()).error||'HTTP '+r.status);
  if(!silent)notify('Đã lưu Data/'+name);
  return true;
 }catch(e){
  if(WM29.server){
   console.warn('Không ghi được Data/'+name,e);
   $('saveStatus').textContent='Không ghi được Data/'+name+' · kiểm tra quyền ghi';
  }
  if(!silent){
   download(name,JSON.stringify(value,null,2)+'\n');
   notify('Đã tải '+name+' để lưu dự phòng');
  }
  return false;
 }
}
function wm29FlushDraft(){
 wm29Snap(false);
 wm29CaptureHouse(false);
 return wm29LocalSave();
}
async function wm29SaveWorld(silent=false){
 if(!WM29.ready||WM29.busy||window.WM45_VIEW)return;
 clearTimeout(wm29InstallSaveHooks.timer);
 wm29InstallSaveHooks.timer=null;
 const local=wm29FlushDraft();
 if(!WM29.server){
  wm29CacheAsset();
  $('saveStatus').textContent=local?'Đã lưu trong trình duyệt':'Không lưu được trong trình duyệt';
  if(!silent)await wm29Write('Map_setup.json',wm29CanonicalMaps());
  return false;
 }
 const results=await Promise.all([
  wm29Write('Map_setup.json',wm29CanonicalMaps(),silent),
  wm29Write('House_setup.json',wm29CanonicalHouses(),silent),
  wm29SaveAsset(true),
 ]);
 if(results.every(Boolean))$('saveStatus').textContent='Đã lưu bản đồ, nhà và cấu hình chung vào Data';
 return results.every(Boolean);
}
async function wm29SaveMap(){await wm29SaveWorld();}
async function wm29SaveHouse(){
 if(!WM29.ready||window.WM45_VIEW)return;
 wm29FlushDraft();
 await wm29Write('House_setup.json',wm29CanonicalHouses());
}
async function wm29SaveAsset(silent=false){
 if(!WM29.ready||window.WM45_VIEW)return;
 clearTimeout(wm29AssetLocalPersist.timer);
 const value=wm29CacheAsset();
 return wm29Write('Asset_setup.json',value,silent===true);
}
function wm29ApplyAssetFile(value){
 if(!value||typeof value!=='object')return;
 WM29.asset={...value};
 for(const kind of ['houses','doors'])for(const row of ASSET_MANIFEST.constructionAssets?.[kind]||[]){const n=value.constructionLevels?.[row.assetId];if(n!=null&&Number.isInteger(+n)&&+n>=0&&+n<=5)row.level=+n;}
 if(typeof loadConstructionRegistry==='function')loadConstructionRegistry(ASSET_MANIFEST);
 if(value.assetSortY)ASSET_MANIFEST.assetSortY={...ASSET_MANIFEST.assetSortY,...value.assetSortY};
 if(value.decoLights){ASSET_MANIFEST.decoLights={...value.decoLights};if(typeof decoLightConfigs!=='undefined')decoLightConfigs=wm29Clone(value.decoLights)}
 if(value.decoMesh){ASSET_MANIFEST.decoMesh={...value.decoMesh};if(typeof decoMeshConfigs!=='undefined')decoMeshConfigs=wm29Clone(value.decoMesh)}
 if(value.houseConfigs)wm44MergeHouseConfigs(value.houseConfigs);
 wm44MigrateHouseSort();
 if(value.shadowSettings)Object.assign(shadowSettings,value.shadowSettings);
 if(value.constructionSettings)Object.assign(constructionSettings,value.constructionSettings);
 for(const [group,list] of Object.entries(ASSET_MANIFEST.decoGroups||{}))for(const asset of list){
  const key=group+'/'+asset.id;
  const saved=value.decoFrames?.[key];
  const frames=value.assets?.[asset.assetId]?.frames;
  const order=value.decoFrameOrder?.[key]||frames?.slice().sort((a,b)=>(a.order??0)-(b.order??0)).map(frame=>frame.path);
  const positions=new Map((order||[]).map((path,index)=>[path,index]));
  for(const frame of asset.frames||[]){
   const path=frame.sourcePath||frame.path;
   if(!frame.folderLevel&&saved&&Object.hasOwn(saved,path))frame.level=saved[path]||null;
  }
  if(positions.size&&asset.frames?.length){
   asset.frames.sort((a,b)=>(positions.get(a.sourcePath||a.path)??Infinity)-(positions.get(b.sourcePath||b.path)??Infinity));
   asset.frames.forEach((frame,index)=>{frame.order=index;});
   asset.path=asset.frames[0].path;
  }
 }
 for(const b of ASSET_MANIFEST.vehicles?.bikes||[]){const saved=value.vehicleFrames?.[b.id];if(!saved||!b.files?.length)continue;
  for(const dir of ['down','right','top']){const at=(b.sourceFiles||b.files).indexOf(saved[dir]);if(at>=0)b[dir]=b.files[at];}}
 for(const b of ASSET_MANIFEST.vehicles?.cars||[]){const saved=value.vehicleFrames?.['Cars/'+b.id];if(!saved||!b.files?.length)continue;
  for(const dir of ['down','right','top']){const at=(b.sourceFiles||b.files).indexOf(saved[dir]);if(at>=0)b[dir]=b.files[at];}}
 for(const person of ASSET_MANIFEST.pedestrians||[]){const saved=value.pedestrianFrames?.[person.id];if(!saved)continue;
  for(const dir of ['down','right','up'])if(Array.isArray(saved[dir])){const mapped=saved[dir].map(path=>{const idx=(person.sourceFiles||person.files||[]).indexOf(path);return person.files?.[idx]});if(mapped.length&&mapped.every(Boolean))person.frames[dir]=mapped;}}
 applyBikeSources();applyCarSources();applyPedestrianSources();initBikes();initPedestrianSprites();
 if(typeof meshMergeManifest==='function')meshMergeManifest();
 if(typeof refreshDecoManifest==='function')refreshDecoManifest();
 requestDraw();
}
function wm54StorePlayDraft(){
 wm29FlushDraft();
 const id=WM29.activeId,map=WM29.maps[id],house=WM29.houses[id];
 const files={
  'Map_setup.json':{activeMapId:id,activeLevel:WM29.activeLevel,maps:{[id]:map}},
  'House_setup.json':{activeMapId:id,houses:house?{[id]:house}:{}},
  'Asset_setup.json':wm29CacheAsset(),
 };
 try{
  sessionStorage.setItem(WM54_PLAY_DRAFT_KEY,JSON.stringify(files));
  return true;
 }catch(error){
  console.warn('Could not store gameplay draft',error);
  return false;
 }
}
function wm54ReadPlayDraft(){
 if(!window.WM54_PLAY_ONLY||new URLSearchParams(location.search).get('draft')!=='1')return null;
 try{
  const files=JSON.parse(sessionStorage.getItem(WM54_PLAY_DRAFT_KEY)||'null');
  const world=files?.['Map_setup.json'];
  return world?.maps?.[world.activeMapId]?.topology?.length?files:null;
 }catch{return null;}
}
async function wm29LoadData(){
 let localMap=null,localAsset=null,localHouse=null;
 try{localMap=JSON.parse(localStorage.getItem(WM29_KEY)||'null')}catch(e){}
 try{localAsset=JSON.parse(localStorage.getItem(WM29_ASSET_KEY)||'null')}catch(e){}
 try{localHouse=JSON.parse(localStorage.getItem(WM29_HOUSE_KEY)||'null')}catch(e){}
 const playDraft=wm54ReadPlayDraft();
 let response={files:playDraft||{}};
 if(!playDraft&&!location.hostname.endsWith('.github.io')&&location.protocol!=='file:'){
  try{
   const res=await fetch(new URL('api/state',document.baseURI),{cache:'no-store'});
   const body=res.ok?await res.json():null;
   if(body?.ok&&body.files){response=body;WM29.server=true;}
  }catch{}
 }
 if(!playDraft&&(window.WM45_VIEW||!WM29.server)){
  const names=['Asset_setup.json','Map_setup.json','House_setup.json'];
  if(location.protocol!=='file:')await Promise.all(names.map(async name=>{
   if(response.files[name])return;
   try{
    const res=await fetch(new URL('Data/'+name,document.baseURI),{cache:'no-store'});
    if(res.ok)response.files[name]=await res.json();
   }catch{}
  }));
 }
 if(window.WM45_VIEW){localMap=null;localAsset=null;localHouse=null;}
 const diskMap=response.files?.['Map_setup.json'];
 const diskAsset=response.files?.['Asset_setup.json'];
 const diskHouse=response.files?.['House_setup.json'];
 const draftAsset=localAsset?.draft?localAsset.value:localAsset;
 let savedAsset=diskAsset||draftAsset;
 if(diskAsset&&draftAsset&&wm29SavedTime(draftAsset)>wm29SavedTime(diskAsset)){
  if(localAsset?.draft)savedAsset=draftAsset;
  else{
   // Legacy browser data can lack entire settings sections from the original setup.
   savedAsset={...diskAsset,...draftAsset};
   for(const [key,value] of Object.entries(diskAsset)){
    if(value&&typeof value==='object'&&!Array.isArray(value)&&draftAsset[key]&&typeof draftAsset[key]==='object'){
     savedAsset[key]={...value,...draftAsset[key]};
    }
   }
  }
 }
 const diskActive=diskMap?.activeMapId;
 const draftActive=localMap?.activeId||localMap?.activeMapId;
 const draftIsNewer=localMap?.maps&&(!diskMap?.maps||
  wm29SavedTime(localMap.maps[draftActive])>wm29SavedTime(diskMap.maps[diskActive]));
 const savedMaps=wm29MergeRecords(diskMap?.maps,localMap?.maps);
 if(savedAsset)wm29ApplyAssetFile(savedAsset);
 WM29.houses=wm29Clone(wm29MergeHouseSets(diskHouse?.houses,localHouse?.houses));
 if(Object.keys(savedMaps).length){
  WM29.maps=wm29Clone(savedMaps);
  const preferred=draftIsNewer?draftActive:diskActive;
  WM29.activeId=WM29.maps[preferred]?preferred:Object.keys(savedMaps)[0];
  WM29.activeLevel=Number(draftIsNewer?localMap?.activeLevel:diskMap?.activeLevel)||4;
 }else{
  // One-time migration of the v28 map, Deco and buildings to Level 4.
  const id=wm29Id(),entry=wm29EmptyMap(id,$('mapName').value.trim()||'Map v28');
  // v28 converted built lots to normal sidewalks. Reconstruct lot type from buildings.
  for(const [k] of constructionObjects){const t=map.get(k);if(t?.code==='305')t.landType=1;}
  entry.topology=wm29MainTopology(wm29Rows());entry.levels[4]={tiles:wm29Rows(),decorations:allDecorations()};
  entry.generatedBounds=generatedBounds;
  wm29Reconcile(entry);WM29.maps[id]=entry;WM29.activeId=id;
  WM29.houses[id]={activeVersion:'main',versions:{main:{id:'main',name:'Dữ liệu nhà v28',buildings:[...constructionObjects.values()].map(wm29Clone)}}};
 }
 const legacySimulation=WM29.maps[WM29.activeId]?.simulation;
 restoreSimulationSettings(savedAsset?.simulation||diskAsset?.simulation||legacySimulation);
 const activeHouse=WM29.houses[WM29.activeId];
 const legacyConstruction=activeHouse?.versions?.[activeHouse.activeVersion||'main']?.settings;
 if(!savedAsset?.constructionSettings&&legacyConstruction)Object.assign(constructionSettings,legacyConstruction);
 for(const entry of Object.values(WM29.maps))delete entry.simulation;
 for(const group of Object.values(WM29.houses)){
  for(const version of Object.values(group.versions||{}))delete version.settings;
 }
 wm29RefreshMapList();
 WM29.busy=true;map.clear();decoObjects.clear();WM29.busy=false;
 wm29ShowLevel(WM29.activeLevel,true);wm29RestoreHouse();
 WM29.asset=WM29.asset||{};WM29.ready=true;
 wm29RefreshMapList();
}
function wm29InstallSaveHooks(){
 wm29InstallSaveHooks.timer=null;
 saveSoon=function(){
  if(!WM29.ready||WM29.busy||window.WM45_VIEW)return;
  clearTimeout(wm29InstallSaveHooks.timer);
  wm29InstallSaveHooks.timer=setTimeout(()=>{
   wm29InstallSaveHooks.timer=null;
   wm29SaveWorld(true);
  },450);
 };
 const saveDraftBeforeClosing=()=>{
  if(!WM29.ready||WM29.busy||window.WM45_VIEW)return;
  if(wm29InstallSaveHooks.timer!==null)wm29FlushDraft();
  if(JSON.stringify(WM29.asset.simulation)!==JSON.stringify(serializeSimulationSettings()))wm29CacheAsset();
 };
 window.addEventListener('pagehide',saveDraftBeforeClosing);
 document.addEventListener('visibilitychange',()=>{
  if(document.visibilityState==='hidden')saveDraftBeforeClosing();
 });
 for(const id of ['assetSortApply','decoLightSave','decoMeshSave','saveMask','saveHouseLights']){
  const el=$(id);if(el)el.addEventListener('click',()=>setTimeout(wm29AssetLocalPersist,0));
 }
 for(const id of ['houseWidthPct','houseYOffset','randomHouseOnBuild']){
  const el=$(id);if(el)el.addEventListener('change',()=>setTimeout(wm29AssetLocalPersist,0));
 }
 document.addEventListener('change',e=>{if(e.target?.id?.toLowerCase().startsWith('shadow'))wm29AssetLocalPersist()});
 // Save the current world and its asset configuration together from the editor.
 window.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='s'){
  e.preventDefault();e.stopImmediatePropagation();wm29SaveMap();
 }},true);
}
function wm29GetFramePairs(){
 const target=WM29.frameTarget;if(!target)return [];
 const container=target.embedded?$('assetFrameList'):$('wm29FrameList');
 if(target.type==='bike'||target.type==='car'||target.type==='pedestrian'){
  return [...container.querySelectorAll('.wm37-direction-bin')].flatMap(bin=>
   [...bin.querySelectorAll('.wm37-frame-card')].map(card=>({path:card.dataset.path,value:bin.dataset.dir})));
 }
 return [...container.children].map(c=>({path:c.dataset.path,value:c.querySelector('select')?.value||''}));
}
function wm29FrameEditor(type,row,embedded=false){
 const panel=embedded?$('assetSettingsFrames'):$('wm29FrameEditor');
 let container=embedded?$('assetFrameList'):$('wm29FrameList');
 // Replace the reusable container so reopening Settings never stacks stale drag listeners.
 const fresh=container.cloneNode(false);container.replaceWith(fresh);container=fresh;
 panel.hidden=false;WM29.frameTarget={type,row,embedded};
 if(!embedded)$('wm29EditorTitle').textContent=(type==='deco'?'🌳 Sprite của ':'🎞 Thứ tự frame · ')+row.id;
 const frames=type==='deco'?(row.frames||[]):(row.files||[]).map((path,i)=>({path,order:i}));
 const directions=(type==='bike'||type==='car')?['down','right','top']:['down','right','up'];
 if(type==='bike'||type==='car'||type==='pedestrian'){
  container.classList.add('wm37-frame-board');
  const descriptions={down:'↓ Trước mặt',right:'→ Ngang phải',top:'↑ Sau lưng',up:'↑ Sau lưng'};
  for(const d of directions){
   const section=document.createElement('section');section.className='wm37-direction-panel';
   const heading=document.createElement('div');heading.className='wm37-direction-heading';
   const label=document.createElement('strong');label.textContent=d.toUpperCase()+' · '+descriptions[d];
   const count=document.createElement('span');count.className='wm37-frame-count';count.textContent='0 frame';heading.append(label,count);
   const bin=document.createElement('div');bin.className='wm37-direction-bin';bin.dataset.dir=d;
   bin.setAttribute('aria-label','Kéo ảnh vào hướng '+d);
   const tip=document.createElement('small');tip.textContent='Kéo ảnh thả vào đây';tip.className='wm37-drop-hint';
   bin.append(tip);section.append(heading,bin);container.append(section);
  }
  const assignments=(type==='bike'||type==='car')?Object.fromEntries(directions.map(dir=>[row[dir],dir])):{};
  const pedestrianSaved=type==='pedestrian'?row.frames:{};
  for(const [i,frame] of frames.entries()){
   const filename=frame.path||'';
   const dir=(type==='pedestrian'?directions.find(d=>pedestrianSaved?.[d]?.includes(filename)):assignments[filename])||directions[Math.min(2,Math.floor(i/Math.max(1,Math.ceil(frames.length/3))))];
   const bin=container.querySelector(`.wm37-direction-bin[data-dir="${dir}"]`);
   const card=document.createElement('div');card.className='wm37-frame-card';card.draggable=true;card.dataset.path=filename;card.tabIndex=0;
   const picture=document.createElement('img');picture.src=filename;picture.loading='lazy';picture.alt=filename.split('/').pop();
   const label=document.createElement('small');const original=frame.sourcePath||row.sourceFiles?.[i]||filename;
   label.textContent=original.startsWith('data:')?'Frame '+(i+1):original.split('/').pop();
   const handle=document.createElement('span');handle.className='wm37-grab';handle.textContent='⠿';handle.title='Giữ và kéo sang ô khác';
   card.append(picture,label,handle);bin.append(card);
  }
  function updateCounts(){for(const panel of container.querySelectorAll('.wm37-direction-panel')){
    const count=panel.querySelectorAll('.wm37-frame-card').length;
    panel.querySelector('.wm37-frame-count').textContent=count+' frame';
    panel.classList.toggle('wm37-needs-frame',!count);
   }}
  let dragged=null;
  container.addEventListener('dragstart',e=>{
   const card=e.target.closest?.('.wm37-frame-card');if(!card)return;
   dragged=card;card.classList.add('wm37-dragging');e.dataTransfer.effectAllowed='move';
   e.dataTransfer.setData('text/plain',card.dataset.path);
  });
  container.addEventListener('dragover',e=>{
   const bin=e.target.closest?.('.wm37-direction-bin');if(!bin)return;
   e.preventDefault();e.dataTransfer.dropEffect='move';
   container.querySelectorAll('.wm37-direction-bin').forEach(b=>b.classList.toggle('wm37-hover',b===bin));
  });
  container.addEventListener('dragleave',e=>{
   if(!container.contains(e.relatedTarget))container.querySelectorAll('.wm37-direction-bin').forEach(b=>b.classList.remove('wm37-hover'));
  });
  container.addEventListener('drop',e=>{
   const target=e.target.closest?.('.wm37-direction-bin');if(!target)return;
   e.preventDefault();
   const source=dragged||[...container.querySelectorAll('.wm37-frame-card')].find(x=>x.dataset.path===e.dataTransfer.getData('text/plain'));
   if(!source)return;
   const origin=source.closest('.wm37-direction-bin');
   const isVehicle=type==='bike'||type==='car';
   if(isVehicle&&origin!==target){
    const other=target.querySelector('.wm37-frame-card');
    if(other)origin.append(other);
    target.append(source);
   }else{
    const before=e.target.closest?.('.wm37-frame-card');
    if(before&&before!==source&&before.closest('.wm37-direction-bin')===target)target.insertBefore(source,before);
    else target.append(source);
   }
   container.querySelectorAll('.wm37-direction-bin').forEach(b=>b.classList.remove('wm37-hover'));
   updateCounts();wm37RefreshFramePreview();
  });
  container.addEventListener('dragend',()=>{
   dragged=null;container.querySelectorAll('.wm37-frame-card').forEach(c=>c.classList.remove('wm37-dragging'));
   container.querySelectorAll('.wm37-direction-bin').forEach(b=>b.classList.remove('wm37-hover'));
  });
  // Accessible keyboard alternative, no drop-down: focus a thumbnail,
  // Alt+Left/Right assigns adjacent direction, Alt+Up/Down reorders animation.
  container.addEventListener('keydown',e=>{
   const card=e.target.closest?.('.wm37-frame-card');if(!card||!e.altKey)return;
   const bin=card.closest('.wm37-direction-bin');const at=directions.indexOf(bin.dataset.dir);
   if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
    const next=directions[(at+(e.key==='ArrowLeft'?-1:1)+directions.length)%directions.length];
    const dest=container.querySelector(`.wm37-direction-bin[data-dir="${next}"]`);
    if(type==='bike'||type==='car'){const prev=dest.querySelector('.wm37-frame-card');if(prev)bin.append(prev)}
    dest.append(card);updateCounts();wm37RefreshFramePreview();e.preventDefault();
   }else if(type==='pedestrian'&&(e.key==='ArrowUp'||e.key==='ArrowDown')){
    if(e.key==='ArrowUp'&&card.previousElementSibling?.classList.contains('wm37-frame-card'))bin.insertBefore(card,card.previousElementSibling);
    else if(e.key==='ArrowDown'&&card.nextElementSibling)bin.insertBefore(card.nextElementSibling,card);
    wm37RefreshFramePreview();e.preventDefault();
   }
  });
  updateCounts();return;
 }
 container.classList.remove('wm37-frame-board');
 // Deco retains explicit five-level tags; no frame-name conventions needed.
 for(const [index,frame] of frames.entries()){
  const card=document.createElement('div');card.className='wm29-frame';card.draggable=true;card.dataset.path=frame.path;card.dataset.frameIndex=String(index);
  const picture=document.createElement('img');picture.src=frame.path;picture.loading='lazy';card.append(picture);
  const label=document.createElement('small');const original=frame.sourcePath||row.sourceFiles?.[index]||frame.path;
  label.textContent=original.startsWith('data:')?'Frame '+(index+1):original.split('/').pop();card.append(label);
  const select=document.createElement('select');select.className='wm29-frame-assignment';
  select.add(new Option('Chưa phân level',''));
  for(let i=1;i<=5;i++)select.add(new Option('Level '+i,String(i)));
  select.value=String(frame.level||'');card.append(select);
  card.addEventListener('dragstart',event=>event.dataTransfer.setData('text/plain',String(index)));
  card.addEventListener('dragover',event=>event.preventDefault());
  card.addEventListener('drop',event=>{event.preventDefault();const from=[...container.children].find(x=>x.dataset.frameIndex===event.dataTransfer.getData('text/plain'));
   if(from&&from!==card)container.insertBefore(from,card);
  });container.append(card);
 }
 if(!embedded)$('wm29FrameApply').onclick=()=>wm29CommitFrames();
}
function wm37RefreshFramePreview(){
 if(typeof wm35RenderFramePreview==='function')wm35RenderFramePreview(true);
 if(typeof assetSettingsSelectVariant==='function'&&typeof assetSettingState!=='undefined'&&assetSettingState.category!=='Deco')
  assetSettingsSelectVariant(assetSettingState.previewDirection||'down');
}
function wm29CommitFrames(){
 const target=WM29.frameTarget;if(!target)return;
 const {type,row}=target,pairs=wm29GetFramePairs();
 if(type==='deco'){
  const key=row.group+'/'+row.id;
  if((row.frames||[]).length===5){const values=pairs.map(x=>x.value);if(new Set(values).size!==5||values.some(v=>!['1','2','3','4','5'].includes(v))){alert('Asset có 5 frame phải gán đúng một frame cho mỗi level từ 1 đến 5.');return}}
  WM29.asset.decoFrames??={};WM29.asset.decoFrames[key]=Object.fromEntries(pairs.map(x=>[row.frames?.find(f=>f.path===x.path)?.sourcePath||x.path,x.value?Number(x.value):null]));
  WM29.asset.decoFrameOrder??={};
  WM29.asset.decoFrameOrder[key]=Object.keys(WM29.asset.decoFrames[key]);
  for(const [i,p]of pairs.entries()){const frame=row.frames?.find(f=>f.path===p.path);if(frame){frame.level=p.value?Number(p.value):null;frame.order=i}}
  row.frames?.sort((a,b)=>a.order-b.order);
  if(row.frames?.length)row.path=row.frames[0].path;
 }else if(type==='bike'||type==='car'){
  const values=pairs.map(x=>x.value);if(pairs.length!==3||new Set(values).size!==3){alert('Xe cần đúng một ảnh ở mỗi hướng down, right và top.');return}
  const m=Object.fromEntries(pairs.map(x=>[x.value,x.path]));WM29.asset.vehicleFrames??={};WM29.asset.vehicleFrames[type==='car'?'Cars/'+row.id:row.id]=Object.fromEntries(Object.entries(m).map(([d,p])=>[d,row.sourceFiles?.[row.files.indexOf(p)]||p]));
  Object.assign(row,m);if(type==='car')applyCarSources();else applyBikeSources();initBikes();
 }else{
  const m={down:[],right:[],up:[]};for(const p of pairs)m[p.value]?.push(p.path);
  if(Object.values(m).some(x=>!x.length)){alert('Mỗi nhân vật cần ít nhất một ảnh cho mỗi hướng.');return}
  WM29.asset.pedestrianFrames??={};WM29.asset.pedestrianFrames[row.id]=Object.fromEntries(Object.entries(m).map(([d,a])=>[d,a.map(p=>row.sourceFiles?.[row.files.indexOf(p)]||p)]));
  row.frames=wm29Clone(m);applyPedestrianSources();initPedestrianSprites();
 }
 if(!target.embedded)$('wm29FrameEditor').hidden=true;renderAssetBrowser();if(!$('decoModal').hidden)renderDecoAssets();
 wm29AssetLocalPersist();notify('Đã lưu thứ tự frame vào Asset_setup.json');
 if(target.embedded&&typeof openAssetSettings==='function')openAssetSettings(assetSettingState.category,row,assetSettingState.level);
}
function wm29PreviewAnimation(){
 if(assetCategory!=='pedestrians'||$('assetsView').hidden)return;
 for(const img of document.querySelectorAll('[data-ped-preview]')){
  const group=PEDESTRIAN_SOURCES[img.dataset.pedPreview];if(!group)continue;
  const dirs=['down','right','up'];const frames=dirs.flatMap(d=>group[d]||[]);if(frames.length)img.src=frames[Math.floor(Date.now()/300)%frames.length];
 }
}
// v33: Exactly ONE Settings button per Asset. Frame mapping is integrated into Asset Settings.
function wm29RefreshAssetHooks(){}
function wm29ScannerSupport(){
 // Override browser folder import to support the Deco/Level_N/*.png structure,
 // arbitrary Bike PNG names, and arbitrary Pedestrian animation frame counts.
 manifestFromBrowserFolder=function(files){
  const existing={version:29,root:'Asset/Sprites',vehicles:{bikes:[],cars:[]},pedestrians:[],invalidPedestrians:[],invalidBikes:[],roads:{},deco:{},decoGroups:{},assetSortY:wm29Clone(ASSET_MANIFEST.assetSortY||{}),decoLights:wm29Clone(ASSET_MANIFEST.decoLights||{}),decoMesh:wm29Clone(ASSET_MANIFEST.decoMesh||{}),constructions:{},trafficLights:{},trafficLevels:{},constructionAssets:{houses:[],interiors:[],doors:[]},houseConfigs:Object.fromEntries(houseRects)};
  for(const section of ['roads','deco','constructions'])for(let i=1;i<=5;i++)existing[section][String(i)]=[];
  for(let i=1;i<=5;i++)existing.trafficLevels[String(i)]=[];
  const urls=[],bikes={},cars={},people={},decoAssets={};
  function resolve(file){const path=(file.webkitRelativePath||file.name).replaceAll('\\','/');const p=path.indexOf('Sprites/');return p>=0?path.slice(p+8):path}
  const pathId=(type,p)=>type+'_'+p.toLowerCase().replace(/[^a-z0-9]+/g,'_').slice(-80);
  const entries=[...files].map(file=>({file,path:resolve(file)})).filter(x=>x.path.toLowerCase().endsWith('.png')).sort((a,b)=>a.path.localeCompare(b.path,undefined,{numeric:true}));
  const physicalDeco=/^Deco\/(Level_([1-5]))\/([^/]+)\.png$/i;
  const legacyDeco=new Map(),decoNameCounts=new Map(),levelDeco=new Map();
  for(const [assetId,record] of Object.entries(WM29.asset.assets||{})){
   if(record.kind!=='Deco')continue;
   for(const frame of record.frames||[]){
    const path=frame.path.replace(/^Asset\/Sprites\//,'');
    if(!path.startsWith('Deco/')||physicalDeco.test(path))continue;
    const name=path.split('/').pop().replace(/%25|%23|%3f/gi,code=>decodeURIComponent(code)).toLowerCase();
    if(!legacyDeco.has(name))legacyDeco.set(name,[]);
    legacyDeco.get(name).push({assetId,record,frame});
   }
  }
  for(const {path} of entries)if(physicalDeco.test(path)){
   const name=path.split('/').pop().toLowerCase();decoNameCounts.set(name,(decoNameCounts.get(name)||0)+1);
  }
  const flatCounts={};for(const {path} of entries){const p=path.split('/');if(p[0]==='Deco'&&p.length===3)flatCounts[p[1]]=(flatCounts[p[1]]||0)+1;}
  for(const {file,path} of entries){const src=URL.createObjectURL(file);urls.push(src);
   const parts=path.split('/');
   if(parts[0]==='Vehicles'&&parts[1]==='Bikes'&&parts.length===4){(bikes[parts[2]]??=[]).push({path,src});continue}
   if(parts[0]==='Vehicles'&&parts[1]==='Cars'&&parts.length===4){(cars[parts[2]]??=[]).push({path,src});continue}
   if(parts[0]==='Pedestrians'&&parts.length===3){(people[parts[1]]??=[]).push({path,src});continue}
   const deco=path.match(physicalDeco);
   if(deco){
    const level=Number(deco[2]),name=parts[2].toLowerCase(),candidates=legacyDeco.get(name)||[];
    const matching=candidates.filter(({record,frame})=>Number(WM29.asset.decoFrames?.[record.group+'/'+record.name]?.[frame.path]??frame.level)===level);
    const matches=matching.length?matching:decoNameCounts.get(name)===1?candidates:[];
    const legacy=matches.length===1?matches[0]:null;
    const group=legacy?.record.group||'Level_'+level,id=legacy?.record.name||deco[3],assetId=legacy?.assetId||'deco_'+group+'/'+id;
    const sourcePath=legacy?.frame.path||'Asset/Sprites/'+path.replaceAll('%','%25').replaceAll('#','%23').replaceAll('?','%3F');
    const frame={id:legacy?.frame.id||assetId,path:src,sourcePath,level,folderLevel:level,order:legacy?.frame.order??0};
    if(!levelDeco.has(assetId))levelDeco.set(assetId,{group,id,assetId,frames:[]});
    levelDeco.get(assetId).frames.push(frame);existing.deco[level].push(frame);
    continue;
   }
   if(parts[0]==='Deco'&&parts.length>=3&&!/^Level_[1-5]$/i.test(parts[1])){
    const flat=parts.length===3&&flatCounts[parts[1]]===5,group=flat?'_flat':parts[1],assetId=flat?parts[1]:parts.length>=4?parts[2]:parts[2].replace(/\.png$/i,'');
    (decoAssets[group+'/'+assetId]??=[]).push({path,src});continue;
   }
   if(parts[0]==='Traffic'&&/^level_?[1-5]$/i.test(parts[1]||'')){
    const level=Number(parts[1].replace(/\D/g,''));const row={id:parts.at(-1).slice(0,-4),level,path:src,sourcePath:path,assetId:pathId('traffic',path)};
    existing.trafficLevels[level].push(row);if(level===4&&/^traffic_light_(red|green|yellow)$/i.test(row.id))existing.trafficLights[row.id.split('_').pop()]=src;continue;
   }
   const tile=path.match(/^(Roads|Constructions)\/Level_([1-5])\/(.+)\.png$/i);
   if(tile){const type=tile[1].toLowerCase(),level=Number(tile[2]),name=tile[3].split('/').pop(),r={id:name,level,path:src,sourcePath:path,assetId:pathId(type,path)};
    if(type==='roads'){if(!/^\d{3}$/.test(name)||Number(name[0])!==level-1)continue;r.code=name;}
    existing[type][level].push(r);
    if(type==='constructions'){const mt=tile[3].match(/^(Houses|ClosedDoors|Interiors)\/([^/]+)$/i);if(mt){const k={houses:'houses',closeddoors:'doors',interiors:'interiors'}[mt[1].toLowerCase()];if(k==='interiors'){const m=name.match(/^(\d{2})_(\d{2})$/);if(!m||Number(m[1])!==level)continue;r.industry=Number(m[2]);}existing.constructionAssets[k].push(r)}}
   }
  }
  for(const [id,list]of Object.entries(bikes)){
   if(list.length!==3){existing.invalidBikes.push({id,reason:'Cần đúng 3 PNG'});continue}
   const mapping={};const paths=list.map(x=>x.path),saved=WM29.asset.vehicleFrames?.[id]||{};
   for(const [i,d]of ['down','right','top'].entries()){
    const wanted= saved[d]||paths.find(p=>new RegExp('[_-]'+d+'(?:\\.|[_-])','i').test(p))||paths[i];
    mapping[d]=list.find(x=>x.path===wanted)?.src||list[i].src;
   }
   existing.vehicles.bikes.push({id,assetId:pathId('bike',id),files:list.map(x=>x.src),sourceFiles:list.map(x=>x.path),category:'bike',...mapping});
  }
  for(const [id,list]of Object.entries(cars)){
   if(list.length!==3){(existing.invalidCars??=[]).push({id,reason:'Cần đúng 3 PNG, đang có '+list.length});continue}
   const mapping={},paths=list.map(x=>x.path),saved=WM29.asset.vehicleFrames?.['Cars/'+id]||{};
   for(const [i,d]of ['down','right','top'].entries()){
    const wanted=saved[d]||paths.find(p=>new RegExp('[_-]'+d+'(?:\\.|[_-])','i').test(p))||paths[i];
    mapping[d]=list.find(x=>x.path===wanted)?.src||list[i].src;
   }
   // Preserve source files for future frame re-assignment and Save Asset.
   existing.vehicles.cars.push({id,assetId:pathId('car',id),files:list.map(x=>x.src),sourceFiles:paths,category:'car',...mapping});
  }
  for(const [id,list] of Object.entries(people)){
   const frames={down:[],right:[],up:[]},saved=WM29.asset.pedestrianFrames?.[id];
   for(const [i,part]of list.entries()){
    let dir=['down','right','up'].find(d=>new RegExp('[_-]'+d+'[_-]','i').test(part.path));
    if(!dir&&/[_-]top[_-]/i.test(part.path))dir='up';
    if(!dir&&saved)dir=['down','right','up'].find(d=>(saved[d]||[]).includes(part.path));
    if(!dir)dir=['down','right','up'][Math.min(2,Math.floor(i/Math.max(1,Math.ceil(list.length/3))))];
    frames[dir].push(part.src);
   }
   existing.pedestrians.push({id,assetId:pathId('pedestrian',id),files:list.map(x=>x.src),sourceFiles:list.map(x=>x.path),frames});
  }
  for(const [k,list] of Object.entries(decoAssets)){
   const [group,id]=k.split('/'),saved=WM29.asset.decoFrames?.[k]||{};
   const frames=list.map((x,i)=>({path:x.src,sourcePath:x.path,level:saved[x.path]??(i<5?i+1:null),order:i,id:pathId('frame',x.path)}));
   (existing.decoGroups[group]??=[]).push({id,group,assetId:(ASSET_MANIFEST.decoGroups?.[group]||[]).find(a=>a.id===id)?.assetId||pathId('deco',k),path:frames[0].path,sourcePath:frames[0].sourcePath,frames});
  }
  for(const row of levelDeco.values()){
   row.frames.sort((a,b)=>a.order-b.order);
   row.path=row.frames[0].path;row.sourcePath=row.frames[0].sourcePath;
   const rows=existing.decoGroups[row.group]??=[];
   const at=rows.findIndex(a=>a.id===row.id);
   if(at>=0)rows[at]=row;else rows.push(row);
  }
  return{manifest:existing,urls};
 };
}
function wm29Install(){
 $('wm29MapLevel').onchange=e=>{wm29ShowLevel(Number(e.target.value));saveSoon();};
 $('wm29MapList').onchange=e=>{wm29SelectMap(e.target.value);saveSoon();};
 $('wm29NewMap').onclick=()=>{wm29New();saveSoon();};
 $('wm29NewHouse').onclick=()=>{wm29NewHouse();saveSoon();};
 $('wm29HouseList').onchange=e=>{wm29SelectHouseVersion(e.target.value);saveSoon();};
 $('wm29SaveMap').onclick=wm29SaveMap;
 $('wm29SaveHouse').onclick=wm29SaveHouse;
 $('wm29SaveAsset').onclick=wm29SaveAsset;
 $('wm29FrameClose').onclick=()=>$('wm29FrameEditor').hidden=true;
 $('wm29FrameEditor').addEventListener('pointerdown',e=>{if(e.target===$('wm29FrameEditor'))$('wm29FrameEditor').hidden=true});
 const wrap=$('assetLevelWrap')?.parentElement;if(wrap){
  const label=document.createElement('label');label.id='wm29AssetGroupWrap';
  label.innerHTML='Nhóm Deco <select id="wm29AssetGroup"><option value="all">All</option></select>';wrap.append(label);
  $('wm29AssetGroup').onchange=()=>renderAssetBrowser();
  const level=document.createElement('label');level.id='wm29AssetFrameLevelWrap';
  level.innerHTML='Lọc Deco <select id="wm29AssetFrameLevel"><option value="all">All</option><option value="1">Level 1</option><option value="2">Level 2</option><option value="3">Level 3</option><option value="4">Level 4</option><option value="5">Level 5</option></select>';
  wrap.append(level);$('wm29AssetFrameLevel').onchange=()=>renderAssetBrowser();
 }
 wm29ScannerSupport();wm29InstallSaveHooks();
 // Hide exports created late by older modules. Canonical Save buttons replace them.
 for(const id of ['assetSettingsExportFooter','decoLightExport','decoLightImport','decoMeshExport','decoMeshImport','decoExportInspector','decoImportInspectorLabel']){
  const el=$(id);if(el){if(el.tagName==='INPUT'&&el.parentElement)el.parentElement.hidden=true;else el.hidden=true;}
 }
 const priorRender=renderAssetBrowser;
 renderAssetBrowser=function(...args){
  priorRender(...args);
  const wrap=$('wm29AssetGroupWrap');if(wrap)wrap.hidden=assetCategory!=='deco';
  const filter=$('wm29AssetFrameLevelWrap');if(filter)filter.hidden=assetCategory!=='deco';
  if(assetCategory==='traffic'){
   $('vehicleTypeWrap').hidden=true;$('assetLevelWrap').hidden=false;$('assetBulkActions').hidden=true;
   const target=$('assetCards');target.replaceChildren();const entries=ASSET_MANIFEST.trafficLevels?.[String(assetLevel)]||[];
   $('assetCount').textContent='Traffic · Level '+assetLevel+' · '+entries.length+' sprite';
   for(const row of entries)target.append(spriteCard(row,'Traffic'));
   if(!entries.length)target.textContent='Không có Traffic PNG tại Sprites/Traffic/level'+assetLevel+'/';
  }
  wm29RefreshAssetHooks();
 };
 const priorDecoCards=renderDecoAssetBrowser;
 renderDecoAssetBrowser=function(target){
  const groups=ASSET_MANIFEST.decoGroups||{};
  const groupSelect=$('wm29AssetGroup');if(groupSelect){const prev=groupSelect.value;
   groupSelect.replaceChildren(new Option('All','all'));for(const group of Object.keys(groups).sort())groupSelect.add(new Option(group,group));
   groupSelect.value=Object.hasOwn(groups,prev)?prev:'all';groupSelect.parentElement.hidden=assetCategory!=='deco';}
  const chosen=$('wm29AssetGroup')?.value||'all';
  const levFilter=$('wm29AssetFrameLevel')?.value||'all';
  const items=Object.entries(groups).filter(([group])=>chosen==='all'||chosen===group)
   .flatMap(([group,list])=>list.map(x=>({...x,group})).filter(x=>levFilter==='all'||(x.frames||[]).some(f=>String(f.level)===levFilter)));
  $('assetCount').textContent=Object.keys(groups).length+' nhóm · '+items.length+' asset · '+items.reduce((n,a)=>n+(a.frames?.length||1),0)+' frame';
  if(!items.length){target.textContent='Chưa có Deco. Đặt PNG vào Sprites/Deco/Level_1 đến Level_5 rồi tải lại trang.';return}
  for(const row of items){
   const card=spriteCard({...row,level:0},'Deco');const label=card.querySelector('.asset-badge');if(label)label.textContent=row.group+' · '+(row.frames?.length||1)+' frame';

   const strip=document.createElement('div');strip.style.cssText='display:flex;gap:3px;overflow:hidden;margin-top:5px';
   for(const frame of (row.frames||[]).filter(f=>levFilter==='all'||String(f.level)===levFilter)){const wrapper=document.createElement('div');wrapper.style.cssText='width:20%;min-width:20%;text-align:center';
    const mini=document.createElement('img');mini.src=frame.path;mini.style.cssText='width:100%;height:38px;object-fit:contain;border-radius:3px;background:#fcf9f2';
    const txt=document.createElement('small');txt.textContent=frame.level?'L'+frame.level:'?';txt.style.cssText='display:block;font-size:10px';wrapper.append(mini,txt);strip.append(wrapper)}
   card.append(strip);card.onclick=()=>{setTool('decorate');notify('Chọn một ô để đặt '+row.group+'/'+row.id)};
   target.append(card);
  }
 };
 // Fix legacy preview assumption of 4 frames per direction; actual frame count is configurable.
 const priorAnimation=advanceBikePreviews;
 advanceBikePreviews=function(){if(assetCategory==='pedestrians'){wm29PreviewAnimation();return;}priorAnimation();};
 // Local edits continue to work with the built-in index.html, but Data writes require server.
 window.wm45Ready=wm29LoadData();
}
wm29Install();

// v36: local server reads Asset/Sprites directly on manifest request; no manual scan.
// This button re-reads disk without a native folder picker or restarting editor.
async function wm35RefreshAssetsFromDisk(silent=false){
 const btn=$('wm35RefreshAssets');if(!btn)return;
 if(location.protocol==='file:'){
  if(!silent)alert('HTML file:// không thể tự đọc thư mục. Cách không cần server: mở OPEN_EDITOR_FILE_WINDOWS.bat (tự cập nhật manifest) hoặc chọn folder Cars/Sprites trong thư viện asset.');
  return;
 }
 btn.disabled=true;const old=btn.textContent;btn.textContent='Đang làm mới...';
 try{
  const script=document.createElement('script');script.src='./asset_manifest.js?reload='+Date.now();
  await new Promise((resolve,reject)=>{script.onload=resolve;script.onerror=reject;document.head.append(script)});
  const bikeChoices=new Set(enabledBikeIds),carChoices=new Set(enabledCarIds),pedestrianChoices=new Set(enabledPedestrianIds);
  const knownBikes=Object.keys(BIKE_SOURCES),knownCars=Object.keys(CAR_SOURCES),knownPedestrians=Object.keys(PEDESTRIAN_SOURCES);
  const mapShadows={...shadowSettings};
  const houseSettings={...constructionSettings};
  ASSET_MANIFEST=window.__ASSET_MANIFEST__;
  if(WM29.asset)wm29ApplyAssetFile(WM29.asset);
  Object.assign(shadowSettings,mapShadows);
  Object.assign(constructionSettings,houseSettings);
  updateShadowUI();refreshConstructionSettingsUI();
  applyTileSources();addManifestLevelMetadata();
  for(const [code,name,group] of META)META_MAP[code]={name,group};
  for(const tile of map.values())tile.artCode=wm29FramePath(tile,WM29.activeLevel);
  applyBikeSources();applyCarSources();applyPedestrianSources();
  wm29SyncTrafficLights(activeMapLevel());
  if(typeof loadConstructionRegistry==='function')loadConstructionRegistry(ASSET_MANIFEST);
  if(typeof refreshDecoManifest==='function')refreshDecoManifest();
  loadTileImages();initBikes();initPedestrianSprites();
  const keepChoices=(sources,known,enabled)=>Object.keys(sources).filter(id=>!known.includes(id)||enabled.has(id));
  restoreEnabledBikes(keepChoices(BIKE_SOURCES,knownBikes,bikeChoices));
  restoreEnabledCars(keepChoices(CAR_SOURCES,knownCars,carChoices));
  restorePedestrianConfig({...pedestrianConfig,enabledIds:keepChoices(PEDESTRIAN_SOURCES,knownPedestrians,pedestrianChoices)});
  if(simMode){populateBikes(true);populatePedestrians(true)}
  renderAssetBrowser();renderPalette();requestDraw();
  if(!silent)notify('Đã đọc trực tiếp thư mục Asset/Sprites: '+Object.keys(CAR_SOURCES).length+' ô tô, '+Object.keys(BIKE_SOURCES).length+' xe máy.');
 }catch(e){if(!silent)alert('Không đọc được Asset/Sprites: '+e.message);console.warn('Asset refresh',e)}
 finally{btn.disabled=false;btn.textContent=old;}
}
(function(){
 const btn=$('wm35RefreshAssets');if(btn)btn.onclick=()=>wm35RefreshAssetsFromDisk(false);
 if(location.protocol!=='file:'){document.body.classList.add('wm35-server');
  const status=$('wm35AssetScanNote');if(status)status.textContent='Tự đọc asset từ source khi mở trang. Không cần quét. Dùng Làm mới khi vừa thêm ảnh.';
 }else{const status=$('wm35AssetScanNote');if(status)status.textContent='Đang dùng file://: chạy OPEN_EDITOR_FILE_WINDOWS.bat để tự nạp Cars từ source, hoặc chọn folder Cars/Sprites ngay tại đây.';}
})();
