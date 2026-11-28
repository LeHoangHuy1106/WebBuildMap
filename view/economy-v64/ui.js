(function(){'use strict';
const C=window.ECON_CONFIG, Sim=window.EconomySim, LAND=window.ECON_LAND;
const $=id=>document.getElementById(id);
const parseAmount=window.ECON_PARSE_AMOUNT;
const number=(n,maximumFractionDigits=0,minimumFractionDigits=0)=>Number(n||0).toLocaleString('en-US',{maximumFractionDigits,minimumFractionDigits,useGrouping:'always'});
const fmt=n=>number(n), fixed=(n,digits)=>number(n,digits,digits), money=n=>fixed(n,2), pct=n=>fixed(n,1)+'%';
let selectedIndex=null,sim=new Sim({seed:C.gameSeed}), landDraft=JSON.parse(JSON.stringify(sim.landConfig)), landPriceDraft=[...C.landBaseVNDPerM2ByLevel], npcCapitalDraft=[...C.npcCapitalsBD], npcNameDraft=[...C.npcNames], npcInitialLoanDraft=Array.from({length:C.npcCount},(_,i)=>C.npcInitialLoansBD?.[i]??0), tab='overview', playing=false,working=false,elapsed=0,lastTime=0,lastDraw=0,toastTimer=null;
function escapeHTML(s){return String(s).replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));}
const kindName=k=>({land:'Đất đầu tư',retail:'Bán lẻ',food:'Ăn uống',service:'Dịch vụ',realestate:'Bất động sản',industry:'Nhà máy',agriculture:'Nông nghiệp'}[k]||k);
function toast(text,bad=false){const el=$('toast');el.textContent=text;el.className='toast'+(bad?' error':'');clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.add('hidden'),3600);}
function getTab(tabId){const texts={overview:['TỔNG QUAN','Bức tranh kinh tế'],rank:['XẾP HẠNG','Cuộc đua tài sản'],mybusiness:['QUẢN LÝ CÁ NHÂN','Cơ sở của bạn'],market:['THỊ TRƯỜNG','Ngành & thị phần'],regions:['BẤT ĐỘNG SẢN','Đất đai từng ô · kích thước tùy chỉnh'],crypto:['ĐẦU TƯ','Thị trường tiền số quốc gia'],lottery:['XỔ SỐ','Xổ số nhà nước và kiểm toán'],government:['NGÂN SÁCH','Kinh tế nhà nước và đầu tư công'],bank:['NGÂN HÀNG','Vay vốn & dư nợ'],activity:['DỮ LIỆU KINH TẾ','Nhật ký sự kiện'],settings:['CẤU HÌNH','Thiết lập mô phỏng']};
  tab=tabId;document.querySelectorAll('.tab').forEach(el=>el.classList.toggle('active',el.id==='tab-'+tabId));document.querySelectorAll('.nav').forEach(el=>el.classList.toggle('active',el.dataset.tab===tabId));
  $('viewTitle').textContent=texts[tabId][1];$('viewPath').textContent='PHÒNG ĐIỀU KHIỂN / '+texts[tabId][0];render();
}
function getTimingDraft(){
 const minutes=Number($('gameDayRealMinutes').value),seconds=Number($('phaseRealSeconds').value);
 const raw=minutes*60/seconds;
 const ok=Number.isInteger(minutes)&&minutes>=15&&minutes<=10080&&Number.isInteger(seconds)&&seconds>=5&&seconds<=86400&&Number.isInteger(raw)&&raw>=5&&raw<=10000&&raw%5===0;
 return {minutes,seconds,phases:raw,gamesPerRealDay:1440/minutes,ok};
}
function renderTimingPreview(){
 const q=getTimingDraft();const target=$('timingConfigPreview');if(!target)return;
 target.textContent=q.ok?`✓ 1 ngày game = ${fmt(q.minutes)} phút thực · 1 Phase = ${fmt(q.seconds)} giây · ${fmt(q.phases)} Phase/ngày · 1 ngày thực ≈ ${number(q.gamesPerRealDay,3)} ngày game · Level đất chỉ lên khi nhà nước hoặc chủ đất trả tiền. Chỉ áp dụng sau Reset.`:'⚠ Thông số chưa hợp lệ: thời lượng ngày 15–10,080 phút; Phase 5–86,400 giây; tổng Phase/ngày phải là số nguyên chia hết cho 5, không vượt 10,000.';
 target.classList.toggle('land-invalid',!q.ok);
}
function renderClock(){
 const notice=$('startupStatus');
 if(notice)notice.textContent=sim.cashStartPending?'Chưa chạy: vốn tự có + vay đầu game đang ở tiền mặt · 0 cơ sở':sim.startMode==='preinvest'?'Chế độ Phase 0: đầu tư sẵn trước khi Chạy':'Chế độ tiền mặt: NPC chỉ bắt đầu đầu tư khi mô phỏng chạy';
 $('dayCounter').textContent='Ngày '+fmt(sim.day);
 const minutes=sim.phase/C.phasesPerGameDay*24*60,h=Math.floor(minutes/60),m=Math.floor(minutes%60);
 $('phaseCounter').textContent=`${String(h).padStart(2,'0')}:${String(m).padStart(2,'0')} / 24:00 game · Phase ${fmt(sim.phase)}/${fmt(C.phasesPerGameDay)}`;
 $('clockBrief').textContent=`Ngày ${sim.day} · Phase ${fmt(sim.phase)}/${fmt(C.phasesPerGameDay)}`;
 $('dayProgress').style.width=(sim.phase/C.phasesPerGameDay*100)+'%';
 $('phaseTimingBrief').textContent=`1 Phase = ${C.phaseRealSeconds} giây thực · ${fmt(C.phasesPerGameDay)} Phase/ngày game · ${C.gameDayRealMinutes} phút thực/ngày`;
 $('stepRealDay').textContent=`+1 ngày thực (≈${number(C.populationGrowthDivisor,3)} ngày game)`;
 const realHours=sim.realTimeHours(),realDays=sim.realTimeDays();
 $('realDayCounter').textContent=`Ngày thực: ${Math.floor(realDays)+1} · ${String(Math.floor(realHours%24)).padStart(2,'0')}:${String(Math.floor((realHours%1)*60)).padStart(2,'0')} (đã qua ${fixed(realDays,2)} ngày)`;
 $('growthRate').textContent=`Dân số hôm nay: ${(((sim.day?sim.currentDailyGrowthRate:sim.dayPopulationRate())||0)*100)>=0?'+':''}${fixed(((sim.day?sim.currentDailyGrowthRate:sim.dayPopulationRate())||0)*100,4)}%/ngày game · Mật độ ${fixed(sim.density(),3)} người/ô`;

}
function renderKPIs(){
 const board=sim.getLeaderboard(),you=board.find(o=>o.user),worldRevenue=sim.totalRevenue;
 const data=[
  ['Tổng tài sản',money(you.assets)+' BD','Tiền + BĐS + kho + BD thực thu nếu bán Coin','accent'],
  ['Tiền mặt',money(you.cash)+' BD','Số dư hiện tại',''],
  ['Thứ hạng','#'+you.rank+' / '+board.length,'Xếp hạng nhân vật','green'],
  ['Lãi/lỗ KD ngày '+sim.day,money(you.businessProfitDayBD)+' BD','Chỉ số báo cáo, không cộng vào tài sản',''],
  ['Dân số',fmt(sim.population),'Tăng theo ngày game = tăng ngày thực / '+number(C.populationGrowthDivisor,3)+'; có dao động',''],
  ['Cơ sở của bạn',fmt(you.properties),'Đã chiếm '+fmt(sim.landGrid.occupied.size)+' / '+fmt(sim.landGrid.size())+' ô',''],
  ['Dư nợ ngân hàng',money(you.bankDebt+you.bankInterestDue)+' BD','Gốc '+money(you.bankDebt)+' · lãi quá hạn '+money(you.bankInterestDue),''],
  ['Tài sản sau trừ nợ',money(you.netAfterDebt)+' BD','Đã trừ nợ ngân hàng và các khoản nợ khác','green']
 ];
 $('kpis').innerHTML=data.map(([label,value,foot,color])=>`<div class="kpi"><div class="kpi-label">${label}</div><div class="kpi-value ${color}">${value}</div><div class="kpi-foot">${foot}</div></div>`).join('');
}
function drawChart(id,field,color){const canvas=$(id);if(!canvas||!canvas.offsetWidth)return;
 const width=Math.round(canvas.clientWidth),height=Math.round(canvas.clientHeight),dpr=window.devicePixelRatio||1;
 canvas.width=Math.max(1,Math.round(width*dpr));canvas.height=Math.max(1,Math.round(height*dpr));
 const ctx=canvas.getContext('2d');ctx.scale(dpr,dpr);ctx.clearRect(0,0,width,height);
 const data=sim.history;if(!data.length)return;
 const x0=60,x1=width-14,y0=14,y1=height-28;
 const min=field==='wageFactor'?1:0;const max=Math.max(min+(field==='wageFactor'?.01:10),...data.map(d=>d[field]))*(field==='wageFactor'?1.025:1.08);
 ctx.font='11px "Segoe UI",Arial';ctx.fillStyle='#91a2b7';ctx.textAlign='right';
 for(let i=0;i<=4;i++){const v=min+(max-min)*(1-i/4),y=y0+(y1-y0)*i;
  ctx.fillText(field==='wageFactor'?fixed(v,3):v.toLocaleString('en-US',{notation:'compact',maximumFractionDigits:2}),x0-9,y+4);ctx.beginPath();ctx.strokeStyle='#2a394e';ctx.lineWidth=1;ctx.moveTo(x0,y);ctx.lineTo(x1,y);ctx.stroke();
 }
 ctx.textAlign='left';const last=data[data.length-1].day,first=data[0].day;
 for(let i=0;i<=4;i++)ctx.fillText(String(Math.round(first+(last-first)*i/4)),x0+(x1-x0)*i/4-4,height-8);
 ctx.save();ctx.beginPath();ctx.rect(x0,y0,x1-x0,y1-y0);ctx.clip();
 const pos=(d,i)=>[x0+(data.length<=1?0:(i/(data.length-1))*(x1-x0)),y1-(d[field]-min)/(max-min)*(y1-y0)];
 ctx.beginPath();for(let i=0;i<data.length;i++){const [x,y]=pos(data[i],i);if(i===0)ctx.moveTo(x,y);else ctx.lineTo(x,y);}
 ctx.strokeStyle=color;ctx.lineWidth=2.5;ctx.lineJoin='round';ctx.stroke();
 if(data.length>1){const [x,y]=pos(data[data.length-1],data.length-1);ctx.lineTo(x,y1);ctx.lineTo(x0,y1);ctx.closePath();ctx.fillStyle=color==='rgba(93, 208, 164, 1)'?'rgba(93,208,164,.08)':'rgba(215,174,110,.08)';ctx.fill();}
 const [px,py]=pos(data[data.length-1],data.length-1);ctx.beginPath();ctx.arc(px,py,4,0,Math.PI*2);ctx.fillStyle=color;ctx.fill();ctx.restore();
}
function renderOverview(){
 renderKPIs();drawChart('assetChart','assets','rgba(215, 174, 110, 1)');drawChart('popChart','pop','rgba(93, 208, 164, 1)');
 drawChart('landInflationChart','landPrice','rgba(215, 174, 110, 1)');drawChart('wageInflationChart','wageFactor','rgba(93, 208, 164, 1)');
 const landSample=sim.history[sim.history.length-1]?.landPrice??0;
 const metrics=[['Mật độ dân số',fixed(sim.density(),4)+' người/ô','Dân số làm đổi lương nhưng bị chặn trần'],['Cơ sở kinh doanh đang hoạt động',fmt([...sim.properties,...sim.microStalls].filter(p=>!p.sold&&p.status==='active'&&['retail','food','service','industry','agriculture','realestate'].includes(p.kind)).length)+' cơ sở/quầy','Hàng hóa · Dịch vụ · Nhà máy · BĐS · Nông nghiệp'],['Đất đầu tư chưa xây',fmt(sim.properties.filter(p=>!p.sold&&p.kind==='land').length)+' lô','Đất đã có chủ nhưng chưa tạo doanh thu'],['Đất đã có chủ',pct(sim.landSupply().rate*100),'Còn '+fmt(sim.landSupply().available)+' ô mua được'],['Giá đất ô mẫu',money(landSample)+' BD','Theo khan hiếm đất, không theo dân số'],['Hệ số lương','×'+fixed(sim.densityWageMultiplier(),3),'Theo dân số, tối đa +25% so với lương Level'],['Thuế giao dịch đã thu',money(sim.totalTaxCollected)+' BD','10% cộng vào giá bên mua'],['Cơ sở rao bán',fmt(sim.getListings().length),'Lỗ 6 ngày game liên tiếp'],['Đã sang tên',fmt(sim.listingsSold+sim.unlistedOffersAccepted),'Niêm yết + đề nghị 15%'],['Quỹ chi tiêu hôm nay',money(sim.consumerBudgetTodayBD)+' BD','Ước lượng cho phần thị trường User/NPC'],['Đã chi tiêu hôm nay',money(sim.consumerSpentTodayBD)+' BD','Không vượt quỹ ngày'],['Chi trả ngoài thị trường',money(sim.externalPayoutTotalBD)+' BD','Đơn nhà máy, BĐS, nông nghiệp: cần cân bằng riêng'],['Đơn thầu nhà máy',sim.factoryTendersAwardedToday+' trúng · '+sim.factoryOpenOrders.length+' chờ','10 đơn mới/ngày, tồn tối đa '+(C.maxPendingFactoryOrders||100)],['Đề nghị riêng thành công',fmt(sim.unlistedOffersAccepted)+' / '+fmt(sim.unlistedOffersProposed),'15% chấp nhận nếu đủ tiền'],['Vốn ngân hàng đã giải ngân',money(sim.bankTotalLoanIssued)+' BD','Vay đầu game + thế chấp + tín dụng Lv5'],['Lãi ngân hàng đã thu',money(sim.bankTotalInterestCollected)+' BD','Thu mỗi 10 ngày game, theo lãi suất từng khoản'],['BĐS ngân hàng thu hồi',fmt(sim.bankSeizedProperties?.length||0),'Tài sản đang thuộc ngân hàng, chờ bán lại'],['Nợ cấn bằng BĐS',money(sim.bankCollateralDebtOffsetBD||0)+' BD','Cấn trừ nợ, không phát sinh tiền mặt'],['Lượt giao dịch bán lẻ',fmt(sim.storeRetailSalesTotalUnits||0),'Không chặn theo Level; giới hạn bởi tồn kho và sức mua'],['Nhân vật phá sản',fmt(sim.bankBankruptcies),'Tổng vốn hóa về 0 hoặc không còn tài sản thanh toán nợ'],['Pháp nhân hoạt động',fmt(sim.owners.filter(o=>!o.isUser&&!o.bankrupt).length)+' / '+fmt(sim.npcCount),'Chỉ NPC được cấu hình khi Reset']];
 $('inflationMetrics').innerHTML=metrics.map(([name,value,sub])=>`<div class="kpi"><div class="kpi-label">${name}</div><div class="kpi-value">${value}</div><div class="kpi-foot">${sub}</div></div>`).join('');
 const board=sim.getLeaderboard();$('top6').innerHTML=board.slice(0,6).map(o=>`<div class="ranking-item ${o.user?'is-user':''}"><div class="ranknum ${o.rank===1?'gold':''}">${o.rank}</div><div><div class="rank-name">${escapeHTML(o.name)}${o.user?' <span class="badge-small user">USER</span>':''}</div><span class="rank-sub">${o.properties} cơ sở · Vốn đầu ${money(o.starting)} BD</span></div><div class="rank-money">${money(o.assets)} BD</div></div>`).join('');
 const market=sim.getMarketShares().filter(x=>x.kind!=='agriculture').sort((a,b)=>b.share-a.share);
 $('shareOverview').innerHTML=sim.day===0?'<div class="empty">Nhấn chạy hoặc tua +1 ngày để bắt đầu tính thị phần từ các giao dịch thật.</div>':market.slice(0,5).map(m=>`<div><div class="share-row"><span>${escapeHTML(m.name)}</span><b>${pct(m.share)}</b></div><div class="share-bar"><span style="width:${m.share.toFixed(1)}%"></span></div></div>`).join('');
 const sum=sim.landGrid.getSummary();$('regionOverview').innerHTML=LAND.IDS.map(id=>`<div class="zone-mini"><strong>${LAND.NAMES[id]}</strong><small>Quỹ đất toàn bản đồ</small><div class="big">${fmt(sum.counts[id])}</div><small>${id==='civil'||id==='agriculture'?fmt(sum.available[id])+' ô còn có thể mua':'Không mua để kinh doanh'}</small></div>`).join('');
}
function renderRanking(){
 const board=sim.getLeaderboard(),note=$('startupRankNote');
 if(note)note.textContent=sim.cashStartPending?'Ngày 0: 100% vốn là tiền mặt, chưa xây cửa hàng. Bấm Chạy hoặc +1 Phase để NPC bắt đầu khởi nghiệp.':sim.startMode==='preinvest'?'Phase 0: NPC đã đầu tư từ trước lúc bắt đầu chạy.':'Chế độ tiền mặt: NPC tự khởi nghiệp trong khi chạy.';
 $('rankHeading').textContent=`Bảng xếp hạng ${board.length} nhân vật (1 User + ${sim.initialNpcCount} NPC cố định)`;
 $('newInvestorInfo').textContent=`Thế giới có ${fmt(sim.initialNpcCount)} NPC do mày tự cấu hình (tối đa 300). Không có cơ chế NPC mới gia nhập theo thời gian, không có quầy tiểu thương tự sinh.`;
 const head='<thead><tr><th>Hạng</th><th>Loại</th><th>Nhân vật</th><th class="num">Vốn xuất phát</th><th class="num">Tiền mặt</th><th class="num">Đã đầu tư (%)</th><th class="num">BĐS (đất + nhà)</th><th class="num">Kinh doanh (kho/vụ)</th><th class="num">Coin quy đổi (BD)</th><th class="num">Tiền + Coin (BD)</th><th class="num">Nợ khác</th><th class="num">Nợ ngân hàng</th><th class="num">Tổng tài sản (xếp hạng)</th><th class="num">Tài sản ròng (tham khảo)</th><th class="num">Tổng lô</th><th class="num">Đất trống</th>'+[1,2,3,4,5].map(v=>`<th class="num">Nhà Lv${v}</th>`).join('')+'<th class="num">Lãi/lỗ KD/ngày</th><th class="num">Lãi/lỗ 3 ngày*</th></tr></thead>';
 const body='<tbody>'+board.map(o=>`<tr class="${o.user?'user-row':''}"><td class="bold">#${o.rank}</td><td>${o.user?'User':'NPC'}</td><td class="bold">${escapeHTML(o.name)} ${o.user?'<span class="badge-small user">BẠN</span>':''}</td><td class="num">${money(o.starting)}</td><td class="num">${money(o.cash)}</td><td class="num " title="${escapeHTML(o.investmentDecision?.reason?.replace(/Coin [^·]+ · Dự phòng/,`Coin ${money(o.investmentDecision.coinBD)}/${money(o.investmentDecision.budget.crypto)} · Dự phòng`)??'Chưa xét')}">${fixed(o.investedRatio*100,1)}%</td><td class="num">${money(o.realEstate)}</td><td class="num">${money(o.business)}</td><td class="num">${money(o.crypto)}</td><td class="num">${money(o.cashEquivalent)}</td><td class="num">${money(o.debt-o.bankDebt-o.bankInterestDue)}</td><td class="num">${money(o.bankDebt+o.bankInterestDue)}</td><td class="num bold ${o.bankrupt?'negative':''}">${money(o.assets)} BD${o.bankrupt?' · PHÁ SẢN':''}</td><td class="num">${money(o.netAfterDebt)} BD</td><td class="num">${o.properties}</td><td class="num">${o.vacantLots}</td>${o.lvCounts.map(q=>`<td class="num">${q}</td>`).join('')}<td class="num ${o.businessProfitDayBD>=0?'positive':'negative'}">${o.businessProfitDayBD>=0?'+':''}${money(o.businessProfitDayBD)}</td><td class="num ${o.cycleProfit>=0?'positive':'negative'}">${o.cycleProfit>=0?'+':''}${money(o.cycleProfit)}</td></tr>`).join('')+'</tbody>';
 $('rankTable').innerHTML=head+body;
}
function setupSelectors(){
 const options=C.sectors.map(s=>`<option value="${s.id}">[${kindName(s.kind)}] ${s.name}</option>`).join('');
 $('sectorSelect').innerHTML=options;$('catalogSelect').innerHTML=options;
 $('cryptoTicker').innerHTML=C.cryptoCoins.map((s,i)=>`<option value="${i}">${s[0]} · ${s[1]}</option>`).join('');
}
function landTypeForSector(){const sec=C.sectors.find(s=>s.id===$('sectorSelect').value);return sec?.kind==='agriculture'?'agriculture':'civil';}
function ensureSelected(force=false){
 const grid=sim.landGrid,kind=landTypeForSector();
 if(force||selectedIndex===null||grid.tile(selectedIndex)?.id!==kind||grid.occupied.has(selectedIndex))selectedIndex=grid.peek(kind);
 return selectedIndex;
}
function renderEstimate(){const s=C.sectors.find(s=>s.id===$('sectorSelect').value);
 if(!s)return;
 const index=ensureSelected(),v=index===null?null:sim.tilePrice(index);
 if(!v){$('selectedPlot').textContent='Không còn ô '+LAND.NAMES[landTypeForSector()]+' trống.';$('buyEstimate').innerHTML='<b class="red">Không còn ô đất hợp lệ.</b>';return;}
 $('selectedPlot').textContent=`Ô (${v.x}, ${v.y}) · ${LAND.NAMES[v.id]} · Lv tham chiếu ${fixed(v.referenceLevel,2)}`;
 const ag=s.kind==='agriculture';let initial=0;
 if(ag){const item=s.products[0];initial=Math.round(item.inputBD*item.maxPerPlot*.55);}else if(['retail','food'].includes(s.kind)){
  initial=s.products.reduce((sum,p)=>sum+p.costBD*(p.priceBD>180?1:p.priceBD>40?2:4),0);
 }
 const build=ag?0:s.buildCostBD*(1+.08*(v.referenceLevel-1));
 const base=(v.price+build+initial)*1.10+(sim.user().licenses.includes(s.id)?0:s.licenseCostBD);
 $('buyEstimate').innerHTML=`<b class="accent">Giá 100 m²: ${money(v.price)} BD + thuế 10%</b><br><small>Giá gốc Lv${number(v.referenceLevel,2)}: ${fmt(v.perM2VND)} VND/m² (${money(v.perM2BD)} BD/m²) × ${v.areaM2} m² · Hệ số đường ×${fixed(1+v.frontage+v.roadBonus,3)} · Khan hiếm toàn bộ ×${fixed(v.globalScarcityFactor,3)} · quanh ô ×${fixed(v.localScarcityFactor,3)} ${ag?'· Hệ số NN 60%':''}</small><br><small>Ước tính tổng đầu tư ${money(base)} BD; hàng nhập và nhân viên thay đổi theo config. Tiền mặt ${money(sim.user().cash)} BD · Coin quy đổi ${money(sim.cryptoLiquidValue(sim.user()))} BD · Vốn thanh khoản ${money(sim.npcSpendableCash(sim.user()))} BD · Hạn mức vay đủ điều kiện ${money(sim.bankQuote(sim.user()).ok?sim.bankQuote(sim.user()).max:0)} BD. Nếu thiếu tiền, tự bán Coin; nếu vẫn thiếu, vay thế chấp 35% và tín dụng không thế chấp sau Lv5 nếu đủ điều kiện.</small>`;
}
function renderUserTopups(){
 const owner=sim.user();
 $('topupCash').textContent=money(owner.cash)+' BD';
 $('topupTotal').textContent=money(sim.userTopupTotalBD)+' BD';
 $('topupCount').textContent=fmt(sim.userTopupCount)+' lần';
}
function renderUserBusinesses(){renderEstimate();renderUserTopups();const lots=sim.getUserStores();$('myCount').textContent=String(lots.length);
 if(!lots.length){$('myStores').innerHTML='<div class="empty">Bạn chưa sở hữu cơ sở nào. Hãy chọn ngành và mua lô đất hợp lệ.</div>';return;}
 $('myStores').innerHTML=lots.map(p=>{
  if(p.kind==='land'){
   const value=sim.propertyValue(p),asking=fmt(Math.round(value*1.05)),lq=sim.landUpgradeQuote('user',p.id);
   const landControl=`<div class="building-upgrade"><div><b>🌱 Đất Lv${sim.landGrid.level(p.tileIndex)}/5</b><small>${lq.ok?`Tự nâng Lv${lq.targetLevel}: ${money(lq.cost)} BD (phí cố định)`:escapeHTML(lq.reason)} · Hoặc chờ Nhà nước</small></div>${p.landType==='civil'?`<button class="btn ${lq.ok?'primary':''}" data-upgrade-land="${p.id}" ${lq.ok?'':'disabled'}>Tự nâng đất</button>`:''}</div>`;
   return `<article class="store-card"><div class="store-title"><div><strong>🌱 Đất chưa xây <span class="badge-small">ĐẦU TƯ BĐS</span></strong><small>${LAND.NAMES[p.landType]} · Ô (${p.x}, ${p.y}) · #${p.id} · Đã mua ngày ${p.purchasedDay}</small></div><b class="accent">${money(value)} BD</b></div><div class="info-band">Lô đất đã có chủ, chưa xây nhà, không tính lương hay tạo doanh thu. Mày có thể giữ, xây theo ngành đang chọn ở phía trên, hoặc rao bán cho nhân vật khác.</div>${landControl}${p.status==='for_sale'?`<small>ĐANG RAO BÁN: ${money(p.askingPrice)} BD (chưa thuế)</small>`:`<div class="buy-form"><button class="btn primary" data-build-held="${p.id}">Xây theo ngành đang chọn</button><input type="text" inputmode="decimal" class="vacant-ask-input" data-land-ask="${p.id}" value="${fmt(Math.round(value*1.05))}" style="width:150px"><button class="btn" data-list-land="${p.id}">Rao bán đất</button></div>`}</article>`;
  }
  const s=sim.getSector(p.sectorId),pval=sim.propertyValue(p);
  const isAg=p.kind==='agriculture',isFactory=p.kind==='industry',isRE=p.kind==='realestate';
  const quote=(!isAg&&!isRE)?sim.buildingUpgradeQuote('user',p.id):null;
  const landLevel=sim.landGrid.level(p.tileIndex);
  const lq=sim.landUpgradeQuote('user',p.id);
  const landControl=`<div class="building-upgrade"><div><b>🌱 Đất Lv${sim.landGrid.level(p.tileIndex)}/5</b><small>${lq.ok?`Tự nâng Lv${lq.targetLevel}: ${money(lq.cost)} BD (phí cố định)`:escapeHTML(lq.reason)} · Hoặc chờ Nhà nước</small></div>${p.landType==='civil'?`<button class="btn ${lq.ok?'primary':''}" data-upgrade-land="${p.id}" ${lq.ok?'':'disabled'}>Tự nâng đất</button>`:''}</div>`;
  const upgradeUI=quote?`<div class="building-upgrade"><div><b>🏠 Nâng cấp nhà: Lv${p.level}/5</b><small>Level đất: Lv${landLevel} · Đã nâng cấp ${money(p.upgradeCostTotal||0)} BD</small><small>${quote.ok?'Giá nâng lên Lv'+quote.targetLevel+': '+money(quote.total)+' BD (đã gồm 10% thuế)':escapeHTML(quote.reason)}</small></div><button class="btn ${quote.ok?'primary':''}" data-upgrade="${p.id}" ${quote.ok?'':'disabled'}>${quote.ok?'↑ Nâng lên Lv'+quote.targetLevel:'Chưa thể nâng cấp'}</button></div>`:'';
  const staffLimit=p.level*(isFactory?10:2);
  const saleNote=['retail','food','service'].includes(p.kind)?`<small>Giá bán theo BĐS: ×${fixed(sim.retailSaleMultiplier(p),3)} so với catalog. Giá nhập mỗi SKU vẫn giống nhau tại mọi cơ sở.</small>`:'';
  const change=`${isRE?'':`<div class="staff-control"><span>Nhân viên</span><span class="stepper"><button data-staff="${p.id}" data-delta="-1">−</button><b>${p.staff} / ${staffLimit}</b><button data-staff="${p.id}" data-delta="1">+</button></span></div>`}${isFactory?`<div class="farm-label">Đang giữ ${p.contracts.length}/1 đơn · Hôm nay trúng ${p.tendersWonToday||0} · Tổng ${p.tendersWon||0} đơn thắng · Còn ${p.contractRemaining} sản phẩm cần làm · ${p.contractProductIndex>=0?escapeHTML(s.products[p.contractProductIndex].name):'Chưa có đơn'}</div>`:isRE?`<div class="farm-label">Dự án: ${escapeHTML(s.products[p.projectProductIndex].name)} · Còn ${p.unitsRemaining} căn chưa bán · Giao dịch theo nhu cầu BĐS</div>`:`<div class="shift-control">${p.shifts.map((on,i)=>`<button class="${on?'on':''}" data-shift="${p.id}" data-index="${i}">${C.shiftLabels[i]}</button>`).join('')}</div>`}`;
  const item=isAg?s.products[p.cropIndex]:null;
  return `<article class="store-card"><div class="store-title"><div><strong>${escapeHTML(s.name)} <span class="badge-small">${isAg?'ĐẤT NÔNG NGHIỆP':isFactory?'NHÀ MÁY LV'+p.level:isRE?'DỰ ÁN BĐS':'NHÀ LV'+p.level}</span></strong><small>${LAND.NAMES[p.landType]} · Ô (${p.x}, ${p.y}) · Lô #${p.id} · Giá trị BĐS ${money(pval)} BD ${p.status==='for_sale'?'· ĐÃ NGƯNG KINH DOANH · ĐANG RAO '+money(p.askingPrice)+' BD':''}</small></div><b class="accent">${fmt(p.marketUnitsDay)} lượt</b></div><div class="store-finance"><div><div class="k">Doanh thu tổng</div><div class="v">${money(p.revenueTotal)} BD</div></div><div><div class="k">Lợi nhuận 3 ngày*</div><div class="v ${p.lastCycleProfit>=0?'green':'red'}">${money(p.lastCycleProfit)} BD</div></div><div><div class="k">Giá trị tồn kho</div><div class="v">${money(sim.inventoryValue(p))} BD</div></div></div>${p.status==='for_sale'?'<div class="info-band">Cơ sở đã ngừng kinh doanh. Không tính doanh thu hay trả lương; chờ nhân vật khác mua lại.</div>':p.status==='paused'?'<div class="info-band">TẠM NGƯNG: '+escapeHTML(p.pauseReason||'thiếu vốn')+'. Không trả lương, không bán hàng. <button class="btn" data-resume="'+p.id+'">Mở lại khi đủ vốn</button></div>':''}${isAg?`<div class="farm-label">${escapeHTML(item.name)} · ${p.qty}/${item.maxPerPlot} cây/con · ${p.harvestDay>=0?'Thu hoạch ngày '+p.harvestDay:'Tạm ngưng do thiếu vốn'}</div>`:change}${saleNote}${landControl}${upgradeUI}</article>`;}).join('');
}
function renderMarket(){
 const activity=sim.getSectorActivity(),activityById=new Map(activity.map(a=>[a.sectorId,a]));
 const activeNPC=[...sim.properties,...sim.microStalls].filter(p=>!p.sold&&p.status==='active'&&p.ownerId!=='user'&&p.ownerId!=='__bank__');
 const vacant=activeNPC.filter(p=>p.kind==='land').length;
 const buildings=activeNPC.filter(p=>p.kind!=='land'&&p.kind!=='agriculture');
 const upgrades=buildings.filter(p=>p.level>=2).length;
 const totalOwners=sim.owners.filter(o=>!o.isUser&&!o.bankrupt).length;
 const counters={};for(const p of activeNPC){const group=p.kind; counters[group]=(counters[group]||0)+1;}
 const cards=[['Kinh doanh hàng hóa', (counters.retail||0)+(counters.food||0)], ['Dịch vụ', counters.service||0], ['Nhà máy', counters.industry||0], ['Chung cư',activeNPC.filter(p=>p.sectorId==='apartment_property'&&p.unitsRemaining>0).length], ['Nhà ở',activeNPC.filter(p=>p.sectorId==='house_property'&&p.unitsRemaining>0).length], ['Nông nghiệp',counters.agriculture||0], ['Đất chưa khai thác',vacant], ['Nhà đã nâng Lv2–Lv5',upgrades]];
 $('npcDevelopmentSummary').innerHTML=cards.map(([k,v])=>`<div class="kpi"><div class="kpi-label">${k}</div><div class="kpi-value">${fmt(v)}</div></div>`).join('');
 $('npcDevelopmentGroups').innerHTML=`<b>Danh mục NPC đang hoạt động:</b> Bán lẻ ${fmt(counters.retail||0)} · Ăn uống ${fmt(counters.food||0)} · Dịch vụ ${fmt(counters.service||0)} · BĐS ${fmt(counters.realestate||0)} · Nhà máy ${fmt(counters.industry||0)} · Nông nghiệp ${fmt(counters.agriculture||0)}. Cạnh tranh trên 50 ngành kinh doanh + 2 ngành nông nghiệp, không tạo doanh thu từ đất trống.`;

 $('factoryOrderSummary').textContent=`Đơn đang chờ: ${sim.factoryOpenOrders.length}/${C.maxPendingFactoryOrders||100} · Sinh mới hôm nay: ${sim.factoryTendersToday} · Đã nhận hôm nay: ${sim.factoryTendersAwardedToday} · Đơn quá hạn do đầy kho: ${sim.factoryOrdersExpiredTotal}`;
 const diag=sim.factoryTenderDiagnostics||{};
 $('factoryTenderDiagnosis').textContent=`Nhà máy đang hoạt động: ${diag.active||0} · Rảnh để dự thầu: ${diag.eligible||0} · Đang làm đơn: ${diag.busy||0} · Đã rao bán/ngừng: ${diag.listed||0} · Tổng lượt dự thầu hôm nay: ${diag.bids||0}. ${diag.reason||''} ${C.factoryTenderLaborIndexRatio>0?'Đơn trúng có giá điều chỉnh theo chi phí nhân công (chi trả từ khách hàng đặt thầu, giả định mô phỏng).':''}`;
 const offers=[...(sim.factoryOpenOrders||[]),...(sim.factoryLastDailyWinners||[])].sort((a,b)=>b.createdDay-a.createdDay||String(b.orderId).localeCompare(String(a.orderId)));
 $('factoryTenderTable').innerHTML=`<thead><tr><th>Đơn</th><th>Ngày tạo</th><th>Ngành nhà máy</th><th>Mặt hàng</th><th class="num">Số lượng</th><th>Trạng thái</th></tr></thead><tbody>${offers.map(o=>`<tr><td>${escapeHTML(o.orderId)}</td><td>${o.createdDay}</td><td>${escapeHTML(sim.getSector(o.sectorId)?.name||'')}</td><td>${escapeHTML(o.product)}</td><td class="num">${fmt(o.quantity)}</td><td>${o.status==='awarded'?'<span class="positive">Đã nhận: '+escapeHTML(sim.getOwner(o.ownerId)?.name||'')+' · #'+o.propertyId+'</span>':'<span class="negative">Đang chờ nhà máy nhận</span>'}</td></tr>`).join('')||'<tr><td colspan="6">Chưa có đơn nào. Bấm +1 ngày game để sinh đơn đầu tiên.</td></tr>'}</tbody>`;
 const group=$('sectorGroupFilter').value;const board=[];for(const sec of C.sectors.filter(x=>group==='all'||x.kind===group)){let count=0,userCount=0;for(const p of [...sim.properties,...sim.microStalls])if(!p.sold&&p.sectorId===sec.id){count++;if(p.ownerId==='user')userCount++;}const m=sim.getMarketShares().find(m=>m.id===sec.id);board.push([sec,count,userCount,m]);}
 $('industryTable').innerHTML=`<thead><tr><th>Ngành</th><th>Loại</th><th class="num">Món</th><th class="num">Nhu cầu/ngày game</th><th class="num">Lượt/ngày @1tr dân</th><th class="num">Tổng cơ sở</th><th class="num">Đang chạy</th><th class="num">Rao bán</th><th class="num">NPC đang vận hành</th><th class="num">Đang SX / chờ thu hoạch</th><th class="num">Lượt hôm qua</th><th class="num">Lượt 7 ngày</th><th class="num">Doanh thu 7 ngày</th><th class="num">Thị phần User 7 ngày</th></tr></thead><tbody>${board.map(([s,count,userCount,m])=>{const a=activityById.get(s.id);const share7=a.units7Days?a.userUnits7Days/a.units7Days*100:0;return `<tr><td class="bold">${escapeHTML(s.name)}</td><td>${kindName(s.kind)}</td><td class="num">${s.products.length}</td><td class="num">${['retail','food','service'].includes(s.kind)?fixed(s.dailyOrdersPerResident*100,4)+'%':'—'}</td><td class="num">${['retail','food','service'].includes(s.kind)?fmt(s.dailyOrdersPerResident*C.marketDemandReferencePopulation):'—'}</td><td class="num">${count}</td><td class="num ${a.active>0?'positive':''}">${a.active}</td><td class="num ${a.listed>0?'negative':''}">${a.listed}</td><td class="num">${a.npcOwners}</td><td class="num">${['industry','agriculture'].includes(s.kind)?a.producing:'—'}</td><td class="num">${fmt(m.orders)}</td><td class="num">${fmt(a.units7Days)}</td><td class="num">${money(a.revenue7Days)} BD</td><td class="num ${share7>0?'positive':''}">${pct(share7)}</td></tr>`}).join('')}</tbody>`;
 const producers=sim.properties.filter(p=>!p.sold&&['industry','agriculture'].includes(p.kind)&&sim.getOwner(p.ownerId)).sort((a,b)=>Number(a.status!=='active')-Number(b.status!=='active')||a.kind.localeCompare(b.kind)||a.id-b.id);
 $('producerTable').innerHTML=`<thead><tr><th>Nhân vật</th><th>Ngành</th><th>Cơ sở</th><th>Trạng thái</th><th class="num">Nhân viên / con giống</th><th class="num">Đơn thầu đã thắng / vụ đã thu</th><th class="num">Đã sản xuất / thu hoạch</th><th class="num">Doanh thu tích lũy</th><th class="num">Lãi/lỗ kỳ trước</th></tr></thead><tbody>${producers.length?producers.slice(0,200).map(p=>{const sec=sim.getSector(p.sectorId),o=sim.getOwner(p.ownerId);const farm=p.kind==='agriculture',label=p.status==='for_sale'?'Đang rao bán':farm?(p.harvestDay>=0?('Đang nuôi/trồng · thu ngày '+p.harvestDay):'Chưa đủ vốn cho vụ mới'):(p.contracts.length?('Đang làm '+p.contracts.length+' đơn'):(p.lastProductionDay===sim.day?'Vừa hoàn thành đơn':'Đang chờ thầu'));return `<tr><td class="bold">${escapeHTML(o.name)}${o.isUser?' (User)':''}</td><td>${kindName(p.kind)}</td><td>${escapeHTML(sec.name)} #${p.id}</td><td class="${p.status==='for_sale'?'negative':'positive'}">${escapeHTML(label)}</td><td class="num">${farm?p.qty:p.staff}</td><td class="num">${farm?p.harvestCycles:p.tendersWon}</td><td class="num">${fmt(farm?p.harvestCycles*p.qty:p.producedUnitsTotal)}</td><td class="num">${money(p.revenueTotal)} BD</td><td class="num ${p.lastCycleProfit>=0?'positive':'negative'}">${money(p.lastCycleProfit)} BD</td></tr>`}).join(''):'<tr><td colspan="9">Chưa có NPC nào sở hữu nhà máy hay đất nông nghiệp. Hãy Chạy hoặc đổi seed để thử.</td></tr>'}</tbody>`;
 const sec=C.sectors.find(s=>s.id===$('catalogSelect').value)||C.sectors[0];const ag=sec.kind==='agriculture',ind=sec.kind==='industry',re=sec.kind==='realestate';
 const head=ag?'<th class="num">Vốn/đơn vị BD</th><th class="num">Ngày thu hoạch</th><th class="num">Tối đa/ô</th><th class="num">Lãi/vụ</th>':ind?'<th class="num">Năng suất/người/ngày</th><th class="num">Lợi nhuận gộp/đơn vị</th><th>Trạng thái</th>':re?'<th class="num">Giá bán dự án/căn BD</th><th>Loại tài sản</th><th>Trạng thái</th>':'<th class="num">Giá gốc VND</th><th class="num">Bán catalog BD</th><th class="num">Giá bán tại cơ sở User BD</th><th class="num">Giá vốn BD*</th><th>Nguồn giá</th>';
 const rows=sec.products.map((p,i)=>{
  const prefix=`<tr><td>${i+1}</td><td class="bold">${escapeHTML(p.name)}</td>`;
  if(ag)return prefix+`<td class="num">${money(p.inputBD)}</td><td class="num">${p.days}</td><td class="num">${p.maxPerPlot}</td><td class="num positive">${pct(p.profitRatio*100)}</td></tr>`;
  if(ind)return prefix+`<td class="num">${p.unitsPerWorkerPerDay}</td><td class="num positive">${money(p.unitProfitBD)} BD</td><td><span class="badge-small">Giả định</span></td></tr>`;
  if(re)return prefix+`<td class="num">${money(p.priceBD)} BD</td><td>${sec.id==='apartment_property'?'Căn hộ':'Nhà ở'}</td><td><span class="badge-small">Giả định</span></td></tr>`;
  const playerStore=sim.getUserStores().find(st=>st.sectorId===sec.id&&st.status==='active');
  const actual=playerStore?sim.retailSalePrice(playerStore,p):p.priceBD;
  return prefix+`<td class="num">${fmt(p.retailVND)} ₫</td><td class="num">${money(p.priceBD)}</td><td class="num">${money(actual)}${playerStore?' <small>(×'+fixed(sim.retailSaleMultiplier(playerStore),2)+')</small>':' <small>(chưa có cửa hàng)</small>'}</td><td class="num">${money(p.costBD)}</td><td>${p.sourceConfidence==='market_reference'?'<span class="badge-small user">Giá mốc</span>':'<span class="badge-small">Ước tính</span>'}</td></tr>`;
 }).join('');
 $('catalogBody').innerHTML=`<div class="info-band">${kindName(sec.kind)} · Catalog 15 mục · Đây là bộ 50 ngành dự thảo, tên đầy đủ chưa được duyệt trong GDD v1.4. BĐS và nhà máy chạy bằng engine riêng.</div><table class="data-table"><thead><tr><th>STT</th><th>${ag?'Cây/vật nuôi':'Sản phẩm / dịch vụ / loại dự án'}</th>${head}</tr></thead><tbody>${rows}</tbody></table><p class="empty">* Giá bổ sung, giá vốn, lợi nhuận, sản lượng, dự án BĐS là giả định cân bằng. Giá tham khảo không phải giá thị trường thời gian thực.</p>`;

}
function renderRegions(){
 const grid=sim.landGrid,summary=grid.getSummary();
 $('mapDimensionTag').textContent=grid.width+' × '+grid.height;
 const buyable=summary.counts.civil+summary.counts.agriculture;
 const availableCash=sim.owners.slice(1).filter(o=>!o.bankrupt&&!o.bankForeclosure).reduce((a,o)=>a+Math.max(0,o.cash-o.startingFundsBD*C.initialCapitalReserveRatio),0);
 const feasibleCivil=grid.peek('civil')!==null?sim.invoice(sim.tilePrice(grid.peek('civil')).price).total:Infinity;
 const feasibleFarm=grid.peek('agriculture')!==null?sim.invoice(sim.tilePrice(grid.peek('agriculture')).price).total:Infinity;
 const minPrice=Math.min(feasibleCivil,feasibleFarm);
 const liquidityCap=Number.isFinite(minPrice)?Math.floor(availableCash/Math.max(1,minPrice)):0;
 const restricted=sim.owners.slice(1).filter(o=>o.bankrupt||o.bankForeclosure).length;
 $('scarcitySummary').innerHTML=`<div class="info-band"><strong>Khan hiếm thực:</strong> Đất dân sự đã có chủ ${fixed(grid.globalScarcity('civil')*100,3)}% · Đất nông nghiệp đã có chủ ${fixed(grid.globalScarcity('agriculture')*100,3)}%. Giá chỉ tăng mạnh khi nguồn đất trống gần cạn. <br><strong>Khả năng mua đất của NPC ngay lúc này:</strong> Tiền mặt có thể cân nhắc đầu tư ~${money(availableCash)} BD · tối đa lý thuyết ${fmt(liquidityCap)} lô theo ô rẻ nhất (chưa tính xây dựng/lương) · ${fmt(restricted)} NPC bị hạn chế giao dịch do xử lý nợ/phá sản. Nếu vốn quá thấp so với quỹ đất, hãy vào Config xem bảng sức mua trước khi Reset.</div>`;
 $('landTotals').innerHTML=`<div class="land-pill"><small>TỔNG SỐ Ô</small><b>${fmt(summary.total)}</b></div><div class="land-pill"><small>Ô DÂN SỰ + NN</small><b>${fmt(buyable)}</b></div><div class="land-pill"><small>Ô ĐÃ CÓ CHỦ</small><b>${fmt(summary.occupied)}</b></div><div class="land-pill"><small>Ô CÒN ĐƯỢC MUA</small><b>${fmt(summary.available.civil+summary.available.agriculture)}</b></div>`;
 const hist=grid.levelHistogram();
 const publicHist=[0,0,0,0,0],npcHist=[0,0,0,0,0],otherHist=[0,0,0,0,0],buildingHist=[0,0,0,0,0];
 for(const i of sim.publicUpgradeOrder)if(!['civil','agriculture'].includes(grid.idAt(i)))publicHist[grid.level(i)-1]++;
 for(const p of sim.properties){if(p.sold||!p.ownerId.startsWith('npc_'))continue;npcHist[grid.level(p.tileIndex)-1]++;if(p.status==='active'&&!['land','agriculture','realestate'].includes(p.kind)&&p.level>=1)buildingHist[p.level-1]++;}
 for(let i=0;i<5;i++)otherHist[i]=hist[i]-publicHist[i]-npcHist[i];
 $('regionCards').innerHTML=hist.map((n,i)=>`<article class="region-card"><div class="region-heading"><div><h3>Level ${i+1}</h3><p>${fmt(n)} / ${fmt(summary.total)} ô toàn bản đồ</p></div><span class="levelbadge">LV ${i+1}</span></div><div class="zone-bottom">Công: ${fmt(publicHist[i])} · Đất NPC: ${fmt(npcHist[i])} · Khác: ${fmt(otherHist[i])}<br>Nhà NPC đang hoạt động: ${fmt(buildingHist[i])}</div></article>`).join('');
 const levelMode=$('mapColorMode').value==='level';
 $('landLegend').innerHTML=levelMode?['#63717e','#6c8bca','#3fa7a1','#70b979','#e0b46b'].map((color,i)=>`<div class="legend-line"><i style="background:${color}"></i><span>Level ${i+1}</span><strong>${fmt(hist[i])}</strong></div>`).join(''):LAND.IDS.map(id=>`<div class="legend-line"><i style="background:${LAND.COLORS[id]}"></i><span>${LAND.NAMES[id]}</span><strong>${fmt(summary.counts[id])}</strong></div>`).join('')+`<div class="legend-line"><i style="background:#ffec81"></i><span>Đã có chủ</span><strong>${fmt(summary.occupied)}</strong></div>`;
 const listings=sim.getListings();
 $('listingTable').innerHTML=`<thead><tr><th>Ngành</th><th>Người bán</th><th>Ô</th><th class="num">Level nhà</th><th class="num">Ngày rao</th><th class="num">Giá chào (BD)</th><th class="num">Bên mua trả (+10%)</th><th>Thao tác</th></tr></thead><tbody>${listings.length?listings.slice(0,150).map(p=>{const owner=sim.getOwner(p.ownerId),isSelf=p.ownerId==='user';return `<tr><td>${escapeHTML(sim.getSector(p.sectorId).name)}</td><td>${escapeHTML(owner?.name||(p.ownerId==='__bank__'?'Ngân hàng thanh lý':''))}</td><td>(${p.x}, ${p.y})</td><td class="num">Lv${p.level}</td><td class="num">${p.listedDay}</td><td class="num">${money(p.askingPrice)}</td><td class="num">${money(sim.invoice(p.askingPrice).total)}</td><td>${isSelf?`<input type="number" min="1" step="0.01" value="${p.askingPrice}" class="listing-price-input" data-listing-input="${p.id}" style="max-width:100px"/><button class="btn" data-listing-update="${p.id}">Đổi giá</button>`:`<button class="btn" data-buy-listing="${p.id}">Mua lại</button>`}</td></tr>`;}).join(''):'<tr><td colspan="8">Chưa có cơ sở nào bị ngưng kinh doanh.</td></tr>'}</tbody>`;
 const possible=sim.properties.filter(p=>!p.sold&&p.status==='active'&&p.ownerId!=='user'&&!(p.kind==='realestate'&&p.unitsRemaining!==1)).slice(0,100);
 $('privateOfferTable').innerHTML=`<thead><tr><th>Ngành</th><th>Chủ sở hữu</th><th>Ô</th><th class="num">Giá đất</th><th class="num">Nhà nguyên giá</th><th class="num">Đề nghị (+20%)</th><th class="num">Thuế 10%</th><th class="num">Phải trả</th><th>Thao tác</th></tr></thead><tbody>${possible.map(p=>{const q=sim.propertyAcquisitionQuote('user',p.id,'offer');return `<tr><td>${escapeHTML(sim.getSector(p.sectorId).name)}</td><td>${escapeHTML(sim.getOwner(p.ownerId)?.name||'')}</td><td>(${p.x}, ${p.y})</td><td class="num">${money(q.land)}</td><td class="num">${money(q.building)}</td><td class="num">${money(q.base)}</td><td class="num">${money(q.tax)}</td><td class="num bold">${money(q.total)}</td><td><button class="btn" data-offer-property="${p.id}" ${q.ok?'':'disabled'}>${q.ok?'Đề nghị (15%)':'Thiếu vốn'}</button></td></tr>`;}).join('')}</tbody>`;
 drawLandMap();renderPlotInfo();
}
function renderPlotInfo(){
 const el=$('plotDetails');if(!el)return;
 const i=selectedIndex,info=i===null?null:sim.tilePrice(i),tile=i===null?null:sim.landGrid.tile(i);
 if(!tile){el.innerHTML='Chưa chọn ô đất. Bấm trên bản đồ để xem giá và Level.';return;}
 const owner=tile.ownerPropertyId?sim.properties.find(p=>p.id===tile.ownerPropertyId):null;
 const caption=owner?(owner.soldToResident?'Đã bán cho cư dân':sim.getOwner(owner.ownerId)?.name||'Có chủ'):'Còn trống';
 const landQ=owner&&!owner.sold&&owner.ownerId==='user'&&tile.id==='civil'?sim.landUpgradeQuote('user',owner.id):null;
 const roadQ=tile.id==='road'?sim.roadUpgradeQuote('user',tile.index):null;
 const offer=owner&&!owner.sold&&!owner.soldToResident&&owner.ownerId!=='user'?sim.propertyAcquisitionQuote('user',owner.id,['for_sale','bank_sale'].includes(owner.status)?'listed':'offer'):null;
 el.innerHTML=`<b>Ô (${tile.x}, ${tile.y})</b> · ${LAND.NAMES[tile.id]} · <b>Level ${sim.landGrid.level(tile.index,sim.day,C)}</b> · ${caption}`+
 (info?`<br>${info.areaM2} m² · Giá gốc: ${fmt(info.perM2VND)} VND/m² · Level ${fixed(info.referenceLevel,2)}<br>Đường tiếp giáp: ${info.roadCount} · Level đường TB: ${fixed(info.roadAverageLevel,2)} · Tỷ lệ đã mua toàn nhóm ${fixed(info.globalOccupancy*100,2)}% · lân cận ${fixed(info.localOccupancy*100,2)}%<br>Hệ số khan hiếm ×${fixed(info.scarcityFactor,3)}<br><strong class="accent">Giá cả ô: ${money(info.price)} BD</strong>`:'<br>Ô này không có giá mua kinh doanh.') + (offer?`<br><strong>Giá giao dịch: ${money(offer.base)} + thuế ${money(offer.tax)} = ${money(offer.total)} BD</strong><br><button class="btn" ${offer.mode==='listed'?`data-buy-listing="${owner.id}"`:`data-offer-property="${owner.id}"`} ${offer.ok?'':'disabled'}>${offer.mode==='listed'?'Mua tài sản niêm yết':'Đề nghị mua (15%)'}</button>`:'') + ('<br>Nhà nước nâng đồng bộ; tự nâng đất dân sự của mình hoặc tài trợ đường tiếp giáp theo phí cố định.') + (landQ?`<br><button class="btn" data-upgrade-land="${owner.id}" ${landQ.ok?'':'disabled'}>↑ Nâng Level đất</button> ${landQ.ok?money(landQ.cost)+' BD':escapeHTML(landQ.reason)}`:'')+(roadQ?`<br><button class="btn" data-upgrade-road="${tile.index}" ${roadQ.ok?'':'disabled'}>Tài trợ nâng đường</button> ${roadQ.ok?money(roadQ.cost)+' BD':escapeHTML(roadQ.reason)}`:'');
}
function drawLandMap(){
 const g=sim.landGrid,canvas=$('landMapCanvas');canvas.width=g.width;canvas.height=g.height;
 const ctx=canvas.getContext('2d',{alpha:false}),im=ctx.createImageData(g.width,g.height);
 const rgb=LAND.IDS.map(id=>{const c=LAND.COLORS[id];return [parseInt(c.slice(1,3),16),parseInt(c.slice(3,5),16),parseInt(c.slice(5,7),16)];});
 const levelColors=[[99,113,126],[108,139,202],[63,167,161],[112,185,121],[224,180,107]];
 const levelMode=$('mapColorMode').value==='level';
 for(let i=0;i<g.types.length;i++){const col=levelMode?levelColors[g.level(i,sim.day,C)-1]:rgb[g.types[i]],t=i*4;im.data[t]=col[0];im.data[t+1]=col[1];im.data[t+2]=col[2];im.data[t+3]=255;}
 if(!levelMode)for(const index of g.occupied.keys()){const t=index*4;im.data[t]=255;im.data[t+1]=236;im.data[t+2]=129;im.data[t+3]=255;}
 if(selectedIndex!==null){const t=selectedIndex*4;im.data[t]=255;im.data[t+1]=64;im.data[t+2]=94;im.data[t+3]=255;}
 ctx.putImageData(im,0,0);
}
function renderLandEditor(){
 $('gridWidth').value=landDraft.width;$('gridHeight').value=landDraft.height;
 $('landConfigTable').innerHTML=`<thead><tr><th>Nhóm đất</th><th>Tỷ lệ %</th><th class="num">Số ô dự kiến</th></tr></thead><tbody>`+LAND.IDS.map(id=>`<tr><td class="bold">${LAND.NAMES[id]}</td><td><input aria-label="${LAND.NAMES[id]}" class="land-cell" type="number" min="0" max="100" step="0.1" data-land="${id}" value="${landDraft.mix[id]}"/></td><td class="num">${fmt(landDraft.width*landDraft.height*landDraft.mix[id]/100)}</td></tr>`).join('')+`<tr><td class="bold">Tổng</td><td class="num land-row-total" id="mixTotal">100%</td><td class="num">${fmt(landDraft.width*landDraft.height)}</td></tr></tbody>`;
 updateLandDraftStatus();
}
function readLandDraftFromForm(){
 const mix={};for(const el of document.querySelectorAll('.land-cell'))mix[el.dataset.land]=Number(el.value);
 return {width:Number($('gridWidth').value),height:Number($('gridHeight').value),mix};
}
function updateLandDraftStatus(){
 landDraft=readLandDraftFromForm();const sum=LAND.IDS.reduce((a,id)=>a+(Number.isFinite(landDraft.mix[id])?landDraft.mix[id]:0),0);
 const area=landDraft.width*landDraft.height,valid=Number.isInteger(landDraft.width)&&Number.isInteger(landDraft.height)&&landDraft.width>=20&&landDraft.height>=20&&landDraft.width<=1000&&landDraft.height<=1000&&area<=1000000;
   $('gridTotalPreview').innerHTML=`<strong>${fmt(landDraft.width)} × ${fmt(landDraft.height)} · ${fmt(area)} ô</strong><span>${valid?'Kích thước khóa sau khi tạo mới':'Kích thước không hợp lệ: 20–1,000 mỗi chiều, tối đa 1 triệu ô'}</span>`;
   for(const inp of document.querySelectorAll('[data-land]')){const cell=inp.closest('tr')?.lastElementChild;if(cell)cell.textContent=fmt(valid?Math.round(area*landDraft.mix[inp.dataset.land]/100):0);}
   const total=$('mixTotal');if(total){total.textContent=pct(sum);total.classList.toggle('land-invalid',Math.abs(sum-100)>1e-6||!valid);total.closest('tr').lastElementChild.textContent=fmt(area);}
   renderLandBuyingFeasibility();
}
const cryptoNum=n=>number(n,8);
const cryptoBD=n=>money(n);
function cryptoPct(n){if(!Number.isFinite(n))return '—';if(Math.abs(n)<1e-9)return '0.000%';if(Math.abs(n)<.001)return (n>0?'+':'−')+'<0.001%';return (n>0?'+':'')+fixed(n,3)+'%';}
function cryptoMove(n){return `<span class="${n>1e-9?'positive':n< -1e-9?'negative':''}">${cryptoPct(n).replace('<','&lt;')}</span>`;}
function cryptoTableHTML(headers,rows){return '<thead><tr>'+headers.map((x,i)=>`<th class="${i?'num':''}">${x}</th>`).join('')+'</tr></thead><tbody>'+(rows.length?rows.map(r=>'<tr>'+r.map((x,i)=>`<td class="${i?'num':''}">${x}</td>`).join('')+'</tr>').join(''):`<tr><td colspan="${headers.length}">Chưa có dữ liệu.</td></tr>`)+'</tbody>';}
function renderCryptoQuote(){
 const i=Number($('cryptoTicker').value),p=sim.crypto.pools[i],o=sim.user(),buy=parseAmount($('cryptoBuyBD').value),sell=parseAmount($('cryptoSellQty').value);
 const active=p&&p.launchDay!==null;
 $('cryptoBuy').disabled=!active||!Number.isFinite(buy)||buy<.01||buy>o.cash||o.bankrupt||o.bankForeclosure;
 const quote=active?sim.cryptoSellQuote(o,i,sell):{ok:false};
 $('cryptoSell').disabled=!quote.ok||quote.bd<=0||o.bankrupt;
 $('cryptoSellAll').disabled=!active||!(o.cryptoHoldings[i]>0)||o.bankrupt||!(sim.cryptoSellQuote(o,i,o.cryptoHoldings[i]).bd>0);
 $('cryptoQuote').innerHTML=active?`Tiền mặt: <b>${cryptoBD(o.cash)} BD</b> · Đang giữ: <b>${cryptoNum(o.cryptoHoldings[i])} ${p.ticker}</b><br>Mua dự kiến: ${Number.isFinite(buy)&&buy>0?cryptoNum(p.reserveCoin*buy/(p.reserveBD+buy)):'—'} Coin · Bán dự kiến: ${quote.ok?cryptoBD(quote.bd)+' BD':'—'} · Giá khớp bình quân khác giá niêm yết.`:'Coin đang chờ Nhà nước cấp thanh khoản.';
}
function renderCryptoChart(){
 const p=sim.crypto.pools[Number($('cryptoTicker').value)],canvas=$('cryptoChart'),days=Number($('cryptoPeriod').value);
 if(!p||!canvas.clientWidth)return;
 $('cryptoChartTitle').textContent=`${p.ticker} · Lịch sử giá`;
 const w=canvas.clientWidth,h=canvas.clientHeight,dpr=window.devicePixelRatio||1;
 canvas.width=w*dpr;canvas.height=h*dpr;const ctx=canvas.getContext('2d');ctx.scale(dpr,dpr);
 const intraday=days===0;const data=intraday?p.tradeHistory:p.history.filter(d=>d.day>=sim.day-days+1),left=64,right=w-14,top=12,bottom=h-24;
 if(!data.length){ctx.fillStyle='#91a2b7';ctx.font='13px sans-serif';ctx.fillText(p.launchDay===null?'Chưa mở giao dịch':'Chưa có giao dịch',16,34);$('cryptoChartInfo').textContent=p.launchDay===null?'Chờ cấp thanh khoản.':'Chưa có lệnh khớp; giá không tự đổi.';return;}
 const min=Math.min(...data.map(d=>d.price)),max=Math.max(...data.map(d=>d.price));const span=Math.max(max-min,max*.02,1e-10),lo=Math.max(0,min-span*.08),hi=max+span*.08;
 ctx.font='11px sans-serif';ctx.fillStyle='#91a2b7';ctx.textAlign='right';
 for(let j=0;j<=4;j++){const y=top+(bottom-top)*j/4;ctx.fillText((hi-(hi-lo)*j/4).toLocaleString('en-US',{maximumSignificantDigits:5,notation:hi>=100000?'compact':'standard'}),left-5,y+3);ctx.strokeStyle='#2a394e';ctx.beginPath();ctx.moveTo(left,y);ctx.lineTo(right,y);ctx.stroke();}
 const t=d=>intraday?d.day*ECON_CONFIG.phasesPerGameDay+d.phase:d.day;
 const first=t(data[0]),last=t(data.at(-1));
 const x=d=>left+(t(d)-first)/Math.max(1,last-first)*(right-left),y=d=>bottom-(d.price-lo)/(hi-lo)*(bottom-top);
 ctx.beginPath();data.forEach((d,i)=>i?ctx.lineTo(x(d),y(d)):ctx.moveTo(x(d),y(d)));ctx.strokeStyle='#5dd0a4';ctx.lineWidth=2;ctx.stroke();ctx.beginPath();ctx.arc(x(data.at(-1)),y(data.at(-1)),3,0,Math.PI*2);ctx.fillStyle='#5dd0a4';ctx.fill();
 ctx.textAlign='left';ctx.fillStyle='#91a2b7';ctx.fillText('Ngày '+data[0].day+(intraday?' P'+data[0].phase:''),left,h-5);ctx.textAlign='right';ctx.fillText('Ngày '+data.at(-1).day+(intraday?' P'+data.at(-1).phase:''),right,h-5);
 $('cryptoChartInfo').textContent=`Giá hiện tại: ${cryptoNum(p.price)} BD · Biến động trong ngày: ${cryptoPct((p.price/p.previous-1)*100)} · Từ điểm đầu biểu đồ: ${pct((p.price/data[0].price-1)*100)} · Ngày mở: ${p.launchDay}`;
}
function renderCrypto(){
 const a=sim.cryptoAudit(),o=sim.user(),g=sim.governmentAudit(),pools=a.pools;
 const value=sim.cryptoValue(o),cost=o.cryptoCostBD.reduce((s,n)=>s+n,0),liquid=o.cryptoHoldings.reduce((s,q,i)=>s+(q>0?(sim.cryptoSellQuote(o,i,q).bd??0):0),0);
 $('cryptoKPIs').innerHTML=[['Coin đã mở',a.active+'/'+pools.length],['NPC xét Phase gần nhất',fmt(sim.cryptoPhaseReviews??0)+' / '+fmt(sim.npcCount)],['Lệnh NPC mua Phase gần nhất',fmt(sim.cryptoPhaseBuyCount??0)],['BD NPC mua Phase gần nhất',cryptoBD(sim.cryptoPhaseBuyBD??0)+' BD'],['Vốn Nhà nước đã cấp',cryptoBD(a.seedBD)+' BD'],['Vốn mở mã',cryptoBD(pools.reduce((s,p)=>s+p.initialSeedBD,0))+' BD'],['Bổ sung thanh khoản',cryptoBD(pools.reduce((s,p)=>s+p.topupBD,0))+' BD'],['BD trong các AMM',cryptoBD(a.reserveBD)+' BD'],['Tổng mua / bán',money(a.buysBD)+' / '+money(a.sellsBD)+' BD'],['Dòng tiền ròng',cryptoBD(a.buysBD-a.sellsBD)+' BD'],['Lệch BD',cryptoBD(a.bdDelta)+' BD'],['Lệch Coin tối đa',cryptoNum(a.maxCoinDelta)]].map(([k,v])=>`<div class="kpi"><div class="kpi-label">${k}</div><div class="kpi-value">${v}</div></div>`).join('');
 const plan=sim.cryptoLaunchPlan();
 $('cryptoFundingInfo').innerHTML=`Mở toàn bộ 15 mã từ ngày 1 khi đủ vốn tối thiểu, không chờ 200 ngày. Mỗi ngày phân bổ quỹ Coin 15% theo trọng số từng mã, bổ sung BD cùng Coin khóa theo giá hiện tại để không đổi giá. Quỹ chờ cấp: ${cryptoBD(g.cryptoReserve)} BD · tổng phân bổ: ${cryptoBD(g.cryptoAllocatedBD)} BD. ${plan?`<b>Chờ mở:</b> tối thiểu ${cryptoBD(plan.minimum)} BD.`:'<b>Đã mở đủ 15 mã.</b> Nếu hết Coin khóa thì giữ phần BD chưa cấp trong Kho bạc.'} Không có phí giao dịch. Mọi NPC xét mua mỗi Phase, lệnh nhỏ theo mục tiêu Coin 15% và vốn vận hành. Giá cập nhật khi khớp lệnh.`;
 $('cryptoTable').innerHTML=cryptoTableHTML(['Coin','Giá (BD)','+/− Phase','+/− hôm nay','+/− hôm qua','+/− 7 ngày','Lệnh mua / bán hôm nay','BD mua / bán hôm nay','Giao dịch cuối','Tổng cung','Vốn hóa lưu hành (BD)','Định giá toàn cung (BD)','Vốn ban đầu (BD)','Bơm thêm (BD)','BD trong AMM','Coin trong AMM','Coin khóa còn lại','Coin nhà đầu tư','Ngày mở'],pools.map((p,i)=>[`<button class="btn" data-crypto-select="${i}">${p.ticker} · ${p.name}</button>`,p.price===null?'Chờ mở / vốn':cryptoNum(p.price),p.phaseStartPrice>0?cryptoMove((p.price/p.phaseStartPrice-1)*100):'—',p.price===null?'—':cryptoMove((p.price/p.previous-1)*100),p.lastDayReturn===null?'—':cryptoMove(p.lastDayReturn*100),p.price===null?'—':cryptoMove(sim.cryptoReturn(p,7)*100),`${p.dayBuyCount} / ${p.daySellCount}`,`${cryptoBD(p.dayBuyBD)} / ${cryptoBD(p.daySellBD)}`,p.lastTradeDay===null?'Chưa giao dịch':`N${p.lastTradeDay} · P${p.lastTradePhase}`,cryptoNum(p.supply),p.price===null?'—':money((p.supply-p.lockedCoin)*p.price),p.price===null?'—':money(p.supply*p.price),cryptoBD(p.initialSeedBD),cryptoBD(p.topupBD),cryptoBD(p.reserveBD),cryptoNum(p.reserveCoin),cryptoNum(p.lockedCoin),cryptoNum(p.held),p.launchDay??'Chờ vốn']));
 $('cryptoFundingHistory').innerHTML=cryptoTableHTML(['Ngày','Loại','Số mã','BD đã chuyển','Phân bổ'],sim.crypto.fundingHistory.map(r=>[r.day,r.kind==='launch'?'Mở mã':'Bổ sung',r.entries.length,cryptoBD(r.bd),r.entries.map(e=>`${e.ticker}: ${cryptoBD(e.bd)}`).join(' · ')]));
 $('cryptoPortfolio').innerHTML=`<div class="crypto-summary"><div><small>Vốn mua</small><b>${cryptoBD(cost)} BD</b></div><div><small>Giá trị theo giá thị trường</small><b>${cryptoBD(value)} BD</b></div><div><small>Thực thu nếu bán hết</small><b>${cryptoBD(liquid)} BD</b></div><div><small>Lãi/lỗ chưa bán</small><b>${cryptoBD(value-cost)} BD</b></div><div><small>Lãi/lỗ đã bán</small><b>${cryptoBD(o.cryptoRealizedBD)} BD</b></div></div>`;
 $('cryptoUserTable').innerHTML=cryptoTableHTML(['Mã','Số Coin','Giá vốn TB','Giá hiện tại','Vốn mua','Giá trị','Thực thu nếu bán hết'],pools.flatMap((p,i)=>o.cryptoHoldings[i]>0?[[p.ticker,cryptoNum(o.cryptoHoldings[i]),cryptoNum(o.cryptoCostBD[i]/o.cryptoHoldings[i]),cryptoNum(p.price),cryptoBD(o.cryptoCostBD[i]),cryptoBD(o.cryptoHoldings[i]*p.price),cryptoBD(sim.cryptoSellQuote(o,i,o.cryptoHoldings[i]).bd)]]:[]));
 const rows=sim.owners.filter(x=>!x.isUser).map(x=>({x,v:sim.cryptoValue(x)})).sort((a,b)=>b.v-a.v);
 $('cryptoNpcTag').textContent=`${rows.filter(r=>r.x.cryptoHoldings.some(q=>q>0)).length}/${rows.length} NPC đang giữ Coin`;
 $('cryptoNpcTable').innerHTML=cryptoTableHTML(['NPC','Tiền mặt','Vốn mua','Giá trị Coin','Lãi/lỗ đã bán','Danh mục','Chiến lược / quyết định gần nhất'],rows.map(({x,v})=>[escapeHTML(x.name),cryptoBD(x.cash),cryptoBD(x.cryptoCostBD.reduce((s,n)=>s+n,0)),cryptoBD(v),cryptoBD(x.cryptoRealizedBD),x.cryptoHoldings.map((q,i)=>q>0?`${pools[i].ticker}: ${cryptoNum(q)}`:'').filter(Boolean).join(' · ')||'—',escapeHTML(sim.cryptoNpcProfile(x).style+' · '+(x.cryptoDecision?`Ngày ${x.cryptoDecision.day}${x.cryptoDecision.phase!=null?' / P'+x.cryptoDecision.phase:''}: ${x.cryptoDecision.action} ${x.cryptoDecision.ticker??''} — ${x.cryptoDecision.reason}`:'Chưa xét'))]));
 $('cryptoTrades').innerHTML=cryptoTableHTML(['Ngày / Phase','Nhân vật','Mã','Lệnh','Coin','BD','Giá sau lệnh','Lý do'],sim.crypto.trades.map(t=>[`${t.day} / ${t.phase}`,escapeHTML(sim.getOwner(t.ownerId)?.name??t.ownerId),t.ticker,t.side==='buy'?'<span class="positive">MUA</span>':'<span class="negative">BÁN</span>',cryptoNum(t.qty),cryptoBD(t.bd),cryptoNum(t.price),escapeHTML(t.reason??(t.side==='buy'?'Tích lũy / mua Coin':'Bán thủ công'))]));
 renderCryptoQuote();renderCryptoChart();
}

