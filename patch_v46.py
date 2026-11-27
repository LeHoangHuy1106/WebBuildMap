from pathlib import Path
p=Path('/mnt/data/v46/index.html');s=p.read_text(encoding='utf8')
s=s.replace('WORLD MAP BUILDER <span class="wm30-version">v45</span>','WORLD MAP BUILDER <span class="wm30-version">v46</span>',1)
s=s.replace('<button class="btn wm30-sim-button" id="simToggle"', '<button class="btn wm30-sim-button" id="gameSimToggle" type="button" title="Chọn nhân vật và thử đi bộ trong game">🎮 Mô phỏng Game</button>\n  <button class="btn wm30-sim-button" id="simToggle"',1)
marker='<div id="buildingModal"'
modal='''<div id="gameCharacterModal" class="game-char-overlay" hidden role="dialog" aria-modal="true" aria-label="Chọn nhân vật chính">
 <div class="game-char-dialog"><div class="game-char-header"><div><b>🎮 Game Simulation</b><p>Chọn Main Character trước khi bắt đầu</p></div><button id="gameCharClose" type="button" class="btn">✕</button></div>
 <div id="gameCharList" class="game-char-list"></div>
 <div class="game-char-controls"><label>Kích thước Main <input id="gameCharHeight" type="range" min="45" max="130" value="90" step="5"/><output id="gameCharHeightLabel">90 px</output></label><label>Tốc độ đi bộ <input id="gameCharSpeed" type="range" min="35" max="160" value="82" step="1"/><output id="gameCharSpeedLabel">82 px/giây</output></label></div>
 <div class="game-char-footer"><span id="gameCharHint">Click trên đường/vỉa hè để nhân vật tìm đường đến.</span><button id="gameCharStart" class="btn primary" type="button">▶ Vào Game</button></div></div></div>
'''
assert marker in s;s=s.replace(marker,modal+marker,1)
# hud just before floating toast in viewport
marker='<div class="toast" id="toast"></div>'
hud='''<div id="gameHud" class="game-hud" hidden><div class="game-hud-header"><b>🎮 GAME SIMULATION</b><button type="button" id="gameExit" class="game-hud-exit">✕ Thoát</button></div><div class="game-hud-row"><span id="gamePosInfo">X: 0 • Y: 0</span><span id="gameMotionInfo">Idle</span></div><div class="game-hud-row"><button id="gamePause" type="button">⏸ Tạm dừng</button><button id="gameCancelMove" type="button">◎ Dừng tại đây</button></div><div class="game-hud-row"><label>Camera zoom <input type="range" id="gameZoom" min="35" max="250" value="100" step="5"/></label><output id="gameZoomLabel">100%</output></div><small>Click điểm đến để đi bộ · Main luôn ở chính giữa.</small></div>'''
assert marker in s;s=s.replace(marker,hud+marker,1)
# CSS near end style before final </style>
css='''
/* v46 - Game Simulation with playable main character. */
.game-char-overlay[hidden],.game-hud[hidden]{display:none!important}
.game-char-overlay{position:fixed;inset:0;z-index:5010;background:#071426c9;display:flex;align-items:center;justify-content:center;padding:20px}
.game-char-dialog{background:#15253c;border:1px solid #526781;border-radius:16px;color:#eaf1f9;width:min(660px,96vw);max-height:90vh;overflow:auto;padding:20px;box-shadow:0 25px 80px #0009}
.game-char-header{display:flex;justify-content:space-between;align-items:center}.game-char-header b{font-size:19px}.game-char-header p{font-size:12px;color:#b3c5dc;margin:7px 0 14px}
.game-char-list{display:grid;grid-template-columns:repeat(auto-fill,minmax(135px,1fr));gap:12px;min-height:130px}
.game-char-card{display:flex;flex-direction:column;align-items:center;gap:8px;border:2px solid #3c536e;border-radius:13px;background:#1c3450;color:#e7eef7;padding:12px;cursor:pointer;font-weight:700}
.game-char-card.selected{border-color:#efc18c;background:#294b65}.game-char-card img{width:100px;height:125px;object-fit:contain}
.game-char-controls{display:grid;grid-template-columns:1fr 1fr;gap:15px;margin-top:18px}.game-char-controls label{display:grid;gap:8px;font-size:12px;font-weight:700}.game-char-controls output{color:#edbd83}
.game-char-footer{display:flex;justify-content:space-between;align-items:center;gap:12px;margin-top:19px}.game-char-footer span{font-size:11px;color:#b3c5dc}
.game-sim-active .sidebar,.game-sim-active .inspector,.game-sim-active .toolsbar,.game-sim-active .canvas-help,.game-sim-active .status{display:none!important}
.game-sim-active .viewport{cursor:crosshair!important}.game-sim-active .wm30-sim-button#gameSimToggle{background:#d79e56;color:#192738;border-color:#eac087}
.game-hud{position:absolute;top:16px;left:16px;width:min(325px,calc(100vw - 32px));z-index:30;background:#11243ee9;color:#ecf4ff;border:1px solid #405c7e;border-radius:13px;padding:12px 14px;box-shadow:0 6px 24px #07142855;pointer-events:auto;font-size:12px}
.game-hud-header,.game-hud-row{display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:9px}.game-hud-header b{color:#f2c78f}
.game-hud button{border:1px solid #5e799a;background:#26435f;color:white;border-radius:7px;padding:6px 9px;font-size:11px;cursor:pointer}
.game-hud button.game-hud-exit{background:#573b42;border-color:#795563}.game-hud label{display:flex;align-items:center;gap:7px}.game-hud input[type=range]{width:126px}.game-hud small{color:#b6c9dc}
'''
assert '</style>' in s;s=s.replace('</style>',css+'</style>',1)
s=s.replace('<script src="wm45_library.js"></script>','<script src="wm45_library.js"></script>\n<script src="game_sim.js"></script>',1)
p.write_text(s,encoding='utf8')
# Y-sort static scene; render main as an equal world object, not a flat HUD overlay
p=Path('/mnt/data/v46/deco_editor.js');s=p.read_text(encoding='utf8');s=s.replace(" if(typeof constructionSceneItems==='function')objects.push(...constructionSceneItems());\n objects.push(...decoSceneItems());objects.sort((a,b)=>a.worldY-b.worldY);"," if(typeof constructionSceneItems==='function')objects.push(...constructionSceneItems());\n objects.push(...decoSceneItems());\n if(window.wm46Game?.active){const player=window.wm46Game.sceneItem();if(player)objects.push(player);}\n objects.sort((a,b)=>a.worldY-b.worldY);",1)
p.write_text(s,encoding='utf8')
# server allow script in public mode; /view page references game_sim.js
p=Path('/mnt/data/v46/editor_server.py');s=p.read_text(encoding='utf8');s=s.replace("'/wm45_library.js','/view/index.html'","'/wm45_library.js','/game_sim.js','/view/index.html'",1);s=s.replace('World Map Builder v45:', 'World Map Builder v46:');p.write_text(s,encoding='utf8')
# Add new script tag in view/index.html, and game HTML and styles by syncing patched editor view preserving header WM45_VIEW + base
p=Path('/mnt/data/v46/view/index.html');v=p.read_text(encoding='utf8')
v=v.replace('WORLD MAP BUILDER <span class="wm30-version">v45</span>','WORLD MAP BUILDER <span class="wm30-version">v46</span>',1)
v=v.replace('<button class="btn wm30-sim-button" id="simToggle"','<button class="btn wm30-sim-button" id="gameSimToggle" type="button" title="Chọn nhân vật và thử đi bộ trong game">🎮 Mô phỏng Game</button>\n  <button class="btn wm30-sim-button" id="simToggle"',1)
assert '<div id="buildingModal"' in v;v=v.replace('<div id="buildingModal"',modal+'<div id="buildingModal"',1)
assert marker in v;v=v.replace(marker,hud+marker,1)
assert '</style>' in v;v=v.replace('</style>',css+'</style>',1)
assert '<script src="wm45_library.js"></script>' in v;v=v.replace('<script src="wm45_library.js"></script>','<script src="wm45_library.js"></script>\n<script src="game_sim.js"></script>',1)
p.write_text(v,encoding='utf8')
# build offline single HTML embed new JS and characters
p=Path('/mnt/data/v46/build_standalone.py');s=p.read_text(encoding='utf8')
needle="    for group in ('roads','deco','constructions'):"
addition="""    for character in manifest.get('mainCharacters',[]):
        character['files']=[inline(path) for path in character.get('files',[])]
        character['frames']={direction:[inline(path) for path in paths] for direction,paths in character.get('frames',{}).items()}
        character['idle']={direction:([inline(path) for path in value] if isinstance(value,list) else inline(value)) for direction,value in character.get('idle',{}).items()}
"""
assert needle in s;s=s.replace(needle,addition+needle,1)
needle="    OUT.write_text(source,encoding='utf-8')"
assert needle in s;s=s.replace(needle,"    source=source.replace('<script src=\"game_sim.js\"></script>','<script>'+(ROOT/'game_sim.js').read_text(encoding='utf-8')+'</script>',1)\n"+needle,1)
p.write_text(s,encoding='utf8')
print('patch applied')
