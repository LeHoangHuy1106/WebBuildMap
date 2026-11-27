from pathlib import Path
idx=Path('/mnt/data/v48/index.html')
s=idx.read_text(encoding='utf-8')
# Add main to same Y-sorted live world, not static renderer.
a=""" const objects=sceneObjects.map(o=>({worldY:o.worldY,kind:'world',object:o}));
 if(typeof constructionSceneItems==='function')"""
b=""" const objects=sceneObjects.map(o=>({worldY:o.worldY,kind:'world',object:o}));
 // v48: Main lives in the SAME scene as cars, pedestrians, lights and props.
 if(window.wm46Game?.active){
  const main=window.wm46Game.sceneItem();
  if(main)objects.push({worldY:main.worldY,kind:'world',object:main});
 }
 if(typeof constructionSceneItems==='function')"""
assert a in s;s=s.replace(a,b,1)
s=s.replace('WORLD MAP BUILDER <span class="wm30-version">v47</span>','WORLD MAP BUILDER <span class="wm30-version">v48</span>')
idx.write_text(s,encoding='utf-8')
p=Path('/mnt/data/v48/game_sim.js')
s=p.read_text(encoding='utf-8')
s=s.replace('const wm46Game = {','const wm46Game = {',1)
s=s.replace('speed:82,height:38,marker:null,resumeTraffic:false,selected:null,','speed:82,height:38,walkFps:8.5,idleFps:.8,sortY:.97,marker:null,resumeTraffic:false,previousSimPaused:false,selected:null,',1)
s=s.replace('sceneItem(){return {worldY:this.y,draw:()=>this.drawCharacter(),drawGroundShadow:(c)=>this.drawFeet(c)};},','sceneItem(){return {worldY:this.y+(this.sortY-1)*this.height,draw:()=>this.drawCharacter(),drawGroundShadow:(c)=>this.drawFeet(c)};},',1)
s=s.replace('Math.floor(this.elapsed*.8)', 'Math.floor(this.elapsed*this.idleFps)',1)
s=s.replace('Math.floor(this.animTime*8.5)','Math.floor(this.animTime*this.walkFps)',1)
a=''' g.resumeTraffic=simMode;
 if(simMode){g.switching=true;try{toggleSimulation(false);}finally{g.switching=false;}}
 g.lastEditorGrid=showGrid;g.lastEditorTool=tool;g.lastZoom=zoom;g.lastCamera={...cam};'''
b=''' // Game Simulation must be an extension of the full running traffic world.
 // Preserve the existing cars, pedestrians and world clock if traffic already runs.
 g.resumeTraffic=simMode;
 g.previousSimPaused=simMode?simPaused:false;
 g.lastEditorGrid=showGrid;g.lastEditorTool=tool;g.lastZoom=zoom;g.lastCamera={...cam};
 if(!simMode){toggleSimulation(true);if(!simMode){notify('Chưa bật được mô phỏng thế giới. Kiểm tra các ô Map lỗi trước khi chơi.');return;}}
 // A live game starts the shared world clock; restore the old paused state on exit.
 simPaused=false;simLast=0;'''
assert a in s;s=s.replace(a,b,1)
s=s.replace(" g.height=Math.max(18,Math.min(90,Number($('gameCharHeight').value)||38));g.speed=Math.max(35,Math.min(160,Number($('gameCharSpeed').value)||82));\n wm46LoadCharacter(selected);",""" const charSettings=wm48SettingsFor(selected);
 g.height=Math.max(18,Math.min(90,Number($('gameCharHeight').value)||charSettings.height));
 g.speed=Math.max(35,Math.min(160,Number($('gameCharSpeed').value)||charSettings.speed));
 g.walkFps=charSettings.walkFps;g.idleFps=charSettings.idleFps;g.sortY=charSettings.sortY;
 wm46LoadCharacter(selected);""",1)
a=""" cam.x=g.lastCamera.x;cam.y=g.lastCamera.y;zoom=g.lastZoom;showGrid=g.lastEditorGrid;
 $('zoomLabel').textContent=Math.round(zoom*100)+'%';requestDraw();
 // In public /view, return to read-only traffic mode after leaving Game.
 if(window.WM45_VIEW&&g.resumeTraffic&&!simMode)toggleSimulation(true);
 g.resumeTraffic=false;"""
b=""" // Exit game without destroying the existing traffic world. If game was
 // launched from the editor, tear down only the simulation it started.
 if(!g.resumeTraffic&&!window.WM45_VIEW&&simMode){
  g.switching=true;try{toggleSimulation(false);}finally{g.switching=false;}
 }else if(g.resumeTraffic&&simMode){
  simPaused=g.previousSimPaused;simLast=0;
 }
 cam.x=g.lastCamera.x;cam.y=g.lastCamera.y;zoom=g.lastZoom;
 showGrid=!simMode&&g.lastEditorGrid;
 $('zoomLabel').textContent=Math.round(zoom*100)+'%';requestDraw();
 g.resumeTraffic=false;"""
assert a in s;s=s.replace(a,b,1)
# prevent simultaneous incompatible user action: new traffic toggle causes transition stop, then normal click event toggles sim.
# No explicit need.
# pause synchronizes shared world clock
s=s.replace("$('gamePause').onclick=()=>{const g=wm46Game;g.paused=!g.paused;g.lastFrame=0;$('gamePause').textContent=g.paused?'▶ Tiếp tục':'⏸ Tạm dừng';};", "$('gamePause').onclick=()=>{const g=wm46Game;g.paused=!g.paused;simPaused=g.paused;simLast=0;g.lastFrame=0;$('gamePause').textContent=g.paused?'▶ Tiếp tục':'⏸ Tạm dừng';};",1)
p.write_text(s,encoding='utf-8')
print('Patched shared Game Simulation render + lifecycle')
