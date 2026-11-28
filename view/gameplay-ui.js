'use strict';

function openEconomyGameplay(character) {
 document.title = 'Khởi Nghiệp';
 const storage = window.wmPlayStorage;
 const layout = currentTownLayout();
 installTownGrid(layout);
 const baseKey = 'khoi-nghiep-v64/' + layout.key;
 const config = window.ECON_CONFIG;
 let fingerprint=2166136261;
 for(const ch of JSON.stringify(config,(key,value)=>key==='cryptoOpeningReserveRatio'?undefined:value)) fingerprint=Math.imul(fingerprint^ch.charCodeAt(0),16777619);
 const key=baseKey+'/'+(fingerprint>>>0).toString(36);
 const profileKey=baseKey+'/profile';
 const bd = new Intl.NumberFormat('vi-VN', {minimumFractionDigits:2,maximumFractionDigits:2,useGrouping:'always'});
 const money = value => bd.format(Number(value || 0)) + ' BD';
 const sectors = window.ECON_CONFIG.sectors;
 const referenceCatalog = window.KHOI_NGHIEP_CATALOG_V64;
 const kinds = {retail:'Bán lẻ',food:'Ăn uống',service:'Dịch vụ',realestate:'Nhà đất',agriculture:'Nông nghiệp',industry:'Sản xuất'};
 const states = {active:'Đang hoạt động',paused:'Tạm ngưng',for_sale:'Đang rao bán',bank_sale:'Ngân hàng thanh lý'};
 const el = (tag, text, cls) => {
  const node = document.createElement(tag);
  if (text != null) node.textContent = text;
  if (cls) node.className = cls;
  return node;
 };
 const button = (text, action, cls) => {
  const node = el('button', text, cls);
  node.type = 'button';
  node.onclick = action;
  return node;
 };
 const art = (id, cls = 'play-art') => Object.assign(el('img',null,cls),{
  src:'view/art/' + id + '.webp',alt:'',loading:'lazy',decoding:'async',draggable:false
 });
 const artLabel = (id, title, detail) => {
  const copy = el('div',null,'play-art-copy');
  copy.append(el('strong',title));
  if (detail) copy.append(el('small',detail));
  const row = el('div',null,'play-art-label');
  row.append(art(id),copy);
  return row;
 };
 const illustratedBox = (name, icon, description, ...children) => {
  const card = el('section',null,'play-box play-illustrated');
  card.append(artLabel(icon,name,description),...children);
  return card;
 };
 const group = (...children) => {
  const row = el('div', null, 'play-row');
  row.append(...children);
  return row;
 };
 const box = (title, ...children) => {
  const section = el('section', null, 'play-box');
  section.append(el('h3', title), ...children);
  return section;
 };
 const field = (label, input) => {const node = el('label', label); node.append(input); return node;};
 const input = (type, value, options = {}) => Object.assign(el('input'), {type, value, ...options});
 const select = entries => {
  const node = el('select');
  for (const [value, title] of entries) node.append(Object.assign(el('option', title), {value}));
  return node;
 };
 const table = (columns, rows) => {
  const node = el('table', null, 'play-table');
  const header = node.createTHead().insertRow();
  for (const title of columns) header.append(el('th', title));
  const body = node.createTBody();
  for (const row of rows) {
   const line = body.insertRow();
   for (const item of row) {
    const cell=line.insertCell();
    if(item instanceof HTMLElement)cell.append(item);
    else cell.textContent=item;
   }
  }
  return node;
 };
 const dialog = el('dialog', null, 'play-modal');
 const screen = el('div', null, 'play-phone-screen');
 const title = el('h2', 'Khởi Nghiệp');
 const back = button('‹', () => {
  if (localBack) localBack();
  else if (review) dismissReview();
  else if (tab === 'catalog') show('business');
  else show('launcher');
 }, 'play-phone-back');
 const close = button('×', () => dialog.close(), 'play-phone-close');
 back.setAttribute('aria-label', 'Về màn hình chính');
 close.setAttribute('aria-label', 'Đóng cửa sổ');
 const header = el('header'); header.append(back, title, close);
 const msg = el('div', '', 'play-message'), body = el('div', null, 'play-body');
 msg.setAttribute('role', 'status');
 dialog.setAttribute('aria-label', 'Khởi Nghiệp');
 screen.append(header, msg, body);
 dialog.append(screen);
 const hud = el('header', null, 'play-wallet');
 hud.setAttribute('aria-label', 'Số dư và ngày trong game');
 const cash = el('strong'), coins = el('strong'), clock = el('span', null, 'play-wallet-day');
 const walletItem = (kind, iconName, caption, value) => {
  const icon = art(iconName,'play-wallet-icon');
  const data = el('span', null, 'play-wallet-value');
  data.append(el('small', caption), value);
  const item = el('div', null, 'play-wallet-item ' + kind);
  item.append(icon, data);
  return item;
 };
 const simulationShortcut = button('▶ Giả lập Phase',()=>show('simulation'),'play-sim-shortcut');
 simulationShortcut.title='Chạy nhanh một số Phase trong Simulator v64';
 hud.append(walletItem('cash', 'bank', 'Tiền mặt', cash), walletItem('coins', 'coins', 'Coin', coins), clock, simulationShortcut);
 const launcher = button('', () => show('launcher'), 'play-phone-launch');
 launcher.setAttribute('aria-label', 'Menu game');
 launcher.title = 'Menu game';
 launcher.append(art('ledger'));
 hud.hidden = launcher.hidden = true;
 const dock = el("nav",null,"town-dock"); dock.hidden=true; dock.setAttribute("aria-label","Chức năng gameplay");
 const personalDock=el('nav',null,'town-personal-dock');
 personalDock.hidden=true;personalDock.setAttribute('aria-label','Cá nhân và tài sản');
 const mount = () => (document.fullscreenElement || document.body).append(hud, launcher, personalDock, dock, dialog);
 mount();
 document.addEventListener('fullscreenchange', () => {
  const reopen = dialog.open;
  if (reopen) dialog.close();
  mount();
  if (reopen) dialog.showModal();
 });

 let previousProfile=false, simulationBusy=false;
 let save, run, tab, live = () => {}, timer, stale = false, review = null, localBack = null;
 try {
  save = JSON.parse(storage?.getItem(key) || 'null');
  if(!save){
   const previous=JSON.parse(storage?.getItem(profileKey)||'null') ?? JSON.parse(storage?.getItem(baseKey)||'null')?.profile;
   if(previous){save={profile:previous,ticks:0,commands:[]};previousProfile=true;}
  }
 } catch { save = null; }
 const status = (text, isError = false) => {msg.textContent = text;msg.classList.toggle('is-error', isError);};
 const persist = () => {
  try { if (!storage) throw Error(); storage.setItem(key, JSON.stringify(save)); storage.setItem(profileKey,JSON.stringify(save.profile)); }
  catch { status('Không ghi được bản lưu trên thiết bị này.'); }
 };
 const update = () => {
  if (!run) return;
  cash.textContent = money(run.player.cash);
  coins.textContent = run.coin.toLocaleString('vi-VN');
  const gameTime = clockText(window.playWorldMinute?.() ?? 0);
  clock.textContent = stale ? 'Đang mở ở tab khác' : 'Ngày ' + (run.world.day + 1) + ' · ' + gameTime;
  simulationShortcut.disabled = stale || simulationBusy;
  if(dialog.open) live();
 };
 const phaseMilliseconds = config.phaseRealSeconds * 1000;
 const elapsed = () => Math.max(0, Date.now() - save.clockAt);
 const startClock = () => {
  clearInterval(timer);
  if (!run.funding || stale) return;
  const launch=run.world.cryptoLaunchPlan();
  if(launch && config.cryptoOpeningReserveRatio>0 && !save.commands.some(([,action])=>action==='cryptoOpen')){
   // Journal the opening so existing orders and NPC decisions replay in their original sequence.
   const capital=Math.max(0,Math.ceil((Math.max(launch.minimum,launch.desired*config.cryptoOpeningReserveRatio)-launch.available)*100)/100);
   playCommand(run,'cryptoOpen',capital);
   save.commands.push([run.ticks,'cryptoOpen',capital]);persist();
  }
  if (!Number.isFinite(save.clockAt) || !Number.isFinite(save.clockBase)) {
   save.clockAt=Date.now();save.clockBase=run.ticks;persist();
  }
  window.playWorldMinute = () => 1440 * ((save.clockBase + elapsed()/phaseMilliseconds) % config.phasesPerGameDay) / config.phasesPerGameDay;
  const sync = () => {
   if (stale || simulationBusy || document.hidden) return;
   const due = save.clockBase + Math.floor(elapsed()/phaseMilliseconds) - run.ticks;
   if (due > 0) {
    playAdvance(run,Math.min(due,8));
    save.ticks=run.ticks;
    persist();
   }
   update();
  };
  sync();
  timer = setInterval(sync,1000);
 };
 window.addEventListener('storage', event => {
  if (event.key !== key || !run) return;
  stale = true; clearInterval(timer);
  clock.textContent = 'Hồ sơ đang mở ở tab khác';
  status('Tải lại tab này để đọc bản lưu mới nhất.');
 });
 const transact = (action, ...args) => {
  if (simulationBusy) {status('Đang chạy mô phỏng. Hãy chờ lượt này hoàn tất.'); return;}
  if (stale) {status('Tải lại tab này để tiếp tục.'); return;}
  const result = playCommand(run, action, ...args);
  save.commands.push([run.ticks, action, ...args]); persist();
  if(result?.ok&&tab==='bank'&&action==='borrow')bankSection='contracts';
  render();
  status(result?.ok ? receipts[action] || 'Đã thực hiện.' : result?.reason || 'Chưa thể thực hiện trong trạng thái hiện tại.', !result?.ok);
 };
 const actionButton = (label, action, ...args) => button(label, () => transact(action, ...args));
 const receipts = {
  cryptoBuy:'Đã khớp lệnh mua.',cryptoSell:'Đã khớp lệnh bán.',
  settleContract:'Đã tất toán hợp đồng.',
  settleContracts:'Đã tất toán toàn bộ hợp đồng vay.',
  list:'Đã lưu giá rao bán.',listing:'Đã mua bất động sản.',
  license:'Đã cấp giấy phép kinh doanh.',land:'Đất đã vào Tài sản.',build:'Đã mở cơ sở mới.',
  restock:'Hàng đã vào kho.',borrow:'Đã giải ngân khoản vay.',repay:'Đã ghi nhận khoản trả nợ.',
  rent:'Đã thuê xưởng.', seed:'Đã đăng ký lứa mới.',order:'Đã nhận đơn hàng.'
 };
 const show = page => {
  review = null;
  if(page==='crypto'){cryptoPage='market';cryptoOrderDraft=null;}
  if(page==='bank')bankSection=null;
  tab=page;status('');render();if(!dialog.open)dialog.showModal();update();
 };
 const dismissReview = () => {review = null;status('');render();};
 const confirmAction = (title, icon, subject, rows, action, ...args) => {
  review = {title,icon,subject,rows,action,submit:() => {review = null;if(tab==='crypto')cryptoOrderDraft=null;transact(action,...args);}};
  status('');render();
 };
 dialog.addEventListener('cancel', event => {
  if (localBack || review) {event.preventDefault(); (localBack || dismissReview)();}
  else if (!run?.funding) event.preventDefault();
 });
 dialog.addEventListener('close', () => {review = null;});

 const views = {
  profile: ['Cá nhân', 'profile', 'clay'], home: ['Tài khoản', 'ledger', 'moss'],
  bank: ['Ngân hàng', 'bank', 'jade'], business: ['Cửa hàng', 'shop', 'spice'],
  opponents:['Đối thủ','jobs','clay'],government:['Ngân khố','bank','jade'],crypto:['Tiền số','market','indigo'],assets: ['Bất động sản', 'deed', 'indigo'], supply: ['Nông sản', 'farm', 'leaf'],
  market: ['Thị trường', 'market', 'lake'], lottery: ['Vé số', 'ticket', 'berry'], coin: ['Coin', 'coins', 'honey'],
  jobs: ['Việc làm', 'jobs', 'plum'], settings: ['Cài đặt', 'settings', 'slate']
 };
 const personalPages=new Set(['profile','home','business','supply','coin','settings']);
 for (const [page,[label,icon]] of Object.entries(views)) {
  const item=button('',()=>show(page)); item.append(art(icon),el('span',label)); item.dataset.page=page;
  (personalPages.has(page)?personalDock:dock).append(item);
 }
 function renderLauncher() {
  const intro = el('div', null, 'play-phone-wallpaper');
  const tree = el('img'); tree.src = 'Asset/Sprites/Deco/Level_1/da-lang.png'; tree.alt = '';
  const cottage = el('img'); cottage.src = 'Asset/Sprites/Deco/Level_1/choi-ben.png'; cottage.alt = '';
  intro.append(tree,cottage,el('h3', run.player.name));
  const grid = el('div', null, 'play-app-grid');
  for (const [page, [label, iconName, color]] of Object.entries(views)) {
   const item = button('', () => show(page), 'play-app');
   const icon = el('span', null, 'play-app-tile ' + color);
   icon.append(art(iconName));
   item.append(icon,el('span',label));
   if (page === 'profile') item.setAttribute('aria-label', label);
   grid.append(item);
  }
  body.append(intro,grid);
 }
 function render() {
  localBack = null;
  live = () => {};
  const bankPayment=review?.action==='settleContract'||review?.action==='settleContracts';
  const splitReceipt=bankPayment||review?.action==='cryptoBuy'||review?.action==='cryptoSell';
  body.replaceChildren(); body.scrollTop = 0;
  dialog.dataset.screen = review ? "review" : tab;
  dialog.classList.toggle('play-crypto-screen',tab==='crypto');
  dialog.classList.toggle('play-bank-screen',tab==='bank');
  dialog.classList.toggle('play-receipt-review',splitReceipt);
  dialog.classList.toggle('play-planning-map', !review && tab==='assets' && assetPage==='map');
  const ready = Boolean(run?.funding);
  dialog.classList.toggle('play-phone', ready);
  dialog.classList.toggle('play-launcher-screen', ready && tab === 'launcher');
  title.textContent = review?.title || (dialog.classList.contains('play-planning-map') ? planningMapName : tab === 'launcher' ? 'Khởi Nghiệp' : tab === 'catalog' ? 'Danh mục hàng hóa' : tab === 'simulation' ? 'Giả lập Phase' : tab === 'crypto' ? 'Sàn Tiền số' : views[tab]?.[0] || 'Hồ sơ nhân vật');
  close.hidden = hud.hidden = launcher.hidden = !ready;
  personalDock.hidden = dock.hidden = !ready;
  back.hidden = !ready || tab === 'launcher';
  back.setAttribute('aria-label',review || tab === 'catalog' ? 'Quay lại' : 'Về màn hình chính');
  if (review) {
   const reviewRows=splitReceipt?review.rows.slice(0,-1):review.rows;
   const breakdown = el('dl',null,'play-breakdown');
   for (const [label,value] of reviewRows) breakdown.append(el('dt',label),el('dd',value));
   const payment=splitReceipt||['land','build','listing'].includes(review.action);
   const actions=group(button('Quay lại',dismissReview),button('Xác nhận',review.submit,'play-primary'));
   if(payment){
    const receipt=el('article',null,'town-invoice');
    const receiptTitle=bankPayment?'Phiếu tất toán dự kiến':review.action==='cryptoSell'?'Phiếu bán dự kiến':'Hóa đơn dự kiến';
    receipt.append(el('small',(bankPayment?'NGÂN HÀNG KHỞI NGHIỆP':'KHỞI NGHIỆP')+' · NGÀY '+(run.world.day+1)),el('h3',receiptTitle),
     artLabel(review.icon,review.subject),breakdown);
    if(splitReceipt){
     receipt.classList.add('play-payment-receipt');
     const [label,amount]=review.rows.at(-1);
     const settlement=el('section',null,'play-payment-total');
     settlement.append(art(bankPayment?'bank':'coins'),el('h3',label),el('strong',amount),actions);
     const desk=el('div',null,'play-payment-desk');
     desk.append(receipt,settlement);body.append(desk);
    }else{
     receipt.append(actions);body.append(receipt);
    }
   }else body.append(illustratedBox(review.subject,review.icon,'',breakdown,actions));
   update();return;
  }
  if (!run) { renderSignup(); return; }
  if (!run.funding) {
   if (tab === 'profile') body.append(identityCard(),button('Tiếp tục chọn cách kiếm vốn', () => show('funding'), 'play-primary'));
   else renderFunding();
   update(); return;
  }
  const {world, player} = run;
  switch (tab) {
   case 'launcher': renderLauncher(); break;
   case 'simulation': renderSimulation(); break;
   case 'catalog': renderCatalog(); break;
   case 'profile': body.append(identityCard()); break;
   case 'bank': renderBank(world, player); break;
   case 'business': renderBusiness(world, player); break;
   case 'assets': renderAssets(world); break;
   case 'supply': renderSupply(world, player); break;
   case 'opponents': renderOpponents(world);break;
   case 'government': renderGovernment(world);break;
   case 'crypto': renderCrypto(world);break;
   case 'market': renderMarketReport(world); break;
   case 'lottery': renderLottery(world); break;
   case 'coin': {
    const amount = el('p');
    live = () => {amount.textContent = run.coin + ' Coin · +30 Coin mỗi ngày game';};
    body.append(illustratedBox('Ví Coin','coins','',amount, el('p', 'Đăng ký ngành 3 Coin · Mua đất hoặc cơ sở 5 Coin · Xây 5 Coin.'),
     el('small', 'Gói mua Coin và quảng cáo cần tích hợp dịch vụ trên thiết bị.')));
    break;
   }
   case 'settings':
    body.append(illustratedBox('Bản lưu trên thiết bị','settings','',el('p','Tiến độ được lưu trên trình duyệt này. Đồng hồ chạy khi View đang hiển thị.'),
     Object.assign(el('a','Mở Simulator v64'),{href:'view/economy-v64/index.html',target:'_blank',rel:'noopener'}),
     button('Tải bản lưu JSON',() => {
      const url = URL.createObjectURL(new Blob([JSON.stringify(save,null,2)],{type:'application/json'}));
      Object.assign(el('a'),{href:url,download:'khoi-nghiep-' + save.profile.id + '.json'}).click();
      setTimeout(() => URL.revokeObjectURL(url),1000);
     })));
    break;
   case 'jobs': body.append(illustratedBox('Tự kiếm vốn','jobs','',el('p', 'Các nghề sẽ mở khi có gameplay làm việc. Hiện có thể chọn khoản vay khởi đầu nếu chưa nhận.'),
    ...(run.funding === 'earn' && !player.bankLoanIssued ? [startingLoanForm()] : []))); break;
   case 'home': renderAccount(world,player); break;
  }
  update();
 }

 function renderAccount(world,player) {
  const summary=el('div',null,'account-summary');
  const metrics=[
   ['bank','Tiền khả dụng','Tiền mặt bạn có thể chi ngay.'],
   ['deed','Tổng tài sản','Tiền mặt và giá trị tài sản đang giữ.'],
   ['ledger','Tài sản ròng','Tổng tài sản sau khi trừ nợ.'],
   ['bank','Dư nợ','Các khoản còn phải trả.']
  ];
  const values=metrics.map(([icon,label,description])=>{
   const value=el('strong'), card=el('section',null,'account-stat');
   card.append(artLabel(icon,label),value,el('small',description));summary.append(card);
   return value;
  });
  const debtCard=values[3].parentElement;
  debtCard.classList.add('account-debt');
  const coins=el('strong',null,'account-property-count account-coin');
  const wallet=el('div',null,'account-wallet');
  wallet.append(coins);
  const sections=[['Tổng quan',el('section')],['Tài sản của bạn',box('Tài sản của bạn')],['Biểu đồ & nhật ký',el('section',null,'account-history')]];
  const tabs=el('div',null,'play-segments account-tabs');
  tabs.setAttribute('role','group');
  tabs.setAttribute('aria-label','Các mục tài khoản');
  const controls=sections.map(([label],index)=>button(label,()=>selectSection(index)));
  function selectSection(index){
   sections.forEach(([,panel],i)=>{panel.hidden=index!==i;controls[i].setAttribute('aria-pressed',String(index===i));});
  }
  tabs.append(...controls);
  body.append(summary,wallet,tabs,...sections.map(([,panel])=>panel));
  const overview=sections[0][1], portfolio=sections[1][1], history=sections[2][1];
  overview.className='play-box account-split';
  tracking(world,'cash','Biến động tài khoản','assets',history);
  const chart=live, journal=box('Nhật ký tài khoản');history.append(journal);
  selectSection(0);
  let renderedTick=-1;
  live=()=>{
   chart();
   if(renderedTick===run.ticks)return;
   renderedTick=run.ticks;
   const account=world.getLeaderboard().find(row=>row.user);
   [account.cash,account.assets,account.netAfterDebt,account.debt].forEach((amount,index)=>{values[index].textContent=money(amount);});
   debtCard.classList.toggle('has-debt',account.debt>0);
   coins.textContent='Coin · '+run.coin.toLocaleString('vi-VN');
   const properties=world.getUserStores().filter(lot=>!lot.statePlant);
   const lots=new Set(properties.filter(lot=>Number.isInteger(lot.tileIndex)).map(lot=>lot.tileIndex));
   const stores=properties.filter(lot=>lot.kind!=='land');
   const parts=[
    ['bank','Tiền mặt',money(account.cash),'Ngân hàng',()=>show('bank')],
    ['deed','Tổng số bất động sản',lots.size.toLocaleString('vi-VN'),'Định giá '+money(account.realEstate),()=>openAssetPage('mine')],
    ['shop','Tổng số cửa hàng',stores.length.toLocaleString('vi-VN'),'Cửa hàng của bạn',()=>{businessPage='stores';show('business');}],
    ['market','Tiền số',money(account.crypto),'Giá trị bán dự kiến',()=>show('crypto')]
   ];
   const breakdown=el('div',null,'account-breakdown');
   for(const [icon,label,value,detail,open] of parts){
    const card=button('',open,'account-asset-card');
    const arrow=el('span','›','account-asset-arrow');
    arrow.setAttribute('aria-hidden','true');
    card.append(artLabel(icon,label,detail),el('strong',value),arrow);
    breakdown.append(card);
   }
   overview.replaceChildren(el('h3','Cơ cấu tài sản'),breakdown);
   const positions=world.crypto.pools.flatMap((pool,index)=>player.cryptoHoldings[index]>0?
    [[pool.ticker,player.cryptoHoldings[index],world.cryptoSellQuote(player,index,player.cryptoHoldings[index]).bd]]:[]);
   portfolio.replaceChildren(el('h3','Bất động sản'),
    properties.length?table(['Tài sản','Tọa độ','Định giá'],properties.map(lot=>[
     world.getSector(lot.sectorId)?.name||'Đất trống','('+(lot.x+layout.minX)+', '+(lot.y+layout.minY)+')',money(world.propertyValue(lot))
    ])):el('p','Bạn chưa sở hữu đất hoặc công trình.'),
    ...(positions.length?[el('h3','Tiền số'),table(['Mã','Số lượng','Giá trị bán dự kiến'],positions.map(([ticker,quantity,value])=>[
     ticker,quantity.toLocaleString('vi-VN',{maximumFractionDigits:8}),money(value)
    ]))]:[]),group(button('Quản lý đất',()=>openAssetPage('mine')),button('Cửa hàng',()=>show('business'))));
   const logs=world.logs.filter(entry=>entry.type==='user'||entry.message.startsWith(player.name+' ')).slice(0,8);
   journal.replaceChildren(el('h3','Nhật ký tài khoản'),...(logs.length?logs.map(entry=>el('p',entry.message)):[el('p','Chưa có giao dịch.')]));
  };
 }

 function renderSimulation() {
  const summary=el('p'), progress=el('p');
  progress.setAttribute('role','status');
  const maximum=10000;
  const amount=input('number',1,{min:1,max:maximum,step:1,required:true});
  const presets=group(button('+1 Phase',()=>{amount.value='1';}),button('+10 Phase',()=>{amount.value='10';}),
   button('+1 ngày game',()=>{amount.value=String(config.phasesPerGameDay);}));
  const form=el('form',null,'play-box play-sim-panel');
  const submit=Object.assign(el('button','Chạy mô phỏng','play-primary'),{type:'submit'});
  form.append(artLabel('market','Simulator v64', '300 NPC · '+config.phasesPerGameDay.toLocaleString('vi-VN')+' Phase mỗi ngày game'),
   summary,presets,field('Số Phase cần chạy',amount),progress,submit);
  body.append(form);
  live=()=>{
   summary.textContent='Ngày '+(run.world.day+1)+' · Phase '+run.world.phase+'/'+config.phasesPerGameDay;
   submit.disabled=stale||simulationBusy;
  };
  form.onsubmit=async event=>{
   event.preventDefault();
   if(stale||simulationBusy||!amount.reportValidity())return;
   const count=amount.valueAsNumber;
   let done=0;
   simulationBusy=true;
   update();
   try {
    while(done<count&&!stale){
     const batch=Math.min(4,count-done);
     playAdvance(run,batch);
     save.clockBase+=batch;
     save.ticks=run.ticks;
     done+=batch;
     progress.textContent='Đã chạy '+done.toLocaleString('vi-VN')+' / '+count.toLocaleString('vi-VN')+' Phase';
     persist();
     update();
     if(done<count)await new Promise(resolve=>setTimeout(resolve,0));
    }
   } catch(error) {
    console.error(error);
    progress.textContent='Mô phỏng dừng ở '+done.toLocaleString('vi-VN')+' Phase.';
   } finally {
    simulationBusy=false;
    update();
   }
  };
 }

 function renderSignup() {
  const form = el('form', null, 'play-box');
  const name = input('text', '', {required: true, maxLength: 48, autocomplete: 'off'});
  const today = new Date(); const todayISO = new Date(today - today.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  const birth = input('date', '', {required: true, min: '1900-01-01', max: todayISO});
  form.append(artLabel('profile','Tạo hồ sơ nhân vật','Dùng tên và ngày sinh của nhân vật.'),
   field('Họ và tên nhân vật', name), field('Ngày sinh', birth),
   Object.assign(el('button', 'Tạo CCCD mô phỏng', 'play-primary'), {type:'submit'}));
  form.onsubmit = event => {
   event.preventDefault();
   const clean = name.value.trim().replace(/\s+/g, ' ');
   if (clean.length < 2) { status('Nhập tên nhân vật từ 2 ký tự.'); name.focus(); return; }
   const seed = crypto.getRandomValues(new Uint32Array(1))[0];
   save = {profile: {name: clean, birth: birth.value, seed, id: 'KN-' + seed.toString(36).toUpperCase(), appearance: mainLookSaved()}, ticks: 0, commands: []};
   run = createPlayEconomy(save.profile,layout); persist(); show('profile');
  };
  body.append(form);
 }
 function identityCard() {
  const card = el('article',null,'town-id-card');
  const portrait = character?.idle?.down?.[0] || character?.frames?.down?.[0];
  const heading = el('div',null,'town-id-heading');
  heading.append(el('small','THỊ TRẤN KHỞI NGHIỆP'),el('h3','CĂN CƯỚC CÔNG DÂN'),el('small','THẺ NHÂN VẬT MÔ PHỎNG'));
  const photo=el('div',null,'town-id-photo');
  if (portrait) photo.append(Object.assign(el('img'),{src:portrait,alt:'Ảnh nhân vật'}));
  const identity=el('dl',null,'town-id-data');
  for(const [caption,value] of [['Số định danh',save.profile.id],['Họ và tên',save.profile.name],['Ngày sinh',save.profile.birth.split('-').reverse().join('/')]]) {
   identity.append(el('dt',caption),el('dd',value));
  }
  card.append(heading,photo,identity);
  if(!run.funding) return card;
  const bank=el('article',null,'town-bank-card'), balance=el('strong');
  bank.append(art('bank'),el('h3','Ngân hàng Khởi Nghiệp'),el('span',null,'town-card-chip'),el('small','SỐ DƯ KHẢ DỤNG'),balance,el('p',save.profile.name));
  const previous=live;
  live=()=>{previous();balance.textContent=money(run.player.cash);};
  const wallet=el('section',null,'town-card-wallet');wallet.append(card,bank);return wallet;
 }
 function startingLoanForm() {
  const amount = input('number', PLAY_ECONOMY.startingLoanMax, {min: 1, max: PLAY_ECONOMY.startingLoanMax});
  return group(field('Số BD vay', amount), button('Xác nhận vay khởi đầu', () => {
   if (stale) {status('Tải lại tab này để tiếp tục.'); return;}
   const value = Number(amount.value);
   if (!amount.reportValidity()) return;
   const result = playCommand(run, 'funding', 'loan', value);
   if (!result.ok) {status(result.reason); return;}
   save.commands.push([run.ticks, 'funding', 'loan', value]); persist(); startClock(); show('bank');
   status('Đã giải ngân ' + money(value) + '.');
  }, 'play-primary'));
 }
 function renderFunding() {
  title.textContent = 'Chọn cách kiếm vốn';
  body.append(identityCard(), illustratedBox('Vay vốn ngân hàng','bank','Vay khởi đầu tối đa ' + money(PLAY_ECONOMY.startingLoanMax) + ', lãi 5% mỗi 30 ngày game.',
   startingLoanForm()), illustratedBox('Tự kiếm tiền','jobs','Bắt đầu với 0 BD. Nghề kiếm tiền sẽ được mở ở bản sau.',
   button('Bắt đầu với 0 BD', () => {if (stale) return; transact('funding','earn'); startClock(); show('jobs');})));
 }
 let bankSection=null,bankSort='latest';
 const bankLoanLabels={startup:'Vay khởi đầu',in_game:'Thế chấp',unsecured:'Tín chấp'};
 function renderBank(world, player) {
  const dashboard=el('div',null,'bank-dashboard');
  const summary=el('section',null,'bank-lobby-summary');
  const brand=el('div',null,'bank-lobby-brand');
  brand.append(art('bank'),el('h3','Ngân hàng Khởi Nghiệp'));
  const metrics=el('div',null,'bank-metrics');
  const values=['Tiền khả dụng','Dư nợ gốc','Lãi quá hạn'].map(label=>{
   const value=el('strong'), card=el('div');
   card.append(el('span',label),value);metrics.append(card);
   return value;
  });
  summary.append(brand,metrics);
  const serviceMenu=el('nav',null,'bank-services');
  serviceMenu.setAttribute('aria-label','Dịch vụ ngân hàng');
  const services=[
   ['borrow','Vay vốn','coins','Tín chấp và thế chấp'],
   ['contracts','Hợp đồng vay','deed','Lịch trả nợ và tất toán'],
   ['savings','Gửi tiết kiệm','ledger','Bảo trì']
  ];
  const serviceButtons=services.map(([key,label,icon,description])=>{
   const item=button('',()=>{
    showBankSection(key);
    body.scrollTop=0;
    if(key==='borrow')borrowSheet.showModal();
    else (key==='contracts'?contractHeading:savingsHeading).focus({preventScroll:true});
   },'bank-service');
   item.dataset.service=key;
   if(key==='borrow')item.setAttribute('aria-haspopup','dialog');
   else item.setAttribute('aria-controls','bank-service-'+key);
   const copy=el('span',null,'bank-service-copy');
   copy.append(el('strong',label),el('small',description,key==='savings'?'bank-maintenance-badge':null));
   const arrow=el('span','›','bank-service-arrow');arrow.setAttribute('aria-hidden','true');
   item.append(art(icon),copy,arrow);
   serviceMenu.append(item);
   return item;
  });
  const toolbar=el('div',null,'bank-toolbar');
  const sort=select([['latest','Hợp đồng mới nhất'],['next','Sắp đến kỳ trả'],['overdue','Trễ hạn'],
   ['liquidated','Đã thanh lý'],['paid','Đã tất toán']]);
  sort.value=bankSort;sort.setAttribute('aria-label','Lọc và sắp xếp hợp đồng');
  const settleAll=button('Tất toán toàn bộ',()=>{
   const quote=world.bankSettlementQuote(player);
   if(!quote)return;
   confirmAction('Xác nhận tất toán toàn bộ','bank',quote.ids.length+' hợp đồng vay',[
    ['Gốc còn lại',money(quote.principal)],['Lãi còn lại theo lịch đến đáo hạn',money(quote.interest)],['Tổng thanh toán',money(quote.total)]
   ],'settleContracts',quote.ids,quote.total);
  },'play-primary');
  const contractHeading=Object.assign(el('h3','Hợp đồng vay'),{tabIndex:-1});
  toolbar.append(contractHeading,group(sort,settleAll));
  const contracts=el('div',null,'bank-contracts');
  const section=el('section',null,'play-box bank-contract-panel');section.append(toolbar,contracts);
  section.id='bank-service-contracts';
  const savings=el('section',null,'play-box bank-savings-panel');
  savings.id='bank-service-savings';
  const savingsHeading=Object.assign(el('h3','Gửi tiết kiệm'),{tabIndex:-1});
  savings.append(art('ledger'),savingsHeading,el('p','Dịch vụ gửi tiết kiệm đang bảo trì.'));
  function returnToBankLobby(from){
   showBankSection(null);
   body.scrollTop=0;
   serviceButtons.find(item=>item.dataset.service===from)?.focus({preventScroll:true});
  }
  function showBankSection(key){
   const previous=bankSection;
   bankSection=key;
   serviceMenu.hidden=key!==null;
   section.hidden=key!=='contracts';
   savings.hidden=key!=='savings';
   localBack=key?()=>returnToBankLobby(key):null;
   back.setAttribute('aria-label',key?'Về sảnh ngân hàng':'Về màn hình chính');
   if(key==='contracts'&&previous!==key)refreshContracts();
  }
  const contractSheet=el('dialog',null,'bank-contract-sheet');
  contractSheet.setAttribute('aria-labelledby','bank-contract-title');
  contractSheet.addEventListener('cancel',event=>event.stopPropagation());
  const contractTitle=Object.assign(el('h3','Hợp đồng vay vốn'),{id:'bank-contract-title'});
  const closeContract=button('×',()=>contractSheet.close(),'bank-contract-close');
  closeContract.setAttribute('aria-label','Đóng hợp đồng');
  closeContract.autofocus=true;
  const documentHeading=el('div',null,'bank-document-heading');
  const headingText=el('div');
  headingText.append(el('p','Ngân hàng Khởi Nghiệp'),contractTitle);
  documentHeading.append(art('bank'),headingText,closeContract);
  const documentBody=el('div',null,'bank-document-body');
  const documentFooter=el('footer',null,'bank-document-footer');
  const settle=button('Trả trước hạn',()=>{
   const loan=player.bankLoans.find(item=>item.id===openContractId);
   const current=world.bankContractQuote(player,loan);
   if(!current)return;
   contractSheet.close();
   confirmAction(world.day<loan.maturityDay?'Xác nhận trả trước hạn':'Tất toán hợp đồng','bank','Hợp đồng #'+loan.id,[
    ['Gốc còn lại',money(current.principal)],['Lãi còn lại theo lịch đến đáo hạn',money(current.interest)],['Tổng thanh toán',money(current.total)]
   ],'settleContract',loan.id,current.total);
  },'play-primary');
  documentFooter.append(button('Quay lại danh sách',()=>contractSheet.close()));
  contractSheet.append(documentHeading,documentBody,documentFooter);
  let openContractId=null;
  const contractButtons=new Map();
  contractSheet.addEventListener('close',()=>{
   contractButtons.get(openContractId)?.focus({preventScroll:true});
   openContractId=null;
  });
  const borrowSheet=el('dialog',null,'bank-borrow-sheet');
  borrowSheet.setAttribute('aria-label','Hồ sơ vay vốn');
  borrowSheet.addEventListener('cancel',event=>event.stopPropagation());
  borrowSheet.addEventListener('close',()=>{
   if(borrowSheet.isConnected&&bankSection==='borrow')returnToBankLobby('borrow');
  });
  const closeSheet=button('×',()=>borrowSheet.close());
  closeSheet.setAttribute('aria-label','Đóng hồ sơ vay');
  const sheetHeader=group(el('h3','Vay vốn'),closeSheet);sheetHeader.classList.add('bank-toolbar');
  const loanType=select([['unsecured','Tín chấp'],['secured','Thế chấp']]);
  const amount=input('number',1000,{min:1,step:.01,required:true});
  const collateralFields=el('fieldset',null,'bank-collateral-fields');
  collateralFields.append(el('legend','Tài sản bảo đảm'));
  const collateralChoices=el('div');
  collateralFields.append(collateralChoices);
  const quote=el('p',null,'bank-borrow-quote');
  const submit=Object.assign(el('button','Xem hợp đồng vay','play-primary'),{type:'submit'});
  const form=el('form',null,'bank-borrow-form');
  form.append(field('Hình thức vay',loanType),field('Số BD muốn vay',amount),collateralFields,quote,submit);
  borrowSheet.append(sheetHeader,form);
  dashboard.append(summary,serviceMenu,section,savings);
  body.append(dashboard,borrowSheet,contractSheet);

  const collateralIds=()=>Array.from(collateralChoices.querySelectorAll('input:checked'),item=>Number(item.value));
  const location=p=>'Ô ('+(p.x+layout.minX)+', '+(p.y+layout.minY)+')';
  const percent=rate=>rate.toLocaleString('vi-VN',{style:'percent',maximumFractionDigits:2});
  const date=day=>'Ngày '+(day+1);
  function refreshCollateral(){
   const chosen=new Set(collateralIds());
   const eligible=world.bankEligibleCollateral(player);
   collateralChoices.replaceChildren(...eligible.map(p=>{
    const check=input('checkbox',String(p.id),{checked:chosen.has(p.id)});
    check.onchange=refreshQuote;
    return field(location(p)+' · '+(world.getSector(p.sectorId)?.name||'Đất trống')+' · '+money(world.propertyValue(p)),check);
   }));
   if(!eligible.length)collateralChoices.append(el('p','Bạn chưa có tài sản đủ điều kiện để thế chấp.'));
  }
  function refreshQuote(){
   const secured=loanType.value==='secured';
   collateralFields.hidden=!secured;
   const q=world.bankQuote(player,{type:loanType.value,collateralIds:secured?collateralIds():undefined});
   submit.disabled=!q.ok||!amount.validity.valid||amount.valueAsNumber>q.max;
   quote.textContent=q.ok?'Hạn mức '+money(q.max)+' · Lãi '+percent(q.interestRatio)+' / 30 ngày game':q.reason;
   return q;
  }
  loanType.onchange=amount.oninput=refreshQuote;
  form.onsubmit=event=>{
   event.preventDefault();
   const q=refreshQuote();
   if(!q.ok||!amount.reportValidity()||amount.valueAsNumber>q.max)return;
   bankSection=null;
   borrowSheet.close();
   const secured=loanType.value==='secured';
   const rows=[['Hình thức',secured?'Thế chấp':'Tín chấp'],['Giải ngân',money(amount.valueAsNumber)],
    ['Lãi suất',percent(q.interestRatio)+' / 30 ngày game'],['Đáo hạn',date(world.day+(config.bankLoanTermGameDays??100))]];
   if(secured)rows.push(['Tài sản bảo đảm',collateralIds().map(id=>location(world.properties.find(p=>p.id===id))).join(' · ')]);
   confirmAction('Xác nhận vay vốn','bank','Hợp đồng vay',rows,'borrow',amount.valueAsNumber,loanType.value,secured?collateralIds():null);
  };
  const names={active:'Đang vay',overdue:'Trễ hạn',paid:'Đã tất toán',liquidated:'Đã thanh lý'};
  function contractBadge(state){
   const badge=el('span',names[state],'bank-contract-status');
   badge.dataset.status=state;
   return badge;
  }
  function contractFacts(rows){
   const list=el('dl',null,'bank-contract-facts');
   for(const [label,value] of rows)list.append(el('dt',label),el('dd',value));
   return list;
  }
  function renderContractDocument({loan,q,status:state}){
   const reference=group(el('strong','Hợp đồng #'+loan.id+' · '+bankLoanLabels[loan.type]),contractBadge(state));
   reference.classList.add('bank-document-reference');
   const terms=el('section',null,'bank-document-terms');
   terms.append(el('h4','Điều khoản vay'),contractFacts([
    ['Bên vay',run.player.name],['Vốn vay ban đầu',money(loan.originalPrincipal)],['Dư nợ gốc',money(loan.principal)],
    ['Lãi suất',percent(loan.rate)+' / '+(config.bankMonthGameDays||30)+' ngày game'],
    ['Lịch thu gốc và lãi','Mỗi '+(config.bankRepaymentGameDays||10)+' ngày game'],
    ['Ngày giải ngân',date(loan.issuedDay)],['Ngày đáo hạn',date(loan.maturityDay)]
   ]));
   const payment=el('section',null,'bank-document-payment');
   const wasPaying=document.activeElement===settle;
   if(q){
    const interestDays=Math.max(0,q.nextDay-loan.lastInterestDay);
    payment.append(el('h4','Kỳ trả kế tiếp'),el('p',date(q.nextDay),'bank-document-date'),
     contractFacts([['Tiền gốc',money(q.installmentPrincipal)],
      [interestDays?'Tiền lãi · '+interestDays+' ngày':'Tiền lãi',money(q.installmentInterest)]]),
     group(el('span','Tổng kỳ tới'),el('strong',money(q.installment),'bank-payment-total')));
    if(loan.interestDue>.005)payment.append(el('p','Lãi quá hạn phải trả ngay · '+money(loan.interestDue),'bank-payment-overdue'));
    settle.textContent=world.day<loan.maturityDay?'Trả trước hạn':'Tất toán hợp đồng';
    payment.append(settle);
   }else{
    payment.append(el('h4','Kết thúc hợp đồng'),contractFacts([['Ngày đóng hợp đồng',date(loan.closedDay)]]));
   }
   const clauses=el('div',null,'bank-document-clauses');
   clauses.append(terms,payment);
   const security=el('section',null,'bank-document-security');
   security.append(el('h4','Tài sản bảo đảm'));
   const collateral=loan.collateralIds.map(id=>world.properties.find(p=>p.id===id)).filter(Boolean);
   if(collateral.length){
    const assets=el('ul');
    for(const p of collateral)assets.append(el('li',location(p)+' · '+(world.getSector(p.sectorId)?.name||'Đất trống')+' · '+money(world.propertyValue(p))));
    security.append(assets);
   }else security.append(el('p',loan.type==='in_game'?'Tài sản theo hạn mức cũ':'Không có'));
   documentBody.replaceChildren(reference,clauses,security);
   if(wasPaying)(q?settle:closeContract).focus({preventScroll:true});
  }
  function refreshContracts(){
   settleAll.disabled=player.bankrupt||!player.bankLoans.some(loan=>loan.principal>.005);
   const entries=[...player.bankLoans,...player.bankClosedLoans].map(loan=>({
    loan,q:world.bankContractQuote(player,loan),
    status:loan.closedStatus||(loan.interestDue>.005||loan.maturityDay<=world.day?'overdue':'active')
   }));
   const opened=entries.find(entry=>entry.loan.id===openContractId);
   if(contractSheet.open&&opened)renderContractDocument(opened);
   const filter={
    latest:()=>true,next:entry=>entry.status==='active',overdue:entry=>entry.status==='overdue',
    liquidated:entry=>entry.status==='liquidated',paid:entry=>entry.status==='paid'
   };
   const visible=entries.filter(filter[bankSort]);
   visible.sort(bankSort==='next'?(a,b)=>a.q.nextDay-b.q.nextDay||b.loan.id-a.loan.id:(a,b)=>b.loan.id-a.loan.id);
   const focusedId=[...contractButtons].find(([,node])=>node===document.activeElement)?.[0];
   contractButtons.clear();
   const cards=visible.map(entry=>{
    const {loan,q,status:state}=entry;
    const card=el('article',null,'bank-contract');
    card.dataset.status=state;
    const identity=el('div',null,'bank-contract-identity');
    identity.append(art('deed'),el('div',null,'bank-contract-name'));
    identity.lastChild.append(el('h4',bankLoanLabels[loan.type]),el('small','Hợp đồng #'+loan.id));
    const amount=el('div',null,'bank-contract-amount');
    amount.append(el('span',q?'Dư nợ gốc':'Vốn vay ban đầu'),el('strong',money(q?loan.principal:loan.originalPrincipal)));
    const details=button('Xem hợp đồng',()=>{
     openContractId=loan.id;
     renderContractDocument(entry);
     contractSheet.showModal();
    },'bank-contract-open');
    details.setAttribute('aria-haspopup','dialog');
    contractButtons.set(loan.id,details);
    card.append(group(identity,contractBadge(state)),amount,
     contractFacts(q?[['Kỳ trả kế tiếp',date(q.nextDay)],['Tổng kỳ tới',money(q.installment)]]:
      [['Ngày đóng',date(loan.closedDay)]]),details);
    return card;
   });
   contracts.replaceChildren(...(cards.length?cards:[el('p','Không có hợp đồng trong mục này.','bank-contract-empty')]));
   contractButtons.get(focusedId)?.focus({preventScroll:true});
  }
  sort.onchange=()=>{bankSort=sort.value;refreshContracts();};
  showBankSection(bankSection);
  let tick=-1;
  live=()=>{
   [player.cash,player.bankDebt,player.bankInterestDue].forEach((value,index)=>{values[index].textContent=money(value);});
   if(tick===run.ticks)return;
   tick=run.ticks;refreshCollateral();refreshQuote();
   if(bankSection==='contracts')refreshContracts();
  };
 }
 function sectorPicker(items, selectSector, caption, emptyText, defaultKind = '') {
  const search = input('search','',{placeholder:'Tìm ngành…'});
  search.setAttribute('aria-label','Tìm ngành');
  const categories = select([['','Tất cả nhóm'],...Object.entries(kinds).filter(([key]) => items.some(item => item.kind === key))]);
  categories.setAttribute('aria-label','Nhóm ngành');
  categories.value = defaultKind;
  const grid = el('div',null,'play-catalog-grid');
  const normalize = text => text.normalize('NFD').replace(/\p{Diacritic}/gu,'').toLowerCase().replace(/đ/g,'d');
  const filter = () => {
   const term = normalize(search.value.trim());
   const matches = items.filter(item => (!categories.value || item.kind === categories.value) &&
    (!term || normalize(item.name).includes(term)));
   grid.replaceChildren(...matches.map(sector => {
    const item = button('',() => selectSector(sector),'play-catalog-tile');
    item.append(art(SECTOR_ART[sector.id] || 'shop'),el('strong',sector.name),el('small',caption(sector)));
    return item;
   }));
   if (!matches.length) grid.append(el('p',emptyText));
  };
  search.oninput = categories.onchange = filter;
  filter();
  return [el('div',null,'play-catalog-filters'),grid].map((element,index) => {
   if (index === 0) element.append(categories,search);
   return element;
  });
 }

 let selectedCatalogSector = null;
 let businessPage = 'stores';
 function renderCatalog() {
  if (!selectedCatalogSector) {
   body.append(...sectorPicker(referenceCatalog,sector => {selectedCatalogSector = sector;render();},
    sector => sector.products.length + ' mặt hàng', 'Không tìm thấy ngành.'));
   return;
  }
  const sector = selectedCatalogSector;
  const grid = el('div',null,'play-goods-grid');
  for (const product of sector.products) {
   const tile = el('div',null,'play-goods-tile');
   tile.append(art(playProductArt(sector,product)),el('strong',product.name));
   const value = product.priceBD ?? product.inputBD;
   if (value != null) tile.append(el('small',money(value)));
   grid.append(tile);
  }
  body.append(illustratedBox(sector.name,SECTOR_ART[sector.id] || 'shop',kinds[sector.kind],
   button('Chọn ngành khác',() => {selectedCatalogSector = null;render();})),grid);
 }

 function renderBusiness(world, player) {
  const available = sectors.filter(s => s.kind !== 'land' && !player.licenses.includes(s.id));
  const owned = world.getUserStores().filter(p => p.kind !== 'land' && !p.statePlant);
  const segments = el('div',null,'play-segments');
  for (const [key,label] of [['stores','Cơ sở của bạn'],['licenses','Đăng ký ngành']]) {
   const item = button(label,() => {businessPage=key;status('');render();});
   item.setAttribute('aria-pressed',String(businessPage === key));
   segments.append(item);
  }
  body.append(segments);
  if (businessPage === 'licenses') {
   body.append(illustratedBox('Đăng ký ngành','deed',
    player.licenses.length ? 'Đã có ' + player.licenses.length + ' giấy phép' : 'Chọn ngành để xin giấy phép',
    ...sectorPicker(available,sector => confirmAction('Đăng ký ngành',SECTOR_ART[sector.id] || 'shop',sector.name,
     [['Phí giấy phép',money(sector.licenseCostBD)],['Phí thao tác',PLAY_ECONOMY.coinCost.license + ' Coin']],'license',sector.id),
    sector => money(sector.licenseCostBD), 'Không có ngành phù hợp.')));
   return;
  }
  body.append(illustratedBox('Cửa hàng của bạn','shop',owned.length ? owned.length + ' cơ sở' : 'Bạn chưa mở cơ sở.',
   group(button('Mua đất hoặc xây cơ sở',() => show('assets'),'play-primary'),
    button('Danh mục v64',() => {selectedCatalogSector = null;show('catalog');}))));
  for (const lot of owned) {
   const sector = world.getSector(lot.sectorId), stats = el('p'), previous = live;
   live = () => {previous(); stats.textContent = 'Cấp ' + lot.level + ' · ' + (states[lot.status] || lot.status) + ' · Doanh thu hôm nay ' + money(lot.revenueDay);};
   const rows = [stats];
   if (lot.staff > 0) rows.push(group(el('span', lot.staff + ' nhân viên'), actionButton('−', 'staff', lot.id, -1), actionButton('+', 'staff', lot.id, 1)));
   if (['retail','food','service'].includes(lot.kind)) rows.push(group(...lot.shifts.map((on, index) => actionButton('Ca ' + (index + 1) + (on ? ' ✓' : ''), 'shift', lot.id, index))));
   if (['retail','food'].includes(lot.kind)) {
    const details = el('details'); details.append(el('summary', 'Kho hàng · Chạm mặt hàng để nhập'));
    const inventory = el('div',null,'play-goods-grid');
    const quantities = [];
    sector.products.forEach((product,index) => {
     const tile = button('',() => showRestock(lot,sector,product,index),'play-goods-tile');
     const stock = el('small');
     quantities.push(stock);
     tile.append(art(playProductArt(sector,product)),el('strong',product.name),stock,el('small',money(product.priceBD)));
     inventory.append(tile);
    });
    const refresh = live;
    live = () => {refresh();quantities.forEach((stock,index) => {stock.textContent = 'Còn ' + lot.stock[index];});};
    details.append(inventory);
    rows.push(details);
   }
   if (lot.status === 'paused') rows.push(actionButton('Mở cửa lại', 'resume', lot.id));
   if (lot.level < 5) rows.push(actionButton('Nâng cấp', 'upgrade', lot.id));
   body.append(illustratedBox((sector?.name || 'Cơ sở') + ' #' + lot.id,SECTOR_ART[sector?.id] || 'shop','',...rows));
  }
 }

 function showRestock(lot,sector,product,index) {
  const icon = playProductArt(sector,product);
  const amount = input('number',10,{min:1,max:5000,required:true});
  const quote = el('p');
  const refresh = () => {
   if (amount.validity.valid) quote.textContent = 'Tổng tiền nhập ' + money(run.world.invoice(Number(amount.value)*product.costBD).total);
   else quote.textContent = 'Nhập số lượng từ 1 đến 5.000.';
  };
  amount.oninput = refresh; refresh();
  title.textContent = 'Nhập hàng';
  localBack = render;
  back.setAttribute('aria-label','Quay lại');
  body.replaceChildren(illustratedBox(product.name,icon,'Giá nhập ' + money(product.costBD) + '/đơn vị',field('Số lượng',amount),quote,
   group(button('Quay lại',render),button('Xác nhận nhập',() => {
    if (amount.reportValidity()) transact('restock',lot.id,index,Number(amount.value));
   },'play-primary'))));
  body.scrollTop = 0;
  live = () => {};
 }

 const planningMapName='Bản đồ Quy hoạch đất và tài sản';
 let assetPage='map';
 function openAssetPage(page){
  assetPage=page;
  show('assets');
 }
 function landFacts(world,tile,lot,showOwner){
  const rows=[];
  if(showOwner){
   const owner=lot?.ownerId==='__bank__'?'Ngân hàng':lot?world.getOwner(lot.ownerId)?.name:'Chưa có chủ';
   rows.push(['Chủ đất',owner||'Chưa xác định']);
  }
  const landPrice=world.tilePrice(tile.index)?.price;
  const total=lot?world.propertyValue(lot):landPrice;
  const use=lot&&lot.kind!=='land'?world.getSector(lot.sectorId)?.name:'Đất trống';
  const listed=lot&&['for_sale','bank_sale'].includes(lot.status);
  rows.push(['Loại đất',window.ECON_LAND.NAMES[tile.id]],['Kinh doanh',use||'—'],
   ['Cấp đất','L'+world.landGrid.levels[tile.index]],['Cấp công trình',lot?.level?'L'+lot.level:'—'],
   ['Giá lúc mua',lot?money(lot.purchasePriceBD??lot.landPaid):'—'],
   ['Giá đất hiện tại',landPrice==null?'—':money(landPrice)],
   ['Giá tài sản trên đất',money(lot?Math.max(0,total-landPrice):0)],
   ['Tổng giá trị',total==null?'—':money(total)],
   ['Rao bán',listed?money(lot.askingPrice):'Chưa rao bán']);
  const facts=el('dl',null,'land-facts');
  for(const [label,value] of rows)facts.append(el('dt',label),el('dd',value));
  return facts;
 }
 function offerListedPlot(world,lot){
  const price=world.propertyAcquisitionQuote(run.player,lot.id);
  if(!price.ok){status(price.reason,true);return;}
  if(lot.kind!=='land'&&!run.player.licenses.includes(lot.sectorId)){
   status('Cần giấy phép ngành của cơ sở trước khi mua.',true);return;
  }
  confirmAction('Mua bất động sản','deed','Lô ('+(lot.x+layout.minX)+', '+(lot.y+layout.minY)+')',
   [['Giá rao',money(price.base)],['Thuế',money(price.tax)],['Tổng BD',money(price.total)],['Phí thao tác',PLAY_ECONOMY.coinCost.listing+' Coin']],
   'listing',lot.id);
 }

 let selectedPlot = null, landZoom = 1;
 function renderLandPicker(world) {
  const grid = world.landGrid, {NAMES,COLORS} = window.ECON_LAND;
  const panel = box(layout.name), detail = el('div',null,'town-detail');
  const canvas = el('canvas',null,'town-map');
  canvas.width=layout.width*12; canvas.height=layout.height*12;
  const legend=el('div',null,'town-legend');
  for(const [id,name] of Object.entries(NAMES)) {
   const item=el('span',name.replace('Đất ','')+' · '+grid.counts[id]);
   item.style.setProperty('--swatch',COLORS[id]);legend.append(item);
  }
  const filter=select([['all','Mọi loại đất'],['vacant','Lô có thể mua'],['mine','Đất của bạn'],...Object.entries(NAMES)]);
  const options=layout.cells.map(c=>[grid.at(c.x-layout.minX,c.y-layout.minY),NAMES[c.type]+' ('+c.x+', '+c.y+')']);
  const list=select(options); list.setAttribute('aria-label','Chọn ô trên bản đồ');
  selectedPlot ??= grid.peek('civil') ?? Number(options[0][0]);
  function refresh() {
   list.value=String(selectedPlot);
   const ctx=canvas.getContext('2d');ctx.clearRect(0,0,canvas.width,canvas.height);
   for(const c of layout.cells){
    const x=c.x-layout.minX,y=c.y-layout.minY,index=grid.at(x,y);
    ctx.fillStyle=COLORS[c.type];ctx.fillRect(x*12,y*12,11,11);
    if(grid.occupied.has(index)){ctx.fillStyle='#25332e';ctx.fillRect(x*12+3,y*12+3,5,5);}
   }
   const tile=grid.tile(selectedPlot), id=tile.id;
   ctx.strokeStyle='white';ctx.lineWidth=3;ctx.strokeRect(tile.x*12+1,tile.y*12+1,10,10);
   const lot=world.properties.find(p=>!p.sold && p.tileIndex===selectedPlot);
   const pos='('+ (tile.x+layout.minX)+', '+(tile.y+layout.minY)+')';
   detail.replaceChildren(el('h3',NAMES[id]+' '+pos));
   if(lot||['civil','agriculture'].includes(id)){
    detail.append(landFacts(world,tile,lot,true));
    if(!lot){
     const bill=world.invoice(world.tilePrice(selectedPlot).price);
     detail.append(button('Mua ô này',()=>confirmAction('Xác nhận mua đất','deed',NAMES[id]+' '+pos,
      [['Giá đất',money(bill.base)],['Thuế',money(bill.tax)],['Tổng BD',money(bill.total)],['Phí thao tác',PLAY_ECONOMY.coinCost.land+' Coin']],
      'land',id,tile.index),'play-primary'));
    }else if(lot.ownerId===run.player.id){
     detail.append(button('Quản lý đất của bạn',()=>openAssetPage('mine')));
    }else if(['for_sale','bank_sale'].includes(lot.status)){
     detail.append(button('Xem giá mua',()=>offerListedPlot(world,lot),'play-primary'));
    }
   }else detail.append(el('p','Đất cấp '+grid.levels[tile.index]),el('p','Ô phục vụ cảnh quan hoặc hạ tầng công cộng.'));
  }
  list.onchange=()=>{selectedPlot=Number(list.value);refresh();};
  canvas.onclick=e=>{const r=canvas.getBoundingClientRect(),x=Math.floor((e.clientX-r.left)/r.width*layout.width),y=Math.floor((e.clientY-r.top)/r.height*layout.height),i=grid.at(x,y);if(grid.idAt(i)){if(!Array.from(list.options).some(o=>+o.value===i)){filter.value='all';filter.onchange();}selectedPlot=i;refresh();}};
  filter.onchange=()=>{
   const shown=options.filter(([i])=>{
    if(filter.value==='vacant')return ['civil','agriculture'].includes(grid.idAt(i))&&!grid.occupied.has(i);
    if(filter.value==='mine')return world.getUserStores().some(p=>p.tileIndex===i);
    return filter.value==='all'||grid.idAt(i)===filter.value;
   });
   list.replaceChildren(...shown.map(([value,label])=>Object.assign(el('option',label),{value})));
   if(shown.length){selectedPlot=shown[0][0];refresh();}else{detail.replaceChildren(el('p','Chưa có ô phù hợp.'));}
  };
  const aside=el('div',null,'town-aside');aside.append(field('Lọc quỹ đất',filter),field('Chọn thửa đất',list),detail,legend);
  const mapFrame=el('div',null,'town-map-frame'), viewport=el('div',null,'town-map-scroll');
  viewport.tabIndex=0;viewport.setAttribute('aria-label','Cuộn để xem bản đồ quy hoạch');
  viewport.style.setProperty('--planning-map-ratio',String(layout.width/layout.height));
  viewport.append(canvas);
  const zoomLabel=el('output');
  const resizeMap=()=>{
   viewport.style.setProperty('--planning-map-zoom',String(landZoom));
   zoomLabel.textContent=Math.round(100*landZoom)+'%';
  };
  function zoomTo(value) {
   const old=landZoom;
   landZoom=Math.max(1,Math.min(4,value));
   const x=(viewport.scrollLeft+viewport.clientWidth/2)/old, y=(viewport.scrollTop+viewport.clientHeight/2)/old;
   resizeMap();viewport.scrollTo(x*landZoom-viewport.clientWidth/2,y*landZoom-viewport.clientHeight/2);
  }
  const zoomOut=button('−',()=>zoomTo(landZoom-.25)),zoomIn=button('+',()=>zoomTo(landZoom+.25));
  zoomOut.setAttribute('aria-label','Thu nhỏ bản đồ');zoomIn.setAttribute('aria-label','Phóng to bản đồ');
  mapFrame.append(group(zoomOut,zoomLabel,zoomIn,button('Vừa khung',()=>{zoomTo(1);viewport.scrollTo(0,0);})),viewport);
  const split=el('div',null,'town-land');split.append(mapFrame,aside);panel.append(split);body.append(panel);resizeMap();refresh();
  const listings=world.getListings().filter(lot=>lot.ownerId!==run.player.id);
  const offers=el('details',null,'play-box town-report');
  offers.append(el('summary','Tin rao trên bản đồ · '+listings.length));
  if(!listings.length)offers.append(el('p','Chưa có lô nào đang rao bán.'));
  for(const lot of listings){
   offers.append(group(el('span','Ô ('+(lot.x+layout.minX)+', '+(lot.y+layout.minY)+') · '+money(lot.askingPrice)),
    button('Xem ô',()=>{filter.value='all';filter.onchange();selectedPlot=lot.tileIndex;refresh();panel.scrollIntoView({block:'start'});})));
  }
  body.append(offers);
  let tick=run.ticks;
  live=()=>{if(tick!==run.ticks){tick=run.ticks;refresh();}};
 }
 function tracking(world,key,label,initialMetric=key,container=body) {
  const chart=box(label), plot=el('div',null,'town-bars'),axis=el('small');
  chart.append(plot,axis);container.append(chart);
  const fields=key==='cash'?[['cash','Tiền mặt'],['assets','Tổng tài sản'],['stores','Số tài sản']]:[['worldRevenue','Doanh thu tích lũy'],['tax','Thuế đã thu'],['landPrice','Giá đất tham chiếu'],['pop','Dân số']];
  const metric=select(fields), range=select([[7,'7 ngày'],[14,'14 ngày'],[30,'30 ngày']]);
  metric.value=initialMetric;
  range.value='14';
  chart.insertBefore(group(field('Chỉ số',metric),field('Khoảng theo dõi',range)),plot);
  let previous='';
  const redraw=()=>{
   const key=metric.value;
   const format=['pop','stores'].includes(key)?v=>Number(v).toLocaleString('vi-VN'):money;
   const series=world.history.slice(-Number(range.value)), signature=key+JSON.stringify(series.map(v=>[v.day,v[key]]));
   if(signature===previous)return;previous=signature;
   plot.hidden=!series.some(row=>row[key]>0);
   const max=Math.max(1,...series.map(v=>v[key]));
   plot.replaceChildren(...series.map(row=>{
    const bar=el('button');bar.type='button';bar.style.height=(row[key]>0?Math.max(2,100*row[key]/max):0)+'%';
    bar.title='Ngày '+(row.day+1)+' · '+format(row[key]);bar.setAttribute('aria-label',bar.title);bar.onclick=()=>{axis.textContent=bar.title;};return bar;
   }));
   axis.textContent=series.length && plot.hidden?'Chỉ số đang ở mức 0 trong khoảng đã chọn.':series.length?'Ngày '+(series[0].day+1)+' — '+(series.at(-1).day+1)+' · Cao nhất '+format(Math.max(...series.map(v=>v[key])))+' · Gần nhất '+format(series.at(-1)[key]):'Chờ chốt ngày đầu tiên.';
  }; metric.onchange=range.onchange=live=redraw;
 }
 function renderOpponents(world) {
  const owners=world.owners.filter(o=>!o.isUser), picker=select(owners.map(o=>[o.id,o.name])), detail=box('Hồ sơ kinh doanh');
  const leaders=box('Xếp hạng theo tổng tài sản');
  body.append(box('Theo dõi đối thủ',field('Doanh nhân',picker),leaders),detail);
  let lastSelection;
  live=()=>{
   const selection=picker.value+'/'+run.ticks;
   if(selection===lastSelection)return;
   const owner=world.getOwner(picker.value);if(!owner)return;
   lastSelection=selection;
   const ranking=world.getLeaderboard().filter(row=>!row.user);
   leaders.replaceChildren(el('h3','Xếp hạng tài sản'),...ranking.slice(0,8).map((row,index)=>{
    const item=button('',()=>{picker.value=row.id;live();},'town-ranking');
    item.append(el('span',(index+1)+'. '+row.name),el('small',money(row.assets)));
    return item;
   }));
   const record=ranking.find(row=>row.id===owner.id);
   const lots=owner.lots.map(i=>world.properties[i]).filter(p=>!p.sold);
   detail.replaceChildren(el('h3',owner.name),el('p','Tài sản ròng '+money(record.netAfterDebt)+' · Lãi/lỗ kỳ gần nhất '+money(record.businessProfitDayBD)),table(['Tiền mặt','Nợ ngân hàng','Doanh thu tích lũy'],[[money(owner.cash),money(owner.bankDebt),money(owner.totalRevenue)]]),
    el('p','Giấy phép ngành · '+(owner.licenses.map(id=>world.getSector(id)?.name).filter(Boolean).join(', ')||'Chưa đăng ký')),
    lots.length?table(['Cơ sở','Vị trí','Doanh thu hôm nay'],lots.map(p=>[world.getSector(p.sectorId)?.name||'Đất', (p.x+layout.minX)+', '+(p.y+layout.minY),money(p.revenueDay)])):el('p','Chưa sở hữu đất hay cơ sở.'));
  };picker.onchange=live;
 }
 function reportDetails(label, content) {
  const details=el('details',null,'play-box town-report');
  details.append(el('summary',label),content);
  body.append(details);
  return details;
 }

 function renderMarketReport(world) {
  tracking(world,'worldRevenue','Biến động kinh tế');
  const chart=live, summary=el('div'), activity=el('div');
  const filter=select([['','Tất cả nhóm ngành'],...Object.entries(kinds)]);
  const totals=box('Kinh tế thị trấn',summary);
  body.insertBefore(totals,body.firstChild);
  const details=reportDetails('Hoạt động theo ngành · 7 ngày',activity);
  details.insertBefore(field('Nhóm ngành',filter),activity);
  const leaders=el('div'), rankings=reportDetails('Xếp hạng tài sản',leaders);
  let previousTick=-1;
  function drawActivity(){
   if(!details.open)return;
   const byId=new Map(world.getMarketShares().map(row=>[row.id,row]));
   const rows=world.getSectorActivity().filter(row=>!filter.value||row.kind===filter.value);
   activity.replaceChildren(table(['Ngành','Cơ sở hoạt động','Đối thủ','Giao dịch 7 ngày','Doanh thu 7 ngày','Thị phần của bạn 7 ngày'],
    rows.map(row=>[byId.get(row.sectorId).name,row.active,row.npcOwners,row.units7Days.toLocaleString('vi-VN'),
     money(row.revenue7Days),row.units7Days?(100*row.userUnits7Days/row.units7Days).toLocaleString('vi-VN',{maximumFractionDigits:1})+'%':'—'])));
  }
  function drawRanking(){
   if(!rankings.open)return;
   leaders.replaceChildren(table(['Hạng','Nhân vật','Tài sản','Tài sản ròng'],world.getLeaderboard().slice(0,10).map(row=>[
    row.rank,row.name,money(row.assets),money(row.netAfterDebt)])));
  }
  filter.onchange=details.ontoggle=drawActivity;rankings.ontoggle=drawRanking;
  live=()=>{
   chart();
   if(previousTick===run.ticks)return;
   previousTick=run.ticks;
   summary.replaceChildren(table(['Chỉ số','Giá trị'],[
    ['Dân số',world.population.toLocaleString('vi-VN')],
    ['Sức mua hôm nay',money(world.consumerBudgetTodayBD)],
    ['Chi tiêu hôm nay',money(world.consumerSpentTodayBD)],
    ['Doanh thu tích lũy',money(world.totalRevenue)],
    ['Đơn sản xuất đang chờ',world.factoryOpenOrders.length]
   ]));
   drawActivity();drawRanking();
  };
 }

 function renderGovernment(world) {
  const values=box('Thu và chi ngân sách'), reserves=box('Dự trữ và hạ tầng');body.append(values,reserves);
  const history=el('div'), credit=el('div');
  reportDetails('Lịch sử đầu tư công',history);
  reportDetails('Tín dụng và đối soát ngân sách',credit);
  let previousTick=-1;
  live=()=>{if(previousTick===run.ticks)return;previousTick=run.ticks;const g=world.governmentAudit();values.replaceChildren(el('h3','Thu và chi ngân sách'),table(['Nguồn thu','Tổng BD'],[['Thuế',g.taxRevenue],['Bán đất',g.originalLandSalesRevenue],['Lãi vay',g.bankInterestRevenue],['Xổ số',g.lotteryRevenue]].map(([k,v])=>[k,money(v)])),el('p','Vốn khởi tạo dành cho sàn · '+money(g.cryptoOpeningCapitalBD)),el('strong','Số dư ngân khố · '+money(g.cash)));
   reserves.replaceChildren(el('h3','Phân bổ ngân khố'),table(['Quỹ vốn','Vận hành','Tiền số'],[[money(g.capitalReserve),money(g.operationsReserve),money(g.cryptoReserve)]]),el('p','Kỳ nâng cấp hạ tầng tiếp theo · Ngày '+(g.nextUpgradeDay+1)),el('p',g.publicLevels.map((v,i)=>'L'+(i+1)+' · '+v+' ô').join('   /   ')));
   history.replaceChildren(el('p','Đợt L'+g.waveFromLevel+' → L'+g.waveToLevel+' · Còn '+g.waveRemaining.toLocaleString('vi-VN')+' ô · Tối đa '+g.maximumTilesPerCycle.toLocaleString('vi-VN')+' ô mỗi kỳ.'),
    g.history.length?table(['Ngày','Số ô đã nâng','Chi phí','Quỹ còn'],g.history.slice(0,15).map(row=>[
     row.day+1,row.upgraded,money(row.spent),money(row.remainingReserve)])):el('p','Chưa có kỳ nâng cấp.'));
   credit.replaceChildren(table(['Chỉ số','Giá trị'],[
    ['Tín dụng không thế chấp',g.creditOpen?'Đã mở':'Chờ toàn bản đồ lên L5'],
    ['Dư gốc không thế chấp',money(g.unsecuredOutstandingBD)],
    ['Tổng đã giải ngân không thế chấp',money(g.unsecuredIssuedBD)],
    ['Gốc đã thu hồi',money(g.unsecuredRepaidBD+g.unsecuredAuctionRecoveredBD)],
    ['Đã cấp thanh khoản tiền số',money(g.cryptoFundingBD)],
    ['Chênh lệch đối soát',money(g.auditDelta)]
   ]));
  };
 }
 const cryptoProjects = {
  SLV:['Điện mặt trời','Hợp tác xã Solvian','Đối soát sản lượng điện từ mái nhà cho chợ và các xưởng trong thị trấn.'],
  NXR:['Vận tải','Nexora Logistics','Gắn mã theo dõi cho kiện hàng khi chuyển giữa kho, chợ và bến xe.'],
  VTX:['Sản xuất','Xưởng Veltrix','Ghi nhận giờ máy và ca bảo trì dùng chung giữa các xưởng cơ khí.'],
  TNV:['Nông nghiệp','Liên hiệp TerraNova','Theo dõi lô giống, lịch gieo và nguồn gốc nông sản đưa vào chợ.'],
  AUR:['Thủ công','Phường nghề Aurion','Cấp chứng nhận cho từng mẻ hàng thủ công, từ nguyên liệu tới quầy bán.'],
  PYX:['Kho lạnh','Pyronex Cold Chain','Ghi nhật ký nhiệt độ cho xe lạnh và kiện hàng dễ hỏng.'],
  LRX:['Chiếu sáng','Lunarix Đô thị','Đối soát điện tiêu thụ và lịch bảo trì đèn đường.'],
  AQS:['Nước sạch','Hợp tác xã Aquaris','Ghi các lần lấy mẫu nước và lịch vệ sinh trạm lọc.'],
  ZTR:['Tái chế','Zentora Tuần hoàn','Theo dõi cân nặng và điểm đến của từng chuyến vật liệu thu hồi.'],
  MWB:['Chợ địa phương','Mewbit Chợ Phiên','Ghi nhận đặt chỗ bán hàng và bàn giao gian hàng cuối phiên.'],
  ORV:['Hạ tầng','Orvexa Công trình','Theo dõi các mốc nghiệm thu và sổ giao nhận vật tư xây dựng.'],
  SKY:['Khảo sát','Skyrion Bản đồ','Lưu mốc khảo sát và lịch kiểm tra từ ảnh chụp trên cao.'],
  VLR:['Chất lượng','Valora Kiểm định','Tra cứu lô hàng đã kiểm định và tình trạng thu hồi.'],
  KRS:['Nguyên liệu','Krysol Vật liệu','Chứng thực nguồn gốc từng lô đá, đất sét và cát chuyển tới xưởng.'],
  AST:['Quan trắc','Trạm Astravon','Tổng hợp dữ liệu thời tiết phục vụ lịch vận tải và sản xuất.']
 };
 let selectedTicker, cryptoPeriod='trade', cryptoSide='buy', cryptoPage='market', cryptoReturnPage='market', cryptoOrderDraft=null;

 function renderCrypto(world) {
  const terminal=el('div',null,'crypto-terminal');
  const market=box('Bảng giá'), workspace=el('div',null,'crypto-workspace');
  market.classList.add('crypto-watchlist');
  const chartCard=el('section',null,'crypto-chart-card'), header=el('div',null,'crypto-chart-heading');
  const canvas=el('canvas',null,'crypto-chart'), chartNote=el('p',null,'crypto-chart-note');
  canvas.width=960;canvas.height=300;canvas.setAttribute('role','img');canvas.setAttribute('aria-label','Biểu đồ giá mô phỏng');
  const period=select([['day','30 ngày game'],['trade','100 giao dịch gần nhất']]);
  period.value=cryptoPeriod;period.setAttribute('aria-label','Khoảng giá');
  const dossier=box('Hồ sơ dự án'), order=box('Đặt lệnh'), portfolio=box('Coin của bạn');
  dossier.classList.add('crypto-dossier');order.classList.add('crypto-order-desk');
  const sheet=el('dialog',null,'crypto-sheet');
  const sheetTitle=el('h3');sheetTitle.id='crypto-sheet-title';
  sheet.setAttribute('aria-labelledby',sheetTitle.id);
  const sheetClose=button('×',()=>sheet.close(),'crypto-sheet-close');
  sheetClose.setAttribute('aria-label','Đóng popup');
  const sheetHeader=group(sheetTitle,sheetClose);sheetHeader.classList.add('crypto-sheet-header');
  sheet.append(sheetHeader,dossier,order);
  function openSheet(placing){
   dossier.hidden=placing;
   order.hidden=!placing;
   sheetTitle.textContent=(placing?'Đặt lệnh ':'Thông tin mã ')+selectedTicker;
   if(!sheet.open)sheet.showModal();
   if(placing)sheetClose.focus({preventScroll:true});
  }
  sheet.addEventListener('cancel',event=>event.stopPropagation());
  const entry=group(button('Đặt lệnh',()=>openSheet(true),'play-primary'),button('Thông tin mã',()=>openSheet(false)));
  entry.classList.add('crypto-chart-entry');
  chartCard.append(header,period,canvas,chartNote,entry);
  const detailBack=button('‹ Quay lại',()=>showCryptoPage(cryptoReturnPage),'crypto-detail-back');
  workspace.append(detailBack,chartCard);terminal.append(market,workspace);
  const holdingsPanel=el('div',null,'crypto-holdings'), tradeHistory=el('div',null,'crypto-trade-history');
  const walletTabs=el('nav',null,'play-segments crypto-wallet-tabs');
  walletTabs.setAttribute('aria-label','Danh mục và lịch sử');
  let historyPage=0, showHistory=false;
  const holdingsTab=button('Danh mục',()=>selectWalletTab(false)), historyTab=button('Lịch sử giao dịch',()=>selectWalletTab(true));
  function selectWalletTab(history){
   showHistory=history;
   holdingsPanel.hidden=history;tradeHistory.hidden=!history;
   holdingsTab.setAttribute('aria-pressed',String(!history));
   historyTab.setAttribute('aria-pressed',String(history));
   if(history)refreshTradeHistory();
  }
  walletTabs.append(holdingsTab,historyTab);
  portfolio.append(walletTabs,holdingsPanel,tradeHistory);
  holdingsTab.setAttribute('aria-pressed','true');historyTab.setAttribute('aria-pressed','false');tradeHistory.hidden=true;

  const marketReport=box('Bảng thị trường');marketReport.classList.add('crypto-market-report');
  const reportMode=select([['quotes','Giá và giao dịch'],['liquidity','Nguồn cung và thanh khoản']]);
  reportMode.setAttribute('aria-label','Nhóm chỉ số thị trường');
  const marketScroll=el('div',null,'crypto-market-scroll');
  marketScroll.tabIndex=0;marketScroll.setAttribute('aria-label','Cuộn bảng thị trường');
  const marketHeading=group(marketReport.firstElementChild,reportMode);marketHeading.classList.add('crypto-market-heading');
  marketReport.append(marketHeading,marketScroll);

  const tabs=el('nav',null,'crypto-actions');tabs.setAttribute('aria-label','Chức năng sàn tiền số');
  const funds=el('strong');
  const available=el('div',null,'crypto-available'), balance=el('div');
  balance.append(el('small','Tiền khả dụng'),funds);available.append(art('coins'),balance);
  const bar=el('div',null,'crypto-topbar');
  const scene=el('canvas',null,'crypto-town-scene');
  scene.width=960;scene.height=128;scene.setAttribute('aria-hidden','true');
  const town=$('mapCanvas');
  if(town?.width&&town.height){
   const strip=Math.min(town.height,town.width*scene.height/scene.width);
   scene.getContext('2d').drawImage(town,0,(town.height-strip)/2,town.width,strip,0,0,scene.width,scene.height);
  }
  bar.append(scene,tabs,available);
  const sections=[['market','Bảng thị trường',marketReport],['portfolio','Coin của bạn',portfolio]];
  const buttons=sections.map(([id,label],index)=>{
   const item=button('',()=>showCryptoPage(id));
   item.append(art(['market','coins'][index]),el('span',label));
   return item;
  });
  function showCryptoPage(page){
   cryptoPage=page;
   terminal.hidden=page!=='chart';
   localBack=page==='chart'?()=>showCryptoPage(cryptoReturnPage):null;
   detailBack.textContent=cryptoReturnPage==='portfolio'?'‹ Về Coin của bạn':'‹ Về Bảng thị trường';
   back.setAttribute('aria-label',localBack?'Quay lại':'Về màn hình chính');
   sections.forEach(([id,,section],index)=>{
    const active=id===page;
    section.hidden=!active;
    buttons[index].setAttribute('aria-pressed',String(active));
   });
   body.scrollTop=0;
  }
  tabs.append(...buttons);
  body.append(bar,...sections.map(([, ,section])=>section),terminal,sheet);
  showCryptoPage(cryptoPage);

  const tokenNumber=new Intl.NumberFormat('vi-VN',{maximumFractionDigits:8});
  const priceNumber=new Intl.NumberFormat('vi-VN',{minimumFractionDigits:2,maximumFractionDigits:8});
  const qty=value=>tokenNumber.format(value);
  const price=value=>priceNumber.format(value)+' BD';
  const percent=new Intl.NumberFormat('vi-VN',{style:'percent',signDisplay:'exceptZero',minimumFractionDigits:2,maximumFractionDigits:2});
  const change=(current,baseline)=>current!=null&&baseline>0?current/baseline-1:null;
  function changeLabel(value){
   const trend=el('span',Number.isFinite(value)?percent.format(value):'—','crypto-move');
   if(Number.isFinite(value)&&Math.abs(value)>=.00005)trend.classList.add(value>0?'is-up':'is-down');
   return trend;
  }
  const player=run.player;
  selectedTicker ??= world.crypto.pools.find(p=>p.price!=null)?.ticker ?? world.crypto.pools[0].ticker;
  const search=input('search','',{placeholder:'Tìm theo mã hoặc tên'});
  search.setAttribute('aria-label','Tìm mã tiền số');
  const symbols=el('div',null,'crypto-symbols');symbols.setAttribute('aria-label','Các mã tiền số');
  market.append(search,el('p','Biến động hôm nay · theo ngày game','crypto-watch-caption'),symbols);

  const tokenArt={
   SLV:'battery',NXR:'parcel',VTX:'wrench',TNV:'farm',AUR:'textile',PYX:'fridge',LRX:'circuit',
   AQS:'water',ZTR:'plastic',MWB:'shop',ORV:'brick',SKY:'camera',VLR:'deed',KRS:'metal',AST:'gadget'
  };
  function coinEmblem(ticker){
   const emblem=el('span',null,'crypto-emblem');
   emblem.append(art(tokenArt[ticker]||'coins'));
   return emblem;
  }

  function openCoin(ticker,from){
   cryptoReturnPage=from;
   selectCoin(ticker);
  }
  function selectCoin(ticker){
   selectedTicker=ticker;value.value='';
   if(cryptoPage!=='chart')showCryptoPage('chart');
   refresh();
  }
  function drawChart(pool){
   const series=cryptoPeriod==='day' ? pool.history.filter(p=>p.day>=world.day-29) : pool.tradeHistory.slice(-100);
   const ctx=canvas.getContext('2d'), left=120, right=925, top=24, bottom=253;
   ctx.clearRect(0,0,canvas.width,canvas.height);
   const label=point=>'Ngày '+(point.day+1)+(cryptoPeriod==='trade'?' · Phiên '+point.phase:'');
   const latest=series.at(-1);
   chartNote.textContent=latest ? label(latest)+' · '+price(latest.price) : pool.price==null?'Mã đang chờ thanh khoản để niêm yết.':'Chưa khớp lệnh. Giá niêm yết '+price(pool.price)+' · chọn 30 ngày game để xem giá mở cửa.';
   canvas.setAttribute('aria-label','Giá '+pool.ticker+' · '+chartNote.textContent);
   canvas.onpointermove=null;canvas.onpointerleave=null;
   canvas.hidden=!series.length;
   if(!series.length) return;
   const values=series.map(p=>p.price), min=Math.min(...values),max=Math.max(...values),pad=Math.max((max-min)*.12,max*.005,1e-9);
   const high=max+pad,low=Math.max(0,min-pad);
   const points=series.map((row,i)=>[series.length===1?(left+right)/2:left+(right-left)*i/(series.length-1),bottom-(row.price-low)/(high-low)*(bottom-top)]);
   ctx.font='18px system-ui';ctx.lineWidth=1;ctx.strokeStyle='#b6a77538';ctx.fillStyle='#dfd1a6';
   for(let i=0;i<=4;i++){
    const y=top+(bottom-top)*i/4;
    ctx.beginPath();ctx.moveTo(left,y);ctx.lineTo(right,y);ctx.stroke();ctx.fillText((high-(high-low)*i/4).toLocaleString('vi-VN',{minimumFractionDigits:2,maximumFractionDigits:Math.max(2,Math.min(8,Math.ceil(-Math.log10(pad))+2))}),8,y+5,left-17);
   }
   ctx.fillText(label(series[0]),left,286);
   if(series.length>1){ctx.textAlign='right';ctx.fillText(label(latest),right,286);ctx.textAlign='left';}
   const colors=latest.price>=series[0].price?['#b7e9ab','#89d09b55']:['#f0ab8e','#e3957755'];
   const gridImage=ctx.getImageData(0,0,canvas.width,canvas.height);
   function renderLine(activeIndex){
    ctx.putImageData(gridImage,0,0);
    ctx.beginPath();
    points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));
    ctx.strokeStyle=colors[0];ctx.lineWidth=3;ctx.stroke();
    if(points.length>1){
     const shading=ctx.createLinearGradient(0,top,0,bottom);
     shading.addColorStop(0,colors[1]);shading.addColorStop(1,'#00000000');
     ctx.lineTo(points.at(-1)[0],bottom);ctx.lineTo(points[0][0],bottom);ctx.closePath();
     ctx.fillStyle=shading;ctx.fill();
    }
    const [x,y]=points[activeIndex];
    if(activeIndex!==points.length-1){
     ctx.beginPath();ctx.moveTo(x,top);ctx.lineTo(x,bottom);
     ctx.strokeStyle='#f2d79d88';ctx.lineWidth=1;ctx.stroke();
    }
    ctx.beginPath();ctx.arc(x,y,5,0,Math.PI*2);ctx.fillStyle=colors[0];ctx.fill();
   }
   renderLine(points.length-1);
   canvas.onpointermove=event=>{
    const bounds=canvas.getBoundingClientRect(), position=(event.clientX-bounds.left)*960/bounds.width;
    const index=Math.max(0,Math.min(series.length-1,Math.round((position-left)/(right-left)*(series.length-1))));
    renderLine(index);
    chartNote.textContent=label(series[index])+' · '+price(series[index].price);
   };
   canvas.onpointerleave=()=>{
    renderLine(points.length-1);
    chartNote.textContent=label(latest)+' · '+price(latest.price);
   };
  }

  const value=input('number','',{min:.01,step:.01,required:true});
  const valueField=field('Số BD chi',value);
  const orderNote=el('p',null,'crypto-order-quote'), wallet=el('p',null,'crypto-order-wallet');
  const action=button('Xem lệnh mua',preview,'play-primary');
  const form=el('form',null,'crypto-order-form');
  form.onsubmit=event=>{event.preventDefault();preview();};action.type='submit';action.onclick=null;
  const sideButtons=['buy','sell'].map(side=>button(side==='buy'?'Mua':'Bán',()=>{
   cryptoSide=side;value.value='';updateOrder();value.focus();
  }));
  const label=valueField.firstChild;
  const sellSizes=el('div',null,'crypto-sell-sizes');
  sellSizes.setAttribute('role','group');sellSizes.setAttribute('aria-label','Tỷ lệ bán');
  for(const ratio of [.25,.5,.75,1]){
   sellSizes.append(button(String(ratio*100)+'%',()=>{
    value.value=String(player.cryptoHoldings[poolIndex()]*ratio);updateOrder();
   }));
  }
  const orderFields=el('div',null,'crypto-order-fields'), orderSummary=el('div',null,'crypto-order-summary');
  orderFields.append(group(...sideButtons),valueField,sellSizes);
  orderSummary.append(wallet,orderNote,action);
  form.append(orderFields,orderSummary);order.append(form);
  const poolIndex=()=>world.crypto.pools.findIndex(p=>p.ticker===selectedTicker);
  function quote(){
   const i=poolIndex(), amount=value.valueAsNumber;
   return playCryptoQuote(world,player,i,cryptoSide==='buy',amount);
  }
  function updateOrder(){
   const i=poolIndex(), pool=world.crypto.pools[i], buying=cryptoSide==='buy';
   order.dataset.side=buying?'buy':'sell';
   sideButtons.forEach((btn,index)=>btn.setAttribute('aria-pressed',String(index===(buying?0:1))));
   label.textContent=buying?'Số BD mua trước VAT':'Số '+pool.ticker+' bán · có thể nhập tùy chỉnh';
   value.step=buying?'.01':'any';value.min=buying?'.01':'0';
   sellSizes.hidden=buying;
   for(const option of sellSizes.children)option.disabled=player.cryptoHoldings[i]<=0;
   wallet.textContent='Khả dụng '+money(player.cash)+' · Đang giữ '+qty(player.cryptoHoldings[i])+' '+pool.ticker;
   const result=quote();
   action.textContent=buying?'Xem lệnh mua':'Xem lệnh bán';
   action.disabled=!result.ok||result.bd<=0||!value.validity.valid;
   orderNote.textContent=pool.launchDay==null?'Có thể đặt lệnh khi mã được niêm yết.':!value.value?'Nhập số lượng để xem giá khớp dự kiến.':
    result.ok?(buying?'Tổng trả '+money(result.settlement)+' · Dự kiến nhận '+qty(result.qty)+' '+pool.ticker:
     'Thực thu dự kiến '+money(result.settlement))+' · VAT '+money(result.tax):
    result.reason;
  }
  function preview(){
   if(!value.reportValidity())return;
   const result=quote();if(!result.ok||result.bd<=0)return;
   const buying=cryptoSide==='buy';
   const rate=(window.ECON_CONFIG.transactionTaxRatio??.10).toLocaleString('vi-VN',{style:'percent'});
   cryptoOrderDraft=value.value;
   sheet.close();
   confirmAction(buying?'Xác nhận mua':'Xác nhận bán','market',selectedTicker,
    [[buying?'Số Coin nhận':'Số Coin bán',qty(result.qty)+' '+selectedTicker],
     ['Giá khớp trung bình',price(result.bd/result.qty)],['Giá trị trước thuế',money(result.bd)],
     ['VAT ('+rate+')',money(result.tax)],[buying?'Tổng thanh toán':'Thực thu',money(result.settlement)]],
    buying?'cryptoBuy':'cryptoSell',selectedTicker,value.valueAsNumber,buying?result.qty:result.bd,true);
  }
  function refreshMarket(){
   const query=search.value.trim().toLowerCase();
   const choices=world.crypto.pools.filter(pool=>(pool.ticker+' '+pool.name).toLowerCase().includes(query));
   symbols.replaceChildren(...choices.map(pool=>{
    const item=button('',()=>{
     selectCoin(pool.ticker);
    },'crypto-symbol');
    const name=el('span');name.append(el('strong',pool.ticker),el('small',pool.name));
    const quote=el('span',null,'crypto-watch-quote');
    quote.append(el('strong',pool.price==null?'Chờ mở':price(pool.price)),changeLabel(change(pool.price,pool.previous)));
    item.append(coinEmblem(pool.ticker),name,quote);
    item.setAttribute('aria-pressed',String(pool.ticker===selectedTicker));return item;
   }));
   if(!choices.length)symbols.append(el('p','Không tìm thấy mã phù hợp.'));
  }
  function refreshMarketReport(){
   const audit=world.cryptoAudit();
   const liquidity=reportMode.value==='liquidity';
   const rows=audit.pools.map(pool=>{
    const symbol=button(pool.ticker+' · '+pool.name,()=>{
     openCoin(pool.ticker,'market');
    },'crypto-position-symbol');
    const spot=pool.price, circulation=pool.supply-pool.lockedCoin;
    if(liquidity)return [symbol,qty(pool.supply),spot==null?'—':money(circulation*spot),spot==null?'—':money(pool.supply*spot),
     money(pool.initialSeedBD),money(pool.topupBD),money(pool.reserveBD),qty(pool.reserveCoin),qty(pool.lockedCoin),qty(pool.held),
     pool.launchDay==null?'—':'Ngày '+(pool.launchDay+1)];
    return [symbol,spot==null?'Chờ mở':price(spot),changeLabel(change(spot,pool.phaseStartPrice)),
     changeLabel(change(spot,pool.previous)),changeLabel(pool.lastDayReturn),changeLabel(spot==null?null:world.cryptoReturn(pool,7)),
     qty(pool.dayBuyCount)+' / '+qty(pool.daySellCount),money(pool.dayBuyBD)+' / '+money(pool.daySellBD),
     pool.lastTradeDay==null?'—':'Ngày '+(pool.lastTradeDay+1)+' · Phiên '+pool.lastTradePhase];
   });
   const columns=liquidity?['Mã','Tổng cung','Vốn hóa lưu hành','Định giá toàn cung','Vốn ban đầu','Bổ sung thanh khoản',
    'BD trong AMM','Coin trong AMM','Coin còn khóa','Coin nhà đầu tư','Ngày niêm yết']:
    ['Mã','Giá (BD)','Phiên','Hôm nay','Hôm qua','7 ngày','Lệnh mua / bán','Khối lượng mua / bán','Giao dịch cuối'];
   marketScroll.replaceChildren(table(columns,rows));
  }
  function refreshPortfolio(){
   let totalCost=0,totalValue=0,totalPayout=0;
   const rows=world.crypto.pools.flatMap((pool,i)=>{
    const held=player.cryptoHoldings[i];
    if(!held)return [];
    const cost=player.cryptoCostBD[i];
    const payout=playCryptoQuote(world,player,i,false,held);
    totalCost+=cost;totalValue+=held*(pool.price??0);totalPayout+=payout.settlement??0;
    const symbol=button(pool.ticker,()=>{
     openCoin(pool.ticker,'portfolio');
    },'crypto-position-symbol');
    symbol.setAttribute('aria-label','Xem biểu đồ '+pool.ticker);
    return [[symbol,qty(held),price(cost/held),pool.price==null?'—':price(pool.price),
     money(cost),pool.price==null?'—':money(pool.price*held),payout.ok?money(payout.settlement):'—',changeLabel(change(pool.price==null?null:pool.price*held,cost))]];
   });
   const scroll=el('div',null,'crypto-portfolio-scroll');
   if(rows.length){
    scroll.append(table(['Mã','Số Coin','Giá vốn TB','Giá hiện tại','Vốn mua','Giá trị','Thực thu nếu bán hết','Lãi/lỗ (%)'],rows));
   }else scroll.append(el('p','Bạn chưa nắm giữ mã tiền số nào.'),button('Xem bảng thị trường',()=>showCryptoPage('market'),'play-primary'));
   const totals=el('div',null,'crypto-portfolio-totals');
   const metrics=[
    ['ledger','Vốn mua',totalCost],['market','Giá trị hiện tại',totalValue],
    ['coins','Thực thu nếu bán hết',totalPayout],['deed','Lãi/lỗ theo giá thị trường',totalValue-totalCost]
   ];
   metrics.forEach(([icon,label,amount],index)=>{
    const stat=el('div'), figure=el('strong',money(amount));
    stat.append(artLabel(icon,label),figure);
    if(index===3){
     const movement=changeLabel(totalCost?change(totalValue,totalCost):0);
     stat.append(movement);figure.className=movement.className;
    }
    totals.append(stat);
   });
   holdingsPanel.replaceChildren(totals,scroll);
  }
  function refreshTradeHistory(){
   const history=world.crypto.userTrades;
   if(!history.length){tradeHistory.replaceChildren(el('p','Bạn chưa có giao dịch.'));return;}
   const pageSize=20, pages=Math.ceil(history.length/pageSize);
   const end=history.length-historyPage*pageSize;
   const rows=history.slice(Math.max(0,end-pageSize),end).reverse().map(trade=>[
    'Ngày '+(trade.day+1)+' · Phiên '+trade.phase,trade.ticker,
    el('strong',trade.side==='buy'?'Mua':'Bán','crypto-move '+(trade.side==='buy'?'is-up':'is-down')),
    qty(trade.qty),price(trade.bd/trade.qty),money(trade.taxBD??0),money(trade.settlementBD??trade.bd)
   ]);
   const previous=button('Trang trước',()=>{historyPage--;refreshTradeHistory();});
   const next=button('Trang sau',()=>{historyPage++;refreshTradeHistory();});
   previous.disabled=historyPage===0;next.disabled=historyPage+1>=pages;
   const scroll=el('div',null,'crypto-portfolio-scroll');
   scroll.append(table(['Thời điểm','Mã','Lệnh','Số Coin','Giá khớp TB','VAT','BD thanh toán / thực thu'],rows));
   tradeHistory.replaceChildren(scroll,group(previous,el('span','Trang '+(historyPage+1)+' / '+pages),next));
  }
  const refresh=()=>{
   const i=poolIndex(), pool=world.crypto.pools[i];
   funds.textContent=money(player.cash);
   order.firstElementChild.textContent='Đặt lệnh '+pool.ticker;
   const [type,issuer,story]=cryptoProjects[pool.ticker] ?? ['Dự án địa phương',pool.name,'Hồ sơ đang được cập nhật.'];
   const quote=el('div',null,'crypto-heading-quote');
   quote.append(el('strong',pool.price==null?'Chờ niêm yết':price(pool.price)),changeLabel(change(pool.price,pool.previous)));
   const identity=el('div',null,'crypto-identity');
   const name=el('div');name.append(el('small',pool.ticker+' / BD'),el('h3',pool.name));
   identity.append(coinEmblem(pool.ticker),name);
   header.replaceChildren(identity,quote);
   dossier.replaceChildren(el('h3','Hồ sơ '+pool.ticker),el('small','DỰ ÁN HƯ CẤU · '+type),el('strong',issuer),el('p',story),
    table(['Chỉ số','Giá trị'],[
     ['Tổng cung',qty(pool.supply)+' '+pool.ticker],['Dự trữ thanh khoản',money(pool.reserveBD)],
     ['Đang lưu hành',qty(pool.supply-pool.lockedCoin-pool.reserveCoin)+' '+pool.ticker],
     ['Ngày niêm yết',pool.launchDay==null?'Chờ mở':'Ngày '+(pool.launchDay+1)],
     ['Lượt mua / bán',qty(pool.buyCount)+' / '+qty(pool.sellCount)]
    ]));
   refreshMarket();drawChart(pool);updateOrder();refreshPortfolio();refreshMarketReport();
   if(showHistory)refreshTradeHistory();
  };
  period.onchange=()=>{cryptoPeriod=period.value;drawChart(world.crypto.pools[poolIndex()]);};
  reportMode.onchange=refreshMarketReport;
  search.oninput=refreshMarket;value.oninput=updateOrder;
  if(cryptoPage==='chart'&&cryptoOrderDraft!==null){
   value.value=cryptoOrderDraft;
   cryptoOrderDraft=null;
   openSheet(true);
  }
  refresh();
  let lastTick=run.ticks;
  live=()=>{if(lastTick!==run.ticks){lastTick=run.ticks;refresh();}};
 }
 function renderAssets(world) {
  const lots=world.getUserStores().filter(lot=>!lot.statePlant);
  const tabs=el('div',null,'play-segments land-tabs');
  for(const [page,label] of [['mine','Đất của bạn · '+lots.length],['map',planningMapName]]){
   const item=button(label,()=>openAssetPage(page));
   item.setAttribute('aria-pressed',String(assetPage===page));tabs.append(item);
  }
  body.append(tabs);
  if(assetPage==='map'){renderLandPicker(world);return;}
  if(!lots.length){body.append(box('Đất của bạn',el('p','Bạn chưa sở hữu lô đất nào.'),button('Xem bản đồ',()=>openAssetPage('map'),'play-primary')));return;}
  const cards=el('div',null,'owned-land-grid');body.append(cards);
  const updates=[];
  const ownership=lots.map(lot=>lot.id+':'+lot.status).join(',');
  for (const lot of lots) {
   const price = input('number',lot.askingPrice || Math.max(1,Math.round(world.propertyValue(lot)*100)/100),{min:.01,step:.01,required:true});
   const facts=el('div');
   const refreshFacts=()=>facts.replaceChildren(landFacts(world,world.landGrid.tile(lot.tileIndex),lot,false));
   refreshFacts();
   updates.push(refreshFacts);
   const controls = [facts];
   if (lot.kind === 'land' && lot.status === 'active') {
    const compatible = sectors.filter(s => run.player.licenses.includes(s.id) && (s.kind === 'agriculture' ? 'agriculture' : 'civil') === lot.landType);
    if (compatible.length) {
     const use = select(compatible.map(s => [s.id,s.name + ' · xây từ ' + money(s.buildCostBD)]));
     controls.push(group(field('Ngành đã đăng ký',use), button('Xem chi phí xây', () => {
      const choice = world.getSector(use.value);
      confirmAction('Xây cơ sở',SECTOR_ART[choice.id] || 'house',choice.name,
       [['Chi phí xây cơ bản',money(choice.buildCostBD)],['Phí thao tác',PLAY_ECONOMY.coinCost.build + ' Coin'],['Chi phí khác','Thuế và hàng nhập ban đầu tính theo cơ sở.']],
       'build',lot.id,choice.id);
     })));
    } else controls.push(button('Đăng ký ngành để xây',() => {businessPage='licenses';show('business');}));
   }
   controls.push(group(field('Giá rao bán', price),button(lot.status==='for_sale'?'Cập nhật giá rao':'Rao bán',()=>{
    if(price.reportValidity())transact('list',lot.id,price.valueAsNumber);
   })));
   cards.append(illustratedBox('Ô ('+(lot.x+layout.minX)+', '+(lot.y+layout.minY)+')',
    SECTOR_ART[lot.sectorId] || (lot.landType==='agriculture'?'farm':'house'),'',...controls));
  }
  let tick=run.ticks;
  live=()=>{
   if(tick===run.ticks)return;
   tick=run.ticks;
   const current=world.getUserStores().filter(lot=>!lot.statePlant).map(lot=>lot.id+':'+lot.status).join(',');
   if(current!==ownership){render();return;}
   for(const refresh of updates)refresh();
  };
 }
 function renderSupply(world) {
  const lots = world.getUserStores().filter(p => ['industry','agriculture'].includes(p.kind));
  body.append(illustratedBox('Nông trại và xưởng','farm',lots.length+' cơ sở sản xuất',button('Chọn đất xây cơ sở',()=>show('assets'))));
  for (const lot of lots) {
   const sector=world.getSector(lot.sectorId), crop=sector.products[lot.cropIndex];
   body.append(box(sector.name+' #'+lot.id,el('p',lot.kind==='agriculture' ? (crop?.name||'Chờ xuống giống')+' · '+lot.qty+' đơn vị · Ngày thu hoạch '+(lot.harvestDay+1) : 'Đã sản xuất '+lot.producedUnitsTotal+' đơn vị · '+lot.tendersWon+' đơn trúng thầu')));
  }
  body.append(box('Đơn sản xuất đang mở',world.factoryOpenOrders.length ? table(['Mặt hàng','Số lượng'],world.factoryOpenOrders.map(o=>[o.product,o.quantity])) : el('p','Chưa có đơn mở trong kỳ này.')));
 }
 function renderLottery(world) {
  const code = input('text','',{maxLength:6,inputMode:'numeric',placeholder:'000000',pattern:'[0-9]{6}'});
  const info = el('p');
  live = () => {
   const data = world.lotteryAudit();
   info.textContent = 'Vé kỳ này ' + (data.userTickets.join(', ') || 'chưa có') + ' · Kỳ quay ngày ' + (world.lottery.drawDay + 1) +
    (data.lastDraw ? ' · Kết quả gần nhất ' + world.lotteryFormat(data.lastDraw.number) : '');
  };
  const prizes=el('div'), ticketsLive=live, results=el('div');
  let previousTick=-1;
  live=()=>{if(previousTick===run.ticks)return;previousTick=run.ticks;ticketsLive();const a=world.lotteryAudit();prizes.replaceChildren(table(['Quỹ giải 1','Quỹ giải 2','Quỹ giải 3'],[[1,2,3].map(t=>money(a.pools[t]))]),el('p','Vé đã bán hôm nay · '+a.ticketsToday+'   /   Tổng đã trả thưởng · '+money(a.paidTotal)));
   results.replaceChildren(a.draws.length?table(['Ngày','Bộ số','Số vé','Doanh thu','Đã trả thưởng'],a.draws.slice(0,15).map(draw=>[
    draw.day+1,world.lotteryFormat(draw.number),draw.tickets,money(draw.revenue),money(draw.totalPaid)])):el('p','Chưa có kỳ quay nào.'),
    table(['Quỹ xổ số','Giá trị'],[['Thu tích lũy',money(a.revenueTotal)],['Đã chuyển ngân khố',money(a.remittedToGovernmentBD)],['Tồn quỹ',money(a.treasuryCash)]]));
  };
  body.append(illustratedBox('Vé số Nhà nước','ticket',money(window.ECON_CONFIG.lotteryTicketPriceBD) + '/vé', prizes,info,
   group(field('Sáu chữ số',code),button('Mua vé',()=>{ if (/^\d{6}$/.test(code.value)) transact('lottery',code.value); else status('Nhập đủ sáu chữ số.'); })),
   actionButton('Mua 1 vé ngẫu nhiên','randomTicket',1)));
  reportDetails('Kết quả các kỳ quay và quỹ xổ số',results);
 }

 if (!save?.profile) {show('profile');return;}
 tab = 'profile'; close.hidden = back.hidden = true; dialog.showModal(); status('Đang mở bản lưu…');
 (async () => {
  run = createPlayEconomy(save.profile,layout);
  const advance = async end => {
   while (run.ticks < end) {
    playAdvance(run,Math.min(8,end-run.ticks));
    await new Promise(resolve => setTimeout(resolve,0));
   }
  };
  for (const [tick, action, ...args] of save.commands) {
   if (run.ticks < tick) await advance(tick);
   playCommand(run, action, ...args);
  }
  await advance(save.ticks);
  if(save.profile)persist();
  startClock();
  if (run.funding) {tab = 'launcher'; render(); dialog.close();}
  else {show('profile');if(previousProfile)status('Kịch bản Simulator mới · Hồ sơ nhân vật đã được giữ lại.');}
 })().catch(error => { console.error(error); status('Không thể khôi phục hồ sơ trên thiết bị này.'); });
}
