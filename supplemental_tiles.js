'use strict';

const supplementalTiles = {
  '316': { name: 'Đất nông nghiệp', group: 'farm', economyLandType: 'agriculture', landSubtype: 'general_farm' },
  '317': { name: 'Công viên', group: 'public', economyLandType: 'admin', landSubtype: 'park' },
  '318': { name: 'Trạm y tế', group: 'public', economyLandType: 'admin', landSubtype: 'clinic' },
  '319': { name: 'Trường học', group: 'public', economyLandType: 'admin', landSubtype: 'school' },
  '320': { name: 'Tòa nhà tài chính', group: 'public', economyLandType: 'admin', landSubtype: 'finance_building' },
  '322': { name: 'Bưu cục', group: 'public', economyLandType: 'admin', landSubtype: 'post_office' },
};

function normalizeLandTile(tile) {
  if (String(tile.code) === '315') {
    return { ...tile, code: '316', artCode: '316', ...tileEconomyData('316') };
  }
  if (tile.code !== '321') return tile;
  const { landSubtype, ...rest } = tile;
  return { ...rest, code: '305', artCode: '305', landType: 0, economyLandType: 'free' };
}

function tileEconomyData(code, landType, builtLot) {
  if (code === '305' && builtLot) return { economyLandType: 'civil' };
  if (code === '305' && Number(landType ?? 0) === 0) return { economyLandType: 'free' };
  const tile = supplementalTiles[String(code) === '315' ? '316' : code];
  return tile ? { economyLandType: tile.economyLandType, landSubtype: tile.landSubtype } : {};
}

function supplementalTileArtCode(code, level) {
  return 'extra_' + level + '_' + code;
}

const grassTileSize = 120;
const grassSoilBorder = 4;
const grassFrameCount = 18;
const terrainMotion = matchMedia('(prefers-reduced-motion: reduce)');
const grassFrames = [];
let grassLastStep = 0;
let terrainRedrawTimer = 0;

function queueTerrainAnimation(redraw) {
  if (redraw && !terrainRedrawTimer) {
    terrainRedrawTimer = setTimeout(() => {
      terrainRedrawTimer = 0;
      redraw();
    }, 65);
  }
}

function makeGrassPainter() {
  let seed = 31657;
  const random = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  const base = document.createElement('canvas');
  base.width = base.height = grassTileSize * 2;
  const ground = base.getContext('2d');
  ground.scale(2, 2);
  const turfSize = grassTileSize - grassSoilBorder * 2;
  ground.fillStyle = '#825c3d';
  ground.fillRect(0, 0, grassTileSize, grassTileSize);
  ground.fillStyle = '#a47a52';
  ground.fillRect(.75, .75, grassTileSize - 1.5, grassTileSize - 1.5);
  ground.fillStyle = '#8f6544';
  ground.fillRect(3, 3, grassTileSize - 6, grassTileSize - 6);
  for (let i = 0; i < 26; i++) {
    const along = 4 + random() * (grassTileSize - 8);
    const across = 1 + random() * 2;
    const length = .5 + random() * 2;
    ground.fillStyle = i % 3 ? '#b58b60' : '#78563d';
    ground.fillRect(along, across, length, .45);
    ground.fillRect(grassTileSize - along, grassTileSize - across, length, .45);
    ground.fillRect(across, grassTileSize - along, .45, length);
    ground.fillRect(grassTileSize - across, along, .45, length);
  }
  ground.beginPath();
  ground.rect(grassSoilBorder, grassSoilBorder, turfSize, turfSize);
  ground.clip();
  ground.fillStyle = '#4c7837';
  ground.fillRect(grassSoilBorder, grassSoilBorder, turfSize, turfSize);
  for (let i = 0; i < 38; i++) {
    const x = 11 + random() * 98;
    const y = 11 + random() * 98;
    const radius = 3 + random() * 6;
    const shade = ground.createRadialGradient(x, y, 0, x, y, radius);
    shade.addColorStop(0, i % 3 ? '#7fa74a78' : '#2f562b66');
    shade.addColorStop(1, '#4c783700');
    ground.fillStyle = shade;
    ground.fillRect(x - radius, y - radius, 2 * radius, 2 * radius);
  }
  const blades = [];
  for (let i = 0; i < 1040; i++) {
    const x = grassSoilBorder + random() * turfSize;
    const y = grassSoilBorder + random() * turfSize;
    const height = 2 + random() * 3.2;
    const width = .34 + random() * .55;
    const lean = (random() - .5) * height;
    const color = Math.floor(random() * 6);
    const phase = 2 * Math.PI * (x - 2 * y) / grassTileSize;
    blades.push({x, y, height, width, lean, color, phase, flutter: random() * 6.283});
  }
  blades.sort((a, b) => a.y - b.y);
  const colors = ['#365b2c', '#436c32', '#507d37', '#68933e', '#80a64b', '#95b956'];
  return step => {
    const frame = document.createElement('canvas');
    frame.width = frame.height = grassTileSize * 2;
    const brush = frame.getContext('2d');
    brush.drawImage(base, 0, 0);
    brush.scale(2, 2);
    brush.beginPath();
    brush.rect(grassSoilBorder, grassSoilBorder, turfSize, turfSize);
    brush.clip();
    const time = 2 * Math.PI * step / grassFrameCount;
    for (const {x, y, height, width, lean, color, phase, flutter} of blades) {
      const wind = .53 * Math.sin(time + phase) + .22 * Math.sin(2 * time - phase + flutter);
      const tip = lean + wind * height;
      brush.fillStyle = colors[color];
      brush.beginPath();
      brush.moveTo(x - width / 2, y);
      brush.quadraticCurveTo(x + tip * .18 - width * .4, y - height * .7, x + tip, y - height);
      brush.quadraticCurveTo(x + tip * .5 + width * .4, y - height * .48, x + width / 2, y);
      brush.closePath();
      brush.fill();
    }
    return frame;
  };
}