function bankRatePct(rate){return number(rate*100,4);}
function renderBankRepayQuote(){
 const owner=sim.user();
 const loan=owner.bankLoans.find(item=>item.id===Number($('bankRepayContract').value));
 const quote=sim.bankContractQuote(owner,loan);
 $('bankRepayQuote').textContent=quote?'Tất toán '+money(quote.total)+' BD · Gốc '+money(quote.principal)+' BD · Lãi còn lại theo lịch đến đáo hạn '+money(quote.interest)+' BD.':'';
 $('bankRepayBtn').disabled=!quote||owner.bankrupt||owner.cash<quote.total;
}
function renderBank(){
 for(const label of document.querySelectorAll('[data-bank-term-days]'))label.textContent=fmt(sim.bankLoanTermGameDays);
 $('bankSecuredRateText').textContent=bankRatePct(sim.bankRate('in_game'));
 $('bankUnsecuredRateText').textContent=bankRatePct(sim.bankRate('unsecured'));
 $('bankBorrowType').querySelector('[value="secured"]').textContent='Thế chấp · '+bankRatePct(sim.bankRate('in_game'))+'%';
 $('bankBorrowType').querySelector('[value="unsecured"]').textContent='Tín chấp · '+bankRatePct(sim.bankRate('unsecured'))+'%';
 const o=sim.user(),q=sim.bankQuote(o,{type:$('bankBorrowType').value}),debt=o.bankDebt,interest=o.bankInterestDue;
 const cells=[['Tiền mặt',o.cash],['Tài sản bảo đảm',sim.bankCollateralValue(o)],['Hạn mức vay mới',q.ok?q.max:0],['Hạn mức thế chấp',q.secured],['Không thế chấp khả dụng',q.unsecured],['Không thế chấp đã vay cộng dồn',q.unsecuredUsed],['Hạn mức cá nhân còn lại',q.unsecuredRemaining],['Quỹ tín dụng Lv5 khả dụng',sim.bankUnsecuredOpen()?sim.government.capitalReserve:0],['Dư nợ gốc',debt],['Lãi quá hạn',interest],['Gốc đã đáo hạn',sim.bankMaturedPrincipal(o)],['Tài sản ròng (sau nợ)',sim.netWorth(o)]];
 $('bankSummary').innerHTML=cells.map(([name,v])=>`<div class="kpi"><div class="kpi-label">${name}</div><div class="kpi-value">${money(v)} BD</div></div>`).join('');
 $('bankRecoveryStatus').textContent=`Ngân hàng giữ ${fmt(sim.bankSeizedProperties.length)} lô đã thu hồi · Cấn nợ bằng tài sản ${money(sim.bankCollateralDebtOffsetBD)} BD · Tiền ngân hàng thu khi bán lại ${money(sim.bankAuctionProceedsBD)} BD. Sau ${C.bankForeclosureGraceGameDays} ngày game không có người mua, ngân hàng nhận BĐS theo giá thu hồi, KHÔNG cộng tiền mặt cho người mắc nợ.`;
 const userDue=sim.bankNextMaturity(o);
 $('bankEligibility').textContent=o.bankrupt?'Bạn đã phá sản trong kịch bản mô phỏng.':o.bankForeclosure?'Ngân hàng đang bắt buộc xử lý tài sản do lãi chưa thanh toán.':q.ok?'Bạn đủ điều kiện vay mới tối đa '+money(q.max)+' BD; tiền vay không tạo lợi nhuận hay tài sản ròng ngay lúc giải ngân.':q.reason;
 $('bankEligibility').textContent+=' · '+(q.unsecuredOpen?'Tín dụng Lv5 đã mở.':'Tín dụng không thế chấp chưa mở: cần toàn bản đồ Lv5.');
 if(Number.isFinite(userDue))$('bankEligibility').textContent+=' Khoản vay gần nhất đáo hạn vào ngày game '+userDue+' (còn '+Math.max(0,userDue-sim.day)+' ngày).';
 $('bankBorrowBtn').disabled=!q.ok;
 const contracts=$('bankRepayContract'),selected=contracts.value;
 const active=o.bankLoans.filter(loan=>loan.principal>.005);
 contracts.replaceChildren(...active.map(loan=>new Option('#'+loan.id+' · Đáo hạn ngày '+fmt(loan.maturityDay),loan.id)));
 if(active.some(loan=>String(loan.id)===selected))contracts.value=selected;
 contracts.disabled=!active.length;
 renderBankRepayQuote();
 $('bankTable').innerHTML='<thead><tr><th>Nhân vật</th><th class="num">Tiền mặt</th><th class="num">Gốc còn lại</th><th class="num">Lãi quá hạn</th><th class="num">Tổng nợ ngân hàng</th><th class="num">Đáo hạn gần nhất</th><th class="num">Còn (ngày game)</th><th class="num">Số khoản</th><th class="num">Vay không TC cộng dồn</th><th class="num">Tổng tài sản</th><th class="num">Tài sản ròng</th><th>Trạng thái</th></tr></thead><tbody>'+sim.getLeaderboard().map(row=>{const p=sim.getOwner(row.id);const due=sim.bankNextMaturity(p),active=p.bankLoans.filter(x=>x.principal>0);const status=p.bankrupt?'PHÁ SẢN':p.bankForeclosure?'ĐÁO HẠN / THANH LÝ':p.bankDebt>0?'ĐANG VAY':p.initialLoanStatus==='disbursed'?'ĐÃ TRẢ HẾT VAY ĐẦU GAME':'KHÔNG VAY';return `<tr><td>${escapeHTML(row.name)}</td><td class="num">${money(row.cash)}</td><td class="num">${money(p.bankDebt)}</td><td class="num">${money(p.bankInterestDue)}</td><td class="num">${money(p.bankDebt+p.bankInterestDue)}</td><td class="num">${Number.isFinite(due)?'Ngày '+fmt(due):'—'}</td><td class="num ${Number.isFinite(due)&&due<=sim.day?'negative':''}">${Number.isFinite(due)?fmt(Math.max(0,due-sim.day)):'—'}</td><td class="num">${fmt(active.length)}</td><td class="num">${money(p.unsecuredIssuedBD||0)}</td><td class="num">${money(row.assets)}</td><td class="num">${money(row.netAfterDebt)}</td><td>${status}</td></tr>`;}).join('')+'</tbody>';
 const loans=[];
 for(const o of sim.owners)for(const loan of o.bankLoans){
  if(loan.principal<=0)continue;
  loans.push({name:o.name,loan,daysLeft:loan.maturityDay-sim.day,foreclosure:o.bankForeclosure});
 }
 loans.sort((a,b)=>a.daysLeft-b.daysLeft||a.name.localeCompare(b.name,'vi'));
 $('bankLoanTrancheTable').innerHTML='<thead><tr><th>Nhân vật</th><th>Loại vay</th><th class="num">Ngày giải ngân</th><th class="num">Ngày đáo hạn</th><th class="num">Còn ngày game</th><th class="num">Gốc còn lại (BD)</th><th>Trạng thái</th></tr></thead><tbody>'+(loans.length?loans.map(({name,loan,daysLeft,foreclosure})=>`<tr><td>${escapeHTML(name)}</td><td>${loan.type==='startup'?'Khởi đầu':loan.type==='unsecured'?'Không thế chấp':'Thế chấp'} · ${bankRatePct(loan.rate??sim.bankRate(loan.type))}%</td><td class="num">${fmt(loan.issuedDay)}</td><td class="num">${fmt(loan.maturityDay)}</td><td class="num ${daysLeft<=0?'negative':''}">${fmt(Math.max(0,daysLeft))}</td><td class="num">${money(loan.principal)}</td><td>${daysLeft<=0?'ĐÁO HẠN':foreclosure?'ĐANG THANH LÝ':'ĐANG VAY'}</td></tr>`).join(''):'<tr><td colspan="7">Chưa có khoản vay đang tồn tại.</td></tr>')+'</tbody>';
}
function renderActivity(){$('logList').innerHTML=sim.logs.map(l=>`<div class="log-item ${l.type}"><span class="log-day">NGÀY ${l.day}<br>PHASE ${l.phase}</span><span class="log-message">${escapeHTML(l.message)}</span></div>`).join('')||'<div class="empty">Chưa có sự kiện kinh tế.</div>';}
function renderSettings(){
 $('gameDayRealMinutes').value=String(C.gameDayRealMinutes);
 $('phaseRealSeconds').value=String(C.phaseRealSeconds);
 renderTimingPreview();
 $('userAuto').checked=sim.user().auto;
 $('governmentUpgradeEveryGameDays').value=String(C.governmentUpgradeEveryGameDays);
 $('bankSecuredRatePct').value=bankRatePct(C.bankMonthlyInterestRatio);
 $('bankUnsecuredRatePct').value=bankRatePct(C.bankUnsecuredMonthlyInterestRatio);
 $('botInitialLandBudgetPct').value=String(Math.round(C.botInitialLandBudgetRatio*100));
 $('botInitialLandMaxPlots').value=String(C.botInitialLandMaxPlots);
 $('botLandInvestmentChancePct').value=String(Math.round(C.botLandInvestmentChancePerReview*100));
 $('botLandMaxPlotsPerReview').value=String(C.botLandMaxPlotsPerReview);
 $('botVacantSoftPct').value=String(Math.round(C.botVacantShareBuildPriority*100));
 $('botVacantHardPct').value=String(Math.round(C.botVacantShareStopBuying*100));
 $('botDevelopmentMaxBuilds').value=String(C.botDevelopmentMaxBuildsPerReview);
 const rules=[['NPC đối thủ',sim.npcCount+' NPC cố định do người dùng cấu hình'],['Loại hình kinh doanh','50 ngành / 5 nhóm + 2 nông nghiệp ngoài 50'],['Sản phẩm/dịch vụ','15 mỗi danh mục'],['Market Phase',C.phaseRealSeconds+' giây thực'],['Ngày game',fmt(C.phasesPerGameDay)+' Phase / '+C.gameDayRealMinutes+' phút thực'],['Ngày thực',number(C.populationGrowthDivisor,3)+' ngày game / 24 giờ thực'],['Review AI','Kinh doanh: mỗi ngày; Coin: mọi NPC mỗi Phase; vận hành/nhân sự: 3 ngày game'],['Tích lũy tiền số NPC','Phân bổ tiền mặt + Coin quy đổi sau nghĩa vụ: 40% nâng cấp, 30% mở rộng, 15% mục tiêu Coin gồm số đã có, 15% dự phòng; giảm tỷ lệ chi khi cần vốn vận hành cao hơn. Coin có ngân sách độc lập và giới hạn thanh khoản.'],['Chiến lược kinh doanh','Kinh doanh hàng hóa, dịch vụ, nhà máy, nhà ở/chung cư, nông nghiệp. Chỉ mua BĐS khi mở cơ sở hoặc giữ tối đa '+Math.round(C.botVacantShareStopBuying*100)+'% lô trống; xây tối đa '+C.botDevelopmentMaxBuildsPerReview+' lô/kỳ'],['Xác suất xét ngành mới','5% / lần review'],['Khởi đầu',sim.startMode==='cash'?'100% vốn tiền mặt trước khi chạy':'Phase 0: đầu tư sẵn tối đa 80% vốn'],['Đất & công trình','Nhà nước nâng đồng bộ 6 loại đất; chủ đất dân sự có thể tự nâng theo giá cố định trong trần đợt; đường tiếp giáp có thể tài trợ'],['Đất nông nghiệp','Nhà nước nâng theo đợt chung; giá bằng 60% đất dân sự đồng Lv'],['Kích thước bản đồ',sim.landGrid.width+' × '+sim.landGrid.height],['Tổng quỹ đất',fmt(sim.landGrid.size())+' ô hữu hạn'],['Số loại đất','6 loại, không có đất công nghiệp riêng'],['Level từng ô','Không tự tăng; Nhà nước nâng đồng bộ hết toàn bản đồ Lv1→2 rồi mới Lv2→3, mỗi '+C.governmentUpgradeEveryGameDays+' ngày game bằng 60% quỹ nâng đất (70% nguồn thu), tối đa 10% tổng số ô/kỳ'],['Level nhà kinh doanh','Lv1–5, chỉ nâng khi Level ô đất cho phép'],['Nâng đất/nhà NPC','Ưu tiên nâng nhà đến Level đất hiện có; xét mỗi ngày, giữ vốn vận hành. Có thể tự nâng đất dân sự trong đợt; không tự nâng đất nông nghiệp.'],['Giới hạn nâng NPC',C.botBuildingUpgradeMaxPerReview+' bước có trả phí/ngày, có thể nhiều bước/cơ sở; theo ngân sách nâng cấp 40%'],['Giá nâng nhà','Config riêng theo ngành và Level mục tiêu'],['Dân số mục tiêu','10,000–1,000,000 người; không vượt biên'],['Tăng trưởng thích ứng','Từ +10% tới −5%/ngày thực theo số dân, khi dân giảm tỷ lệ tăng lại'],['Dao động tăng trưởng','±1 điểm % / ngày thực, chia '+number(C.populationGrowthDivisor,3)+' sang ngày game'],['Diện tích một ô','100 m², tính giá m² × 100'],['Áp lực giá đất','Theo % đất đã có chủ toàn bản đồ và trong bán kính ô, KHÔNG theo dân số'],['Lương theo 5 Level','3,5 / 4,0 / 4,5 / 5,3 / 6.2 BD/người/ca (4,8 giờ game)'],['Áp lực tiền lương','Tăng tối đa 25% theo dân số, không tăng vô hạn theo mật độ'],['Ngưng kinh doanh','Không đủ tiền lương/hàng nhập: giảm nhân viên/ca hoặc vay, rồi tạm ngưng; không tự sinh Nợ khác'],['Rao bán','Lỗ 6 ngày game liên tiếp khi đang hoạt động → rao bán'],['Thuế giao dịch','10% cộng vào giá mua (không cộng thuế lợi nhuận lần hai)'],['Vay ngân hàng','NPC có vay khởi đầu riêng; vay thế chấp 35% (User giữ điều kiện cũ); sau Lv5 mọi nhân vật có tín dụng không thế chấp cộng dồn 300,000 BD'],['Kỳ thu ngân hàng',C.bankRepaymentGameDays+' ngày game/lần (lãi theo từng khoản: '+bankRatePct(C.bankStartupMonthlyInterestRatio)+'% khởi đầu, '+bankRatePct(C.bankMonthlyInterestRatio)+'% thế chấp, '+bankRatePct(C.bankUnsecuredMonthlyInterestRatio)+'% không thế chấp / 30 ngày)'],['Đáo hạn ngân hàng',C.bankLoanTermGameDays+' ngày game sau khi giải ngân từng khoản; trả hết gốc còn lại + lãi'],['Lãi vay',bankRatePct(C.bankMonthlyInterestRatio)+'% thế chấp / '+bankRatePct(C.bankUnsecuredMonthlyInterestRatio)+'% không thế chấp mỗi 30 ngày game'],['Trả gốc',(100*C.bankMonthlyPrincipalRatio)+'% dư nợ mỗi 10 ngày game nếu đủ tiền'],['Vỡ nợ','Thiếu kỳ thường: rao bán và thu hồi sau hạn. Đúng ngày đáo hạn: tiền mặt → Coin → BĐS bị ngân hàng tiếp nhận ngay để cấn nợ; hết tài sản thì phá sản'],['Khách hàng cửa hàng','Không có trần khách theo Level nhà; số giao dịch bị giới hạn bởi nhu cầu cư dân, tồn kho và quỹ sức mua ngày game'],['Lợi nhuận KD/ngày','Lãi/lỗ thực hiện của các nhóm kinh tế (gồm bán nhà/căn hộ) từ doanh thu − giá vốn − lương − chi phí; chỉ để xem, không cộng vào tổng tài sản'],['Gia nhập NPC','Không tự sinh; tối đa 300 NPC từ Config'],['Vé số','10 BD · 3 Ball (00–99), trúng C→B→A, quỹ 50% / 15% / 5% · quay 00:00 mỗi ngày'],['Đấu thầu nhà máy','30–100 đơn/ngày tùy nhà máy rảnh; 100% tham gia khi đủ điều kiện, tối đa 1 hợp đồng đang chạy'],['Mua lại BĐS chưa đăng bán','Chấp nhận 15%, giá = (đất + nhà nguyên giá) × 120% + thuế 10%'],['Giá vốn nhập hàng','Ước lượng, chỉnh config.js'],['Thị trường bán lẻ','Nhu cầu là % tổng dân số/ngày game, chia '+fmt(C.phasesPerGameDay)+' Phase'],['Quỹ sức mua mẫu',C.consumerBudgetBDPerResidentPerGameDay+' BD/người/ngày game, ước lượng mẫu'],['BĐS','Một quỹ người mua chung: '+fixed(C.realEstateDailyConfirmedBuysPerResident*100,4)+'% dân số/ngày; NPC được mở nhà ở và chung cư'],['Nhà máy','30–100 đơn thầu/ngày; năng suất SKU theo cấu hình; lãi đơn vị không vượt giá bán − giá vốn']];
 $('rules').innerHTML='<div class="rule-grid">'+rules.map(([name,value])=>`<div class="rule"><small>${name}</small><strong>${value}</strong></div>`).join('')+'</div>';
 const rateRows=C.sectors.filter(s=>['retail','food','service'].includes(s.kind)).map(s=>`<tr><td>${escapeHTML(s.name)}</td><td>${kindName(s.kind)}</td><td class="num"><input class="market-demand-input" type="number" min="0" max="25" step="0.001" data-sector-id="${s.id}" value="${(s.dailyOrdersPerResident*100).toFixed(4)}" aria-label="Nhu cầu ngày game ngành ${escapeHTML(s.name)}"/></td><td class="num">${fixed(s.dailyOrdersPerResident/C.phasesPerGameDay*100,6)}%</td><td class="num">${fmt(s.dailyOrdersPerResident*C.marketDemandReferencePopulation)}</td></tr>`).join('');
 $('demandConfigTable').innerHTML=`<thead><tr><th>Ngành</th><th>Loại</th><th>Nhu cầu / ngày game (%)</th><th>Nhu cầu / Phase (%)</th><th>1 triệu dân · lượt/ngày</th></tr></thead><tbody>${rateRows}</tbody>`;
 $('consumerBudgetInput').value=String(C.consumerBudgetBDPerResidentPerGameDay);
 $('scarcityStartPct').value=C.landScarcityStartPercent;
 $('scarcityLocalRadius').value=C.landLocalScarcityRadius;
 $('scarcityLocalCap').value=(C.landLocalScarcityMaxPremiumRatio*100).toFixed(0);
 $('landPriceConfigTable').innerHTML='<thead><tr><th>Level ô</th><th class="num">Giá gốc VND/m²</th><th class="num">Giá 1 ô (100 m²) BD</th><th class="num">Đất NN 1 ô BD (60%)</th></tr></thead><tbody>'+landPriceDraft.map((value,i)=>`<tr><td><strong>Lv${i+1}</strong></td><td class="num"><input type="number" class="land-price-input" data-land-lv="${i}" min="100000" max="5000000000" step="100" value="${value}"></td><td class="num">${fmt(value*C.landTileAreaM2/C.fxVNDPerBD)}</td><td class="num">${fmt(value*C.landTileAreaM2/C.fxVNDPerBD*.6)}</td></tr>`).join('')+'</tbody>';
 $('landPriceConfigSummary').textContent=`1 ô = ${C.landTileAreaM2} m²; 1 BD = 1 USD = ${fmt(C.fxVNDPerBD)} VND. Giá đất = đơn giá/m² × diện tích × hệ số đường × hệ số khan hiếm toàn bản đồ × hệ số khan hiếm lân cận; không nhân mật độ dân số. Lv1 = 5,000 BD/ô trước hệ số đường và khan hiếm; Lv5 = 7,000 BD/ô. Đất NN = 60%.`;

 $('sourceLinks').innerHTML='<div class="sources"><p>Giá tham khảo bán lẻ Việt Nam 2026; % nhu cầu không phải số liệu điều tra đã kiểm chứng mà là tỷ lệ nhỏ phục vụ mẫu User/NPC; tỷ giá cấu hình <b>'+fmt(C.fxVNDPerBD)+' VND / 1 BD</b>. Các mục chưa đối chiếu cụ thể được đánh dấu “Ước tính”. Giá đất Lv1–Lv5 dùng mức tham chiếu thực tế theo VND/m² nhưng nội suy từng Level là giả định mô phỏng; giá nhà, giá vốn và chi phí nhân sự chưa phải báo giá thị trường xác nhận.</p>'+[...(C.landMarketSources||[]),...C.marketPriceSources].map(s=>`<a href="${s.url}" target="_blank" rel="noopener noreferrer">${escapeHTML(s.label)} ↗</a>`).join('')+'</div>';
}

