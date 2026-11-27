'use strict';

const MAP_TILE_DRAG_TYPE = 'application/x-map-tile';

function mapEditBrush(code, rotation, erase = false) {
  const suffix = Number(code) % 100;
  const network = erase ? null : suffix === 0 ? 'road' : [8, 9].includes(suffix) ? 'river' : null;
  return { code, rotation: safeRotation(rotation), erase, network };
}

function mapEditStroke(brush) {
  return {
    brush, changes: new Map(), visited: new Set(),
    road: { auto: new Set(), fixed: new Set(), crossings: new Set() },
    river: { auto: new Set(), fixed: new Set(), crossings: new Set() },
  };
}

function mapEditTileForBrush(brush) {
  const suffix = brush.code.slice(1);
  if (suffix === '13' || brush.code === '314') {
    return { code: '305', rotation: 0, landType: suffix === '13' ? 1 : 2 };
  }
  return { code: '3' + suffix, rotation: brush.rotation, landType: 0 };
}

function mapEditSameTile(a, b) {
  if (!a || !b) return !a && !b;
  return a.code === b.code && a.rotation === b.rotation && (a.landType || 0) === (b.landType || 0);
}

function mapEditWrite(stroke, x, y, value) {
  const id = key(x, y), old = map.get(id);
  if (constructionObjects.has(id) || mapEditSameTile(old, value)) return false;
  let change = stroke.changes.get(id);
  if (!change) {
    change = { key: id, before: clone(old), after: null, decoBefore: decorationsAt(id), decoAfter: [] };
    stroke.changes.set(id, change);
  }
  if (value) map.set(id, value);
  else {
    map.delete(id);
    dropDecorationsAt(id);
  }
  change.after = clone(value);
  change.decoAfter = decorationsAt(id);
  return true;
}

function mapEditPlace(stroke, cell) {
  const { x, y } = cell, id = key(x, y), brush = stroke.brush;
  if (stroke.visited.has(id) || constructionObjects.has(id)) return;
  stroke.visited.add(id);
  if (brush.erase) {
    mapEditWrite(stroke, x, y, null);
    return;
  }
  if (!TILE_SOURCES[brush.code]) return;
  const old = map.get(id);
  if (brush.network) {
    const state = stroke[brush.network];
    if (isBridge(old)) return;
    const crossesOtherNetwork = brush.network === 'road' ? isRiver(old) : isRoad(old);
    if (crossesOtherNetwork) {
      state.crossings.add(id);
      return;
    }
    state.auto.add(id);
    if (mapEditNetworkTile(brush.network, old)) return;
  }
  const tile = mapEditTileForBrush(brush);
  if (!brush.network && isRoad(tile)) stroke.road.fixed.add(id);
  if (!brush.network && mapEditNetworkTile('river', tile)) stroke.river.fixed.add(id);
  mapEditWrite(stroke, x, y, tile);
}

function mapEditNeighbor(x, y, direction) {
  return key(x + DIRS[direction].dx, y + DIRS[direction].dy);
}

function mapEditNetworkTile(kind, tile) {
  return kind === 'road' ? isRoad(tile) : isRiver(tile) || isBridge(tile);
}

function mapEditHasPort(kind, tile, direction) {
  return kind === 'road' ? containsPort(tile, direction) : riverOpen(tile, direction);
}

function mapEditPortAllowed(stroke, kind, id, tile, direction) {
  return !(isBridge(tile) || stroke[kind].fixed.has(id)) || mapEditHasPort(kind, tile, direction);
}

function mapEditAddBridges(stroke, kind) {
  for (const id of stroke[kind].crossings) {
    const [x, y] = id.split(',').map(Number), tile = map.get(id);
    if (isBridge(tile) || !(kind === 'road' ? isRiver(tile) : isRoad(tile))) continue;
    const original = baseDirs(tile);
    if (original.length !== 2 || (original[0] + 2) % 4 !== original[1]) continue;
    const crossing = [0, 1, 2, 3].filter(direction => !original.includes(direction));
    const connects = crossing.every(direction => {
      const neighborId = mapEditNeighbor(x, y, direction);
      const neighbor = map.get(neighborId);
      return mapEditNetworkTile(kind, neighbor) &&
        mapEditPortAllowed(stroke, kind, neighborId, neighbor, (direction + 2) % 4);
    });
    if (!connects) continue;
    const road = kind === 'road' ? crossing : original;
    const code = road.includes(0) ? '311' : '312';
    if (mapEditWrite(stroke, x, y, { code, rotation: 0, landType: 0 })) {
      stroke.road.fixed.add(id);
      stroke.river.fixed.add(id);
    }
  }
}