let paintGrassFrame;
function grassFrameAt(step) {
  paintGrassFrame ||= makeGrassPainter();
  return grassFrames[step] ||= paintGrassFrame(step);
}

function agriculturalGrassFrame(x, y, paused, redraw) {
  if (terrainMotion.matches) return grassFrameAt(0);
  if (!paused) grassLastStep = Math.floor(performance.now() / 70);
  queueTerrainAnimation(redraw);
  const phase = ((grassLastStep + x * 3 + y * 5) % grassFrameCount + grassFrameCount) % grassFrameCount;
  return grassFrameAt(phase);
}

const riverCurrentRoutes = {
  6: [[[60, 120], [0, 60]]],
  7: [[[60, 0], [60, 120]], [[0, 60], [60, 120]]],
  8: [[[0, 60], [120, 60]]],
  9: [[[60, 0], [60, 120]]],
  10: [[[0, 60], [120, 60]], [[60, 0], [60, 120]]],
};
let riverCurrentTime = 0;
let riverCurrentTick = 0;

function drawRiverCurrent(g, width, height, code, x, y, paused, redraw) {
  const routes = riverCurrentRoutes[Number(code) % 100];
  if (!routes || width < 12 || height < 12 || terrainMotion.matches) return;
  queueTerrainAnimation(redraw);
  const now = performance.now();
  if (!paused && riverCurrentTick) riverCurrentTime += Math.min(100, now - riverCurrentTick) / 1000;
  riverCurrentTick = now;
  const phase = ((x * 11 + y * 7) % 23 + 23) % 23 / 23;
  const lines = width < 45 ? 4 : 7;
  g.save();
  g.scale(width / 120, height / 120);
  g.beginPath();
  g.rect(0, 0, 120, 120);
  g.clip();
  g.lineCap = 'round';
  for (const [[sx, sy], [ex, ey]] of routes) {
    for (let i = 0; i < lines; i++) {
      const t = (riverCurrentTime * (.12 + i % 3 * .014) + phase + i / lines) % 1;
      const u = 1 - t;
      const dx = u * (60 - sx) + t * (ex - 60), dy = u * (60 - sy) + t * (ey - 60);
      const length = Math.hypot(dx, dy);
      const ux = dx / length, uy = dy / length;
      const offset = (i / (lines - 1) - .5) * 80 + 2.2 * Math.sin(i + t * 6.28);
      const px = u * u * sx + 120 * u * t + t * t * ex - uy * offset;
      const py = u * u * sy + 120 * u * t + t * t * ey + ux * offset;
      const half = 3.6 + (i % 4) * 1.3;
      const fade = Math.min(1, t * 16, u * 16);
      g.strokeStyle = 'rgba(202,239,245,' + (.3 * fade) + ')';
      g.lineWidth = .75 + (i % 3) * .16;
      g.beginPath();
      g.moveTo(px - ux * half, py - uy * half);
      g.quadraticCurveTo(px - uy * 1.8, py + ux * 1.8, px + ux * half, py + uy * half);
      g.stroke();
    }
  }
  g.restore();
}

