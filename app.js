/* ===== MUSE DE YOU · 공통 스크립트 ===== */
const $ = id => document.getElementById(id);
const won = n => '₩' + n.toLocaleString('ko-KR');
const esc = s => String(s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const store = {
  get(k, d){ try{ const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; }catch(e){ return d; } },
  set(k, v){ try{ localStorage.setItem(k, JSON.stringify(v)); }catch(e){} }
};

/* ---- 상품 ---- */
const OPTIONS = [
  {id:'main',  name:'드리밍 쿠션 본품',  desc:'본품 15g + 퍼프 1개',            price:38000},
  {id:'set',   name:'본품 + 리필 세트',   desc:'본품 15g + 리필 15g + 퍼프 2개', price:54000, tag:'BEST'},
  {id:'refill',name:'리필 단품',          desc:'리필 15g + 퍼프 1개',            price:22000}
];
const SHADES = [{n:'17 Pearl',c:'#fcf1f6'},{n:'21 Petal',c:'#f7e5ee'},{n:'23 Silk',c:'#f1dae6'}];
const CODES = {MUSE10:{rate:.10,label:'인스타그램 10%'}, SHORTS10:{rate:.10,label:'숏츠 10%'}, YUI15:{rate:.15,label:'크리에이터 15%'}, APP3000:{won:3000,label:'앱 쿠폰'}, HEART10:{rate:.10,label:'하트 게임 10%'}, HEART15:{rate:.15,label:'하트 게임 15%'}, HEART20:{rate:.20,label:'하트 게임 20%'}};
const RIBBON_PRICE = 3000;

/* ---- 장바구니 (모든 페이지 공유) ---- */
let cart = store.get('mdy_cart', []);
function saveCart(){ store.set('mdy_cart', cart); const c = $('cartCount'); if(c) c.textContent = cart.reduce((a,b)=>a+b.qty,0); }
function addItem(optId, shadeName, n){
  const o = OPTIONS.find(x=>x.id===optId), key = optId+'|'+shadeName, f = cart.find(c=>c.key===key);
  if(f) f.qty = Math.min(9, f.qty + n); else cart.push({key, id:optId, name:o.name, shade:shadeName, price:o.price, qty:n});
  saveCart();
}
const subtotal = () => cart.reduce((a,c)=>a+c.price*c.qty,0);
const shipping = s => (s===0||s>=30000) ? 0 : 3000;
function quickBuy(){ addItem('set','21 Petal',1); location.href = 'checkout.html'; }

/* ---- 상세페이지 옵션 ---- */
let sel = OPTIONS[1], shade = SHADES[1], qty = 1;
function renderOpts(){
  if(!$('opts')) return;
  $('opts').innerHTML = OPTIONS.map(o=>`<div class="opt ${o===sel?'on':''}" onclick="pick('${o.id}')">
      <div><strong>${o.name}</strong>${o.tag?`<em>${o.tag}</em>`:''}<small>${o.desc}</small></div>
      <div class="pr">${won(o.price)}</div></div>`).join('');
  $('shades').innerHTML = SHADES.map((s,i)=>`<div class="shade ${s===shade?'on':''}" onclick="pickShade(${i})"><i style="background:${s.c}"></i>${s.n}</div>`).join('');
  if($('barPrice')) $('barPrice').textContent = won(sel.price * qty);
  if($('barName')) $('barName').textContent = sel.name + ' · ' + shade.n;
}
function pick(id){ sel = OPTIONS.find(o=>o.id===id); renderOpts(); }
function pickShade(i){ shade = SHADES[i]; renderOpts(); }
function chQty(d){ qty = Math.max(1, Math.min(9, qty+d)); $('qty').textContent = qty; renderOpts(); }
function addCart(){ addItem(sel.id, shade.n, qty); toast('쇼핑백에 담았어요 · <a href="checkout.html">결제하기 →</a>'); }
function buyNow(){ addItem(sel.id, shade.n, qty); location.href = 'checkout.html'; }

/* ---- 네임 리본 ---- */
const cleanName = v => v.replace(/[^A-Za-z .'-]/g,'').slice(0,12);
function bindName(input, onChange){
  if(!input) return;
  input.addEventListener('input', e=>{ const v = cleanName(e.target.value); if(v!==e.target.value) e.target.value = v; onChange && onChange(v); });
}
function giftOrder(){
  const name = ($('giftNamePreview') && $('giftNamePreview').value.trim()) || '';
  store.set('mdy_ribbon', {on:true, name});
  if(!cart.length) addItem('set','21 Petal',1);
  location.href = 'checkout.html';
}

/* ---- 결제 페이지 ---- */
function renderCheckout(){
  const box = $('coItems'); if(!box) return;
  if(!cart.length){
    box.innerHTML = `<div class="coempty">쇼핑백이 비어 있어요.<div class="btnrow" style="justify-content:center;margin-top:16px">
      <button class="btn" onclick="addItem('set','21 Petal',1);renderCheckout()">베스트 세트 담기</button><a class="btn line" href="shop.html">상품 보러가기</a></div></div>`;
  } else {
    box.innerHTML = cart.map((c,i)=>`<div class="coitem"><img src="cushion.jpg" alt="">
      <div class="nm">${c.name}<small>${c.shade}</small><button class="rm" onclick="rmItem(${i})">삭제</button></div>
      <div class="qty"><button type="button" onclick="setQty(${i},-1)" aria-label="빼기">−</button><span>${c.qty}</span><button type="button" onclick="setQty(${i},1)" aria-label="더하기">+</button></div>
      <div class="pp">${won(c.price*c.qty)}</div></div>`).join('');
  }
  renderSum();
}
function setQty(i,d){ cart[i].qty = Math.max(1, Math.min(9, cart[i].qty+d)); saveCart(); renderCheckout(); }
function rmItem(i){ cart.splice(i,1); saveCart(); renderCheckout(); }
function calc(){
  const s = subtotal(), c = CODES[(($('codeInput')||{}).value||'').trim().toUpperCase()];
  let dc = 0; if(c) dc = c.rate ? Math.round(s*c.rate/10)*10 : Math.min(c.won, s);
  const sh = shipping(s), gw = ($('giftOn') && $('giftOn').checked && s) ? RIBBON_PRICE : 0;
  return {s, dc, sh, gw, total: Math.max(0, s-dc+sh+gw), c};
}
function renderSum(){
  if(!$('coSum')) return;
  const k = calc();
  $('coSum').innerHTML = `<div class="r"><span>상품 금액</span><span>${won(k.s)}</span></div>
    <div class="r"><span>할인${k.c?' · '+k.c.label:''}</span><span>${k.dc?'−'+won(k.dc):'-'}</span></div>
    <div class="r"><span>배송비</span><span>${k.s?(k.sh?won(k.sh):'무료'):'-'}</span></div>
    ${k.gw?`<div class="r"><span>네임 리본 서비스</span><span>+${won(k.gw)}</span></div>`:''}
    <div class="r tot"><span>최종 결제 금액</span><span>${won(k.total)}</span></div>`;
  if($('payBtn')) $('payBtn').textContent = k.s ? `${won(k.total)} 결제하기` : '상품을 먼저 담아주세요';
}
function placeOrder(e){
  e.preventDefault();
  if(!cart.length){ toast('쇼핑백이 비어 있어요'); return; }
  const f = new FormData(e.target), k = calc(), d = new Date(), due = new Date(d.getTime()+86400000);
  const p2 = n => String(n).padStart(2,'0');
  const order = {
    no: 'MDY' + d.getFullYear() + p2(d.getMonth()+1) + p2(d.getDate()) + '-' + Math.floor(1000+Math.random()*9000),
    name: f.get('name'), payer: f.get('payer') || f.get('name'), addr: f.get('addr'), phone: f.get('phone'),
    total: k.total, items: cart.map(c=>`${c.name} · ${c.shade} × ${c.qty}`),
    ribbon: k.gw ? (f.get('giftName')||'') : '', msg: f.get('giftMsg')||'',
    due: `${due.getMonth()+1}월 ${due.getDate()}일 ${p2(due.getHours())}:${p2(due.getMinutes())}`, paid:false
  };
  store.set('mdy_last_order', order);
  cart = []; saveCart(); store.set('mdy_ribbon', null);
  showOrder(order);
}
function showOrder(o){
  $('coMain').style.display = 'none'; $('coDone').style.display = 'block';
  $('coDone').innerHTML = `
    <div class="done">
      <div class="badge"><svg viewBox="0 0 24 24">${o.paid?'<path d="M5 12.5l4.5 4.5L19 7.5"/>':'<rect x="3" y="6" width="18" height="13" rx="2"/><path d="M3 10h18M7 15h3"/>'}</svg></div>
      <h2>${o.paid?'결제가 완료되었어요':'주문이 접수되었어요'}</h2>
      <p style="color:var(--sub)">${o.paid?esc(o.name)+'님, 입금이 확인되었어요. 예쁘게 포장해서 보내드릴게요 💗':esc(o.name)+'님, 아래 계좌로 입금하시면 결제가 완료돼요.'}</p>
      <div class="track"><span class="on">01 주문 접수</span><span class="${o.paid?'on':''}">02 입금 확인</span><span>03 포장 중</span><span>04 배송 출발</span></div>
      ${o.paid?'':`<div class="acct">
        <div class="bk">MUSE BANK · 뮤즈은행 (예시 계좌)</div>
        <div class="no">1030-2025-1727</div>
        <div class="hd">예금주 (주)뮤즈드유</div>
        <button onclick="copyAcct()">계좌번호 복사</button>
      </div>`}
      <div class="info">
        <div class="r"><span>주문번호</span><span class="lora">${o.no}</span></div>
        <div class="r"><span>${o.paid?'결제 금액':'입금하실 금액'}</span><b style="font-weight:500">${won(o.total)}</b></div>
        ${o.paid?'':`<div class="r"><span>입금자명</span><span>${esc(o.payer)}</span></div><div class="r"><span>입금 기한</span><span>${o.due}까지</span></div>`}
        <div class="r"><span>주문 상품</span><span style="text-align:right">${o.items.map(esc).join('<br>')}</span></div>
        ${o.ribbon?`<div class="r"><span>네임 리본</span><span style="text-align:right">“${esc(o.ribbon)}”${o.msg?'<br><span style="color:var(--muted)">카드: '+esc(o.msg)+'</span>':''}</span></div>`:''}
        <div class="r"><span>배송지</span><span style="text-align:right;max-width:62%">${esc(o.addr)}</span></div>
      </div>
      ${o.paid?`<div class="btnrow" style="justify-content:center;margin-top:26px"><a class="btn" href="index.html">홈으로</a><a class="btn line" href="shop.html">계속 쇼핑하기</a></div>`
      :`<button class="btn" style="margin-top:24px;padding:16px 40px" onclick="confirmPay()">입금 완료했어요</button>
        <p class="note">· 입금자명과 금액이 같아야 자동으로 확인돼요.<br>· 기한 안에 입금하지 않으면 주문이 자동 취소돼요.<br>· 수업 과제용 가상 결제예요. 실제로 입금하지 마세요.</p>`}
    </div>`;
  scrollTo({top:0, behavior:'smooth'});
}
function confirmPay(){
  const o = store.get('mdy_last_order', null); if(!o) return;
  o.paid = true; store.set('mdy_last_order', o); showOrder(o); toast('결제가 완료되었어요');
}
function copyAcct(){
  const t = '뮤즈은행 1030-2025-1727 (주)뮤즈드유';
  (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(()=>toast('계좌번호를 복사했어요'), ()=>toast(t));
}
function initCheckout(){
  if(!$('orderForm')) return;
  const pre = (()=>{ try{ return sessionStorage.getItem('mdy_code'); }catch(e){ return null; } })();
  if(pre) $('codeInput').value = pre;
  const rb = store.get('mdy_ribbon', null);
  const sync = ()=>{ $('giftMore').classList.toggle('show', $('giftOn').checked); $('giftName').required = $('giftOn').checked; renderSum(); };
  if(rb && rb.on){ $('giftOn').checked = true; if(rb.name) $('giftName').value = rb.name; }
  $('giftOn').addEventListener('change', sync); sync();
  bindName($('giftName'));
  $('codeInput').addEventListener('input', renderSum);
  document.querySelectorAll('.paym input').forEach(r=>r.addEventListener('change',()=>{
    document.querySelectorAll('.paym label').forEach(l=>l.classList.toggle('on', l.querySelector('input').checked));
  }));
  renderCheckout();
}

/* ---- 유입 경로 배너 (모든 페이지) ---- */
const ROUTES = {
  instagram:{msg:'인스타그램에서 오셨군요! 첫 구매 <b>10% 할인 코드 MUSE10</b>이 결제할 때 자동으로 들어가요', code:'MUSE10'},
  shorts:{msg:'유이의 GRWM 숏츠 보고 오셨군요! <b>시청자 10% 코드 SHORTS10</b>이 자동으로 들어가요', code:'SHORTS10'},
  influencer:{msg:'크리에이터 추천으로 오셨군요! <b>15% 코드 YUI15</b>이 자동으로 들어가요', code:'YUI15'},
  qr:{msg:'QR로 오신 분께만! <b>하트 게임</b>에서 이기면 할인 쿠폰을 드려요 · <a href="event.html" style="color:#c0477a;font-weight:500;text-decoration:underline">게임하러 가기 →</a>', code:null}
};
function initRoute(){
  const from = new URLSearchParams(location.search).get('from');
  if(!ROUTES[from] || !$('welcome')) return;
  $('welcomeText').innerHTML = ROUTES[from].msg; $('welcome').style.display = 'block'; document.body.classList.add('has-banner');
  const fit = ()=> document.body.style.setProperty('--bh', $('welcome').offsetHeight + 'px'); fit(); addEventListener('resize', fit);
  try{ if(ROUTES[from].code) sessionStorage.setItem('mdy_code', ROUTES[from].code); }catch(e){}
  if(from==='qr'){ try{ localStorage.setItem('mdy_qr','1'); }catch(e){} if(!/event\.html/.test(location.pathname)) showInvite(); }
}
function isQR(){ try{ return localStorage.getItem('mdy_qr')==='1' || new URLSearchParams(location.search).get('from')==='qr'; }catch(e){ return false; } }
function showInvite(){
  const d = document.createElement('div'); d.className = 'invite open'; d.id = 'invite';
  d.innerHTML = `<div class="box"><button class="x" onclick="this.closest('.invite').remove()" aria-label="닫기">×</button>
    <span class="pill">QR Special</span><h3>하트를 잡고 쿠폰 받기</h3>
    <p>QR로 들어오신 분께만 열리는 미니 게임이에요.<br>30초 동안 하트를 톡톡 잡아보세요!</p>
    <div class="btnrow" style="justify-content:center"><a class="btn" href="event.html">게임 시작하기</a><button class="btn line" onclick="this.closest('.invite').remove()">나중에</button></div></div>`;
  document.body.appendChild(d);
}
function closeBanner(){ $('welcome').style.display='none'; document.body.classList.remove('has-banner'); }

/* ---- 앱 설치 (PWA) ---- */
let deferred = null;
if('serviceWorker' in navigator){ navigator.serviceWorker.register('sw.js').catch(()=>{}); }
addEventListener('beforeinstallprompt', e => { e.preventDefault(); deferred = e; });
addEventListener('appinstalled', () => { toast('앱이 설치되었어요! 홈 화면을 확인해 보세요'); if($('installBtn')) $('installBtn').textContent='설치 완료'; });
function installApp(){
  if(deferred){ deferred.prompt(); deferred.userChoice.finally(()=>deferred=null); return; }
  const ios = /iphone|ipad|ipod/i.test(navigator.userAgent);
  toast(ios ? '사파리 공유 버튼 → ‘홈 화면에 추가’를 눌러주세요' : '주소창 오른쪽의 설치 아이콘을 눌러주세요');
  if($('installGuide')) $('installGuide').scrollIntoView({behavior:'smooth',block:'center'});
}

/* ---- 사진 크게 보기 ---- */
function initZoom(){
  const imgs = document.querySelectorAll('.zoomable'); if(!imgs.length) return;
  const lb = document.createElement('div'); lb.className = 'lightbox'; lb.id = 'lightbox';
  lb.innerHTML = '<button class="lbx" aria-label="닫기">×</button><img id="lbImg" alt="">';
  lb.onclick = closeLB; document.body.appendChild(lb);
  imgs.forEach(img=>img.addEventListener('click',()=>{ $('lbImg').src = img.src; $('lbImg').alt = img.alt; lb.classList.add('open'); document.body.style.overflow='hidden'; }));
  addEventListener('keydown', e=>{ if(e.key==='Escape') closeLB(); });
}
function closeLB(){ const lb = $('lightbox'); if(lb) lb.classList.remove('open'); document.body.style.overflow=''; }

/* ---- 기타 ---- */
let tt; function toast(m){ const t=$('toast'); if(!t) return; t.innerHTML=m; t.classList.add('show'); clearTimeout(tt); tt=setTimeout(()=>t.classList.remove('show'),3000); }
function initReveal(){
  if(!('IntersectionObserver' in window)){ document.querySelectorAll('.rv').forEach(e=>e.classList.add('show')); return; }
  const io = new IntersectionObserver(es=>es.forEach(e=>{ if(e.isIntersecting){ e.target.classList.add('show'); io.unobserve(e.target);} }),{threshold:.08});
  document.querySelectorAll('.rv').forEach(el=>io.observe(el));
}
document.addEventListener('DOMContentLoaded', ()=>{
  initRoute(); initReveal(); initZoom(); renderOpts(); saveCart(); initCheckout();
  bindName($('giftNamePreview'), v=>{ if($('ribbonName')) $('ribbonName').textContent = v.trim() || 'Youn woo'; });
  if($('installBtn') && matchMedia('(display-mode: standalone)').matches) $('installBtn').textContent='앱으로 보는 중이에요';
  const last = store.get('mdy_last_order', null);
  if($('coDone') && new URLSearchParams(location.search).get('order')==='last' && last) showOrder(last);
});

/* ===== QR 전용 하트 게임 (두더지 잡기) ===== */
const GAME_SEC = 30;
const HEART_SVG = (c1,c2,id)=>`<svg viewBox="0 0 100 92"><defs><radialGradient id="${id}" cx=".35" cy=".3" r=".9"><stop offset="0" stop-color="#fff"/><stop offset=".35" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></radialGradient></defs>
  <path d="M50 88 C20 66 4 50 4 28 C4 13 16 4 29 4 C39 4 46 10 50 18 C54 10 61 4 71 4 C84 4 96 13 96 28 C96 50 80 66 50 88Z" fill="url(#${id})" stroke="#fff" stroke-width="3"/>
  <ellipse cx="30" cy="24" rx="12" ry="7" fill="#fff" opacity=".6" transform="rotate(-25 30 24)"/></svg>`;
const BONUS_SVG = `<svg viewBox="0 0 100 92"><defs><radialGradient id="gb" cx=".35" cy=".3" r=".9"><stop offset="0" stop-color="#fff"/><stop offset=".45" stop-color="#fbe9f3"/><stop offset="1" stop-color="#e7c6d9"/></radialGradient></defs>
  <path d="M50 88 C20 66 4 50 4 28 C4 13 16 4 29 4 C39 4 46 10 50 18 C54 10 61 4 71 4 C84 4 96 13 96 28 C96 50 80 66 50 88Z" fill="url(#gb)" stroke="#d9a8c4" stroke-width="3"/>
  <image href="logo.png" x="24" y="16" width="52" height="56"/></svg>`;
const TRAP_SVG = `<svg viewBox="0 0 100 92"><defs><linearGradient id="gt" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d7d2d8"/><stop offset="1" stop-color="#9c93a0"/></linearGradient></defs>
  <path d="M50 88 C20 66 4 50 4 28 C4 13 16 4 29 4 C39 4 46 10 50 18 L42 34 L56 46 L44 62 L50 88Z" fill="url(#gt)" stroke="#fff" stroke-width="3"/>
  <path d="M50 18 C54 10 61 4 71 4 C84 4 96 13 96 28 C96 50 80 66 52 86 L58 62 L46 46 L60 34 Z" fill="url(#gt)" stroke="#fff" stroke-width="3" transform="translate(5 2)"/></svg>`;
const TIERS = [[40,'HEART20','20%'],[30,'HEART15','15%'],[20,'HEART10','10%']];
let G = null, muted = (()=>{ try{ return localStorage.getItem('mdy_mute')==='1'; }catch(e){ return false; } })();
let actx = null;
function sfx(kind){
  if(muted) return;
  try{
    actx = actx || new (window.AudioContext||window.webkitAudioContext)();
    const notes = kind==='bonus' ? [1047,1319,1568] : kind==='trap' ? [330,247] : kind==='win' ? [784,988,1175,1568] : [1175];
    notes.forEach((f,i)=>{
      const o = actx.createOscillator(), g = actx.createGain(), t = actx.currentTime + i*.07;
      o.type = kind==='trap' ? 'triangle' : 'sine'; o.frequency.value = f;
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.18, t+.01); g.gain.exponentialRampToValueAtTime(.001, t+.35);
      o.connect(g); g.connect(actx.destination); o.start(t); o.stop(t+.4);
    });
  }catch(e){}
}
function toggleMute(){ muted = !muted; try{ localStorage.setItem('mdy_mute', muted?'1':'0'); }catch(e){} $('muteBtn').textContent = muted ? '소리 켜기' : '소리 끄기'; }
const best = ()=> store.get('mdy_best', 0);
function initGame(){
  const root = $('gameRoot'); if(!root) return;
  if(!isQR()){ $('gameLock').style.display='block'; root.style.display='none'; return; }
  $('muteBtn').textContent = muted ? '소리 켜기' : '소리 끄기';
  $('best').textContent = best();
  const board = $('board'); board.innerHTML = '';
  for(let i=0;i<9;i++){
    const h = document.createElement('div'); h.className='hole'; h.dataset.i=i;
    h.innerHTML = '<div class="pop"></div>';
    h.addEventListener('pointerdown', e=>{ e.preventDefault(); whack(h); });
    board.appendChild(h);
  }
  showStart();
}
function showStart(){
  $('gover').innerHTML = `<span class="pill">QR Special</span><h3>Catch the Hearts</h3>
    <p>30초 동안 튀어나오는 하트를 톡톡 잡아주세요. 10초마다 더 빨라져요!</p>
    <div class="rules"><span>💗 하트 +1</span><span>MDY 하트 +3</span><span>깨진 하트 −3</span><span>3연속 콤보부터 +2</span></div>
    <div class="rules" style="margin-top:6px"><span>20점 10%</span><span>30점 15%</span><span>40점 20% 쿠폰</span></div>
    <button class="btn" style="margin-top:14px;padding:15px 44px" onclick="startGame()">게임 시작</button>`;
  $('gover').style.display='flex';
}
function level(){ const el = GAME_SEC*1000 - Math.max(0, G.end - performance.now()); return Math.min(2, Math.floor(el/10000)); }
function startGame(){
  $('gover').style.display='none';
  G = {score:0, combo:0, end: performance.now()+GAME_SEC*1000, timers:[], on:true};
  $('score').textContent = 0; $('combo').textContent = ''; tick(); spawn();
}
function tick(){
  if(!G||!G.on) return;
  const left = Math.max(0, G.end - performance.now());
  $('timeLeft').textContent = Math.ceil(left/1000); $('tbarI').style.transform = `scaleX(${left/(GAME_SEC*1000)})`;
  $('lvl').textContent = 'Lv.' + (level()+1);
  if(left<=0) return endGame();
  requestAnimationFrame(tick);
}
function spawn(){
  if(!G||!G.on) return;
  const lv = level();
  const holes = [...document.querySelectorAll('.hole:not(.up)')];
  if(holes.length){
    const h = holes[Math.floor(Math.random()*holes.length)];
    const r = Math.random(), kind = r < .14 ? 'bonus' : (r < .14 + .10 + lv*.04 ? 'trap' : 'heart');
    h.dataset.k = kind;
    const id = 'g'+Math.random().toString(36).slice(2,7);
    h.querySelector('.pop').innerHTML = kind==='bonus' ? BONUS_SVG : kind==='trap' ? TRAP_SVG : HEART_SVG('#f8b9d6','#e2689f',id);
    h.classList.remove('hit'); h.classList.add('up');
    G.timers.push(setTimeout(()=>h.classList.remove('up'), [1100,850,650][lv]));
  }
  G.timers.push(setTimeout(spawn, [720,560,430][lv]));
}
function whack(h){
  if(!G||!G.on) return;
  if(!h.classList.contains('up')||h.classList.contains('hit')){ G.combo = 0; $('combo').textContent=''; return; }
  const k = h.dataset.k; let v;
  if(k==='trap'){ v = -3; G.combo = 0; sfx('trap'); $('gameRoot').classList.remove('shake'); void $('gameRoot').offsetWidth; $('gameRoot').classList.add('shake'); }
  else { G.combo++; v = (k==='bonus' ? 3 : 1) * (G.combo>=3 ? 2 : 1); sfx(k==='bonus'?'bonus':'hit'); }
  G.score = Math.max(0, G.score + v); $('score').textContent = G.score;
  $('combo').textContent = G.combo>=3 ? `${G.combo} COMBO ×2` : '';
  h.classList.add('hit'); const p = document.createElement('div'); p.className='plus'; p.textContent=(v>0?'+':'')+v; if(v<0) p.style.color='#8d8392'; h.appendChild(p);
  setTimeout(()=>{ h.classList.remove('up','hit'); p.remove(); }, 380);
  if(navigator.vibrate) navigator.vibrate(v<0?60:15);
}
function endGame(){
  G.on = false; G.timers.forEach(clearTimeout); document.querySelectorAll('.hole').forEach(h=>h.classList.remove('up'));
  const s = G.score, nb = s > best(); if(nb) store.set('mdy_best', s); $('best').textContent = best();
  const tier = TIERS.find(x=>s>=x[0]);
  const btns = `<div class="btnrow" style="justify-content:center;margin-top:10px">${tier?'<button class="btn" onclick="quickBuy()">쿠폰 쓰고 바로 구매</button>':''}<a class="btn line" href="index.html">홈페이지로 가기</a></div>
      <button class="btn line" style="margin-top:8px;padding:11px 30px" onclick="startGame()">다시 하기</button>`;
  if(tier){
    sfx('win');
    try{ sessionStorage.setItem('mdy_code', tier[1]); }catch(e){}
    $('gover').innerHTML = `<span class="pill">You Win!</span><h3>${s}점 ${nb?'· 최고 기록!':''}</h3><p>하트 쿠폰이 발급되었어요. 결제할 때 자동으로 적용돼요.</p>
      <div class="coupon"><small>HEART COUPON · 수업용 가상 쿠폰</small><b>${tier[1]}</b><span>드리밍 쿠션 ${tier[2]} 할인 · 오늘만 사용 가능</span></div>${btns}`;
  } else {
    $('gover').innerHTML = `<span class="pill">Almost!</span><h3>${s}점 ${nb?'· 최고 기록!':''}</h3><p>20점부터 쿠폰을 받을 수 있어요. 한 번 더 도전해볼까요?</p>${btns}`;
  }
  $('gover').style.display='flex';
}
document.addEventListener('DOMContentLoaded', initGame);
