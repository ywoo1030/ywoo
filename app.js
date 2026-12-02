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
const CODES = {MUSE10:{rate:.10,label:'인스타그램 10%'}, SHORTS10:{rate:.10,label:'숏츠 10%'}, YUI15:{rate:.15,label:'크리에이터 15%'}, APP3000:{won:3000,label:'앱 쿠폰'}};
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
  qr:{msg:'QR 코드로 오셨군요! 앱을 설치하면 <b>3,000원 쿠폰 APP3000</b>을 드려요', code:'APP3000'}
};
function initRoute(){
  const from = new URLSearchParams(location.search).get('from');
  if(!ROUTES[from] || !$('welcome')) return;
  $('welcomeText').innerHTML = ROUTES[from].msg; $('welcome').style.display = 'block'; document.body.classList.add('has-banner');
  const fit = ()=> document.body.style.setProperty('--bh', $('welcome').offsetHeight + 'px'); fit(); addEventListener('resize', fit);
  try{ sessionStorage.setItem('mdy_code', ROUTES[from].code); }catch(e){}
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