const rainImpacts = [];
const rainBridgeMasks = new WeakMap();

function rainRiverWaterAt(ports, x, y, size) {
  const bank = size * .1;
  return (y >= bank || ports.includes(0)) &&
    (x <= size - bank || ports.includes(1)) &&
    (y <= size - bank || ports.includes(2)) &&
    (x >= bank || ports.includes(3));
}

function rainBridgeDeckAt(image, x, y, size, rotation) {
  if (!image?.naturalWidth) return false;
  let mask = rainBridgeMasks.get(image);
  if (!mask) {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 60;
    const g = canvas.getContext('2d', {willReadFrequently: true});
    g.drawImage(image, 0, 0, 60, 60);
    mask = g.getImageData(0, 0, 60, 60).data;
    rainBridgeMasks.set(image, mask);
  }
  const col = Math.min(59, Math.floor(x / size * 60));
  const row = Math.min(59, Math.floor(y / size * 60));
  let sx = col, sy = row;
  if (rotation === 90) { sx = row; sy = 59 - col; }
  if (rotation === 180) { sx = 59 - col; sy = 59 - row; }
  if (rotation === 270) { sx = 59 - row; sy = col; }
  return mask[(sy * 60 + sx) * 4 + 3] >= 150;
}

function recordRainImpact(screenX, screenY, bridgeImage, random) {
  if (terrainMotion.matches || screenX < 0 || screenX > vw || screenY < 0 || screenY > vh) return;
  const x = cam.x + (screenX - vw / 2) / zoom;
  const y = cam.y + (screenY - vh / 2) / zoom;
  const col = Math.floor(x / TS), row = Math.floor(y / TS);
  const tile = map.get(key(col, row));
  if (!tile) return;
  const lx = x - col * TS, ly = y - row * TS;
  let kind;
  if (isBridge(tile)) {
    const image = bridgeImage(tile);
    if (!image?.naturalWidth) return;
    if (rainBridgeDeckAt(image, lx, ly, TS, safeRotation(tile.rotation))) kind = 'road';
    else {
      const water = baseDirs(tile).includes(0) ? [1, 3] : [0, 2];
      if (rainRiverWaterAt(water, lx, ly, TS)) kind = 'bridgeWater';
    }
  } else if (isRiver(tile)) {
    if (rainRiverWaterAt(baseDirs(tile), lx, ly, TS)) kind = 'water';
  } else {
    const group = tileGroup(tile);
    if (group === 'road' ||
        (group === 'sidewalk' && !tile.landType && !tile.builtLot)) kind = 'road';
  }
  if (!kind) return;
  if (rainImpacts.length >= 96) rainImpacts.shift();
  rainImpacts.push({x, y, kind, age: 0, phase: random()});
}

function advanceRainImpacts(dt) {
  for (let i = rainImpacts.length - 1; i >= 0; i--) {
    const impact = rainImpacts[i];
    impact.age += dt;
    if (impact.age >= (impact.kind === 'road' ? .23 : .60)) rainImpacts.splice(i, 1);
  }
}

function drawRainImpacts(g) {
  g.save();
  g.strokeStyle = '#d1edff';
  g.lineWidth = Math.max(.65, zoom * .26);
  g.lineCap = 'round';
  for (const impact of rainImpacts) {
    const p = toScreen(impact.x, impact.y);
    if (impact.kind === 'road') {
      const t = impact.age / .23;
      g.globalAlpha = .68 * (1 - t);
      g.beginPath();
      for (let i = 0; i < 4; i++) {
        const dir = (i - 1.5 + .32 * impact.phase) * 1.8;
        const spread = zoom * dir * (.38 + 2.3 * t);
        const rise = zoom * ((1 - t) * t * 9 + .23);
        g.moveTo(p.x + spread * .48, p.y - rise * .4);
        g.lineTo(p.x + spread, p.y - rise);
      }
      g.stroke();
      continue;
    }
    const size = (impact.kind === 'bridgeWater' ? .56 : 1) * (.8 + .45 * impact.phase);
    for (let i = 0; i < 3; i++) {
      const t = (impact.age - i * .065) / .47;
      if (t < 0 || t >= 1) continue;
      g.globalAlpha = .58 * (1 - t) * (1 - i * .2);
      g.beginPath();
      g.arc(p.x, p.y, zoom * size * (.5 + t * 5), 0, Math.PI * 2);
      g.stroke();
    }
  }
  g.restore();
}