function renderLottery(){
 const audit=sim.lotteryAudit(),last=audit.lastDraw;
 const display=n=>sim.lotteryDisplay(n);
 const kpis=[['Kỳ quay kế tiếp','Ngày '+fmt(audit.drawDay),'00:00 ngày game'],['Vé bán kỳ này',fmt(audit.ticketsToday),money(audit.revenueToday)+' BD'],['Vé User đã mua',fmt(audit.userTickets.length),'Mỗi bộ số chỉ bán một lần'],['Tiền mặt User',money(sim.user().cash)+' BD','Chỉ trừ tiền mặt']];
 $('lotteryTopKPIs').innerHTML=kpis.map(([name,value,sub])=>`<div class="kpi"><div class="kpi-label">${name}</div><div class="kpi-value">${value}</div><small>${sub||''}</small></div>`).join('');
 $('lotteryUserTickets').innerHTML='<thead><tr><th>Vé User đang giữ · quay ngày '+audit.drawDay+'</th></tr></thead><tbody>'+(audit.userTickets.length?audit.userTickets.slice(-60).map(code=>`<tr><td class="bold">${display(code)}</td></tr>`).join(''):`<tr><td>Chưa mua vé cho kỳ hiện tại.</td></tr>`)+(audit.userTickets.length>60?`<tr><td>Chỉ hiển thị 60 vé cuối; tổng ${fmt(audit.userTickets.length)} vé.</td></tr>`:'')+'</tbody>';
 const entries=[['Tổng số vé đã bán',fmt(audit.ticketsTotal)],['Tổng doanh thu vé',money(audit.revenueTotal)+' BD'],['Đã trả thưởng',money(audit.paidTotal)+' BD'],['Tiền còn trong công ty xổ số',money(audit.treasuryCash)+' BD'],['Đã chuyển Kho bạc',money(audit.remittedToGovernmentBD)+' BD'],['Quỹ 3/2/1 Ball còn tích lũy',money(audit.reservedPools)+' BD'],['Số kỳ đã quay',fmt(audit.drawCount)],['Ngân quỹ cần bù',money(audit.deficit)+' BD'],['Kiểm toán tổng thu − trả − tiền quỹ',money(audit.check)+' BD']];
 $('lotteryAuditKPIs').innerHTML=entries.map(([k,v])=>`<div class="kpi"><div class="kpi-label">${k}</div><div class="kpi-value">${v}</div></div>`).join('');
 $('lotteryPools').innerHTML='<thead><tr><th>Giải</th><th>Cách trúng</th><th class="num">Nguồn tiền</th><th class="num">Còn tích lũy</th><th class="num">Đã trả toàn thời gian</th><th class="num">Vé đã trúng</th></tr></thead><tbody>'+[3,2,1].map(n=>`<tr><td><b>${n} Ball</b></td><td>${n===3?'Đúng A + B + C':n===2?'Đúng B + C':'Đúng C'} (liên tiếp từ C)</td><td class="num">${Math.round(C.lotteryPrizePoolShares[n]*100)}% doanh thu</td><td class="num">${money(audit.pools[n])} BD</td><td class="num">${money(audit.paidByTier[n])} BD</td><td class="num">${fmt(audit.wins[n])}</td></tr>`).join('')+'</tbody>';
 $('lotteryLastDraw').innerHTML=last?`Kỳ quay <b>Ngày ${fmt(last.day)}</b>: <strong style="font-size:20px;letter-spacing:2px">${display(last.number)}</strong> · ${fmt(last.tickets)} vé · đã trả ${money(last.totalPaid)} BD · Giải 3 Ball: ${last.counts[3]} vé, 2 Ball: ${last.counts[2]} vé, 1 Ball: ${last.counts[1]} vé.`:'Chưa có kết quả. Quay đúng lúc chuyển ngày game (00:00).';
 $('lotterySolvency').innerHTML=`<b>Kiểm toán quỹ:</b> Thu ${money(audit.revenueTotal)} − trả ${money(audit.paidTotal)} − chuyển Kho bạc ${money(audit.remittedToGovernmentBD)} = tồn quỹ xổ số ${money(audit.treasuryCash)} BD. Dự trữ tích lũy ${money(audit.reservedPools)} BD; còn tự do ${money(audit.unrestrictedCash)} BD. ${audit.deficit>0?'<b>⚠ Quỹ âm '+money(audit.deficit)+' BD.</b>':'Quỹ hiện không âm.'} Ba quỹ 50% / 15% / 5% chỉ được chia khi có người trúng, nếu không sẽ chuyển sang kỳ sau; không còn giải cố định 100/30 BD.`;
 $('lotteryRecentDraws').innerHTML='<thead><tr><th>Ngày</th><th>Kết quả A · B · C</th><th class="num">Số vé</th><th class="num">Doanh thu</th><th class="num">Trả thưởng</th><th class="num">Ngân quỹ còn</th></tr></thead><tbody>'+(audit.draws.map(d=>`<tr><td>${fmt(d.day)}</td><td><b>${display(d.number)}</b></td><td class="num">${fmt(d.tickets)}</td><td class="num">${money(d.revenue)}</td><td class="num">${money(d.totalPaid)}</td><td class="num">${money(d.treasuryCash)}</td></tr>`).join('')||'<tr><td colspan="6">Chưa quay lần nào</td></tr>')+'</tbody>';
}