function mapEditConnectNetwork(stroke, kind) {
  const { auto, fixed } = stroke[kind];
  const affected = new Set([...auto, ...fixed]);
  for (const change of stroke.changes.values()) {
    if (mapEditNetworkTile(kind, change.before) || mapEditNetworkTile(kind, change.after)) affected.add(change.key);
  }
  const nearby = new Set(affected);
  for (const id of affected) {
    const [x, y] = id.split(',').map(Number);
    for (let direction = 0; direction < 4; direction++) nearby.add(mapEditNeighbor(x, y, direction));
  }
  const updated = [];
  for (const id of nearby) {
    const [x, y] = id.split(',').map(Number), tile = map.get(id);
    if (!mapEditNetworkTile(kind, tile) || isBridge(tile) || fixed.has(id)) continue;
    const joined = [];
    for (let direction = 0; direction < 4; direction++) {
      const nextId = mapEditNeighbor(x, y, direction), next = map.get(nextId);
      if (!mapEditNetworkTile(kind, next)) continue;
      const opposite = (direction + 2) % 4;
      if (!mapEditPortAllowed(stroke, kind, nextId, next, opposite)) continue;
      if (auto.has(id) || auto.has(nextId) || fixed.has(nextId)
        || (mapEditHasPort(kind, tile, direction) && mapEditHasPort(kind, next, opposite))) joined.push(direction);
    }
    if (!joined.length) continue;
    if (joined.length === 1) joined.push((joined[0] + 2) % 4);
    const shape = makeTileForPorts(kind, joined);
    if (!shape) continue;
    if (tile.code === '304' && shape.code === '300') shape.code = '304';
    updated.push({ x, y, tile: { ...shape, landType: 0 } });
  }
  for (const { x, y, tile } of updated) mapEditWrite(stroke, x, y, tile);
}

function mapEditCommit(stroke) {
  for (const kind of ['road', 'river']) mapEditAddBridges(stroke, kind);
  for (const kind of ['road', 'river']) mapEditConnectNetwork(stroke, kind);
  const changes = [...stroke.changes.values()].filter(change =>
    !mapEditSameTile(change.before, change.after) || JSON.stringify(change.decoBefore) !== JSON.stringify(change.decoAfter));
  if (!changes.length) return false;
  history.push({ type: 'stroke', changes });
  if (history.length > 80) history.shift();
  future = [];
  updateStats();
  saveSoon();
  return true;
}

function mapEditPath(from, to, orthogonal, preferVertical = false) {
  const path = [{ ...from }];
  let { x, y } = from;
  const dx = Math.abs(to.x - x), dy = Math.abs(to.y - y);
  if (dx + dy > 16000) return path;
  const sx = Math.sign(to.x - x), sy = Math.sign(to.y - y);
  if (orthogonal) {
    const verticalFirst = dy > dx || (dy === dx && preferVertical);
    const alongX = () => { while (x !== to.x) { x += sx; path.push({ x, y }); } };
    const alongY = () => { while (y !== to.y) { y += sy; path.push({ x, y }); } };
    if (verticalFirst) { alongY(); alongX(); } else { alongX(); alongY(); }
    return path;
  }
  let error = dx - dy;
  while (x !== to.x || y !== to.y) {
    const next = error * 2;
    if (next > -dy) { error -= dy; x += sx; }
    if (next < dx) { error += dx; y += sy; }
    path.push({ x, y });
  }
  return path;
}

function mapEditTrace(stroke, from, to, preferVertical = false) {
  const path = mapEditPath(from, to, Boolean(stroke.brush.network), preferVertical);
  for (const cell of path) mapEditPlace(stroke, cell);
  if (path.length < 2) return preferVertical;
  return path.at(-1).x === path.at(-2).x;
}

