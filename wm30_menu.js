/* v30 application-style File / View menus; existing editor commands retain their IDs and handlers. */
(()=>{
 'use strict';
 const fileTrigger=document.getElementById('wm30FileTrigger');
 const viewTrigger=document.getElementById('wm30ViewTrigger');
 const filePanel=document.getElementById('wm30FilePanel');
 const viewPanel=document.getElementById('wm30ViewPanel');
 const pairs=[[fileTrigger,filePanel],[viewTrigger,viewPanel]];
 const closeAll=()=>{for(const [trigger,panel] of pairs){panel.hidden=true;trigger.setAttribute('aria-expanded','false');}};
 function openMenu(trigger,panel){
   const wasOpen=!panel.hidden;closeAll();if(wasOpen)return;
   panel.hidden=false;trigger.setAttribute('aria-expanded','true');
 }
 for(const [trigger,panel] of pairs){
   trigger.addEventListener('click',e=>{e.stopPropagation();openMenu(trigger,panel)});
   panel.addEventListener('click',e=>{const action=e.target.closest('button.wm30-menu-action');if(action)closeAll();});
   panel.addEventListener('change',e=>{if(e.target.matches('select')){updateHouse();closeAll();}});
 }
 document.addEventListener('pointerdown',e=>{if(!e.target.closest('.wm30-menu-container'))closeAll()});
 document.addEventListener('keydown',e=>{if(e.key==='Escape')closeAll()});
 const gridAction=document.getElementById('wm30ToggleGrid');
 const centerAction=document.getElementById('wm30CenterMap');
 gridAction.addEventListener('click',()=>document.getElementById('gridBtn').click());
 centerAction.addEventListener('click',()=>document.getElementById('centerBtn').click());
 function updateHouse(){
   const select=document.getElementById('wm29HouseList');
   const label=document.getElementById('wm30CurrentHouse');
   label.textContent=select.selectedOptions[0]?.textContent?.trim()||'Chưa có House Set';
 }
 const houseList=document.getElementById('wm29HouseList');
 houseList.addEventListener('change',updateHouse);
 new MutationObserver(updateHouse).observe(houseList,{childList:true});
 document.getElementById('wm29NewHouse').addEventListener('click',()=>queueMicrotask(updateHouse));
 updateHouse();
})();