function renderGovernment(){
 $('governmentCycleDays').textContent=String(C.governmentUpgradeEveryGameDays||12);
 $('governmentCycleDaysText').textContent=String(C.governmentUpgradeEveryGameDays||12);
 const g=sim.governmentAudit(),kv=[
  ['Tổng ngân sách thu',money(g.totalRevenue)+' BD'],['Đã chi nâng đất',money(g.totalSpent)+' BD'],
  ['Tiền mặt kho bạc',money(g.cash)+' BD'],[g.creditOpen?'Quỹ tín dụng còn lại (70%)':'Quỹ đầu tư còn lại (70%)',money(g.capitalReserve)+' BD'],['Tín dụng Lv5',g.creditOpen?'Đã mở':'Chờ toàn bản đồ Lv5'],['Không thế chấp đã giải ngân',money(g.unsecuredIssuedBD)+' BD'],['Gốc tín dụng đã thu tiền',money(g.unsecuredRepaidBD)+' BD'],['Tín dụng thu từ bán BĐS',money(g.unsecuredAuctionRecoveredBD)+' BD'],['Dư gốc không thế chấp',money(g.unsecuredOutstandingBD)+' BD'],
  ['Quỹ hoạt động còn lại (15%)',cryptoBD(g.operationsReserve)+' BD'],['Tổng phân bổ Coin (15%)',cryptoBD(g.cryptoAllocatedBD)+' BD'],['Quỹ Coin chờ cấp',cryptoBD(g.cryptoReserve)+' BD'],['Đã chuyển thanh khoản Coin',cryptoBD(g.cryptoFundingBD)+' BD'],['Lượt nâng đất Nhà nước',fmt(g.upgradesTotal)],
  ['Đợt nâng đồng bộ',g.waveFromLevel>=5?'Hoàn thành Lv5':`Lv${g.waveFromLevel} → Lv${g.waveToLevel}`],
  ['Số ô còn trong đợt',fmt(g.waveRemaining)+' ô'],['Tối đa mỗi kỳ (10%)',fmt(g.maximumTilesPerCycle)+' ô'],
  ['Lượt NPC/User tự nâng (gồm đường)',fmt(g.privateUpgrades)],['Trong đó đường được tài trợ',fmt(g.privateRoadUpgrades)],['Chi riêng NPC/User',money(g.privateUpgradeSpentBD)+' BD'],['Đối soát ngân sách',money(g.auditDelta)+' BD']
 ];
 $('governmentKPIs').innerHTML=kv.map(([k,v])=>`<div class="kpi"><div class="kpi-label">${k}</div><div class="kpi-value">${v}</div></div>`).join('');
 $('governmentIncomeTable').innerHTML='<thead><tr><th>Nguồn thu</th><th class="num">Tổng đã thu (BD)</th></tr></thead><tbody>'+[
  ['Thuế giao dịch',g.taxRevenue],['Lãi ngân hàng thực thu',g.bankInterestRevenue],['Xổ số chuyển ngân sách (30%)',g.lotteryRevenue],
  ['Bán đất gốc chưa có chủ',g.originalLandSalesRevenue],['TỔNG',g.totalRevenue]
 ].map(([name,value])=>`<tr><td>${name}</td><td class="num">${money(value)}</td></tr>`).join('')+'</tbody>';
 $('governmentAudit').innerHTML=`<b>Đối soát:</b> Tổng thu ${money(g.totalRevenue)} + vốn mở sàn ${money(g.cryptoOpeningCapitalBD)} − chi nâng đất ${money(g.totalSpent)} − cấp thanh khoản Coin ${money(g.cryptoFundingBD)} − giải ngân tín dụng ${money(g.unsecuredIssuedBD)} + thu hồi gốc tiền ${money(g.unsecuredRepaidBD)} + thu hồi bán BĐS ${money(g.unsecuredAuctionRecoveredBD)} = ${money(g.cash)} BD tiền mặt. Quỹ đầu tư ${money(g.capitalReserve)} + quỹ vận hành ${cryptoBD(g.operationsReserve)} + quỹ Coin chờ cấp ${cryptoBD(g.cryptoReserve)} = ${cryptoBD(g.cash)} BD. Phân bổ Coin 15%: ${cryptoBD(g.cryptoAllocatedBD)} = đã cấp ${cryptoBD(g.cryptoFundingBD)} + chờ cấp ${cryptoBD(g.cryptoReserve)} BD. Lệch kiểm toán ${money(g.auditDelta)} / ${money(g.reservedDelta)} BD. <b>Nâng đồng bộ toàn bản đồ:</b> ${g.waveFromLevel>=5?'đã hoàn thành Lv5':`đang làm Lv${g.waveFromLevel} → Lv${g.waveToLevel}, còn ${fmt(g.waveRemaining)} ô phải hoàn tất trước khi lên mức tiếp theo`}. <b>Kỳ tiếp theo:</b> ngày game ${fmt(g.nextUpgradeDay)}. Cả 6 loại đất cùng đợt; lượt tự nâng đã được trừ khỏi số ô còn lại. Phí tự nâng là chi thi công riêng, không cộng vào thu ngân sách.`;
 const x=g.lastCycle;
 $('governmentLastCycle').innerHTML=x?`Ngày ${fmt(x.day)}: <b>đợt ${x.waveFromLevel>=5?'Lv5 hoàn tất':`Lv${x.waveFromLevel} → Lv${x.waveToLevel}`}</b>; nâng <b>${fmt(x.upgraded)} / ${fmt(x.maximumTiles)} ô</b>, ${x.waveFromLevel>=5?'toàn bản đồ đạt Lv5':`còn ${fmt(x.waveRemaining)} ô Lv${x.waveFromLevel}`}. Chi <b>${money(x.spent)} BD</b> / ${money(x.maximumBudget)} BD; đường ${x.byType.road}, sông ${x.byType.river}, tự do ${x.byType.free}, hành chính ${x.byType.admin}, dân sự ${x.byType.civil}, nông nghiệp ${x.byType.agriculture}.`:'Chưa đến kỳ đầu tư công đầu tiên. Kỳ nâng đầu là ngày '+fmt(C.governmentUpgradeEveryGameDays)+'.';
 $('privateUpgradeHistoryTable').innerHTML='<thead><tr><th>Ngày</th><th>Chủ thể</th><th>Ô</th><th>Loại</th><th>Đợt</th><th>Chi (BD)</th></tr></thead><tbody>'+g.privateUpgradeHistory.map(x=>`<tr><td>${x.day}</td><td>${escapeHTML(sim.getOwner(x.ownerId)?.name||x.ownerId)}</td><td>${x.index}</td><td>${LAND.NAMES[x.kind]}</td><td>Lv${x.from}→Lv${x.to}</td><td>${money(x.cost)}</td></tr>`).join('')+'</tbody>';
 $('governmentHistoryTable').innerHTML='<thead><tr><th>Ngày game</th><th>Đợt đồng bộ</th><th class="num">Ô nâng / tối đa</th><th class="num">Ô còn lại</th><th>Loại đất (đường/sông/tự do/hành chính/dân sự/nông nghiệp)</th><th class="num">Chi (BD)</th><th class="num">Hạn mức (BD)</th><th class="num">Quỹ còn (BD)</th></tr></thead><tbody>'+(g.history.length?g.history.map(x=>`<tr><td>${x.day}</td><td>${x.waveFromLevel>=5?'Đã Lv5':`Lv${x.waveFromLevel} → Lv${x.waveToLevel}`}</td><td class="num">${fmt(x.upgraded)} / ${fmt(x.maximumTiles)}</td><td class="num">${fmt(x.waveRemaining)}</td><td>${x.byType.road}/${x.byType.river}/${x.byType.free}/${x.byType.admin}/${x.byType.civil}/${x.byType.agriculture}</td><td class="num">${money(x.spent)}</td><td class="num">${money(x.maximumBudget)}</td><td class="num">${money(x.remainingReserve)}</td></tr>`).join(''):'<tr><td colspan="8">Chưa có đợt nâng cấp.</td></tr>')+'</tbody>';
}
function render(){renderClock();switch(tab){case'overview':renderOverview();break;case'rank':renderRanking();break;case'mybusiness':renderUserBusinesses();break;case'market':renderMarket();break;case'regions':renderRegions();break;case'crypto':renderCrypto();break;case'lottery':renderLottery();break;case'government':renderGovernment();break;case'bank':renderBank();break;case'activity':renderActivity();break;case'settings':renderSettings();break;}}
function setPlaying(next){if(working)return;playing=next;$('playBtn').textContent=playing?'Ⅱ Tạm dừng':'▶ Chạy';$('playBtn').classList.toggle('primary',!playing);lastTime=performance.now();}
function animate(now){requestAnimationFrame(animate);if(!lastTime)lastTime=now;let dt=Math.min(.1,(now-lastTime)/1000);lastTime=now;
 if(playing&&!working){const speed=$('speed').value;elapsed+=dt*(speed==='realtime'?1/C.phaseRealSeconds:Number(speed));elapsed=Math.min(elapsed,Math.max(1,(speed==='realtime'?1/C.phaseRealSeconds:Number(speed))*.25));const deadline=performance.now()+10;while(elapsed>=1){sim.advancePhases(1);elapsed--;if(performance.now()>=deadline)break;}}
 if(now-lastDraw>300){lastDraw=now;if(playing||working)render();}
}
async function batchAdvance(phases){if(working)return;setPlaying(false);working=true;let left=phases;const total=phases;
 $('runProgress').classList.remove('hidden');$('batchLabel').textContent=`Đang mô phỏng ${Math.round(phases/C.phasesPerGameDay)} ngày game...`;
 while(left>0){const deadline=performance.now()+12;do{sim.advancePhases(1);left--;}while(left>0&&performance.now()<deadline);
  $('batchProgress').style.width=(100*(total-left)/total)+'%';
  renderClock();
  await new Promise(resolve=>setTimeout(resolve,0));
 }
 working=false;$('runProgress').classList.add('hidden');render();toast(`Đã mô phỏng thêm ${phases===1?'1 Phase':number(phases/C.phasesPerGameDay,3)+' ngày game'}.`);
}
function exportBlob(content,name,type){const blob=new Blob([content],{type});const url=URL.createObjectURL(blob);const link=document.createElement('a');link.href=url;link.download=name;document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);}
function exportJson(){exportBlob(sim.exportSnapshot(),`npc-economy-day-${sim.day}.json`,'application/json;charset=utf-8');toast('Đã xuất trạng thái mô phỏng JSON.');}
function exportCsv(){const rows=[['Hạng','Nhân vật','Vốn đầu','Tiền mặt','Đã đầu tư (%)','BĐS','Kinh doanh','Coin quy đổi (BD)','Tiền + Coin (BD)','Nợ khác','Nợ ngân hàng','Tổng tài sản','Tài sản ròng','Cơ sở','Lãi lỗ KD/ngày','Lãi lỗ kỳ trước']];for(const a of sim.getLeaderboard())rows.push([a.rank,a.name,a.starting,a.cash,(a.investedRatio*100).toFixed(2),a.realEstate,a.business,a.crypto,a.cashEquivalent,a.debt-a.bankDebt-a.bankInterestDue,a.bankDebt+a.bankInterestDue,a.assets,a.netAfterDebt,a.properties,a.businessProfitDayBD,a.cycleProfit]);
 const csv='\ufeff'+rows.map(r=>r.map(v=>`"${String(v).replaceAll('"','""')}"`).join(',')).join('\r\n');
 exportBlob(csv,`npc-ranking-day-${sim.day}.csv`,'text/csv;charset=utf-8');}
