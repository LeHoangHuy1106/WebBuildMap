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
const grassMotion = matchMedia('(prefers-reduced-motion: reduce)');
const grassFrames = [];
let grassLastStep = 0;
let grassRedrawTimer = 0;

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
  if (grassMotion.matches) return grassFrameAt(0);
  if (!paused) grassLastStep = Math.floor(performance.now() / 70);
  if (redraw && !grassRedrawTimer) {
    grassRedrawTimer = setTimeout(() => {
      grassRedrawTimer = 0;
      redraw();
    }, 70);
  }
  const phase = ((grassLastStep + x * 3 + y * 5) % grassFrameCount + grassFrameCount) % grassFrameCount;
  return grassFrameAt(phase);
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
