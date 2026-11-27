from pathlib import Path
ROOT=Path(__file__).parent
p=ROOT/'index.html'
s=p.read_text(encoding='utf-8')
# Version update and change size in character dialog
s=s.replace('<span class="wm30-version">v46</span>','<span class="wm30-version">v47</span>',1)
s=s.replace('id="gameCharHeight" type="range" min="45" max="130" value="90" step="5"/><output id="gameCharHeightLabel">90 px', 'id="gameCharHeight" type="range" min="18" max="90" value="38" step="2"/><output id="gameCharHeightLabel">38 px',1)
# In fullscreen: button to switch to game, and standalone public fullscreen from topbar.
s=s.replace('<button type="button" id="hudPause">⏸ Tạm dừng</button><button type="button" id="hudExit">','<button type="button" id="hudPause">⏸ Tạm dừng</button><button type="button" id="hudPlayGame">🎮 Chơi Game</button><button type="button" id="hudExit">',1)
s=s.replace('<button class="btn wm30-sim-button" id="gameSimToggle"', '<button class="btn" id="publicFullscreenBtn" type="button" title="Mở xem toàn màn hình">⛶ Toàn màn hình</button>\n  <button class="btn wm30-sim-button" id="gameSimToggle"',1)
s=s.replace('<button id="gameExit" class="game-hud-exit">✕ Thoát</button>','<button id="gameFullscreen" type="button" title="Bật/tắt toàn màn hình">⛶</button><button id="gameExit" class="game-hud-exit">✕ Thoát</button>',1)
s=s.replace('<div class="game-hud-row"><label>Camera zoom <input type="range" id="gameZoom" min="35" max="250" value="100" step="5"/></label><output id="gameZoomLabel">100%</output></div>', '<div class="game-hud-row"><label>Camera zoom <input type="range" id="gameZoom" min="35" max="250" value="100" step="5"/></label><output id="gameZoomLabel">100%</output></div><div class="game-hud-row"><label>Chiều cao Main <input type="range" id="gameLiveHeight" min="18" max="90" value="38" step="2"/></label><output id="gameLiveHeightLabel">38 px</output></div>',1)
# draw after all scene, before overlay
old='}drawValidationOverlay();\nif(pointerState&&pointerState.kind===\'rect\')'
new='}if(window.wm46Game?.active && typeof wm47DrawClickMarker===\'function\')wm47DrawClickMarker(ctx);drawValidationOverlay();\nif(pointerState&&pointerState.kind===\'rect\')'
assert old in s, 'missing draw() hook'
s=s.replace(old,new,1)
# fullscreen should not force traffic when game active
s=s.replace('if(!simMode)toggleSimulation(true);\n await viewport.requestFullscreen', 'if(!simMode&&!window.wm46Game?.active)toggleSimulation(true);\n await viewport.requestFullscreen',1)
# traffic sim switch to game must preserve fullscreen
s=s.replace('if(document.fullscreenElement===viewport)document.exitFullscreen().catch(()=>{});simMode=false;', 'if(document.fullscreenElement===viewport&&!window.wm46Game?.switching)document.exitFullscreen().catch(()=>{});simMode=false;',1)
# game vs full screen style
extra='''\n/* v47: fullscreen game controls and public viewer entry point. */\n#publicFullscreenBtn{display:none}\n.wm45-public #publicFullscreenBtn{display:inline-flex;align-items:center;justify-content:center}\n.game-sim-active #viewport:fullscreen .sim-fullscreen-hud{display:none!important}\n#viewport:fullscreen .game-hud{z-index:40}\n#viewport:fullscreen .game-char-overlay{z-index:80}\n.game-hud-header{justify-content:flex-start}.game-hud-header b{margin-right:auto}\n.game-hud .game-hud-header button{font-size:12px}\n@media(max-width:720px){.wm45-public #publicFullscreenBtn{padding:6px 7px;font-size:11px}.game-hud{max-width:calc(100vw - 18px);top:9px;left:9px}}\n'''
idx=s.rfind('</style>')
assert idx!=-1
s=s[:idx]+extra+s[idx:]
p.write_text(s,encoding='utf-8')

