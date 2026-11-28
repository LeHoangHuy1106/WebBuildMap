/* One finite configurable map. Dimensions are locked after world generation. No zones, city bands, or industrial tile category.
   All real estate prices are computed for an individual tile from its own level
   and the levels of neighboring roads. */
(function(root){
'use strict';
const IDS=['road','river','civil','agriculture','free','admin'];
const NAMES={road:'Đất đường',river:'Đất sông',civil:'Đất dân sự',agriculture:'Đất nông nghiệp',free:'Đất tự do',admin:'Đất hành chính / công cộng'};
const COLORS={road:'#788493',river:'#327fb8',civil:'#c9a56b',agriculture:'#69a96e',free:'#466159',admin:'#b898c0'};
const IDX=Object.fromEntries(IDS.map((id,i)=>[id,i]));
const DEFAULT_MIX={road:20,river:5,civil:43,agriculture:25,free:4,admin:3};
function normalizeConfig(value){
 const cfg=value||{};
 const width=Number(cfg.width??500),height=Number(cfg.height??500);
 if(!Number.isInteger(width)||!Number.isInteger(height)||width<20||height<20||width>1000||height>1000||width*height>1000000)throw Error('Chiều rộng/cao phải là số nguyên 20–1.000 ô, tối đa 1.000.000 ô tổng cộng.');
 const src=cfg.mix||DEFAULT_MIX,mix={};
 for(const id of IDS){const n=Number(src[id]);if(!Number.isFinite(n)||n<0||n>100)throw Error(`Tỷ lệ ${NAMES[id]} không hợp lệ.`);mix[id]=n;}
 const sum=IDS.reduce((a,k)=>a+mix[k],0);
 if(Math.abs(sum-100)>1e-6)throw Error(`Tổng tỷ lệ sáu nhóm đất = ${sum.toFixed(2)}%; phải đúng 100%.`);
 return {width,height,mix};
}
function quota(total,mix){
 const a=IDS.map(id=>({id,n:total*mix[id]/100}));const counts=Object.fromEntries(a.map(v=>[v.id,Math.floor(v.n)]));
 let extra=total-IDS.reduce((s,id)=>s+counts[id],0);a.sort((x,y)=>(y.n%1)-(x.n%1)||IDX[x.id]-IDX[y.id]);
 for(let i=0;i<extra;i++)counts[a[i%a.length].id]++;
 return counts;
}
function hash(a,b,salt=0){let x=(Math.imul(a+89,73856093)^Math.imul(b+53,19349663)^Math.imul(salt+7,83492791))>>>0;
 x^=x>>>16;x=Math.imul(x,2246822507);x^=x>>>13;x=Math.imul(x,3266489909);return (x^(x>>>16))>>>0;}
function interpolate(arr,lv){let v=Math.max(1,Math.min(arr.length,lv)),a=Math.floor(v)-1,b=Math.min(arr.length-1,a+1),f=v-Math.floor(v);return arr[a]*(1-f)+arr[b]*f;}
class LandGrid{
 constructor(config,rng,legacyScarcity=false){
  this.config=normalizeConfig(config);this.width=this.config.width;this.height=this.config.height;
  this.legacyScarcity=legacyScarcity;
  this.types=new Uint8Array(this.width*this.height);
  this.occupied=new Map();this.pools={civil:[],agriculture:[]};this.counts=quota(this.size(),this.config.mix);
  this.levels=new Uint8Array(this.size());this.levels.fill(1);
  this.levelCounts=[this.size(),0,0,0,0];
  this.generate(rng);
 }
 generate(rng){
  // Chunk assignment creates local patches without predefined named regions or price bands.
  const blocks=[],s=12;
  for(let by=0;by<this.height;by+=s)for(let bx=0;bx<this.width;bx+=s)blocks.push([bx,by]);
  for(let i=blocks.length-1;i>0;i--){const j=Math.floor(rng.next()*(i+1));[blocks[i],blocks[j]]=[blocks[j],blocks[i]];}
  let k=0,left=this.counts[IDS[k]];
  for(const [bx,by] of blocks){
   for(let y=by;y<Math.min(by+s,this.height);y++)for(let x=bx;x<Math.min(bx+s,this.width);x++){
    while(left===0){k++;left=this.counts[IDS[k]];}
    const index=y*this.width+x,id=IDS[k];this.types[index]=k;if(this.pools[id])this.pools[id].push(index);left--;
   }
  }
  for(const id of Object.keys(this.pools)){const a=this.pools[id];for(let i=a.length-1;i>0;i--){let j=Math.floor(rng.next()*(i+1));[a[i],a[j]]=[a[j],a[i]];}}
 }
 size(){return this.width*this.height;}
 at(x,y){if(!Number.isInteger(x)||!Number.isInteger(y)||x<0||y<0||x>=this.width||y>=this.height)return -1;return y*this.width+x;}
 idAt(index){return IDS[this.types[index]];}
 tile(index){return index<0||index>=this.size()?null:{index,x:index%this.width,y:Math.floor(index/this.width),id:this.idAt(index),ownerPropertyId:this.occupied.get(index)??null};}
 inspect(x,y){return this.tile(this.at(Math.floor(x),Math.floor(y)));}
 available(id){return this.pools[id]?.length||0;}
 capacity(id){return this.counts[id]||0;}
 peek(id,rng){const p=this.pools[id];if(!p?.length)return null;return p[rng?Math.floor(rng.next()*p.length):p.length-1];}
 claim(id,propertyId,chosen=null){const pool=this.pools[id];if(!pool||!pool.length)return null;
  let index;if(chosen===null||chosen===undefined)index=pool.pop();else{
   if(!Number.isInteger(chosen)||this.idAt(chosen)!==id||this.occupied.has(chosen))return null;
   const at=pool.indexOf(chosen);if(at<0)return null;
   index=chosen;pool[at]=pool[pool.length-1];pool.pop();
  }
  if(this.occupied.has(index)||this.idAt(index)!==id)throw Error('Lỗi chiếm ô đất không hợp lệ');
  this.occupied.set(index,propertyId);return {index,x:index%this.width,y:Math.floor(index/this.width)};
 }
 release(id,index){if(this.idAt(index)!==id||!this.occupied.has(index))throw Error('Không thể hoàn trả ô đất này');
  this.occupied.delete(index);this.pools[id].push(index);
 }
 // Scarcity is derived ONLY from the finite, actually occupied land supply.
 // "Vùng" địa lý is not used. Civil and agricultural supply are separate markets.
 globalScarcity(type){
  const available=this.available(type),capacity=this.capacity(type);
  return capacity>0?Math.max(0,Math.min(1,(capacity-available)/capacity)):0;
 }
 scarcityCurve(occupancy,pricing){
  const start=Math.min(80,Math.max(0,Number(pricing?.landScarcityStartPercent??70)))/100;
  // Occupancy < start => absolutely no scarcity markup. Smoothly rising after it.
  const curve=[[0,1],[start,1]];
  if(start<.80)curve.push([.80,1.07]);
  curve.push([.85,1.10],[.90,1.30],[.95,1.50],
   [.98,this.legacyScarcity?2.30:2.00],[1,this.legacyScarcity?3.00:2.30]);
  const t=Math.max(0,Math.min(1,occupancy));
  for(let i=1;i<curve.length;i++)if(t<=curve[i][0]){
   const [x0,y0]=curve[i-1],[x1,y1]=curve[i];
   const w=x1>x0?(t-x0)/(x1-x0):1;
   return y0+(y1-y0)*Math.max(0,Math.min(1,w));
  }
  return curve.at(-1)[1];
 }
 localScarcity(index,type,pricing){
  const radius=Math.min(8,Math.max(1,Math.floor(Number(pricing?.landLocalScarcityRadius??4))));
  const x=index%this.width,y=Math.floor(index/this.width);
  let eligible=0,owned=0;
  for(let dy=-radius;dy<=radius;dy++){
   const yy=y+dy;if(yy<0||yy>=this.height)continue;
   for(let dx=-radius;dx<=radius;dx++){
    const xx=x+dx;if(xx<0||xx>=this.width)continue;
    const j=yy*this.width+xx;
    if(this.types[j]!==IDX[type])continue;
    eligible++;if(this.occupied.has(j))owned++;
   }
  }
  const rate=eligible?owned/eligible:0;
  // A handful of tiles must not generate a "scarce neighborhood" accidentally.
  const minSample=Math.min(6,Math.max(1,this.capacity(type)));
  const strength=eligible>=minSample?Math.max(0,(rate-.70)/.30):0;
  const premiumCap=Math.max(0,Number(pricing?.landLocalScarcityMaxPremiumRatio??.45));
  return {rate,eligible,owned,factor:1+premiumCap*Math.pow(Math.min(1,strength),1.5)};
 }
 // v39: Level of every plot persists until its legal owner spends money to upgrade.
 // Unowned private land never changes from Lv1. Public tiles are upgraded by treasury.
 level(index){return index<0||index>=this.size()?1:this.levels[index];}
 upgradeTile(index){
  if(!Number.isInteger(index)||index<0||index>=this.size()||this.levels[index]>=5)return false;
  const before=this.levels[index];this.levelCounts[before-1]--;this.levels[index]=before+1;this.levelCounts[before]++;
  return true;
 }
 levelHistogram(){return [...this.levelCounts];}
 // Deprecated timing helper retained only for compatibility, no more auto-upgrade.
 waveDays(){return 0;}
 dailyUpgrades(){return 0;}
 upgradePerDay(){return 0;}
 directNeighbors(index){const x=index%this.width,y=Math.floor(index/this.width),a=[];
  if(x>0)a.push(index-1);if(x<this.width-1)a.push(index+1);if(y>0)a.push(index-this.width);if(y<this.height-1)a.push(index+this.width);return a;
 }
 roadStats(index,day,opts){const roads=this.directNeighbors(index).filter(i=>this.idAt(i)==='road');
  if(!roads.length)return {count:0,averageLevel:1};
  return {count:roads.length,averageLevel:roads.reduce((a,i)=>a+this.level(i,day,opts),0)/roads.length};
 }
 agricultureReferenceLevel(index,day,opts){
  // v7: every tile now has its own Level. Keep a separate method for legacy UI calls.
  return this.level(index,day,opts);
 }
 valuation(index,day,pricing){
  const item=this.tile(index);if(!item||!['civil','agriculture'].includes(item.id))return null;
  const lv=this.level(index,day,pricing),roads=this.roadStats(index,day,pricing);
  // Price per m² × 100 m², plus road and actual scarcity of purchaseable lots.
  // No artificial geographic zones, no automatic population-density land inflation.
  const areaM2=Number(pricing.landTileAreaM2??100);
  const fxVNDPerBD=Number(pricing.fxVNDPerBD??25980);
  const perM2VND=interpolate(pricing.landBaseVNDPerM2ByLevel,lv);
  if(!(areaM2>0&&fxVNDPerBD>0&&perM2VND>0))throw Error('Giá đất/m², diện tích ô hoặc tỷ giá không hợp lệ.');
  const perM2BD=perM2VND/fxVNDPerBD;
  const base=perM2BD*areaM2; // reference price of ONE whole 100 m² lot
  const frontage=roads.count>0?pricing.roadFrontagePremiumRatio:0;
  const roadBonus=(roads.averageLevel-1)*pricing.roadLevelPremiumPerLevel;
  const location=1+frontage+roadBonus;
  const occupancy=this.globalScarcity(item.id);
  const globalScarcityFactor=this.scarcityCurve(occupancy,pricing);
  const local=this.localScarcity(index,item.id,pricing);
  const localScarcityFactor=local.factor;
  const scarcityFactor=globalScarcityFactor*localScarcityFactor;
  const civil=Math.round(base*location*scarcityFactor*100)/100;
  const typeFactor=item.id==='agriculture'?.6:1;
  const price=Math.round(civil*typeFactor*100)/100;
  const attractiveness=Math.max(.5,.90+frontage+roadBonus);
  return {...item,referenceLevel:lv,areaM2,perM2VND,perM2BD,base,roadCount:roads.count,roadAverageLevel:roads.averageLevel,frontage,roadBonus,locationFactor:location,globalOccupancy:occupancy,localOccupancy:local.rate,localEligible:local.eligible,localOwned:local.owned,globalScarcityFactor,localScarcityFactor,scarcityFactor,densityFactor:1,typeFactor,price,attractiveness};
 }
 getSummary(){return {width:this.width,height:this.height,total:this.size(),counts:{...this.counts},occupied:this.occupied.size,
   available:Object.fromEntries(Object.keys(this.pools).map(id=>[id,this.available(id)]))};}

}
root.ECON_LAND={IDS,NAMES,COLORS,IDX,DEFAULT_MIX,normalizeConfig,LandGrid};
})(typeof window==='undefined'?globalThis:window);
