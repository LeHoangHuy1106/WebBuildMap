'use strict';

const PLAY_BANK_INTERIOR_ENABLED=false;

function openEconomyGameplay(character,appearance,activityFraction,atmospherePanel,minimap) {
 document.title = 'Khởi Nghiệp';
 const storage = window.wmPlayStorage;
 const layout = currentTownLayout();
 installTownGrid(layout);
 const baseKey = 'khoi-nghiep-v64/' + layout.key;
 const config = window.ECON_CONFIG;
 const legacyLoanTerm=300;
 const loanTerm=config.bankLoanTermGameDays??100;
 let fingerprint=2166136261;
 // Restore the fields used to key older saves. The new reference prices yield the same BD values.
 const legacyPricing=config.fxVNDPerBD===26000&&config.landBaseVNDPerM2ByLevel.every((price,index)=>price===(50+5*index)*26000)
  ?{
   fxVNDPerBD:25980,
   landBaseVNDPerM2ByLevel:[1299000,1428900,1558800,1688700,1818600],
   landPriceModelStatus:'Giá game mốc Lv1 đúng 5.000 BD/ô 100 m² (1.299.000 VND/m² khi tỷ giá 25.980); Lv5 7.000 BD/ô (mức thử). Biến động mạnh theo đất được mua, không theo mật độ dân số. KHÔNG phải bảng giá nhà nước.'
  }:{};
 for(const ch of JSON.stringify(config,(key,value)=>key==='cryptoOpeningReserveRatio'?undefined:key==='bankLoanTermGameDays'?legacyLoanTerm:legacyPricing[key]??value)) fingerprint=Math.imul(fingerprint^ch.charCodeAt(0),16777619);
 const key=baseKey+'/'+(fingerprint>>>0).toString(36);
 const profileKey=baseKey+'/profile';
 const currencyLabels={BD:'BD · Đồng game',USD:'USD · Đô la Mỹ',VND:'VND · Đồng Việt Nam'};
 const exchangeRates={BD:1,USD:1,VND:config.fxVNDPerBD};
 let currency='BD';
 const currencyKey='khoi-nghiep/display-currency';
 try{
  const storedCurrency=storage?.getItem(currencyKey);
  if(Object.hasOwn(exchangeRates,storedCurrency))currency=storedCurrency;
 }catch{}
 const numericFormat=(minimumFractionDigits,maximumFractionDigits)=>new Intl.NumberFormat('en-US',{minimumFractionDigits,maximumFractionDigits,useGrouping:'always'});
 const bd=numericFormat(2,2), vnd=numericFormat(0,0), numberFormat=numericFormat(0,8);
 const num=value=>numberFormat.format(value);
 const money=value=>(currency==='VND'?vnd:bd).format(Number(value||0)*exchangeRates[currency])+' '+currency;
 const moneyText=(text='')=>currency==='BD'?text:String(text??'')
  .replace(/(-?\d[\d,]*(?:\.\d+)?) BD\b/g,(_,value)=>money(Number(value.replaceAll(',',''))));
 const sectors = window.ECON_CONFIG.sectors;
 const referenceCatalog = window.KHOI_NGHIEP_CATALOG_V64;
 const kinds = {retail:'Bán lẻ',food:'Ăn uống',service:'Dịch vụ',realestate:'Nhà đất',agriculture:'Nông nghiệp',industry:'Sản xuất'};
 const states = {active:'Đang hoạt động',paused:'Tạm ngưng',for_sale:'Đang rao bán',bank_sale:'Ngân hàng thanh lý'};
 const el = (tag, text, cls) => {
  const node = document.createElement(tag);
  if (text != null) node.textContent = typeof text==='number'?num(text):text;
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
 const amountInput=(initial,{min=0,max=Infinity,digits=2,monetary=false}={})=>{
  const node=input('text',initial===''?'':num(initial*(monetary?exchangeRates[currency]:1)),{inputMode:digits&&!(monetary&&currency==='VND')?'decimal':'numeric',required:true});
  const read=(precision=digits,minimum=min,asMoney=monetary)=>{
   const rate=asMoney?exchangeRates[currency]:1;
   const inVND=asMoney&&currency==='VND';
   const raw=window.ECON_PARSE_AMOUNT(node.value,inVND?0:precision);
   const step=rate/10**precision;
   const onStep=!inVND||Number.isInteger(raw/step);
   const value=raw/rate;
   const valid=Number.isFinite(value)&&value>=minimum&&value<=max&&onStep;
   node.setCustomValidity(valid?'':inVND?'Nhập số tiền hợp lệ theo bội số '+num(step)+' VND.':precision?'Nhập số hợp lệ, ví dụ 1,234.50.':'Nhập số nguyên trong giới hạn cho phép.');
   return valid?value:NaN;
  };
  return {node,read};
 };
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
    else cell.textContent=typeof item==='number'?num(item):item;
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
  else dialog.close();
 }, 'play-phone-back');
 const close = button('×', () => dialog.close(), 'play-phone-close');
 back.setAttribute('aria-label', 'Về màn hình chính');
 close.setAttribute('aria-label', 'Đóng cửa sổ');
 const header = el('header'); header.append(back, title, close);
 const msg = el('div', '', 'play-message'), body = el('div', null, 'play-body');
 msg.setAttribute('role', 'status');
 const lotteryToast=el('div',null,'lottery-toast');
 lotteryToast.setAttribute('role','status');
 lotteryToast.setAttribute('aria-atomic','true');
 dialog.setAttribute('aria-label', 'Khởi Nghiệp');
 screen.append(header, msg, body);
 dialog.append(screen,lotteryToast);
 const hud = el('div', null, 'play-wallet');
 hud.setAttribute('aria-label','Nhân vật, số dư và dân số');
 const cash = el('strong'), coins = el('strong'), clock = el('span', null, 'play-wallet-day');
 const characterName=el('strong');
 const identity=el('div',null,'play-wallet-identity');
 const avatar=el('div',null,'play-wallet-avatar');
 avatar.append(art('profile'));
 const portrait=character?.idle?.down?.[0]||character?.frames?.down?.[0];
 mainLookPortraits.get(portrait)?.then(image=>{
  const canvas=Object.assign(el('canvas'),{width:96,height:96});
  canvas.setAttribute('aria-hidden','true');
  const portraitArt=mainLookBitmap(image,appearance);
  const size=Math.min(image.naturalWidth,image.naturalHeight*.62);
  canvas.getContext('2d').drawImage(portraitArt,(image.naturalWidth-size)/2,image.naturalHeight*.05,size,size,0,0,96,96);
  avatar.replaceChildren(canvas);
 }).catch(()=>{});
 const identityCopy=el('div',null,'play-wallet-identity-copy');
 identityCopy.append(characterName,clock);
 identity.append(avatar,identityCopy);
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
 const population=el('strong'),activity=el('strong');
 const populationPanel=el('div',null,'play-wallet-population');
 for(const [caption,value] of [['Dân số',population],['Dân số hoạt động',activity]]){
  const metric=el('div',null,'play-wallet-value');
  metric.append(el('small',caption),value);populationPanel.append(metric);
 }
 const activityFormat=new Intl.NumberFormat('en-US',{style:'percent',maximumFractionDigits:1});
 const townInfo=el('div',null,'play-wallet-town');
 townInfo.append(populationPanel,atmospherePanel);
 hud.append(identity,walletItem('cash','bank','Tiền mặt',cash),walletItem('coins','coins','Coin',coins),townInfo);
 const settingsShortcut=button('',()=>show('settings'),'play-hud-settings');
 settingsShortcut.setAttribute('aria-label','Cài đặt');
 settingsShortcut.title='Cài đặt';
 settingsShortcut.append(art('settings'));
 let hudConcealed=false;
 const eye=button('',()=>{
  hudConcealed=!hudConcealed;
  const label=hudConcealed?'Hiện giao diện':'Ẩn giao diện';
  eye.setAttribute('aria-label',label);
  eye.setAttribute('aria-pressed',String(hudConcealed));
  eye.title=label;
  document.documentElement.classList.toggle('play-hud-concealed',hudConcealed);
  updateDockVisibility();
 },'play-hud-eye');
 eye.setAttribute('aria-label','Ẩn giao diện');
 eye.setAttribute('aria-pressed','false');
 eye.title='Ẩn giao diện';
 eye.append(el('span',null,'play-hud-eye-mark'));
 const hudTools=el('div',null,'play-hud-tools');
 hudTools.append(settingsShortcut,eye);
 hud.hidden = hudTools.hidden = true;
 const dock = el("nav",null,"town-dock"); dock.hidden=true; dock.setAttribute("aria-label","Chức năng gameplay");
 const personalDock=el('nav',null,'town-personal-dock');
 personalDock.hidden=true;personalDock.setAttribute('aria-label','Cá nhân và tài sản');
 const updateDockVisibility=()=>{
  personalDock.hidden=dock.hidden=!run?.funding||hudConcealed;
 };
 const placeHud=inRoom=>{
  if(inRoom&&hud.parentElement!==dialog)dialog.append(hud);
  if(!inRoom&&hud.parentElement===dialog)hudTools.before(hud);
 };
 const mount=()=>{
  (document.fullscreenElement||document.body).append(hud,hudTools,personalDock,dock,dialog);
  if(dialog.classList.contains('play-bank-interior')&&dialog.open)placeHud(true);
 };
 mount();
 document.addEventListener('fullscreenchange', () => {
  const reopen = dialog.open;
  if (reopen) dialog.close();
  mount();
  if(reopen){dialog.showModal();placeHud(dialog.classList.contains('play-bank-interior'));}
 });

 let previousProfile=false, simulationBusy=false;
 let save, run, tab, live = () => {}, timer, stale = false, review = null, localBack = null;
 try {
  save = JSON.parse(storage?.getItem(key) || 'null');
  if(!save){
   const previous=JSON.parse(storage?.getItem(profileKey)||'null') ?? JSON.parse(storage?.getItem(baseKey)||'null')?.profile;
   if(previous){save={profile:previous,ticks:0,commands:[],initialLoanTerm:loanTerm,revisedLandScarcity:true};previousProfile=true;}
  }
 } catch { save = null; }
 const status = (text, isError = false) => {msg.textContent = moneyText(text);msg.classList.toggle('is-error', isError);};
 const persist = () => {
  try { if (!storage) throw Error(); storage.setItem(key, JSON.stringify(save)); storage.setItem(profileKey,JSON.stringify(save.profile)); }
  catch { status('Không ghi được bản lưu trên thiết bị này.'); }
 };
 const update = () => {
  if (!run) return;
  characterName.textContent=run.player.name;
  hud.dataset.currency=currency;
  cash.textContent = money(run.player.cash);
  coins.textContent = num(run.coin);
  const gameMinute=window.playWorldMinute?.()??0;
  const activeShare=activityFraction(gameMinute);
  population.textContent=num(run.world.population);
  activity.textContent=num(Math.round(run.world.population*activeShare))+' ('+activityFormat.format(activeShare)+')';
  clock.textContent=stale?'Đang mở ở tab khác':'Ngày '+num(run.world.day+1);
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
 const lotteryStatus = (text,isError = false) => {
  status('');
  const toast=el('div',null,'lottery-toast-card');
  toast.classList.toggle('is-error',isError);
  if(isError){
   const icon=el('span','!','lottery-toast-error-icon');
   icon.setAttribute('aria-hidden','true');
   toast.append(icon);
  }else toast.append(art('ticket'));
  toast.append(el('strong',moneyText(text)));
  toast.addEventListener('animationend',()=>toast.remove(),{once:true});
  lotteryToast.replaceChildren(toast);
 };
 const transact = (action, ...args) => {
  const isLottery=action==='lottery';
  const report=isLottery?lotteryStatus:status;
  if(simulationBusy){report('Đang chạy mô phỏng. Hãy chờ lượt này hoàn tất.',true);return;}
  if(stale){report('Tải lại tab này để tiếp tục.',true);return;}
  const result = playCommand(run, action, ...args);
  save.commands.push([run.ticks, action, ...args]); persist();
  if(result?.ok&&isLottery)lotteryDraft='000000';
  if(result?.ok&&tab==='bank'&&action==='borrow')bankSection='contracts';
  render();
  report(result?.ok ? receipts[action] || 'Đã thực hiện.' : result?.reason || 'Chưa thể thực hiện trong trạng thái hiện tại.', !result?.ok);
 };
 const actionButton = (label, action, ...args) => button(label, () => transact(action, ...args));
 const receipts = {
  lottery:'Đã mua vé số.',
  cryptoBuy:'Đã khớp lệnh mua.',cryptoSell:'Đã khớp lệnh bán.',
  settleContract:'Đã tất toán hợp đồng.',
  payInstallmentEarly:'Đã thanh toán trước kỳ kế tiếp.',
  list:'Đã lưu giá rao bán.',listing:'Đã mua bất động sản.',
  license:'Đã cấp giấy phép kinh doanh.',land:'Đất đã vào Tài sản.',build:'Đã mở cơ sở mới.',
  restock:'Hàng đã vào kho.',borrow:'Đã giải ngân khoản vay.',repay:'Đã ghi nhận khoản trả nợ.',
  rent:'Đã thuê xưởng.', seed:'Đã đăng ký lứa mới.',order:'Đã nhận đơn hàng.'
 };
 const show = page => {
  review = null;
  if(page==='crypto'){cryptoPage='market';cryptoOrderDraft=null;}
  if(page==='bank'){
   bankSection=null;
   bankInteriorActive=PLAY_BANK_INTERIOR_ENABLED;
   if(bankInteriorActive){
    bankRoom=RoomLayouts.readSaved().rooms.find(room=>room.id==='bank');
    bankRoomPosition={...bankRoom.spawn};
   }
  }
  if(page==='lottery'){lotteryHistoryTab='draws';lotteryDraft='000000';}
  tab=page;status('');render();if(!dialog.open)dialog.showModal();update();
 };
 const dismissReview = () => {
  const bankContractId=review?.bankContractId;
  review=null;status('');render(bankContractId);
 };
 const confirmAction = (title, icon, subject, rows, action, ...args) => {
  const bankContractId=action==='settleContract'||action==='payInstallmentEarly'?args[0]:null;
  review = {title,icon,subject,rows,action,bankContractId,submit:() => {review = null;if(tab==='crypto')cryptoOrderDraft=null;transact(action,...args);}};
  status('');render();
 };
 dialog.addEventListener('cancel', event => {
  if (localBack || review) {event.preventDefault(); (localBack || dismissReview)();}
  else if(!run?.funding||dialog.classList.contains('play-bank-interior'))event.preventDefault();
 });
 dialog.addEventListener('close',()=>{review=null;lotteryToast.replaceChildren();if(!dialog.open)placeHud(false);});

 const views = {
  profile: ['Cá nhân', 'profile', 'clay'], home: ['Tài khoản', 'ledger', 'moss'],
  bank: ['Ngân hàng', 'bank', 'jade'], business: ['Cửa hàng', 'shop', 'spice'],
  opponents:['Đối thủ','jobs','clay'],government:['Ngân khố','bank','jade'],crypto:['Tiền số','market','indigo'],assets: ['Bất động sản', 'deed', 'indigo'], supply: ['Nông sản', 'farm', 'leaf'],
  market: ['Thị trường', 'market', 'lake'], lottery: ['Vé số', 'ticket', 'berry'], coin: ['Coin', 'coins', 'honey'],
  map: ['Bản đồ', 'deed'],
  jobs: ['Việc làm', 'jobs', 'plum'], settings: ['Cài đặt', 'settings', 'slate']
 };
 const personalPages=new Set(['profile','home','business','supply','coin','map']);
 let dockPress;
 for (const [page,[label,icon]] of Object.entries(views)) {
  if(page==='settings')continue;
  const mapIcon=page==='map'&&minimap?.querySelector('canvas');
  const picture=mapIcon?Object.assign(el('img',null,'play-art'),{src:mapIcon.toDataURL(),alt:'',draggable:false}):art(icon);
  if(mapIcon)picture.classList.add('play-map-icon');
  const item=button('',async()=>{
   dockPress?.cancel();
   dockPress=null;
   if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
    const press=picture.animate([
     {transform:'scale(1)'},{transform:'scale(.86)',offset:.36},{transform:'scale(1.13)',offset:.8},{transform:'scale(1)'}
    ],{duration:185,easing:'ease-out'});
    dockPress=press;
    try{await press.finished;}catch{return;}
    if(dockPress!==press)return;
    dockPress=null;
   }
   show(page);
  },'town-hud-action');
  item.append(picture,el('span',label));item.dataset.page=page;
  (personalPages.has(page)?personalDock:dock).append(item);
 }
 function renderWorldMap() {
  if(!minimap){
   body.append(box('Bản đồ chưa tải được.'));
   return;
  }
  const mapPanel=el('section',null,'play-world-map');
  const legend=el('ul',null,'play-world-map-legend');
  for(const [label,color] of [
   ['Vị trí của bạn','#fff'],['Sông',gameplayMinimapColors.river],['Đường và cầu',gameplayMinimapColors.road],
   ['Đất nông nghiệp',gameplayMinimapColors.farm],['Đất và công trình',gameplayMinimapColors.land]
  ]){
   const item=el('li',label),swatch=el('span');
   swatch.style.backgroundColor=color;
   item.prepend(swatch);legend.append(item);
  }
  mapPanel.append(minimap,legend);body.append(mapPanel);
 }
 function render(bankContractId) {
  localBack = null;
  live = () => {};
  const bankPayment=review?.action==='settleContract'||review?.action==='payInstallmentEarly';
  const splitReceipt=bankPayment||review?.action==='cryptoBuy'||review?.action==='cryptoSell';
  body.replaceChildren(); body.scrollTop = 0;
  dialog.dataset.screen = review ? "review" : tab;
  dialog.classList.toggle('play-crypto-screen',tab==='crypto');
  dialog.classList.toggle('play-bank-screen',tab==='bank');
  const bankRoom=tab==='bank'&&!review&&bankInteriorActive;
  dialog.classList.toggle('play-bank-interior',bankRoom);
  placeHud(bankRoom);
  dialog.classList.toggle('play-receipt-review',splitReceipt);
  dialog.classList.toggle('play-planning-map', !review && tab==='assets' && assetPage==='map');
  const ready = Boolean(run?.funding);
  dialog.classList.toggle('play-phone', ready);
  title.textContent = review?.title || (dialog.classList.contains('play-planning-map') ? planningMapName : tab === 'catalog' ? 'Danh mục hàng hóa' : tab === 'simulation' ? 'Giả lập Phase' : tab === 'crypto' ? 'Sàn Tiền số' : tab === 'lottery' ? 'Công ty Xổ số' : views[tab]?.[0] || 'Hồ sơ nhân vật');
  const bankScreen=tab==='bank'&&!review;
  if(bankScreen||bankPayment)title.prepend(art('bank'));
  if(tab==='crypto')title.prepend(art('market'));
  if(tab==='lottery'&&!review)title.prepend(art('ticket'));
  back.textContent=bankScreen||bankPayment||tab==='crypto'||tab==='lottery'?'←':'‹';
  close.textContent='×';
  close.setAttribute('aria-label','Đóng cửa sổ');
  close.hidden=!ready||bankScreen;
  hud.hidden=hudTools.hidden=!ready;
  updateDockVisibility();
  back.hidden=!ready||bankRoom;
  back.setAttribute('aria-label',review || tab === 'catalog' ? 'Quay lại' : 'Về màn hình chính');
  if (review) {
   const reviewRows=splitReceipt?review.rows.slice(0,-1):review.rows;
   const breakdown = el('dl',null,'play-breakdown');
   const bankIcons=review.action==='payInstallmentEarly'?['ledger','coins','deed']:['coins','ledger','deed'];
   for (const [index,[label,value]] of reviewRows.entries()){
    const term=el('dt',label);
    if(bankPayment)term.prepend(art(bankIcons[index]));
    breakdown.append(term,el('dd',value));
   }
   const payment=splitReceipt||['land','build','listing'].includes(review.action);
   const actions=group(button('Quay lại',dismissReview),button('Xác nhận',review.submit,'play-primary'));
   if(payment){
    const receipt=el('article',null,'town-invoice');
    const receiptTitle=review.action==='payInstallmentEarly'?'Phiếu thanh toán kỳ vay':bankPayment?'Phiếu tất toán dự kiến':
     review.action==='cryptoSell'?'Phiếu bán dự kiến':'Hóa đơn dự kiến';
    receipt.append(el('small',(bankPayment?'NGÂN HÀNG KHỞI NGHIỆP':'KHỞI NGHIỆP')+' · NGÀY '+num(run.world.day+1)),el('h3',receiptTitle),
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
   case 'map': renderWorldMap(); break;
   case 'simulation': renderSimulation(); break;
   case 'catalog': renderCatalog(); break;
   case 'profile': body.append(identityCard()); break;
   case 'bank': renderBank(world, player, bankContractId); break;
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
    live = () => {amount.textContent = num(run.coin) + ' Coin · +30 Coin mỗi ngày game';};
    body.append(illustratedBox('Ví Coin','coins','',amount, el('p', 'Đăng ký ngành 3 Coin · Mua đất hoặc cơ sở 5 Coin · Xây 5 Coin.'),
     el('small', 'Gói mua Coin và quảng cáo cần tích hợp dịch vụ trên thiết bị.')));
    break;
   }
   case 'settings':
    body.append(renderCurrencySettings(),illustratedBox('Mô phỏng','market','Chạy nhanh từng Phase của nền kinh tế.',simulationShortcut),
     illustratedBox('Bản lưu trên thiết bị','settings','',el('p','Tiến độ được lưu trên trình duyệt này. Đồng hồ chạy khi View đang hiển thị.'),
     Object.assign(el('a','Mở Simulator v64'),{href:'view/economy-v64/index.html',target:'_blank',rel:'noopener'}),
     Object.assign(el('a','Chỉnh bố cục phòng'),{href:'/editRoom/',target:'_blank',rel:'noopener'}),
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

 function renderCurrencySettings(){
  const choices=select(Object.entries(currencyLabels));
  const source=select(Object.entries(currencyLabels));
  choices.value=currency;
  choices.onchange=()=>{
   currency=choices.value;
   try{storage?.setItem(currencyKey,currency);}catch{}
   render();
  };
  const amount=input('text','1',{inputMode:'decimal'});
  const conversion=el('div',null,'play-currency-values');
  conversion.setAttribute('aria-live','polite');
  const convert=()=>{
   const value=window.ECON_PARSE_AMOUNT(amount.value);
   if(!Number.isFinite(value)){conversion.replaceChildren();return;}
   const base=value/exchangeRates[source.value];
   conversion.replaceChildren(...Object.entries(exchangeRates).map(([unit,rate])=>el('strong',num(base*rate)+' '+unit)));
  };
  source.onchange=amount.oninput=convert;
  convert();
  const calculator=el('div',null,'play-currency-calculator');
  calculator.append(group(field('Số tiền quy đổi',amount),field('Đơn vị nguồn',source)),conversion);
  const panel=illustratedBox('Tiền tệ','bank','1 BD = 1 USD = '+num(exchangeRates.VND)+' VND',
   field('Hiển thị tiền bằng',choices),calculator);
  panel.classList.add('play-currency-settings');
  return panel;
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
   coins.textContent='Coin · '+num(run.coin);
   const properties=world.getUserStores().filter(lot=>!lot.statePlant);
   const lots=new Set(properties.filter(lot=>Number.isInteger(lot.tileIndex)).map(lot=>lot.tileIndex));
   const stores=properties.filter(lot=>lot.kind!=='land');
   const parts=[
    ['bank','Tiền mặt',money(account.cash),'Ngân hàng',()=>show('bank')],
    ['deed','Bất động sản',money(account.realEstate),'Tổng số bất động sản: '+num(lots.size),()=>openAssetPage('mine')],
    ['shop','Tổng số cửa hàng',num(stores.length),'Cửa hàng của bạn',()=>{businessPage='stores';show('business');}],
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
     ticker,num(quantity),money(value)
    ]))]:[]),group(button('Quản lý đất',()=>openAssetPage('mine')),button('Cửa hàng',()=>show('business'))));
   const logs=world.logs.filter(entry=>entry.type==='user'||entry.message.startsWith(player.name+' ')).slice(0,8);
   journal.replaceChildren(el('h3','Nhật ký tài khoản'),...(logs.length?logs.map(entry=>el('p',moneyText(entry.message))):[el('p','Chưa có giao dịch.')]));
  };
 }

 function renderSimulation() {
  localBack=()=>show('settings');
  back.setAttribute('aria-label','Về Cài đặt');
  const summary=el('p'), progress=el('p');
  progress.setAttribute('role','status');
  const maximum=10000;
  const amount=input('number',1,{min:1,max:maximum,step:1,required:true});
  const presets=group(button('+1 Phase',()=>{amount.value='1';}),button('+10 Phase',()=>{amount.value='10';}),
   button('+1 ngày game',()=>{amount.value=String(config.phasesPerGameDay);}));
  const form=el('form',null,'play-box play-sim-panel');
  const submit=Object.assign(el('button','Chạy mô phỏng','play-primary'),{type:'submit'});
  form.append(artLabel('market','Simulator v64', '300 NPC · '+num(config.phasesPerGameDay)+' Phase mỗi ngày game'),
   summary,presets,field('Số Phase cần chạy',amount),progress,submit);
  body.append(form);
  live=()=>{
   summary.textContent='Ngày '+num(run.world.day+1)+' · Phase '+num(run.world.phase)+'/'+num(config.phasesPerGameDay);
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
     progress.textContent='Đã chạy '+num(done)+' / '+num(count)+' Phase';
     persist();
     update();
     if(done<count)await new Promise(resolve=>setTimeout(resolve,0));
    }
   } catch(error) {
    console.error(error);
    progress.textContent='Mô phỏng dừng ở '+num(done)+' Phase.';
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
   save = {profile: {name: clean, birth: birth.value, seed, id: 'KN-' + seed.toString(36).toUpperCase(), appearance: mainLookSaved()}, ticks: 0, commands: [],initialLoanTerm:loanTerm,revisedLandScarcity:true};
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
  const {card:bank,balance}=bankBalanceCard();
  const previous=live;
  live=()=>{previous();balance.textContent=money(run.player.cash);};
  const wallet=el('section',null,'town-card-wallet');wallet.append(card,bank);return wallet;
 }
 function bankBalanceCard(){
  const card=el('article',null,'town-bank-card'), balance=el('strong');
  card.append(art('bank'),el('h3','Ngân hàng Khởi Nghiệp'),el('span',null,'town-card-chip'),
   el('small','SỐ DƯ KHẢ DỤNG'),balance,el('p',save.profile.name));
  return {card,balance};
 }
 function startingLoanForm() {
  const {node:amount,read}=amountInput(PLAY_ECONOMY.startingLoanMax,{min:1,max:PLAY_ECONOMY.startingLoanMax,digits:0,monetary:true});
  return group(field('Số tiền vay ('+currency+')',amount), button('Xác nhận vay khởi đầu', () => {
   if (stale) {status('Tải lại tab này để tiếp tục.'); return;}
   const value=read();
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
   startingLoanForm()), illustratedBox('Tự kiếm tiền','jobs','Nghề kiếm tiền sẽ được mở ở bản sau.',
   button('Bắt đầu với '+money(0), () => {if (stale) return; transact('funding','earn'); startClock(); show('jobs');})));
 }
 let bankSection=null,bankSort='latest',bankInteriorActive=false,bankRoomPosition,bankRoom;
 const bankLoanLabels={startup:'Vay khởi đầu',in_game:'Thế chấp',unsecured:'Tín chấp'};
 function renderBank(world, player, bankContractId) {
  const dashboard=el('div',null,'bank-dashboard');
  const summary=el('section',null,'bank-lobby-summary');
  const {card:balanceCard,balance}=bankBalanceCard();
  const metrics=el('div',null,'bank-metrics');
  const debtTotals=[['Dư nợ gốc','coins'],['Lãi quá hạn','deed']].map(([label,icon])=>{
   const value=el('strong'),card=el('div'),copy=el('div',null,'bank-metric-copy');
   copy.append(el('span',label),value);
   card.append(art(icon),copy);metrics.append(card);
   return value;
  });
  summary.append(balanceCard,metrics);
  const serviceMenu=el('nav',null,'bank-services');
  serviceMenu.setAttribute('aria-label','Dịch vụ ngân hàng');
  const services=[
   ['secured','Vay thế chấp','bank','Chọn tài sản bảo đảm'],
   ['contracts','Hợp đồng vay','deed','Lịch trả nợ và tất toán'],
   ['unsecured','Vay tín chấp','coins','Chưa mở dịch vụ này'],
   ['savings','Gửi tiết kiệm','ledger','Bảo trì']
  ];
  let loanType='secured';
  const serviceButtons=services.map(([key,label,icon,description])=>{
   const isLoan=key==='unsecured'||key==='secured';
   const item=button('',()=>{
    showBankSection(key);
    body.scrollTop=0;
    if(isLoan){
     openBorrow(key,label);
    }
    else (key==='contracts'?contractHeading:savingsHeading).focus({preventScroll:true});
   },'bank-service');
   item.dataset.service=key;
   if(isLoan)item.setAttribute('aria-haspopup','dialog');
   else item.setAttribute('aria-controls','bank-service-'+key);
   const copy=el('span',null,'bank-service-copy');
   copy.append(el('strong',label),el('small',description,key==='savings'?'bank-maintenance-badge':null));
   const arrow=el('span','›','bank-service-arrow');arrow.setAttribute('aria-hidden','true');
   item.append(art(icon),copy,arrow);
   serviceMenu.append(item);
   return item;
  });
  const securedDescription=serviceButtons.find(item=>item.dataset.service==='secured').querySelector('small');
  const unsecuredService=serviceButtons.find(item=>item.dataset.service==='unsecured');
  const unsecuredDescription=unsecuredService.querySelector('small');
  const toolbar=el('div',null,'bank-toolbar');
  const sort=select([['latest','Hợp đồng mới nhất'],['next','Sắp đến kỳ trả'],['overdue','Trễ hạn'],
   ['liquidated','Đã thanh lý'],['paid','Đã tất toán']]);
  sort.value=bankSort;sort.setAttribute('aria-label','Lọc và sắp xếp hợp đồng');
  const contractHeading=Object.assign(el('h3','Hợp đồng vay'),{tabIndex:-1});
  contractHeading.prepend(art('deed'));
  toolbar.append(contractHeading,sort);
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
   localBack=key?()=>returnToBankLobby(key):PLAY_BANK_INTERIOR_ENABLED?()=>switchBankView(true):null;
   back.setAttribute('aria-label',key?'Về bảng dịch vụ ngân hàng':PLAY_BANK_INTERIOR_ENABLED?'Về phòng ngân hàng':'Về màn hình chính');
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
  const payEarly=button('Thanh toán trước hạn',()=>{
   const loan=player.bankLoans.find(item=>item.id===openContractId);
   const current=world.bankContractQuote(player,loan);
   if(!current||loan.advanceInstallment)return;
   contractSheet.close();
   confirmAction('Xác nhận thanh toán trước hạn','bank','Hợp đồng #'+loan.id,[
    ['Kỳ trả',date(current.nextDay)],['Tiền gốc kỳ này',money(current.installmentPrincipal)],
    ['Tiền lãi kỳ này',money(current.installmentInterest)],['Tổng thanh toán',money(current.installment)]
   ],'payInstallmentEarly',loan.id,current.nextDay,current.installment);
  });
  const settle=button('Tất toán toàn bộ',()=>{
   const loan=player.bankLoans.find(item=>item.id===openContractId);
   const current=world.bankContractQuote(player,loan);
   if(!current)return;
   contractSheet.close();
   const rows=[['Gốc còn lại',money(current.principal)],['Lãi còn lại theo lịch đến đáo hạn',money(current.interest)]];
   if(current.credit)rows.push(['Trừ tiền kỳ trả đã thanh toán',money(current.credit)]);
   rows.push(['Tổng thanh toán',money(current.total)]);
   confirmAction(world.day<loan.maturityDay?'Xác nhận tất toán trước hạn':'Xác nhận tất toán','bank','Hợp đồng #'+loan.id,rows,'settleContract',loan.id,current.total);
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
  borrowSheet.setAttribute('aria-labelledby','bank-borrow-title');
  borrowSheet.addEventListener('cancel',event=>event.stopPropagation());
  borrowSheet.addEventListener('close',()=>{
   if(borrowSheet.isConnected&&!bankInteriorActive&&bankSection===loanType)returnToBankLobby(loanType);
  });
  const closeSheet=button('×',()=>borrowSheet.close(),'bank-contract-close');
  closeSheet.setAttribute('aria-label','Đóng hồ sơ vay');
  const borrowTitle=Object.assign(el('h3'),{id:'bank-borrow-title'});
  const sheetHeader=el('div',null,'bank-document-heading');
  const borrowHeading=el('div');
  borrowHeading.append(el('p','Ngân hàng Khởi Nghiệp'),borrowTitle);
  sheetHeader.append(art('bank'),borrowHeading,closeSheet);
  const {node:amount,read:readAmount}=amountInput(1000,{min:1,monetary:true});
  const collateralFields=el('section',null,'bank-collateral-fields');
  const collateralTitle=bankSubheading('deed','Tài sản bảo đảm');
  collateralTitle.id='bank-collateral-title';
  collateralFields.setAttribute('aria-labelledby',collateralTitle.id);
  collateralFields.append(collateralTitle);
  const collateralChoices=el('div',null,'bank-collateral-choices');
  collateralFields.append(collateralChoices);
  const quote=el('p',null,'bank-borrow-quote');
  const warning=el('span','!','bank-borrow-warning');
  warning.setAttribute('aria-hidden','true');
  const quoteText=el('span');
  quote.append(warning,quoteText);
  quote.setAttribute('aria-live','polite');
  const financials=el('dl',null,'bank-borrow-financials');
  const ask=el('section',null,'bank-borrow-ask');
  const viewDebt=button('Xem hợp đồng đang vay',()=>{
   borrowSheet.close();
   if(bankInteriorActive)openInteriorCounter('contracts');
   else{showBankSection('contracts');contractHeading.focus({preventScroll:true});}
  },'play-primary');
  const submit=Object.assign(el('button','Xem hợp đồng vay','play-primary'),{type:'submit'});
  const form=el('form',null,'bank-borrow-form');
  const loanFields=el('div',null,'bank-borrow-fields');
  loanFields.append(field('Số tiền muốn vay ('+currency+')',amount),financials,quote,viewDebt,submit);
  ask.append(bankSubheading('coins','Thông tin khoản vay'),loanFields);
  form.append(collateralFields,ask);
  borrowSheet.append(sheetHeader,form);
  dashboard.append(summary,serviceMenu,section,savings);
  const counterSheet=el('dialog',null,'bank-contract-sheet bank-counter-sheet');
  counterSheet.setAttribute('aria-labelledby','bank-counter-title');
  const counterTitle=Object.assign(el('h3'),{id:'bank-counter-title'});
  const counterHeader=el('div',null,'bank-document-heading');
  const closeCounter=button('×',()=>counterSheet.close(),'bank-contract-close');
  closeCounter.setAttribute('aria-label','Đóng quầy giao dịch');
  counterHeader.append(art('bank'),counterTitle,closeCounter);
  const counterBody=el('div',null,'bank-counter-body');
  counterSheet.append(counterHeader,counterBody);
  const accountBalance=el('strong');
  const account=el('div',null,'bank-counter-account');
  account.append(el('p',player.name),el('span','Số dư tài khoản'),accountBalance);
  const loanChoices=el('div',null,'bank-counter-loans');
  const unsecuredCounter=button('Vay tín chấp',()=>openBorrow('unsecured','Vay tín chấp'));
  const unsecuredHint=el('small','Chưa mở dịch vụ này');
  loanChoices.append(button('Vay thế chấp',()=>openBorrow('secured','Vay thế chấp'),'play-primary'),unsecuredCounter,unsecuredHint);

  let interior;
  if(bankInteriorActive){
   interior=createBankInterior({playerSprite:wm46Game,position:bankRoomPosition,roomConfig:bankRoom,openCounter:openInteriorCounter,
    openATM:()=>switchBankView(false),exit:()=>dialog.close(),
    isPaused:()=>!dialog.open||counterSheet.open||borrowSheet.open||contractSheet.open});
   body.append(interior.room,counterSheet,borrowSheet,contractSheet);
   counterSheet.addEventListener('cancel',event=>event.stopPropagation());
   counterSheet.addEventListener('close',()=>{
    if(!counterSheet.isConnected)return;
    bankSection=null;interior.focus();
   });
   requestAnimationFrame(()=>{if(interior.room.isConnected&&!counterSheet.open)interior.focus();});
  }else body.append(dashboard,borrowSheet,contractSheet);

  function switchBankView(inRoom){
   bankInteriorActive=PLAY_BANK_INTERIOR_ENABLED&&inRoom;bankSection=null;
   status('');render();
  }
  function openBorrow(type,label){
   loanType=type;
   borrowTitle.textContent=label;
   refreshCollateral();refreshQuote();
   borrowSheet.showModal();
  }
  function openInteriorCounter(key){
   const counters={
    account:['Giao dịch tiền gửi',account],loan:['Vay vốn',loanChoices],
    contracts:['Hợp đồng vay',section],savings:['Gửi tiết kiệm',savings]
   };
   const [heading,content]=counters[key];
   bankSection=key;
   counterTitle.textContent=heading;
   content.hidden=false;
   counterSheet.classList.toggle('bank-counter-contracts',key==='contracts');
   if(key==='contracts'){
    const fullContractPanel=el('div',null,'bank-dashboard bank-counter-dashboard');
    fullContractPanel.append(summary,section);
    counterBody.replaceChildren(fullContractPanel);refreshContracts();
   }else counterBody.replaceChildren(content);
   if(!counterSheet.open)counterSheet.showModal();
  }

  const collateralIds=()=>Array.from(collateralChoices.querySelectorAll('input:checked'),item=>Number(item.value));
  const location=p=>'Ô ('+(p.x+layout.minX)+', '+(p.y+layout.minY)+')';
  const percent=rate=>rate.toLocaleString('en-US',{style:'percent',maximumFractionDigits:2});
  const date=day=>'Ngày '+num(day+1);
  function bankSubheading(icon,label){
   const heading=el('h4',label,'bank-subheading');heading.prepend(art(icon));return heading;
  }
  function refreshCollateral(){
   if(loanType!=='secured')return;
   const chosen=new Set(collateralIds());
   const eligible=world.bankEligibleCollateral(player);
   collateralChoices.replaceChildren(...eligible.map(p=>{
    const check=input('checkbox',String(p.id),{checked:chosen.has(p.id)});
    check.onchange=refreshQuote;
    const asset=el('label',null,'bank-collateral-option');
    const details=el('span',null,'bank-collateral-description');
    details.append(el('strong',location(p)),el('small',p.kind==='land'?'Đất trống':world.getSector(p.sectorId)?.name||'Bất động sản'));
    asset.append(check,details,el('strong',money(world.propertyValue(p)),'bank-collateral-value'));
    return asset;
   }));
   collateralFields.classList.toggle('bank-collateral-unavailable',!eligible.length);
   if(!eligible.length){
    const empty=el('div',null,'bank-collateral-empty');
    empty.append(art('house'),el('p','Bạn chưa có tài sản đủ điều kiện để thế chấp.'));
    collateralChoices.append(empty);
   }
  }
  function refreshQuote(){
   const secured=loanType==='secured';
   collateralFields.hidden=!secured;
   const q=world.bankQuote(player,{type:loanType,collateralIds:secured?collateralIds():undefined});
   const requested=readAmount();
   const overLimit=requested>q.max;
   const rows=secured?[
    ['Giá trị tài sản đã chọn',money(q.collateral)],
    ['Hạn mức theo tài sản ('+percent(config.bankMaxCollateralLoanRatio??.35)+')',money(q.totalLimit)]
   ]:[];
   rows.push(['Có thể vay lúc này',money(q.max)],['Lãi suất',percent(q.interestRatio)+' / '+(config.bankMonthGameDays||30)+' ngày game']);
   financials.replaceChildren(...rows.flatMap(([label,value])=>[el('dt',label),el('dd',value)]));
   let notice=moneyText(q.reason||'');
   if(secured&&q.securedBlockedByDebt)notice+=' Dư nợ gốc hiện tại '+money(player.bankDebt)+'.';
   if(secured&&q.totalLimit>0&&requested>q.totalLimit){
    notice+=' Số tiền nhập vượt hạn mức theo tài sản '+money(q.totalLimit)+'.';
   }else if(q.ok&&overLimit)notice='Số tiền nhập vượt hạn mức khả dụng '+money(q.max)+'.';
   quoteText.textContent=notice.trim();
   quote.hidden=!notice;
   viewDebt.hidden=!secured||!q.securedBlockedByDebt;
   submit.disabled=!q.ok||!amount.validity.valid||overLimit;
   return q;
  }
  amount.oninput=refreshQuote;
  form.onsubmit=event=>{
   event.preventDefault();
   const q=refreshQuote();
   const requested=readAmount();
   if(!q.ok||!amount.reportValidity()||requested>q.max)return;
   bankSection=null;
   borrowSheet.close();
   const secured=loanType==='secured';
   const rows=[['Hình thức',secured?'Thế chấp':'Tín chấp'],['Giải ngân',money(requested)],
    ['Lãi suất',percent(q.interestRatio)+' / 30 ngày game'],['Đáo hạn',date(world.day+world.bankLoanTermGameDays)]];
   if(secured)rows.push(['Tài sản bảo đảm',collateralIds().map(id=>location(world.properties.find(p=>p.id===id))).join(' · ')]);
   confirmAction('Xác nhận vay vốn','bank','Hợp đồng vay',rows,'borrow',requested,loanType,secured?collateralIds():null);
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
   terms.append(bankSubheading('ledger','Điều khoản vay'),contractFacts([
    ['Bên vay',run.player.name],['Vốn vay ban đầu',money(loan.originalPrincipal)],['Dư nợ gốc',money(loan.principal)],
    ['Lãi suất',percent(loan.rate)+' / '+(config.bankMonthGameDays||30)+' ngày game'],
    ['Lịch thu gốc và lãi','Mỗi '+(config.bankRepaymentGameDays||10)+' ngày game'],
    ['Ngày giải ngân',date(loan.issuedDay)],['Thời hạn',num(loan.maturityDay-loan.issuedDay)+' ngày game'],['Ngày đáo hạn',date(loan.maturityDay)]
   ]));
   const payment=el('section',null,'bank-document-payment');
   const paymentFocus=[payEarly,settle].find(node=>document.activeElement===node);
   if(q){
    const interestDays=Math.max(0,q.nextDay-loan.lastInterestDay);
    payment.append(bankSubheading('ledger','Kỳ trả kế tiếp'),el('p',date(q.nextDay),'bank-document-date'),
     contractFacts([['Tiền gốc',money(q.installmentPrincipal)],
      [interestDays?'Tiền lãi · '+interestDays+' ngày':'Tiền lãi',money(q.installmentInterest)]]),
     group(el('span','Tổng kỳ tới'),el('strong',money(q.installment),'bank-payment-total')));
    if(loan.interestDue>.005)payment.append(el('p','Lãi quá hạn phải trả ngay · '+money(loan.interestDue),'bank-payment-overdue'));
    if(loan.advanceInstallment)payment.append(el('p','Đã thanh toán trước · '+money(loan.advanceInstallment.total),'bank-installment-paid'));
    payEarly.disabled=Boolean(loan.advanceInstallment)||player.bankForeclosure||loan.interestDue>.005||q.nextDay<=world.day||q.installment<=0;
    settle.disabled=player.bankrupt;
    payment.append(group(payEarly,settle));
    payment.lastChild.classList.add('bank-payment-actions');
   }else{
    payment.append(bankSubheading('deed','Kết thúc hợp đồng'),contractFacts([['Ngày đóng hợp đồng',date(loan.closedDay)]]));
   }
   const clauses=el('div',null,'bank-document-clauses');
   const termsColumn=el('div',null,'bank-document-terms-column');
   clauses.append(termsColumn,payment);
   const security=el('section',null,'bank-document-security');
   security.append(bankSubheading('deed','Tài sản bảo đảm'));
   const collateral=loan.collateralIds.map(id=>world.properties.find(p=>p.id===id)).filter(Boolean);
   if(collateral.length){
    const assets=el('ul');
    for(const p of collateral)assets.append(el('li',location(p)+' · '+(world.getSector(p.sectorId)?.name||'Đất trống')+' · '+money(world.propertyValue(p))));
    security.append(assets);
   }else security.append(el('p',loan.type==='in_game'?'Tài sản theo hạn mức cũ':'Không có'));
   termsColumn.append(terms,security);
   documentBody.replaceChildren(reference,clauses);
   if(paymentFocus)(q&&!paymentFocus.disabled?paymentFocus:closeContract).focus({preventScroll:true});
  }
  function refreshContracts(){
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
    const contractName=el('div',null,'bank-contract-name');
    contractName.append(el('h4','Hợp đồng #'+loan.id),el('small',bankLoanLabels[loan.type]));
    identity.append(art('deed'),contractName);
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
  if(bankInteriorActive){
   if(bankSection)openInteriorCounter(bankSection);
  }else showBankSection(bankSection);
  if(bankContractId!=null){
   if(!contractButtons.size)refreshContracts();
   contractButtons.get(bankContractId)?.click();
  }
  let tick=-1;
  live=()=>{
   balance.textContent=money(player.cash);
   accountBalance.textContent=balance.textContent;
   debtTotals[0].textContent=money(player.bankDebt);
   debtTotals[1].textContent=money(player.bankInterestDue);
   if(tick===run.ticks)return;
   tick=run.ticks;
   securedDescription.textContent=world.bankEligibleCollateral(player).length?'Chọn tài sản bảo đảm':'Chưa có tài sản bảo đảm';
   const unsecuredOpen=world.bankUnsecuredOpen();
   unsecuredService.disabled=unsecuredCounter.disabled=!unsecuredOpen;
   unsecuredHint.hidden=unsecuredOpen;
   unsecuredDescription.textContent=unsecuredOpen?'Vay theo hạn mức tín dụng':'Chưa mở dịch vụ này';
   if(borrowSheet.open){refreshCollateral();refreshQuote();}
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
  const {node:amount,read:readQuantity}=amountInput(10,{min:1,max:5000,digits:0});
  const quote = el('p');
  const refresh = () => {
   const count=readQuantity();
   if (Number.isFinite(count)) quote.textContent = 'Tổng tiền nhập ' + money(run.world.invoice(count*product.costBD).total);
   else quote.textContent = 'Nhập số lượng từ 1 đến 5,000.';
  };
  amount.oninput = refresh; refresh();
  title.textContent = 'Nhập hàng';
  localBack = render;
  back.setAttribute('aria-label','Quay lại');
  body.replaceChildren(illustratedBox(product.name,icon,'Giá nhập ' + money(product.costBD) + '/đơn vị',field('Số lượng',amount),quote,
   group(button('Quay lại',render),button('Xác nhận nhập',() => {
    const count=readQuantity();
    if (amount.reportValidity()) transact('restock',lot.id,index,count);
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
   [['Giá rao',money(price.base)],['Thuế',money(price.tax)],['Tổng thanh toán',money(price.total)],['Phí thao tác',PLAY_ECONOMY.coinCost.listing+' Coin']],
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
      [['Giá đất',money(bill.base)],['Thuế',money(bill.tax)],['Tổng thanh toán',money(bill.total)],['Phí thao tác',PLAY_ECONOMY.coinCost.land+' Coin']],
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
   const format=['pop','stores'].includes(key)?num:money;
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
    rows.map(row=>[byId.get(row.sectorId).name,row.active,row.npcOwners,num(row.units7Days),
     money(row.revenue7Days),row.units7Days?(100*row.userUnits7Days/row.units7Days).toLocaleString('en-US',{maximumFractionDigits:1})+'%':'—'])));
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
    ['Dân số',num(world.population)],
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
  live=()=>{if(previousTick===run.ticks)return;previousTick=run.ticks;const g=world.governmentAudit();values.replaceChildren(el('h3','Thu và chi ngân sách'),table(['Nguồn thu','Tổng ('+currency+')'],[['Thuế',g.taxRevenue],['Bán đất',g.originalLandSalesRevenue],['Lãi vay',g.bankInterestRevenue],['Xổ số',g.lotteryRevenue]].map(([k,v])=>[k,money(v)])),el('p','Vốn khởi tạo dành cho sàn · '+money(g.cryptoOpeningCapitalBD)),el('strong','Số dư ngân khố · '+money(g.cash)));
   reserves.replaceChildren(el('h3','Phân bổ ngân khố'),table(['Quỹ vốn','Vận hành','Tiền số'],[[money(g.capitalReserve),money(g.operationsReserve),money(g.cryptoReserve)]]),el('p','Kỳ nâng cấp hạ tầng tiếp theo · Ngày '+(g.nextUpgradeDay+1)),el('p',g.publicLevels.map((v,i)=>'L'+(i+1)+' · '+v+' ô').join('   /   ')));
   history.replaceChildren(el('p','Đợt L'+g.waveFromLevel+' → L'+g.waveToLevel+' · Còn '+num(g.waveRemaining)+' ô · Tối đa '+num(g.maximumTilesPerCycle)+' ô mỗi kỳ.'),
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
 let selectedTicker, cryptoPeriod='phase', cryptoSide='buy', cryptoPage='market', cryptoReturnPage='market', cryptoOrderDraft=null;

 function refreshCryptoOverview(world,overview){
  const audit=world.cryptoAudit(), government=world.governmentAudit();
  const {pools,active,reserveBD,buysBD,sellsBD}=audit;
  const groupFunding=key=>pools.reduce((total,pool)=>total+pool[key],0);
  const summary=el('section',null,'crypto-overview-hero');
  const heading=el('div',null,'crypto-overview-heading');
  const badge=el('span',num(active)+' / '+num(pools.length)+' mã niêm yết','crypto-overview-status');
  heading.append(el('h3','Tổng quan tiền số'),el('p','Ngày '+num(world.day+1)+' · Phiên '+num(world.phase)),badge);
  const reserve=el('div',null,'crypto-overview-reserve');
  reserve.append(art('coins'),el('span','Thanh khoản '+currency+' trong AMM'),el('strong',money(reserveBD)));
  const teller=el('img',null,'crypto-overview-teller');
  teller.src='Asset/Sprites/Rooms/Bank/up_031.png';teller.alt='';
  summary.append(teller,heading,reserve);

  function metrics(rows){
   const details=el('dl',null,'crypto-overview-metrics');
   for(const [label,value] of rows)details.append(el('dt',label),el('dd',value));
   return details;
  }
  function panel(title,icon,...content){
   const card=el('section',null,'crypto-overview-card');
   const heading=el('h4');
   heading.append(art(icon),el('span',title));
   card.append(heading,...content);
   return card;
  }
  const trade=el('div',null,'crypto-overview-volume');
  const maxVolume=Math.max(1,buysBD,sellsBD);
  for(const [label,amount,side] of [['Tổng mua',buysBD,'buy'],['Tổng bán',sellsBD,'sell']]){
   const row=el('div',null,'crypto-overview-volume-row');
   row.append(el('span',label),el('strong',money(amount)));
   const track=el('div',null,'crypto-overview-track'),fill=el('span');
   track.setAttribute('aria-hidden','true');
   fill.dataset.side=side;fill.style.width=(100*amount/maxVolume)+'%';
   track.append(fill);row.append(track);trade.append(row);
  }
  const net=buysBD-sellsBD;
  const flow=el('div',null,'crypto-overview-net');
  flow.dataset.flow=net>0?'in':net<0?'out':'flat';
  flow.append(el('span','Dòng tiền ròng'),el('strong',(net>0?'+':'')+money(net)));
  const funding=panel('Vốn Nhà nước','bank',metrics([
   ['Tổng phân bổ',money(government.cryptoAllocatedBD)],
   ['Đã cấp cho sàn',money(audit.seedBD)],
   ['Vốn mở mã',money(groupFunding('initialSeedBD'))],
   ['Bổ sung thanh khoản',money(groupFunding('topupBD'))],
   ['Quỹ chờ cấp',money(government.cryptoReserve)]
  ]));
  const launch=world.cryptoLaunchPlan();
  if(launch)funding.append(el('p','Chờ niêm yết · Vốn tối thiểu '+money(launch.minimum),'crypto-overview-note'));
  const cards=el('div',null,'crypto-overview-grid');
  cards.append(panel('Dòng tiền giao dịch','market',trade,flow),funding,
   panel('Hoạt động NPC · Phiên gần nhất','jobs',metrics([
    ['NPC đã xét giao dịch',num(world.cryptoPhaseReviews??0)+' / '+num(world.npcCount)],
    ['Lệnh mua',num(world.cryptoPhaseBuyCount??0)],
    [currency+' đã mua',money(world.cryptoPhaseBuyBD??0)],
    ['NPC đang giữ Coin',num(world.owners.filter(owner=>!owner.isUser&&owner.cryptoHoldings.some(qty=>qty>0)).length)]
   ])));
  const auditPanel=panel('Đối soát sàn','ledger',metrics([
   ['Chênh lệch '+currency,money(audit.bdDelta)],['Chênh lệch Coin lớn nhất',num(audit.maxCoinDelta)]
  ]));
  auditPanel.classList.add('crypto-overview-audit');
  overview.replaceChildren(summary,cards,auditPanel);
 }

 function renderCrypto(world) {
  const terminal=el('div',null,'crypto-terminal');
  const market=box('Bảng giá'), workspace=el('div',null,'crypto-workspace');
  market.classList.add('crypto-watchlist');
  market.firstElementChild.prepend(art('coins'));
  const chartCard=el('section',null,'crypto-chart-card'), header=el('div',null,'crypto-chart-heading');
  const canvas=el('canvas',null,'crypto-chart'), chartNote=el('p',null,'crypto-chart-note');
  canvas.width=960;canvas.height=300;canvas.setAttribute('role','img');canvas.setAttribute('aria-label','Biểu đồ giá mô phỏng');
  const period=select([['phase','100 phiên gần nhất'],['day','30 ngày game']]);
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
   sheet.dataset.sheet=placing?'order':'profile';
   dossier.hidden=placing;
   order.hidden=!placing;
   sheetTitle.textContent=(placing?'Đặt lệnh ':'Thông tin mã ')+selectedTicker;
   if(!sheet.open)sheet.showModal();
   if(placing)sheetClose.focus({preventScroll:true});
  }
  sheet.addEventListener('cancel',event=>event.stopPropagation());
  const entry=group(button('Đặt lệnh',()=>openSheet(true),'play-primary'),button('Thông tin mã',()=>openSheet(false)));
  entry.classList.add('crypto-chart-entry');
  entry.firstElementChild.prepend(art('coins'));
  entry.lastElementChild.prepend(art('deed'));
  const plot=el('div',null,'crypto-chart-plot'), layout=el('div',null,'crypto-chart-layout');
  const facts=el('dl',null,'crypto-coin-facts'), quotes=el('div',null,'crypto-market-scroll crypto-detail-quotes');
  quotes.tabIndex=0;quotes.setAttribute('aria-label','Cuộn bảng giá');
  plot.append(period,canvas,chartNote);layout.append(plot,facts);
  chartCard.append(header,layout,quotes,entry);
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
  portfolio.classList.add('crypto-wallet-page');
  const walletHeading=el('div',null,'crypto-wallet-heading');
  portfolio.firstElementChild.prepend(art('coins'));
  walletHeading.append(portfolio.firstElementChild,walletTabs);
  portfolio.append(walletHeading,holdingsPanel,tradeHistory);
  holdingsTab.setAttribute('aria-pressed','true');historyTab.setAttribute('aria-pressed','false');tradeHistory.hidden=true;

  const marketReport=box('Bảng thị trường');marketReport.classList.add('crypto-market-report');
  marketReport.firstElementChild.prepend(art('market'));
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
  bar.append(tabs,available);
  const overview=el('section',null,'crypto-overview');
  const sections=[['market','Bảng thị trường',marketReport,'market'],['overview','Tổng quan',overview,'ledger'],['portfolio','Coin của bạn',portfolio,'coins']];
  const buttons=sections.map(([id,label,,icon])=>{
   const item=button('',()=>showCryptoPage(id));
   item.append(art(icon),el('span',label));
   return item;
  });
  function showCryptoPage(page){
   cryptoPage=page;
   dialog.dataset.cryptoPage=page;
   terminal.hidden=page!=='chart';
   localBack=page==='chart'?()=>showCryptoPage(cryptoReturnPage):null;
   detailBack.textContent=cryptoReturnPage==='portfolio'?'‹ Về Coin của bạn':'‹ Về Bảng thị trường';
   back.setAttribute('aria-label',localBack?'Quay lại':'Về màn hình chính');
   sections.forEach(([id,,section],index)=>{
    const active=id===page;
    section.hidden=!active;
    buttons[index].setAttribute('aria-pressed',String(id===(page==='chart'?cryptoReturnPage:page)));
   });
   if(page==='overview')refreshCryptoOverview(world,overview);
   body.scrollTop=0;
  }
  tabs.append(...buttons);
  const shell=el('div',null,'crypto-shell');
  shell.append(bar,...sections.map(([, ,section])=>section),terminal);body.append(shell,sheet);
  showCryptoPage(cryptoPage);

  const priceNumber=numericFormat(currency==='VND'?0:2,8);
  const qty=num;
  const price=value=>priceNumber.format(value*exchangeRates[currency])+' '+currency;
  const percent=new Intl.NumberFormat('en-US',{style:'percent',signDisplay:'exceptZero',minimumFractionDigits:2,maximumFractionDigits:2});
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
  const marketCap=pool=>(pool.supply-pool.lockedCoin)*(pool.price??0);
  const sort=select([['cap','Vốn hóa'],['name','Mã A–Z'],['change','Biến động hôm nay']]);
  sort.setAttribute('aria-label','Sắp xếp bảng giá');
  market.append(search,sort,symbols);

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
   selectedTicker=ticker;value.value='';presetAmount=null;
   if(cryptoPage!=='chart')showCryptoPage('chart');
   refresh();
  }
  function drawChart(pool){
   const byPhase=cryptoPeriod==='phase';
   let points=pool.history.filter(point=>point.day>=world.day-29).map(point=>({
    ...point,open:point.open??point.price,high:point.high??point.price,low:point.low??point.price
   }));
   if(byPhase){
    points=[];
    if(pool.launchDay!=null){
     const phasesPerDay=config.phasesPerGameDay;
     const tick=point=>point.day*phasesPerDay+point.phase;
     const end=tick(world);
     const first=Math.max(end-99,tick({day:pool.launchDay,phase:pool.launchPhase??0}));
     const history=pool.phaseHistory??[];
     const trades=new Map(history.map(point=>[tick(point),point]));
     let close=history.findLast(point=>tick(point)<first)?.price??history[0]?.open??pool.price;
     for(let current=first;current<=end;current++){
      const traded=trades.get(current);
      if(traded)close=traded.price;
      points.push(traded??{day:Math.floor(current/phasesPerDay),phase:current%phasesPerDay,
       price:close,open:close,high:close,low:close,volumeBD:0});
     }
    }
   }
   const ctx=canvas.getContext('2d'), left=126,right=936,top=20,bottom=231;
   ctx.clearRect(0,0,canvas.width,canvas.height);
   const label=point=>'Ngày '+num(point.day+1)+(byPhase?' · Phiên '+num(point.phase):'');
   const describe=point=>label(point)+' · Mở '+price(point.open)+' · Cao '+price(point.high)+' · Thấp '+price(point.low)+' · Đóng '+price(point.price);
   const latest=points.at(-1);
   chartNote.textContent=latest?describe(latest):pool.price==null?'Mã đang chờ thanh khoản để niêm yết.':'Chưa khớp lệnh · Giá niêm yết '+price(pool.price);
   canvas.setAttribute('aria-label','Giá '+pool.ticker+' · '+chartNote.textContent);
   canvas.hidden=!latest;
   if(!latest)return;
   const min=Math.min(...points.map(point=>point.price)), max=Math.max(...points.map(point=>point.price));
   const pad=Math.max((max-min)*.12,max*.005,1e-9), high=max+pad, low=Math.max(0,min-pad);
   const y=value=>bottom-(value-low)/(high-low)*(bottom-top);
   const step=(right-left)/points.length, width=Math.min(step*.65,20);
   const volumeMax=Math.max(1,...points.map(point=>point.volumeBD??0));
   const axis=numericFormat(currency==='VND'?0:2,Math.max(2,Math.min(8,Math.ceil(-Math.log10(pad*exchangeRates[currency]))+2)));
   ctx.font='18px system-ui';ctx.lineWidth=1;ctx.strokeStyle='#add2a84a';ctx.fillStyle='#ffedc5';
   for(let i=0;i<=4;i++){
    const value=high-(high-low)*i/4, row=y(value);
    ctx.beginPath();ctx.moveTo(left,row);ctx.lineTo(right,row);ctx.stroke();
    ctx.fillText(axis.format(value*exchangeRates[currency]),8,row+6,left-18);
   }
   ctx.fillText(label(points[0]),left,294);
   if(points.length>1){ctx.textAlign='right';ctx.fillText(label(latest),right,294);ctx.textAlign='left';}
   const x=index=>left+(index+.5)*step;
   points.forEach((point,index)=>{
    const volume=(point.volumeBD??0)/volumeMax*30;
    ctx.fillStyle=point.price>=point.open?'#8fdf9c':'#ff8a6f';
    ctx.globalAlpha=.32;
    ctx.fillRect(x(index)-width/2,269-volume,width,volume);
    ctx.globalAlpha=1;
   });
   ctx.beginPath();
   ctx.strokeStyle=ctx.fillStyle='#a4edaa';
   ctx.lineWidth=2.5;
   ctx.lineJoin='round';
   if(points.length===1){
    ctx.arc(x(0),y(latest.price),3,0,Math.PI*2);
    ctx.fill();
   }else{
    ctx.moveTo(x(0),y(points[0].price));
    points.slice(1).forEach((point,index)=>ctx.lineTo(x(index+1),y(point.price)));
    ctx.stroke();
   }
   canvas.onpointermove=event=>{
    const bounds=canvas.getBoundingClientRect(), position=(event.clientX-bounds.left)*canvas.width/bounds.width;
    const index=Math.max(0,Math.min(points.length-1,Math.floor((position-left)/step)));
    chartNote.textContent=describe(points[index]);
   };
   canvas.onpointerleave=()=>{chartNote.textContent=describe(latest);};
  }

  const {node:value,read:readOrder}=amountInput('');
  let presetAmount=null;
  const orderAmount=()=>cryptoSide==='buy'?readOrder(2,.01,true):presetAmount??readOrder(20,0);
  const valueField=field('Số tiền chi',value);
  const orderNote=el('p',null,'crypto-order-quote'), wallet=el('p',null,'crypto-order-wallet');
  const action=button('Xem lệnh mua',preview,'play-primary');
  const form=el('form',null,'crypto-order-form');
  form.onsubmit=event=>{event.preventDefault();preview();};action.type='submit';action.onclick=null;
  const sideButtons=['buy','sell'].map(side=>button(side==='buy'?'Mua':'Bán',()=>{
   cryptoSide=side;value.value='';presetAmount=null;updateOrder();value.focus();
  }));
  const label=valueField.firstChild;
  const sellSizes=el('div',null,'crypto-sell-sizes');
  sellSizes.setAttribute('role','group');sellSizes.setAttribute('aria-label','Tỷ lệ bán');
  for(const ratio of [.25,.5,.75,1]){
   sellSizes.append(button(String(ratio*100)+'%',()=>{
    presetAmount=player.cryptoHoldings[poolIndex()]*ratio;
    value.value=num(presetAmount);value.setCustomValidity('');updateOrder();
   }));
  }
  const orderFields=el('div',null,'crypto-order-fields'), orderSummary=el('div',null,'crypto-order-summary');
  orderFields.append(group(...sideButtons),valueField,sellSizes);
  orderSummary.append(wallet,orderNote,action);
  form.append(orderFields,orderSummary);order.append(form);
  const poolIndex=()=>world.crypto.pools.findIndex(p=>p.ticker===selectedTicker);
  function quote(){
   const i=poolIndex(), amount=orderAmount();
   return playCryptoQuote(world,player,i,cryptoSide==='buy',amount);
  }
  function updateOrder(){
   const i=poolIndex(), pool=world.crypto.pools[i], buying=cryptoSide==='buy';
   order.dataset.side=buying?'buy':'sell';
   sideButtons.forEach((btn,index)=>btn.setAttribute('aria-pressed',String(index===(buying?0:1))));
   value.inputMode=buying&&currency==='VND'?'numeric':'decimal';
   label.textContent=buying?'Số tiền mua trước VAT ('+currency+')':'Số '+pool.ticker+' bán · có thể nhập tùy chỉnh';
   sellSizes.hidden=buying;
   for(const option of sellSizes.children)option.disabled=player.cryptoHoldings[i]<=0;
   wallet.textContent='Khả dụng '+money(player.cash)+' · Đang giữ '+qty(player.cryptoHoldings[i])+' '+pool.ticker;
   const result=quote();
   action.textContent=buying?'Xem lệnh mua':'Xem lệnh bán';
   action.disabled=!result.ok||result.bd<=0||!value.validity.valid;
   orderNote.textContent=pool.launchDay==null?'Có thể đặt lệnh khi mã được niêm yết.':!value.value?'Nhập số lượng để xem giá khớp dự kiến.':
    result.ok?(buying?'Tổng trả '+money(result.settlement)+' · Dự kiến nhận '+qty(result.qty)+' '+pool.ticker:
     'Thực thu dự kiến '+money(result.settlement))+' · VAT '+money(result.tax):
    moneyText(result.reason||'');
  }
  function preview(){
   const amount=orderAmount();
   if(!value.reportValidity())return;
   const result=quote();if(!result.ok||result.bd<=0)return;
   const buying=cryptoSide==='buy';
   const rate=(window.ECON_CONFIG.transactionTaxRatio??.10).toLocaleString('en-US',{style:'percent'});
   cryptoOrderDraft={text:value.value,presetAmount};
   sheet.close();
   confirmAction(buying?'Xác nhận mua':'Xác nhận bán','market',selectedTicker,
    [[buying?'Số Coin nhận':'Số Coin bán',qty(result.qty)+' '+selectedTicker],
     ['Giá khớp trung bình',price(result.bd/result.qty)],['Giá trị trước thuế',money(result.bd)],
     ['VAT ('+rate+')',money(result.tax)],[buying?'Tổng thanh toán':'Thực thu',money(result.settlement)]],
    buying?'cryptoBuy':'cryptoSell',selectedTicker,amount,buying?result.qty:result.bd,true);
  }
  function refreshMarket(){
   const query=search.value.trim().toLowerCase();
   const choices=world.crypto.pools.filter(pool=>(pool.ticker+' '+pool.name).toLowerCase().includes(query));
   choices.sort((a,b)=>sort.value==='name'?a.ticker.localeCompare(b.ticker):
    sort.value==='change'?(change(b.price,b.previous)??-Infinity)-(change(a.price,a.previous)??-Infinity):
    marketCap(b)-marketCap(a));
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
  function marketTable(pools,liquidity,from){
   const rows=pools.map(pool=>{
    const symbol=button(pool.ticker+' · '+pool.name,()=>{
     openCoin(pool.ticker,from);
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
    currency+' trong AMM','Coin trong AMM','Coin còn khóa','Coin nhà đầu tư','Ngày niêm yết']:
    ['Mã','Giá ('+currency+')','Phiên','Hôm nay','Hôm qua','7 ngày','Lệnh mua / bán','Khối lượng mua / bán','Giao dịch cuối'];
   return table(columns,rows);
  }
  function refreshMarketReport(){
   const {pools}=world.cryptoAudit();
   marketScroll.replaceChildren(marketTable(pools,reportMode.value==='liquidity','market'));
   if(cryptoPage==='chart')quotes.replaceChildren(marketTable(pools,false,cryptoReturnPage));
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
   const summary=el('div',null,'crypto-wallet-summary');
   const value=el('div',null,'crypto-wallet-value');
   value.append(artLabel('market','Giá trị hiện tại'),el('strong',money(totalValue)));
   const stats=el('div',null,'crypto-wallet-stats');
   for(const [icon,label,amount] of [
    ['ledger','Vốn mua',totalCost],['coins','Thực thu nếu bán hết',totalPayout],
    ['deed','Lãi/lỗ theo giá thị trường',totalValue-totalCost]
   ]){
    const stat=el('div',null,'crypto-wallet-stat'),figures=el('div',null,'crypto-wallet-figures');
    const figure=el('strong',money(amount));
    figures.append(figure);
    if(icon==='deed'){
     const movement=changeLabel(totalCost?change(totalValue,totalCost):0);
     figures.append(movement);figure.className=movement.className;
    }
    stat.append(artLabel(icon,label),figures);stats.append(stat);
   }
   summary.append(value,stats);
   let positions;
   if(rows.length){
    positions=walletLedger(['Mã','Số Coin','Giá vốn TB','Giá hiện tại','Vốn mua','Giá trị','Thực thu nếu bán hết','Lãi/lỗ (%)'],rows);
   }else{
    positions=walletEmpty('Bạn chưa nắm giữ mã tiền số nào.','coins');
    positions.append(button('Xem bảng thị trường',()=>showCryptoPage('market'),'play-primary'));
   }
   holdingsPanel.replaceChildren(summary,positions);
  }
  function walletEmpty(message,icon){
   const empty=el('div',null,'crypto-wallet-empty');
   empty.append(art(icon),el('p',message));
   return empty;
  }
  function walletLedger(columns,rows){
   const scroll=el('div',null,'crypto-portfolio-scroll crypto-wallet-ledger');
   const ledger=table(columns,rows);
   ledger.setAttribute('role','table');
   for(const row of ledger.rows){
    row.setAttribute('role','row');
    for(const [i,cell] of Array.from(row.cells).entries()){
     cell.setAttribute('role',cell.tagName==='TH'?'columnheader':'cell');
     cell.dataset.label=columns[i];
    }
   }
   scroll.append(ledger);return scroll;
  }
  function refreshTradeHistory(){
   const history=world.crypto.userTrades;
   if(!history.length){tradeHistory.replaceChildren(walletEmpty('Bạn chưa có giao dịch.','ledger'));return;}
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
   const scroll=walletLedger(['Thời điểm','Mã','Lệnh','Số Coin','Giá khớp TB','VAT',currency+' thanh toán / thực thu'],rows);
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
   const name=el('div');name.append(el('h3',pool.ticker+' · '+pool.name));
   if(pool.price!=null){
    const rank=1+world.crypto.pools.filter(other=>marketCap(other)>marketCap(pool)).length;
    name.append(el('small','Hạng '+num(rank)+' vốn hóa','crypto-rank'));
   }
   identity.append(coinEmblem(pool.ticker),name);
   header.replaceChildren(identity,quote);
   facts.replaceChildren(...[
    ['coins','Vốn hóa',pool.price==null?'—':money(marketCap(pool))],
    ['market','Khối lượng hôm nay',money(pool.dayBuyBD+pool.daySellBD)],
    ['ledger','Lệnh mua / bán',qty(pool.dayBuyCount)+' / '+qty(pool.daySellCount)],
    ['deed','Giao dịch cuối',pool.lastTradeDay==null?'—':'Ngày '+num(pool.lastTradeDay+1)+' · Phiên '+num(pool.lastTradePhase)]
   ].flatMap(([icon,label,value])=>{
    const term=el('dt');term.append(art(icon),el('span',label));return [term,el('dd',value)];
   }));
   const profile=el('div',null,'crypto-project-profile'), description=el('div');
   description.append(el('small','DỰ ÁN HƯ CẤU · '+type),el('h4',issuer),el('p',story));
   profile.append(coinEmblem(pool.ticker),description);
   dossier.replaceChildren(profile,
    table(['Chỉ số','Giá trị'],[
     ['Tổng cung',qty(pool.supply)+' '+pool.ticker],['Dự trữ thanh khoản',money(pool.reserveBD)],
     ['Đang lưu hành',qty(pool.supply-pool.lockedCoin-pool.reserveCoin)+' '+pool.ticker],
     ['Ngày niêm yết',pool.launchDay==null?'Chờ mở':'Ngày '+num(pool.launchDay+1)],
     ['Lượt mua / bán',qty(pool.buyCount)+' / '+qty(pool.sellCount)]
    ]));
   refreshMarket();drawChart(pool);updateOrder();refreshPortfolio();refreshMarketReport();
   if(showHistory)refreshTradeHistory();
  };
  period.onchange=()=>{cryptoPeriod=period.value;drawChart(world.crypto.pools[poolIndex()]);};
  reportMode.onchange=refreshMarketReport;
  sort.onchange=refreshMarket;search.oninput=refreshMarket;value.oninput=()=>{presetAmount=null;updateOrder();};
  if(cryptoPage==='chart'&&cryptoOrderDraft!==null){
   value.value=cryptoOrderDraft.text;
   presetAmount=cryptoOrderDraft.presetAmount;
   cryptoOrderDraft=null;
   openSheet(true);
  }
  refresh();
  let lastTick=run.ticks;
  live=()=>{
   if(lastTick===run.ticks)return;
   lastTick=run.ticks;refresh();
   if(cryptoPage==='overview')refreshCryptoOverview(world,overview);
  };
 }
 function renderAssets(world) {
  const lots=world.getUserStores().filter(lot=>!lot.statePlant);
  const tabs=el('div',null,'play-segments land-tabs');
  for(const [page,label] of [['mine','Đất của bạn · '+num(lots.length)],['map',planningMapName]]){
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
   const {node:price,read:readPrice}=amountInput(lot.askingPrice||Math.max(1,Math.round(world.propertyValue(lot)*100)/100),{min:.01,monetary:true});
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
   controls.push(group(field('Giá rao bán ('+currency+')',price),button(lot.status==='for_sale'?'Cập nhật giá rao':'Rao bán',()=>{
    const requested=readPrice();
    if(price.reportValidity())transact('list',lot.id,requested);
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
 let lotteryHistoryTab='draws',lotteryDraft='000000';
 function renderLottery(world) {
  const page=el('div',null,'lottery-page');
  const top=el('div',null,'lottery-counter');
  const ticket=el('section',null,'lottery-ticket');
  const ticketHeading=el('div',null,'lottery-ticket-heading');
  const title=el('div');
  title.append(el('h3','Chọn bộ số'),el('p',money(config.lotteryTicketPriceBD)+' / vé'));
  const reset=button('Đặt về 0',()=>setCode('000000'),'lottery-reset');
  ticketHeading.append(art('ticket'),title,reset);
  const form=el('form',null,'lottery-entry');
  const picks=el('div',null,'lottery-picks');
  const balls=[];
  const picker=el('dialog',null,'lottery-picker');
  const pickerTitle=el('h3');
  pickerTitle.id='lottery-picker-title';
  picker.setAttribute('aria-labelledby',pickerTitle.id);
  const pickerHeading=el('div',null,'lottery-picker-heading');
  const pickerClose=button('×',()=>picker.close());
  pickerClose.setAttribute('aria-label','Đóng bảng chọn số');
  pickerHeading.append(pickerTitle,pickerClose);
  const choices=el('div',null,'lottery-digit-choices');
  let selectedBall=0;
  const digitOptions=Array.from({length:10},(_,digit)=>{
   const choice=button(String(digit),()=>{
    const code=Array.from(lotteryDraft);
    code[selectedBall]=String(digit);
    setCode(code.join(''));
    picker.close();
   });
   choices.append(choice);
   return choice;
  });
  picker.append(pickerHeading,choices);
  picker.addEventListener('cancel',event=>event.stopPropagation());
  picker.addEventListener('close',()=>{balls[selectedBall].focus({preventScroll:true});});
  function openPicker(index){
   selectedBall=index;
   pickerTitle.textContent='Chọn chữ số '+(index%2+1)+' của cặp '+(Math.floor(index/2)+1);
   digitOptions.forEach((choice,digit)=>choice.setAttribute('aria-pressed',String(String(digit)===lotteryDraft[index])));
   picker.dataset.ball=String(index);
   picker.showModal();
   digitOptions[Number(lotteryDraft[index])].focus();
  }
  for(let pairIndex=0;pairIndex<3;pairIndex++){
   const pair=el('div',null,'lottery-pair');
   pair.setAttribute('role','group');pair.setAttribute('aria-label','Cặp '+(pairIndex+1));
   for(let position=0;position<2;position++){
    const index=pairIndex*2+position;
    const ball=button('',()=>openPicker(index),'lottery-ball');
    ball.dataset.ball=String(index);
    ball.setAttribute('aria-haspopup','dialog');
    ball.append(el('span'));
    balls.push(ball);pair.append(ball);
   }
   picks.append(pair);
  }
  function setCode(code){
   lotteryDraft=code;
   balls.forEach((ball,index)=>{
    ball.firstElementChild.textContent=code[index];
    ball.setAttribute('aria-label','Cặp '+(Math.floor(index/2)+1)+', chữ số '+(index%2+1)+': '+code[index]);
   });
  }
  setCode(lotteryDraft);
  const buy=button('Mua vé',null,'play-primary');buy.type='submit';
  const random=button('Chọn số ngẫu nhiên',()=>{
   const sold=world.lottery.usedNumbers;
   const total=1_000_000;
   if(sold.size>=total){lotteryStatus('Kỳ này đã bán hết vé.',true);return;}
   let number=Math.floor(Math.random()*total);
   for(let attempt=0;attempt<32&&sold.has(number);attempt++)number=Math.floor(Math.random()*total);
   while(sold.has(number))number=(number+1)%total;
   setCode(world.lotteryFormat(number));
   status('');
  });
  form.onsubmit=event=>{
   event.preventDefault();
   transact('lottery',lotteryDraft);
  };
  form.append(picks,group(buy,random));
  const drawFooter=el('div',null,'lottery-draw-footer');
  const nextDraw=el('p',null,'lottery-next-draw');
  const countdown=el('div',null,'lottery-countdown');
  const remainingTime=el('strong');
  remainingTime.setAttribute('role','timer');
  remainingTime.setAttribute('aria-label','Thời gian thực còn lại đến kỳ quay');
  countdown.append(el('span','Mở kỳ mới sau'),remainingTime);
  drawFooter.append(nextDraw,countdown);
  ticket.append(ticketHeading,form,drawFooter,picker);
  const result=el('section',null,'lottery-result');
  const resultSummary=el('div',null,'lottery-result-summary');
  const treasury=el('details',null,'lottery-treasury');
  const treasuryValues=el('dl',null,'lottery-treasury-values');
  treasury.append(el('summary','Quỹ xổ số'),treasuryValues);
  result.append(resultSummary,treasury);top.append(ticket,result);
  const history=el('section',null,'lottery-history');
  const historyHeading=el('div',null,'lottery-history-heading');
  const tabs=el('nav',null,'play-segments lottery-tabs');
  tabs.setAttribute('aria-label','Lịch sử vé số');
  let pageIndex=0, lastDraw=null, purchaseCount=-1;
  const drawsTab=button('Lịch sử quay thưởng',()=>setHistory('draws'));
  const purchasesTab=button('Vé đã mua',()=>setHistory('purchases'));
  tabs.append(drawsTab,purchasesTab);
  const historyTitle=el('h3','Lịch sử vé số');
  historyTitle.prepend(art('ledger'));
  historyHeading.append(historyTitle,tabs);
  const historyContent=el('div',null,'lottery-history-content');
  history.append(historyHeading,historyContent);
  page.append(top,history);body.append(page);
  const prizeNames={3:'Giải nhất',2:'Giải nhì',1:'Giải ba'};
  function setHistory(mode){
   lotteryHistoryTab=mode;pageIndex=0;refreshHistory(world.lotteryAudit());
  }
  function refreshHistory(audit){
   const isDraw=lotteryHistoryTab==='draws';
   drawsTab.setAttribute('aria-pressed',String(isDraw));
   purchasesTab.setAttribute('aria-pressed',String(!isDraw));
   const entries=isDraw?audit.draws:audit.userPurchases;
   if(!entries.length){
    historyContent.replaceChildren(el('p',isDraw?'Chưa có kỳ quay thưởng.':'Bạn chưa mua vé số.','lottery-empty'));
    return;
   }
   const pageSize=10,totalPages=Math.ceil(entries.length/pageSize);
   const start=pageIndex*pageSize;
   const visible=isDraw?entries.slice(start,start+pageSize):
    entries.slice(Math.max(0,entries.length-start-pageSize),entries.length-start).reverse();
   const columns=isDraw?['Kỳ quay','Bộ số','Số vé bán','Vé giải nhất','Vé giải nhì','Vé giải ba','Tổng trả thưởng']:
    ['Ngày mua','Bộ số','Kỳ quay','Giá vé','Kết quả','Tiền thưởng'];
   const rows=isDraw?visible.map(draw=>[
    'Ngày '+num(draw.day+1),el('strong',world.lotteryDisplay(draw.number),'lottery-code'),draw.tickets,
    draw.counts[3],draw.counts[2],draw.counts[1],money(draw.totalPaid)
   ]):visible.map(purchase=>[
    'Ngày '+num(purchase.purchaseDay+1),el('strong',world.lotteryDisplay(purchase.number),'lottery-code'),
    'Ngày '+num(purchase.drawDay+1),money(purchase.price),
    purchase.matches===null?'Chờ quay':prizeNames[purchase.matches]||'Không trúng',
    purchase.matches===null?'—':money(purchase.payout)
   ]);
   const tableWrap=el('div',null,'lottery-table-wrap');
   const report=table(columns,rows);
   report.dataset.history=lotteryHistoryTab;
   report.setAttribute('aria-label',isDraw?'Kết quả quay thưởng':'Danh sách vé đã mua');
   for(const cell of report.tHead.rows[0].cells)cell.scope='col';
   tableWrap.append(report);
   const previous=button('Trang trước',()=>{pageIndex--;refreshHistory(world.lotteryAudit());});
   const next=button('Trang sau',()=>{pageIndex++;refreshHistory(world.lotteryAudit());});
   previous.disabled=pageIndex===0;next.disabled=pageIndex+1===totalPages;
   const caption=isDraw?'Tối đa 100 kỳ gần nhất':'Tổng '+num(entries.length)+' vé đã mua';
   const controls=group(el('small',caption),group(previous,el('span',num(pageIndex+1)+' / '+num(totalPages)),next));
   controls.classList.add('lottery-pagination');
   historyContent.replaceChildren(tableWrap,controls);
  }
  let previousTick=-1;
  live=()=>{
   const drawTick=world.lottery.drawDay*config.phasesPerGameDay;
   const remaining=Math.ceil(((drawTick-save.clockBase)*phaseMilliseconds-elapsed())/1000);
   const duration=[Math.floor(remaining/3600),Math.floor(remaining/60)%60,remaining%60]
    .map(part=>String(part).padStart(2,'0')).join(':');
   const clockLabel=remaining>0?duration:'Đang chờ kỳ quay';
   if(remainingTime.textContent!==clockLabel)remainingTime.textContent=clockLabel;
   if(previousTick===run.ticks)return;
   previousTick=run.ticks;
   const audit=world.lotteryAudit();
   nextDraw.textContent='Kỳ quay ngày '+num(audit.drawDay+1)+' lúc 00:00 · '+num(audit.userTickets.length)+' vé của bạn';
   const overview=el('div',null,'lottery-result-main');
   const resultTitle=el('div');
   const resultHeading=el('h3','Kết quả gần nhất');
   resultHeading.prepend(art('market'));
   resultTitle.append(resultHeading);
   if(audit.lastDraw)resultTitle.append(el('small','Ngày '+num(audit.lastDraw.day+1)));
   const winning=el('div',null,'lottery-winning');
   if(audit.lastDraw){
    for(const pair of world.lotteryDisplay(audit.lastDraw.number).split(' · '))winning.append(el('strong',pair));
   }else winning.append(el('p','Chưa có kết quả'));
   overview.append(resultTitle,winning);
   const pools=el('div',null,'lottery-pools');
   for(const tier of [3,2,1]){
    const cell=el('div');
    const label=el('span','Quỹ '+prizeNames[tier].toLowerCase(),'lottery-prize-label');
    const medal=el('i',String(4-tier),'lottery-medal');
    medal.dataset.rank=String(4-tier);medal.setAttribute('aria-hidden','true');
    label.prepend(medal);
    cell.append(label,el('strong',money(audit.pools[tier])));
    pools.append(cell);
   }
   resultSummary.replaceChildren(overview,el('p',num(audit.ticketsToday)+' vé đã bán kỳ này'),pools);
   treasuryValues.replaceChildren();
   for(const [label,value] of [
    ['Thu tích lũy',audit.revenueTotal],['Tổng đã trả thưởng',audit.paidTotal],
    ['Đã chuyển ngân khố',audit.remittedToGovernmentBD],['Tồn quỹ',audit.treasuryCash]
   ])treasuryValues.append(el('dt',label),el('dd',money(value)));
   if(lastDraw!==audit.lastDraw||purchaseCount!==audit.userPurchases.length){
    lastDraw=audit.lastDraw;purchaseCount=audit.userPurchases.length;
    refreshHistory(audit);
   }
  };
 }

 if (!save?.profile) {show('profile');return;}
 tab = 'profile'; close.hidden = back.hidden = true; dialog.showModal(); status('Đang mở bản lưu…');
 (async () => {
  run = createPlayEconomy(save.profile,layout,{
   bankLoanTermGameDays:save.initialLoanTerm??legacyLoanTerm,
   legacyLandScarcity:save.revisedLandScarcity!==true
  });
  const advance = async end => {
   while (run.ticks < end) {
    playAdvance(run,Math.min(8,end-run.ticks));
    await new Promise(resolve => setTimeout(resolve,0));
   }
  };
  for (const [tick, action, ...args] of save.commands) {
   if (run.ticks < tick) await advance(tick);
   // Older saves may contain a settlement covering multiple contract IDs.
   if(action==='settleContracts')run.world.bankSettleContracts(run.player,...args);
   else if(action==='bankLoanTerm')run.world.bankUpdateLoanTerm(args[0]);
   else if(action==='reviseLandScarcity')run.world.landGrid.legacyScarcity=false;
   else playCommand(run, action, ...args);
  }
  await advance(save.ticks);
  if(run.world.bankLoanTermGameDays!==loanTerm){
   run.world.bankUpdateLoanTerm(loanTerm);
   save.commands.push([run.ticks,'bankLoanTerm',loanTerm]);
  }
  if(run.world.landGrid.legacyScarcity){
   run.world.landGrid.legacyScarcity=false;
   save.commands.push([run.ticks,'reviseLandScarcity']);
  }
  if(save.profile)persist();
  startClock();
  if (run.funding) {tab = 'home'; render(); dialog.close();}
  else {show('profile');if(previousProfile)status('Kịch bản Simulator mới · Hồ sơ nhân vật đã được giữ lại.');}
 })().catch(error => { console.error(error); status('Không thể khôi phục hồ sơ trên thiết bị này.'); });
}
