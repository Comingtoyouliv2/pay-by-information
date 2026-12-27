'use strict';
// All balances, counterparties, and receipts are simulated locally.
if (location.protocol === 'chrome-extension:') document.documentElement.classList.add('popup');
const $ = id => document.getElementById(id);
const screenEl = $('screen'), sheet = $('sheet'), nav = $('nav');
const paths = {
  bell:'<path d="M18 9a6 6 0 0 0-12 0c0 6-2.6 6-2.6 8h17.2C20.6 15 18 15 18 9ZM10 20.5a3 3 0 0 0 4 0"/>',
  settings:'<path d="m10 2-.55 2.1-2.15 1.2L5.2 4.7l-2.2 3.8L4.6 10v3.7L3 15.3l2.2 3.9 2.2-.6 2.1 1.2L10 22h4l.6-2.2 2.1-1.2 2.1.6 2.2-3.9-1.6-1.5v-3.7l1.6-1.6-2.2-3.8-2.1.6-2.1-1.2L14 2Z"/><circle cx="12" cy="12" r="3.4"/>',
  eye:'<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>',
  hide:'<path d="m3 3 18 18M9 5.5c7-2 12 4.5 13 6.5a16 16 0 0 1-3 4M5.5 7.5A18 18 0 0 0 2 12s4 9 14 6M10 10a3 3 0 0 0 4 4"/>',
  add:'<path d="M4 12h16M12 4v16"/>',
  send:'<path d="M5 19 19 5M6.5 5H19v12.5"/>',
  receive:'<path d="M5 19 19 5M17.5 19H5V6.5"/>',
  swap:'<path d="M3 8h17l-4-4M21 16H4l4 4"/>',
  arrow:'<path d="m9 6 6 6-6 6"/>',
  down:'<path d="m6 9 6 6 6-6"/>',
  up:'<path d="m4 16 6-6 4 4 7-8m-6 0h6v6"/>',
  bot:'<rect x="3.5" y="6.7" width="17" height="13.5" rx="4"/><path d="M12 6V3H9M1.3 12v3m21.4-3v3M9 12v3m6-3v3"/>',
  wallet:'<path d="M20 7V6a2 2 0 0 0-2.6-2L5 6.5a3 3 0 0 0-2.5 3v8a3 3 0 0 0 3 3h13a3 3 0 0 0 3-3V10a3 3 0 0 0-3-3H4.4"/><path d="M21 12h-5a2 2 0 1 0 0 4h5"/>',
  history:'<path d="M3 10a9 9 0 1 1 1 6M3 4v6h6M12 7v5l3 2"/>',
  income:'<rect x="3" y="11" width="4" height="9" rx="1"/><rect x="10" y="4" width="4" height="16" rx="1"/><rect x="17" y="8" width="4" height="12" rx="1"/>',
  close:'<path d="m6 6 12 12M6 18 18 6"/>',
  check:'<path d="m4 12 5 5L20 6"/>',
  copy:'<rect x="8" y="8" width="12" height="13" rx="2"/><path d="M15 6V3H3v12h3"/>',
  link:'<path d="m10 14 4-4m-6 1-3 3a4 4 0 1 0 6 6l3-3m-4-10 3-3a4 4 0 0 1 6 6l-3 3"/>',
  reset:'<path d="M3 4v6h6M3 10a9 9 0 1 1 2 8"/>',
  book:'<path d="M3 5a12 12 0 0 1 9 1 12 12 0 0 1 9-1v14a12 12 0 0 0-9 1 12 12 0 0 0-9-1zM12 6v14"/>'
};
function icon(name, size=21, stroke=1.85){
  return `<svg aria-hidden="true" viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="${stroke}" stroke-linecap="round" stroke-linejoin="round">${paths[name]}</svg>`;
}
function control(action,name,label,extra=''){
  return `<button class="icon ${extra}" data-act="${action}" aria-label="${label}">${icon(name)}</button>`;
}
const symbols = {
 KRW:`<g transform="rotate(33 20 20)"><circle cx="20" cy="20" r="8.4" fill="#df2849"/><path fill="#1859ac" d="M11.6 20a4.2 4.2 0 0 0 8.4 0 4.2 4.2 0 0 1 8.4 0 8.4 8.4 0 0 1-16.8 0"/><path stroke="#20212e" stroke-width="1.35" d="M5 16v8m2-8v8m2-8v8m22-8v3.5m0 1V24m2-8v3.5m0 1V24m2-8v3.5m0 1V24"/></g><g transform="rotate(-33 20 20)" stroke="#20212e" stroke-width="1.35"><path d="M5 16v8m2-8v3.5m0 1V24m2-8v8m22-8v3.5m0 1V24m2-8v8m2-8v3.5m0 1V24"/></g>`,
 USD:`<rect width="40" height="40" fill="#e64c58"/>`+Array.from({length:6},(_,i)=>`<rect y="${(1+2*i)*40/13}" width="40" height="3.09" fill="white"/>`).join('')+
  '<rect width="21" height="21.54" fill="#30549d"/>'+Array.from({length:30},(_,i)=>`<circle cx="${i%5*3.7+2.7}" cy="${Math.floor(i/5)*3.4+2.25}" fill="white" r=".86"/>`).join(''),
 USDC:'<circle cx="20" cy="20" r="20" fill="#2775ca"/><g stroke="white" stroke-width="2.1" stroke-linecap="round" fill="none"><path d="M15 7.5a13.4 13.4 0 0 0 0 25M25 7.5a13.4 13.4 0 0 1 0 25M25 15.5c-1.4-4.7-9.7-4.5-9.7.7 0 5.2 9.7 2.1 9.7 7.5 0 4.6-8.6 5.2-10 .2m5-14v2.5m0 15.3v2.5"/></g>'
};
function coin(code){return `<span class="money-icon"><svg viewBox="0 0 40 40" width="40" height="40" aria-hidden="true">${symbols[code]}</svg></span>`}
const assets = {KRW:'대한민국 원',USD:'미국 달러',USDC:'USD Coin'};
const rates = {KRW:1,USD:1360,USDC:1360};
const tabs = {wallet:'지갑', bot:'에이전트', history:'활동',income:'수익'};
const labels = {add:'충전', send:'보내기', receive:'받기', swap:'환전'};
const filters = ['전체','수익','지출','자산 이동'];
const accounts = ['GitHub','네이버 블로그','Reddit'];
const id = 'pbi-demo-4826';
const storeKey = 'pbi.design.1';
function initialState(){
 return {
  funds:{KRW:845000,USD:250,USDC:75},
  agents:[
   {name:'리서치 에이전트',tone:'',used:5400,limit:15000,enabled:true},
   {name:'코딩 에이전트',tone:'blue',used:2150,limit:10000,enabled:true},
   {name:'번역 에이전트',tone:'gold',used:700,limit:5000,enabled:true}
  ],
  items:[
   ['GitHub 문서 수익',8750,'10:24',0],['리서치 에이전트',-5400,'10:12',0],
   ['네이버 블로그 수익',7800,'09:48',1],['코딩 에이전트',-2150,'09:23',1],
   ['Reddit 댓글 수익',4180,'09:03',2],['번역 에이전트',-700,'08:56',2]
  ].map(([name,value,time,index])=>({name,value,time,index,asset:'KRW',type:value>0?1:2})),
  visible:true, unit:'KRW', unread:true
 };
}
let state=initialState();
try {state=JSON.parse(localStorage.getItem(storeKey))||state}catch{}
let current='wallet', filter=0, selected='KRW', draft, timer;
const sum=(list,key)=>list.reduce((n,item)=>n+item[key],0);
const format=(x,d=0)=>x.toLocaleString('en-US',{minimumFractionDigits:d,maximumFractionDigits:d});
const amount=(x,c='KRW')=> c==='KRW'?'₩\u2009'+format(x):c==='USD'?'$'+format(x,2):format(x,2)+' USDC';
const show=x=>state.visible?x:'••••••';
const money=(x,c='KRW')=>show(amount(x*rates[c]/rates[state.unit],state.unit));
const face=(name,tone='')=>`<span class="face ${tone}">${icon(name,20)}</span>`;
const chevron=()=>`<span class="hint">${icon('arrow',15)}</span>`;
const pair=(key,val)=>`<div class="kv row"><span>${key}</span><b>${val}</b></div>`;
const escapeText=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const sign=n=>n<0?'−':'+';
const earnings=()=>state.items.filter(i=>i.type===1);
const spent=()=>sum(state.agents,'used');
const budget=()=>sum(state.agents,'limit');
const meter=(used,limit)=>`<span class="track"><i data-fill="${100*used/(limit||1)}"></i></span>`;
function fillMeters(){
 for (const bar of document.querySelectorAll('[data-fill]')) bar.style.setProperty('--used',Math.min(100,bar.dataset.fill)+'%');
}
function notify(msg){
 clearTimeout(timer);$('toast').textContent=msg;$('toast').hidden=false;
 timer=setTimeout(()=>$('toast').hidden=true,2200);
}
function save(){
 try {localStorage.setItem(storeKey,JSON.stringify(state));return true}
 catch {notify('이 창에서만 변경사항이 유지돼요.');return false}
}
function home(){
 const total=Object.entries(state.funds).reduce((v,[c,n])=>v+n*rates[c],0);
 const net=sum(earnings(),'value')-spent();
 return `<div class="home">
  <header class="hero">
   <div class="bar row space">
    <div class="line brand"><img src="logo.svg" alt="">Agent Wallet</div>
    <div class="line tight">${control('bell','bell','알림',state.unread?'dot':'')}${control('settings','settings','설정')}</div>
   </div>
   <img class="bot" src="mascot.svg" alt="">
   <div class="hero-copy">
    <div class="label">총 자산<button class="icon" data-act="hide" aria-label="금액 ${state.visible?'숨기기':'표시'}">${icon(state.visible?'eye':'hide',16)}</button></div>
    <div class="big">${money(total)}</div>
    <div class="gain line">오늘 순수익 <strong>${show(sign(net)+amount(Math.abs(net)/rates[state.unit],state.unit))}</strong></div>
   </div>
  </header>
  <div class="deck">
   <div class="actions">${Object.entries(labels).map(([key,label])=>`<button data-act="${key}"><span class="key">${icon(key,24,2.15)}</span>${label}</button>`).join('')}</div>
   <button class="budget" data-act="tab-bot">
    <span class="row"><span class="label">${icon('bot',18)} 에이전트 일일 예산</span>
    <span class="line tight"><b>${money(spent())}</b><small>/ ${money(budget())}</small>${chevron()}</span></span>
    ${meter(spent(),budget())}
   </button>
   <section class="assets space">
    <div class="section row"><h2>보유 자산</h2><button class="unit line" data-act="unit" aria-label="표시 통화 ${state.unit}">${state.unit}${icon('down',14)}</button></div>
    ${Object.keys(assets).map(c=>`<button class="select-row line" data-act="asset-${c}">${coin(c)}
     <span class="txt"><b>${assets[c]}</b><small>${c}</small></span>
     <span class="amt"><b>${money(state.funds[c],c)}</b><small>${show(format(state.funds[c],c==='KRW'?0:2)+' '+c)}</small></span></button>`).join('')}
   </section>
  </div></div>`;
}
function rows(items){
 return items.map(i=>`<button class="select-row line" data-act="item-${state.items.indexOf(i)}">
  ${face(i.type===1?'receive':i.type===2?'bot':i.action,i.type===1?'green':i.type===2?state.agents[i.index].tone:'blue')}
  <span class="txt"><b>${escapeText(i.name)}</b><small>${i.time} · ${filters[i.type]}</small></span>
  <span class="amt ${i.type===1?'pos':''}"><b>${show(sign(i.value)+amount(Math.abs(i.value),i.asset))}</b></span>
 </button>`).join('')||'<p class="notice">아직 해당 거래가 없어요.</p>';
}
function subpage(){
 let html=`<section class="page"><div class="bar row"><h1>${tabs[current]}</h1>${control('settings','settings','설정')}</div>`;
 if(current==='bot'){
  html+=`<section class="panel"><h3>오늘 남은 예산</h3><div class="value">${money(budget()-spent())}</div>
   <small>총 ${money(budget())} 중 ${money(spent())} 사용</small>${meter(spent(),budget())}</section>
   <h2>연결된 에이전트</h2><div class="section-list">${state.agents.map((a,i)=>`<button class="line select-row" data-act="agent-${i}">
    ${face('bot',a.tone)}<span class="txt"><b>${a.name}</b><small>${money(a.used)} / ${money(a.limit)}</small></span>
    <span class="pill">${a.enabled?'활성':'일시정지'}</span>${chevron()}</button>`).join('')}</div>
   <p class="notice">에이전트를 선택해 하루 한도와 결제 권한을 조정하세요. 데모에서는 오늘의 샘플 지출이 유지됩니다.</p>`;
 }else if(current==='history'){
  html+=`<div class="segment">${filters.map((f,i)=>`<button data-act="filter-${i}" aria-pressed="${filter===i}">${f}</button>`).join('')}</div>
   <div class="section-list">${rows(state.items.filter(i=>!filter||i.type===filter))}</div>`;
 }else{
  html+=`<section class="panel"><h3>오늘의 정보 수익</h3><div class="value">${money(sum(earnings(),'value'))}</div>
   <small>읽기 지출 ${money(spent())} · 순수익 ${money(sum(earnings(),'value')-spent())}</small></section>
   <div class="row"><h2>플랫폼별 수익</h2></div>
   <div class="section-list">${accounts.map((site,n)=>`<button class="select-row line" data-act="source-${n}">${face('book',['','green','gold'][n])}
   <span class="txt"><b>${site}</b><small>연동 계정 · 데모</small></span><b>${money(sum(earnings().filter(i=>i.index===n),'value'))}</b>${chevron()}</button>`).join('')}</div>
   <p class="notice">작성자 계정에 귀속된 수익입니다. 원화 잔액에 반영되어 있어요.</p>`;
 }
 return html+'</section>';
}
function draw(){
 screenEl.innerHTML=current==='wallet'?home():subpage();
 nav.innerHTML=Object.entries(tabs).map(([key,label])=>`<button class="tab" data-act="tab-${key}" ${key===current?'aria-current="page"':''}>${icon(key,23)}${label}</button>`).join('');
 fillMeters();
}
draw();

