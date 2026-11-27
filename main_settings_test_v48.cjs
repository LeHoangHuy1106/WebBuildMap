const fs=require('fs'),vm=require('vm'),assert=require('assert');
const files=Array.from({length:20},(_,i)=>'Asset/Sprites/MainCharacters/main/main_'+(i+1)+'.png');
const character={id:'main',name:'main',files,
 frames:{up:files.slice(0,5),down:files.slice(5,10),right:files.slice(10,15)},
 idle:{down:files.slice(15,17),up:files[17],right:files[18],left:files[19]}};
const nodes={};for(const [key,value]of Object.entries({wm48MainHeight:'26',wm48MainWalkFps:'10',wm48MainIdleFps:'1.4',wm48MainSort:'87',wm48MainSpeed:'100'}))nodes[key]={value};
nodes.wm48MainModal={hidden:false};
const groups=['walk_up','walk_down','walk_right','idle_down','idle_up','idle_right','idle_left'];
let offset=0;
const counts=[5,5,5,2,1,1,1];
const bins=groups.map((group,i)=>{
 const arr=files.slice(offset,offset+counts[i]);offset+=counts[i];
 return{dataset:{group},querySelectorAll(sel){if(sel==='.wm48-main-card')return arr.map(path=>({dataset:{path}}));return [];}};
});
nodes.wm48MainBins={querySelectorAll(sel){if(sel==='.wm48-main-bin')return bins;return [];}};
let persisted=0;
const scope={console,document:{getElementById(id){return nodes[id]??={};}},WM29:{asset:{existingSettings:{unchanged:true}}},window:{WM45_VIEW:false},
 wm46Game:{active:false},wm29AssetLocalPersist(){persisted++},notify(){},alert(s){throw Error(s)},Map,Math,Number,Array,Object,Set,String,Infinity,
};scope.$=scope.document.getElementById;
vm.createContext(scope);vm.runInContext(fs.readFileSync(__dirname+'/main_character_settings.js','utf8'),scope);
const ev=s=>vm.runInContext(s,scope);
scope.char=character;ev('wm48MainModal.character=char');
assert(ev('wm48SettingsFor(char).height')===38);
ev('wm48SaveMainSettings()');
assert(persisted===1,'must stage Asset_setup changes');
assert(scope.WM29.asset.existingSettings.unchanged,'preserve unrelated settings');
const val=scope.WM29.asset.mainCharacterSettings['MainCharacters/main'];
assert(val.height===26&&val.walkFps===10&&val.idleFps===1.4&&val.sortY===.87);
assert(val.frames.up.length===5&&val.frames.right.length===5&&val.idle.down.length===2);
assert(ev('wm48SettingsFor(char).height')===26);
assert(character.files.length===20,'PNG list remains untouched');
assert(nodes.wm48MainModal.hidden,'dialog closed after save');
console.log('PASS v48: all 20 frames assigned, animation settings saved, other settings and source assets preserved');
