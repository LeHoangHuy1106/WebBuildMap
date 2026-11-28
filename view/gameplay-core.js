'use strict';

// Timing and action prices for the local playtest. Catalog and market rules come from Simulator v64.
const PLAY_ECONOMY = Object.freeze({
 startingLoanMax: 50000, dailyCoin: 30,
 coinCost: Object.freeze({license: 3, land: 5, build: 5, listing: 5, reclaim: 5})
});

function createPlayEconomy(profile, layout, {bankLoanTermGameDays,legacyLandScarcity}={}) {
 const world = new window.EconomySim({
  landGrid:{width:Math.max(20,layout.width),height:Math.max(20,layout.height)},
  seed:window.ECON_CONFIG.gameSeed ?? profile.seed,bankLoanTermGameDays,legacyLandScarcity
 });
 const player = world.user();
 Object.assign(player, {name: profile.name, cash: 0, initialCapital: 0, startingFundsBD: 0, auto: false});
 // The premium action wallet is independent of the simulator's legacy trading instruments.
 world.history.length = 0;

 const bankruptcy = world.checkZeroCapitalBankruptcy.bind(world);
 world.checkZeroCapitalBankruptcy = () => {
  const waiting = player.cash === 0 && !player.bankDebt && !player.lots.length;
  if (waiting) player.bankrupt = true;
  try { bankruptcy(); } finally { if (waiting) player.bankrupt = false; }
 };
 return {world, player, coin: PLAY_ECONOMY.dailyCoin, funding: '', ticks: 0};
}

function playAdvance(run, phases) {
 const previousDay = run.world.day;
 run.world.advancePhases(phases);
 run.ticks += phases;
 run.coin += (run.world.day - previousDay) * PLAY_ECONOMY.dailyCoin;
}

function playCryptoQuote(world,player,index,buying,amount,withVAT=true) {
 const quote=buying?world.cryptoBuyQuote(player,index,amount):world.cryptoSellQuote(player,index,amount);
 if(!quote.ok)return quote;
 const tax=withVAT?world.invoice(quote.bd).tax:0;
 const settlement=Math.round((quote.bd+(buying?tax:-tax))*100)/100;
 if(buying&&settlement>player.cash)return {ok:false,reason:'Không đủ tiền để thanh toán cả VAT.'};
 return {...quote,tax,settlement};
}