function createSupplementalTileImages() {
  const tileCanvas = document.createElement('canvas');
  tileCanvas.width = tileCanvas.height = 120;
  const paint = tileCanvas.getContext('2d');
  const box = (color, x, y, width, height) => {
    paint.fillStyle = color;
    paint.fillRect(x, y, width, height);
  };

  const images = {};
  const finishes = ['#825b38', '#bfa468', '#a9aca0', null, '#567f8d'];
  for (const [code, tile] of Object.entries(supplementalTiles)) {
    if (tile.landSubtype === 'general_farm') {
      const grass = grassFrameAt(0).toDataURL('image/png');
      images[code] = grass;
      for (let level = 1; level <= finishes.length; level++) {
        images[supplementalTileArtCode(code, level)] = grass;
      }
      continue;
    }
    box('#92ad75', 0, 0, 120, 120);
    box('#bbca8f', 3, 3, 114, 114);
    if (tile.landSubtype === 'park') {
      box('#e2cfab', 48, 4, 24, 112);
      box('#e2cfab', 4, 48, 112, 24);
      for (const [x, y] of [[25, 26], [92, 26], [25, 92], [92, 92]]) {
        box('#735b42', x - 3, y, 6, 13);
        paint.fillStyle = '#5c8959';
        paint.beginPath();
        paint.arc(x, y - 3, 13, 0, Math.PI * 2);
        paint.fill();
      }
    } else if (tile.group === 'public') {
      const clinic = tile.landSubtype === 'clinic';
      const school = tile.landSubtype === 'school';
      const post = tile.landSubtype === 'post_office';
      box('#dfccab', 18, 83, 84, 37);
      box('#9e8164', 24, 43, 76, 48);
      box('#f2e1bf', 22, 40, 74, 46);
      box(clinic ? '#8e645e' : school ? '#b97c50' : post ? '#a17a42' : '#657e91', 17, 23, 86, 23);
      box('#5c635d', 51, 64, 18, 22);
      box('#8caab7', 29, 54, 15, 14);
      box('#8caab7', 76, 54, 15, 14);
      if (clinic) {
        box('#fff4df', 56, 26, 8, 17);
        box('#fff4df', 51, 31, 18, 7);
      } else if (post) {
        box('#f0d7a1', 49, 27, 22, 14);
        paint.strokeStyle = '#9a763c';
        paint.beginPath();
        paint.moveTo(49, 28);
        paint.lineTo(60, 35);
        paint.lineTo(71, 28);
        paint.stroke();
      } else {
        box('#e5c598', 48, 28, 24, 12);
      }
    }
    const original = paint.getImageData(0, 0, 120, 120);
    images[code] = tileCanvas.toDataURL('image/png');
    for (const [index, finish] of finishes.entries()) {
      const level = index + 1;
      paint.putImageData(original, 0, 0);
      if (finish) {
        paint.save();
        paint.globalAlpha = .17;
        box(finish, 0, 0, 120, 120);
        paint.restore();
      }
      images[supplementalTileArtCode(code, level)] = tileCanvas.toDataURL('image/png');
    }
  }
  return images;
}

function showSupplementalPublicTile(tile, x, y, parent) {
  const dialog = document.createElement('dialog');
  dialog.setAttribute('aria-label', tile.name);
  const title = document.createElement('h2');
  title.textContent = tile.name;
  const info = document.createElement('p');
  info.textContent = 'Công trình công cộng · Ô (' + x + ', ' + y + ')';
  const close = document.createElement('button');
  close.type = 'button';
  close.className = 'btn primary';
  close.textContent = 'Đóng';
  close.onclick = () => dialog.close();
  dialog.addEventListener('close', () => dialog.remove(), { once: true });
  dialog.append(title, info, close);
  parent.append(dialog);
  dialog.showModal();
}
