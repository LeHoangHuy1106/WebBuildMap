/* Core economy simulator. No external libraries; no artificial ranking or artificial per-owner income. */
(function(root){
'use strict';
const CFG = root.ECON_CONFIG;
if(!CFG) throw Error('config.js phải được nạp trước engine.js');
const SC = CFG.sectors;
// Do not cache phase count at script load: day length is configurable on World Reset.
const LAND=root.ECON_LAND; if(!LAND)throw Error('land_grid.js phải được nạp trước engine.js');
const SE = Object.fromEntries(SC.map((s,i)=>[s.id,i]));
function round(n){const v=Math.round((n+Number.EPSILON)*100)/100;return v===0?0:v;}
function clamp(n,a,b){return Math.max(a,Math.min(b,n));}
// One hard upper bound for historical data, independent of live operational records.
const HISTORY_LIMIT=Math.min(100,Math.max(1,Math.trunc(Number(CFG.historyLimit)||100)));
function appendHistory(list,item){list.push(item);if(list.length>HISTORY_LIMIT)list.splice(0,list.length-HISTORY_LIMIT);}
function prependHistory(list,item){list.unshift(item);if(list.length>HISTORY_LIMIT)list.length=HISTORY_LIMIT;}
class RNG {
  constructor(seed){this.seed=(seed>>>0)||117;}
  next(){let x=this.seed+=0x6D2B79F5;x=Math.imul(x^(x>>>15),x|1);x^=x+Math.imul(x^(x>>>7),x|61);return ((x^(x>>>14))>>>0)/4294967296;}
  int(min,max){return min+Math.floor(this.next()*(max-min+1));}
  choose(a){return a[Math.floor(this.next()*a.length)];}
  chance(p){return this.next()<p;}
}
const NEW_INVESTOR_NAMES=['Quốc Bảo','Thanh Vũ','Hải Đăng','Minh Khang','Tuấn Kiệt','Đức Huy','Bảo Ngọc','Nhật Minh','Thiên An','Trúc Linh','Gia Hân','Hoài Nam','Kiến Văn','Thái Sơn','Như Quỳnh','Thanh Phong','Ngọc Trâm','Quốc Khánh','Hồng Phúc','Khánh Ly'];
const NAMES=['Minh Phát','Hoàng Gia','Đại Thành','Hưng Thịnh','Tân Lộc','Thành Đạt','Bảo Châu','Gia Phúc','Thiên Long','Phú Quý','Ngọc Hà','Khải Minh','Anh Khoa','Việt Hưng','Mỹ Linh','Đông Nam','Hải Yến','Tường Vinh','Thảo Vy','Thế Bảo'];
// Independent PRNG: naming must not consume economic simulation randomness.
function resolveNpcNames(seed,count,overrides=[]){
 const clean=v=>String(v??'').normalize('NFC').trim().replace(/\s+/g,' ').slice(0,60);
 const key=v=>v.toLocaleLowerCase('vi-VN');
 const custom=Array.from({length:count},(_,i)=>clean(overrides?.[i]));
 const used=new Set();
 for(const name of custom){if(!name)continue;const k=key(name);if(used.has(k))throw Error('Tên NPC bị trùng: '+name);used.add(k);}
 const pool=[...new Set(CFG.npcNameMiddle.flatMap(m=>CFG.npcNameGiven.map(n=>clean(m+' '+n))))];
 const rng=new RNG((Number(seed)>>>0)^0x4e50434e);
 for(let i=pool.length-1;i>0;i--){const j=rng.int(0,i);[pool[i],pool[j]]=[pool[j],pool[i]];}
 let cursor=0;
 return custom.map(name=>{if(name)return name;while(cursor<pool.length&&used.has(key(pool[cursor])))cursor++;if(cursor>=pool.length)throw Error('Không đủ tên NPC duy nhất trong danh sách.');const next=pool[cursor++];used.add(key(next));return next;});
}
class EconomySim {
 constructor({seed=20261123,population=CFG.startingPopulation,userCapital=CFG.userStartingCashBD,landGrid=CFG.landGrid,npcCount=CFG.npcCount,npcCapitalsBD=CFG.npcCapitalsBD,startMode=CFG.startMode||'cash',npcInitialLoansBD=CFG.npcInitialLoansBD||[],npcNames=CFG.npcNames||[]}={}){
  this.seed=Number(seed)>>>0; this.rng=new RNG(this.seed);
  this.initialPop=clamp(Math.floor(+population||CFG.startingPopulation),CFG.populationMinimum??10000,CFG.populationCap);
  this.userCapital=clamp(Math.floor(+userCapital||CFG.userStartingCashBD),2000,10000000);
  this.landConfig=LAND.normalizeConfig(landGrid);
  if(!Number.isInteger(Number(npcCount))||Number(npcCount)<1||Number(npcCount)>300)throw Error('Số NPC phải là số nguyên trong khoảng 1–300.');
  this.npcCount=Number(npcCount);this.initialNpcCount=this.npcCount;
  if(!['cash','preinvest'].includes(startMode))throw Error('Chế độ khởi đầu không hợp lệ.');
  this.startMode=startMode;
  this.npcNames=resolveNpcNames(this.seed,this.npcCount,npcNames);
  this.npcCapitalsBD=Array.from({length:this.npcCount},(_,i)=>{
   const raw=npcCapitalsBD?.[i]??CFG.npcCapitalsBD[i]??100000;
   const value=Number(raw);
   if(!Number.isInteger(value)||value<1000||value>1000000000)throw Error(`Vốn khởi nghiệp NPC #${i+1} không hợp lệ (1.000–1 tỷ BD).`);
   return value;
  });
  // NPC startup credit is disbursed at Day 0, before any investment,
  // without collateral. The principal is real debt and accrues monthly interest.
  // Later borrowing is a SEPARATE collateral-backed decision.
  this.npcInitialLoansBD=Array.from({length:this.npcCount},(_,i)=>{
   const value=Number(npcInitialLoansBD?.[i]??0);
   if(!Number.isFinite(value)||value<0||value>1000000000||Math.round(value*100)!==value*100)
    throw Error(`Khoản vay dự kiến NPC #${i+1} không hợp lệ (0–1 tỷ BD, tối đa 2 số thập phân).`);
   return value;
  });
  this.reset();
 }
 reset(){
  this.npcCount=this.initialNpcCount;this.microStalls=[];this.userTopups=[];this.userTopupTotalBD=0;this.userTopupCount=0;
  this.rng=new RNG(this.seed);this.day=0;this.phase=0;this.totalPhases=0;this.population=this.initialPop;this.populationPrecise=this.initialPop;
  this.currentDailyGrowthRate=0;this.populationGrowthBaseRealPercent=CFG.populationGrowthHighRealDayPercent??10;this.populationCapReached=false;this.growthDipUntilDay=-1;this.totalTaxCollected=0;this.consumerSpentTotalBD=0;this.externalPayoutTotalBD=0;this.consumerSpentTodayBD=0;this.factoryTendersOfferedTotal=0;this.factoryTendersAwardedTotal=0;this.factoryTendersToday=0;this.factoryTendersAwardedToday=0;this.factoryLastDailyWinners=[];this.factoryLastDailyOffers=[];this.factoryOpenOrders=[];this.factoryOrdersExpiredTotal=0;this.factoryTenderDiagnostics={active:0,busy:0,eligible:0,listed:0,offered:0,bids:0,reason:''};this.recentSectorDays=[];this.unlistedOffersAccepted=0;this.unlistedOffersRejected=0;this.unlistedOffersProposed=0;this.consumerBudgetTodayBD=this.population*CFG.consumerBudgetBDPerResidentPerGameDay;this.listingsSold=0;this.closedCount=0;this.bankTotalLoanIssued=0;this.bankTotalInterestCollected=0;this.bankTotalPrincipalCollected=0;this.bankBadDebt=0;this.bankBankruptcies=0;this.bankLoanSerial=1;
  this.bankSeizedProperties=[];this.bankCollateralDebtOffsetBD=0;this.bankAuctionProceedsBD=0;
  this.bankForeclosureAuctions=0;this.storeRetailSalesTotalUnits=0;
  this.government={cash:0,capitalReserve:0,operationsReserve:0,cryptoReserve:0,totalRevenue:0,totalSpent:0,
   unsecuredIssuedBD:0,unsecuredRepaidBD:0,unsecuredAuctionRecoveredBD:0,cryptoFundingBD:0,taxRevenue:0,bankInterestRevenue:0,lotteryRevenue:0,originalLandSalesRevenue:0,
   privateUpgradeTaxIncluded:0,upgradesTotal:0,privateUpgrades:0,privateRoadUpgrades:0,privateUpgradeSpentBD:0,privateUpgradeHistory:[],lastCycle:null,history:[]};
  this.owners=[];this.ownerById=new Map();this.properties=[];this.logs=[];this.history=[];this.sectorTrendHistory=[];this.serial=1;
  this.cashStartPending=this.startMode==='cash';
  this.lotteryReset();
  this.landGrid=new LAND.LandGrid(this.landConfig,this.rng);
  this.publicUpgradeOrder=[];for(let i=0;i<this.landGrid.size();i++){
   this.publicUpgradeOrder.push(i);
  }
  for(let i=this.publicUpgradeOrder.length-1;i>0;i--){const j=this.rng.int(0,i);[this.publicUpgradeOrder[i],this.publicUpgradeOrder[j]]=[this.publicUpgradeOrder[j],this.publicUpgradeOrder[i]];}
  this.publicUpgradeCursor=0;
  // All six land categories, regardless of ownership, share one synchronized wave.
  this.publicLevelCounts=[this.publicUpgradeOrder.length,0,0,0,0];
  this.landReferenceTile=this.landGrid.pools.civil[0]??null;
  this.slotUsed={civil:0,agriculture:0};
  this.createStateFactories();
  this.cryptoReset();
  this.marketBySector=SC.map(()=>({orders:0,userOrders:0,salesBD:0}));
  this.lastMarketBySector=SC.map(()=>({orders:0,userOrders:0,salesBD:0}));
  this.totalRevenue=0;this.prevDailyRevenue=0;this.groupsDirty=true;this.groups=[];
  this.addOwner(this.newOwner('user','Bạn',this.userCapital,true));
  for(let i=0;i<this.npcCount;i++){
   const cap=this.npcCapitalsBD[i];
   // Capital from the settings table is exact, without an invisible random variance.
   this.addOwner(this.newOwner('npc_'+(i+1),this.npcNames[i],cap,false,this.npcInitialLoansBD[i]));
  }
  // Pre-game financing is always paid first, even for the cash-first mode.
  // No collateral test applies to this initial NPC credit alone.
  for(const o of this.owners)if(!o.isUser)this.grantStartupNpcLoan(o);
  // v37: NPC count is fixed after Reset. No kiosks, small merchants or periodic investors.
  if(this.startMode==='preinvest')this.phase0();
  else this.log('Ngày 0: chưa có đất/nhà; NPC giữ vốn tự có cộng khoản vay trước game dưới dạng tiền mặt. Dư nợ đã được ghi thực và sẽ tính lãi từ kỳ đầu.','info');
  this.cryptoLaunchAvailable();
  this.takeSnapshot();
  this.recordSectorTrend();
 }
 newOwner(id,name,capital,isUser,plannedLoan=0){return {id,name,isUser,ownerType:isUser?'user':'company',initialCapital:capital,startingFundsBD:round(capital+plannedLoan),plannedInitialLoanBD:plannedLoan,initialLoanStatus:plannedLoan>0?'configured':'none',cash:capital,cryptoHoldings:CFG.cryptoCoins.map(()=>0),cryptoCostBD:CFG.cryptoCoins.map(()=>0),cryptoRealizedBD:0,licenses:[],lots:[],auto:isUser?true:false,decisions:0,lastCycleProfit:0,dayProfit:0,totalRevenue:0,liabilities:0,bankDebt:0,bankInterestDue:0,bankInterestPaid:0,bankPrincipalPaid:0,bankLoanIssued:0,unsecuredIssuedBD:0,bankLoans:[],bankForeclosure:false,bankrupt:false,bankruptDay:-1,businessFailures:0,joinedDay:0,businessProfitDayBD:0,businessProfitReportDay:0};}
 addOwner(owner){this.owners.push(owner);this.ownerById.set(owner.id,owner);return owner;}
 activeSectorKindCounts({npcOnly=false}={}){
  const counts={retail:0,food:0,service:0,industry:0,realestate:0,agriculture:0};
  for(const p of [...this.properties,...this.microStalls]){
   if(!p||p.sold||p.status!=='active'||p.ownerId==='__bank__')continue;
   if(npcOnly&&(p.ownerId==='user'||this.getOwner(p.ownerId)?.isUser))continue;
   if(counts[p.kind]!==undefined)counts[p.kind]++;
  }
  return counts;
 }
 sectorTrendSnapshot(){
  const counts=this.activeSectorKindCounts({npcOnly:true});
  return {day:this.day,food:counts.food||0,retail:counts.retail||0,industry:counts.industry||0,realestate:counts.realestate||0,agriculture:counts.agriculture||0};
 }
 recordSectorTrend(){appendHistory(this.sectorTrendHistory,this.sectorTrendSnapshot());}
 microInventoryValue(stall){if(!stall||stall.kind==='service')return 0;
  const sec=this.getSector(stall.sectorId);return round(stall.stock.reduce((sum,n,i)=>sum+n*(sec.products[i]?.costBD||0),0));}
 settleMicroStallsDay(){/* v37: no temporary stalls */}
 checkZeroCapitalBankruptcy(){
  for(const o of this.owners){
   if(o.bankrupt)continue;
   // Preserve existing spot-based bankruptcy threshold; leaderboard separately quotes liquidation proceeds.
   const assets=this.grossAssets(o);
   if(assets>.005)continue;
   for(let i=0;i<o.cryptoHoldings.length;i++)if(o.cryptoHoldings[i]>0)this.cryptoSell(o,i,o.cryptoHoldings[i],{allowDust:true});
   if(o.cash>.005)continue;
   o.bankrupt=true;o.bankruptDay=this.day;o.bankForeclosure=false;
   if(o.microStall){o.microStall.status='closed';this.groupsDirty=true;}
   const bad=round(o.bankDebt+o.bankInterestDue);
   if(bad>0){this.bankBadDebt=round(this.bankBadDebt+bad);for(const loan of o.bankLoans)loan.principal=0;
    this.syncBankPrincipal(o);o.bankInterestDue=0;}
   this.bankBankruptcies++;this.log(`${o.name} PHÁ SẢN: tổng vốn hóa/tài sản đã về 0 BD.`, 'warning');
  }
 }
 log(txt,type='neutral'){
  prependHistory(this.logs,{day:this.day,phase:this.phase,message:txt,type});
 }
  // Every purchase/sale invoice: buyer pays base + 10% tax, seller receives base.
  // No second profit-based business tax; tax revenue is booked once per invoice.
  invoice(base){base=round(Math.max(0,base));const tax=round(base*(CFG.transactionTaxRatio??.10));return {base,tax,total:round(base+tax)};}
  collectTax(tax){this.totalTaxCollected=round(this.totalTaxCollected+tax);this.governmentReceive('tax',tax);}
  governmentReceive(kind,amount){
   amount=round(Math.max(0,Number(amount)||0));if(!amount)return;
   const g=this.government;
   // Split cumulative revenue in integer cents to prevent rounding drift on tiny receipts.
   const split=(revenue)=>{const cents=Math.round(revenue*100),general=Math.round(cents*(1-(CFG.governmentEarmarkRatio??.70))),crypto=Math.round(general*(CFG.governmentCryptoShareOfRemainder??.50));return [cents-general,general-crypto,crypto];};
   const before=split(g.totalRevenue);
   g.totalRevenue=round(g.totalRevenue+amount);g.cash=round(g.cash+amount);
   const after=split(g.totalRevenue);
   g.capitalReserve=round(g.capitalReserve+(after[0]-before[0])/100);
   g.operationsReserve=round(g.operationsReserve+(after[1]-before[1])/100);
   g.cryptoReserve=round(g.cryptoReserve+(after[2]-before[2])/100);
   const key={tax:'taxRevenue',bank:'bankInterestRevenue',lottery:'lotteryRevenue',land:'originalLandSalesRevenue',rent:'rentRevenue'}[kind];
   if(key)g[key]=round((g[key]||0)+amount);
  }
  governmentUpgradeTileCap(){return Math.floor(this.landGrid.size()*Math.min(.10,Math.max(0,CFG.governmentUpgradeMaxTileRatio??.10)));}
  governmentAudit(){
   const g=this.government;
   const lowest=this.publicLevelCounts.findIndex((count)=>count>0);
   const waveFromLevel=lowest<0?5:lowest+1;
   return {...g,history:g.history.slice(0,HISTORY_LIMIT),publicLandCount:this.publicUpgradeOrder.length,maximumTilesPerCycle:this.governmentUpgradeTileCap(),
    publicLevels:[...this.publicLevelCounts],waveFromLevel,
    waveToLevel:Math.min(5,waveFromLevel+1),waveRemaining:lowest<0||lowest===4?0:this.publicLevelCounts[lowest],
    levels:this.landGrid.levelHistogram(),creditOpen:this.bankUnsecuredOpen(),unsecuredOutstandingBD:round(this.owners.reduce((n,o)=>n+o.bankLoans.reduce((a,l)=>a+(l.type==='unsecured'?l.principal:0),0),0)),auditDelta:round(g.totalRevenue-g.totalSpent-g.cryptoFundingBD-g.unsecuredIssuedBD+g.unsecuredRepaidBD+g.unsecuredAuctionRecoveredBD-g.cash),
    reservedDelta:round(g.cash-g.capitalReserve-g.operationsReserve-g.cryptoReserve),
    cryptoAllocatedBD:round(g.cryptoReserve+g.cryptoFundingBD),
    nextUpgradeDay:Math.ceil((this.day+1)/(CFG.governmentUpgradeEveryGameDays||12))*(CFG.governmentUpgradeEveryGameDays||12)};
  }
 // ===== v48: State-issued fixed-supply coins / constant-product AMM =====
 // Cash is accounted to cents; token quantities are fractional (double precision).
 cryptoReset(){
  this.crypto={pools:CFG.cryptoCoins.map(([ticker,name,supply,openingPrice,targetSeedBD])=>({ticker,name,supply,openingPrice,targetSeedBD,plannedDay:CFG.cryptoFirstLaunchDay??1,lockedCoin:supply,reserveCoin:0,reserveBD:0,seedBD:0,initialSeedBD:0,topupBD:0,price:null,previous:null,launchDay:null,buysBD:0,sellsBD:0,buyCount:0,sellCount:0,dayBuyCount:0,daySellCount:0,dayBuyBD:0,daySellBD:0,lastDayReturn:null,lastTradeDay:null,lastTradePhase:null,tradeHistory:[],history:[]})),trades:[],totalBuysBD:0,totalSellsBD:0,lastLaunchDay:null,lastFundingDay:null,fundingHistory:[]};
  this._cryptoRefsDay=null;this._cryptoRefs=null;this.cryptoPhaseKey=null;this.cryptoPhaseReviews=0;this.cryptoPhaseBuyCount=0;this.cryptoPhaseBuyBD=0;
 }
 cryptoLaunchPlan(){
  const pending=this.crypto.pools.filter(p=>p.launchDay===null);
  if(!pending.length)return null;
  const desired=pending.reduce((s,p)=>s+p.targetSeedBD,0);
  const available=Math.max(0,round(Math.min(this.government.cryptoReserve,this.government.cash)));
  return {day:CFG.cryptoFirstLaunchDay??1,wave:pending,desired,minimum:round(desired*(CFG.cryptoMinSeedRatio??.01)),available,budget:available};
 }
 // Weighted allocation in integer cents. A pool cannot release more than its locked supply.
 // Redistribute unused shares to pools with capacity, leaving excess in treasury if all are exhausted.
 cryptoFundingAllocations(pools,budget){
  let left=Math.max(0,Math.floor(budget*100+1e-6));
  const rows=pools.map(p=>({p,weight:p.targetSeedBD,cap:Math.max(0,Math.floor(p.lockedCoin*(p.price??p.openingPrice)*100)),cents:0}));
  while(left>0){
   const eligible=rows.filter(r=>r.cap>r.cents&&r.weight>0);if(!eligible.length)break;
   const weights=eligible.reduce((s,r)=>s+r.weight,0),start=left;
   for(const r of eligible){const n=Math.min(left,r.cap-r.cents,Math.floor(start*r.weight/weights));r.cents+=n;left-=n;}
   if(left===start){for(const r of eligible){if(!left)break;r.cents++;left--;}}
  }
  return rows.filter(r=>r.cents>0).map(r=>({p:r.p,bd:r.cents/100}));
 }
 cryptoLaunchAvailable(){
  const g=this.government,plan=this.cryptoLaunchPlan();
  if(this.day<(CFG.cryptoFirstLaunchDay??1)||this.crypto.lastFundingDay===this.day)return;
  const budget=Math.max(0,round(Math.min(g.cryptoReserve,g.cash)));
  if(budget<.01||(plan&&budget<plan.minimum))return;
  const pools=plan?plan.wave:this.crypto.pools;
  const allocations=this.cryptoFundingAllocations(pools,budget);
  if(!allocations.length||(plan&&allocations.length!==plan.wave.length))return;
  const entries=[];
  for(const {p,bd} of allocations){
   const initial=p.launchDay===null,price=p.price??p.openingPrice;
   const quantity=Math.min(p.lockedCoin,bd/price);
   g.cash=round(g.cash-bd);g.cryptoReserve=round(g.cryptoReserve-bd);g.cryptoFundingBD=round(g.cryptoFundingBD+bd);
   p.seedBD=round(p.seedBD+bd);p.reserveBD=round(p.reserveBD+bd);p.reserveCoin+=quantity;p.lockedCoin=Math.max(0,p.lockedCoin-quantity);
   if(initial){p.initialSeedBD=bd;p.launchDay=this.day;p.price=p.previous=p.openingPrice;p.history=[{day:this.day,price:p.price}];}
   else {p.topupBD=round(p.topupBD+bd);/* matched liquidity preserves spot price; K increases */p.price=p.reserveBD/p.reserveCoin;this.cryptoHistoryPoint(p);}
   entries.push({ticker:p.ticker,bd,qty:quantity,initial});
  }
  const total=round(entries.reduce((s,e)=>s+e.bd,0));
  this.crypto.lastFundingDay=this.day;if(plan){this.crypto.lastLaunchDay=this.day;this._cryptoRefsDay=null;}
  prependHistory(this.crypto.fundingHistory,{day:this.day,bd:total,kind:plan?'launch':'topup',entries});
  this.log(`Nhà nước ${plan?'mở toàn bộ':'bổ sung thanh khoản'} ${entries.length} mã: ${total.toLocaleString('vi-VN')} BD từ quỹ Coin 15%, ghép Coin dự trữ theo giá hiện tại.`, 'event');
 }
 cryptoRecordDay(){
  for(const p of this.crypto.pools){if(p.launchDay===null)continue;
   p.lastDayReturn=p.previous>0?p.price/p.previous-1:0;
   p.previous=p.price;p.dayBuyCount=0;p.daySellCount=0;p.dayBuyBD=0;p.daySellBD=0;
   this.cryptoHistoryPoint(p);
  }
 }
 cryptoHistoryPoint(p){
  const last=p.history.at(-1);
  if(last?.day===this.day)last.price=p.price;else appendHistory(p.history,{day:this.day,price:p.price});
 }
 cryptoValue(o){return round(o.cryptoHoldings.reduce((s,q,i)=>s+q*(this.crypto.pools[i].price??0),0));}
 cryptoSellQuote(o,i,qty){
  const p=this.crypto.pools[i];
  if(!o||!p||p.launchDay===null||!Number.isFinite(qty)||qty<=0||qty>o.cryptoHoldings[i]+1e-10)return {ok:false,reason:'Số Coin không hợp lệ hoặc chưa mở giao dịch.'};
  qty=Math.min(qty,o.cryptoHoldings[i]);
  const exact=p.reserveBD*qty/(p.reserveCoin+qty);
  // Floor to cents, leave fractional-cent remainder in pool. Do not pay out its last cent.
  const proceeds=Math.min(round(p.reserveBD-.01),Math.floor(exact*100+1e-8)/100);
  return {ok:true,qty,bd:Math.max(0,proceeds)};
 }
 cryptoBuy(ownerOrId,i,amount){
  const o=typeof ownerOrId==='string'?this.getOwner(ownerOrId):ownerOrId,p=this.crypto.pools[i];
  amount=round(Number(amount));
  if(!o||!p||p.launchDay===null||o.bankrupt||o.bankForeclosure)return {ok:false,reason:'Coin chưa có thanh khoản hoặc tài khoản bị hạn chế.'};
  if(!Number.isFinite(amount)||amount<.01||amount>o.cash)return {ok:false,reason:'Số BD không hợp lệ hoặc không đủ tiền mặt.'};
  const qty=p.reserveCoin*amount/(p.reserveBD+amount);
  if(!(qty>0&&qty<p.reserveCoin))return {ok:false,reason:'Thanh khoản không đủ.'};
  o.cash=round(o.cash-amount);p.reserveBD=round(p.reserveBD+amount);p.reserveCoin-=qty;
  o.cryptoHoldings[i]+=qty;o.cryptoCostBD[i]=round(o.cryptoCostBD[i]+amount);
  p.buysBD=round(p.buysBD+amount);p.buyCount++;this.crypto.totalBuysBD=round(this.crypto.totalBuysBD+amount);
  return this.cryptoFinish(o,p,'buy',qty,amount);
 }
 cryptoSell(ownerOrId,i,qty,{allowDust=false}={}){
  const o=typeof ownerOrId==='string'?this.getOwner(ownerOrId):ownerOrId,p=this.crypto.pools[i];
  if(!o||o.bankrupt)return {ok:false,reason:'Tài khoản không hợp lệ.'};
  const q=this.cryptoSellQuote(o,i,Number(qty));if(!q.ok)return q;
  if(q.bd<=0&&!allowDust)return {ok:false,reason:'Giá trị bán dưới 0,01 BD. Không khớp lệnh.'};
  const held=o.cryptoHoldings[i],released=q.qty===held?o.cryptoCostBD[i]:round(o.cryptoCostBD[i]*q.qty/held);
  o.cash=round(o.cash+q.bd);p.reserveBD=round(p.reserveBD-q.bd);p.reserveCoin+=q.qty;
  o.cryptoHoldings[i]=Math.max(0,held-q.qty);o.cryptoCostBD[i]=Math.max(0,round(o.cryptoCostBD[i]-released));
  o.cryptoRealizedBD=round(o.cryptoRealizedBD+q.bd-released);
  p.sellsBD=round(p.sellsBD+q.bd);p.sellCount++;this.crypto.totalSellsBD=round(this.crypto.totalSellsBD+q.bd);
  return this.cryptoFinish(o,p,'sell',q.qty,q.bd);
 }
 cryptoFinish(o,p,side,qty,bd){
  p.price=p.reserveBD/p.reserveCoin;this.cryptoHistoryPoint(p);
  const trade={day:this.day,phase:this.phase,ownerId:o.id,ticker:p.ticker,side,qty,bd,price:p.price};
  prependHistory(this.crypto.trades,trade);
  if(side==='buy'){p.dayBuyCount++;p.dayBuyBD=round(p.dayBuyBD+bd);}
  else {p.daySellCount++;p.daySellBD=round(p.daySellBD+bd);}
  p.lastTradeDay=this.day;p.lastTradePhase=this.phase;
  appendHistory(p.tradeHistory,{day:this.day,phase:this.phase,price:p.price});
  return {ok:true,...trade};
 }
 // Sell only enough to cover a real cash requirement. At insolvency even dust is returned.
 cryptoLiquidValue(o){
  return round(o.cryptoHoldings.reduce((sum,q,i)=>sum+(q>0?(this.cryptoSellQuote(o,i,q).bd??0):0),0));
 }
 npcSpendableCash(o){return round(o.cash+this.cryptoLiquidValue(o));}
 // Envelopes track actual outflow, including cash raised by selling Coin.
 npcWithEnvelope(o,limit,floor,fn){
  const previous=this._dailyEnvelope,e={owner:o,start:o.cash,raised:0,limit,floor};
  this._dailyEnvelope=e;
  try{fn();return Math.max(0,round(e.start+e.raised-o.cash));}finally{this._dailyEnvelope=previous;}
 }
 npcEnvelopeRemaining(o){const e=this._dailyEnvelope;return e?.owner===o?Math.max(0,round(e.limit-(e.start+e.raised-o.cash))):Infinity;}
 // NPC capital waterfall: cash -> secured credit -> AMM -> unsecured credit.
 // Read-only quotes never liquidate holdings or issue credit.
 npcFundingSources(o,target,{allowCredit=true,allowUnsecured=true}={}){
  target=round(target);let gap=round(Math.max(0,target-o.cash));
  if(o.bankrupt||o.bankForeclosure||!Number.isFinite(target))return {ok:false,target,loan:0};
  if(gap<=0)return {ok:true,target,secured:0,coin:0,unsecured:0,loan:0};
  const q=allowCredit?this.bankQuote(o,{allowTopUp:true}):{secured:0,unsecured:0};
  const secured=q.secured>=1?round(Math.min(q.secured,Math.max(1,gap))):0;
  gap=round(Math.max(0,gap-secured));
  const coin=round(Math.min(gap,this.cryptoLiquidValue(o)));gap=round(gap-coin);
  const unsecured=allowUnsecured&&gap>0&&q.unsecured>=Math.max(1,gap)?Math.max(1,gap):0;
  return {ok:gap<=unsecured+1e-8,target,secured,coin,unsecured,loan:round(secured+unsecured)};
 }
 executeNpcFunding(o,plan,reason,e=null){
  if(!plan.ok)return false;
  const borrow=(amount,type)=>{
   if(amount<=0)return true;
   const r=this.bankBorrow(o,amount,{allowTopUp:true,type});if(!r.ok)return false;
   if(e){e.raised=round(e.raised+r.amount);e.borrowed=round((e.borrowed||0)+r.amount);if(plan.exceptional)e.financed=true;}
   return true;
  };
  if(!borrow(plan.secured,'secured'))return false;
  if(o.cash+1e-8<plan.target){
   const raised=this.cryptoRaiseCash(o,plan.target,{reason,forced:plan.unsecured>0});
   if(e)e.raised=round(e.raised+raised);
  }
  const gap=round(plan.target-o.cash);
  if(gap>0&&(!plan.unsecured||!borrow(Math.max(1,gap),'unsecured')))return false;
  return o.cash+1e-8>=plan.target;
 }
 npcFundOperating(o,target,reason){
  if(o.cash+1e-8>=target)return true;
  if(o.isUser)return false;
  return this.executeNpcFunding(o,this.npcFundingSources(o,target),reason);
 }
 // User retains the manually selected project funding policy. NPCs prefer secured credit.
 // Do not borrow merely to fill a discretionary daily reserve or to bypass an affordable cash envelope.
 projectFundingPlan(o,cost,reserve=0,{allowCredit=true}={}){
  cost=round(cost);reserve=Math.max(0,round(reserve));
  if(!o||o.bankrupt||o.bankForeclosure||!Number.isFinite(cost)||cost<0)return {ok:false};
  const e=this._dailyEnvelope?.owner===o?this._dailyEnvelope:null;
  const liquid=this.npcSpendableCash(o),remaining=this.npcEnvelopeRemaining(o);
  const normalTarget=round(cost+Math.max(reserve,e?.floor??0));
  if(!o.isUser){
   if(cost<=remaining+1e-8&&liquid+1e-8>=normalTarget){
    return {...this.npcFundingSources(o,normalTarget,{allowCredit,allowUnsecured:false}),liquid,exceptional:false};
   }
   const essential=Math.min(reserve,this.npcOperatingReserve(o)),target=round(cost+essential);
   if(!allowCredit||target<=liquid||e?.financed)return {ok:false,liquid,target,loan:0};
   return {...this.npcFundingSources(o,target),liquid,exceptional:true};
  }
  if(cost<=remaining+1e-8&&liquid+1e-8>=normalTarget)return {ok:true,target:normalTarget,loan:0,liquid};
  // Preserve actual operating reserves; drop only discretionary saving targets for a financed project.
  const essential=o.isUser?0:Math.min(reserve,this.npcOperatingReserve(o));
  const target=round(cost+essential),gap=round(target-liquid);
  if(!allowCredit||gap<=0||e?.financed)return {ok:false,liquid,target,loan:0};
  const q=this.bankQuote(o,{allowTopUp:!o.isUser});
  const loan=Math.max(1,gap);
  return {ok:q.ok&&loan<=q.max+1e-8,target,loan,liquid,credit:q.ok?q.max:0};
 }
 npcFundBusiness(o,targetCash,reason,cost=null,{allowCredit=true}={}){
  targetCash=round(targetCash);
  const e=this._dailyEnvelope?.owner===o?this._dailyEnvelope:null;
  if(cost!==null){
   const plan=this.projectFundingPlan(o,cost,Math.max(0,targetCash-cost),{allowCredit});
   if(!plan.ok)return false;
   if(!o.isUser)return this.executeNpcFunding(o,plan,reason,e);
   targetCash=plan.target;
   if(o.cash+1e-8>=targetCash)return true;
   const raised=this.cryptoRaiseCash(o,targetCash,{reason,forced:plan.loan>0});
   if(e)e.raised=round(e.raised+raised);
   const gap=round(targetCash-o.cash);
   if(gap>0){
    if(!allowCredit||plan.loan<=0)return false;
    const result=this.bankBorrow(o,Math.max(1,gap),{allowTopUp:!o.isUser});
    if(!result.ok)return false;
    if(e){e.raised=round(e.raised+result.amount);e.financed=true;e.borrowed=round((e.borrowed||0)+result.amount);}
   }
   return o.cash+1e-8>=targetCash;
  }
  // Operational funding may borrow; voluntary debt repayment is handled separately.
  if(e)return false;
  if(o.cash+1e-8>=targetCash)return true;
  if(!o.isUser&&allowCredit)return this.npcFundOperating(o,targetCash,reason);
  if(o.bankrupt||o.bankForeclosure||this.npcSpendableCash(o)+1e-8<targetCash)return false;
  this.cryptoRaiseCash(o,targetCash,{reason});
  return o.cash+1e-8>=targetCash;
 }
 cryptoRaiseCash(o,targetCash,{forced=false,reason='Bổ sung tiền mặt cho khoản chi hoặc trả nợ'}={}){
  if(!o||o.bankrupt)return 0;
  let paid=0;
  const positions=o.cryptoHoldings.map((qty,i)=>({i,qty,bd:qty>0?(this.cryptoSellQuote(o,i,qty).bd??0):0})).filter(x=>x.qty>0).sort((a,b)=>b.bd-a.bd);
  for(const pos of positions){
   const need=round(targetCash-o.cash);if(need<=0)break;
   const p=this.crypto.pools[pos.i];
   // Invert AMM sell quote to determine quantity for a target BD receipt.
   const qty=pos.bd<=need?pos.qty:Math.min(pos.qty,p.reserveCoin*(need+.000001)/(p.reserveBD-need-.000001));
   const r=this.cryptoSell(o,pos.i,qty,{allowDust:forced});if(r.ok){paid=round(paid+r.bd);this.crypto.trades[0].reason=reason;if(!o.isUser){o.cryptoLastFundingDay=this.day;o.cryptoLastFundingPhase=this.totalPhases;o.cryptoDecision={day:this.day,action:'Bán',reason,style:this.cryptoNpcProfile(o).style,ticker:p.ticker,bd:r.bd};}}
  }
  return paid;
 }
 cryptoNpcProfile(o){
  const n=(Number(o.id.split('_').pop())||0)%5;
  return {style:['Thận trọng','Giá trị','Cân bằng','Tăng trưởng','Mạo hiểm'][n],target:[.04,.06,.08,.10,.12][n],risk:[.02,.03,.04,.05,.06][n],trend:[.25,.15,.45,.85,.65][n]};
 }
 cryptoReturn(p,days){
  const ref=p.history.findLast(h=>h.day<=this.day-days)??p.history[0];
  return ref?.price>0?p.price/ref.price-1:0;
 }
 cryptoAnalysis(o,i){
  const p=this.crypto.pools[i],profile=this.cryptoNpcProfile(o);
  if(p.launchDay===null)return null;
  const ret7=this.cryptoReturn(p,7),ret30=this.cryptoReturn(p,30);
  const depth=p.reserveBD/Math.max(1,p.seedBD),holding=o.cryptoHoldings[i]*p.price;
  const share=holding/Math.max(1,this.cryptoValue(o));
  // Liquidity + valuation + momentum + diversification, with bounded signals.
  // A falling price alone is NOT a buy signal; a strong downtrend penalizes the score.
  const average=p.history.filter(h=>h.day>=this.day-30&&h.day<this.day);
  const anchor=average.length?average.reduce((n,h)=>n+h.price,0)/average.length:p.openingPrice;
  const stretch=.65*Math.log2(p.price/Math.max(1e-12,anchor))+.35*Math.log2(p.price/p.openingPrice);
  const preference=(((Number(o.id.split('_').pop())||0)*31+i*17)%23)/23*.09;
  const score=.46+.06*clamp(Math.log2(depth),-2,1)
   +profile.trend*.16*clamp(ret7,-1,.30)+.10*clamp(ret30,-1,.30)
   -.30*Math.max(0,stretch)+.12*clamp(-stretch,0,1)
   -.30*share-.25*Math.max(0,-ret7-.12)-.18*Math.max(0,-ret30-.25)
   +.025*Math.log2(1+p.seedBD/50000)+preference;
  return {i,score,ret7,ret30,depth,holding};
 }
 // Reporting only: current invested assets are not the daily spending base.
 npcAllocationStatus(o){
  const invested=round(this.bankCollateralValue(o)+this.microInventoryValue(o.microStall)+this.cryptoLiquidValue(o));
  const assets=round(o.cash+invested);
  return {assets,invested,ratio:assets>0?invested/assets:0};
 }
 npcDailyBudget(o){
  const cash=Math.max(0,round(o.cash)),coin=this.cryptoLiquidValue(o),liquid=round(cash+coin);
  const split=CFG.npcDailyCashSplit;
  const floor=Math.min(liquid,Math.max(round(liquid*split.reserve),this.npcOperatingReserve(o),this.cryptoOperatingReserve(o)));
  const available=Math.max(0,round(liquid-floor));
  const total=split.upgrade+split.expansion+split.crypto;
  const upgrade=Math.floor(available*split.upgrade/total*100)/100;
  const expansion=Math.floor(available*split.expansion/total*100)/100;
  const crypto=Math.floor(available*split.crypto/total*100)/100;
  return {cash,coin,liquid,floor,upgrade,expansion,crypto};
 }
 botCryptoReview(o,operatingReserve=0,{budgetLimit=null}={}){
  if(o.isUser||o.bankrupt||o.bankForeclosure)return 0;
  const profile=this.cryptoNpcProfile(o);
  const note=(action,reason,extra={})=>o.cryptoDecision={day:this.day,action,reason,style:profile.style,...extra};
  // Performing loans, including newly disbursed funds, can fund Coin; overdue obligations cannot.
  if(o.cryptoLastFundingDay===this.day){note('Giữ','Đã bán Coin để chi trả trong ngày; không mua lại ngay');return 0;}
  if(o.bankInterestDue>.005||this.bankMaturedPrincipal(o)>.005||o.liabilities>.005){note('Giữ','Còn nghĩa vụ đến hạn');return 0;}
  const reserve=Math.max(this.npcOperatingReserve(o),this.cryptoOperatingReserve(o),operatingReserve);
  let budget=Math.min(Math.max(0,round((budgetLimit??this.npcDailyBudget(o).crypto)-this.cryptoLiquidValue(o))),Math.max(0,round(o.cash-reserve))),spent=0;
  if(budget<1){note('Giữ','Không còn ngân sách Coin hoặc cần giữ vốn vận hành');return 0;}
  const ranked=this.crypto.pools.map((p,i)=>this.cryptoAnalysis(o,i)).filter(Boolean).sort((a,b)=>b.score-a.score||a.i-b.i);
  const attractive=ranked.some(a=>a.score>=.20);
  for(const a of ranked){
   if(budget<1)break;
   if(attractive&&a.score<.20)continue;
   const riskScale=a.score>=.20?1:.20;
   const pool=this.crypto.pools[a.i];
   if(pool.npcAllocationBuyDay!==this.day){pool.npcAllocationBuyDay=this.day;pool.npcAllocationBuyBD=0;pool.npcAllocationBuyBaseBD=pool.reserveBD;}
   const dayRoom=Math.max(0,pool.npcAllocationBuyBaseBD*(CFG.cryptoNpcDailyMarketBuyRatio??.15)-pool.npcAllocationBuyBD);
   const perOrder=pool.reserveBD*(CFG.cryptoNpcMaxPoolBuyRatio??.02)*riskScale;
   const amount=Math.floor(Math.min(budget,dayRoom,perOrder)*100)/100;
   if(amount<1)continue;
   const trade=this.cryptoBuy(o,a.i,amount);if(!trade.ok)continue;
   pool.npcAllocationBuyBD=round(pool.npcAllocationBuyBD+amount);
   this.crypto.trades[0].reason='Bổ sung Coin tới mục tiêu 15% vốn thanh khoản';
   spent=round(spent+amount);budget=round(budget-amount);
  }
  if(spent>0)note('Mua',`Ngân sách Coin riêng: đã phân bổ ${spent.toLocaleString('vi-VN')} BD, có giới hạn thanh khoản`,{bd:spent});
  else note('Giữ',ranked.length?'Coin chưa đủ hấp dẫn hoặc hết hạn mức thanh khoản hôm nay':'Chưa có Coin mở giao dịch');
  return spent;
 }
 // One cash split per game day, after debt and operating obligations.
 npcDailyInvestment(o,{deferCoin=false}={}){
  if(o.isUser||o.bankrupt||o.bankForeclosure||o.lastInvestmentDay===this.day)return;
  o.lastInvestmentDay=this.day;
  const before=this.npcAllocationStatus(o),cashBefore=o.cash;
  this.npcVoluntaryDebtPayment(o);
  for(const idx of o.lots){const p=this.properties[idx];if(p&&p.ownerId===o.id&&p.status==='paused')this.tryResumeBusiness(p);}

  const b=this.npcDailyBudget(o),loanBefore=o.bankLoanIssued;
  let built=0,upgraded=0,acquired=0,coinBD=0;
  const upgradeSpent=this.npcWithEnvelope(o,b.upgrade,b.floor,()=>{
   built=this.npcDevelopHeldLand(o,{ignoreChance:true});
   const cap=Math.max(1,Math.floor(CFG.botBuildingUpgradeMaxPerReview??8));
   while(upgraded<cap&&(this.npcEnvelopeRemaining(o)>=1||!this._dailyEnvelope.financed)){const n=this.npcImprovePortfolio(o,{maxSteps:cap-upgraded});if(!n)break;upgraded+=n;}
  });
  const carry=CFG.npcExpansionCarryUnusedUpgrade===false?0:Math.max(0,round(b.upgrade-upgradeSpent));
  const expansionBudget=round(b.expansion+carry);
  const expansionSpent=this.npcWithEnvelope(o,expansionBudget,b.floor,()=>{
   acquired=this.npcConsiderExpansion(o,{force:true,budgetLimit:expansionBudget,allowBacklog:true});
   const cap=Math.max(1,Math.floor(CFG.npcMaxListingAcquisitionsPerDay??6));
   for(let i=0;i<cap;i++){
    if(this.npcEnvelopeRemaining(o)<1)break;
    const options=this.getListings().filter(p=>p.ownerId!==o.id&&p.kind!=='realestate').map(p=>this.propertyAcquisitionQuote(o,p.id,'listed')).filter(q=>q.ok).sort((a,b)=>a.total-b.total);
    if(!options.length||!this.buyListing(o,options[0].property.id).ok)break;
    acquired++;
   }
   // A sold-out land category must use the secondary market even if another
   // investment succeeded earlier today. The seller still rolls 15% per offer.
   acquired+=this.npcSecondaryMarketOffers(o,{ordinary:!acquired});
  });
  // Coin gets its own envelope even if there is an unfinished Lv5 project.
  if(!deferCoin)coinBD=this.botCryptoReview(o,b.floor,{budgetLimit:b.crypto});
  const alloc=this.npcAllocationStatus(o);
  const f=n=>n.toLocaleString('vi-VN');
  const reason=`Ngày ${this.day} · Vốn thanh khoản sau nghĩa vụ ${f(b.liquid)} BD (tiền ${f(b.cash)} + Coin ${f(b.coin)}) · Nâng cấp ${f(upgradeSpent)}/${f(b.upgrade)} · Mở rộng ${f(expansionSpent)}/${f(expansionBudget)} (gồm ${f(carry)} BD chuyển từ nâng cấp) · Coin ${f(coinBD)}/${f(b.crypto)} · Dự phòng mục tiêu ${f(b.floor)} BD · Vay dự án ${f(round(o.bankLoanIssued-loanBefore))} BD · Đất dân sự trống ${this.landGrid.available('civil')} · Đất NN trống ${this.landGrid.available('agriculture')} · Cơ sở rao bán ${this.getListings().length}`;
  o.investmentDecision={day:this.day,beforeRatio:before.ratio,ratio:alloc.ratio,cashBefore,cashAfter:o.cash,built,upgraded,acquired,coinBD,budget:b,upgradeSpent,expansionSpent,expansionBudget,upgradeCarryBD:carry,projectLoanBD:round(o.bankLoanIssued-loanBefore),reason,coinPending:deferCoin};
 }
 npcSecondaryMarketOffers(o,{ordinary=true}={}){
  if(!o||o.isUser||o.bankrupt||o.bankForeclosure||this.npcEnvelopeRemaining(o)<1)return 0;
  const scarce=new Set(['civil','agriculture'].filter(k=>this.landGrid.available(k)===0));
  if(!scarce.size&&(!ordinary||!this.rng.chance(CFG.botUnlistedOfferChancePerReview??.02)))return 0;
  if(o.secondaryOfferDay!==this.day){o.secondaryOfferDay=this.day;o.secondaryOfferCount=0;}
  const cap=scarce.size?Math.max(0,Math.floor(CFG.npcScarceLandOffersPerDay??5)):1;
  if(o.secondaryOfferCount>=cap)return 0;
  if(scarce.has('civil')){const homes=this.properties.filter(p=>this.reclaimQuote(o,p)?.total<=this.npcEnvelopeRemaining(o));if(homes.length&&this.reclaimHome(o,this.rng.choose(homes)).ok)return 1;}
  const candidates=this.properties.filter(p=>{
   if(p.sold||p.status!=='active'||p.ownerId===o.id||p.lastSecondaryTransferDay===this.day)return false;
   const seller=this.getOwner(p.ownerId);
   if(!seller||seller.isUser||seller.bankrupt||seller.bankForeclosure)return false;
   if(p.kind==='realestate'&&p.unitsRemaining!==1)return false;
   return scarce.size?scarce.has(p.landType):p.kind!=='land'&&p.kind!=='realestate';
  });
  // Each candidate can be asked only once in this review. Bound work on very large maps.
  let acquired=0;
  const scan=Math.min(candidates.length,Math.max(cap,Math.floor(CFG.npcScarceLandCandidateScanLimit??60)));
  for(let i=0;i<scan&&o.secondaryOfferCount<cap&&this.npcEnvelopeRemaining(o)>=1;i++){
   const j=this.rng.int(i,candidates.length-1);[candidates[i],candidates[j]]=[candidates[j],candidates[i]];
   const p=candidates[i];
   const q=this.propertyAcquisitionQuote(o,p.id,'offer');if(!q.ok)continue;
   o.secondaryOfferCount++;
   const res=this.offerToBuyProperty(o,p.id);
   if(res.ok){p.lastSecondaryTransferDay=this.day;acquired++;}
  }
  return acquired;
 }
 reviewDailyNpcInvestment(){
  const npcs=this.owners.filter(o=>!o.isUser);
  const order=npcs.map((_,i)=>npcs[(i+this.day)%npcs.length]);
  if(this.landGrid.available('civil')===0||this.landGrid.available('agriculture')===0){
   const active=o=>o.lots.some(i=>{const p=this.properties[i];return p&&!p.sold&&p.ownerId===o.id&&p.status==='active'&&p.kind!=='land';});
   order.sort((a,b)=>Number(active(a))-Number(active(b)));
  }
  for(const o of order)this.npcDailyInvestment(o,{deferCoin:true});
 }
 // All NPCs evaluated each phase, no lottery or once-per-day eligibility gate.
 // Small orders are paced by phase length; the 15% target includes existing holdings.
 processPhaseCryptoReviews(){
  const key=`${this.day}:${this.phase}`;
  if(this.cryptoPhaseKey===key)return;
  this.cryptoPhaseKey=key;this.cryptoPhaseReviews=0;this.cryptoPhaseBuyCount=0;this.cryptoPhaseBuyBD=0;
  for(const p of this.crypto.pools)p.phaseStartPrice=p.price;
  const n=this.owners.length-1;if(n<=0)return;
  const pools=this.crypto.pools;
  if(this._cryptoRefsDay!==this.day||!this._cryptoRefs){this._cryptoRefsDay=this.day;this._cryptoRefs=pools.map(p=>{
   if(p.launchDay===null)return null;
   const old=p.history.filter(h=>h.day>=this.day-30&&h.day<this.day);
   return {anchor:old.length?old.reduce((sum,h)=>sum+h.price,0)/old.length:p.openingPrice,
    ref7:(p.history.findLast(h=>h.day<=this.day-7)??p.history[0])?.price??p.openingPrice,
    ref30:(p.history.findLast(h=>h.day<=this.day-30)??p.history[0])?.price??p.openingPrice};
  });}
  const refs=this._cryptoRefs;
  const anyOpen=refs.some(Boolean),min=CFG.cryptoNpcPhaseMinOrderBD??.01;
  for(let j=0;j<n;j++){
   const o=this.owners[1+(j+this.day+this.phase)%n];this.cryptoPhaseReviews++;
   if(!anyOpen||o.bankrupt||o.bankForeclosure||o.cash<min||o.bankInterestDue>.005||o.liabilities>.005)continue;
   if(o.bankLoans.some(l=>l.principal>0&&l.maturityDay<=this.day))continue;
   // Do not reverse a real business-funding sale in the same phase.
   if(o.cryptoLastFundingPhase===this.totalPhases)continue;
   const d=o.investmentDecision;
   const baseFloor=d?.day===this.day?d.budget.floor:this.npcOperatingReserve(o);
   if(o.cash-baseFloor<min)continue;
   const floor=Math.max(baseFloor,this.cryptoOperatingReserve(o));
   if(o.cash-floor<min)continue;
   const held=this.cryptoLiquidValue(o),liquid=round(o.cash+held),split=CFG.npcDailyCashSplit;
   const available=Math.max(0,liquid-Math.max(floor,liquid*split.reserve));
   const target=available*split.crypto/(split.upgrade+split.expansion+split.crypto);
   const gap=target-held;
   if(gap<min)continue;
   // No daily market quota: every eligible NPC can buy each phase. Pace by the
   // target / phases per day, not 15% of cash on every phase.
   const budget=Math.min(gap,o.cash-Math.max(floor,liquid*split.reserve),Math.max(min,target/CFG.phasesPerGameDay));
   if(budget<min)continue;
   const profile=this.cryptoNpcProfile(o),spot=Math.max(1,this.cryptoValue(o));
   let best=-1,bestScore=-Infinity;
   for(let i=0;i<pools.length;i++){
    const p=pools[i],r=refs[i];if(!r)continue;
    const ret7=p.price/r.ref7-1,ret30=p.price/r.ref30-1;
    const stretch=.65*Math.log2(p.price/Math.max(1e-12,r.anchor))+.35*Math.log2(p.price/p.openingPrice);
    const share=o.cryptoHoldings[i]*p.price/spot;
    const preference=(((Number(o.id.split('_').pop())||0)*31+i*17)%23)/23*.09;
    const score=.46+.06*clamp(Math.log2(p.reserveBD/Math.max(1,p.seedBD)),-2,1)+profile.trend*.16*clamp(ret7,-1,.30)+.10*clamp(ret30,-1,.30)-.30*Math.max(0,stretch)+.12*clamp(-stretch,0,1)-.30*share-.25*Math.max(0,-ret7-.12)-.18*Math.max(0,-ret30-.25)+.025*Math.log2(1+p.seedBD/50000)+preference;
    if(score>bestScore){best=i;bestScore=score;}
   }
   if(best<0)continue;
   const pool=pools[best],risk=bestScore>=.20?1:.20;
   const amount=Math.floor(Math.min(budget*risk,pool.reserveBD*(CFG.cryptoNpcMaxPoolBuyRatio??.02))*100+1e-8)/100;
   if(amount<min)continue;
   const trade=this.cryptoBuy(o,best,amount);if(!trade.ok)continue;
   this.crypto.trades[0].reason='Tích lũy theo Phase · mục tiêu 15% vốn thanh khoản';
   this.cryptoPhaseBuyCount++;this.cryptoPhaseBuyBD=round(this.cryptoPhaseBuyBD+amount);
   o.cryptoDecision={day:this.day,phase:this.phase,action:'Mua',reason:'Tích lũy theo Phase; giữ vốn kinh doanh',style:profile.style,ticker:pool.ticker,bd:amount};
   if(d?.day===this.day){d.coinBD=round(d.coinBD+amount);d.coinPending=false;d.cashAfter=o.cash;}
  }
 }
 cryptoAudit(){
  const pools=this.crypto.pools.map((p,i)=>{
   const held=this.owners.reduce((s,o)=>s+o.cryptoHoldings[i],0);
   return {...p,held,coinDelta:p.supply-p.lockedCoin-p.reserveCoin-held,bdDelta:round(p.seedBD+p.buysBD-p.sellsBD-p.reserveBD)};
  });
  return {pools,active:pools.filter(p=>p.launchDay!==null).length,seedBD:this.government.cryptoFundingBD,reserveBD:round(pools.reduce((s,p)=>s+p.reserveBD,0)),buysBD:this.crypto.totalBuysBD,sellsBD:this.crypto.totalSellsBD,bdDelta:round(this.government.cryptoFundingBD+this.crypto.totalBuysBD-this.crypto.totalSellsBD-pools.reduce((s,p)=>s+p.reserveBD,0)),maxCoinDelta:Math.max(0,...pools.map(p=>Math.abs(p.coinDelta)))};
 }
  // V60: fixed construction tariff, independent of sale price, scarcity or frontage.
  landUpgradeFixedPrice(index,targetLevel){
   const type=this.landGrid.idAt(index),cost=CFG.landUpgradeFixedBDByType?.[type]?.[targetLevel-2];
   if(!Number.isFinite(cost)||cost<=0)throw Error('Bảng phí nâng đất cố định không hợp lệ.');
   return round(cost);
  }
  landWaveLimit(){const i=this.publicLevelCounts.findIndex(n=>n>0);return i<0?5:Math.min(5,i+2);}
  privateTileUpgradeQuote(owner,index){
   const level=this.landGrid.level(index),targetLevel=level+1;
   if(!owner||owner.bankrupt||owner.bankForeclosure)return {ok:false,reason:'Chủ thể đang bị hạn chế giao dịch.'};
   if(level>=5)return {ok:false,reason:'Đã đạt Lv5.',currentLevel:level};
   if(targetLevel>this.landWaveLimit())return {ok:false,reason:`Phải chờ toàn bản đồ hoàn thành Lv${level}.`,currentLevel:level,targetLevel};
   const cost=this.landUpgradeFixedPrice(index,targetLevel),reserve=owner.isUser?0:this.npcOperatingReserve(owner);
   if(!this.projectFundingPlan(owner,cost,reserve).ok)return {ok:false,reason:`Thiếu vốn nâng cấp ${cost} BD.`,currentLevel:level,targetLevel,cost};
   return {ok:true,currentLevel:level,targetLevel,cost,total:cost};
  }
  landUpgradeQuote(ownerOrId,propertyId){
   const owner=typeof ownerOrId==='string'?this.getOwner(ownerOrId):ownerOrId;
   const p=this.properties.find(x=>x.id===Number(propertyId));
   if(p?.statePlant)return {ok:false,reason:'Nhà máy thuộc Nhà nước.'};
  if(!owner||!p||p.sold||p.ownerId!==owner.id||this.landGrid.occupied.get(p.tileIndex)!==p.id||owner.bankrupt||owner.bankForeclosure)
    return {ok:false,reason:'Chỉ được tự nâng đất dân sự đang sở hữu.'};
   if(this.landGrid.idAt(p.tileIndex)!=='civil')return {ok:false,reason:'Chỉ đất dân sự được tự nâng; đất nông nghiệp chờ Nhà nước.'};
   return this.privateTileUpgradeQuote(owner,p.tileIndex);
  }
  roadUpgradeQuote(ownerOrId,index){
   const owner=typeof ownerOrId==='string'?this.getOwner(ownerOrId):ownerOrId;index=Number(index);
   if(!owner||!Number.isInteger(index)||index<0||index>=this.landGrid.size()||this.landGrid.idAt(index)!=='road')return {ok:false,reason:'Ô đường không hợp lệ.'};
   const adjacent=this.landGrid.directNeighbors(index).some(i=>this.landGrid.idAt(i)==='civil'&&owner.lots.some(idx=>{const p=this.properties[idx];return p&&!p.sold&&p.ownerId===owner.id&&p.tileIndex===i;}));
   if(!adjacent)return {ok:false,reason:'Chỉ tài trợ đường tiếp giáp đất dân sự mình sở hữu.'};
   return this.privateTileUpgradeQuote(owner,index);
  }
  applyPrivateTileUpgrade(owner,index,quote){
   const reserve=owner.isUser?0:this.npcOperatingReserve(owner),kind=this.landGrid.idAt(index);
   if(!this.npcFundBusiness(owner,quote.cost+reserve,kind==='road'?'Tài trợ nâng đường':'Tự nâng đất dân sự',quote.cost))return {ok:false,reason:'Không đủ vốn thực thu.'};
   const before=this.landGrid.level(index);
   if(!this.landGrid.upgradeTile(index))return {ok:false,reason:'Không thể nâng ô này.'};
   owner.cash=round(owner.cash-quote.cost);
   this.publicLevelCounts[before-1]--;this.publicLevelCounts[before]++;
   const g=this.government;g.privateUpgrades++;if(kind==='road')g.privateRoadUpgrades++;
   g.privateUpgradeSpentBD=round(g.privateUpgradeSpentBD+quote.cost);
   prependHistory(g.privateUpgradeHistory,{day:this.day,phase:this.phase,ownerId:owner.id,index,kind,from:before,to:before+1,cost:quote.cost});
   this.groupsDirty=true;
   this.log(`${owner.name} tự trả ${quote.cost} BD nâng ${kind==='road'?'đường':'đất dân sự'} ô #${index} lên Lv${before+1}.`,owner.isUser?'user':'ai');
   return {...quote,index};
  }
  upgradeLand(ownerOrId,propertyId){
   const q=this.landUpgradeQuote(ownerOrId,propertyId);if(!q.ok)return q;
   const owner=typeof ownerOrId==='string'?this.getOwner(ownerOrId):ownerOrId,p=this.properties.find(x=>x.id===Number(propertyId));
   return {...this.applyPrivateTileUpgrade(owner,p.tileIndex,q),property:p};
  }
  upgradeRoad(ownerOrId,index){const q=this.roadUpgradeQuote(ownerOrId,index);if(!q.ok)return q;return this.applyPrivateTileUpgrade(typeof ownerOrId==='string'?this.getOwner(ownerOrId):ownerOrId,Number(index),q);}
  // Synchronized public-land waves: finish ALL public Lv1->2, then Lv2->3, etc.
  // Each funding cycle advances at most one wave; unused funds stay in the treasury.
  governmentUpgradeCycle(){
   const g=this.government,cap=round(g.capitalReserve*(CFG.governmentSpendFromEarmarkRatio??.60));
   let remaining=cap,spent=0,upgraded=0,byType={road:0,river:0,free:0,admin:0,civil:0,agriculture:0};
   const waveIndex=this.publicLevelCounts.findIndex(count=>count>0);
   const waveFromLevel=waveIndex<0?5:waveIndex+1,waveToLevel=Math.min(5,waveFromLevel+1);
   const startRemaining=waveIndex<0||waveIndex===4?0:this.publicLevelCounts[waveIndex];
   // The target Level is LOCKED for this cycle. Never upgrade a tile from Lv2 to Lv3
   // while another public tile is still Lv1, regardless of available money or scan order.
   const maxChecks=this.publicUpgradeOrder.length,maximumTiles=this.governmentUpgradeTileCap();
   if(waveIndex>=0&&waveIndex<4&&maxChecks>0){
    for(let checks=0;checks<maxChecks&&remaining>.005&&upgraded<maximumTiles;checks++){
     const index=this.publicUpgradeOrder[this.publicUpgradeCursor];
     this.publicUpgradeCursor=(this.publicUpgradeCursor+1)%maxChecks;
     if(this.landGrid.level(index)!==waveFromLevel)continue;
     const kind=this.landGrid.idAt(index),price=this.landUpgradeFixedPrice(index,waveToLevel);
     if(price>remaining+.00001)continue;
     if(!this.landGrid.upgradeTile(index))continue;
     this.publicLevelCounts[waveIndex]--;this.publicLevelCounts[waveIndex+1]++;
     remaining=round(remaining-price);spent=round(spent+price);upgraded++;byType[kind]++;
    }
   }
   g.capitalReserve=round(g.capitalReserve-spent);g.cash=round(g.cash-spent);
   g.totalSpent=round(g.totalSpent+spent);g.upgradesTotal+=upgraded;
   const waveRemaining=waveIndex<0||waveIndex===4?0:this.publicLevelCounts[waveIndex];
   const cycle={day:this.day,maximumBudget:cap,maximumTiles,spent,upgraded,byType,
    waveFromLevel,waveToLevel,waveStartRemaining:startRemaining,waveRemaining,
    waveCompleted:waveRemaining===0,remainingReserve:g.capitalReserve,cash:g.cash};
   g.lastCycle=cycle;prependHistory(g.history,cycle);
   this.groupsDirty=true;
   const stage=waveIndex<0||waveFromLevel>=5?'đã đạt Lv5 toàn bộ':`đợt Lv${waveFromLevel}→Lv${waveToLevel}, còn ${waveRemaining} ô chưa nâng`;
   this.log(`Nhà nước ngày ${this.day}: ${stage}; vừa nâng ${upgraded} ô Nhà nước quản lý nâng cấp (đường ${byType.road}, sông ${byType.river}, tự do ${byType.free}, hành chính ${byType.admin}, dân sự ${byType.civil}, nông nghiệp ${byType.agriculture}), chi ${spent.toLocaleString('vi-VN')} / ${cap.toLocaleString('vi-VN')} BD.`, 'event');
   return cycle;
  }
  getSector(id){return id==='land_holding'?{id,name:'Đất trống đầu tư',kind:'land',licenseCostBD:0,buildCostBD:0,products:[]}:SC[SE[id]];}
 // A single random startup industry, selected by GROUP first. This fixes the old
 // 2-agriculture-versus-14-factory catalog imbalance without guaranteeing any NPC a profit.
 pickStartupSector(){
  const w=CFG.npcStartupGroupWeights||{};const kinds=[...new Set(SC.map(s=>s.kind))];
  const total=kinds.reduce((a,k)=>a+Math.max(0,Number(w[k])||0),0);
  if(total<=0)return this.rng.choose(SC);
  let spin=this.rng.next()*total,chosen=kinds[kinds.length-1];
  for(const k of kinds){spin-=Math.max(0,Number(w[k])||0);if(spin<0){chosen=k;break;}}
  return this.rng.choose(SC.filter(s=>s.kind===chosen));
 }
 getSectorActivity(){
  const windowDays=this.recentSectorDays;
  return SC.map((sector,i)=>{
   const owned=[...this.properties,...this.microStalls].filter(p=>!p.sold&&p.sectorId===sector.id);
   const active=owned.filter(p=>p.status==='active');
   const producing=sector.kind==='industry'?active.filter(p=>p.contracts?.length||p.lastProductionDay===this.day):
      sector.kind==='agriculture'?active.filter(p=>p.qty>0||p.lastHarvestDay===this.day):active;
   const sum=(key)=>windowDays.reduce((acc,day)=>acc+(day[i]?.[key]||0),0);
   return {sectorId:sector.id,kind:sector.kind,owned:owned.length,active:active.length,microStalls:active.filter(p=>p.microStall).length,
     listed:owned.filter(p=>p.status==='for_sale').length,producing:producing.length,
     units7Days:sum('orders'),revenue7Days:round(sum('salesBD')),
     userUnits7Days:sum('userOrders'),
     npcOwners:new Set(active.filter(p=>!this.getOwner(p.ownerId).isUser).map(p=>p.ownerId)).size};
  });
 }
  // Retail, food and service prices grow with the actual land value and building Level.
  // Inventory unit COST stays identical across all businesses in the same sector.
  // The bounded premium avoids reintroducing unlimited price inflation.
  retailSaleMultiplier(p){
   const baseOnePlot=CFG.landBaseVNDPerM2ByLevel[0]/CFG.fxVNDPerBD*CFG.landTileAreaM2;
   if(p.microStall)return 1; // Tiểu thương bán theo giá catalog; chưa sở hữu BĐS để nâng phụ phí.
   const land=this.landValue(p);
   const landRatio=Math.max(1,land/Math.max(1,baseOnePlot));
   const propertyPremium=Math.log2(landRatio)*(CFG.retailPropertyPremiumPerLog2??0.045);
   const housePremium=(Math.max(1,p.level)-1)*(CFG.retailBuildingLevelPremium??0.025);
   return 1+Math.min(CFG.retailPropertyPremiumCap??0.28,Math.max(0,propertyPremium+housePremium));
  }
  retailSalePrice(p,item){return round(item.priceBD*this.retailSaleMultiplier(p));}

 density(){return this.population/this.landGrid.size();}
 densityLandMultiplier(){return this.landGrid.scarcityCurve(this.landGrid.globalScarcity('civil'),CFG);}
 landSupply(){const g=this.landGrid,available=g.available('civil')+g.available('agriculture'),total=g.capacity('civil')+g.capacity('agriculture');return {total,available,owned:total-available,rate:total?(total-available)/total:0,civilOccupancy:g.globalScarcity('civil'),farmOccupancy:g.globalScarcity('agriculture')};}
 densityWageMultiplier(){
  // Population pressure is gradual and bounded at +25%; density cannot multiply wages 1000x.
  const low=CFG.salaryPopulationBase??10000,high=CFG.salaryPopulationAtMax??1000000;
  const progress=clamp((this.population-low)/Math.max(1,high-low),0,1);
  return 1+progress*(CFG.salaryMaxPopulationPremiumRatio??.25);
 }
 tilePrice(index){return this.landGrid.valuation(index,this.day,CFG);}
 landValue(p){return this.tilePrice(p.tileIndex)?.price||0;}
 localLevel(p){return this.landGrid.level(p.tileIndex);}
 propertyValue(p){
  if(p.statePlant)return 0;
  if(p.kind==='agriculture')return this.landValue(p);
  if(p.kind==='realestate'&&p.sectorId==='apartment_property'){
   // Units already sold are not counted again as still-owned developer assets.
   return this.landValue(p)+p.buildCost*CFG.buildingResidualValueFactor*(p.unitsRemaining/20);
  }
  return this.landValue(p)+p.buildCost*CFG.buildingResidualValueFactor;
 }
 inventoryValue(p){if(p.kind==='agriculture')return p.harvestDay>=0?p.cropInput:0;
  if(['land','service','industry','realestate'].includes(p.kind))return 0;
  const products=this.getSector(p.sectorId).products;
  let sum=0;for(let i=0;i<products.length;i++)sum+=p.stock[i]*products[i].costBD;return sum;
 }
 // NPC cash protection for upgrading EXISTING productive premises. This is
 // distinct from speculative land-buying reserves; property can appreciate but
 // cannot pay wages or interest. No fake funding is ever created.
 npcOperatingReserve(owner){
  let wagesAndOverheadFor3Days=0;
  for(const idx of owner.lots){
   const p=this.properties[idx];if(!p||p.sold||p.status!=='active'||['land','agriculture','realestate'].includes(p.kind))continue;
   const sector=this.getSector(p.sectorId);if(!sector)continue;
   if(p.statePlant)wagesAndOverheadFor3Days+=3*p.rent+Math.min(this.processingReserve,Math.max(...sector.products.map(x=>x.costBD))*2);
   const rLevel=Math.max(1,Math.min(5,Math.round(this.landGrid.roadStats(p.tileIndex,this.day,CFG).averageLevel)));
   const staffCost=CFG.startingSalariesByLevelBDPerStaffPerShift[rLevel-1]*sector.wageMultiplier*p.staff*this.densityWageMultiplier();
   const shiftCount=p.shifts.filter(Boolean).length;
   wagesAndOverheadFor3Days+=3*shiftCount*(staffCost+0.65*(1+0.2*(this.localLevel(p)-1)));
  }
  const interestNextMonth=Math.max(0,owner.bankInterestDue+this.bankExpectedMonthlyInterest(owner));
  return round(Math.max(500,wagesAndOverheadFor3Days+interestNextMonth));
 }
 // V49: productive land and buildings are mandatory development projects.
 // Listed assets are being disposed of, paused assets must resume before building.
 npcDevelopmentBacklog(owner){
  const result=[];
  for(const idx of owner.lots){
   const p=this.properties[idx];
   if(!p||p.statePlant||p.sold||p.ownerId!==owner.id||!['active','paused'].includes(p.status))continue;
   const land=this.landGrid.level(p.tileIndex);
   const building=!['land','agriculture','realestate'].includes(p.kind);
   if(p.kind==='land'||(building&&p.level<land)||(p.landType==='civil'&&land<this.landWaveLimit()))result.push({p,land,building});
  }
  return result;
 }
 npcHasDevelopmentBacklog(owner){return !owner.isUser&&this.npcDevelopmentBacklog(owner).length>0;}
 npcImprovePortfolio(owner,{maxSteps=CFG.botBuildingUpgradeMaxPerReview??8}={}){
  if(owner.bankrupt||owner.bankForeclosure)return 0;
  const prospects=[];
  for(const {p,land,building} of this.npcDevelopmentBacklog(owner)){
   if(p.status!=='active')continue;
   const step=building&&p.level<land?'building':p.landType==='civil'&&land<this.landWaveLimit()?'land':null;
   if(!step)continue;
   const q=step==='land'?this.landUpgradeQuote(owner,p.id):this.buildingUpgradeQuote(owner,p.id);
   if(!q.ok)continue;
   prospects.push({p,step,cost:q.total??q.cost});
  }
  // Complete already-unlocked buildings first, then affordable land improvements.
  prospects.sort((a,b)=>(a.step==='building'?0:1)-(b.step==='building'?0:1)||a.cost-b.cost||a.p.id-b.p.id);
  const max=Math.max(1,Math.floor(maxSteps));
  let done=0;
  for(const {p,step} of prospects){
   if(done>=max)break;
   const r=step==='land'?this.upgradeLand(owner,p.id):this.upgradeBuilding(owner,p.id);
   if(r.ok)done++;
  }
  if(!done&&this._dailyEnvelope?.owner===owner&&this._dailyEnvelope.limit>0){
   const candidates=new Set();
   for(const ix of owner.lots){const p=this.properties[ix];if(p&&!p.sold&&p.ownerId===owner.id&&p.status==='active'&&p.landType==='civil'&&p.kind!=='land')for(const i of this.landGrid.directNeighbors(p.tileIndex))if(this.landGrid.idAt(i)==='road')candidates.add(i);}
   for(const i of candidates){const q=this.roadUpgradeQuote(owner,i);if(q.ok&&q.cost<=this.npcEnvelopeRemaining(owner)&&this.upgradeRoad(owner,i).ok){done++;break;}}
  }
  return done;
 }
 // Building Lv1..5 is independent of land level: local land level only gates upgrades.
 // Values are prototype balance config, not approved construction prices.
 buildingUpgradeQuote(ownerOrId,propertyId){
  const owner=typeof ownerOrId==='string'?this.getOwner(ownerOrId):ownerOrId;
  const p=this.properties.find(p=>p.id===Number(propertyId));
  if(p?.statePlant)return {ok:false,reason:'Nhà máy thuộc Nhà nước.'};
  if(!owner||!p||p.ownerId!==owner.id||p.sold||p.status!=='active')return {ok:false,reason:'Không sở hữu công trình đang hoạt động.'};
  if(p.kind==='agriculture'||p.kind==='land')return {ok:false,reason:'Chỉ nâng cấp nhà đã xây, đất trống phải xây trước.'};
  if(p.kind==='realestate')return {ok:false,reason:'Dự án BĐS bán nhà/căn hộ dùng cơ chế dự án riêng.'};
  const landLevel=Math.floor(this.landGrid.level(p.tileIndex,this.day,CFG));
  const targetLevel=p.level+1;
  if(p.level>=5)return {ok:false,reason:'Nhà đã đạt Lv5.',landLevel,currentLevel:p.level};
  if(targetLevel>landLevel)return {ok:false,reason:`Ô đất mới Lv${landLevel}, chưa thể nâng nhà từ Lv${p.level} lên Lv${targetLevel}.`,landLevel,currentLevel:p.level,targetLevel};
  const sec=this.getSector(p.sectorId),multipliers=CFG.buildingUpgradeCostMultiplierByTargetLevel;
  const mul=multipliers[targetLevel];
  if(!Number.isFinite(mul)||mul<=0)return {ok:false,reason:'Config chi phí nâng cấp không hợp lệ.'};
  const cost=round(sec.buildCostBD*mul*(1+0.08*(landLevel-1)));
  // The old hard reserve of 20% of INITIAL capital could immobilize large
  // fortunes forever, even when a profitable shop was allowed to upgrade.
  // Protect near-term operating expenses + upcoming loan interest instead.
  const reserve=owner.isUser?0:this.npcOperatingReserve(owner);
  const available=Math.max(0,round(this.npcSpendableCash(owner)-reserve));
  if(!this.projectFundingPlan(owner,this.invoice(cost).total,reserve).ok)return {ok:false,reason:`Thiếu vốn nâng cấp. Cần ${cost.toLocaleString('vi-VN')} BD, sẵn dùng ${available.toLocaleString('vi-VN')} BD.`,landLevel,currentLevel:p.level,targetLevel,cost,available};
  return {ok:true,cost,total:this.invoice(cost).total,currentLevel:p.level,targetLevel,landLevel,available,
   maxEmployees:targetLevel*(p.kind==='industry'?10:2)};
 }
 upgradeBuilding(ownerOrId,propertyId){
  const quote=this.buildingUpgradeQuote(ownerOrId,propertyId);if(!quote.ok)return quote;
  const owner=typeof ownerOrId==='string'?this.getOwner(ownerOrId):ownerOrId;
  const p=this.properties.find(p=>p.id===Number(propertyId));
  // Atomic state transition in the local simulator; server implementation should use DB transaction.
  const bill=this.invoice(quote.cost);
  if(!this.npcFundBusiness(owner,bill.total+(owner.isUser?0:this.npcOperatingReserve(owner)),'Nâng cấp công trình',bill.total))return {ok:false,reason:'Không đủ tiền sau khi cộng thuế giao dịch 10%.'};
  owner.cash=round(owner.cash-bill.total);this.collectTax(bill.tax);
  p.buildCost=round(p.buildCost+quote.cost); // cumulative building investment is counted once in valuation
  p.upgradeCostTotal=round((p.upgradeCostTotal||0)+quote.cost);
  p.level=quote.targetLevel;
  this.groupsDirty=true;
  this.log(`${owner.name} nâng ${this.getSector(p.sectorId).name} #${p.id} lên Lv${p.level}, chi ${quote.cost.toLocaleString('vi-VN')} BD.` ,owner.isUser?'user':'ai');
  return {ok:true,property:p,cost:bill.total,baseCost:quote.cost,tax:bill.tax,targetLevel:p.level};
 }
 getOwner(id){return this.ownerById.get(id);}
 user(){return this.owners[0];}
 // Voluntary simulator-only top-up. No payment integration, taxes or debt.
 // Credited cash is already counted by grossAssets/netWorth/leaderboard.
 topUpUser(packageUSD){
  const packages={5:50000,10:120000,15:180000,50:1000000};
  const usd=Number(packageUSD),amount=packages[usd];
  if(!amount)return {ok:false,reason:'Gói nạp mô phỏng không tồn tại.'};
  const owner=this.user();
  if(owner.bankrupt)return {ok:false,reason:'Nhân vật đã phá sản. Hãy Reset thế giới để bắt đầu lại.'};
  owner.cash=round(owner.cash+amount);
  this.userTopupTotalBD=round(this.userTopupTotalBD+amount);
  this.userTopupCount++;
  appendHistory(this.userTopups,{day:this.day,phase:this.phase,usd,amount});
  this.log(`USER nạp mô phỏng gói $${usd}: +${amount.toLocaleString('vi-VN')} BD vào tiền mặt. Không phải doanh thu kinh doanh và không phát sinh giao dịch USD thật.`,'user');
  return {ok:true,usd,amount,cash:owner.cash,total:this.userTopupTotalBD};
 }
 grossAssets(owner){let v=owner.cash+this.microInventoryValue(owner.microStall);
  for(const idx of owner.lots){const p=this.properties[idx];if(p&&!p.sold)v+=this.propertyValue(p)+this.inventoryValue(p);}
  return round(v+this.cryptoValue(owner));
 }
 netWorth(owner){let v=owner.cash-owner.liabilities-owner.bankDebt-owner.bankInterestDue+this.microInventoryValue(owner.microStall);
  for(let i=0;i<owner.lots.length;i++){
   const p=this.properties[owner.lots[i]];if(p&&!p.sold)v+=this.propertyValue(p)+this.inventoryValue(p);
  }
  return round(v+this.cryptoValue(owner));
 }
 outstandingLots(){return this.properties.filter(p=>!p.sold).length;}
 buy(owner,sectorId,tileIndex=null,{phase0=false,forceShifts=null,forceStaff=null,maxCost=Infinity}={}){
  if(owner.bankrupt||owner.bankForeclosure)return {ok:false,reason:'Nhân vật đang phá sản hoặc bị ngân hàng xử lý tài sản.'};
  const sec=this.getSector(sectorId);if(!sec)return {ok:false,reason:'Ngành kinh doanh không tồn tại'};
  if(sec.kind==='industry')return this.rentPlant(owner,this.plants.find(p=>p.sectorId===sec.id&&p.sold));
  const agricultural=sec.kind==='agriculture';
  if(!owner.isUser&&!this.canStartProject(sec))return {ok:false,reason:'Nguồn cung hiện có đã đủ cho sức mua dự kiến.'};
  // Factories also use civilian land: the map has exactly SIX tile types.
  const landType=agricultural?'agriculture':'civil';
  if(this.landGrid.available(landType)===0)return {ok:false,reason:`Đã hết ${LAND.NAMES[landType]} trên bản đồ ${this.landGrid.width}×${this.landGrid.height}`};
  const chosen=tileIndex===null||tileIndex===undefined?this.landGrid.peek(landType,this.rng):Number(tileIndex);
  const tile=this.landGrid.tile(chosen);
  if(!tile||tile.id!==landType||tile.ownerPropertyId!==null)return {ok:false,reason:`Ô đã chọn không phải ${LAND.NAMES[landType]} còn trống`};
  const info=this.tilePrice(chosen);
  if(!info)return {ok:false,reason:'Không có giá đất hợp lệ'};
  const licensed=owner.licenses.includes(sec.id),licenseCost=licensed?0:sec.licenseCostBD;
  const landPrice=info.price;
  const buildingCost=agricultural?0:round(sec.buildCostBD*(1+0.08*(info.referenceLevel-1)));
  const staff=agricultural?0:forceStaff??this.rng.int(1,sec.kind==='industry'?10:2);
  let shifts=agricultural?[]:sec.kind==='industry'?[true,false,false,false,false]:sec.kind==='realestate'?[false,false,false,false,false]:forceShifts??CFG.shiftLabels.map(()=>this.rng.chance(.56));
  if(!agricultural&&!['industry','realestate'].includes(sec.kind)&&!shifts.some(Boolean))shifts[this.rng.int(0,4)]=true;
  let stock=new Array(15).fill(0),targets=new Array(15).fill(0),itemIdx=-1,qty=0,harvestDay=-1,cropInput=0;
  let inventoryCost=0;
  if(agricultural){
   itemIdx=this.firstFarmIndex(owner,sec);const item=sec.products[itemIdx];
   qty=this.rng.int(Math.max(1,Math.floor(item.maxPerPlot*.35)),Math.max(1,Math.floor(item.maxPerPlot*.78)));
   cropInput=round(qty*item.inputBD);inventoryCost=cropInput;
   harvestDay=this.day+item.days;
  }else if(sec.kind==='retail'||sec.kind==='food'){
   for(let i=0;i<15;i++){
    const item=sec.products[i],base=this.rng.int(1,4);
    const q=item.priceBD>180?1:item.priceBD>40?Math.min(base,2):base+this.rng.int(0,3);
    targets[i]=q;stock[i]=q;inventoryCost+=q*item.costBD;
   }
   inventoryCost=round(inventoryCost);
  }
  const assetBill=this.invoice(landPrice+buildingCost+inventoryCost);
  const cost=round(licenseCost+assetBill.total);
  if(cost>maxCost+1e-8)return {ok:false,reason:'Chi phí thực tế vượt ngân sách đầu tư hôm nay.'};
  const reserve=phase0?owner.startingFundsBD*CFG.initialCapitalReserveRatio:owner.isUser?0:this.npcOperatingReserve(owner);
  if(!this.npcFundBusiness(owner,cost+reserve,'Mua đất và mở cơ sở kinh doanh',cost,{allowCredit:!phase0}))return {ok:false,reason:'Không đủ vốn thực thu để mở cơ sở.'};
  const propertyId=this.serial;
  const claim=this.landGrid.claim(landType,propertyId,chosen);
  if(!claim)return {ok:false,reason:'Ô đất không còn trống'};
  owner.cash=round(owner.cash-cost);this.collectTax(assetBill.tax);this.governmentReceive('land',landPrice);
  if(!licensed)owner.licenses.push(sec.id);
  const p={id:this.serial++,idx:this.properties.length,ownerId:owner.id,sectorId:sec.id,kind:sec.kind,landType,tileIndex:claim.index,x:claim.x,y:claim.y,landPaid:landPrice,buildCost:buildingCost,upgradeCostTotal:0,spotQuality:info.attractiveness,staff,shifts,level:1,status:'active',listedDay:-1,askingPrice:0,lossStreakDays:0,dayGross:0,dayExpenses:0,taxTotal:0,
   stock,targets,cropIndex:itemIdx,qty,harvestDay,cropInput,
   unitsRemaining:sec.kind==='realestate'?(sec.id==='apartment_property'?20:1):0,
   projectProductIndex:sec.kind==='realestate'?this.rng.int(0,14):-1,
   contractProductIndex:sec.kind==='industry'?this.rng.int(0,14):-1,
   contractRemaining:0,contractAcceptedDay:-1,contracts:[],tendersWon:0,tendersWonToday:0,tendersLostToday:0,lastProductionDay:-1,producedUnitsTotal:0,harvestCycles:0,lastHarvestDay:-1,
   cycle:this.blankCycle(),lastCycleProfit:0,lossCycles:0,sold:false,
   revenueTotal:0,profitTotal:0,revenueDay:0,profitDay:0,marketUnitsDay:0};
  this.properties.push(p);owner.lots.push(p.idx);this.slotUsed[landType]++;
  this.groupsDirty=true;
  return {ok:true,property:p,cost};
 }
 emptyPlot(id,ownerId,landType,claim,landPaid){
  return {id,idx:this.properties.length,ownerId,sectorId:'land_holding',kind:'land',landType,tileIndex:claim.index,x:claim.x,y:claim.y,landPaid,buildCost:0,upgradeCostTotal:0,spotQuality:this.tilePrice(claim.index).attractiveness,staff:0,shifts:[],level:0,
    status:'active',listedDay:-1,askingPrice:0,lossStreakDays:0,dayGross:0,dayExpenses:0,taxTotal:0,stock:[],targets:[],cropIndex:-1,qty:0,harvestDay:-1,cropInput:0,unitsRemaining:0,projectProductIndex:-1,contractProductIndex:-1,contractRemaining:0,contractAcceptedDay:-1,contracts:[],tendersWon:0,tendersWonToday:0,tendersLostToday:0,lastProductionDay:-1,producedUnitsTotal:0,harvestCycles:0,lastHarvestDay:-1,cycle:this.blankCycle(),lastCycleProfit:0,lossCycles:0,sold:false,revenueTotal:0,profitTotal:0,revenueDay:0,profitDay:0,marketUnitsDay:0,purchasedDay:this.day};
 }
 blankCycle(){return {revenue:0,cogs:0,wages:0,overhead:0,waste:0,tax:0,units:0,skuSales:new Array(20).fill(0),shiftSales:new Array(5).fill(0),shiftRevenue:new Array(5).fill(0),shiftWages:new Array(5).fill(0)};}

 // V21: Ownership of a vacant plot is separate from opening a business.
 // A plot is a real, finite map tile; no restaurant, SKU, or fictitious revenue is created.
 buyVacantLand(ownerOrId,landType='civil',tileIndex=null,{phase0=false,ignoreReserve=false}={}){
  const owner=typeof ownerOrId==='string'?this.getOwner(ownerOrId):ownerOrId;
  if(!owner||owner.bankrupt||owner.bankForeclosure)return {ok:false,reason:'Chủ sở hữu đang bị hạn chế giao dịch.'};
  if(!['civil','agriculture'].includes(landType))return {ok:false,reason:'Chỉ mua đất dân sự hoặc nông nghiệp.'};
  if(!this.landGrid.available(landType))return {ok:false,reason:'Không còn đất trống.'};
  // Unspecified tile is drawn from the already shuffled finite pool, without O(n) scanning.
  const chosen=tileIndex===null||tileIndex===undefined?this.landGrid.peek(landType):Number(tileIndex);
  const info=this.tilePrice(chosen),tile=this.landGrid.tile(chosen);
  if(!info||tile?.id!==landType||tile.ownerPropertyId!==null)return {ok:false,reason:'Ô đất không còn hợp lệ.'};
  const bill=this.invoice(info.price);
  const reserve=ignoreReserve||owner.isUser?0:phase0?owner.startingFundsBD*CFG.initialCapitalReserveRatio:this.npcOperatingReserve(owner);
  if(!this.npcFundBusiness(owner,bill.total+reserve,'Mua đất phục vụ kinh doanh',bill.total,{allowCredit:!phase0}))return {ok:false,reason:'Không đủ tiền mua đất và giữ quỹ dự phòng.'};
  const propertyId=this.serial;
  const claim=this.landGrid.claim(landType,propertyId, chosen===this.landGrid.peek(landType)?null:chosen);
  if(!claim)return {ok:false,reason:'Không thể chiếm ô đất đã chọn.'};
  owner.cash=round(owner.cash-bill.total);this.collectTax(bill.tax);this.governmentReceive('land',info.price);
  const p=this.emptyPlot(this.serial++,owner.id,landType,claim,info.price);
  this.properties.push(p);owner.lots.push(p.idx);this.slotUsed[landType]++;
  this.groupsDirty=true;
  return {ok:true,property:p,cost:bill.total,tax:bill.tax};
 }
 // Construct after buying the plot. Land ownership stays the same; only construction,
 // inventory and new industry registration are paid now, with one 10% invoice.
 buildOnVacantLand(ownerOrId,propertyId,sectorId){
  const owner=typeof ownerOrId==='string'?this.getOwner(ownerOrId):ownerOrId,p=this.properties.find(x=>x.id===Number(propertyId)),s=this.getSector(sectorId);
  if(!owner||!p||p.ownerId!==owner.id||p.kind!=='land'||p.status!=='active'||p.sold)return {ok:false,reason:'Chỉ được xây trên ô đất trống mình sở hữu.'};
  if(!s||s.kind==='land')return {ok:false,reason:'Chọn ngành sản xuất/kinh doanh hợp lệ.'};
  if(s.kind==='industry')return {ok:false,reason:'Nhà máy có sẵn trong mục Chuỗi nông sản.'};
  if((s.kind==='agriculture'?'agriculture':'civil')!==p.landType)return {ok:false,reason:'Loại hình không phù hợp loại đất.'};
  if(!owner.isUser&&!this.canStartProject(s))return {ok:false,reason:'Đã đủ nguồn cung cho sức mua dự kiến.'};
  const licensed=owner.licenses.includes(s.id),licenseFee=licensed?0:s.licenseCostBD;
  const level=this.localLevel(p),construction=s.kind==='agriculture'?0:round(s.buildCostBD*(1+.08*(level-1)));
  let inventoryCost=0,stock=new Array(15).fill(0),targets=new Array(15).fill(0),cropIndex=-1,qty=0,harvestDay=-1,cropInput=0;
  if(s.kind==='agriculture'){
   cropIndex=this.firstFarmIndex(owner,s);const item=s.products[cropIndex];
   qty=this.rng.int(Math.max(1,Math.floor(item.maxPerPlot*.35)),Math.max(1,Math.floor(item.maxPerPlot*.78)));
   cropInput=round(qty*item.inputBD);inventoryCost=cropInput;harvestDay=this.day+item.days;
  }else if(s.kind==='retail'||s.kind==='food'){
   for(let i=0;i<15;i++){
    const item=s.products[i],base=this.rng.int(1,4);
    const q=item.priceBD>180?1:item.priceBD>40?Math.min(base,2):base+this.rng.int(0,3);
    stock[i]=targets[i]=q;inventoryCost+=q*item.costBD;
   }
   inventoryCost=round(inventoryCost);
  }
  const bill=this.invoice(construction+inventoryCost),total=round(bill.total+licenseFee);
  const reserve=owner.isUser?0:Math.max(CFG.botDevelopmentReserveFloorBD??1500,this.npcOperatingReserve(owner));
  if(!this.npcFundBusiness(owner,total+reserve,'Xây cơ sở và nhập hàng trên đất đã có',total))return {ok:false,reason:'Không đủ vốn xây dựng, nhập hàng và dự phòng vận hành.'};
  owner.cash=round(owner.cash-total);this.collectTax(bill.tax);
  if(!licensed)owner.licenses.push(s.id);
  const staff=s.kind==='agriculture'?0:this.rng.int(1,s.kind==='industry'?10:2);
  let shifts=s.kind==='agriculture'?[]:s.kind==='industry'?[true,false,false,false,false]:s.kind==='realestate'?[false,false,false,false,false]:CFG.shiftLabels.map(()=>this.rng.chance(.56));
  if(!['agriculture','industry','realestate'].includes(s.kind)&&!shifts.some(Boolean))shifts[this.rng.int(0,4)]=true;
  Object.assign(p,{sectorId:s.id,kind:s.kind,level:1,buildCost:construction,staff,shifts,stock,targets,cropIndex,qty,harvestDay,cropInput,
    unitsRemaining:s.kind==='realestate'?(s.id==='apartment_property'?20:1):0,
    projectProductIndex:s.kind==='realestate'?this.rng.int(0,14):-1,
    contractProductIndex:s.kind==='industry'?this.rng.int(0,14):-1,cycle:this.blankCycle(),lastCycleProfit:0});
  this.groupsDirty=true;
  this.log(`${owner.name} xây ${s.name} trên lô đất đã mua #${p.id}, chi ${total.toLocaleString('vi-VN')} BD (không mua lại đất).`,'ai');
  return {ok:true,property:p,cost:total};
 }
 // Pre-invest and cash-first startup BOTH buy land first. In cash-first mode this
 // method runs only on first Play/Step, so Day 0 remains pure cash + startup credit.
 npcInitialLandRush(o){
  if(o.isUser||o.bankrupt||o.bankForeclosure)return 0;
  const reserve=o.startingFundsBD*CFG.initialCapitalReserveRatio;
  const spending=Math.max(0,o.cash-reserve);
  const budget=spending*(CFG.botInitialLandBudgetRatio??.48);
  let used=0,count=0;
  for(let i=0;i<(CFG.botInitialLandMaxPlots??12);i++){
   const preferCivil=this.rng.chance(CFG.botLandBuyCivilChance??.78);
   let typ=preferCivil?'civil':'agriculture';if(!this.landGrid.available(typ))typ=typ==='civil'?'agriculture':'civil';
   const index=this.landGrid.peek(typ);if(index===null)break;
   const bill=this.invoice(this.tilePrice(index).price);
   if(used+bill.total>budget)break;
   const r=this.buyVacantLand(o,typ);
   if(!r.ok)break;
   used+=r.cost;count++;
  }
  return count;
 }
 // V29: A character first puts already-owned land to work. Vacant civil plots can
 // host any of the FIVE business groups (including factories and real estate), while
 // agricultural plots host crops/livestock only. Level progression remains separate.
 npcPortfolioLandStatus(o){
  let vacant=0,developed=0,listed=0;
  for(const idx of o.lots){
   const p=this.properties[idx];if(!p||p.sold||p.ownerId!==o.id)continue;
   if(p.status==='for_sale'||p.status==='bank_sale'){listed++;continue;}
   if(p.kind==='land')vacant++;else developed++;
  }
  const total=vacant+developed;
  return {vacant,developed,listed,total,ratio:total?vacant/total:0};
 }
 // Count installed factories, even if paused/listed; no unlimited replacement building.
 npcFactoryCapacity(){
  const installed=this.plants.filter(p=>!p.sold).length,max=this.plants.length;
  return {installed,developed:installed,max,target:max,room:max-installed,shortage:max-installed};
 }
 npcSectorBalanceFactor(kind,kindCounts=this.activeSectorKindCounts({npcOnly:true})){
  // Compare civil businesses separately from agriculture, which has its own fixed land quota.
  if(kind==='agriculture')return 1;
  const targets=CFG.botKindTargetShares||{};
  const total=Math.max(1,Object.entries(kindCounts).filter(([k])=>k!=='agriculture').reduce((a,[k,v])=>a+v,0));
  const targetTotal=Object.entries(targets).filter(([k])=>k!=='agriculture').reduce((a,[k,v])=>a+v,0)||1;
  const target=(targets[kind]||0)/targetTotal;if(!target)return 1;
  const ratio=(kindCounts[kind]||0)/total;
  return ratio>target?Math.max(.12,1/(1+(ratio-target)/target*(CFG.botKindSharePenaltyScale??4))):1+Math.min(CFG.botKindShareBoostCap??.45,(target-ratio)/target*.35);
 }
 npcDevelopmentSectorOptions(o,plot,counts){
  const reserve=Math.max(CFG.botDevelopmentReserveFloorBD??1500,this.npcOperatingReserve(o));
  const available=Math.max(0,this.npcSpendableCash(o)-reserve)+(this.bankQuote(o,{allowTopUp:true}).ok?this.bankQuote(o,{allowTopUp:true}).max:0);
  if(available<=0)return [];
  const lev=this.localLevel(plot),choices=[],kindCounts=this.activeSectorKindCounts({npcOnly:true}),factory=this.npcFactoryCapacity();
  for(const sec of SC){
   if((sec.kind==='agriculture'?'agriculture':'civil')!==plot.landType)continue;
   if(sec.kind==='industry')continue;
   const license=o.licenses.includes(sec.id)?0:sec.licenseCostBD;
   const build=sec.kind==='agriculture'?0:round(sec.buildCostBD*(1+.08*(lev-1)));
   let materials=0;
   if(['retail','food'].includes(sec.kind))materials=sec.products.reduce((sum,item)=>sum+Math.max(1,item.costBD)*3,0);
   else if(sec.kind==='agriculture')materials=Math.min(...sec.products.map(item=>item.inputBD*Math.max(1,Math.floor(item.maxPerPlot*.55))));
   const estimated=round(this.invoice(build+materials).total+license);
   if(!this.projectFundingPlan(o,estimated,reserve).ok)continue;
   const competitors=counts.get(sec.id)||0;
   let demand=1;
   if(['retail','food','service'].includes(sec.kind)){
    const potential=Math.max(0,this.population*(sec.dailyOrdersPerResident||0));
    demand=Math.max(.25,Math.min(3,Math.log1p(potential/(1+competitors))/4));
   } else if(sec.kind==='industry'){
    const queue=this.factoryOpenOrders.filter(order=>order.sectorId===sec.id).length;
    demand=queue?(1.0+Math.min(0.7,queue*.12)):0.75;
   } else if(sec.kind==='realestate'){
    demand=this.realEstateOpportunity(sec.id,competitors)*1.08;
   } else if(sec.kind==='agriculture')demand=1.1;
   const knownProfit=o.lots.reduce((sum,id)=>{const asset=this.properties[id];return asset&&!asset.sold&&asset.sectorId===sec.id?sum+(asset.lastCycleProfit||0):sum;},0);
   const benefit=knownProfit>0?1.25:knownProfit<0?.6:1;
   const group=CFG.botDevelopmentGroupWeights?.[sec.kind]??1;
   const shareFactor=this.npcSectorBalanceFactor(sec.kind,kindCounts);
   const ownedLicense=o.licenses.includes(sec.id)?1.13:1;
   const affordability=1/Math.pow(1+estimated/Math.max(1000,available),.4);
   const score=Math.max(.0001,group*demand*benefit*shareFactor*ownedLicense*affordability*(.65+this.rng.next()*.7));
   choices.push({sector:sec,score,estimated,priority:sec.kind==='industry'&&factory.shortage>0?1:0});
  }
  return choices.sort((a,b)=>b.priority-a.priority||b.score-a.score);
 }
 npcDevelopHeldLand(o,{maxBuilds=null,ignoreChance=false}={}){
  if(o.bankrupt||o.bankForeclosure)return 0;
  const plots=o.lots.map(i=>this.properties[i]).filter(p=>p&&!p.sold&&p.ownerId===o.id&&p.kind==='land'&&p.status==='active');
  if(!plots.length)return 0;
  const s=this.npcPortfolioLandStatus(o);
  const urgent=s.ratio>=(CFG.botVacantShareBuildPriority??.30);
  if(!ignoreChance&&!urgent&&!this.rng.chance(CFG.botLandHoldBuildChancePerReview??.42))return 0;
  const cap=Math.max(0,Math.min(12,Math.floor(maxBuilds??(urgent?CFG.botDevelopmentMaxBuildsPerReview??4:2))));
  if(!cap)return 0;
  // Selecting a good candidate is intentional, but only on a finite owned plot.
  plots.sort((a,b)=>b.spotQuality-a.spotQuality);
  const counts=new Map();
  for(const p of this.properties)if(!p.sold&&p.kind!=='land'&&p.status==='active')counts.set(p.sectorId,(counts.get(p.sectorId)||0)+1);
  let built=0;
  const scan=Math.min(plots.length,Math.max(12,cap*7));
  for(let index=0;index<scan&&built<cap;index++){
   const plot=plots[index];
   const opts=this.npcDevelopmentSectorOptions(o,plot,counts);
   // Attempt several affordable industries if the first one has variable setup stock.
   for(const choice of opts.slice(0,12)){
    const result=this.buildOnVacantLand(o,plot.id,choice.sector.id);
    if(result.ok){
     built++;counts.set(choice.sector.id,(counts.get(choice.sector.id)||0)+1);
     break;
    }
   }
  }
  if(built)this.log(`${o.name} ưu tiên khai thác ${built} lô đất đã mua thay vì gom thêm đất; có thể dùng ngành mới thuộc 50 ngành và nông nghiệp.`,'ai');
  return built;
 }
 // NPC can finance only an actual planned land acquisition and only with
 // collateral-backed credit (apart from configured Day-0 loans).
 npcFinanceVacantLand(o,landType){
  const idx=this.landGrid.peek(landType);if(idx===null)return false;
  return this.projectFundingPlan(o,this.invoice(this.tilePrice(idx).price).total,this.npcOperatingReserve(o)).ok;
 }
 npcConsiderVacantLand(o){
  if(o.bankrupt||o.bankForeclosure||this.npcHasDevelopmentBacklog(o))return 0;
  const stats=this.npcPortfolioLandStatus(o);
  const soft=CFG.botVacantShareBuildPriority??.30,hard=CFG.botVacantShareStopBuying??.50;
  if(stats.total>0&&(stats.ratio>=hard||stats.vacant>=Math.max(1,Math.ceil((CFG.botVacantShareStopBuying??.16)*stats.total))))return 0;
  if(stats.developed<3)return 0; // Đầu tiên phải kinh doanh, sau mới xét mua một ít đất dự phòng.
  const factor=stats.ratio<=soft?1:Math.max(0,(hard-stats.ratio)/Math.max(.01,hard-soft));
  if(!this.rng.chance((CFG.botLandInvestmentChancePerReview??1)*factor))return 0;
  const holdings=o.lots.map(i=>this.properties[i]).filter(p=>p&&!p.sold&&p.kind==='land');
  const limit=Math.max(0,(CFG.botLandPortfolioMaxLots??4000)-holdings.length);
  if(limit===0)return 0;
  const reserve=Math.max(CFG.botExpansionMinCashReserveBD??1000,o.startingFundsBD*CFG.initialCapitalReserveRatio);
  const available=Math.max(0,this.npcSpendableCash(o)-reserve);
  const budget=available*(CFG.botLandBudgetFractionPerReview??.58);
  const max=Math.min(CFG.botLandMaxPlotsPerReview??16,limit);
  let count=0,used=0;
  for(let i=0;i<max;i++){
   // Deliberately test BOTH kinds so one costly civil tile doesn't prevent
   // buying an affordable agricultural tile in the SAME review.
   const chosen=this.rng.chance(CFG.botLandBuyCivilChance??.78)?'civil':'agriculture';
   const alternative=chosen==='civil'?'agriculture':'civil';
   let type=null;
   for(const candidate of [chosen,alternative]){
    const tile=this.landGrid.peek(candidate);if(tile===null)continue;
    const price=this.invoice(this.tilePrice(tile).price).total;
    if(used+price<=budget&&price<=this.npcSpendableCash(o)-reserve+1e-8){type=candidate;break;}
   }
   if(!type){
    // Only collateral-backed NEW borrowing while playing. Existing startup
    // loan already counts against the credit limit; no free subsidy.
    if(i===0&&this.npcFinanceVacantLand(o,chosen)){
      const tile=this.landGrid.peek(chosen);
      if(tile!==null)type=chosen;
    }
    if(!type)break;
   }
   const result=this.buyVacantLand(o,type);
   if(!result.ok)break;
   count++;used+=result.cost;
  }
  return count;
 }
 npcConsiderRealEstateLicense(o){
  if(o.isUser||o.bankrupt||o.bankForeclosure||o.licenses.includes('house_property')||!(CFG.botPropertyTradingLicenseChancePerReview>0))return false;
  const held=o.lots.filter(i=>{const p=this.properties[i];return p&&!p.sold&&p.kind==='land';}).length;
  if(held<3||!this.rng.chance(CFG.botPropertyTradingLicenseChancePerReview??.16))return false;
  const fee=this.getSector('house_property').licenseCostBD;
  const reserve=o.startingFundsBD*CFG.initialCapitalReserveRatio;
  if(o.cash-fee<reserve)return false;
  o.cash=round(o.cash-fee);o.licenses.push('house_property');
  this.log(`${o.name} đăng ký ngành kinh doanh nhà đất để mua bán lô đất trống; phí ${fee.toLocaleString('vi-VN')} BD.`,'ai');
  return true;
 }
 // Only a character with a real-estate license actively flips land for profit.
 // Distressed/foreclosure sales remain possible for all characters.
 npcListInvestmentLand(o){
  if(!(CFG.botLandResaleChancePerReview>0)||!o.licenses.some(x=>['house_property','apartment_property'].includes(x)))return 0;
  const lots=o.lots.map(i=>this.properties[i]).filter(p=>p&&!p.sold&&p.kind==='land'&&p.status==='active'&&this.day-p.purchasedDay>=3);
  const active=o.lots.map(i=>this.properties[i]).filter(p=>p&&!p.sold&&p.kind==='land'&&p.status==='for_sale').length;
  if(!lots.length||active>=(CFG.botLandResaleMaxActiveListings??4)||!this.rng.chance(CFG.botLandResaleChancePerReview??.31))return 0;
  const p=this.rng.choose(lots);
  const a=CFG.botLandResaleAskMinFactor??.96,b=CFG.botLandResaleAskMaxFactor??1.12;
  const factor=a+this.rng.next()*(b-a);
  this.listProperty(p,'kinh doanh BĐS: rao bán đất chưa xây');
  p.askingPrice=round(this.landValue(p)*factor);
  return 1;
 }

 // A genuinely new economic competitor enters the same finite market every 200 game days.
  // New investors arrive every fixed interval. Each starts with exactly the
  // same configured base capital, regardless of arrival day. No startup loan,
  // free land or revenue is granted. Their assets grow only through gameplay.
 phase0(){
  const player=this.user(),starter=this.buy(player,'grocery',null,{phase0:true,forceShifts:[true,true,true,false,false],forceStaff:2});
  if(starter.ok)this.log(`Bạn bắt đầu với một cửa hàng tạp hóa Lv1 ở ô (${starter.property.x}, ${starter.property.y}).`,'user');
  for(let oi=1;oi<this.owners.length;oi++){
   const o=this.owners[oi];if(o.ownerType==='small_business')continue;
   const s=this.pickStartupSector();const lands=this.npcInitialLandRush(o);let attempts=0,bought=this.npcDevelopHeldLand(o,{maxBuilds:3,ignoreChance:true});
   while(attempts++<850){
    const landType=s.kind==='agriculture'?'agriculture':'civil';
    if(!this.landGrid.available(landType)||o.cash<=o.startingFundsBD*.2+1000)break;
    const result=this.buy(o,s.id,null,{phase0:true});
    if(result.ok)bought++;
    if(attempts>180&&bought===0)break;
    // When too little money is left for a valid purchase, avoid infinite retries.
    if(attempts>70&&!result.ok&&o.cash<o.startingFundsBD*.2+Math.max(8500,s.buildCostBD))break;
   }
   if(!bought){
    const backups=['grocery','vegetables','fruits','drinks','foods','crops','livestock'];
    for(const id of backups){
     const candidate=this.buy(o,id,null,{phase0:true});
     if(candidate.ok){bought++;break;}
    }
   }
   if(!bought)this.log(`${o.name} chưa đủ vốn để mở cơ sở trong Phase 0.`,'warning');
  }
  this.groupsDirty=true;
  this.log(`Hoàn tất Phase 0: ${this.npcCount} NPC, ${this.outstandingLots()} cơ sở/lô đất trên lưới hữu hạn ${this.landGrid.width}×${this.landGrid.height}.`,'info');
 }
 // Cash-first mode: no investment is executed during world creation.
 // Once the clock actually advances, each AI character considers ONE starting business.
 // Later expansion stays with the existing 3-game-day review (15% land chance).
 startCashModeOnFirstPhase(){
  if(!this.cashStartPending)return;
  this.cashStartPending=false;
  let success=0;
  const fallbacks=['grocery','vegetables','fruits','drinks','foods','crops','livestock'];
  for(const o of this.owners){
   // A manually controlled User stays at 100% cash until they explicitly buy.
   if(o.isUser&&!o.auto)continue;
   const initialLots=!o.isUser?this.npcInitialLandRush(o):0;
   const onExisting=!o.isUser?this.npcDevelopHeldLand(o,{maxBuilds:1,ignoreChance:true}):0;
   if(onExisting){success++;continue;}
   const randomSector=this.pickStartupSector();
   let result=this.buy(o,randomSector.id);
   if(!result.ok){
    const options=fallbacks.filter(x=>x!==randomSector.id);
    for(let i=options.length-1;i>0;i--){const j=this.rng.int(0,i);[options[i],options[j]]=[options[j],options[i]];}
    for(const sectorId of options){result=this.buy(o,sectorId);if(result.ok)break;}
   }
   if(result.ok){success++;this.log(o.name+' bắt đầu kinh doanh '+this.getSector(result.property.sectorId).name+' tại ('+result.property.x+', '+result.property.y+'), tiền mặt giảm theo hóa đơn.','ai');}
   else this.log(o.name+' chưa mở được cơ sở vì thiếu vốn hoặc không còn đất hợp lệ.','warning');
  }
  this.groupsDirty=true;
  this.log('Khởi nghiệp sau khi bấm Chạy: '+success+' nhân vật mở cơ sở đầu tiên. Không kích hoạt giai đoạn đầu tư sẵn 80%.','event');
 }
 rebuildGroups(){
  this.groups=new Array(SC.length*5).fill(null).map(()=>({stores:[],sumWeight:0}));
  for(const p of [...this.properties,...this.microStalls]){if(p.sold||p.status!=='active'||['land','agriculture','industry','realestate'].includes(p.kind))continue;
   const base=SE[p.sectorId]*5;
   const weight=p.microStall?Math.max(.1,p.spotQuality):Math.max(.1,p.spotQuality*(1+(this.localLevel(p)-1)*.08)*(1+(p.level-1)*.1));
   for(let sh=0;sh<5;sh++)if(p.shifts[sh]){let g=this.groups[base+sh];g.stores.push({p,weight});g.sumWeight+=weight;}
  }
  this.groupsDirty=false;
 }
 // Reserve finite sites before initial private land purchases.
 createStateFactories(){
  this.plants=[];this.housingReserve=round(this.population*50);this.housingAllocation=0;this.processingReserve=0;this.processingAllocation=0;this.processingSpent=0;this.processingPaid=0;this.agriTradeBD=0;
  const sectors=SC.filter(s=>s.kind==='industry');
  const civil=this.landGrid.available('civil');
  const count=Math.min(Math.ceil(this.npcCount/8)*2,Math.floor(civil*.10),16);
  for(let i=0;i<count;i++){
   const id=this.serial++,claim=this.landGrid.claim('civil',id),s=sectors[i%sectors.length];
   const p=this.emptyPlot(id,'state','civil',claim,0);
   Object.assign(p,{statePlant:true,sold:true,status:'available',rent:3,sectorId:s.id,kind:'industry',level:1});
   this.properties.push(p);this.plants.push(p);this.slotUsed.civil++;
  }
 }
 rentPlant(o,p){
  if(!o||!p?.statePlant||!p.sold||o.bankrupt||o.bankForeclosure||o.cash<p.rent||this.plants.some(x=>!x.sold&&x.ownerId===o.id))
   return {ok:false,reason:'Xưởng đã kín, thiếu tiền thuê hoặc đã quản lý một xưởng.'};
  const id=p.id,sectorId=p.sectorId,rent=p.rent,idx=p.idx;
  const fresh=this.emptyPlot(id,o.id,'civil',{...p,index:p.tileIndex},0);
  Object.assign(p,fresh,{idx,statePlant:true,sectorId,rent,level:1,kind:'industry',staff:1,shifts:[true,false,false,false,false],lastRentDay:this.day,paidShiftDay:-1,usedCapacity:0});
  o.cash=round(o.cash-rent);this.governmentReceive('rent',rent);p.dayExpenses=rent;p.cycle.overhead=rent;
  o.lots.push(idx);this.groupsDirty=true;
  return {ok:true,property:p,cost:rent};
 }
 returnPlant(p){
  if(!p.statePlant||p.sold)return false;
  const o=this.getOwner(p.ownerId);o.lots=o.lots.filter(i=>i!==p.idx);
  Object.assign(p,{sold:true,ownerId:'state',status:'available',contracts:[],contractRemaining:0});
  this.groupsDirty=true;return true;
 }
 chargePlantRent(p){
  if(p.lastRentDay===this.day)return true;
  const owner=this.getOwner(p.ownerId);
  if(owner.cash<p.rent||owner.bankrupt||owner.bankForeclosure){this.returnPlant(p);return false;}
  owner.cash=round(owner.cash-p.rent);p.lastRentDay=this.day;p.dayExpenses+=p.rent;p.cycle.overhead+=p.rent;
  this.governmentReceive('rent',p.rent);return true;
 }
 farmSuppliers(sec,index,ready=true){
  return this.properties.filter(p=>!p.sold&&p.status==='active'&&p.sectorId===sec&&p.qty>0&&p.cropIndex===index&&(!ready||p.harvestDay<=this.day));
 }
 issueFactoryTenders(){
  this.factoryLastDailyOffers=[];this.factoryLastDailyWinners=[];this.factoryTendersAwardedToday=0;
  const farms=this.properties.filter(p=>p.kind==='agriculture'&&!p.sold&&p.status==='active'&&p.qty>0);
  const sectors=SC.filter(s=>s.kind==='industry');
  for(const p of this.plants){
   if(!p.sold&&(p.status!=='active'||this.getOwner(p.ownerId).bankForeclosure||this.getOwner(p.ownerId).bankrupt))this.returnPlant(p);
   if(p.contracts.length&&this.day>p.contracts[0].deadline){p.contracts=[];p.contractRemaining=0;p.contractProductIndex=-1;this.factoryOrdersExpiredTotal++;}
   if(!p.sold)continue;
   const raw=this.getSector(p.sectorId).products[0].rawSector;
   if(this.plants.some(x=>x!==p&&!x.sold&&x.sectorId===p.sectorId)&&this.processingReserve<500)continue;
   if(!farms.some(f=>f.sectorId===raw&&f.harvestDay<=this.day+1))continue;
   const eligible=this.owners.filter(o=>!o.isUser&&!o.bankrupt&&!o.bankForeclosure&&o.cash>80&&!this.plants.some(x=>!x.sold&&x.ownerId===o.id));
   if(eligible.length)this.rentPlant(this.rng.choose(eligible),p);
  }
  const count=Math.min(CFG.dailyFactoryTenderCount,Math.max(2,this.plants.length*2));
  for(let i=0;i<count;i++){
   const sec=sectors[i%sectors.length],raw=sec.products[0].rawSector,local=farms.filter(f=>f.sectorId===raw);
   const f=local.length&&this.rng.chance(.8)?this.rng.choose(local):null;
   const productIndex=f?f.cropIndex:this.rng.int(0,sec.products.length-1),product=sec.products[productIndex],quantity=this.rng.int(8,32);
   const order={orderId:'FO-'+this.day+'-'+i,createdDay:this.day,sectorId:sec.id,productIndex,product:product.name,quantity,status:'open',deadline:this.day+7};
   this.factoryOpenOrders.push(order);this.factoryLastDailyOffers.push(order);
  }
  const pending=this.factoryOpenOrders.length;
  this.factoryOpenOrders=this.factoryOpenOrders.filter(x=>x.deadline>=this.day).slice(-CFG.maxPendingFactoryOrders);
  this.factoryOrdersExpiredTotal+=pending-this.factoryOpenOrders.length;
  this.factoryTendersToday=count;this.factoryTendersOfferedTotal+=count;
  for(const p of this.plants){
   p.tendersWonToday=0;
   if(p.sold||p.contracts.length||(p.ownerId==='user'&&!this.user().auto))continue;
   const raw=this.getSector(p.sectorId).products[0].rawSector;
   const order=this.factoryOpenOrders.find(x=>x.sectorId===p.sectorId&&this.farmSuppliers(raw,x.productIndex).length);
   if(order)this.acceptProcessing(p,order);
  }
  const active=this.plants.filter(p=>!p.sold),busy=active.filter(p=>p.contracts.length).length;
  this.factoryTenderDiagnostics={active:active.length,busy,eligible:active.length-busy,offered:count,bids:this.factoryTendersAwardedToday,reason:'Đơn cần đúng nguyên liệu và có hạn giao.'};
 }
 acceptProcessing(p,order){
  if(!p?.statePlant||p.sold||p.status!=='active'||p.contracts.length||!this.factoryOpenOrders.includes(order)||order.sectorId!==p.sectorId||order.deadline<this.day)return {ok:false,reason:'Đơn không còn phù hợp.'};
  this.factoryOpenOrders.splice(this.factoryOpenOrders.indexOf(order),1);
  Object.assign(order,{status:'awarded',ownerId:p.ownerId,propertyId:p.id,awardedDay:this.day});
  p.contracts=[{...order,id:order.orderId,remaining:order.quantity}];p.contractAcceptedDay=this.day;p.contractProductIndex=order.productIndex;p.contractRemaining=order.quantity;
  p.tendersWon++;p.tendersWonToday++;this.factoryTendersAwardedToday++;this.factoryTendersAwardedTotal++;appendHistory(this.factoryLastDailyWinners,order);
  return {ok:true};
 }
 recordSupplySale(p,quantity,subtotal,cost,index){
  const owner=this.getOwner(p.ownerId),m=this.marketBySector[SE[p.sectorId]];
  owner.totalRevenue+=subtotal;p.revenueTotal+=subtotal;p.revenueDay+=subtotal;p.marketUnitsDay+=quantity;
  p.dayGross+=subtotal-cost;p.cycle.revenue+=subtotal;p.cycle.cogs+=cost;p.cycle.units+=quantity;p.cycle.skuSales[index]+=quantity;
  this.totalRevenue+=subtotal;m.orders+=quantity;m.salesBD+=subtotal;if(owner.isUser)m.userOrders+=quantity;
 }
 processIndustry(p,chosen=null){
  const c=p.contracts[0];
  if(!c||p.sold||p.status!=='active'||c.deadline<this.day||(!chosen&&p.ownerId==='user'&&!this.user().auto))return 0;
  const product=this.getSector(p.sectorId).products[c.productIndex],buyer=this.getOwner(p.ownerId);
  if(p.paidShiftDay!==this.day)return 0;
  let done=0;
  const farms=this.farmSuppliers(product.rawSector,product.rawIndex);
  for(const farm of chosen?(farms.includes(chosen)?[chosen]:[]):farms){
   const budget=this.processingReserve;
   const capacity=p.paidStaff*product.unitsPerWorkerPerDay-p.usedCapacity;
   const n=Math.min(c.remaining,capacity,farm.qty,Math.floor(budget/this.invoice(product.priceBD).total),Math.floor(buyer.cash/this.invoice(product.costBD).total));
   if(n<=0)continue;
   const purchase=this.invoice(n*product.costBD),delivery=this.invoice(n*product.priceBD);
   if(purchase.total>buyer.cash||delivery.total>budget)continue;
   const seller=this.getOwner(farm.ownerId),cost=round(n*this.getSector(farm.sectorId).products[farm.cropIndex].inputBD);
   buyer.cash=round(buyer.cash-purchase.total);seller.cash=round(seller.cash+purchase.base);
   this.collectTax(purchase.tax);farm.qty-=n;farm.cropInput=round(farm.cropInput-cost);
   if(!farm.qty){farm.harvestCycles++;farm.harvestDay=-1;farm.lastHarvestDay=this.day;}
   farm.soldUnits=(farm.soldUnits||0)+n;
   this.recordSupplySale(farm,n,purchase.base,cost,farm.cropIndex);
   buyer.cash=round(buyer.cash+delivery.base);this.collectTax(delivery.tax);
   this.agriTradeBD=round(this.agriTradeBD+purchase.base);this.processingSpent=round(this.processingSpent+delivery.total);this.processingPaid=round(this.processingPaid+delivery.base);
   this.processingReserve=round(this.processingReserve-delivery.total);this.consumerSpentTotalBD=round(this.consumerSpentTotalBD+delivery.total);
   this.externalPayoutTotalBD=round(this.externalPayoutTotalBD+delivery.base);
   this.recordSupplySale(p,n,delivery.base,purchase.total,c.productIndex);
   c.remaining-=n;p.contractRemaining=c.remaining;p.producedUnitsTotal+=n;p.lastProductionDay=this.day;p.usedCapacity+=n;done+=n;
   if(!c.remaining){p.contracts=[];p.contractProductIndex=-1;break;}
  }
  return done;
 }
 processRealEstatePhase(p){
  if(p.unitsRemaining<=0||p.sold||p.status!=='active')return;
  const sector=this.getSector(p.sectorId);
  const item=sector.products[p.projectProductIndex];
  const isApartment=p.sectorId==='apartment_property';
  // Sale price and construction cost are in-game balance placeholders, not VND property appraisals.
  const sale=round(item.priceBD*(.92+p.spotQuality*.08));
  const owner=this.getOwner(p.ownerId);
  const bill=this.invoice(sale);
  if(this.housingReserve<bill.total)return;
  this.housingReserve=round(this.housingReserve-bill.total);this.consumerSpentTotalBD=round(this.consumerSpentTotalBD+bill.total);
  owner.cash=round(owner.cash+bill.base);this.externalPayoutTotalBD+=bill.base;
  this.collectTax(bill.tax); // buyer from external resident pool pays total
  owner.totalRevenue+=sale;
  p.revenueTotal+=sale;p.revenueDay+=sale;p.cycle.revenue+=sale;p.cycle.units++;
  p.dayGross+=sale-(isApartment?(p.buildCost/20):(p.landPaid+p.buildCost));
  p.cycle.skuSales[p.projectProductIndex]++;this.totalRevenue+=sale;
  if(isApartment)p.cycle.cogs+=round(p.buildCost/20);
  const m=this.marketBySector[SE[p.sectorId]];m.orders++;m.salesBD+=sale;if(owner.isUser)m.userOrders++;
  p.residentPaid=round((p.residentPaid||0)+sale);
  p.unitsRemaining--;
  if(!isApartment){
   // Sold to anonymous resident. Land stays occupied by RESIDENT, never goes back to the free pool.
   p.sold=true; p.soldToResident=true;
   // A one-off house project: do not continue valuing land/building in developer's portfolio.
   // Construction cost and land acquisition are taken into account in cycle profitability.
   p.cycle.cogs+=round(p.landPaid+p.buildCost);
  }else if(p.unitsRemaining===0){
   // Land and shared building remain developer-owned, but individual units are sold.
   p.projectCompleted=true;
  }
  this.groupsDirty=true;
 }
 // One aggregate real-estate purchasing pool for ALL projects.
 // Never run a separate population-wide demand process per property.
 realEstateOpportunity(sectorId,competitors){
  const stock=this.properties.reduce((n,p)=>n+(!p.sold&&p.status==='active'&&p.sectorId===sectorId?Math.max(0,p.unitsRemaining):0),0);
  const demand=this.population*CFG.realEstateDailyConfirmedBuysPerResident*.5;
  return clamp(.7+Math.log1p(demand*20/Math.max(1,stock+competitors)),.7,2.8);
 }
 processRealEstateMarketPhase(){
  const expected=this.population*CFG.realEstateDailyConfirmedBuysPerResident/CFG.phasesPerGameDay;
  let buyers=Math.floor(expected);if(this.rng.chance(expected-buyers))buyers++;
  if(buyers<=0)return;
  const available=this.properties.filter(p=>!p.sold&&p.status==='active'&&p.kind==='realestate'&&p.unitsRemaining>0);
  if(!available.length)return;
  for(let j=0;j<Math.min(100,buyers);j++){
   const project=this.rng.choose(available);
   if(project&&project.unitsRemaining>0)this.processRealEstatePhase(project);
  }
 }
 processStoreSales(store,orders,shift){
  const owner=this.getOwner(store.ownerId),sec=this.getSector(store.sectorId);
  // No Lv1..Lv5 per-phase CUSTOMER cap. Level still affects property quality,
  // sale price and staffing decisions. Inventory and buyer budget are real limits.
  let actual=Math.max(0,Math.floor(orders));
  if(CFG.storePerPhaseCustomerLimitEnabled){
   const max=Math.min(store.staff,store.level*2);
   actual=Math.min(actual,this.rng.int(1,Math.max(1,max)));
  }
  if(!actual)return;
  const items=sec.products;
  let n=0;
  // Distribute a large aggregated batch across 15 SKUs: O(15) regardless of
  // whether 100 or 100 million simulated residents want to shop.
  const multiplier=this.retailSaleMultiplier(store);
  const stocks=items.map((item,i)=>({i,quantity:sec.kind==='service'?Infinity:Math.max(0,store.stock[i]),unitPrice:round(item.priceBD*multiplier)}));
  const available=stocks.filter(x=>x.quantity>0);
  if(!available.length)return;
  // Random permutation gives every in-stock product a chance at receiving the
  // remainder, while the common base count avoids per-person loops.
  for(let j=available.length-1;j>0;j--){const k=this.rng.int(0,j);[available[j],available[k]]=[available[k],available[j]];}
  let requests=actual;
  // First distribute evenly. Spill unmet requests to stock that remains.
  for(let attempt=0;attempt<2&&requests>0;attempt++){
   const pending=available.filter(x=>x.quantity>0);
   if(!pending.length)break;
   const per=Math.floor(requests/pending.length);let extra=requests%pending.length;
   let soldAttempt=0;
   for(const x of pending){
    const want=per+(extra-->0?1:0);
    if(!want)continue;
    const item=items[x.i],bill=this.invoice(x.unitPrice);
    const budget=Math.max(0,round(this.consumerBudgetTodayBD-this.processingAllocation-this.housingAllocation-this.consumerSpentTodayBD));
    const canAfford=bill.total>0?Math.floor((budget+1e-6)/bill.total):0;
    const count=Math.max(0,Math.min(want,x.quantity,canAfford));
    if(!count)continue;
    const subtotal=this.invoice(count*x.unitPrice);
    if(subtotal.total>budget+.01)continue;
    const sale=subtotal.base, cost=item.costBD*count;
    this.consumerSpentTodayBD=round(this.consumerSpentTodayBD+subtotal.total);
    this.consumerSpentTotalBD=round(this.consumerSpentTotalBD+subtotal.total);
    this.collectTax(subtotal.tax);
    if(sec.kind!=='service'){store.stock[x.i]-=count;x.quantity-=count;}
    owner.cash=round(owner.cash+sale-(sec.kind==='service'?cost:0));
    owner.totalRevenue=round(owner.totalRevenue+sale);
    store.revenueDay=round(store.revenueDay+sale);store.revenueTotal=round(store.revenueTotal+sale);
    store.cycle.revenue=round(store.cycle.revenue+sale);
    store.cycle.cogs=round(store.cycle.cogs+cost);
    store.cycle.skuSales[x.i]+=count;store.dayGross=round(store.dayGross+sale-cost);
    store.cycle.shiftRevenue[shift]=round(store.cycle.shiftRevenue[shift]+sale);
    store.cycle.shiftSales[shift]+=count;
    store.cycle.units+=count;n+=count;soldAttempt+=count;
    this.totalRevenue=round(this.totalRevenue+sale);
    const market=this.marketBySector[SE[sec.id]];
    market.orders+=count;market.salesBD=round(market.salesBD+sale);
    if(owner.isUser)market.userOrders+=count;
   }
   requests-=soldAttempt;
   if(soldAttempt===0||pending.length===available.length&&per===0)break;
  }
  if(n){store.marketUnitsDay+=n;this.storeRetailSalesTotalUnits+=n;}
 }
 stepPhase(){
  if(!this.lottery.npcTicketsOffered){this.lottery.npcTicketsOffered=true;this.lotteryNpcPurchases();}
  this.startCashModeOnFirstPhase();
  this.processPhaseCryptoReviews();
  if(this.groupsDirty)this.rebuildGroups();
  const shift=Math.min(4,Math.floor(this.phase/(CFG.phasesPerGameDay/5)));
  const shiftDemand=CFG.shiftPopulationRatio[shift];
  for(let si=0;si<SC.length;si++){
   const sector=SC[si];if(['agriculture','industry','realestate'].includes(sector.kind))continue;
   const group=this.groups[si*5+shift];
   if(!group.stores.length||group.sumWeight<=0)continue;
   // Every rate is per FULL GAME DAY, not a separate % of population per 15s Phase.
   // Weighted daily average of shifts = 0.8; normalize to prevent losing 20% of the daily base.
   const weightedMean=CFG.shiftPopulationRatio.reduce((a,b)=>a+b,0)/CFG.shiftPopulationRatio.length;
   const demand=this.population*(sector.dailyOrdersPerResident/CFG.phasesPerGameDay)*(shiftDemand/weightedMean);
   const inverse=1/group.sumWeight;
   for(let j=0;j<group.stores.length;j++){
    const {p,weight}=group.stores[j],expected=demand*weight*inverse;
    let count=Math.floor(expected);if(this.rng.chance(expected-count))count++;
    if(count>0)this.processStoreSales(p,count,shift);
   }
  }
  // One global real-estate demand process; no per-property population explosion.
  this.processRealEstateMarketPhase();
  this.phase++;this.totalPhases++;
  if(this.phase>=CFG.phasesPerGameDay){this.phase=0;this.day++;this.cryptoRecordDay();this.onNewDay();}
 }
 advancePhases(n){n=clamp(Math.floor(n),0,5000000);for(let i=0;i<n;i++)this.stepPhase();}
 advanceDays(n){this.advancePhases(clamp(Math.floor(n),0,3000)*CFG.phasesPerGameDay);}
 // Negative growth is allowed: as P rises, the base rate drifts from +10% toward -5%
 // per REAL day; when P falls, it rises back. Small ±1 percentage POINT jitter.
 populationBaseGrowthRealPercent(){
  const lo=CFG.populationMinimum??10000,hi=CFG.populationComfortCap??1000000;
  const t=clamp((this.population-lo)/Math.max(1,hi-lo),0,1);
  return (CFG.populationGrowthHighRealDayPercent??10)*(1-t)+(CFG.populationGrowthLowRealDayPercent??-5)*t;
 }
 dayPopulationRate(){return (this.populationGrowthBaseRealPercent??this.populationBaseGrowthRealPercent())/100/(CFG.populationGrowthDivisor??6);}
 nextPopulationRate(){
  const minimum=CFG.populationMinimum??10000,maximum=CFG.populationComfortCap??1000000;
  // Inertia allows positive growth to carry a town toward the upper boundary.
  // At that boundary, a temporary negative-growth wave starts at -5%/real day.
  // When the town shrinks, the long-run target climbs back toward +10%.
  if(this.population>=maximum&&!this.populationCapReached){
   this.populationGrowthBaseRealPercent=CFG.populationGrowthLowRealDayPercent??-5;
   this.populationCapReached=true;
  }
  if(this.population<maximum*.90)this.populationCapReached=false;
  const target=this.populationBaseGrowthRealPercent();
  const inertia=(CFG.populationGrowthAdaptationPerGameDay??.008)*(CFG.gameHoursPerDay/4); // preserve adaptation speed PER REAL HOUR across timing presets
  this.populationGrowthBaseRealPercent+=clamp(inertia,0,1)*(target-this.populationGrowthBaseRealPercent);
  const noise=(this.rng.next()*2-1)*(CFG.populationGrowthRandomDeviationPercentPoints??1);
  return (this.populationGrowthBaseRealPercent+noise)/100/(CFG.populationGrowthDivisor??6);
 }
 realTimeHours(){return (this.day+this.phase/CFG.phasesPerGameDay)*CFG.gameHoursPerDay;}
 realTimeDays(){return this.realTimeHours()/24;}
 // Calculate payroll BEFORE the day is run; hiring/shift reductions are not imaginary debt.
 expectedDailyPayroll(p){
  if(['agriculture','realestate','land'].includes(p.kind))return 0;
  const sector=this.getSector(p.sectorId);
  const road=Math.round(this.landGrid.roadStats(p.tileIndex,this.day,CFG).averageLevel);
  const perShift=CFG.startingSalariesByLevelBDPerStaffPerShift[clamp(road,1,5)-1]*sector.wageMultiplier*this.densityWageMultiplier();
  const shifts=(p.shifts||[]).filter(Boolean).length;
  return round(perShift*Math.max(0,p.staff)*shifts+shifts*.65*(1+.20*(this.localLevel(p)-1)));
 }
 cheapestRestockBill(p){
  if(!['retail','food'].includes(p.kind))return 0;
  const products=this.getSector(p.sectorId).products;
  return Math.min(...products.filter(x=>x.costBD>0).map(x=>this.invoice(x.costBD).total));
 }
 pauseBusiness(p,reason){
  if(p.status!=='active')return false;
  p.status='paused';p.pausedDay=this.day;p.pauseReason=reason;
  p.staff=0;this.groupsDirty=true;
  this.log(`${this.getOwner(p.ownerId).name}: ${this.getSector(p.sectorId).name} #${p.id} TẠM NGƯNG (${reason}). Không phát sinh lương, không tự tạo nợ.`, 'warning');
  return false;
 }
 tryResumeBusiness(p){
  if(p.status!=='paused'||p.sold||p.kind==='land')return false;
  const owner=this.getOwner(p.ownerId);
  if(owner.bankrupt||owner.bankForeclosure)return false;
  p.staff=1;
  const payroll=this.expectedDailyPayroll(p);
  const needsGoods=['food','retail'].includes(p.kind)&&p.stock.every(n=>n<=0)?this.cheapestRestockBill(p):0;
  if(!owner.isUser&&owner.cash+1e-7<payroll+needsGoods)this.npcFundOperating(owner,payroll+needsGoods,'Mở lại cơ sở tạm ngưng');
  if(owner.cash+1e-7<payroll+needsGoods&&this.bankUnsecuredOpen()&&owner.isUser&&owner.auto){
   const gap=round(payroll+needsGoods-owner.cash),q=this.bankQuote(owner,{allowTopUp:!owner.isUser});
   if(q.ok&&gap<=q.max)this.bankBorrow(owner,Math.max(1,gap),{allowTopUp:!owner.isUser});
  }
  if(owner.cash+1e-7<payroll+needsGoods){p.staff=0;return false;}
  p.status='active';p.pauseReason='';this.groupsDirty=true;
  this.log(`${owner.name} mở lại ${this.getSector(p.sectorId).name} #${p.id} khi đủ ngân sách lương/hàng nhập.`, 'ai');
  return true;
 }
 prepareDailyOperation(p){
  const owner=this.getOwner(p.ownerId);
  if(!['retail','food','service','industry'].includes(p.kind))return true;
  // Food stock from yesterday is discarded before choosing the next-day budget.
  if(p.kind==='food')this.dailyFoodExpiry(p);
  let stockMinimum=['retail','food'].includes(p.kind)&&p.stock.every(n=>n<=0)?this.cheapestRestockBill(p):0;
  let due=()=>this.expectedDailyPayroll(p)+stockMinimum;
  if(owner.cash+1e-7<due()&&owner.bankrupt===false){
   if(!owner.isUser)this.npcFundOperating(owner,due(),'Trả lương và nhập hàng vận hành');
   // Collateral borrowing is allowed only if genuinely necessary and affordable.
   if(owner.cash+1e-7<due()&&owner.isUser&&owner.auto){
    const quote=this.bankQuote(owner,{allowTopUp:!owner.isUser});
    if(quote.ok&&(!this.bankUnsecuredOpen()||quote.max+owner.cash>=due())){
     const amount=round(Math.min(quote.max,Math.max(0,due()-owner.cash+Math.max(100,due()*.5))));
     if(amount>=1)this.bankBorrow(owner,amount,{allowTopUp:!owner.isUser});
    }
   }
  }
  // The NPC hires fewer people or closes shifts BEFORE creating payroll obligations.
  // A single surviving shift with one worker is the last possible configuration.
  while(owner.cash+1e-7<due()&&p.staff>1){p.staff--;this.groupsDirty=true;if(!owner.isUser)this.npcFundOperating(owner,due(),'Trả lương sau giảm nhân viên');}
  while(owner.cash+1e-7<due()&&(p.shifts||[]).filter(Boolean).length>1){
   const worst=p.shifts.map((on,i)=>on?i:-1).filter(i=>i>=0).at(-1);
   p.shifts[worst]=false;this.groupsDirty=true;if(!owner.isUser)this.npcFundOperating(owner,due(),'Trả lương sau giảm ca');
  }
  if(p.staff<1||owner.cash+1e-7<due())return this.pauseBusiness(p,stockMinimum?'không đủ lương và vốn nhập hàng':'không đủ lương');
  if(p.kind==='retail'||p.kind==='food'){
   this.dailyRestock(p,this.expectedDailyPayroll(p));
   if(p.stock.every(n=>n<=0))return this.pauseBusiness(p,'không đủ tiền nhập hàng');
  }
  return true;
 }
 dailyWages(p){
  const sector=this.getSector(p.sectorId);if(p.status!=='active'||p.kind==='agriculture'||p.kind==='realestate')return;
  const roadLevel=Math.round(this.landGrid.roadStats(p.tileIndex,this.day,CFG).averageLevel);
  const local=CFG.startingSalariesByLevelBDPerStaffPerShift[clamp(roadLevel,1,5)-1];
  const staffPay=local*sector.wageMultiplier*p.staff*this.densityWageMultiplier();
  let wage=0;
  for(let s=0;s<5;s++)if(p.shifts[s]){const cost=staffPay;wage+=cost;p.cycle.shiftWages[s]+=cost;}
  const overhead=p.shifts.filter(Boolean).length*.65*(1+.20*(this.localLevel(p)-1));
  const owner=this.getOwner(p.ownerId);
  // No free overdraft/phantom debt if another property consumed cash before this one.
  if(!owner.isUser&&owner.cash+1e-7<wage+overhead)this.npcFundOperating(owner,round(wage+overhead),'Trả lương và chi phí vận hành');
  if(owner.cash+1e-7<wage+overhead){this.pauseBusiness(p,'không thể thanh toán lương');return;}
  p.cycle.wages+=wage;p.cycle.overhead+=overhead;p.dayExpenses+=wage+overhead;
  owner.cash=round(owner.cash-wage-overhead);
 }
 dailyFoodExpiry(p){if(p.kind!=='food')return;
  const sec=this.getSector(p.sectorId);
  let waste=0;for(let i=0;i<15;i++){waste+=p.stock[i]*sec.products[i].costBD;p.stock[i]=0;}
  p.cycle.waste+=waste;p.dayExpenses+=waste;
 }
 dailyRestock(p,protectedPayroll=0){if(!['retail','food'].includes(p.kind))return;
  const sec=this.getSector(p.sectorId),owner=this.getOwner(p.ownerId);
  if(CFG.retailInventoryRespondsToPopulation){
   const competitors=this.properties.filter(x=>!x.sold&&x.status==='active'&&x.sectorId===p.sectorId).length;
   const expectedDaily=competitors>0?this.population*sec.dailyOrdersPerResident/competitors:0;
   const target=Math.min(CFG.retailStockTargetCapPerSku??5000,Math.max(1,Math.ceil(expectedDaily*(CFG.retailRestockDemandBuffer??1.30)/15)));
   for(let i=0;i<15;i++)p.targets[i]=Math.max(p.targets[i],target);
  }
  for(let i=0;i<15;i++){
   const want=Math.max(0,p.targets[i]-p.stock[i]),cost=sec.products[i].costBD;
   if(want<=0||cost<=0)continue;
   const unit=this.invoice(cost).total;
   let budget=Math.max(0,this.npcSpendableCash(owner)-protectedPayroll);
   if(!owner.isUser&&owner.cash-protectedPayroll<want*unit&&budget<want*unit){const q=this.bankQuote(owner,{allowTopUp:true});if(q.ok)budget=Math.max(0,round(this.npcSpendableCash(owner)+q.max-protectedPayroll));}
   const can=Math.min(want,Math.floor(budget/unit));
   if(can>0){const bill=this.invoice(can*cost);if(!this.npcFundBusiness(owner,bill.total+protectedPayroll,'Nhập hàng kinh doanh'))continue;owner.cash=round(owner.cash-bill.total);this.collectTax(bill.tax);p.cycle.overhead+=bill.tax;p.dayExpenses+=bill.tax;p.stock[i]+=can;}
  }
 }
 canStartProject(s){
  if(s.kind==='agriculture'){
   const sites=this.plants.filter(p=>p.sectorId==='processing_'+s.id).length;
   const farms=this.properties.filter(p=>!p.sold&&p.sectorId===s.id).length;
   return farms<sites*4&&this.farmHasDemand(s.id);
  }
  if(s.kind!=='realestate')return true;
  const unsold=this.properties.reduce((n,p)=>n+(!p.sold&&p.sectorId===s.id?p.unitsRemaining:0),0);
  const unitPrice=Math.min(...s.products.map(x=>x.priceBD));
  const salesWindow=Math.max(1,this.population*CFG.realEstateDailyConfirmedBuysPerResident*30);
  return this.housingReserve>=unitPrice&&unsold<Math.min(salesWindow,this.housingReserve/unitPrice);
 }
 farmHasDemand(sectorId){
  if(!this.plants.some(p=>p.sectorId==='processing_'+sectorId))return false;
  // Estimate the value of standing lots maturing over the next two weeks.
  const sector=this.getSector(sectorId);
  let supply=0;
  for(const p of this.properties){
   if(p.sold||p.status!=='active'||p.sectorId!==sectorId||!p.qty)continue;
   const item=sector.products[p.cropIndex];
   supply+=p.qty*item.inputBD*(1+item.profitRatio)*Math.min(1,14/Math.max(1,p.harvestDay-this.day));
  }
  return supply<Math.max(100,this.consumerBudgetTodayBD*.08*7+this.processingReserve*.5);
 }
 firstFarmIndex(o,s){
  const index=this.userFarmChoice?.[s.id];
  return o.isUser&&s.products[index]?index:this.rng.int(0,s.products.length-1);
 }
 registerFarm(o,p,sector,index){
  const s=this.getSector(sector),item=s?.products[index];
  if(!o||o.bankrupt||o.bankForeclosure||!p||p.ownerId!==o.id||p.sold||p.status!=='active'||p.kind!=='agriculture'||p.qty>0||s?.kind!=='agriculture'||!item)return {ok:false,reason:'Chỉ đăng ký lứa mới sau khi bán hết.'};
  const qty=item.maxPerPlot,bill=this.invoice(qty*item.inputBD),fee=o.licenses.includes(s.id)?0:s.licenseCostBD;
  if(o.cash<bill.total+fee)return {ok:false,reason:'Thiếu vốn giống và phí đăng ký.'};
  o.cash=round(o.cash-bill.total-fee);this.collectTax(bill.tax);if(!o.licenses.includes(s.id))o.licenses.push(s.id);
  Object.assign(p,{sectorId:s.id,cropIndex:index,qty,cropInput:bill.base,harvestDay:this.day+item.days});
  p.cycle.overhead+=bill.tax+fee;p.dayExpenses+=bill.tax+fee;return {ok:true};
 }
 processAgriculture(p){
  const o=this.getOwner(p.ownerId);
  if(p.qty||o.isUser&&!o.auto||!o.isUser&&!this.farmHasDemand(p.sectorId))return;
  const order=this.rng.choose(this.factoryOpenOrders.filter(x=>x.sectorId==='processing_'+p.sectorId));
  const i=order?.productIndex??this.rng.int(0,this.getSector(p.sectorId).products.length-1);
  this.registerFarm(o,p,p.sectorId,i);
 }
 reclaimQuote(o,p){
  if(!p||(!o.isUser&&p.ownerId==='user'&&p.sectorId==='apartment_property')||p.kind!=='realestate'||!p.residentPaid||p.unitsRemaining!==0||p.reclaimed||o.bankrupt||o.bankForeclosure||p.status!=='active')return null;
  const shared=p.sectorId==='apartment_property',land=this.landValue(p);
  const resident=round(Math.max(p.residentPaid,shared?0:land)*1.25);
  const title=shared&&o.id!==p.ownerId?land:0;
  return {...this.invoice(resident+title),resident,title};
 }
 reclaimHome(o,p){
  const q=this.reclaimQuote(o,p);
  if(!q||!this.npcFundBusiness(o,q.total+(o.isUser?0:this.npcOperatingReserve(o)),'Mua lại nhà cư dân',q.total))return {ok:false,reason:'Chưa bán hết các căn hoặc thiếu vốn mua lại.'};
  o.cash=round(o.cash-q.total);this.collectTax(q.tax);
  this.housingReserve=round(this.housingReserve+q.resident);
  const former=this.getOwner(p.ownerId);
  if(q.title)former.cash=round(former.cash+q.title);
  p.reclaimed=true;p.sold=true;p.soldToResident=false;p.status='reclaimed';
  const land=this.emptyPlot(this.serial++,o.id,'civil',{...p,index:p.tileIndex},this.landValue(p));
  this.landGrid.occupied.set(p.tileIndex,land.id);this.properties.push(land);o.lots.push(land.idx);
  this.groupsDirty=true;return {ok:true,property:land,cost:q.total};
 }
 // Transaction tax is charged to buyers on invoices. No profit tax here.
 settleProfitAndStatus(p){
  const owner=this.getOwner(p.ownerId),net=round(p.dayGross-p.dayExpenses);
  // Reporting only: daily realized business margin net of COGS, wages, operating costs and transaction taxes.
  // Do not add this figure to cash or assets a second time. Exclude vacant lots; include actual house/apartment sales.
  if(['retail','food','service','industry','agriculture','realestate'].includes(p.kind))owner.businessProfitDayBD=round((owner.businessProfitDayBD||0)+net);
  if(['retail','food','service','industry'].includes(p.kind)&&p.status==='active'){
   p.lossStreakDays=net<0?p.lossStreakDays+1:0;
   if(p.lossStreakDays>=CFG.lossStreakDaysBeforeListing)this.listProperty(p,'lỗ '+p.lossStreakDays+' ngày game liên tiếp');
  }
  p.dayGross=0;p.dayExpenses=0;
 }
 // Listed property: seller's asking price is the market price, even below land value.
 // Unlisted property: 15% chance to accept a private proposal at
 // (current undepreciated building value + current land value) * 1.20.
 listProperty(p,reason){
  if(p.statePlant)return this.returnPlant(p);
  if(p.sold||p.status==='for_sale')return false;
  p.status='for_sale';p.listedDay=this.day;
  // Distressed market listing: ask can be BELOW present assessed land value.
  // Listed transactions ALWAYS use this actual ask, not the valuation formula.
  const marketFactor=.58+this.rng.next()*.52;
  p.askingPrice=round(Math.max(1,(this.landValue(p)+p.buildCost*CFG.listingBuildingValueRatio)*marketFactor));
  if(p.kind!=='land')this.closedCount++;this.groupsDirty=true;
  this.log(this.getOwner(p.ownerId).name+' ngưng '+this.getSector(p.sectorId).name+' #'+p.id+' ('+reason+'), rao bán đất + nhà giá '+p.askingPrice.toLocaleString('vi-VN')+' BD (chưa thuế).','warning');
  return true;
 }
 getListings(){return this.properties.filter(p=>!p.sold&&(p.status==='for_sale'||p.status==='bank_sale'));}
 setListingPrice(ownerOrId,propertyId,newPrice){
  const owner=typeof ownerOrId==='string'?this.getOwner(ownerOrId):ownerOrId;
  const p=this.properties.find(x=>x.id===Number(propertyId));
  const price=Number(newPrice);
  if(!owner||!p||p.ownerId!==owner.id||p.sold||p.status!=='for_sale')return {ok:false,reason:'Không sở hữu tài sản đang đăng bán.'};
  if(!Number.isFinite(price)||price<=0)return {ok:false,reason:'Giá chào phải lớn hơn 0.'};
  p.askingPrice=round(price);return {ok:true,price:p.askingPrice};
 }
 propertyAcquisitionQuote(buyerOrId,propertyId,mode='listed'){
  const buyer=typeof buyerOrId==='string'?this.getOwner(buyerOrId):buyerOrId;
  const p=this.properties.find(x=>x.id===Number(propertyId));
  if(p?.statePlant)return {ok:false,reason:'Nhà máy thuộc Nhà nước.'};
  if(!buyer||!p||p.sold)return {ok:false,reason:'Không tìm thấy tài sản đang sở hữu.'};
  if(p.ownerId===buyer.id)return {ok:false,reason:'Không thể mua tài sản của mình.'};
  if(buyer.bankrupt||buyer.bankForeclosure)return {ok:false,reason:'Nhân vật đang bị ngân hàng xử lý hoặc đã phá sản.'};
  if(p.kind==='realestate'&&p.unitsRemaining!==1)return {ok:false,reason:'Không sang tên chung cư đã bán một phần căn hộ trong bản demo.'};
  if(mode==='listed'&&!['for_sale','bank_sale'].includes(p.status))return {ok:false,reason:'Tài sản chưa đăng bán.'};
  if(mode==='offer'&&p.status!=='active')return {ok:false,reason:'Tài sản không sẵn sàng nhận đề nghị riêng.'};
  if(mode!=='listed'&&mode!=='offer')return {ok:false,reason:'Loại giao dịch không hợp lệ.'};
  const sec=this.getSector(p.sectorId);
  const permit=p.kind==='land'||buyer.licenses.includes(sec.id)?0:sec.licenseCostBD;
  const land=this.landValue(p),building=p.buildCost; // FULL ORIGINAL+UPGRADES; no depreciation
  const price=mode==='listed'?round(p.askingPrice):round((land+building)*(1+CFG.unlistedPropertyPremiumRatio));
  const bill=this.invoice(price),total=round(bill.total+permit);
  const reserve=buyer.isUser?0:this.npcOperatingReserve(buyer);
  const available=round(this.npcSpendableCash(buyer)-reserve);
  const plan=this.projectFundingPlan(buyer,total,reserve);
  return {ok:plan.ok,reason:!plan.ok?'Không đủ tiền mặt, Coin và hạn mức thế chấp để mua nhà đất.':'',property:p,mode,land,building,base:bill.base,tax:bill.tax,total,permit,available,loan:plan.loan||0};
 }
 finalizePropertyAcquisition(buyer,p,quote){
  const bankAsset=p.ownerId==='__bank__';
  const seller=bankAsset?null:this.getOwner(p.ownerId);
  if(!this.npcFundBusiness(buyer,quote.total+(buyer.isUser?0:this.npcOperatingReserve(buyer)),'Mua lại nhà đất phục vụ kinh doanh',quote.total))return {ok:false,reason:'Không đủ BD thực thu để sang tên.'};
  buyer.cash=round(buyer.cash-quote.total);
  if(bankAsset){
   // The bank already offset the old owner's debt at seizure. Do NOT pay that
   // same seller twice when the bank later sells its repossessed collateral.
   this.bankAuctionProceedsBD=round(this.bankAuctionProceedsBD+quote.base);
   const recovered=round(Math.min(quote.base,p.publicCreditOffsetBD||0));if(recovered>0)this.bankReturnPublicCapital(recovered,'unsecuredAuctionRecoveredBD');p.publicCreditOffsetBD=0;
   this.bankForeclosureAuctions++;
   this.bankSeizedProperties=this.bankSeizedProperties.filter(id=>id!==p.id);
  }else{
   seller.cash=round(seller.cash+quote.base);
  }
  this.collectTax(quote.tax);
  if(seller?.bankForeclosure)this.bankRecover(seller,quote.base);
  if(quote.permit&&p.kind!=='land')buyer.licenses.push(p.sectorId);
  if(seller)seller.lots=seller.lots.filter(idx=>idx!==p.idx);
  buyer.lots.push(p.idx);
  p.ownerId=buyer.id;p.status='active';p.lossStreakDays=0;p.lossCycles=0;p.listedDay=-1;p.askingPrice=0;
  p.bankSeized=false;p.bankForcedListing=false;p.bankListedDay=-1;
  p.cycle=this.blankCycle();p.dayGross=0;p.dayExpenses=0;
  if(quote.mode==='listed')this.listingsSold++;
  else this.unlistedOffersAccepted++;
  this.groupsDirty=true;
  this.log(buyer.name+' mua '+(quote.mode==='listed'?'niêm yết':'theo đề nghị 15%')+' nhà đất #'+p.id+' từ '+(seller?.name||'Ngân hàng thanh lý')+': giá '+quote.base.toLocaleString('vi-VN')+' + thuế '+quote.tax.toLocaleString('vi-VN')+' BD.','event');
  return {ok:true,property:p,paid:quote.total,price:quote.base,tax:quote.tax,mode:quote.mode};
 }
 buyListing(buyerOrId,propertyId){
  const buyer=typeof buyerOrId==='string'?this.getOwner(buyerOrId):buyerOrId;
  const quote=this.propertyAcquisitionQuote(buyer,propertyId,'listed');
  if(!quote.ok)return quote;
  return this.finalizePropertyAcquisition(buyer,quote.property,quote);
 }
 offerToBuyProperty(buyerOrId,propertyId){
  const buyer=typeof buyerOrId==='string'?this.getOwner(buyerOrId):buyerOrId;
  const quote=this.propertyAcquisitionQuote(buyer,propertyId,'offer');
  if(!quote.ok)return quote;
  this.unlistedOffersProposed++;
  if(!this.rng.chance(CFG.unlistedOfferAcceptanceChance)){
   this.unlistedOffersRejected++;
   return {ok:false,rejected:true,reason:'Chủ sở hữu từ chối đề nghị mua (tỷ lệ chấp nhận 15%).',quote};
  }
  return this.finalizePropertyAcquisition(buyer,quote.property,quote);
 }

 // ===== Banking: starting credit (NPC only) + collateral-backed subsequent lending =====
 // Collateral is NON-CASH assets only; neither a bank loan nor bank proceeds
 // can recursively increase a character's borrowing limit.
 bankCollateralValue(ownerOrId){
  const o=typeof ownerOrId==='string'?this.getOwner(ownerOrId):ownerOrId;
  if(!o)return 0;
  let sum=0;
  for(const idx of o.lots){const prop=this.properties[idx];if(prop&&!prop.sold)sum+=this.propertyValue(prop)+this.inventoryValue(prop);}
  return round(Math.max(0,sum));
 }
 // Each draw is a separate loan tranche. A startup loan starts at Day 0;
 // later draws mature 300 GAME DAYS after their own disbursement date.
 newBankLoan(o,amount,type){
  const tranche={id:this.bankLoanSerial++,type,issuedDay:this.day,
   maturityDay:this.day+(CFG.bankLoanTermGameDays??100),principal:round(amount),rate:this.bankRate(type),lastInterestDay:this.day};
  o.bankLoans.push(tranche);
  this.syncBankPrincipal(o);
  return tranche;
 }
 syncBankPrincipal(o){o.bankDebt=round(o.bankLoans.reduce((s,l)=>s+Math.max(0,l.principal),0));return o.bankDebt;}
 bankNextMaturity(o){return (o.bankLoans||[]).filter(l=>l.principal>0).reduce((m,l)=>Math.min(m,l.maturityDay),Infinity);}
 bankMaturedPrincipal(o){return round((o.bankLoans||[]).reduce((s,l)=>s+(l.principal>0&&l.maturityDay<=this.day?l.principal:0),0));}
 // Ten-day coupons and the last partial payment period at maturity are calculated on
 // the outstanding principal, never on the original loan amount.
 bankAccrueInterest(o,onlyMatured=false){
  let accrued=0,monthDays=CFG.bankMonthGameDays||30;
  for(const l of o.bankLoans){
   if(l.principal<=0||onlyMatured&&l.maturityDay>this.day)continue;
   const elapsed=Math.max(0,this.day-l.lastInterestDay);
   if(elapsed>0){accrued+=l.principal*(l.rate??this.bankRate(l.type))*(elapsed/monthDays);l.lastInterestDay=this.day;}
  }
  const amount=round(accrued);
  o.bankInterestDue=round(o.bankInterestDue+amount);
  return amount;
 }
 // Distribute payments to the soonest-maturing loan. Keeping this allocation
 // explicit prevents a later top-up from silently extending an older deadline.
 bankAllocatePrincipal(o,amount,onlyMatured=false){
  let remaining=round(Math.max(0,amount)),paid=0;
  const loans=o.bankLoans.slice().sort((a,b)=>a.maturityDay-b.maturityDay||a.id-b.id);
  for(const l of loans){
   if(remaining<.005)break;
   if(l.principal<=0||onlyMatured&&l.maturityDay>this.day)continue;
   const n=round(Math.min(remaining,l.principal));
   l.principal=round(Math.max(0,l.principal-n));remaining=round(remaining-n);paid=round(paid+n);
   if(l.type==='unsecured')this.bankReturnPublicCapital(n,'unsecuredRepaidBD');
  }
  this.syncBankPrincipal(o);
  o.bankPrincipalPaid=round(o.bankPrincipalPaid+paid);
  this.bankTotalPrincipalCollected=round(this.bankTotalPrincipalCollected+paid);
  return paid;
 }
 bankReleaseForeclosureIfCurrent(o){
  if(o.bankInterestDue>.005||this.bankMaturedPrincipal(o)>.005)return;
  o.bankForeclosure=false;
  // A property forcibly listed for a cured default is no longer for sale.
  for(const idx of o.lots){const p=this.properties[idx];if(p&&!p.sold&&p.bankForcedListing){
   p.bankForcedListing=false;
   if(p.status==='for_sale'){p.status='active';p.listedDay=-1;p.askingPrice=0;this.groupsDirty=true;}
  }}
 }
 // Regular loans require collateral. NPCs may take additional credit against
 // remaining collateral even if startup credit is still outstanding.
 // Users retain the original rule: no NEW loan until prior debt is fully paid.
 bankRate(type){return type==='unsecured'?(CFG.bankUnsecuredMonthlyInterestRatio??.05):type==='startup'?(CFG.bankStartupMonthlyInterestRatio??.05):(CFG.bankMonthlyInterestRatio??.10);}
 bankExpectedMonthlyInterest(o){return round(o.bankLoans.reduce((sum,l)=>sum+Math.max(0,l.principal)*(l.rate??this.bankRate(l.type)),0));}
 bankUnsecuredOpen(){return this.publicLevelCounts[4]===this.landGrid.size();}
 bankReturnPublicCapital(amount,key){const g=this.government;g[key]=round(g[key]+amount);g.capitalReserve=round(g.capitalReserve+amount);g.cash=round(g.cash+amount);}
 bankQuote(ownerOrId,{allowTopUp=false,type='auto'}={}){
  const o=typeof ownerOrId==='string'?this.getOwner(ownerOrId):ownerOrId;
  if(!o)return {ok:false,reason:'Nhân vật không tồn tại.',max:0};
  const collateral=this.bankCollateralValue(o),totalLimit=Math.floor(collateral*(CFG.bankMaxCollateralLoanRatio??.35)*100+1e-7)/100;
  const eligible=!o.bankrupt&&!o.bankForeclosure&&o.bankInterestDue<=.005&&this.bankMaturedPrincipal(o)<=.005;
  const securedDebt=round(o.bankLoans.reduce((sum,l)=>sum+(l.type!=='unsecured'?l.principal:0),0));
  const secured=eligible&&(allowTopUp&&!o.isUser||o.bankDebt<=.005)?round(Math.max(0,totalLimit-securedDebt)):0;
  const used=o.unsecuredIssuedBD||0,remaining=round(Math.max(0,(CFG.bankUnsecuredLifetimeLimitBD??300000)-used));
  const unsecured=eligible&&this.bankUnsecuredOpen()?round(Math.min(remaining,Math.max(0,this.government.capitalReserve),Math.max(0,this.government.cash))):0;
  const available=round(type==='secured'?secured:type==='unsecured'?unsecured:secured+unsecured);
  const ok=available>=1;
  const reason=ok?'':o.bankrupt?'Nhân vật đã phá sản.':o.bankForeclosure?'Đang bị xử lý nợ.':!eligible?'Còn nghĩa vụ đến hạn.':type==='unsecured'&&!this.bankUnsecuredOpen()?'Chỉ mở vay không thế chấp khi toàn bản đồ đạt Lv5.':'Không còn hạn mức hoặc quỹ tín dụng chưa đủ.';
  return {ok,reason,collateral,max:available,totalLimit,secured,unsecured,unsecuredUsed:used,unsecuredRemaining:remaining,unsecuredOpen:this.bankUnsecuredOpen(),interestRatio:this.bankRate(type==='unsecured'?'unsecured':'in_game'),securedInterestRatio:this.bankRate('in_game'),unsecuredInterestRatio:this.bankRate('unsecured'),principalRatio:CFG.bankMonthlyPrincipalRatio};
 }
 bankBorrow(ownerOrId,amount,{allowTopUp=false,type='auto'}={}){
  const o=typeof ownerOrId==='string'?this.getOwner(ownerOrId):ownerOrId,q=this.bankQuote(o,{allowTopUp,type});
  if(!q.ok)return q;
  const a=round(Number(amount));
  if(!Number.isFinite(a)||a<1||a>q.max+1e-7)return {ok:false,reason:'Số tiền vay phải ≥1 BD và không vượt hạn mức còn lại.'};
  const secured=type==='unsecured'?0:round(Math.min(q.secured,a)),unsecured=round(a-secured);
  if(unsecured>q.unsecured+1e-7||type==='secured'&&unsecured>0)return {ok:false,reason:'Quỹ hoặc hạn mức không đủ.'};
  if(secured>0)this.newBankLoan(o,secured,'in_game');
  if(unsecured>0){const g=this.government;g.cash=round(g.cash-unsecured);g.capitalReserve=round(g.capitalReserve-unsecured);g.unsecuredIssuedBD=round(g.unsecuredIssuedBD+unsecured);o.unsecuredIssuedBD=round((o.unsecuredIssuedBD||0)+unsecured);this.newBankLoan(o,unsecured,'unsecured');}
  o.cash=round(o.cash+a);o.bankLoanIssued=round(o.bankLoanIssued+a);this.bankTotalLoanIssued=round(this.bankTotalLoanIssued+a);
  this.log(`${o.name} vay ${a.toLocaleString('vi-VN')} BD: thế chấp ${secured.toLocaleString('vi-VN')} (${+(this.bankRate('in_game')*100).toFixed(4)}%), không thế chấp ${unsecured.toLocaleString('vi-VN')} (${+(this.bankRate('unsecured')*100).toFixed(4)}%).`,o.isUser?'user':'ai');
  return {ok:true,amount:a,debt:o.bankDebt,secured,unsecured};
 }
 bankRepay(ownerOrId,amount){
  const o=typeof ownerOrId==='string'?this.getOwner(ownerOrId):ownerOrId;
  if(!o||o.bankrupt)return {ok:false,reason:'Không thể thanh toán.'};
  const a=round(Number(amount));if(!Number.isFinite(a)||a<=0)return {ok:false,reason:'Số tiền trả phải lớn hơn 0.'};
  const paid=this.bankRecover(o,Math.min(a,o.cash),false);
  return paid>0?{ok:true,paid,remaining:round(o.bankDebt+o.bankInterestDue)}:{ok:false,reason:'Không có tiền mặt hoặc không có dư nợ.'};
 }
 // Use ONLY actual character cash; never invent proceeds from distressed property.
 // Arrears first, then principal. The maturity pass pays ONLY matured tranches;
 // voluntary or forced liquidation may pay older loans before their deadline.
 bankRecover(o,limit=Infinity,forced=true,onlyMatured=false){
  if(!(o.bankDebt>0||o.bankInterestDue>0))return 0;
  let budget=round(Math.max(0,Math.min(o.cash,limit)));
  const interest=round(Math.min(budget,o.bankInterestDue));
  o.cash=round(o.cash-interest);o.bankInterestDue=round(Math.max(0,o.bankInterestDue-interest));
  o.bankInterestPaid=round(o.bankInterestPaid+interest);this.bankTotalInterestCollected=round(this.bankTotalInterestCollected+interest);this.governmentReceive('bank',interest);
  budget=round(budget-interest);
  const principalTarget=onlyMatured?this.bankMaturedPrincipal(o):o.bankDebt;
  const principal=this.bankAllocatePrincipal(o,Math.min(budget,principalTarget),onlyMatured);
  o.cash=round(o.cash-principal);
  this.bankReleaseForeclosureIfCurrent(o);
  if(forced&&o.bankForeclosure)this.bankCheckInsolvency(o);
  return round(interest+principal);
 }
 bankMonthlySettlement(){
  for(const o of this.owners){
   if(o.bankrupt||!(o.bankDebt>0||o.bankInterestDue>0))continue;
   this.bankAccrueInterest(o);
   if(!o.isUser)this.cryptoRaiseCash(o,round(o.bankInterestDue+o.bankDebt*(CFG.bankMonthlyPrincipalRatio??.05)),{reason:'Trả lãi và gốc ngân hàng đến kỳ'});
   const paidInterest=round(Math.min(Math.max(0,o.cash),o.bankInterestDue));
   o.cash=round(o.cash-paidInterest);o.bankInterestDue=round(Math.max(0,o.bankInterestDue-paidInterest));
   o.bankInterestPaid=round(o.bankInterestPaid+paidInterest);this.bankTotalInterestCollected=round(this.bankTotalInterestCollected+paidInterest);this.governmentReceive('bank',paidInterest);
   if(o.bankInterestDue>.005){
    o.bankForeclosure=true;
    this.bankStartForeclosure(o);
    this.log(`${o.name} THIẾU LÃI ngân hàng: còn phải trả ${o.bankInterestDue.toLocaleString('vi-VN')} BD. Bắt buộc rao bán tài sản.`, 'warning');
   }else{
    const due=round(o.bankDebt*(CFG.bankMonthlyPrincipalRatio??.05));
    if(o.cash+1e-8>=due&&due>0){
     const paid=this.bankAllocatePrincipal(o,due);
     o.cash=round(o.cash-paid);
    }
    this.bankReleaseForeclosureIfCurrent(o);
    this.log(`${o.name}: ngân hàng thu lãi ${paidInterest.toLocaleString('vi-VN')} BD; dư nợ gốc ${o.bankDebt.toLocaleString('vi-VN')} BD.`, 'event');
   }
   this.bankCheckInsolvency(o);
  }
 }
 // Contract balloon: at the exact date of each loan's 300th game day,
 // all remaining principal PLUS interest through that day become mandatory.
 // Tại ngày đáo hạn: bắt buộc thu tiền mặt -> thanh lý Coin -> BĐS.
 // Không treo khoản ĐÃ ĐÁO HẠN nhiều ngày để chờ người mua thị trường.
 // BĐS không có người mua được ngân hàng nhận để cấn nợ ngay, KHÔNG cộng tiền giả cho NPC.
 bankMaturitySettlement(){
  for(const o of this.owners){
   if(o.bankrupt||this.bankMaturedPrincipal(o)<=.005)continue;
   const expired=o.bankLoans.filter(l=>l.principal>.005&&l.maturityDay<=this.day);
   const principalDue=this.bankMaturedPrincipal(o);
   const extraInterest=this.bankAccrueInterest(o,true);
   const mandatory=round(principalDue+o.bankInterestDue);
   this.cryptoRaiseCash(o,mandatory,{forced:true,reason:'Trả nợ ngân hàng đáo hạn'});
   let paid=this.bankRecover(o,Math.min(o.cash,mandatory),false,true);
   if(this.bankMaturedPrincipal(o)>.005||o.bankInterestDue>.005){
    o.bankForeclosure=true;
    const collaterals=o.lots.map(i=>this.properties[i]).filter(p=>p&&!p.sold&&p.ownerId===o.id)
      .sort((a,b)=>((a.kind==='land'?0:1)-(b.kind==='land'?0:1))||this.propertyValue(a)-this.propertyValue(b));
    let seized=0;
    for(const p of collaterals){
     if(this.bankMaturedPrincipal(o)<=.005&&o.bankInterestDue<=.005)break;
     // Thử bán thanh lý trên thị trường cho NPC có tiền thật trước. Nếu không
     // ai đủ tiền/không có nhu cầu, ngân hàng nhận quyền sở hữu và cấn nợ ngay.
     if(p.status!=='for_sale')this.listProperty(p,'thanh lý bắt buộc đúng ngày đáo hạn');
     p.bankForcedListing=true;p.bankListedDay=this.day;
     const qualified=this.owners.filter(b=>!b.isUser&&!b.bankrupt&&!b.bankForeclosure&&b.id!==o.id&&
       (p.kind==='land'?this.npcPortfolioLandStatus(b).ratio<.08:b.licenses.includes(p.sectorId))&&
       this.propertyAcquisitionQuote(b,p.id,'listed').ok);
     if(qualified.length){
      qualified.sort((a,b)=>b.cash-a.cash);
      const buyer=qualified[Math.floor(this.rng.next()*Math.min(3,qualified.length))];
      const sale=this.buyListing(buyer,p.id);
      if(sale.ok){this.log(`${o.name} thanh lý BĐS #${p.id} cho ${buyer.name}, chuyển tiền bán về ngân hàng trong ngày đáo hạn.`, 'event');continue;}
     }
     if(this.bankSeizeCollateral(o,p)>0)seized++;
    }
    // Nếu còn nợ nhưng đã hết tài sản, ghi nợ xấu và tuyên bố phá sản.
    if(seized)this.log(`${o.name}: ngân hàng trực tiếp thu hồi ${seized} BĐS tại ngày đáo hạn, cấn trừ theo giá thu hồi; không cộng tiền mặt.`,'warning');
    this.bankCheckInsolvency(o);
   }
   if(!o.bankrupt){
    this.bankReleaseForeclosureIfCurrent(o);
    this.log(`${o.name} đáo hạn ngày ${this.day}: gốc đến hạn ${principalDue.toLocaleString('vi-VN')} BD, lãi mới ${extraInterest.toLocaleString('vi-VN')} BD; dư gốc QUÁ HẠN ${this.bankMaturedPrincipal(o).toLocaleString('vi-VN')} BD.`,this.bankMaturedPrincipal(o)>.005?'warning':'event');
   }
  }
 }

 bankStartForeclosure(o){
  if(!o.bankForeclosure||o.bankrupt)return;
  const cryptoRaised=this.cryptoRaiseCash(o,round(o.bankInterestDue+this.bankMaturedPrincipal(o)),{forced:true});
  if(cryptoRaised>0){this.bankRecover(o,o.cash,false);if(!o.bankForeclosure)return;}
  // Sell land + attached buildings first, including agricultural parcels.
  for(const idx of [...o.lots]){
   const p=this.properties[idx];if(!p||p.sold)continue;
   if(p.statePlant){this.returnPlant(p);continue;}
   if(p.status!=='for_sale')this.listProperty(p,'NGÂN HÀNG: không đủ tiền trả nợ / đáo hạn');
   // An already-listed property is also eligible for forced bank recovery.
   p.bankForcedListing=true;
   if(!Number.isInteger(p.bankListedDay)||p.bankListedDay<0)p.bankListedDay=this.day;
  }
  // If there is no land left, recover cash after AMM liquidation.
  if(!o.lots.some(i=>this.properties[i]&&!this.properties[i].sold)){
   this.bankRecover(o,o.cash,true);
  }
 }
 // Repossess a property if a real buyer has not purchased it after the
 // configurable short foreclosure-listing window. This is an IN-KIND offset
 // against debt, not fictional cash income for either party. The bank holds
 // the actual title and sells it separately when someone can afford it.
 bankSeizeCollateral(o,p){
  if(!p||p.sold||p.ownerId!==o.id||!(o.bankDebt+o.bankInterestDue>0))return 0;
  const assessed=Math.max(0,this.propertyValue(p));
  const offset=round(Math.min(o.bankDebt+o.bankInterestDue,assessed*(CFG.bankCollateralRecoveryRatio??.65)));
  if(offset<=0)return 0;
  let remaining=offset;
  const interest=round(Math.min(remaining,o.bankInterestDue));
  o.bankInterestDue=round(Math.max(0,o.bankInterestDue-interest));remaining=round(remaining-interest);
  let principal=0,publicOffset=0;
  const loans=o.bankLoans.slice().sort((a,b)=>a.maturityDay-b.maturityDay||a.id-b.id);
  for(const loan of loans){
   if(remaining<=0)break;
   const part=round(Math.min(remaining,loan.principal));
   loan.principal=round(loan.principal-part);principal=round(principal+part);remaining=round(remaining-part);
   if(loan.type==='unsecured')publicOffset=round(publicOffset+part);
  }
  this.syncBankPrincipal(o);
  this.bankCollateralDebtOffsetBD=round(this.bankCollateralDebtOffsetBD+interest+principal);
  // Keep collateral offsets separate from CASH interest/principal collections.
  o.lots=o.lots.filter(idx=>idx!==p.idx);
  p.publicCreditOffsetBD=publicOffset;p.ownerId='__bank__';p.status='bank_sale';p.bankSeized=true;p.bankForcedListing=false;
  p.bankListedDay=-1;p.listedDay=this.day;
  p.askingPrice=round(Math.max(1,assessed*(CFG.bankResalePriceRatio??.78)));
  p.contracts=[];p.contractRemaining=0;p.contractProductIndex=-1;
  this.bankSeizedProperties.push(p.id);this.groupsDirty=true;
  this.log('Ngân hàng thu hồi ô ('+p.x+','+p.y+') của '+o.name+', cấn '+(interest+principal).toLocaleString('vi-VN')+' BD vào nợ; tài sản do ngân hàng giữ và rao bán lại.','warning');
  return interest+principal;
 }
 bankLiquidateExpiredForeclosures(){
  const grace=Math.max(0,CFG.bankForeclosureGraceGameDays??3);
  for(const o of this.owners){
   if(!o.bankForeclosure||o.bankrupt)continue;
   this.bankRecover(o,o.cash,false); // use any genuine cash before seizing land
   if(o.bankInterestDue<=.005&&this.bankMaturedPrincipal(o)<=.005){this.bankReleaseForeclosureIfCurrent(o);continue;}
   const overdue=o.lots.map(i=>this.properties[i]).filter(p=>p&&!p.sold&&p.ownerId===o.id&&p.bankForcedListing&&this.day-(p.bankListedDay??this.day)>=grace);
   overdue.sort((a,b)=>this.propertyValue(a)-this.propertyValue(b));
   for(const p of overdue){
    if(o.bankInterestDue<=.005&&this.bankMaturedPrincipal(o)<=.005)break;
    this.bankSeizeCollateral(o,p);
   }
   this.bankReleaseForeclosureIfCurrent(o);
   this.bankCheckInsolvency(o);
  }
 }
 bankCheckInsolvency(o){
  if(o.bankrupt||!o.bankForeclosure)return;
  const land=o.lots.some(i=>this.properties[i]&&!this.properties[i].sold);
  if(o.cryptoHoldings.some(n=>n>0)){this.cryptoRaiseCash(o,round(o.bankInterestDue+this.bankMaturedPrincipal(o)),{forced:true});this.bankRecover(o,o.cash,false);if(!o.bankForeclosure)return;if(o.cryptoHoldings.some(n=>n>0))return;}
  if(land)return; // Wait for an actual buyer, do not mint liquidation money.
  this.bankRecover(o,o.cash,false);
  if(o.bankInterestDue>0||o.bankDebt>0){
   o.bankrupt=true;o.bankruptDay=this.day;o.bankForeclosure=false;
   const unpaid=round(o.bankDebt+o.bankInterestDue);
   this.bankBadDebt=round(this.bankBadDebt+unpaid);
   // Nợ xấu ở sổ ngân hàng, không để hợp đồng đã phá sản treo vô hạn bên nhân vật.
   for(const tranche of o.bankLoans)tranche.principal=0;
   this.syncBankPrincipal(o);o.bankInterestDue=0;
   this.bankBankruptcies++;
   this.log(`${o.name} PHÁ SẢN: hết tiền, Coin và BĐS; ngân hàng ghi nợ xấu ${unpaid.toLocaleString('vi-VN')} BD.`, 'warning');
  }
 }
 // One-time startup NPC loan: debt AND money are booked immediately at Day 0.
 // This explicit pre-game financing is the ONLY collateral-free loan path.
 grantStartupNpcLoan(o){
  if(!o||o.isUser||o.initialLoanStatus!=='configured')return {ok:false,reason:'Không có khoản vay đầu game chưa giải ngân.'};
  const amount=round(o.plannedInitialLoanBD);
  if(!(amount>0))return {ok:false,reason:'Khoản vay đầu game bằng 0.'};
  o.cash=round(o.cash+amount);
  this.newBankLoan(o,amount,'startup');
  o.bankLoanIssued=round(o.bankLoanIssued+amount);
  this.bankTotalLoanIssued=round(this.bankTotalLoanIssued+amount);
  o.initialLoanStatus='disbursed';
  this.log(`${o.name} được giải ngân VAY KHỞI ĐẦU ${amount.toLocaleString('vi-VN')} BD (không cần thế chấp); vốn tự có ${o.initialCapital.toLocaleString('vi-VN')} BD, dư nợ gốc ${o.bankDebt.toLocaleString('vi-VN')} BD.`, 'event');
  return {ok:true,amount,debt:o.bankDebt};
 }
 // Estimate one affordable operating location without automatically adding money.
 npcMinimumAcquisitionCost(o){
  const wanted=o.licenses.length?SC.filter(s=>o.licenses.includes(s.id)):
   SC.filter(s=>['grocery','vegetables','crops','livestock'].includes(s.id));
  let cheapest=Infinity;
  const samples={civil:this.landGrid.peek('civil'),agriculture:this.landGrid.peek('agriculture')};
  for(const s of wanted){
   const type=s.kind==='agriculture'?'agriculture':'civil',idx=samples[type];
   if(idx===null||idx===undefined)continue;
   const q=this.tilePrice(idx);if(!q)continue;
   const base=(q.price+(type==='civil'?s.buildCostBD*(1+.08*(q.referenceLevel-1)):0));
   const license=o.licenses.includes(s.id)?0:s.licenseCostBD;
   const materials=type==='agriculture'?Math.min(...s.products.map(p=>p.inputBD)):
      (s.kind==='retail'||s.kind==='food'?s.products.reduce((n,p)=>n+p.costBD,0):0);
   const price=round(this.invoice(base+materials).total+license);
   if(price<cheapest)cheapest=price;
  }
  return cheapest;
 }
 // NPCs should not hold a tiny lingering loan while sitting on abundant cash.
 // Voluntary repayment pays arrears first and principal second; it never creates money.
 npcVoluntaryDebtPayment(o){
  if(o.isUser||o.bankrupt||o.bankForeclosure||!CFG.botVoluntaryRepaymentEnabled)return;
  const debt=round(o.bankDebt+o.bankInterestDue);if(debt<=0)return;
  const reserve=Math.max(CFG.botExpansionMinCashReserveBD??1000,o.startingFundsBD*(CFG.initialCapitalReserveRatio??.2));
  const nextPurchase=this.npcMinimumAcquisitionCost(o);
  const keep=reserve+(Number.isFinite(nextPurchase)?nextPurchase:0);
  const surplus=round(Math.max(0,o.cash-keep));
  // Debt must be materially smaller than spare cash before NPC prepays.
  if(surplus<Math.max(100,debt*.35))return;
  const payoff=surplus>=debt?debt:Math.min(surplus,round(debt*.25));
  if(payoff>=1&&o.cash>=keep+payoff-1e-8){const paid=this.bankRepay(o,payoff);if(paid.ok)this.log(`${o.name} trả nợ trước hạn ${paid.paid.toLocaleString('vi-VN')} BD bằng tiền mặt dư, còn nợ ${(o.bankDebt+o.bankInterestDue).toLocaleString('vi-VN')} BD.`,'ai');}
 }
 // Borrow only after becoming unable to fund a real operation or an affordable new location.
 npcConsiderBankLoan(o){return 0;} // V59: credit only on committed project or actual operating shortfall.
 // Keep investment responsive to capital and economic performance rather than a
 // flat 15% one-lot chance across poor and wealthy NPCs.
 npcConsiderExpansion(o,{force=false,budgetLimit=Infinity,allowBacklog=false}={}){
  if(o.bankrupt||o.bankForeclosure||(!allowBacklog&&this.npcHasDevelopmentBacklog(o)))return 0;
  const stats=this.npcPortfolioLandStatus(o);
  if(stats.vacant&&stats.ratio>=(CFG.botVacantShareBuildPriority??.08))return 0;
  const reserve=this.npcOperatingReserve(o);
  const credit=this.bankQuote(o,{allowTopUp:true});
  const budget=Math.max(0,this.npcSpendableCash(o)-reserve)+(credit.ok?credit.max:0);
  if(budget<=0)return 0;
  const target=CFG.botKindTargetShares||{};
  const owned=o.lots.map(i=>this.properties[i]).filter(p=>p&&!p.sold&&p.status==='active'&&p.ownerId===o.id&&p.kind!=='land');
  const groupCounts={};const sectorProfits=new Map();
  for(const p of owned){groupCounts[p.kind]=(groupCounts[p.kind]||0)+1;sectorProfits.set(p.sectorId,(sectorProfits.get(p.sectorId)||0)+(p.lastCycleProfit||0));}
  const weights=CFG.botDevelopmentGroupWeights||{};
  const kindCounts=this.activeSectorKindCounts({npcOnly:true});
  const factory=this.npcFactoryCapacity();
  const options=[];
  for(const sector of SC){
   if(sector.kind==='industry')continue;
   const type=sector.kind==='agriculture'?'agriculture':'civil',idx=this.landGrid.peek(type);
   if(idx==null)continue;
   const loc=this.tilePrice(idx),licensed=o.licenses.includes(sector.id),cost=round(sector.licenseCostBD*(licensed?0:1)+(loc.price+(sector.kind==='agriculture'?0:sector.buildCostBD))*1.1);
   if(!this.projectFundingPlan(o,cost,reserve).ok)continue;
   // Giới thiệu ngành mới chỉ khi đủ phí giấy phép + đất + nhà, không mua lô trống vô mục đích.
   const currentShare=(groupCounts[sector.kind]||0)/Math.max(1,owned.length);
   const desired=target[sector.kind]||.1;
   const diversification=clamp(1+2.5*(desired-currentShare),.20,2.2);
   const profit=sectorProfits.get(sector.id)||0;
   const favorable=profit>0?1.24:profit<0?.65:1;
   const competitors=this.properties.filter(p=>!p.sold&&p.status==='active'&&p.sectorId===sector.id).length;
   let demand=1;
   if(['retail','food','service'].includes(sector.kind))demand=clamp(1+Math.log1p(this.population*(sector.dailyOrdersPerResident||0)/Math.max(1,competitors+1))*.12,.7,1.75);
   if(sector.kind==='industry')demand=this.factoryOpenOrders.some(order=>order.sectorId===sector.id)?1.3:.75;
   if(sector.kind==='realestate')demand=this.realEstateOpportunity(sector.id,competitors);
   if(sector.kind==='agriculture')demand=1.0;
   const score=(weights[sector.kind]||1)*this.npcSectorBalanceFactor(sector.kind,kindCounts)*diversification*favorable*demand/(1+cost/Math.max(1,budget))*(licensed?1.15:.9);
   options.push({sector,score,cost});
  }
  if(!options.length)return 0;
  const chance=Math.min(CFG.botExpansionChanceCap??.82,.35+Math.log2(Math.max(1,budget/10000))*.07);
  if(!force&&!this.rng.chance(chance))return 0;
  const maxBuys=force?Math.min(8,options.length):Math.min(CFG.botExpansionMaxPurchasesPerReview??4,Math.max(1,Math.floor(budget/25000)));
  let done=0;
  for(let n=0;n<maxBuys;n++){
   if(!allowBacklog&&this.npcHasDevelopmentBacklog(o))break;
   const remaining=Math.min(budget,this.npcEnvelopeRemaining(o));
   const factoryNow=this.npcFactoryCapacity();
   const can=options.filter(x=>this.landGrid.available(x.sector.kind==='agriculture'?'agriculture':'civil')>0&&(x.sector.kind!=='industry'||factoryNow.room>0));
   if(!can.length)break;
   // Weighted shortlist with a little random choice, not hard-coded guaranteed returns.
   can.sort((a,b)=>Number(factoryNow.shortage>0&&b.sector.kind==='industry')-Number(factoryNow.shortage>0&&a.sector.kind==='industry')||b.score-a.score);
   const pick=force?can[0]:can[Math.floor(this.rng.next()*Math.min(8,can.length))];
   if(force&&!this.projectFundingPlan(o,pick.cost,reserve).ok){options.splice(options.indexOf(pick),1);continue;}
   const result=this.buy(o,pick.sector.id,null,{maxCost:force&&this._dailyEnvelope?.owner!==o?budgetLimit:Infinity});
   if(result.ok){done++;const k=pick.sector.kind;const before=this.npcSectorBalanceFactor(k,kindCounts);kindCounts[k]++;const after=this.npcSectorBalanceFactor(k,kindCounts);for(const opt of options)if(opt.sector.kind===k)opt.score*=after/before;this.log(`${o.name} mở cơ sở ${pick.sector.name} và mua đúng 1 lô đất kinh doanh, trả chi phí thật.`, 'ai');}
   else {if(force)options.splice(options.indexOf(pick),1);else pick.score*=.2;if(n===maxBuys-1)break;}
  }
  return done;
 }

 settleCashShortfall(){
  for(const owner of this.owners){
   // Defensively reject negative balances: business operations must be prepaid.
   // No automatic 'other debt' from a failed payroll transaction.
   if(owner.cash<-.005){
    this.log(`CẢNH BÁO: ${owner.name} có dòng tiền âm ${owner.cash.toFixed(2)} BD; dừng cơ sở để kiểm tra, KHÔNG tự tăng Nợ khác.`, 'warning');
    for(const idx of owner.lots){const p=this.properties[idx];if(p&&!p.sold&&p.status==='active'&&['retail','food','service','industry'].includes(p.kind))this.pauseBusiness(p,'thiếu tiền thanh toán');}
   }
   owner.cash=Math.max(0,round(owner.cash));
  }
 }

 // =============== XỔ SỐ NHÀ NƯỚC · 3 BALL v38 ===============
 // A|B|C each independently ranges 00..99 (1,000,000 distinct tickets).
 // A winning ticket must match C, then B, then A in that exact order.
 // All three prizes are rollover pools. The state holds only pending tickets
 // and bounded aggregate audits, not historical per-ticket records.
 lotteryReset(){
  this.lottery={drawDay:1,npcTicketsOffered:false,tickets:[],usedNumbers:new Set(),
   ticketsSoldToday:0,revenueToday:0,ticketsSoldTotal:0,revenueTotal:0,
   paidTotal:0,paidByTier:{1:0,2:0,3:0},winCountTotal:{1:0,2:0,3:0},
   pools:{3:0,2:0,1:0},drawCount:0,treasuryCash:0,
   lastDraw:null,recentDraws:[],lastUserResult:[],userTicketsToday:0,
   lastAuditDelta:0,remittedToGovernmentBD:0};
 }
 lotteryFormat(value){return String(value).padStart(6,'0');}
 lotteryDisplay(value){const code=this.lotteryFormat(value);return `${code.slice(0,2)} · ${code.slice(2,4)} · ${code.slice(4,6)}`;}
 lotteryMatchBalls(ticketNumber,drawNumber){
  const code=this.lotteryFormat(ticketNumber),win=this.lotteryFormat(drawNumber);
  let matched=0;
  for(let k=2;k>=0;k--){const i=k*2;if(code.slice(i,i+2)!==win.slice(i,i+2))break;matched++;}
  return matched;
 }
 lotteryPurchase(ownerOrId,number){
  const o=typeof ownerOrId==='string'?this.getOwner(ownerOrId):ownerOrId;
  if(!o||o.bankrupt||o.bankForeclosure)return {ok:false,reason:'Nhân vật đã phá sản hoặc đang bị hạn chế giao dịch.'};
  const digits=String(number).replace(/[\s·|–-]/g,'');
  if(!/^\d{6}$/.test(digits))return {ok:false,reason:'Vé phải gồm đúng 3 Ball, mỗi Ball có 2 chữ số từ 00 tới 99.'};
  const n=Number(digits),price=CFG.lotteryTicketPriceBD||10;
  if(this.lottery.usedNumbers.has(n))return {ok:false,reason:'Bộ 3 Ball này đã được bán trong kỳ quay hiện tại.'};
  if(o.cash+1e-7<price)return {ok:false,reason:'Không đủ tiền mặt để mua vé.'};
  if(this.lottery.tickets.length>=1000000)return {ok:false,reason:'1.000.000 bộ 3 Ball đã bán hết.'};
  o.cash=round(o.cash-price);
  const l=this.lottery;
  l.tickets.push({ownerId:o.id,number:n});l.usedNumbers.add(n);
  l.ticketsSoldToday++;l.ticketsSoldTotal++;l.revenueToday=round(l.revenueToday+price);l.revenueTotal=round(l.revenueTotal+price);
  const prizeShare=[3,2,1].reduce((a,tier)=>a+(CFG.lotteryPrizePoolShares[tier]||0),0);
  const remittance=round(price*(1-prizeShare));
  if(remittance<0)throw Error('Tỷ lệ quỹ xổ số vượt 100% doanh thu');
  l.treasuryCash=round(l.treasuryCash+price-remittance);
  l.remittedToGovernmentBD=round(l.remittedToGovernmentBD+remittance);
  this.governmentReceive('lottery',remittance);
  for(const tier of [3,2,1])l.pools[tier]=round(l.pools[tier]+price*(CFG.lotteryPrizePoolShares[tier]||0));
  if(o.isUser)l.userTicketsToday++;
  return {ok:true,number:digits,display:this.lotteryDisplay(digits),price,drawDay:l.drawDay};
 }
 lotteryBuyRandom(ownerOrId,quantity=1){
  const o=typeof ownerOrId==='string'?this.getOwner(ownerOrId):ownerOrId;
  const requested=Math.max(0,Math.trunc(Number(quantity)||0));
  const affordable=o&&!o.bankrupt&&!o.bankForeclosure?Math.floor(o.cash/(CFG.lotteryTicketPriceBD||10)):0;
  const wanted=Math.min(requested,affordable,1000000-this.lottery.usedNumbers.size);
  if(!wanted)return {ok:false,reason:'Không đủ tiền mặt hoặc đã hết số chưa bán.',count:0};
  const picked=[];
  for(let j=0;j<wanted;j++){
   let n=this.rng.int(0,999999),tries=0;
   while(this.lottery.usedNumbers.has(n)&&tries++<30)n=this.rng.int(0,999999);
   if(this.lottery.usedNumbers.has(n)){while(this.lottery.usedNumbers.has(n))n=(n+1)%1000000;}
   const result=this.lotteryPurchase(o,this.lotteryFormat(n));
   if(result.ok)picked.push(result.number);
  }
  return {ok:picked.length>0,count:picked.length,numbers:picked,price:round(picked.length*(CFG.lotteryTicketPriceBD||10))};
 }
 lotteryNpcPurchases(){
  const available=this.owners.filter(o=>!o.isUser&&!o.bankrupt&&!o.bankForeclosure);
  let buyers=0,tickets=0;
  for(const o of available){
   if(!this.rng.chance(CFG.lotteryNpcBuyChance??.5))continue;
   const qty=this.rng.int(CFG.lotteryNpcMinTickets||1,CFG.lotteryNpcMaxTickets||20);
   const purchased=this.lotteryBuyRandom(o,qty);
   if(purchased.ok){buyers++;tickets+=purchased.count;}
  }
  this.lottery.lastNpcBuyers=buyers;this.lottery.lastNpcTickets=tickets;
 }
 lotteryDrawAndRollOver(){
  const l=this.lottery;
  const draw=this.rng.int(0,999999),winner=this.lotteryFormat(draw),counts={1:0,2:0,3:0};
  const records=[];
  for(const ticket of l.tickets){
   const matches=this.lotteryMatchBalls(ticket.number,draw);
   if(matches)counts[matches]++;
   records.push({ownerId:ticket.ownerId,number:this.lotteryFormat(ticket.number),matches,payout:0});
  }
  const payouts={1:0,2:0,3:0};
  for(const k of [3,2,1])if(counts[k]>0){payouts[k]=l.pools[k];l.pools[k]=0;}
  const splits={};for(const k of [3,2,1])splits[k]=counts[k]?round(payouts[k]/counts[k]):0;
  // Last ticket in each tier receives the cent remainder. Total payout equals
  // released prize pools; unclaimed pools roll over without creating BD.
  const allocated={3:0,2:0,1:0},paidIndex={3:0,2:0,1:0};
  let actuallyPaid=0;
  for(const r of records){
   if(r.matches){
    const k=r.matches;paidIndex[k]++;
    r.payout=paidIndex[k]===counts[k]?round(payouts[k]-allocated[k]):splits[k];
    allocated[k]=round(allocated[k]+r.payout);
    const owner=this.getOwner(r.ownerId);
    if(owner){owner.cash=round(owner.cash+r.payout);owner.lotteryWins=(owner.lotteryWins||0)+1;owner.lotteryPayoutBD=round((owner.lotteryPayoutBD||0)+r.payout);}
    actuallyPaid=round(actuallyPaid+r.payout);
   }
  }
  for(const k of [1,2,3]){
   l.winCountTotal[k]+=counts[k];l.paidByTier[k]=round(l.paidByTier[k]+payouts[k]);
  }
  l.treasuryCash=round(l.treasuryCash-actuallyPaid);l.paidTotal=round(l.paidTotal+actuallyPaid);l.drawCount++;
  const audit={day:this.day,number:winner,tickets:l.tickets.length,revenue:l.revenueToday,counts,payouts,totalPaid:actuallyPaid,
   poolsAfter:{...l.pools},treasuryCash:l.treasuryCash};
  l.lastDraw=audit;prependHistory(l.recentDraws,audit);
  l.lastUserResult=records.filter(x=>x.ownerId==='user').slice(-HISTORY_LIMIT);
  l.lastAuditDelta=round(l.revenueTotal-l.paidTotal-l.remittedToGovernmentBD-l.treasuryCash);
  if(counts[3]||counts[2])this.log(`Xổ số ngày ${this.day}: ${this.lotteryDisplay(winner)}, giải 3 Ball ${counts[3]} vé, giải 2 Ball ${counts[2]} vé.`,'event');
  l.drawDay=this.day+1;l.tickets=[];l.usedNumbers=new Set();l.userTicketsToday=0;l.ticketsSoldToday=0;l.revenueToday=0;l.npcTicketsOffered=true;
 }
 lotteryAudit(){
  const l=this.lottery;
  return {drawDay:l.drawDay,ticketPrice:CFG.lotteryTicketPriceBD,ticketsToday:l.ticketsSoldToday,revenueToday:l.revenueToday,
   ticketsTotal:l.ticketsSoldTotal,revenueTotal:l.revenueTotal,paidTotal:l.paidTotal,treasuryCash:l.treasuryCash,remittedToGovernmentBD:l.remittedToGovernmentBD,
   reservedPools:round(l.pools[3]+l.pools[2]+l.pools[1]),pools:{...l.pools},paidByTier:{...l.paidByTier},wins:{...l.winCountTotal},
   drawCount:l.drawCount,lastDraw:l.lastDraw,draws:l.recentDraws,userTickets:l.tickets.filter(t=>t.ownerId==='user').map(t=>this.lotteryFormat(t.number)),
   lastUserResult:l.lastUserResult,npcBuyers:l.lastNpcBuyers||0,npcTickets:l.lastNpcTickets||0,
   deficit:round(Math.max(0,-l.treasuryCash)),unrestrictedCash:round(l.treasuryCash-(l.pools[3]+l.pools[2]+l.pools[1])),
   check:round(l.revenueTotal-l.paidTotal-l.remittedToGovernmentBD-l.treasuryCash)};
 }
 onNewDay(){
  this.lotteryDrawAndRollOver();
  // Fresh daily reporting: each completed game day writes one disposable aggregate per character.
  for(const owner of this.owners){owner.businessProfitDayBD=0;owner.businessProfitReportDay=this.day;}
  const prior=this.population;
  this.currentDailyGrowthRate=this.nextPopulationRate();
  this.populationPrecise=clamp(this.populationPrecise*(1+this.currentDailyGrowthRate),CFG.populationMinimum??10000,CFG.populationComfortCap??1000000);
  this.population=Math.floor(this.populationPrecise);
  this.consumerSpentTodayBD=0;
  this.consumerBudgetTodayBD=round(this.population*CFG.consumerBudgetBDPerResidentPerGameDay);
  this.prevDailyRevenue=this.totalRevenue;
  this.processingSpent=0;
  this.housingAllocation=round(Math.max(0,Math.min(this.consumerBudgetTodayBD*.05,this.population*50-this.housingReserve)));
  this.housingReserve=round(this.housingReserve+this.housingAllocation);
  const daily=round(this.consumerBudgetTodayBD*.08);
  this.processingAllocation=Math.max(0,round(Math.min(daily,daily*30-this.processingReserve)));
  this.processingReserve=round(this.processingReserve+this.processingAllocation);
  this.issueFactoryTenders();
  for(const p of this.properties){if((p.sold&&!p.soldToResident)||p.status!=='active'||p.kind==='land'||this.getOwner(p.ownerId)?.bankrupt)continue;
   if(p.kind==='agriculture')continue;
   if(p.statePlant&&!this.chargePlantRent(p))continue;
   if(!this.prepareDailyOperation(p)){this.settleProfitAndStatus(p);continue;}
   this.dailyWages(p);
   if(p.status!=='active'){this.settleProfitAndStatus(p);continue;}
   if(p.kind==='industry'){p.paidStaff=p.staff;p.paidShiftDay=this.day;p.usedCapacity=0;this.processIndustry(p);this.settleProfitAndStatus(p);continue;}
   if(p.kind==='realestate'){this.settleProfitAndStatus(p);continue;}
   this.settleProfitAndStatus(p);
  }
  for(const p of this.properties)if(p.kind==='agriculture'&&!p.sold&&p.status==='active'){this.processAgriculture(p);this.settleProfitAndStatus(p);}
  this.settleMicroStallsDay();
  this.cryptoLaunchAvailable();
  this.settleCashShortfall();
  if(this.day%(CFG.bankRepaymentGameDays||10)===0)this.bankMonthlySettlement();
  this.bankMaturitySettlement();
  this.bankLiquidateExpiredForeclosures();
  for(const owner of this.owners)if(owner.bankForeclosure&&!owner.bankrupt)this.bankCheckInsolvency(owner);
  // Sổ ngân hàng chỉ giữ các khoản còn gốc; tổng lãi/gốc đã trả nằm ở bộ đếm tích lũy.
  for(const o of this.owners){if(o.bankLoans.length>0)o.bankLoans=o.bankLoans.filter(l=>l.principal>.005);}
  if(this.day%CFG.businessReviewEveryDays===0)this.reviewOwners();
  this.lotteryNpcPurchases();
  this.reviewDailyNpcInvestment();

  this.checkZeroCapitalBankruptcy();
  if(this.day%(CFG.governmentUpgradeEveryGameDays||12)===0)this.governmentUpgradeCycle();
  this.groupsDirty=true;
  this.lastMarketBySector=this.marketBySector.map(x=>({...x}));
  this.recentSectorDays.push(this.lastMarketBySector);if(this.recentSectorDays.length>7)this.recentSectorDays.shift();
  this.recordSectorTrend();
  this.marketBySector=SC.map(()=>({orders:0,userOrders:0,salesBD:0}));
  if(this.day%5===0||this.day<=3)this.takeSnapshot();
  if(prior!==this.population&&(this.day===1||this.day%30===0))this.log('Dân số đạt '+this.population.toLocaleString('vi-VN')+' người; mật độ '+this.density().toFixed(3)+' người/ô.','info');
 }
 reviewOwners(){
  for(let oi=0;oi<this.owners.length;oi++){
   const owner=this.owners[oi];
   if(owner.bankrupt||owner.bankForeclosure||(owner.isUser&&!owner.auto))continue;
   owner.decisions++;
   // Investment loans are drawn only inside a committed project, never before selection.
   if(owner.isUser&&owner.auto){
    for(const idx of owner.lots){const p=this.properties[idx];if(p&&p.ownerId===owner.id&&p.status==='paused')this.tryResumeBusiness(p);}
    if(this.rng.chance(.05)){
     const unopened=SC.filter(s=>!owner.licenses.includes(s.id));
     if(unopened.length){const s=this.rng.choose(unopened);if(owner.cash>=s.licenseCostBD+owner.initialCapital*.20){owner.cash=round(owner.cash-s.licenseCostBD);owner.licenses.push(s.id);}}
    }
    this.npcImprovePortfolio(owner);
    if(owner.licenses.length&&this.rng.chance(.15)){const s=this.getSector(this.rng.choose(owner.licenses));const res=this.buy(owner,s.id);if(res.ok)this.log(`${owner.name} mua ô (${res.property.x}, ${res.property.y}), mở ${s.name}.`,'ai');}
   }
   let cycleNet=0;
   for(const propertyIdx of [...owner.lots]){const p=this.properties[propertyIdx];if(!p||p.ownerId!==owner.id||(p.sold&&!p.soldToResident)||p.status==='for_sale')continue;
    const c=p.cycle,profit=round(c.revenue-c.cogs-c.wages-c.overhead-c.waste-(c.tax||0));
    p.lastCycleProfit=profit;p.profitTotal+=profit;cycleNet+=profit;
    if(profit<0)p.lossCycles++;else p.lossCycles=0;
    if(p.soldToResident){p.soldToResident=false;p.cycle=this.blankCycle();continue;}
    if(p.kind==='land'){p.cycle=this.blankCycle();continue;}
    if(p.kind==='industry'){
     const limit=p.level*10;
     if(profit<0&&p.staff>1&&this.rng.chance(.6))p.staff=Math.max(1,p.staff-1);
     else if(profit>0&&p.staff<limit&&this.rng.chance(.3))p.staff++;
    }else if(p.kind==='realestate'){
     // Long-cycle projects: no store shifts, inventory restocks or staffing.
    }else if(p.kind==='agriculture'){

    }else{
     if(profit<0){
      if(p.staff>1&&this.rng.chance(.50)){p.staff--;this.groupsDirty=true;}
      // Close unprofitable shifts, at least one stays open.
      if(p.shifts.filter(Boolean).length>1){let worst=-1,worstProfit=Infinity;
       for(let j=0;j<5;j++)if(p.shifts[j]){
        const q=c.shiftRevenue[j]-c.shiftWages[j];if(q<worstProfit){worstProfit=q;worst=j;}
       }
       if(worst>=0&&worstProfit<0&&this.rng.chance(.48)){p.shifts[worst]=false;this.groupsDirty=true;}
      }
     }else if(profit>0){
      if(p.staff<p.level*2&&this.rng.chance(.26)){p.staff++;this.groupsDirty=true;}
      if(p.shifts.some(x=>!x)&&this.rng.chance(.15)){let idx=p.shifts.findIndex(x=>!x);p.shifts[idx]=true;this.groupsDirty=true;}
     }
     if(p.kind!=='service'){
      // Inventories are adjusted from real quantities sold in the last 3 game days.
      for(let i=0;i<15;i++){
       const n=c.skuSales[i],target=p.targets[i];
       if(n>=Math.max(2,target*1.5))p.targets[i]=Math.min(CFG.retailStockTargetCapPerSku??5000,target+2);
       else if(n===0&&target>1)p.targets[i]=Math.max(1,target-1);
       else if(n>0&&n<target/3&&target>2)p.targets[i]--;
      }
     }
     // Daily six-day loss streak already starts a listing; never mint liquidation cash.
    }
    p.cycle=this.blankCycle();
   }
   owner.lastCycleProfit=round(cycleNet);
   if(owner.cash<0)this.settleCashShortfall();
  }
 }
 cryptoOperatingReserve(owner){
  const reserveRatio=Math.max(0,Number(CFG.cryptoMinCashReserveRatio??.12));
  let operating=0;
  for(const id of owner.lots){
   const p=this.properties[id];if(!p||p.ownerId!==owner.id||p.sold||p.status!=='active'||p.kind==='land')continue;
   const c=p.cycle||this.blankCycle();
   operating+=Math.max(0,(c.wages||0)+(c.overhead||0)+(c.cogs||0))/Math.max(1,CFG.businessReviewEveryDays);
  }
  return round(Math.max(CFG.botExpansionMinCashReserveBD??1000,owner.startingFundsBD*reserveRatio,
   operating*(CFG.cryptoOperatingReserveDays??5)+
   this.bankExpectedMonthlyInterest(owner)+owner.bankInterestDue+owner.bankDebt*(CFG.bankMonthlyPrincipalRatio??.05)));
 }
 liquidate(p,reason){return this.listProperty(p,reason);}
 emergencySell(o){for(const ix of o.lots){const p=this.properties[ix];if(p&&!p.sold&&p.status==='active'&&p.kind!=='agriculture')this.listProperty(p,'thiếu thanh khoản');}}
 setUserAuto(v){this.user().auto=!!v;}
 resumeUserBusiness(id){
  const p=this.properties.find(p=>p.id===Number(id));
  if(!p||p.ownerId!=='user')return false;
  return this.tryResumeBusiness(p);
 }
 setStoreStaff(id,delta){const p=this.properties.find(p=>p.id===Number(id));if(!p||p.ownerId!=='user'||p.kind==='agriculture')return false;
  if(p.status!=='active')return false;
  p.staff=clamp(p.staff+delta,1,p.level*(p.kind==='industry'?10:2));this.groupsDirty=true;return true;
 }
 toggleShift(id,idx){const p=this.properties.find(p=>p.id===Number(id));if(!p||p.ownerId!=='user'||['agriculture','industry','realestate'].includes(p.kind)||idx<0||idx>4)return false;
  if(p.status!=='active')return false;
  if(p.shifts[idx]&&p.shifts.filter(Boolean).length<=1)return false;
  p.shifts[idx]=!p.shifts[idx];this.groupsDirty=true;return true;
 }
 buyVacantForUser(landType,tileIndex=null){return this.buyVacantLand('user',landType,tileIndex);}
 buildVacantForUser(propertyId,sectorId){return this.buildOnVacantLand('user',propertyId,sectorId);}
 buyForUser(sectorId,tileIndex=null){const result=this.buy(this.user(),sectorId,tileIndex);
  if(result.ok)this.log(`Bạn mua ô (${result.property.x}, ${result.property.y}) và mở ${this.getSector(sectorId).name}.`,'user');return result;
 }
 getLeaderboard(){return this.owners.map(o=>{
    const lvCounts=[0,0,0,0,0];let vacantLots=0;
    let realEstate=0,business=0;
    for(const i of o.lots){
     const p=this.properties[i];if(!p||p.sold)continue;
     realEstate+=this.propertyValue(p); // land + building, without double counting construction
     business+=this.inventoryValue(p); // stock / crop work in progress, not the building again
     if(p.kind==='land')vacantLots++;
     if(p.kind!=='agriculture'&&p.kind!=='land')lvCounts[Math.max(0,Math.min(4,(p.level||1)-1))]++;
    }
    const crypto=this.cryptoLiquidValue(o),cryptoSpot=this.cryptoValue(o),cashEquivalent=round(o.cash+crypto);
    realEstate=round(realEstate);business=round(business+this.microInventoryValue(o.microStall));
    return {id:o.id,name:o.name,user:o.isUser,cash:round(o.cash),assets:round(cashEquivalent+realEstate+business),realEstate,business,crypto,cryptoSpot,cashEquivalent,investedRatio:(cashEquivalent+realEstate+business)>0?(realEstate+business+crypto)/(cashEquivalent+realEstate+business):0,investmentDecision:o.investmentDecision??null,debt:round(o.liabilities+o.bankDebt+o.bankInterestDue),bankDebt:round(o.bankDebt),bankInterestDue:round(o.bankInterestDue),netAfterDebt:round(cashEquivalent+realEstate+business-o.liabilities-o.bankDebt-o.bankInterestDue),bankrupt:o.bankrupt,ownerType:o.ownerType||'company',microStall:o.microStall?.status==='active',properties:o.lots.filter(i=>!this.properties[i].sold).length,vacantLots,lvCounts,upgradedBuildings:lvCounts.slice(1).reduce((a,b)=>a+b,0),licenses:o.licenses.length,cycleProfit:o.lastCycleProfit,businessProfitDayBD:round(o.businessProfitDayBD||0),businessProfitReportDay:o.businessProfitReportDay??0,joinedDay:o.joinedDay||0,starting:o.initialCapital};
  }).sort((a,b)=>b.assets-a.assets||b.netAfterDebt-a.netAfterDebt).map((o,i)=>({...o,rank:i+1}));}
 getMarketShares(){return SC.map((s,i)=>({id:s.id,name:s.name,kind:s.kind,...this.lastMarketBySector[i],share:this.lastMarketBySector[i].orders?this.lastMarketBySector[i].userOrders/this.lastMarketBySector[i].orders*100:0}));}
 getUserStores(){return this.user().lots.map(i=>this.properties[i]).filter(p=>!p.sold);}
 takeSnapshot(){const boards=this.getLeaderboard(),player=boards.find(o=>o.user);
  const probe=this.landReferenceTile;const v=probe==null?0:this.tilePrice(probe).price;
  appendHistory(this.history,{day:this.day,pop:this.population,assets:player.assets,cash:player.cash,rank:player.rank,stores:player.properties,worldRevenue:this.totalRevenue,density:this.density(),landPrice:v,wageFactor:this.densityWageMultiplier(),tax:this.totalTaxCollected,forSale:this.getListings().length});
 }
 exportSnapshot(){
  // Current-state snapshot only, no detailed sales ledger/history for each shop.
  return JSON.stringify({format:'NPC_ECONOMY_SNAPSHOT_70',housingReserve:this.housingReserve,housingAllocation:this.housingAllocation,processingReserve:this.processingReserve,processingAllocation:this.processingAllocation,processingSpent:this.processingSpent,processingPaid:this.processingPaid,agriTradeBD:this.agriTradeBD,crypto:this.crypto,lottery:{...this.lottery,usedNumbers:undefined},government:this.government,landLevels:Array.from(this.landGrid.levels),publicLandLevelCounts:[...this.publicLevelCounts],bankSeizedProperties:this.bankSeizedProperties,bankCollateralDebtOffsetBD:this.bankCollateralDebtOffsetBD,bankAuctionProceedsBD:this.bankAuctionProceedsBD,storeRetailSalesTotalUnits:this.storeRetailSalesTotalUnits,npcInitialLoansBD:this.npcInitialLoansBD,startMode:this.startMode,cashStartPending:this.cashStartPending,npcCount:this.npcCount,initialNpcCount:this.initialNpcCount,npcNames:this.npcNames,userTopups:this.userTopups,userTopupTotalBD:this.userTopupTotalBD,userTopupCount:this.userTopupCount,npcCapitalsBD:this.npcCapitalsBD,taxCollected:this.totalTaxCollected,bankTotalLoanIssued:this.bankTotalLoanIssued,bankTotalInterestCollected:this.bankTotalInterestCollected,bankTotalPrincipalCollected:this.bankTotalPrincipalCollected,bankBadDebt:this.bankBadDebt,bankBankruptcies:this.bankBankruptcies,consumerBudgetTodayBD:this.consumerBudgetTodayBD,consumerSpentTodayBD:this.consumerSpentTodayBD,consumerSpentTotalBD:this.consumerSpentTotalBD,externalPayoutTotalBD:this.externalPayoutTotalBD,factoryTendersToday:this.factoryTendersToday,factoryTendersAwardedToday:this.factoryTendersAwardedToday,factoryTendersOfferedTotal:this.factoryTendersOfferedTotal,factoryTendersAwardedTotal:this.factoryTendersAwardedTotal,factoryLastDailyOffers:this.factoryLastDailyOffers,factoryOpenOrders:this.factoryOpenOrders,factoryOrdersExpiredTotal:this.factoryOrdersExpiredTotal,factoryTenderDiagnostics:this.factoryTenderDiagnostics,maxPendingFactoryOrders:CFG.maxPendingFactoryOrders,unlistedOffersProposed:this.unlistedOffersProposed,unlistedOffersAccepted:this.unlistedOffersAccepted,unlistedOffersRejected:this.unlistedOffersRejected,closedCount:this.closedCount,listingsSold:this.listingsSold,listingCount:this.getListings().length,density:this.density(),growthRate:this.currentDailyGrowthRate,levelHistogram:this.landGrid.levelHistogram(this.day,CFG),realTimeDays:this.realTimeDays(),populationPrecise:this.populationPrecise,seed:this.seed,landPricingVNDPerM2ByLevel:CFG.landBaseVNDPerM2ByLevel,landTileAreaM2:CFG.landTileAreaM2,landConfig:this.landConfig,landSummary:this.landGrid.getSummary(),day:this.day,phase:this.phase,population:this.population,owners:this.owners,properties:this.properties,slotUsed:this.slotUsed,market:this.marketBySector,recentSectorDays:this.recentSectorDays,sectorActivity:this.getSectorActivity(),history:this.history,sectorTrendHistory:this.sectorTrendHistory},null,2);
 }
}
root.EconomySim=EconomySim;
root.resolveNpcNames=resolveNpcNames;
})(typeof window==='undefined'?globalThis:window);