function mapEditStartPointer(event) {
  if (pointerState || ![0, 1, 2].includes(event.button)) return;
  const point = position(event), cell = cellAt(point);
  const pan = tool === 'pan' || pressedSpace || event.button === 1;
  if (window.WM54_PLAY_ONLY || ((window.WM45_VIEW || simMode) && !pan)) return;
  event.preventDefault();
  hovering = cell;
  if (pan) {
    pointerState = { kind: 'pan', pointerId: event.pointerId, start: point, camera: { ...cam }, pan: true };
    viewport.classList.add('panning');
  } else if (tool === 'pick' && event.button === 0) {
    const tile = map.get(key(cell.x, cell.y));
    if (tile) {
      selectTile(supplementalTiles[tile.code] ? tile.code : mapTileArtCode(tile), tile.rotation);
      setTool('paint');
      notify('Đã hút mẫu ' + tile.code);
    }
    return;
  } else if (tool === 'decorate' && event.button === 0) {
    openDecoEditorForTile(cell);
    return;
  } else {
    const erase = event.button === 2 || tool === 'erase';
    const kind = event.shiftKey && ['paint', 'erase'].includes(tool) ? 'rect'
      : tool === 'line' && !erase ? 'line' : 'stroke';
    const stroke = mapEditStroke(mapEditBrush(selectedCode, selectedRotation, erase));
    const pendingTap = kind === 'stroke' && !erase && tool === 'paint';
    pointerState = { kind, pointerId: event.pointerId, start: cell, last: cell, point, stroke, pendingTap, preferVertical: false };
    if (kind === 'stroke' && !pendingTap) mapEditPlace(stroke, cell);
  }
  canvas.setPointerCapture(event.pointerId);
  requestDraw();
}

function mapEditMovePointer(event) {
  const point = position(event), cell = cellAt(point), state = pointerState;
  if (state && state.pointerId !== event.pointerId) return;
  hovering = cell;
  updateHover();
  if (state?.kind === 'pan') {
    cam.x = state.camera.x - (point.x - state.start.x) / zoom;
    cam.y = state.camera.y - (point.y - state.start.y) / zoom;
  } else if (state && (cell.x !== state.last.x || cell.y !== state.last.y)) {
    if (state.kind === 'stroke') {
      state.pendingTap = false;
      state.preferVertical = mapEditTrace(state.stroke, state.last, cell, state.preferVertical);
    }
    state.last = cell;
  }
  requestDraw();
}

function endPointer(event) {
  const state = pointerState;
  if (!state || (event && event.pointerId !== state.pointerId)) return;
  if (event?.type === 'pointerup') mapEditMovePointer(event);
  pointerState = null;
  viewport.classList.remove('panning');
  if (state.kind === 'pan') { requestDraw(); return; }
  if (state.kind === 'line') mapEditTrace(state.stroke, state.start, state.last);
  if (state.kind === 'rect') {
    for (const cell of rectCells(state.start, state.last)) mapEditPlace(state.stroke, cell);
  }
  if (state.kind === 'stroke' && state.pendingTap && !tryOpenConstructionAt(state.point, state.start)) {
    mapEditPlace(state.stroke, state.start);
  }
  mapEditCommit(state.stroke);
  requestDraw();
}

function mapEditCancelPointer(event) {
  const state = pointerState;
  if (!state || state.pointerId !== event.pointerId) return;
  pointerState = null;
  viewport.classList.remove('panning');
  for (const change of state.stroke?.changes.values() || []) {
    if (change.before) map.set(change.key, clone(change.before));
    else map.delete(change.key);
    restoreDecorationsAt(change.key, change.decoBefore);
  }
  requestDraw();
}

