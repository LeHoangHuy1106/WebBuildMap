"""Scan Asset/Sprites into asset_manifest.json and asset_manifest.js.

Usage: python scan_assets.py
Bikes: exactly 3 PNG of any filename in each vehicle folder; manual down/right/top mapping.
Pedestrians: arbitrary number of PNG frames per direction, manual grouping supported.
Deco: Level_1 through Level_5, with legacy sprite identities from Data/Asset_setup.json.
Right is the base horizontal facing; runtime flips it for left.
"""
from __future__ import annotations
import json
import math
import re
import hashlib
from pathlib import Path
from collections import Counter
from urllib.parse import unquote

ROOT = Path(__file__).resolve().parent
ASSET = ROOT / 'Asset' / 'Sprites'
DATA = ROOT / 'Data'
try:
    ASSET_SETUP = json.loads((DATA / 'Asset_setup.json').read_text(encoding='utf-8'))
except (OSError, ValueError, TypeError):
    ASSET_SETUP = {}

def stable_id(kind: str, path: str) -> str:
    return kind.lower() + '_' + hashlib.sha1(path.lower().encode('utf-8')).hexdigest()[:12]

def natural_key(path):
    return [int(x) if x.isdigit() else x.lower() for x in re.split(r'(\d+)', str(path))]



def rel(path: Path) -> str:
    return path.relative_to(ROOT).as_posix().replace('%','%25').replace('#','%23').replace('?','%3F')


def asset_revision(path: Path) -> str:
    info = path.stat()
    return f'{info.st_mtime_ns:x}-{info.st_size:x}'


