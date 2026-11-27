'use strict';

const supplementalTiles = {
  '315': { name: 'Đất ruộng', group: 'farm', economyLandType: 'agriculture', landSubtype: 'rice_field' },
  '316': { name: 'Đất nông nghiệp', group: 'farm', economyLandType: 'agriculture', landSubtype: 'general_farm' },
  '317': { name: 'Công viên', group: 'public', economyLandType: 'admin', landSubtype: 'park' },
  '318': { name: 'Trạm y tế', group: 'public', economyLandType: 'admin', landSubtype: 'clinic' },
  '319': { name: 'Trường học', group: 'public', economyLandType: 'admin', landSubtype: 'school' },
  '320': { name: 'Tòa nhà tài chính', group: 'public', economyLandType: 'admin', landSubtype: 'finance_building' },
  '322': { name: 'Bưu cục', group: 'public', economyLandType: 'admin', landSubtype: 'post_office' },
};

function normalizeLandTile(tile) {
  if (tile.code !== '321') return tile;
  const { landSubtype, ...rest } = tile;
  return { ...rest, code: '305', artCode: '305', landType: 0, economyLandType: 'free' };
}

function tileEconomyData(code, landType, builtLot) {
  if (code === '305' && builtLot) return { economyLandType: 'civil' };
  if (code === '305' && Number(landType ?? 0) === 0) return { economyLandType: 'free' };
  const tile = supplementalTiles[code];
  return tile ? { economyLandType: tile.economyLandType, landSubtype: tile.landSubtype } : {};
}

function supplementalTileArtCode(code, level) {
  return 'extra_' + level + '_' + code;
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
    if (tile.landSubtype === 'rice_field' || tile.landSubtype === 'general_farm') {
      const rice = tile.landSubtype === 'rice_field';
      box(rice ? '#729e68' : '#8e6a49', 0, 0, 120, 120);
      box(rice ? '#719c8c' : '#704e37', 5, 5, 110, 110);
      for (let x = 12; x < 110; x += 16) {
        if (!rice) box('#a8794c', x, 9, 8, 102);
        for (let y = 13; y < 110; y += 13) {
          box(rice ? '#557842' : '#526736', x - 2, y + 3, 7, 3);
          box(rice ? '#b6ca6b' : '#85a551', x, y, 3, 6);
        }
      }
    } else {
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
