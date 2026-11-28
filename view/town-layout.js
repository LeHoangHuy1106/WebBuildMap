function currentTownLayout() {
 const cells = [];
 for (const [key,tile] of map) {
  const [x,y] = key.split(',').map(Number);
  const group = tileGroup(tile), code = Number(tile.code);
  let type = 'free';
  if (group === 'road' || group === 'bridge') type = 'road';
  else if (group === 'river') type = 'river';
  else if ([315,316].includes(code)) type = 'agriculture';
  else if (tile.landType === 2 || code === 314 || (code >= 317 && code <= 322 && code !== 321)) type = 'admin';
  else if (tile.landType === 1 || tile.builtLot || code === 313 || constructionObjects.has(key)) type = 'civil';
  cells.push({x,y,type});
 }
 if (!cells.length) throw Error('Bản đồ chưa có ô đất.');
 cells.sort((a,b) => a.y-b.y || a.x-b.x);
 const minX = Math.min(...cells.map(c=>c.x)), minY = cells[0].y;
 const width = Math.max(...cells.map(c=>c.x))-minX+1, height = cells.at(-1).y-minY+1;
 const level = activeMapLevel(), name = $('mapName').value;
 let hash = 2166136261;
 for (const ch of JSON.stringify(cells)) hash = Math.imul(hash ^ ch.charCodeAt(0),16777619);
 return {cells,minX,minY,width,height,level,name,key:[WM29.activeId,level,hash>>>0].join('/')};
}
function installTownGrid(layout) {
 const land = window.ECON_LAND;
 const Base = land.LandGrid;
 land.LandGrid = class extends Base {
  generate() {
   this.types.fill(255);
   this.levels.fill(0);
   this.counts = Object.fromEntries(land.IDS.map(id=>[id,0]));
   this.levelCounts = [0,0,0,0,0];
   for (const {x,y,type} of layout.cells) {
    const index = this.at(x-layout.minX,y-layout.minY);
    this.types[index] = land.IDX[type];
    this.levels[index] = layout.level;
    this.levelCounts[layout.level-1]++;
    this.counts[type]++;
    this.pools[type]?.push(index);
   }
  }
 };
}