def scan() -> dict:
    manifest = {
        'version': 1,
        'root': 'Asset/Sprites',
        'vehicles': {'bikes': [], 'cars': []},
        'pedestrians': [],
        'mainCharacters': [],
        'invalidMainCharacters': [],
        'invalidPedestrians': [],
        'invalidBikes': [],
        'invalidCars': [],
        'roads': {str(i): [] for i in range(1, 6)},
        'deco': {str(i): [] for i in range(1, 6)},
        'decoGroups': {},
        'decoSortPoints': {},  # legacy v24 fallback only
        'decoLights': {},  # v27: asset-level nighttime lighting
        'decoMesh': {},  # v28: shared per-asset deformation control points
        'assetSortY': {},  # single Y-only point for each shared sprite asset
        'constructions': {str(i): [] for i in range(1, 6)},
        'trafficLights': {},
        'constructionAssets': {'houses': [], 'interiors': [], 'doors': []},
        'houseConfigs': {},
    }
    # v29: load EVERY valid folder, independent of PNG names. The owner can remap
    # images to down/right/top and change pedestrian frame counts in Asset Setup.
    bike_root = ASSET / 'Vehicles' / 'Bikes'
    if bike_root.is_dir():
        for folder in sorted((p for p in bike_root.iterdir() if p.is_dir()), key=lambda p:natural_key(p.name)):
            parts = sorted(folder.glob('*.png'), key=lambda p:natural_key(p.name))
            if len(parts) != 3:
                manifest['invalidBikes'].append({'id': folder.name, 'reason':f'Cần đúng 3 PNG, đang có {len(parts)}'})
                continue
            paths = [rel(p) for p in parts]
            chosen = ASSET_SETUP.get('vehicleFrames', {}).get(folder.name, {})
            def selected(direction, index):
                for value in (chosen.get(direction), next((x for x in paths if re.search(rf'[_\-]{direction}(?:\.|[_\-])',x,re.I)), None), paths[index]):
                    if value in paths: return value
                return paths[index]
            selected_frames = {d:selected(d,i) for i,d in enumerate(('down','right','top'))}
            if len(set(selected_frames.values())) < 3:
                unused=[v for v in paths if v not in selected_frames.values()]
                for d in ('down','right','top'):
                    if list(selected_frames.values()).count(selected_frames[d]) > 1:
                        selected_frames[d] = unused.pop(0) if unused else paths[('down','right','top').index(d)]
            manifest['vehicles']['bikes'].append({'id':folder.name,'assetId':stable_id('bike',rel(folder)),
                'category':'bike', 'files':paths, **selected_frames})
    person_root = ASSET / 'Pedestrians'
    if person_root.is_dir():
        for folder in sorted((p for p in person_root.iterdir() if p.is_dir()),key=lambda p:natural_key(p.name)):
            parts=sorted(folder.glob('*.png'),key=lambda p:natural_key(p.name))
            if not parts:
                manifest['invalidPedestrians'].append({'id':folder.name,'reason':'Thư mục không có PNG'})
                continue
            paths=[rel(p) for p in parts]
            saved=ASSET_SETUP.get('pedestrianFrames', {}).get(folder.name, {})
            frames={}
            for direction,words in [('down',('down',)),('right',('right',)),('up',('up','top'))]:
                found=[x for x in paths if re.search(r'[_\-]('+ '|'.join(words)+r')[_\-]',Path(x).stem,re.I)]
                frames[direction] = found
            if any(not values for values in frames.values()):
                count=len(paths)//3
                frames={'down':paths[:count], 'right':paths[count:2*count], 'up':paths[2*count:]}
            for direction in ('down','right','up'):
                custom=saved.get(direction)
                if isinstance(custom,list) and custom and all(v in paths for v in custom):
                    frames[direction]=custom
            manifest['pedestrians'].append({'id':folder.name,'assetId':stable_id('pedestrian',rel(folder)),
                'files':paths, 'frames':frames})

    car_root = ASSET / 'Vehicles' / 'Cars'
    if car_root.is_dir():
        for folder in sorted((p for p in car_root.iterdir() if p.is_dir()),key=lambda p:natural_key(p.name)):
            sprites=sorted(folder.glob('*.png'),key=lambda p:natural_key(p.name))
            if len(sprites)!=3:
                manifest['invalidCars'].append({'id':folder.name,'reason':f'Cần đúng 3 PNG, đang có {len(sprites)}'})
                continue
            paths=[rel(p) for p in sprites]
            chosen=ASSET_SETUP.get('vehicleFrames',{}).get('Cars/'+folder.name,{})
            def choose(direction,ix):
                return next((p for p in (chosen.get(direction),next((p for p in paths if re.search(rf'[_\-]{direction}(?:\.|[_\-])',p,re.I)),None),paths[ix]) if p in paths),paths[ix])
            dirs={d:choose(d,i) for i,d in enumerate(('down','right','top'))}
            if len(set(dirs.values()))!=3:
                dirs=dict(zip(('down','right','top'),paths))
            manifest['vehicles']['cars'].append({'id':folder.name,'assetId':stable_id('car',rel(folder)),
                'category':'car','files':paths,**dirs})
    # v46: independent playable Main Character library. Each folder contains 20 visible
    # PNG frames: walk up 5, down 5, right 5, idle front/front/back/right/left.
    # Ignore tiny placeholder sprites instead of letting them blank animation.
    from struct import unpack
    char_root=ASSET/'MainCharacters'
    if char_root.is_dir():
        for folder in sorted((p for p in char_root.iterdir() if p.is_dir()),key=lambda p:natural_key(p.name)):
            raw=sorted(folder.glob('*.png'),key=lambda p:natural_key(p.name))
            visible=[]
            for img in raw:
                try:
                    with img.open('rb') as handle: header=handle.read(24)
                    if header[:8]!=b'\x89PNG\r\n\x1a\n':continue
                    w,h=unpack('>II',header[16:24])
                    if w<12 or h<12:continue
                    visible.append(rel(img))
                except (OSError,ValueError):pass
            if len(visible)!=20:
                manifest['invalidMainCharacters'].append({'id':folder.name,'found':len(visible),'reason':'Cần đúng 20 frame có ảnh hợp lệ: 5 up, 5 down, 5 right, 5 idle'})
                continue
            character={'id':folder.name,'assetId':stable_id('main',rel(folder)),'name':folder.name,
                'frames':{'up':visible[:5],'down':visible[5:10],'right':visible[10:15]},
                'idle':{'down':visible[15:17],'up':visible[17],'right':visible[18],'left':visible[19]},
                'files':visible}
            for direction in ('up_right','down_right'):
                poses=sorted((folder/'diagonal').glob(direction+'_*.png'),key=lambda p:natural_key(p.name))
                if len(poses)>=4:
                    character.setdefault('diagonal',{})[direction]=[rel(p) for p in poses]
            manifest['mainCharacters'].append(character)

    # Road codes follow xab (x=level-1); images are named 000.png .. 412.png.
    for group, target in [('Roads', 'roads'), ('Constructions', 'constructions')]:
        for level in range(1, 6):
            folder = ASSET / group / f'Level_{level}'
            for path in sorted(folder.rglob('*.png')):
                value = {'id': path.stem, 'path': rel(path), 'level': level}
                if group == 'Roads':
                    if not re.fullmatch(r'\d{3}', path.stem) or int(path.stem[0]) != level - 1:
                        continue
                    value['code'] = path.stem
                manifest[target][str(level)].append(value)

    # One authoritative file in Asset/Sprites/Deco/ controls all Deco sorting anchors.
    # Keys use a stable Group/asset_id, values are normalized within the PNG.
    deco_sort_path = ASSET / 'Deco' / 'deco_sort_points.json'
    if deco_sort_path.is_file():
        try:
            raw = json.loads(deco_sort_path.read_text(encoding='utf-8'))
            if not isinstance(raw, dict) or not isinstance(raw.get('points', {}), dict):
                raise ValueError('Expected an object with a points dictionary')
            for k, xy in raw.get('points', {}).items():
                if not isinstance(k, str) or not re.fullmatch(r'[A-Za-z][A-Za-z0-9_-]*/[^/]+', k) or not isinstance(xy, dict):
                    continue
                try:
                    x, y = float(xy['x']), float(xy['y'])
                except (ValueError, TypeError, KeyError):
                    continue
                if 0 <= x <= 1 and 0 <= y <= 1:
                    manifest['decoSortPoints'][k] = {'x': x, 'y': y}
                else:
                    print(f'WARNING: Deco sort point {k} must be between 0 and 1')
        except (OSError, ValueError) as exc:
            print(f'WARNING: Failed to load {deco_sort_path}: {exc}')

    # v25 authoritative shared asset settings (Y-only; the X anchor is ALWAYS center).
    sort_config = ASSET / 'asset_sort_y.json'
    if sort_config.is_file():
        try:
            data = json.loads(sort_config.read_text(encoding='utf-8'))
            for name, value in data.get('points', {}).items():
                if not isinstance(name, str) or not isinstance(value, (int, float)):
                    continue
                y = float(value)
                if 0 <= y <= 1:
                    manifest['assetSortY'][name] = y
                else:
                    print(f'WARNING: Sort Y for {name} outside 0..1')
        except (OSError, ValueError, AttributeError, TypeError) as exc:
            print(f'WARNING: Invalid asset_sort_y.json: {exc}')
    else:
        # Old v24 project files still load; export once in Asset Settings to migrate.
        manifest['assetSortY'].update({f'Deco/{key}': pos['y']
                                        for key, pos in manifest['decoSortPoints'].items()})

    # Shared Deco night lights. Local-image pixel coordinates, independently of map placement.
    lights_file = ASSET / 'deco_lights.json'
    if lights_file.is_file():
        try:
            payload = json.loads(lights_file.read_text(encoding='utf-8'))
            groups = payload.get('assets', {})
            if not isinstance(groups, dict):
                raise ValueError('assets must be an object')
            for asset_key, lights in groups.items():
                if not isinstance(asset_key,str) or not re.fullmatch(r'Deco/[A-Za-z][A-Za-z0-9_-]*/[^/]+', asset_key) or not isinstance(lights,list):
                    continue
                checked=[]
                for entry in lights[:100]:
                    if not isinstance(entry,dict) or entry.get('shape') not in ('circle','rect'):
                        continue
                    if not re.fullmatch(r'#[0-9A-Fa-f]{6}',str(entry.get('color','#ffd38c'))):
                        continue
                    try:
                        numeric={k:float(entry.get(k,default)) for k,default in [('x',0),('y',0),('radius',35),('width',42),('height',24),('intensity',.65)]}
                        if not all(math.isfinite(v) for v in numeric.values()):
                            continue
                    except (TypeError,ValueError):
                        continue
                    numeric['intensity']=max(0,min(3,numeric['intensity']))
                    checked.append(dict(id=str(entry.get('id',f'light_{len(checked)}')),shape=entry['shape'],color=entry['color'],**numeric))
                manifest['decoLights'][asset_key]=checked
        except (OSError,ValueError,TypeError) as exc:
            print(f'WARNING: Invalid deco_lights.json: {exc}')

    # v28: Mesh control points are stored per Deco asset (never per map tile).
    mesh_file = ASSET / 'deco_mesh.json'
    if mesh_file.is_file():
        try:
            d = json.loads(mesh_file.read_text(encoding='utf-8'))
            assets = d.get('assets', {})
            if not isinstance(assets, dict):
                raise ValueError('Mesh assets must be an object')
            def clamped(val, default, lo, hi):
                try:
                    val = float(val)
                    return max(lo, min(hi, val)) if math.isfinite(val) else default
                except (TypeError, ValueError):
                    return default
            for asset_key, config in assets.items():
                if not isinstance(asset_key, str) or not re.fullmatch(r'Deco/[A-Za-z][A-Za-z0-9_-]*/[^/]+', asset_key) or not isinstance(config, dict):
                    continue
                points = []
                for i, p in enumerate(config.get('points', [])[:10] if isinstance(config.get('points'), list) else []):
                    if not isinstance(p, dict):
                        continue
                    points.append(dict(id=str(p.get('id', f'p{i}'))[:50],
                        x=clamped(p.get('x'), .5, 0, 1), y=clamped(p.get('y'), .35, 0, 1),
                        radius=clamped(p.get('radius'), 9, 0, 100),
                        influence=clamped(p.get('influence'), 36, 2, 250),
                        speed=clamped(p.get('speed'), 1.2, .1, 4),
                        randomness=clamped(p.get('randomness'), .8, 0, 1)))
                manifest['decoMesh'][asset_key] = dict(enabled=config.get('enabled') is True,
                                                       grid=round(clamped(config.get('grid'), 5, 3, 7)), points=points)
        except (OSError, ValueError, TypeError) as exc:
            print(f'WARNING: Invalid deco_mesh.json: {exc}')

    deco_root = ASSET / 'Deco'
    assignments = ASSET_SETUP.get('decoFrames', {})
    legacy_by_name = {}
    for asset_id, record in ASSET_SETUP.get('assets', {}).items():
        if record.get('kind') != 'Deco':
            continue
        for frame in record.get('frames', []):
            old_path = frame['path']
            if not old_path.startswith('Asset/Sprites/Deco/') or re.match(r'Asset/Sprites/Deco/Level_[1-5]/', old_path, re.I):
                continue
            name = unquote(Path(old_path).name).casefold()
            legacy_by_name.setdefault(name, []).append((asset_id, record, frame))

    level_files = []
    for level in range(1, 6):
        folder = deco_root / f'Level_{level}'
        if folder.is_dir():
            level_files.extend((level, img) for img in sorted(folder.iterdir(), key=natural_key)
                               if img.is_file() and img.suffix.lower() == '.png')
    name_counts = Counter(img.name.casefold() for _, img in level_files)
    level_assets = {}
    for level, img in level_files:
        path = rel(img)
        revision_path = f'{path}?art={asset_revision(img)}'
        name = img.name.casefold()
        candidates = legacy_by_name.get(name, [])
        matching = [(aid, r, f) for aid, r, f in candidates
                    if assignments.get(r['group'] + '/' + r['name'], {}).get(f['path'], f.get('level')) == level]
        matches = matching or (candidates if name_counts[name] == 1 else [])
        if len(matches) == 1:
            asset_id, record, frame = matches[0]
            frame = {**frame, 'path': revision_path, 'sourcePath': frame['path'], 'level': level, 'folderLevel': level}
            row = level_assets.setdefault(asset_id, {'id': record['name'], 'group': record['group'], 'assetId': asset_id, 'frames': []})
        else:
            group = f'Level_{level}'
            asset_id = 'deco_' + group + '/' + img.stem
            row = level_assets.setdefault(asset_id, {'id': img.stem, 'group': group, 'assetId': asset_id, 'frames': []})
            frame = {'id': asset_id, 'path': revision_path, 'sourcePath': path, 'level': level, 'folderLevel': level, 'order': 0}
        row['frames'].append(frame)
        manifest['deco'][str(level)].append(frame)
    for row in level_assets.values():
        row['frames'].sort(key=lambda frame: frame.get('order', 0))
        row['path'] = row['frames'][0]['path']
        row['sourcePath'] = row['frames'][0]['sourcePath']
        manifest['decoGroups'].setdefault(row['group'], []).append(row)

    # An older checkout can still open sprites in the former layout.
    def add_deco(group, aid, files):
        if not files: return
        asset_key=group+'/'+aid
        if stable_id('deco',asset_key) in level_assets: return
        chosen=assignments.get(asset_key,{})
        frames=[]
        for i,img in enumerate(files):
            path=rel(img)
            level=chosen.get(path,chosen.get(img.relative_to(ROOT).as_posix(),i+1 if len(files)==5 else None))
            level=int(level) if str(level) in ('1','2','3','4','5') else None
            frames.append({'id':stable_id('frame',path),'path':path,'level':level,'order':i})
        manifest['decoGroups'].setdefault(group,[]).append({'id':aid,'assetId':stable_id('deco',asset_key),'group':group,'path':frames[0]['path'],'frames':frames})
    if deco_root.is_dir():
        for folder in sorted((x for x in deco_root.iterdir() if x.is_dir()),key=lambda x:natural_key(x.name)):
            if re.fullmatch(r'Level_[1-5]',folder.name,re.I): continue
            direct=sorted(folder.glob('*.png'),key=lambda x:natural_key(x.name))
            if len(direct)==5:
                add_deco('_flat',folder.name,direct)
            else:
                for img in direct: add_deco(folder.name,img.stem,[img])
            for sub in sorted((x for x in folder.iterdir() if x.is_dir()),key=lambda x:natural_key(x.name)):
                add_deco(folder.name,sub.name,sorted(sub.glob('*.png'),key=lambda x:natural_key(x.name)))

    # Traffic lights are operational traffic assets, never Deco.
    traffic_root=ASSET/'Traffic'
    manifest['trafficLevels']={str(i):[] for i in range(1,6)}
    if traffic_root.is_dir():
        for level in range(1,6):
            for dirname in (f'level{level}', f'Level_{level}'):
                folder=traffic_root/dirname
                if not folder.is_dir(): continue
                for img in sorted(folder.rglob('*.png'),key=lambda x:natural_key(x.name)):
                    row={'id':img.stem,'assetId':stable_id('traffic',rel(img)),
                         'path':rel(img),'level':level}
                    manifest['trafficLevels'][str(level)].append(row)
                    if level == 4 and img.stem.startswith('traffic_light_'):
                        manifest['trafficLights'][img.stem.split('_')[-1]]=rel(img)

    def construction_asset(path, kind, level):
        asset_path = rel(path)
        return {'id': path.stem, 'assetId': stable_id(kind, asset_path), 'path': asset_path,
                'level': level, 'sourceLevel': level,
                'revision': asset_revision(path)}

    # Standardized modular construction assets, independent of generic Constructions cards.
    for level in range(1, 6):
        base=ASSET/'Constructions'/f'Level_{level}'
        for folder, destination in [('Houses','houses'),('Interiors','interiors'),('ClosedDoors','doors')]:
            for p in sorted((base/folder).glob('*.png')):
                row=construction_asset(p,destination,level)
                if destination=='interiors':
                    m=re.fullmatch(r'(\d{2})_(\d{2})',p.stem)
                    if not m or int(m.group(1))!=level or not 1<=int(m.group(2))<=35: continue
                    row['industry']=int(m.group(2))
                manifest['constructionAssets'][destination].append(row)
    for folder,destination in [('Houses','houses'),('ClosedDoors','doors')]:
        for p in sorted((ASSET/'Constructions'/folder).glob('*.png')):
            manifest['constructionAssets'][destination].append(construction_asset(p,destination,0))
    for destination in ('houses','doors'):
        levels=ASSET_SETUP.get('constructionLevels',{})
        for row in manifest['constructionAssets'][destination]:
            val=levels.get(row['assetId'],row['level'])
            if str(val) in ('0','1','2','3','4','5'): row['level']=int(val)
    # The industry registry is fixed in gameplay (01..35). Every level must have
    # exactly one interior per category; missing images are reported, never fabricated.
    manifest['interiorValidation']={}
    for level in range(1,6):
        items=[i for i in manifest['constructionAssets']['interiors'] if i['level']==level]
        slots={k:0 for k in range(1,36)}
        for i in items: slots[i.get('industry',0)]=slots.get(i.get('industry',0),0)+1
        missing=[i for i in range(1,36) if slots[i]==0]
        duplicates=[i for i in range(1,36) if slots[i]>1]
        manifest['interiorValidation'][str(level)]={'expected':35,'found':len(items),'missing':missing,'duplicates':duplicates}
    house_file=ROOT/'houses.json'
    if house_file.exists():
        try: manifest['houseConfigs']=json.loads(house_file.read_text(encoding='utf-8')).get('houses',{})
        except (ValueError,OSError): manifest['houseConfigs']={}
    # Unified Asset Setup is authoritative when present.
    if isinstance(ASSET_SETUP.get('assetSortY'),dict): manifest['assetSortY'].update(ASSET_SETUP['assetSortY'])
    if isinstance(ASSET_SETUP.get('decoLights'),dict): manifest['decoLights'].update(ASSET_SETUP['decoLights'])
    if isinstance(ASSET_SETUP.get('decoMesh'),dict): manifest['decoMesh'].update(ASSET_SETUP['decoMesh'])
    if isinstance(ASSET_SETUP.get('houseConfigs'),dict): manifest['houseConfigs'].update(ASSET_SETUP['houseConfigs'])
    return manifest


def save(manifest: dict) -> None:
    text = json.dumps(manifest, ensure_ascii=False, indent=2)
    (ROOT / 'asset_manifest.json').write_text(text, encoding='utf-8')
    (ROOT / 'asset_manifest.js').write_text('window.__ASSET_MANIFEST__ = ' + json.dumps(manifest, ensure_ascii=False, separators=(',', ':')) + ';\n', encoding='utf-8')


if __name__ == '__main__':
    m = scan()
    save(m)
    print(f"{len(m['vehicles']['bikes'])} Bikes hợp lệ, {len(m['invalidBikes'])} Bikes lỗi, "
          f"{sum(map(len, m['roads'].values()))} road tiles")
    for error in m['invalidBikes']:
        print('ERROR:', error)