function openSheet(title,html) {
  $('toast').hidden=true;
  sheet.innerHTML=`<div class="head row"><h2 id="sheet-title">${title}</h2>${control('close','close','닫기')}</div>`+html;
  if(!sheet.open) sheet.show();
  screenEl.inert=nav.inert=true;
  sheet.scrollTop=0;
  sheet.querySelector('button').focus({preventScroll:true});
  fillMeters();
}
function closeSheet() {
  screenEl.inert=nav.inert=false;
  sheet.close();draft=null;
}
function submit(label,action){
 return `<button class="submit" ${action?'type="button" data-act="'+action+'"':'type="submit"'}>${label}</button>`;
}
function choices(value,except=''){
 return Object.keys(assets).filter(c=>c!==except).map(c=>`<option value="${c}" ${value===c?'selected':''}>${assets[c]} (${c})</option>`).join('');
}
function form(action){
 const swap=action==='swap',send=action==='send';
 const asset=draft?.asset||selected;
 openSheet(labels[action],`<form id="transaction">
   ${send?`<label for="to" class="field">받는 지갑 ID</label><input class="control" id="to" placeholder="예: pbi-demo-1234" maxlength="24" required autocomplete="off">`:''}
   <label class="field" for="asset">${swap?'보내는 통화':'자산'}</label>
   <select class="control" id="asset">${choices(asset)}</select>
   <label class="field" for="value">금액</label>
   <input class="control" id="value" type="number" inputmode="decimal" required placeholder="0">
   <div class="note" id="available"></div>
   ${swap?`<label class="field" for="target">받는 통화</label><select class="control" id="target">${choices(draft?.target,asset)}</select><div class="note" id="converted"></div>`:''}
   <p class="notice">디자인 데모입니다. 가상 잔액만 변경됩니다.</p>
   ${submit('다음')}
  </form>`);
 if(draft){
  if(send)$('to').value=draft.to;
  $('value').value=draft.value;
 }
 const field=$('value');
 function update(){
   const c=$('asset').value,dest=$('target')?.value;
   field.min=field.step=c==='KRW'?'1':'0.01';
   field.max=action==='add'?String(999999999/rates[c]):String(state.funds[c]);
   $('available').textContent='보유 잔액  '+amount(state.funds[c],c);
   field.setCustomValidity('');
   if(dest){
    const result=convert(Number(field.value),c,dest);
    $('converted').textContent='받을 금액 '+amount(result,dest)+'  ·  고정 모의 환율';
    if(result<=0)field.setCustomValidity('환전 후 금액이 너무 작아요.');
   }
 }
 $('asset').onchange=()=>{
   if(swap)$('target').innerHTML=choices($('target').value,$('asset').value);
   update();
 };
 if(swap)$('target').onchange=update;
 if(send)$('to').oninput=()=>$('to').setCustomValidity('');
 field.oninput=update;
 update();
 $('transaction').onsubmit=e=>{
   e.preventDefault();
   const to=$('to')?.value.trim();
   if(send && (!/^pbi-demo-[a-z0-9]{4,12}$/.test(to)||to===id)){
     $('to').setCustomValidity('다른 데모 지갑 ID를 입력하세요. 예: pbi-demo-1234');
     $('to').reportValidity();return;
   }
   draft={action,asset:$('asset').value,value:field.valueAsNumber,target:$('target')?.value,to};
   if(swap)draft.received=convert(draft.value,draft.asset,draft.target);
   const d=draft;
   openSheet(labels[action]+' 확인',`<div class="centered">${coin(d.asset)}<b class="index">${amount(d.value,d.asset)}</b></div>
   <div class="kv-box">
     ${pair('유형', '가상 '+labels[action])}
     ${send?pair('받는 지갑',escapeText(to)):''}
     ${swap?pair('받을 금액',amount(d.received,d.target)):''}
     ${pair('거래 후 '+d.asset+' 잔액',amount(state.funds[d.asset]+(action==='add'?1:-1)*d.value,d.asset))}
   </div>
   <p class="notice">가상 거래로 실제 돈이 이동하지 않아요.</p>
   ${submit('가상 '+labels[action]+' 확정','commit')}<button class="secondary" data-act="edit">수정</button>`);
 };
}
function convert(value,source,target){
 return Number((value*rates[source]/rates[target]).toFixed(target==='KRW'?0:2));
}
function commit(){
 if(!draft)return;
 const d=draft;
 const delta=d.action==='add'?d.value:-d.value;
 if(!Number.isFinite(delta)||state.funds[d.asset]+delta<0)return;
 state.funds[d.asset]=Number((state.funds[d.asset]+delta).toFixed(2));
 if(d.target)state.funds[d.target]=Number((state.funds[d.target]+d.received).toFixed(2));
 state.items.unshift({...d,type:3,name:d.action==='swap'?d.asset+' → '+d.target+' 환전':labels[d.action],value:delta,
  time:new Date().toLocaleString('ko-KR',{month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit'})});
 state.unread=true;
 closeSheet();save();draw();notify('가상 거래가 완료됐어요.');
}
function agent(i){
 const a=state.agents[i];
 openSheet(a.name,`<form id="agentForm">
  <div class="row"><h3>결제 권한</h3><button type="button" role="switch" aria-label="결제 권한" aria-checked="${a.enabled}" id="permission" class="toggle ${a.enabled?'on':''}"></button></div>
  <label for="budget" class="field">일일 한도 (KRW)</label>
  <input id="budget" class="control" type="number" inputmode="numeric" required min="${a.used}" max="10000000" step="1" value="${a.limit}">
  <p class="note">오늘 사용한 ${amount(a.used)} 이상으로 설정해 주세요.</p>
  <div class="kv-box">${pair('오늘 사용',amount(a.used))}${pair('남은 예산','<output id="left"></output>')}</div>
  ${submit('저장')}</form>`);
 const toggle=$('permission');
 const update=()=>$('left').textContent=amount(Math.max(0,Number($('budget').value)-a.used));
 $('budget').oninput=update;update();
 toggle.onclick=()=>toggle.setAttribute('aria-checked',String(toggle.classList.toggle('on')));
 $('agentForm').onsubmit=e=>{
  e.preventDefault();
  a.enabled=toggle.classList.contains('on');a.limit=$('budget').valueAsNumber;
  closeSheet();save();draw();notify('에이전트 설정을 저장했어요.');
 };
}
function settings(){
 openSheet('설정',`<section class="panel"><h3>Agent Wallet <span class="pill">데모</span></h3><div class="note">${id}</div></section>
 <section class="section-list">
  <button class="select-row line" data-act="unit">${face('swap')}<span class="txt"><b>표시 통화</b></span>${state.unit}${chevron()}</button>
  <button class="select-row line" data-act="privacy" role="switch" aria-checked="${!state.visible}">${face('hide')}<span class="txt"><b>목록에서 금액 숨기기</b></span><span class="toggle ${state.visible?'':'on'}"></span></button>
  <button class="select-row line" data-act="accounts">${face('link')}<span class="txt"><b>연동 계정</b></span>3개${chevron()}</button>
  <button class="select-row line" data-act="reset">${face('reset','gold')}<span class="txt"><b>데모 초기화</b></span>${chevron()}</button>
 </section><p class="notice">로컬 디자인 데모 · v0.1<br>표시 잔액과 거래는 모두 가상입니다. 모의 환율은 1 USD = 1 USDC = 1,360원으로 고정됩니다.</p>`);
}
function receipt(index){
 const i=state.items[index];
 openSheet('활동 상세',`<div class="centered">${face(i.action|| (i.type===1?'receive':'bot'))}
 <div class="index">${sign(i.value)+amount(Math.abs(i.value),i.asset)}</div><p>${escapeText(i.name)}</p></div>
 <div class="kv-box">${pair('상태','완료 · 데모')}${pair('시간',i.time)}${pair('거래 유형',filters[i.type])}
 ${i.type!==3?pair('플랫폼',accounts[i.index]):''}
 ${i.to?pair('받는 지갑',escapeText(i.to)):''}
 ${i.target?pair('받은 금액',amount(i.received,i.target)):''}
 </div>${submit('확인','close')}`);
}
function handle(action){
 const [op,val]=action.split('-');
 if(op==='tab'){
   current=val;filter=0;screenEl.scrollTop=0;draw();return;
 }
 if(['add','send','swap'].includes(op)){selected=val||'KRW';draft=null;form(op);return}
 switch(op){
 case 'close':closeSheet();break;
 case 'edit':form(draft.action);break;
 case 'commit':commit();break;
 case 'agent':agent(+val);break;
 case 'filter':filter=+val;draw();break;
 case 'item':receipt(+val);break;
 case 'source':openSheet(accounts[val]+' 수익',`<div class="section-list">${rows(earnings().filter(x=>x.index===+val))}</div><p class="notice">이 계정에 연결된 가상 지급 내역이에요.</p>`);break;
 case 'accounts':openSheet('연동 계정',accounts.map((a,i)=>`<button data-act="source-${i}" class="line select-row">${face('link')}<span class="txt"><b>${a}</b><small>연동됨 · 데모</small></span>수익 보기 ${chevron()}</button>`).join(''));break;
 case 'hide':case 'privacy':
  state.visible=!state.visible;save();draw();if(op==='privacy')settings();break;
 case 'settings':settings();break;
 case 'reset':openSheet('데모 초기화',`<p>가상 거래와 예산 설정을 처음 상태로 되돌릴까요?</p>${submit('초기화','clear')}`);break;
 case 'clear':state=initialState();closeSheet();save();handle('tab-wallet');notify('데모를 초기화했어요.');break;
 case 'unit':openSheet('표시 통화',['KRW','USD'].map(c=>`<button class="select-row line" data-act="set-${c}">${coin(c)}<span class="txt"><b>${assets[c]} (${c})</b></span>${state.unit===c?icon('check'):''}</button>`).join('')+'<p class="notice">표시 기준만 변경하며 잔액은 그대로 유지됩니다.</p>');break;
 case 'set':state.unit=val;save();closeSheet();draw();break;
 case 'receive':openSheet('받기',`<div class="centered"><img width="60" src="logo.svg" alt=""><div class="index">${id}</div><p class="note">내 데모 지갑 ID</p></div>
 <p class="notice">실제 자금을 받을 수 없는 가상 지갑입니다. 연결된 계정의 정보 수익은 수익 탭에서 확인하세요.</p>${submit('지갑 ID 복사','copy')}`);break;
 case 'copy':Promise.resolve().then(()=>navigator.clipboard.writeText(id)).then(()=>{closeSheet();notify('지갑 ID를 복사했어요.')}).catch(()=>{openSheet('받기',`<p>아래 ID를 직접 복사해 주세요.</p><input readonly class="control" value="${id}">`)});break;
 case 'bell':state.unread=false;save();draw();openSheet('알림','<p class="hint">최근 지갑 활동</p><div class="section-list">'+rows(state.items.slice(0,4))+'</div>'+submit('확인','close'));break;
 case 'asset':openSheet(assets[val],`<div class="centered">${coin(val)}<div class="index">${amount(state.funds[val],val)}</div><p class="note">${val} · 가상 잔액</p></div>
  <div class="kv-box">${pair('원화 환산',amount(state.funds[val]*rates[val]))}${pair('모의 기준가',amount(rates[val]))}</div>
  ${submit('충전','add-'+val)}<button class="secondary" data-act="swap-${val}">환전</button>`);break;
 }
}
$('wallet').addEventListener('click',e=>{
 if(sheet.open&&!sheet.contains(e.target)){closeSheet();return}
 const button=e.target.closest('[data-act]');
 if(button)handle(button.dataset.act);
});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&sheet.open){e.preventDefault();closeSheet()}});
