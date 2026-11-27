from playwright.sync_api import sync_playwright
from pathlib import Path
with sync_playwright() as p:
 browser=p.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage','--disable-gpu'])
 page=browser.new_page(viewport={'width':1400,'height':850})
 errors=[]
 page.on('pageerror',lambda e: errors.append(str(e)))
 page.goto('http://127.0.0.1:8764/index.html',wait_until='domcontentloaded',timeout=45000)
 page.wait_for_timeout(4500)
 print('title',page.title())
 print('buttons',page.locator('#gameSimToggle').count(),'char count',page.evaluate('wm46Chars().length'))
 print('initial map',page.evaluate('map.size'))
 # Add a 15x15 connected road map for test without touching files
 page.evaluate('''() => {map.clear();for(let y=0;y<12;y++)for(let x=0;x<17;x++)map.set(key(x,y),{code:'305',artCode:'305',rotation:0,landType:0});cam.x=900;cam.y=650;requestDraw();}''')
 page.locator('#gameSimToggle').click()
 print('modal visible',page.locator('#gameCharacterModal').is_visible())
 print('selected',page.locator('#gameCharList .game-char-card').count())
 page.locator('#gameCharStart').click()
 print('game active',page.evaluate('wm46Game.active'),'HUD',page.locator('#gameHud').is_visible(),'simMode',page.evaluate('simMode'))
 state=page.evaluate('({x:wm46Game.x,y:wm46Game.y,cx:cam.x,cy:cam.y,walk:wm46Game.moving,ready:wm46Game.imgs.down.length})');print('state',state)
 # choose target visible to right + a little down in screen coords
 page.evaluate('''() => {wm46SetDestination(vw/2+120,vh/2+40);}''')
 print('path after click',page.evaluate('wm46Game.waypoints.length'))
 page.wait_for_timeout(1200)
 state2=page.evaluate('({x:wm46Game.x,y:wm46Game.y,cx:cam.x,cy:cam.y,walk:wm46Game.moving,frame:wm46Game.frame()?.naturalWidth})');print('after travel',state2)
 page.locator('#gameZoom').fill('175')
 print('zoom',page.evaluate('zoom'),'cam center offset',page.evaluate('Math.round((wm46Game.y-cam.y)*10)/10'))
 page.screenshot(path='/mnt/data/v46_game_test.png')
 page.locator('#gameExit').click()
 print('game exit',page.evaluate('wm46Game.active'),'restored zoom',page.evaluate('zoom'))
 print('errors',errors[:8])
 browser.close()