function playCommand(run, action, ...args) {
 const {world, player} = run;
 const [first, second, third] = args;
 const fail = reason => ({ok: false, reason});
 const charge = PLAY_ECONOMY.coinCost[action] || 0;
 if (run.coin < charge) return fail('Bạn chưa đủ Coin.');
 const sector = window.ECON_CONFIG.sectors.find(item => item.id === first);
 const property = id => world.getUserStores().find(item => item.id === Number(id));
 let result;
 switch (action) {
  case 'funding':
   if (run.funding === 'loan' || run.funding && first !== 'loan') return fail('Bạn đã chọn cách khởi nghiệp.');
   if (first === 'earn') { run.funding = first; world.takeSnapshot(); return {ok: true}; }
   if (first !== 'loan' || !Number.isInteger(second) || second < 1 || second > PLAY_ECONOMY.startingLoanMax) return fail('Nhập số tiền trong hạn mức vay khởi đầu.');
   world.newBankLoan(player, second, 'startup');
   player.cash = second;
   player.bankLoanIssued += second;
   world.bankTotalLoanIssued += second;
   world.log(`${player.name} nhận vốn vay khởi đầu ${second} BD.`, 'user');
   run.funding = first;
   if (!run.ticks) world.history.length = 0;
   world.takeSnapshot();
   return {ok: true, amount: second};
  case 'borrow': result = world.bankBorrow('user', Number(first), {type: second,collateralIds:third??undefined}); break;
  case 'settleContract': result=world.bankSettleContract(player,first,second);break;
  case 'payInstallmentEarly': result=world.bankPayInstallmentEarly(player,first,second,third);break;
  case 'repay': result = world.bankRepay('user', Number(first)); break;
  case 'license':
   if (!sector || player.licenses.includes(sector.id)) return fail('Ngành này đã có giấy phép hoặc không còn trong danh mục.');
   if (player.cash < sector.licenseCostBD) return fail('Thiếu tiền để trả phí đăng ký ngành.');
   player.cash = Math.round((player.cash - sector.licenseCostBD) * 100) / 100;
   player.licenses.push(sector.id);
   world.log(`Đã đăng ký ngành ${sector.name}.`, 'user');
   result = {ok: true};
   break;
  case 'land': result = world.buyVacantForUser(first, second ?? null); break;
  case 'build':
   if (!player.licenses.includes(second)) return fail('Hãy đăng ký ngành trước khi xây cơ sở.');
   result = world.buildVacantForUser(Number(first), second); break;
  case 'listing': {
   const item = world.getListings().find(entry => entry.id === Number(first));
   if (!item) return fail('Tin rao đã hết hiệu lực.');
   if (item.kind !== 'land' && !player.licenses.includes(item.sectorId)) return fail('Cần giấy phép ngành của cơ sở trước khi mua.');
   result = world.buyListing('user', item.id); break;
  }
  case 'list': {
   const lot = property(first), price = Number(second);
   if (!lot || lot.statePlant || !Number.isFinite(price) || price <= 0) return fail('Chọn tài sản của bạn và nhập giá bán hợp lệ.');
   if(world.bankPropertyPledged(player,lot.id))return fail('Tài sản đang thế chấp.');
   if (lot.status !== 'for_sale' && !world.listProperty(lot, 'Người chơi rao bán')) return fail('Tài sản chưa thể rao bán.');
   result = world.setListingPrice('user', lot.id, price); break;
  }
  case 'staff': result = {ok: Boolean(world.setStoreStaff(first, Number(second)))}; break;
  case 'shift': result = {ok: world.toggleShift(first, Number(second))}; break;
  case 'resume': result = {ok: world.resumeUserBusiness(first)}; break;
  case 'restock': {
   const lot = property(first), productIndex = Number(second), count = Number(third);
   const product = window.ECON_CONFIG.sectors.find(item => item.id === lot?.sectorId)?.products[productIndex];
   if (!lot || !['retail','food'].includes(lot.kind) || lot.status !== 'active' || !product ||
       !Number.isInteger(count) || count < 1 || count > 5000) return fail('Chọn mặt hàng đang bán và số lượng từ 1 đến 5,000.');
   const bill = world.invoice(count * product.costBD);
   if (player.cash < bill.total) return fail('Không đủ tiền để nhập hàng.');
   player.cash = Math.round((player.cash - bill.total) * 100) / 100;
   lot.stock[productIndex] += count;
   world.collectTax(bill.tax);
   lot.cycle.overhead += bill.tax;
   lot.dayExpenses += bill.tax;
   world.log(`Đã nhập ${count} ${product.name} cho cơ sở #${lot.id}.`, 'user');
   result = {ok:true};
   break;
  }
  case 'upgrade': result = world.upgradeBuilding('user', Number(first)); break;
  case 'cryptoOpen': return {ok:world.openCryptoMarket(Number(first))};
  case 'cryptoBuy':
  case 'cryptoSell': {
   const index = world.crypto.pools.findIndex(pool=>pool.ticker===first);
   if(index<0) return fail('Mã tiền số không hợp lệ.');
   const buying = action==='cryptoBuy';
   const quote=playCryptoQuote(world,player,index,buying,second,args[3]===true);
   if(!quote.ok) return quote;
   const received = buying ? quote.qty : quote.bd;
   if (!Number.isFinite(third) || third<=0 || received+1e-10<third) return fail('Giá đã thay đổi. Hãy xem lại lệnh.');
   result = buying ? world.cryptoBuy(player,index,second) : world.cryptoSell(player,index,second);
   if(result.ok&&quote.tax>0){
    player.cash=Math.round((player.cash-quote.tax)*100)/100;
    world.collectTax(quote.tax);
    if(buying)player.cryptoCostBD[index]=Math.round((player.cryptoCostBD[index]+quote.tax)*100)/100;
    else player.cryptoRealizedBD=Math.round((player.cryptoRealizedBD-quote.tax)*100)/100;
    const trade=world.crypto.userTrades.at(-1);
    trade.taxBD=quote.tax;trade.settlementBD=quote.settlement;
   }
   break;
  }
  case 'lottery': result = world.lotteryPurchase('user', first); break;
  case 'randomTicket': result = world.lotteryBuyRandom('user', Number(first)); break;
  default: return fail('Thao tác không hợp lệ.');
 }
 if (result?.ok) run.coin -= charge;
 return result || fail('Chưa thể thực hiện thao tác.');
}
