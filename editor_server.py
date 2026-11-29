"""Thất Nghiệp Về Quê World Map Builder v37 local editor backend.
Run: python editor_server.py  (127.0.0.1:8054)
Only whitelisted Data JSON files may be saved.
"""
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from pathlib import Path
from threading import Lock
import scan_assets
import json
import os
import argparse
from urllib.parse import unquote, urlsplit
import tempfile
import webbrowser
from threading import Timer

ROOT = Path(__file__).resolve().parent
DATA = ROOT / 'Data'
ALLOWED = {'Asset_setup.json', 'Map_setup.json', 'House_setup.json', 'Room_setup.json'}
MAX_BYTES = 24_000_000
SCAN_LOCK=Lock()
PUBLIC=False
def read_assets_in_memory():
    # Direct read of Asset/Sprites directory. No subprocess, no generated files.
    with SCAN_LOCK:
        try:
            scan_assets.ASSET_SETUP=json.loads((DATA/'Asset_setup.json').read_text(encoding='utf-8'))
        except (OSError,ValueError,TypeError):
            scan_assets.ASSET_SETUP={}
        return scan_assets.scan()

class Handler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(ROOT), **kwargs)

    def respond(self, status, payload):
        raw = json.dumps(payload, ensure_ascii=False).encode('utf-8')
        self.send_response(status)
        self.send_header('Content-Type', 'application/json; charset=utf-8')
        self.send_header('Cache-Control','no-store')
        self.send_header('Content-Length',str(len(raw)))
        self.end_headers(); self.wfile.write(raw)

    def do_GET(self):
        # Asset registry comes directly from the source folder on EVERY load.
        # No extra Scan button or command is needed; only the local HTTP server.
        endpoint=urlsplit(self.path).path
        if endpoint in ('/view','/view/'):
            self.path='/view/index.html';return super().do_GET()
        if PUBLIC:
            if endpoint=='/':
                self.send_response(302);self.send_header('Location','/view/');self.end_headers();return
            allowed_scripts={'/map_edit_stroke.js','/supplemental_tiles.js','/asset_manifest.js','/asset_manifest.json','/construction_extension.js','/deco_editor.js','/asset_settings.js','/deco_lights.js','/deco_mesh.js','/v29_data.js','/wm38_ground.js','/wm30_menu.js','/wm45_library.js','/game_sim.js','/main_character_settings.js','/main_appearance.js','/contact_zones.js','/view/index.html','/view/gameplay.css','/view/bank-interior.js','/view/room-layout.js','/view/room-layout.css','/Asset/Sprites/Rooms/Bank/catalog.json','/view/town-layout.js','/view/economy-v64/index.html','/view/economy-v64/styles.css','/view/economy-v64/ui.js','/view/economy-v64/game-config.js','/view/economy-v64/config.js','/view/economy-v64/land_grid.js','/view/economy-v64/engine.js','/view/gameplay-core.js','/view/gameplay-ui.js','/view/catalog-v64.js','/view/catalog-art.js','/view/economy-v70/config.js','/view/economy-v70/land_grid.js','/view/economy-v70/engine.js','/api/state'}
            decoded=unquote(endpoint)
            allowed_data=decoded in {'/Data/'+f for f in ALLOWED}
            allowed_image=decoded.startswith(('/Asset/Sprites/', '/view/art/')) and '..' not in decoded.split('/') and Path(decoded).suffix.lower() in {'.png','.jpg','.jpeg','.webp'}
            if endpoint not in allowed_scripts and not allowed_data and not allowed_image:return self.respond(403,{'ok':False,'error':'Public viewer is read only'})
        if endpoint in ('/asset_manifest.js','/asset_manifest.json'):
            try:
                manifest=read_assets_in_memory()
                if endpoint.endswith('.json'): return self.respond(200,manifest)
                raw=('window.__ASSET_MANIFEST__ = '+json.dumps(manifest,ensure_ascii=False,separators=(',',':'))+';\n').encode('utf-8')
                self.send_response(200)
                self.send_header('Content-Type','application/javascript; charset=utf-8')
                self.send_header('Cache-Control','no-store')
                self.send_header('Content-Length',str(len(raw)))
                self.end_headers();self.wfile.write(raw)
                return
            except Exception as exc:
                print('Cannot read Asset/Sprites:',exc)
                return self.respond(500,{'ok':False,'error':str(exc)})
        if self.path.startswith('/api/state'):
            out={}
            for filename in sorted(ALLOWED):
                target=DATA/filename
                try: out[filename]=json.loads(target.read_text(encoding='utf-8'))
                except (OSError,ValueError):out[filename]=None
            return self.respond(200,{'ok':True,'files':out})
        return super().do_GET()

    def do_POST(self):
        if PUBLIC:return self.respond(403,{'ok':False,'error':'Public viewer is read only'})
        if self.path != '/api/save-json':
            return self.respond(404,{'ok':False,'error':'Endpoint không tồn tại'})
        try:
            size=int(self.headers.get('Content-Length','0'))
            if not 0<size<=MAX_BYTES: return self.respond(413,{'ok':False,'error':'JSON vượt giới hạn'})
            request=json.loads(self.rfile.read(size).decode('utf-8'))
            name=request.get('name')
            if name not in ALLOWED: return self.respond(400,{'ok':False,'error':'Tệp JSON này không nằm trong danh sách được phép lưu'})
            payload=request.get('value')
            if not isinstance(payload,dict):return self.respond(400,{'ok':False,'error':'JSON phải là object'})
            DATA.mkdir(parents=True,exist_ok=True)
            fd,tmp=tempfile.mkstemp(prefix='~'+name+'.',dir=DATA)
            try:
                with os.fdopen(fd,'w',encoding='utf-8') as f:
                    json.dump(payload,f,ensure_ascii=False,indent=2);f.write('\n');f.flush();os.fsync(f.fileno())
                os.replace(tmp,DATA/name)
            finally:
                if os.path.exists(tmp):os.unlink(tmp)
            self.respond(200,{'ok':True,'path':'Data/'+name})
        except (ValueError,TypeError,UnicodeDecodeError) as exc:
            self.respond(400,{'ok':False,'error':str(exc)})
        except Exception as exc:
            self.respond(500,{'ok':False,'error':str(exc)})

if __name__=='__main__':
    parser=argparse.ArgumentParser()
    parser.add_argument('--public',action='store_true',help='Read-only viewer; no editor or JSON writes')
    parser.add_argument('--port',type=int,default=None)
    parser.add_argument('--no-browser',action='store_true',help='Start without opening a browser tab')
    args=parser.parse_args();PUBLIC=args.public
    port=args.port or (8080 if PUBLIC else 8054)
    host='0.0.0.0' if PUBLIC else '127.0.0.1'
    server=ThreadingHTTPServer((host,port),Handler)
    print(f'World Map Builder v54: http://127.0.0.1:{port}/'+('view/' if PUBLIC else 'index.html'),flush=True)
    if not PUBLIC and not args.no_browser:Timer(0.6,lambda:webbrowser.open(f'http://127.0.0.1:{port}/index.html')).start()
    try: server.serve_forever()
    except KeyboardInterrupt: print('Editor stopped')
    finally: server.server_close()