function capitalDefault(i){return C.npcCapitalsBD[i]??Math.max(20000,Math.round(60000*Math.pow(.98,Math.max(0,i-20))))}
function readNpcCapitals(){
  for(const input of document.querySelectorAll('.npc-capital-input')){
    npcCapitalDraft[Number(input.dataset.npcIndex)]=Number(input.value);
  }
  for(const input of document.querySelectorAll('.npc-name-input')){
    npcNameDraft[Number(input.dataset.npcIndex)]=input.value.trim();
  }
  for(const input of document.querySelectorAll('.npc-loan-input')){
    npcInitialLoanDraft[Number(input.dataset.npcIndex)]=Number(input.value);
  }
}
function npcName(i){return npcNameDraft[i]||sim.owners[i+1]?.name||(['Minh Phát','Hoàng Gia','Đại Thành','Hưng Thịnh','Tân Lộc','Thành Đạt','Bảo Châu','Gia Phúc','Thiên Long','Phú Quý','Ngọc Hà','Khải Minh','Anh Khoa','Việt Hưng','Mỹ Linh','Đông Nam','Hải Yến','Tường Vinh','Thảo Vy','Thế Bảo'][i])||`NPC ${String(i+1).padStart(3,'0')}`;}
// Financial reality check: finite land supply does not imply all parcels can be purchased.
// This is a STATIC scenario estimate from draft starting money, not simulated purchases.
function landBuyingFeasibility(){
 const n=Number($('npcCount').value),grid=readLandDraftFromForm();
 const area=grid.width*grid.height,eligible=Math.max(0,Math.round(area*(Number(grid.mix.civil||0)+Number(grid.mix.agriculture||0))/100));
 const totalCap=npcCapitalDraft.slice(0,n).reduce((a,x)=>a+(Number(x)||0),0);
 const loans=npcInitialLoanDraft.slice(0,n).reduce((a,x)=>a+(Number(x)||0),0);
 const civil=landPriceDraft[0]/C.fxVNDPerBD*C.landTileAreaM2*1.10;
 const agric=civil*.60;
 const ratioCivil=Number(grid.mix.civil||0)/(Number(grid.mix.civil||0)+Number(grid.mix.agriculture||0)||1);
 const price=civil*ratioCivil+agric*(1-ratioCivil);
 const buyingPower=Math.floor((totalCap+loans)*.8/Math.max(1,price));
 const upperBound=Math.floor((totalCap+loans)/Math.max(1,price));
 return {n,eligible,totalCap,loans,price,buyingPower,upperBound,coverage:eligible?Math.min(100,buyingPower/eligible*100):0};
}
function renderLandBuyingFeasibility(){
 const q=landBuyingFeasibility();if(!$('landAffordabilitySummary'))return;
 const target=Math.max(1,Math.min(90,Number($('targetLandOccupancyPct')?.value)||10));
 const wanted=Math.round(q.eligible*target/100);
 const roughCapitalNeeded=Math.ceil(wanted*q.price/.60);
 const short=Math.max(0,roughCapitalNeeded-q.totalCap-q.loans);
 const veryLow=q.coverage<target;
 $('landAffordabilitySummary').innerHTML=`<strong>${veryLow?'⚠ Cấu hình hiện không đủ vốn để đạt mục tiêu':'✓ Tổng vốn có khả năng thử nghiệm mục tiêu này'}</strong><div class="settings-grid" style="margin-top:10px"><div>Tổng vốn NPC (kể cả vay): <b>${money(q.totalCap+q.loans)} BD</b></div><div>Quỹ đất có thể mua: <b>${fmt(q.eligible)} ô</b></div><div>Giá mua bình quân Lv1 + thuế (ước tính): <b>${money(q.price)} BD/ô</b></div><div>Sức mua lý thuyết (giữ 20% dự phòng): <b>~${fmt(q.buyingPower)} ô (${fixed(q.coverage,2)}%)</b></div><div>Nếu dốc hết vốn chỉ mua đất: <b>~${fmt(q.upperBound)} ô</b></div><div>Để thử ${target}% đất có chủ, cần vốn ban đầu cỡ <b>${money(roughCapitalNeeded)} BD</b>, thiếu ~${money(short)} BD so với tổng vốn đang nhập.</div></div><small>Ước lượng trước khi chạy, không phải dự báo chắc chắn: chưa tính chi phí xây dựng, lương, trả nợ, tăng Level, giao dịch và thay đổi giá; giá thực tế từng ô còn tùy đường.</small>`;
}
function capitalDraftForLandTarget(){
 readNpcCapitals();const q=landBuyingFeasibility();
 if(q.n<1||q.n>300||q.eligible<1)throw Error('Số NPC hoặc quỹ đất không hợp lệ.');
 const target=Number($('targetLandOccupancyPct').value);
 if(!Number.isFinite(target)||target<1||target>90)throw Error('Mục tiêu đất có chủ phải từ 1% đến 90%.');
 const needed=Math.ceil(q.eligible*target/100*q.price/.60);
 const currentTotal=q.totalCap+q.loans;
 if(currentTotal>=needed){toast('Vốn cấu hình đã đủ mức ước lượng. Số đất thực tế còn phụ thuộc quyết định và kinh doanh.');renderLandBuyingFeasibility();return;}
 const cur=npcCapitalDraft.slice(0,q.n),sum=Math.max(1,cur.reduce((a,v)=>a+Math.max(0,v),0));
 const funding=Array.from({length:q.n},(_,i)=>Math.max(1000,Math.min(1e9,Math.ceil((needed*(.55/q.n+.45*Math.max(0,cur[i])/sum)-npcInitialLoanDraft[i])/1000)*1000)));
 npcCapitalDraft=funding.map((v,i)=>Math.max(v,cur[i]));
 renderNpcCapitalTable();
 toast('Đã đề xuất vốn khởi nghiệp cho '+q.n+' NPC; bấm Khởi tạo thế giới mới để áp dụng.');
}
function renderNpcCapitalSummary(){
  const n=Number($('npcCount').value);const values=npcCapitalDraft.slice(0,Math.max(0,n));
  const valid=Number.isInteger(n)&&n>=1&&n<=300&&values.length===n&&values.every(v=>Number.isInteger(v)&&v>=1000&&v<=1000000000);
  const loans=npcInitialLoanDraft.slice(0,Math.max(0,n));
  const loansValid=loans.length===n&&loans.every(v=>Number.isFinite(v)&&v>=0&&v<=1000000000&&Math.round(v*100)===v*100);
  const loansTotal=loans.reduce((a,b)=>a+(Number.isFinite(b)?b:0),0);
  const min=values.length?Math.min(...values):0,max=values.length?Math.max(...values):0,total=values.reduce((a,b)=>a+(Number.isFinite(b)?b:0),0);
  $('npcCapitalSummary').innerHTML=`<b>${valid&&loansValid?'✓':'⚠'} ${fmt(n)} NPC</b> · Tổng vốn gốc: <b>${fmt(total)} BD</b> · Tổng vay đầu game: <b>${fmt(loansTotal)} BD</b> · Thấp nhất: ${fmt(min)} BD · Cao nhất: ${fmt(max)} BD. ${valid&&loansValid?'Có thể tạo thế giới mới.':'Kiểm tra vốn hoặc khoản vay NPC.'}`;
  renderLandBuyingFeasibility();
}
function renderNpcCapitalTable(){
  const count=Number($('npcCount').value);
  if(!Number.isInteger(count)||count<1||count>300){$('npcCapitalTable').innerHTML='<tbody><tr><td>Số NPC phải từ 1 đến 300.</td></tr></tbody>';renderNpcCapitalSummary();return;}
  while(npcCapitalDraft.length<count)npcCapitalDraft.push(capitalDefault(npcCapitalDraft.length));
  while(npcInitialLoanDraft.length<count)npcInitialLoanDraft.push(0);
  while(npcNameDraft.length<count)npcNameDraft.push(`NPC ${String(npcNameDraft.length+1).padStart(3,"0")}`);
  $('npcCapitalTable').innerHTML=`<thead><tr><th>#</th><th>Nhân vật NPC</th><th class="num">Vốn ban đầu (BD)</th><th class="num">Vay đầu game, không thế chấp (BD)</th></tr></thead><tbody>`+
    Array.from({length:count},(_,i)=>`<tr><td>${i+1}</td><td><input class="npc-name-input" data-npc-index="${i}" type="text" maxlength="60" value="${escapeHTML(npcName(i))}" aria-label="Tên NPC ${i+1}"/></td><td class="num"><input class="npc-capital-input" data-npc-index="${i}" aria-label="Vốn NPC ${i+1}" type="number" min="1000" max="1000000000" step="1000" value="${npcCapitalDraft[i]}"></td><td class="num"><input class="npc-loan-input" data-npc-index="${i}" aria-label="Tiền vay đầu game NPC ${i+1}, không cần thế chấp" type="number" min="0" max="1000000000" step="1" value="${npcInitialLoanDraft[i]}"></td></tr>`).join('')+`</tbody>`;
  renderNpcCapitalSummary();
}
function getNewWorldOptions(){
  readNpcCapitals();const npcCount=Number($('npcCount').value);
  if(!Number.isInteger(npcCount)||npcCount<1||npcCount>300)throw Error('Số NPC phải nằm trong khoảng 1–300.');
  while(npcCapitalDraft.length<npcCount)npcCapitalDraft.push(capitalDefault(npcCapitalDraft.length));
  while(npcInitialLoanDraft.length<npcCount)npcInitialLoanDraft.push(0);
  while(npcNameDraft.length<npcCount)npcNameDraft.push(`NPC ${String(npcNameDraft.length+1).padStart(3,"0")}`);
  const names=npcNameDraft.slice(0,npcCount).map((name,i)=>String(name||`NPC ${i+1}`).trim().slice(0,60));
  const arr=npcCapitalDraft.slice(0,npcCount);
  const loans=npcInitialLoanDraft.slice(0,npcCount);
  if(loans.some(v=>!Number.isFinite(v)||v<0||v>1000000000||Math.round(v*100)!==v*100))throw Error('Khoản vay đầu game BOT phải từ 0 đến 1 tỷ BD.');
  if(arr.some(v=>!Number.isInteger(v)||v<1000||v>1000000000))throw Error('Vốn BOT phải là số nguyên từ 1,000 đến 1 tỷ BD.');
  const levels=[...landPriceDraft];
  if(levels.some((x,i)=>!Number.isFinite(x)||x<100000||x>5000000000||(i>0&&x<levels[i-1])))throw Error('Giá đất/m² phải từ 100,000 đến 5 tỷ VND, không được giảm khi Level tăng.');
  C.landBaseVNDPerM2ByLevel=levels;
  C.landScarcityStartPercent=Number($('scarcityStartPct').value);
  C.landLocalScarcityRadius=Number($('scarcityLocalRadius').value);
  C.landLocalScarcityMaxPremiumRatio=Number($('scarcityLocalCap').value)/100;
  if(!Number.isFinite(C.landScarcityStartPercent)||C.landScarcityStartPercent<0||C.landScarcityStartPercent>80||!Number.isInteger(C.landLocalScarcityRadius)||C.landLocalScarcityRadius<1||C.landLocalScarcityRadius>8||!Number.isFinite(C.landLocalScarcityMaxPremiumRatio)||C.landLocalScarcityMaxPremiumRatio<0||C.landLocalScarcityMaxPremiumRatio>2)throw Error('Cấu hình khan hiếm đất không hợp lệ.');
  const startLandPct=Number($('botInitialLandBudgetPct').value),startLandCount=Number($('botInitialLandMaxPlots').value),landReviewPct=Number($('botLandInvestmentChancePct').value),landReviewCap=Number($('botLandMaxPlotsPerReview').value);
  if(!Number.isFinite(startLandPct)||startLandPct<0||startLandPct>95||!Number.isInteger(startLandCount)||startLandCount<0||startLandCount>100||!Number.isFinite(landReviewPct)||landReviewPct<0||landReviewPct>100||!Number.isInteger(landReviewCap)||landReviewCap<0||landReviewCap>50)throw Error('Cấu hình NPC gom đất không hợp lệ.');
  C.botInitialLandBudgetRatio=startLandPct/100;C.botInitialLandMaxPlots=startLandCount;
  C.botLandInvestmentChancePerReview=landReviewPct/100;C.botLandMaxPlotsPerReview=landReviewCap;
  const soft=Number($('botVacantSoftPct').value),hard=Number($('botVacantHardPct').value),builds=Number($('botDevelopmentMaxBuilds').value);
  if(!Number.isFinite(soft)||soft<0||soft>90||!Number.isFinite(hard)||hard<=soft||hard>100||!Number.isInteger(builds)||builds<1||builds>12)throw Error('Ưu tiên chuyển ngành: cần 0 ≤ ngưỡng ưu tiên < ngưỡng dừng mua ≤ 100 và 1–12 công trình/kỳ.');
  C.botVacantShareBuildPriority=soft/100;C.botVacantShareStopBuying=hard/100;C.botDevelopmentMaxBuildsPerReview=builds;
  const timing=getTimingDraft();if(!timing.ok)throw Error('Thời gian: chọn ngày 15–10,080 phút, Phase 5–86,400 giây và số Phase/ngày chia hết cho 5, không quá 10,000.');
 C.gameDayRealMinutes=timing.minutes;C.gameHoursPerDay=timing.minutes/60;C.phaseRealSeconds=timing.seconds;C.phasesPerGameDay=timing.phases;C.populationGrowthDivisor=timing.gamesPerRealDay;
 for(const sector of C.sectors)sector.demandPctPerPhase=(sector.dailyOrdersPerResident||0)/C.phasesPerGameDay;
 const rateInputs=[$('bankSecuredRatePct'),$('bankUnsecuredRatePct')];
 const rates=rateInputs.map(e=>Number(e.value));
 if(rateInputs.some(e=>e.value.trim()==='')||rates.some(r=>!Number.isFinite(r)||r<0||r>100))throw Error('Lãi vay phải từ 0 đến 100% mỗi 30 ngày game.');
 C.bankMonthlyInterestRatio=rates[0]/100;C.bankUnsecuredMonthlyInterestRatio=rates[1]/100;
 C.governmentUpgradeEveryGameDays=Number($('governmentUpgradeEveryGameDays').value);if(!Number.isInteger(C.governmentUpgradeEveryGameDays)||C.governmentUpgradeEveryGameDays<1||C.governmentUpgradeEveryGameDays>365)throw Error('Chu kỳ ngân sách nâng cấp toàn bản đồ phải từ 1 đến 365 ngày game.');
 return {startMode:$('startupMode').value,seed:Number($('seed').value),population:Number($('startPopulation').value),userCapital:Number($('userCapital').value),npcCount,npcCapitalsBD:arr,npcNames:names,npcInitialLoansBD:loans,landGrid:LAND.normalizeConfig(readLandDraftFromForm())};
}
function distributeNpcCapitals(){
  const n=Number($('npcCount').value),min=Number($('npcCapitalMin').value),max=Number($('npcCapitalMax').value),seed=Number($('seed').value)||20261123;
  if(!Number.isInteger(n)||n<1||n>300||!Number.isInteger(min)||!Number.isInteger(max)||min<1000||max>1000000000||min>max){toast('Phạm vi vốn hoặc số NPC không hợp lệ.',true);return;}
  // Deterministic seeded PRNG; results change only when requested, never while rendering.
  let state=(seed>>>0)||1;const rand=()=>{state=(Math.imul(state,1664525)+1013904223)>>>0;return state/4294967296;};
  npcCapitalDraft=Array.from({length:n},()=>Math.min(max,Math.max(min,Math.round((min+(max-min)*rand())/100)*100)));
  renderNpcCapitalTable();toast(`Đã tạo vốn cho ${n} NPC. Bấm Khởi tạo thế giới mới để áp dụng.`);
}
function events(){
 document.querySelectorAll('[data-tab]').forEach(e=>e.addEventListener('click',()=>getTab(e.dataset.tab)));
 document.addEventListener('click',e=>{const goto=e.target.closest('[data-goto]');if(goto)getTab(goto.dataset.goto);
  const resume=e.target.closest('[data-resume]');if(resume){if(!sim.resumeUserBusiness(resume.dataset.resume))toast('Chưa đủ tiền trả lương hoặc nhập hàng để mở lại.',true);render();return;}
 const staff=e.target.closest('[data-staff]');if(staff){sim.setStoreStaff(staff.dataset.staff,Number(staff.dataset.delta));render();}
  const shift=e.target.closest('[data-shift]');if(shift){if(!sim.toggleShift(shift.dataset.shift,Number(shift.dataset.index)))toast('Phải giữ ít nhất một ca hoạt động.',true);render();}
  const listingBuy=e.target.closest('[data-buy-listing]');if(listingBuy){const result=sim.buyListing('user',Number(listingBuy.dataset.buyListing));if(result.ok)toast(`Đã mua nhà đất #${result.property.id}, trả ${money(result.paid)} BD.`);else toast(result.reason,true);render();}
  const listingUpdate=e.target.closest('[data-listing-update]');if(listingUpdate){const id=Number(listingUpdate.dataset.listingUpdate);const input=document.querySelector(`[data-listing-input="${id}"]`);const result=sim.setListingPrice('user',id,input?.value);toast(result.ok?'Đã cập nhật giá niêm yết.':result.reason,!result.ok);render();}
  const offerBtn=e.target.closest('[data-offer-property]');if(offerBtn){const result=sim.offerToBuyProperty('user',Number(offerBtn.dataset.offerProperty));if(result.ok)toast(`Đề nghị được chấp thuận! Mua #${result.property.id}: giá ${money(result.price)} + thuế ${money(result.tax)} BD.`);else toast(result.reason,true);render();}
  const buildHeld=e.target.closest('[data-build-held]');if(buildHeld){
    const r=sim.buildVacantForUser(Number(buildHeld.dataset.buildHeld),$('sectorSelect').value);
    toast(r.ok?'Đã xây trên đất có sẵn, không mua đất lần hai.':r.reason,!r.ok);render();
  }
  const listLand=e.target.closest('[data-list-land]');if(listLand){
    const id=Number(listLand.dataset.listLand),input=document.querySelector(`[data-land-ask="${id}"]`);
    const p=sim.properties.find(x=>x.id===id);
    if(!p||p.ownerId!=='user'||p.kind!=='land'||p.status!=='active')toast('Lô đất không hợp lệ.',true);
    else{
      const v=parseAmount(input?.value);
      if(!Number.isFinite(v)||v<=0)toast('Giá rao phải > 0.',true);
      else{sim.listProperty(p,'người chơi rao bán đất đầu tư');sim.setListingPrice('user',id,v);toast('Đã rao bán lô đất '+id+' giá '+money(v)+' BD.');}
    }
    render();
  }
  const landUpgrade=e.target.closest('[data-upgrade-land]');if(landUpgrade){
    if(working)return;
    const result=sim.upgradeLand('user',Number(landUpgrade.dataset.upgradeLand));
    toast(result.ok?`Đã nâng đất #${result.property.id} lên Lv${result.targetLevel}, trừ ${money(result.cost)} BD (phí cố định).`:result.reason,!result.ok);
    render();
  }
  const roadUpgrade=e.target.closest('[data-upgrade-road]');if(roadUpgrade){if(working)return;const r=sim.upgradeRoad('user',Number(roadUpgrade.dataset.upgradeRoad));toast(r.ok?`Đã tài trợ nâng đường Lv${r.targetLevel}, chi ${money(r.cost)} BD.`:r.reason,!r.ok);render();}
  const upgrade=e.target.closest('[data-upgrade]');if(upgrade){
    const result=sim.upgradeBuilding('user',Number(upgrade.dataset.upgrade));
    if(result.ok)toast(`Nâng cơ sở #${result.property.id} lên Lv${result.targetLevel}, trừ ${money(result.cost)} BD.`);
    else toast(result.reason,true);
    render();
  }
 });
 $('timingPresets').addEventListener('click',e=>{const b=e.target.closest('[data-day-minutes]');if(!b)return;$('gameDayRealMinutes').value=b.dataset.dayMinutes;$('phaseRealSeconds').value=b.dataset.phaseSeconds || '15';renderTimingPreview();});
 $('gameDayRealMinutes').addEventListener('input',renderTimingPreview);$('phaseRealSeconds').addEventListener('input',renderTimingPreview);
 $('topupPackages').addEventListener('click',e=>{const button=e.target.closest('[data-topup-usd]');if(!button)return;if(working){toast('Đang tua thế giới, không thể nạp lúc này.',true);return;}const res=sim.topUpUser(Number(button.dataset.topupUsd));toast(res.ok?'Nạp mô phỏng $'+res.usd+': +'+fmt(res.amount)+' BD vào tiền mặt. Không có thanh toán thật.':res.reason,!res.ok);render();});
 $('playBtn').addEventListener('click',()=>setPlaying(!playing));
 $('stepPhase').addEventListener('click',()=>batchAdvance(1));
 $('stepDay').addEventListener('click',()=>batchAdvance(C.phasesPerGameDay));
 $('stepRealDay').addEventListener('click',()=>batchAdvance(Math.round(C.phasesPerGameDay*C.populationGrowthDivisor)));
 $('step30').addEventListener('click',()=>batchAdvance(30*C.phasesPerGameDay));
 $('step180').addEventListener('click',()=>batchAdvance(180*C.phasesPerGameDay));
 $('sectorSelect').addEventListener('change',()=>{ensureSelected(true);renderEstimate();});$('randomPlot').addEventListener('click',()=>{ensureSelected(true);renderEstimate();});
 $('catalogSelect').addEventListener('change',renderMarket);
 $('buyLandOnly').addEventListener('click',()=>{if(working)return;const res=sim.buyVacantForUser(landTypeForSector(),ensureSelected());toast(res.ok?'Đã mua đất trống #'+res.property.id+' (bao gồm thuế 10%), chưa xây công trình.':res.reason,!res.ok);render();});
 $('buyBusiness').addEventListener('click',()=>{if(working)return;const res=sim.buyForUser($('sectorSelect').value,ensureSelected());if(!res.ok)toast(res.reason,true);else toast(`Đã mua đất, mở cơ sở #${res.property.id}. Thanh toán ${money(res.cost)} BD.`);render();});
 $('cryptoTicker').addEventListener('change',renderCrypto);
 $('cryptoPeriod').addEventListener('change',renderCryptoChart);
 $('cryptoBuyBD').addEventListener('input',renderCryptoQuote);$('cryptoSellQty').addEventListener('input',renderCryptoQuote);
 $('cryptoTable').addEventListener('click',e=>{const btn=e.target.closest('[data-crypto-select]');if(btn){$('cryptoTicker').value=btn.dataset.cryptoSelect;renderCrypto();}});
 $('cryptoBuy').addEventListener('click',()=>{const r=sim.cryptoBuy('user',Number($('cryptoTicker').value),parseAmount($('cryptoBuyBD').value));toast(r.ok?`Đã mua ${cryptoNum(r.qty)} ${r.ticker} bằng ${cryptoBD(r.bd)} BD.`:r.reason,!r.ok);render();});
 function sellCrypto(all){const i=Number($('cryptoTicker').value),r=sim.cryptoSell('user',i,all?sim.user().cryptoHoldings[i]:parseAmount($('cryptoSellQty').value));toast(r.ok?`Đã bán ${cryptoNum(r.qty)} ${r.ticker}, nhận ${cryptoBD(r.bd)} BD.`:r.reason,!r.ok);render();}
 $('cryptoSell').addEventListener('click',()=>sellCrypto(false));$('cryptoSellAll').addEventListener('click',()=>sellCrypto(true));
 $('lotteryBuy').addEventListener('click',()=>{if(working)return;const r=sim.lotteryPurchase('user',['lotteryBallA','lotteryBallB','lotteryBallC'].map(id=>$(id).value.trim()).join(''));toast(r.ok?'Đã mua vé '+r.display+' · 10 BD tiền mặt. Quay ngày '+r.drawDay:r.reason,!r.ok);render();});
 $('lotteryBuyRandom').addEventListener('click',()=>{if(working)return;const qty=parseAmount($('lotteryRandomQty').value,0);if(!Number.isInteger(qty)||qty<1||qty>1000){toast('Mỗi lần mua ngẫu nhiên từ 1 đến 1,000 vé (có thể mua nhiều lần).',true);return;}const r=sim.lotteryBuyRandom('user',qty);toast(r.ok?'Đã mua '+fmt(r.count)+' vé khác nhau, trừ '+money(r.price)+' BD.':r.reason,!r.ok);render();});
 $('bankBorrowType').addEventListener('change',renderBank);
 $('bankBorrowBtn').addEventListener('click',()=>{const res=sim.bankBorrow('user',parseAmount($('bankBorrowAmount').value),{type:$('bankBorrowType').value});toast(res.ok?'Đã vay '+money(res.amount)+' BD. Dư nợ gốc '+money(res.debt)+' BD.':res.reason,!res.ok);render();});
 $('bankRepayContract').addEventListener('change',renderBankRepayQuote);
 $('bankRepayBtn').addEventListener('click',()=>{const res=sim.bankSettleContract('user',Number($('bankRepayContract').value));toast(res.ok?'Đã tất toán '+money(res.paid)+' BD.':res.reason,!res.ok);render();});
 $('demandConfigTable').addEventListener('change',e=>{if(!e.target.classList.contains('market-demand-input'))return;
  const s=C.sectors.find(x=>x.id===e.target.dataset.sectorId),val=Number(e.target.value);
  if(!s||!Number.isFinite(val)||val<0||val>25){toast('Nhập tỷ lệ ngày game 0–25%.',true);renderSettings();return;}
  s.dailyOrdersPerResident=val/100;s.demandPctPerPhase=s.dailyOrdersPerResident/C.phasesPerGameDay;
  toast('Đã áp dụng nhu cầu '+s.name+' từ Phase tiếp theo.');renderSettings();
 });
 $('consumerBudgetInput').addEventListener('change',e=>{const v=Number(e.target.value);if(!Number.isFinite(v)||v<=0||v>100){toast('Quỹ chi tiêu đầu người phải >0 và ≤100 BD.',true);return;}C.consumerBudgetBDPerResidentPerGameDay=v;sim.consumerBudgetTodayBD=sim.population*v;toast('Đã cập nhật quỹ sức mua mô phỏng.');});
 $('landPriceConfigTable').addEventListener('input',e=>{if(!e.target.matches('.land-price-input'))return;landPriceDraft[Number(e.target.dataset.landLv)]=Number(e.target.value);});
 $('npcCount').addEventListener('input',()=>{readNpcCapitals();renderNpcCapitalTable();});
 $('npcCapitalTable').addEventListener('input',e=>{
   if(e.target.matches('.npc-capital-input'))npcCapitalDraft[Number(e.target.dataset.npcIndex)]=Number(e.target.value);
   else if(e.target.matches('.npc-loan-input'))npcInitialLoanDraft[Number(e.target.dataset.npcIndex)]=Number(e.target.value);
   else if(e.target.matches('.npc-name-input'))npcNameDraft[Number(e.target.dataset.npcIndex)]=e.target.value;
   else return;
   renderNpcCapitalSummary();
 });
 $('balanceCapitalForLandTarget').addEventListener('click',()=>{try{capitalDraftForLandTarget();}catch(err){toast(err.message,true);}});
 $('targetLandOccupancyPct').addEventListener('input',renderLandBuyingFeasibility);
 $('setAllNpcLoan').addEventListener('click',()=>{
   readNpcCapitals();const v=Number($('npcLoanAll').value);
   if(!Number.isFinite(v)||v<0||v>1000000000||Math.round(v*100)!==v*100){toast('Số vay NPC phải từ 0 đến 1 tỷ BD.',true);return;}
   const n=Number($('npcCount').value);if(!Number.isInteger(n)||n<1||n>300)return;
   npcInitialLoanDraft=Array.from({length:n},()=>v);
   renderNpcCapitalTable();toast('Đã đặt số tiền vay đầu game cho '+n+' NPC. Bấm Khởi tạo thế giới mới để giải ngân ngay.');
 });
 $('randomizeNpcCapital').addEventListener('click',distributeNpcCapitals);
 $('restoreNpcCapital').addEventListener('click',()=>{npcCapitalDraft=Array.from({length:Number($('npcCount').value)||20},(_,i)=>capitalDefault(i));renderNpcCapitalTable();toast('Đã khôi phục vốn mẫu. Bấm tạo thế giới để áp dụng.');});
 $('gotoLandConfig').addEventListener('click',()=>getTab('regions'));
 $('userAuto').addEventListener('change',e=>{sim.setUserAuto(e.target.checked);toast(e.target.checked?'Bật AI tự điều hành cho User.':'Tắt AI tự điều hành User.');});
 $('publishViewConfig').addEventListener('click',()=>{
  try {
   const options=getNewWorldOptions();
   if(options.npcCount!==300)throw Error('View dùng 300 NPC. Hãy nhập 300 trước khi lưu.');
   if(!Number.isInteger(options.seed)||options.seed<0||options.seed>4294967295)throw Error('Seed phải là số nguyên từ 0 đến 4,294,967,295.');
   if(!Number.isInteger(options.population)||options.population<10000||options.population>1000000)throw Error('Dân số ban đầu phải từ 10,000 đến 1,000,000.');
   window.publishGameSimulatorConfig(options);
   toast('Đã lưu cấu hình. Tải lại View để mở kịch bản này.');
  } catch(error) { toast(error.message,true); }
 });
 $('resetWorld').addEventListener('click',()=>{setPlaying(false);if(working)return;
  const seed=Number($('seed').value),population=Number($('startPopulation').value),userCapital=Number($('userCapital').value);
  if(!Number.isFinite(seed)||!Number.isFinite(population)||!Number.isFinite(userCapital)){toast('Giá trị seed/vốn/dân số không hợp lệ.',true);return;}
  try{const args=getNewWorldOptions();sim=new Sim(args);landDraft=JSON.parse(JSON.stringify(sim.landConfig));selectedIndex=null;ensureSelected();sim.setUserAuto($('userAuto').checked);elapsed=0;renderLandEditor();render();toast(`Đã tạo thế giới ${sim.npcCount} NPC · ${sim.startMode==='cash'?'tiền mặt ban đầu gồm cả vay đầu game':'Phase 0 có sẵn đất/nhà'}.`);}catch(err){toast(err.message,true);}
 });
 $('landConfigTable').addEventListener('input',e=>{if(e.target.classList.contains('land-cell'))updateLandDraftStatus();});
  $('gridWidth').addEventListener('input',updateLandDraftStatus);$('gridHeight').addEventListener('input',updateLandDraftStatus);

 $('applyLandConfig').addEventListener('click',()=>{
  if(working)return;setPlaying(false);
  try{const newConfig=LAND.normalizeConfig(readLandDraftFromForm());
    sim=new Sim({...getNewWorldOptions(),landGrid:newConfig});
    sim.setUserAuto($('userAuto').checked);selectedIndex=null;ensureSelected();landDraft=JSON.parse(JSON.stringify(sim.landConfig));elapsed=0;renderLandEditor();render();toast(`Đã tạo quỹ đất ${fmt(sim.landGrid.size())} ô, ${sim.npcCount} NPC · ${sim.startMode==='cash'?'tiền mặt gồm cả vốn vay đầu game':'Phase 0'}.`);
  }catch(err){toast(err.message,true);}
 });
 $('mapColorMode').addEventListener('change',renderRegions);
 $('landMapCanvas').addEventListener('pointermove',e=>{
  const canvas=e.currentTarget,rect=canvas.getBoundingClientRect(),x=Math.floor((e.clientX-rect.left)/rect.width*sim.landGrid.width),y=Math.floor((e.clientY-rect.top)/rect.height*sim.landGrid.height),tile=sim.landGrid.inspect(x,y);if(!tile)return;
  const p=tile.ownerPropertyId?sim.properties.find(p=>p.id===tile.ownerPropertyId):null,owner=p?(p.soldToResident?'Cư dân':sim.getOwner(p.ownerId)?.name):'Chưa có chủ';
  const price=sim.tilePrice(tile.index);
  $('landHover').textContent=`(${tile.x}, ${tile.y}) · ${LAND.NAMES[tile.id]} · ${owner||'Có chủ'} · ${price?'100 m²: '+money(price.price)+' BD · Lv '+fixed(price.referenceLevel,2):'Không bán'}`;
 });
 $('landMapCanvas').addEventListener('click',e=>{const el=e.currentTarget,r=el.getBoundingClientRect(),x=Math.floor((e.clientX-r.left)/r.width*sim.landGrid.width),y=Math.floor((e.clientY-r.top)/r.height*sim.landGrid.height);selectedIndex=sim.landGrid.at(x,y);renderPlotInfo();drawLandMap();if(sim.landGrid.tile(selectedIndex)?.id===landTypeForSector()&&!sim.landGrid.occupied.has(selectedIndex))renderEstimate();});
 $('exportBtn').addEventListener('click',exportJson);$('exportBtn2').addEventListener('click',exportJson);$('exportCsv').addEventListener('click',exportCsv);
 window.addEventListener('resize',()=>{if(tab==='overview')renderOverview();});
}
setupSelectors();if(C.gameSeed!=null)$('seed').value=String(C.gameSeed);ensureSelected();renderLandEditor();renderNpcCapitalTable();events();render();requestAnimationFrame(animate);
window.__economyDev={get sim(){return sim;},render,get npcCapitalDraft(){return npcCapitalDraft;},get npcInitialLoanDraft(){return npcInitialLoanDraft;},getNewWorldOptions};
})();
