"""Build a fully offline single-file HTML with all current manifest images embedded.

Run: python scan_assets.py && python build_standalone.py
"""
from __future__ import annotations
import base64
import json
from pathlib import Path
from urllib.parse import unquote

ROOT=Path(__file__).resolve().parent
MANIFEST=ROOT/'asset_manifest.json'
INDEX=ROOT/'index.html'
OUT=ROOT/'standalone.html'


def inline(path: str) -> str:
    if not isinstance(path,str) or not path.startswith('Asset/Sprites/'):
        return path
    local=ROOT/unquote(path)
    if not local.is_file():
        raise FileNotFoundError(f'Asset manifest points to missing file: {path}')
    suffix=local.suffix.lower()
    mime={'.png':'image/png','.webp':'image/webp','.jpg':'image/jpeg','.jpeg':'image/jpeg'}.get(suffix)
    if not mime:
        raise ValueError(f'Unsupported image format: {path}')
    return f'data:{mime};base64,'+base64.b64encode(local.read_bytes()).decode('ascii')


def build() -> None:
    manifest=json.loads(MANIFEST.read_text(encoding='utf-8'))
    for bike in manifest['vehicles']['bikes']:
        bike['sourceFiles']=list(bike.get('files',[]))
        bike['files']=[inline(path) for path in bike.get('files',[])]
        for direction in ('top','right','down'):
            bike[direction]=inline(bike[direction])
    for car in manifest['vehicles'].get('cars',[]):
        car['sourceFiles']=list(car.get('files',[]))
        car['files']=[inline(path) for path in car.get('files',[])]
        for direction in ('top','right','down'):
            car[direction]=inline(car[direction])
    for person in manifest.get('pedestrians',[]):
        person['sourceFiles']=list(person.get('files',[]))
        person['files']=[inline(path) for path in person.get('files',[])]
        for direction,paths in person['frames'].items():
            person['frames'][direction]=[inline(p) for p in paths]
    for character in manifest.get('mainCharacters',[]):
        character['sourceFiles']=list(character.get('files',[]))
        character['files']=[inline(path) for path in character.get('files',[])]
        character['frames']={direction:[inline(path) for path in paths] for direction,paths in character.get('frames',{}).items()}
        if 'diagonal' in character:
            character['diagonal']={direction:[inline(path) for path in paths] for direction,paths in character['diagonal'].items()}
        character['idle']={direction:([inline(path) for path in value] if isinstance(value,list) else inline(value)) for direction,value in character.get('idle',{}).items()}
    for group in ('roads','deco','constructions'):
        for entries in manifest[group].values():
            for asset in entries:
                asset['sourcePath']=asset['path'];asset['path']=inline(asset['path'])
    for group in manifest.get('decoGroups',{}).values():
        for asset in group:
            asset['sourcePath']=asset['path']
            asset['path']=inline(asset['path'])
            for frame in asset.get('frames',[]):
                frame['sourcePath']=frame['path']
                frame['path']=inline(frame['path'])
    for group in ('houses','interiors','doors'):
        for asset in manifest.get('constructionAssets',{}).get(group,[]):
            asset['sourcePath']=asset['path'];asset['path']=inline(asset['path'])
    for group in manifest.get('trafficLevels',{}).values():
        for asset in group:
            asset['sourcePath']=asset['path'];asset['path']=inline(asset['path'])
    for color,asset in list(manifest['trafficLights'].items()):
        manifest['trafficLights'][color]=inline(asset)

    source=INDEX.read_text(encoding='utf-8')
    marker='<script src="asset_manifest.js?roads=3"></script>'
    assert marker in source, 'Missing manifest script tag'
    source=source.replace(marker, '<script>window.__ASSET_MANIFEST__='+json.dumps(manifest,ensure_ascii=False,separators=(',',':'))+';</script>',1)
    construction=(ROOT/'construction_extension.js').read_text(encoding='utf-8')
    source=source.replace('<script src="construction_extension.js?ground=7"></script>', '<script>'+construction+'</script>',1)
    source=source.replace('<script src="deco_editor.js?v=58"></script>', '<script>'+(ROOT/'deco_editor.js').read_text(encoding='utf-8')+'</script>',1)
    source=source.replace('<script src="asset_settings.js"></script>', '<script>'+(ROOT/'asset_settings.js').read_text(encoding='utf-8')+'</script>',1)
    source=source.replace('<script src="deco_lights.js"></script>', '<script>'+(ROOT/'deco_lights.js').read_text(encoding='utf-8')+'</script>',1)
    source=source.replace('<script src="deco_mesh.js"></script>', '<script>'+(ROOT/'deco_mesh.js').read_text(encoding='utf-8')+'</script>',1)
    source=source.replace('<script src="v29_data.js?play=3"></script>','<script>'+(ROOT/'v29_data.js').read_text(encoding='utf-8')+'</script>',1)
    source=source.replace('<script src="wm38_ground.js"></script>', '<script>'+(ROOT/'wm38_ground.js').read_text(encoding='utf-8')+'</script>',1)
    source=source.replace('<script src="wm30_menu.js"></script>','<script>'+(ROOT/'wm30_menu.js').read_text(encoding='utf-8')+'</script>',1)
    source=source.replace('<script src="wm45_library.js"></script>','<script>'+(ROOT/'wm45_library.js').read_text(encoding='utf-8')+'</script>',1)
    source=source.replace('<script src="main_character_settings.js?v=64"></script>','<script>'+(ROOT/'main_character_settings.js').read_text(encoding='utf-8')+'</script>',1)
    source=source.replace('<script src="game_sim.js?v=65"></script>','<script>'+(ROOT/'game_sim.js').read_text(encoding='utf-8')+'</script>',1)
    source=source.replace('<script src="supplemental_tiles.js?ground=8"></script>', '<script>'+(ROOT/'supplemental_tiles.js').read_text(encoding='utf-8')+'</script>',1)
    source=source.replace('<script src="map_edit_stroke.js?river=2"></script>', '<script>'+(ROOT/'map_edit_stroke.js').read_text(encoding='utf-8')+'</script>',1)
    OUT.write_text(source,encoding='utf-8')
    print(f'Wrote {OUT} ({OUT.stat().st_size/1024/1024:.2f} MiB)')

if __name__=='__main__':
    build()