function mapEditScatterConstructionRows() {
  if (window.WM45_VIEW || simMode || pointerState || !WM29.ready) return;
  const protectedLots = new Set(constructionObjects.keys());
  const houseSet = WM29.houses[WM29.activeId];
  for (const [id, version] of Object.entries(houseSet?.versions || {})) {
    if (id === (houseSet.activeVersion || 'main')) continue;
    for (const house of version.buildings || []) protectedLots.add(key(house.x, house.y));
  }

  const stroke = mapEditStroke();
  let changedBlocks = 0, skippedBlocks = 0;
  for (const block of sidewalkComponents()) {
    if (block.cells.length !== block.width * block.height) {
      skippedBlocks++;
      continue;
    }
    const rows = new Map();
    const occupiedRows = new Set();
    for (const id of block.cells) {
      const [x, y] = id.split(',').map(Number);
      const landType = Number(map.get(id).landType || 0);
      if (!rows.has(y)) rows.set(y, { y, cells: [], canBuild: true, lots: 0 });
      const row = rows.get(y);
      row.cells.push({ id, x, y, landType });
      if (landType === 2) row.canBuild = false;
      if (landType === 1) row.lots++;
      if (protectedLots.has(id)) occupiedRows.add(y);
    }
    const candidates = [...rows.values()].filter(row =>
      row.canBuild && (!occupiedRows.size || occupiedRows.has(row.y)));
    if (occupiedRows.size > 1 || !candidates.length) {
      skippedBlocks++;
      continue;
    }
    const middle = (block.box.minY + block.box.maxY) / 2;
    candidates.sort((a, b) => b.lots - a.lots || Math.abs(a.y - middle) - Math.abs(b.y - middle) || a.y - b.y);
    const chosen = candidates[0].y;
    const previousChanges = stroke.changes.size;
    for (const row of rows.values()) {
      for (const cell of row.cells) {
        if (cell.landType === 2) continue;
        const landType = cell.y === chosen ? 1 : 0;
        if (cell.landType !== landType) {
          mapEditWrite(stroke, cell.x, cell.y, { ...map.get(cell.id), landType });
        }
      }
    }
    if (stroke.changes.size > previousChanges) changedBlocks++;
  }
  const changed = mapEditCommit(stroke);
  const summary = changed ? 'Đã rải đất xây dựng ở ' + changedBlocks + ' khối.' : 'Không có khối nào cần đổi.';
  notify(summary + (skippedBlocks ? ' Bỏ qua ' + skippedBlocks + ' khối không thể chọn đúng một hàng.' : ''));
}

function installMapEditing() {
  $('autoConstructionRow')?.addEventListener('click', mapEditScatterConstructionRows);
  canvas.addEventListener('contextmenu', event => event.preventDefault());
  canvas.addEventListener('pointerdown', mapEditStartPointer);
  canvas.addEventListener('pointermove', mapEditMovePointer);
  canvas.addEventListener('pointerup', endPointer);
  canvas.addEventListener('pointercancel', mapEditCancelPointer);
  canvas.addEventListener('lostpointercapture', mapEditCancelPointer);
  canvas.addEventListener('pointerleave', () => {
    if (!pointerState) {
      hovering = null;
      requestDraw();
    }
  });
  canvas.addEventListener('dragover', event => {
    if (window.WM45_VIEW || simMode || !event.dataTransfer.types.includes(MAP_TILE_DRAG_TYPE)) return;
    event.preventDefault();
    event.dataTransfer.dropEffect = 'copy';
    hovering = cellAt(position(event));
    requestDraw();
  });
  canvas.addEventListener('drop', event => {
    if (window.WM45_VIEW || simMode) return;
    const payload = event.dataTransfer.getData(MAP_TILE_DRAG_TYPE);
    if (!payload) return;
    event.preventDefault();
    let tile;
    try {
      tile = JSON.parse(payload);
    } catch {
      notify('Không đọc được ô kéo thả.');
      return;
    }
    const code = normalizeCode(tile?.code);
    if (!tile?.code || !META_MAP[code] || !TILE_SOURCES[code]) return;
    const cell = cellAt(position(event));
    selectTile(code, safeRotation(tile.rotation));
    const stroke = mapEditStroke(mapEditBrush(code, tile.rotation));
    mapEditPlace(stroke, cell);
    if (mapEditCommit(stroke)) notify('Đã đặt ô tại (' + cell.x + ', ' + cell.y + ').');
    else if (constructionObjects.has(key(cell.x, cell.y))) notify('Ô này đang có công trình.');
    requestDraw();
  });
}