p=ROOT/'game_sim.js'
s=p.read_text(encoding='utf-8')
s=s.replace('speed:82,height:90,selected:null', 'speed:82,height:38,marker:null,resumeTraffic:false,selected:null',1)
# Mark arrival while keeping last visible acknowledgement
s=s.replace('''   this.moving=this.waypoints.length>0;
   this.centerCamera();''','''   this.moving=this.waypoints.length>0;
   if(!this.moving&&this.marker?.valid&&this.marker.arrivedAt==null)this.marker.arrivedAt=this.elapsed+.65;
   this.centerCamera();''',1)
# Destination: replace entire func till next func
start=s.index('function wm46SetDestination(px,py){')
end=s.index('\nfunction wm46ShowCharacters(){',start)
s=s[:start]+'''function wm46SetDestination(px,py){
 const g=wm46Game;
 if(!g.active||g.paused)return;
 const pos={x:(px-vw/2)/zoom+cam.x,y:(py-vh/2)/zoom+cam.y};
 // Always acknowledge a tap. Invalid spots display a short red crossed target.
 if(!wm46WorldWalkable(pos.x,pos.y)){
  g.marker={...pos,valid:false,arrivedAt:g.elapsed+.85};
  notify('Điểm đến phải nằm trên đường, cầu hoặc vỉa hè.');requestDraw();return;
 }
 const origin={x:g.x,y:g.y};
 let route;
 if(wm46LineOpen(origin,pos))route=[pos];
 else{
  const tiles=wm46AStar(origin,pos);
  if(tiles)route=wm46Smoothed(tiles.concat(pos));
 }
 if(!route?.length){
  g.marker={...pos,valid:false,arrivedAt:g.elapsed+.85};
  notify('Chưa tìm được lối đi đến điểm đã chọn.');requestDraw();return;
 }
 g.waypoints=route;g.moving=true;g.animTime=0;
 g.marker={...pos,valid:true,arrivedAt:null};
 requestDraw();
}
// Draw last in the map canvas, above terrain and props, but never into stored Map data.
function wm47DrawClickMarker(c){
 const g=wm46Game,m=g.marker;if(!g.active||!m)return;
 if(m.arrivedAt!=null&&g.elapsed>m.arrivedAt){g.marker=null;return;}
 const p=toScreen(m.x,m.y),pulse=(Math.sin(g.elapsed*11)+1)*.5;
 const remain=m.arrivedAt==null?1:Math.max(0,Math.min(1,(m.arrivedAt-g.elapsed)/.85));
 const radius=9+pulse*3;
 c.save();c.globalAlpha=remain;
 c.lineWidth=2.4;c.strokeStyle=m.valid?'#ffe4a5':'#ff7373';
 c.fillStyle=m.valid?'rgba(35,135,97,.24)':'rgba(170,36,48,.20)';
 c.shadowColor=m.valid?'#173b30':'#5d1c22';c.shadowBlur=6;
 c.beginPath();c.arc(p.x,p.y,radius,0,Math.PI*2);c.fill();c.stroke();
 c.shadowBlur=0;
 c.beginPath();
 if(m.valid){
  c.moveTo(p.x-5,p.y);c.lineTo(p.x-1,p.y+4);c.lineTo(p.x+6,p.y-5);
 }else{
  c.moveTo(p.x-5,p.y-5);c.lineTo(p.x+5,p.y+5);c.moveTo(p.x+5,p.y-5);c.lineTo(p.x-5,p.y+5);
 }
 c.stroke();c.restore();
}
''' + s[end:]
# startup defaults and camera
s=s.replace('g.waypoints=[];g.facing=\'down\';g.moving=false;', 'g.waypoints=[];g.marker=null;g.facing=\'down\';g.moving=false;',1)
s=s.replace("g.height=Math.max(45,Math.min(130,Number($('gameCharHeight').value)||90))", "g.height=Math.max(18,Math.min(90,Number($('gameCharHeight').value)||38))",1)
s=s.replace(''' wm46LoadCharacter(selected);
 g.active=true;''',''' g.resumeTraffic=simMode;
 wm46LoadCharacter(selected);
 g.active=true;''',1) # simMode already toggled off by this point; need fix separately below
# actually resumeTraffic must be recorded before toggle
s=s.replace(''' if(simMode){g.switching=true;try{toggleSimulation(false);}finally{g.switching=false;}}
 g.lastEditorGrid''',''' g.resumeTraffic=simMode;
 if(simMode){g.switching=true;try{toggleSimulation(false);}finally{g.switching=false;}}
 g.lastEditorGrid''',1)
s=s.replace(''' g.resumeTraffic=simMode;
 wm46LoadCharacter(selected);''',''' wm46LoadCharacter(selected);''',1)
s=s.replace(''' $('gameSimToggle').textContent='■ Thoát Game';$('gamePause').textContent='⏸ Tạm dừng';''',''' $('gameSimToggle').textContent='■ Thoát Game';$('gamePause').textContent='⏸ Tạm dừng';
 $('gameLiveHeight').value=String(g.height);$('gameLiveHeightLabel').textContent=g.height+' px';''',1)
s=s.replace(''' g.active=false;cancelAnimationFrame(g.raf);g.raf=0;g.waypoints=[];g.moving=false;g.character=null;''',''' g.active=false;cancelAnimationFrame(g.raf);g.raf=0;g.waypoints=[];g.marker=null;g.moving=false;g.character=null;''',1)
s=s.replace(''' $('zoomLabel').textContent=Math.round(zoom*100)+'%';requestDraw();
}''',''' $('zoomLabel').textContent=Math.round(zoom*100)+'%';requestDraw();
 // In public /view, return to read-only traffic mode after leaving Game.
 if(window.WM45_VIEW&&g.resumeTraffic&&!simMode)toggleSimulation(true);
 g.resumeTraffic=false;
}''',1)
s=s.replace("$('gameCancelMove').onclick=()=>{wm46Game.waypoints=[];wm46Game.moving=false;};", "$('gameCancelMove').onclick=()=>{wm46Game.waypoints=[];wm46Game.moving=false;if(wm46Game.marker?.valid)wm46Game.marker.arrivedAt=wm46Game.elapsed+.6;};",1)
s=s.replace("$('gameCharHeight').oninput=e=>$('gameCharHeightLabel').textContent=e.target.value+' px';", "$('gameCharHeight').oninput=e=>$('gameCharHeightLabel').textContent=e.target.value+' px';\n$('gameLiveHeight').oninput=e=>{wm46Game.height=Number(e.target.value);wm46Game.centerCamera();$('gameCharHeight').value=e.target.value;$('gameCharHeightLabel').textContent=e.target.value+' px';$('gameLiveHeightLabel').textContent=e.target.value+' px';requestDraw();};",1)
# Appending modal to fullscreen viewport enables visible dialog after it is the fullscreen element.
s=s.replace(''' $('gameCharStart').disabled=!chars.length;
 $('gameCharacterModal').hidden=false;''',''' $('gameCharStart').disabled=!chars.length;
 wm47DockGameModal();
 $('gameCharacterModal').hidden=false;''',1)
# Append section near end above wm46ViewStyle
idx=s.index('const wm46ViewStyle=')
s=s[:idx]+'''// Fullscreen renders only the fullscreen element and its descendants.
function wm47DockGameModal(){
 const dialog=$('gameCharacterModal');
 const parent=document.fullscreenElement===viewport?viewport:document.body;
 if(dialog.parentElement!==parent)parent.appendChild(dialog);
}
document.addEventListener('fullscreenchange',wm47DockGameModal);
$('hudPlayGame').onclick=()=>wm46ShowCharacters();
$('publicFullscreenBtn').onclick=()=>{$('fullscreenBtn').click();};
$('gameFullscreen').onclick=()=>{$('fullscreenBtn').click();};
''' +s[idx:]
p.write_text(s,encoding='utf-8')

# Match public viewer to index, preserving viewer-specific local storage isolation prefix.
p=ROOT/'view'/'index.html'
view=p.read_text(encoding='utf-8')
start='<head><base href="../"><script>window.WM45_VIEW=true;'
assert start in view
prefix=view[view.index('<head>'):view.index('<meta charset=')]
index=(ROOT/'index.html').read_text(encoding='utf-8')
index=index.replace('<head>',prefix,1)
p.write_text(index,encoding='utf-8')
print('patched v47 files')
