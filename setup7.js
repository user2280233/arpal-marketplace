const fs = require('fs');
const jsContent = `// ARPAL Marketplace — Vanilla JS client
const API = '/api';
let token = localStorage.getItem('arpal_token') || '';
let me = null;
let pendingOrder = null;
let currentNegOrderId = null;
let currentReviewOrderId = null;

const $ = (id) => document.getElementById(id);
const el = (tag, props={}, children=[]) => {
  const e = document.createElement(tag);
  Object.assign(e, props);
  (Array.isArray(children)?children:[children]).forEach(c => c && e.appendChild(typeof c === 'string' ? document.createTextNode(c) : c));
  return e;
};

const showToast = (msg) => {
  const t = $('toast'); t.textContent = msg; t.classList.add('show');
  setTimeout(() => t.classList.remove('show'), 3200);
};

async function http(path, { method='GET', body, auth=true } = {}) {
  const headers = { 'Content-Type':'application/json' };
  if (auth && token) headers.Authorization = 'Bearer ' + token;
  const res = await fetch(API + path, { method, headers, body: body ? JSON.stringify(body) : undefined });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.message || (Array.isArray(err.message) ? err.message.join(', ') : \`Помилка \${res.status}\`));
  }
  const ct = res.headers.get('content-type') || '';
  return ct.includes('json') ? res.json() : res.text();
}

function openModal(id) { $(id).classList.add('open'); $(id).setAttribute('aria-hidden','false'); }
function closeModals() {
  document.querySelectorAll('.modal-backdrop').forEach(m => { m.classList.remove('open'); m.setAttribute('aria-hidden','true'); });
}
document.querySelectorAll('[data-close]').forEach(b => b.addEventListener('click', closeModals));
document.querySelectorAll('.modal-backdrop').forEach(m => m.addEventListener('click', e => { if (e.target === m) closeModals(); }));

let authMode = 'login';

function setAuthMode(mode) {
  authMode = mode;
  $('modalTitle').textContent = mode === 'signup' ? 'Створити акаунт' : 'З поверненням!';
  ['fullName','regPhone','regCity','role'].forEach(id => {
    const label = $(id).closest('label');
    if (label) label.style.display = mode === 'signup' ? 'block' : 'none';
  });
  $('authSubmit').textContent = mode === 'signup' ? 'Зареєструватися ↗' : 'Увійти ↗';
  $('switchAuth').textContent = mode === 'signup' ? 'Вже маєте акаунт? Увійти' : 'Ще немає акаунта? Реєстрація';
  $('authMessage').textContent = '';
}
function openAuth(mode='login', role=null) {
  setAuthMode(mode);
  if (role) $('role').value = role;
  openModal('authModal');
}
$('authOpen').addEventListener('click', () => openAuth('login'));
$('registerOpen').addEventListener('click', () => openAuth('signup'));
$('ctaRegister').addEventListener('click', () => openAuth('signup'));
$('providerCta').addEventListener('click', () => openAuth('signup','EXECUTOR'));
$('dashboardAuth').addEventListener('click', () => openAuth('login'));
$('switchAuth').addEventListener('click', () => setAuthMode(authMode === 'signup' ? 'login' : 'signup'));
$('userBadge').addEventListener('click', async () => {
  const proceed = confirm('Вийти з акаунта?');
  if (proceed) { logout(); }
});

async function doLogin(email, password) {
  const r = await http('/auth/login', { method:'POST', body:{ email, password }, auth:false });
  token = r.access_token; localStorage.setItem('arpal_token', token);
  me = r.user;
  closeModals();
  renderAuthUI();
  await loadDashboard();
  showToast(\`Вітаємо, \${me.fullName.split(' ')[0]}!\`);
  return r;
}

async function doRegister(data) {
  const r = await http('/auth/register', { method:'POST', body: data, auth:false });
  token = r.access_token; localStorage.setItem('arpal_token', token);
  me = r.user;
  closeModals();
  renderAuthUI();
  await loadDashboard();
  showToast('Акаунт створено. Вітаємо в ARPAL!');
}

function logout() {
  token = ''; me = null; localStorage.removeItem('arpal_token');
  renderAuthUI();
  renderDemoDashboard();
  showToast('Ви вийшли з акаунта.');
}

$('authForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  $('authSubmit').disabled = true;
  $('authMessage').textContent = '';
  try {
    if (authMode === 'signup') {
      await doRegister({
        email: $('email').value.trim(), password: $('password').value,
        fullName: $('fullName').value.trim(), role: $('role').value,
        phone: $('regPhone').value.trim() || undefined, city: $('regCity').value.trim() || undefined,
      });
    } else {
      await doLogin($('email').value.trim(), $('password').value);
    }
    if (pendingOrder) { const p = pendingOrder; pendingOrder = null; openOrderModal(p); }
  } catch (err) { $('authMessage').textContent = err.message; }
  finally { $('authSubmit').disabled = false; }
});

$('demoCustomer').addEventListener('click', async () => {
  try { await doLogin('customer@arpal.demo', 'Demo1234!'); }
  catch (e) { $('authMessage').textContent = e.message; }
});
$('demoExecutor').addEventListener('click', async () => {
  try { await doLogin('executor@arpal.demo', 'Demo1234!'); }
  catch (e) { $('authMessage').textContent = e.message; }
});

async function bootstrapAuth() {
  if (token) {
    try { me = await http('/auth/me'); }
    catch { token = ''; localStorage.removeItem('arpal_token'); }
  }
  renderAuthUI();
  if (me) loadDashboard(); else renderDemoDashboard();
}

function renderAuthUI() {
  if (me) {
    $('authOpen').style.display = 'none';
    $('registerOpen').style.display = 'none';
    $('userBadge').style.display = '';
    $('userBadge').textContent = me.fullName.split(' ')[0] + ' · вийти';
    $('dashName').textContent = me.fullName;
    $('dashRole').textContent = (me.role === 'EXECUTOR' ? 'Виконавець' : 'Замовник') + ' · ARPAL';
    $('dashAvatar').textContent = me.fullName.trim()[0]?.toUpperCase() || '?';
    $('dashboardAuth').style.display = 'none';
    $('dashStatusLabel').textContent = 'АКТИВНО';
  } else {
    $('authOpen').style.display = '';
    $('registerOpen').style.display = '';
    $('userBadge').style.display = 'none';
    $('dashName').textContent = 'Гість';
    $('dashRole').textContent = 'Не авторизовано';
    $('dashAvatar').textContent = '?';
    $('dashboardAuth').style.display = '';
    $('dashStatusLabel').textContent = 'ДЕМО';
  }
}

async function searchProviders() {
  const grid = $('providerGrid');
  grid.innerHTML = '<div class="empty-state">Пошук…</div>';
  const params = new URLSearchParams();
  const city = $('filterCity').value.trim(); if (city) params.set('city', city);
  const service = $('filterService').value; if (service) params.set('serviceType', service);
  const price = $('filterPrice').value; if (price) params.set('maxPrice', price);
  const diameter = $('filterDiameter').value; if (diameter) params.set('maxDiameterMm', diameter);
  const date = $('filterDate').value; if (date) params.set('availableDate', date);
  try {
    const items = await http('/search/providers?' + params.toString(), { auth:false });
    renderProviderCards(items);
    $('providerCount').textContent = items.length;
    if (!items.length) showToast('За цими фільтрами нічого не знайдено.');
  } catch (e) { grid.innerHTML = \`<div class="empty-state">\${e.message}</div>\`; }
}

function renderProviderCards(items) {
  const grid = $('providerGrid');
  if (!items.length) { grid.innerHTML = '<div class="empty-state">За цими фільтрами нічого не знайдено.</div>'; return; }
  grid.innerHTML = items.map(it => \`
    <article class="provider-card" data-city="\${esc(it.providerCity||'')}" data-price="\${it.minPrice||0}" data-service="\${esc(it.serviceTypes[0]||'')}">
      <div class="provider-cover cover-\${((it.coverIndex-1)%3)+1}">
        <span class="cover-label">\${it.providerVerified ? 'ПЕРЕВІРЕНИЙ ВИКОНАВЕЦЬ' : 'НОВИЙ ВИКОНАВЕЦЬ'}</span>
        <span class="cover-symbol">\${String(it.coverIndex).padStart(2,'0')}</span>
      </div>
      <div class="provider-body">
        <div class="provider-title">
          <div>
            <h3>\${esc(it.title)}</h3>
            <span>\${esc(it.providerName)} · \${esc(it.providerCity || '—')}\${it.distanceKm!=null ? ' · '+it.distanceKm+' км' : ''}</span>
          </div>
          <span class="rating">★ \${it.providerRating || '—'}</span>
        </div>
        <p>\${esc(it.description || it.providerDescription || '')}</p>
        <div class="provider-tags">
          \${it.maxDiameterMm ? \`<span>До \${it.maxDiameterMm} мм</span>\` : ''}
          \${(it.serviceTypes||[]).slice(0,2).map(t => \`<span>\${esc(t)}</span>\`).join('')}
        </div>
        <div class="provider-bottom">
          <div><small>СТАРТОВА ЦІНА</small><b>від \${it.minPrice} ₴</b></div>
          <button class="btn btn-small btn-outline provider-order"
            data-provider="\${esc(it.providerName)}"
            data-provider-id="\${it.providerId}"
            data-equipment="\${esc(it.title)}"
            data-equipment-id="\${it.id}"
            data-service-type="\${esc(it.serviceTypes[0]||'Подрібнення гілля')}">Замовити ↗</button>
        </div>
      </div>
    </article>
  \`).join('');
  grid.querySelectorAll('.provider-order').forEach(btn => btn.addEventListener('click', () => {
    openOrderModal({
      providerId: btn.dataset.providerId,
      providerName: btn.dataset.provider,
      equipmentId: btn.dataset.equipmentId,
      equipmentTitle: btn.dataset.equipment,
      serviceType: btn.dataset.serviceType,
    });
  }));
}
function esc(s) { return String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }

$('searchProviders').addEventListener('click', searchProviders);
['filterCity','filterPrice','filterDiameter','filterDate'].forEach(id => $(id).addEventListener('keydown', e => { if (e.key === 'Enter') searchProviders(); }));
$('filterService').addEventListener('change', searchProviders);

function openOrderModal(ctx) {
  if (!me) {
    pendingOrder = ctx || {};
    showToast('Спочатку увійдіть або зареєструйтесь.');
    return openAuth('login');
  }
  if (me.role !== 'CUSTOMER') { showToast('Створювати заявки можуть лише замовники.'); return; }
  ctx = ctx || {};
  $('orderMessage').textContent = '';
  $('orderSubtitle').textContent = ctx.providerName
    ? \`Замовлення для: \${ctx.providerName} · \${ctx.equipmentTitle || ''}\`
    : 'Загальна заявка — побачать усі релевантні виконавці.';
  $('orderName').value = me.fullName || '';
  $('orderPhone').value = me.phone || '';
  $('orderCity').value = me.city || '';
  if (ctx.serviceType) $('orderType').value = ctx.serviceType;
  openModal('orderModal');
  $('orderForm').dataset.providerId = ctx.providerId || '';
  $('orderForm').dataset.equipmentId = ctx.equipmentId || '';
}

$('orderForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  if (!me) return;
  const body = {
    customerName: $('orderName').value.trim(),
    phone: $('orderPhone').value.trim(),
    city: $('orderCity').value.trim(),
    serviceType: $('orderType').value,
    volumeM3: $('orderVolume').value ? Number($('orderVolume').value) : undefined,
    branchDiameterMm: $('orderDiameter').value ? Number($('orderDiameter').value) : undefined,
    preferredDate: $('orderDate').value || undefined,
    details: $('orderDetails').value.trim() || undefined,
    providerId: e.target.dataset.providerId || undefined,
    equipmentId: e.target.dataset.equipmentId || undefined,
  };
  try {
    await http('/orders', { method:'POST', body });
    closeModals();
    $('orderForm').reset();
    delete $('orderForm').dataset.providerId;
    delete $('orderForm').dataset.equipmentId;
    showToast('Заявку надіслано!');
    switchTab('orders');
  } catch (err) { $('orderMessage').textContent = err.message; }
});

let currentTab = 'overview';
$('dashMenu').querySelectorAll('span').forEach(s => s.addEventListener('click', () => switchTab(s.dataset.tab)));
function switchTab(tab) {
  currentTab = tab;
  $('dashMenu').querySelectorAll('span').forEach(s => s.classList.toggle('active', s.dataset.tab === tab));
  document.querySelectorAll('.dash-tab').forEach(p => p.style.display = p.dataset.panel === tab ? '' : 'none');
  if (!me) return;
  if (tab === 'overview') loadOverview();
  if (tab === 'orders') loadOrders();
  if (tab === 'calendar') loadCalendar();
  if (tab === 'settings') loadSettings();
}

function renderDemoDashboard() {
  $('dashDate').textContent = new Date().toLocaleDateString('uk-UA', { weekday:'long', day:'numeric', month:'long' });
  $('statOrders').textContent = '—';
  $('statProviders').textContent = '—';
  $('statRating').textContent = '—';
  $('statReviews').textContent = '0 відгуків';
  $('ordersList').innerHTML = '<div class="empty-state">Увійдіть, щоб побачити замовлення.</div>';
  $('calendarGrid').innerHTML = '<div class="empty-state">Доступно лише виконавцям.</div>';
  $('settingsPanel').innerHTML = '<div class="empty-state">Увійдіть, щоб редагувати профіль.</div>';
}

async function loadDashboard() {
  if (!me) return;
  $('dashDate').textContent = new Date().toLocaleDateString('uk-UA', { weekday:'long', day:'numeric', month:'long' });
  await loadOverview();
  if (currentTab === 'orders') loadOrders();
}

async function loadOverview() {
  try {
    const a = await http('/analytics/overview');
    $('statOrders').textContent = a.totalOrders;
    $('statProviders').textContent = a.activeProviders;
    $('statRating').textContent = a.avgRating || '—';
    $('statReviews').textContent = \`\${a.reviewsCount} відгуків\`;
    const bars = $('analyticsBars'); bars.innerHTML = '';
    const labels = $('analyticsLabels'); labels.innerHTML = '';
    a.sparkline.forEach(d => {
      const b = document.createElement('i'); b.style.height = d.pct + '%'; bars.appendChild(b);
      const s = document.createElement('span'); s.textContent = d.label; labels.appendChild(s);
    });
    const top = $('topRegions');
    if (a.byRegion.length) {
      top.innerHTML = a.byRegion.map(r => \`<div style="display:flex;justify-content:space-between"><span>\${esc(r.city)}</span><b style="color:var(--green)">\${r.count}</b></div>\`).join('');
    } else top.innerHTML = '<small style="color:var(--muted)">Даних ще немає</small>';
  } catch (e) { console.error(e); }
}

async function loadOrders() {
  const box = $('ordersList');
  box.innerHTML = '<div class="empty-state">Завантаження…</div>';
  try {
    const orders = await http('/orders/my');
    if (!orders.length) {
      box.innerHTML = \`<div class="empty-state">\${me.role === 'CUSTOMER' ? 'Ви ще не створили жодної заявки.' : 'Нових замовлень поки немає.'}</div>\`;
      return;
    }
    box.innerHTML = orders.map(o => renderOrderRow(o)).join('');
    box.querySelectorAll('[data-action]').forEach(b => b.addEventListener('click', handleOrderAction));
  } catch (e) { box.innerHTML = \`<div class="empty-state">\${e.message}</div>\`; }
}

const STATUS_LABEL = { PENDING:'Очікує', NEGOTIATION:'Узгодження', CONFIRMED:'Підтверджено', IN_PROGRESS:'Виконується', COMPLETED:'Виконано', CANCELLED:'Скасовано' };
const PAY_LABEL = { UNPAID:'Не оплачено', PENDING:'Очікує оплати', PAID:'Оплачено' };

function renderOrderRow(o) {
  const act = [];
  const role = me.role;
  if (role === 'CUSTOMER') {
    if (o.status === 'PENDING' || o.status === 'NEGOTIATION') {
      const pending = (o.negotiations||[]).find(n => n.status === 'PENDING' && n.proposedBy === 'EXECUTOR');
      if (pending) act.push(\`<button class="btn btn-small btn-primary" data-action="open-neg" data-id="\${o.id}">Опрацювати пропозицію</button>\`);
    }
    if (['CONFIRMED'].includes(o.status) && o.paymentStatus !== 'PAID') {
      act.push(\`<button class="btn btn-small btn-outline" data-action="pay" data-id="\${o.id}">Оплатити (демо)</button>\`);
    }
    if (o.status === 'COMPLETED' && !o.review) {
      act.push(\`<button class="btn btn-small btn-primary" data-action="review" data-id="\${o.id}">Залишити відгук</button>\`);
    }
    if (['PENDING','NEGOTIATION','CONFIRMED'].includes(o.status)) {
      act.push(\`<button class="btn btn-small btn-quiet" data-action="cancel" data-id="\${o.id}">Скасувати</button>\`);
    }
  } else {
    if (o.status === 'PENDING') act.push(\`<button class="btn btn-small btn-primary" data-action="open-neg" data-id="\${o.id}">Зробити пропозицію</button>\`);
    if (o.status === 'NEGOTIATION') {
      const pending = (o.negotiations||[]).find(n => n.status === 'PENDING' && n.proposedBy === 'CUSTOMER');
      if (pending) act.push(\`<button class="btn btn-small btn-primary" data-action="open-neg" data-id="\${o.id}">Відповісти на контрпропозицію</button>\`);
    }
    if (o.status === 'CONFIRMED') act.push(\`<button class="btn btn-small btn-outline" data-action="start" data-id="\${o.id}">Почати виконання</button>\`);
    if (o.status === 'IN_PROGRESS') act.push(\`<button class="btn btn-small btn-primary" data-action="complete" data-id="\${o.id}">Завершити</button>\`);
  }
  return \`
    <div class="order-row">
      <div class="order-row-main">
        <h4>\${esc(o.serviceType)} · \${esc(o.city)}\${o.volumeM3 ? ' · '+o.volumeM3+' м³' : ''}</h4>
        <small>\${o.customer ? 'Замовник: '+esc(o.customer.fullName)+' · ' : ''}\${o.provider ? 'Виконавець: '+esc(o.provider.fullName)+' · ' : ''}Бажана дата: \${o.preferredDate ? new Date(o.preferredDate).toLocaleDateString('uk-UA') : '—'}</small>
        \${o.agreedPrice ? \`<small>Узгоджена ціна: <b style="color:var(--green)">\${Number(o.agreedPrice)} ₴</b> · Оплата: \${PAY_LABEL[o.paymentStatus]}</small>\` : ''}
        \${o.details ? \`<small style="color:#7f8e82">\${esc(o.details)}</small>\` : ''}
        <span class="badge \${o.status.toLowerCase()}">\${STATUS_LABEL[o.status]}</span>
      </div>
      <div class="order-actions">\${act.join('') || '<small style="color:#7f8e82">—</small>'}</div>
    </div>\`;
}

async function handleOrderAction(e) {
  const action = e.target.dataset.action;
  const id = e.target.dataset.id;
  try {
    if (action === 'cancel') {
      if (!confirm('Скасувати замовлення?')) return;
      await http(\`/orders/\${id}/status\`, { method:'PATCH', body:{ status:'CANCELLED' } });
      showToast('Замовлення скасовано.'); loadOrders();
    } else if (action === 'start') {
      await http(\`/orders/\${id}/status\`, { method:'PATCH', body:{ status:'IN_PROGRESS' } });
      showToast('Статус: Виконується'); loadOrders();
    } else if (action === 'complete') {
      await http(\`/orders/\${id}/status\`, { method:'PATCH', body:{ status:'COMPLETED' } });
      showToast('Замовлення завершено!'); loadOrders();
    } else if (action === 'pay') {
      await http(\`/payments/\${id}/pay\`, { method:'POST' });
      showToast('Демо-оплату успішно проведено.');
      loadOrders();
    } else if (action === 'open-neg') {
      await openNegotiationModal(id);
    } else if (action === 'review') {
      currentReviewOrderId = id;
      $('reviewMessage').textContent = '';
      $('reviewForm').reset();
      openModal('reviewModal');
    }
  } catch (err) { showToast(err.message); }
}

async function openNegotiationModal(orderId) {
  currentNegOrderId = orderId;
  const order = await http(\`/orders/\${orderId}\`);
  const isExec = me.role === 'EXECUTOR';
  $('negTitle').textContent = \`\${order.serviceType} · \${order.city}\`;

  const pending = (order.negotiations||[]).filter(n => n.status === 'PENDING');
  const pendingForMe = pending.find(n => (isExec && n.proposedBy === 'CUSTOMER') || (!isExec && n.proposedBy === 'EXECUTOR'));

  let html = \`
    <p class="modal-subtitle">Замовлення №\${order.id.slice(0,8)} · Статус: \${STATUS_LABEL[order.status]}</p>
    <div class="neg-item"><b>Від:</b> \${esc(order.customerName)} · \${esc(order.city)}\${order.volumeM3 ? ' · '+order.volumeM3+' м³' : ''}\${order.branchDiameterMm ? ' · '+order.branchDiameterMm+' мм' : ''}</div>
    \${order.preferredDate ? \`<div class="neg-item"><b>Бажана дата:</b> \${new Date(order.preferredDate).toLocaleDateString('uk-UA')}</div>\` : ''}
    \${order.details ? \`<div class="neg-item"><b>Деталі:</b> \${esc(order.details)}</div>\` : ''}
    <div class="neg-item" style="padding-top:14px"><b>Історія узгодження:</b></div>
    \${(order.negotiations||[]).map(n => \`
      <div class="neg-item">
        <b>\${n.proposedBy === 'EXECUTOR' ? 'Виконавець' : 'Замовник'}</b> · \${Number(n.proposedPrice)} ₴\${n.proposedDate ? ' · '+new Date(n.proposedDate).toLocaleDateString('uk-UA') : ''}
        \${n.message ? '<br><span style="color:#8f9e92">'+esc(n.message)+'</span>' : ''}
        <div style="margin-top:4px;font-size:9px;color:#7f8e82">Статус: \${n.status}</div>
      </div>
    \`).join('') || '<div class="neg-item" style="color:#7f8e82">Ще немає пропозицій</div>'}
  \`;

  if (pendingForMe) {
    html += \`
      <div class="neg-actions">
        <button data-neg="accept" data-id="\${pendingForMe.id}">✓ Прийняти</button>
        <button data-neg="reject" data-id="\${pendingForMe.id}">✕ Відхилити</button>
      </div>
    \`;
  }

  if ((isExec && ['PENDING','NEGOTIATION'].includes(order.status)) || (!isExec && ['NEGOTIATION'].includes(order.status) && pendingForMe)) {
    const label = isExec ? 'Ваша пропозиція / контрпропозиція' : 'Зустрічна пропозиція';
    html += \`
      <div class="neg-form">
        <div style="font-size:9px;color:#8f9e92;letter-spacing:1px;margin-top:8px">\${label.toUpperCase()}</div>
        <input type="number" id="negPrice" placeholder="Ціна, ₴" value="\${pendingForMe ? Number(pendingForMe.proposedPrice) : ''}">
        <input type="date" id="negDate" value="\${order.preferredDate ? order.preferredDate.slice(0,10) : ''}">
        <textarea id="negMsg" rows="2" placeholder="Коментар (необов'язково)"></textarea>
        <button class="btn btn-primary btn-full" data-neg="propose">Надіслати пропозицію ↗</button>
      </div>
    \`;
  }

  $('negBody').innerHTML = html;
  $('negBody').querySelectorAll('[data-neg]').forEach(b => b.addEventListener('click', handleNegAction));
  openModal('negotiationModal');
}

async function handleNegAction(e) {
  const action = e.target.dataset.neg;
  const id = e.target.dataset.id;
  try {
    if (action === 'accept') {
      await http(\`/negotiations/\${id}/accept\`, { method:'POST' });
      showToast('Умови прийнято. Замовлення підтверджено.');
      closeModals(); loadOrders();
    } else if (action === 'reject') {
      await http(\`/negotiations/\${id}/reject\`, { method:'POST' });
      showToast('Пропозицію відхилено.');
      closeModals(); loadOrders();
    } else if (action === 'propose') {
      const price = Number($('negPrice').value);
      if (!price) return showToast('Вкажіть ціну.');
      await http(\`/orders/\${currentNegOrderId}/negotiations\`, {
        method:'POST',
        body: { proposedPrice: price, proposedDate: $('negDate').value || undefined, message: $('negMsg').value || undefined },
      });
      showToast('Пропозицію надіслано.');
      closeModals(); loadOrders();
    }
  } catch (err) { showToast(err.message); }
}

$('reviewForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  try {
    await http(\`/orders/\${currentReviewOrderId}/review\`, {
      method:'POST',
      body: { rating: Number($('reviewRating').value), comment: $('reviewComment').value || undefined },
    });
    closeModals();
    showToast('Дякуємо за відгук!');
    loadOrders();
  } catch (err) { $('reviewMessage').textContent = err.message; }
});

async function loadCalendar() {
  if (me.role !== 'EXECUTOR') {
    $('calendarGrid').innerHTML = '<div class="empty-state">Календар доступний лише виконавцям.</div>';
    $('addBlockBtn').style.display = 'none';
    return;
  }
  $('addBlockBtn').style.display = '';
  $('calendarGrid').innerHTML = '<div class="empty-state">Завантаження…</div>';
  try {
    const now = new Date();
    const month = \`\${now.getFullYear()}-\${String(now.getMonth()+1).padStart(2,'0')}\`;
    const data = await http(\`/calendar/my?month=\${month}\`);
    $('calendarTitle').textContent = now.toLocaleDateString('uk-UA', { month:'long', year:'numeric' });

    const first = new Date(now.getFullYear(), now.getMonth(), 1);
    const startDay = (first.getDay()+6)%7;
    const daysInMonth = new Date(now.getFullYear(), now.getMonth()+1, 0).getDate();

    const slotMap = new Map();
    (data.slots||[]).forEach(s => {
      const key = new Date(s.date).toISOString().slice(0,10);
      slotMap.set(key, s);
    });
    const orderMap = new Map();
    (data.orders||[]).forEach(o => {
      if (o.preferredDate) {
        const key = new Date(o.preferredDate).toISOString().slice(0,10);
        orderMap.set(key, o);
      }
    });

    const headers = ['Пн','Вт','Ср','Чт','Пт','Сб','Нд'].map(d => \`<div class="calendar-cell header">\${d}</div>\`).join('');
    let cells = '';
    for (let i=0;i<startDay;i++) cells += '<div class="calendar-cell" style="background:transparent;border:0"></div>';
    for (let d=1; d<=daysInMonth; d++) {
      const key = \`\${now.getFullYear()}-\${String(now.getMonth()+1).padStart(2,'0')}-\${String(d).padStart(2,'0')}\`;
      const slot = slotMap.get(key);
      const order = orderMap.get(key);
      let cls = 'calendar-cell', tags = '';
      if (order) { cls += ' order'; tags = \`<span class="tag-sm">✓ \${esc(order.serviceType)}</span><span class="tag-sm">\${esc(order.city)}</span>\`; }
      else if (slot && slot.isBlocked) { cls += ' busy'; tags = \`<span class="tag-sm">\${esc(slot.note || 'Заблоковано')}</span>\`; }
      cells += \`<div class="\${cls}"><div class="day-num">\${d}</div>\${tags}</div>\`;
    }
    $('calendarGrid').innerHTML = headers + cells;
  } catch (e) { $('calendarGrid').innerHTML = \`<div class="empty-state">\${e.message}</div>\`; }
}

$('addBlockBtn').addEventListener('click', () => {
  const date = prompt('Дата (YYYY-MM-DD):');
  if (!date) return;
  const note = prompt('Причина / примітка (необов\\'язково):') || 'Вихідний';
  http('/calendar/block', { method:'POST', body: { date, note } })
    .then(() => { showToast('Дату заблоковано.'); loadCalendar(); })
    .catch(e => showToast(e.message));
});

async function loadSettings() {
  const panel = $('settingsPanel');
  if (!me) { panel.innerHTML = '<div class="empty-state">Увійдіть.</div>'; return; }
  const role = me.role;
  let html = \`
    <div class="settings-block">
      <h4>ПРОФІЛЬ</h4>
      <div class="settings-item"><div><b>\${esc(me.fullName)}</b><small>\${esc(me.email)} · \${role === 'EXECUTOR' ? 'Виконавець' : 'Замовник'}</small><small>\${esc(me.phone || '—')} · \${esc(me.city || '—')}</small></div></div>
    </div>
  \`;
  if (role === 'EXECUTOR') {
    try {
      const [eq, services, areas] = await Promise.all([
        http('/equipment/my'), http('/services/my'), http('/areas/my'),
      ]);
      html += \`
        <div class="settings-block">
          <h4>МОЯ ТЕХНІКА <button class="text-button" data-add="equipment" style="float:right">+ додати</button></h4>
          \${eq.length ? eq.map(e => \`
            <div class="settings-item">
              <div><b>\${esc(e.title)}</b><small>\${e.maxDiameterMm||'—'} мм · \${esc(e.driveType||'')}</small></div>
              <div class="row-actions"><button data-edit-eq="\${e.id}">ред.</button><button data-del-eq="\${e.id}">✕</button></div>
            </div>\`).join('') : '<div class="empty-state">Техніки ще немає.</div>'}
        </div>
        <div class="settings-block">
          <h4>ПОСЛУГИ <button class="text-button" data-add="service" style="float:right">+ додати</button></h4>
          \${services.length ? services.map(s => \`
            <div class="settings-item">
              <div><b>\${esc(s.serviceName)}</b><small>від \${Number(s.priceFrom)} ₴ · \${esc(s.pricingUnit)} · \${esc(s.tariffModel)}</small></div>
              <div class="row-actions"><button data-del-svc="\${s.id}">✕</button></div>
            </div>\`).join('') : '<div class="empty-state">Послуг ще немає.</div>'}
        </div>
        <div class="settings-block">
          <h4>ЗОНИ ОБСЛУГОВУВАННЯ <button class="text-button" data-add="area" style="float:right">+ додати</button></h4>
          \${areas.length ? areas.map(a => \`
            <div class="settings-item">
              <div><b>\${esc(a.city)}</b><small>\${esc(a.region||'')} · радіус \${a.radiusKm} км</small></div>
              <div class="row-actions"><button data-del-area="\${a.id}">✕</button></div>
            </div>\`).join('') : '<div class="empty-state">Зон ще немає.</div>'}
        </div>
      \`;
    } catch (e) { html += \`<div class="empty-state">\${e.message}</div>\`; }
  }
  panel.innerHTML = html;
  panel.querySelectorAll('[data-add]').forEach(b => b.addEventListener('click', () => openSettingsForm(b.dataset.add)));
  panel.querySelectorAll('[data-del-eq]').forEach(b => b.addEventListener('click', async () => {
    if (!confirm('Видалити техніку?')) return;
    await http('/equipment/' + b.dataset.delEq, { method:'DELETE' }); loadSettings(); showToast('Видалено');
  }));
  panel.querySelectorAll('[data-del-svc]').forEach(b => b.addEventListener('click', async () => {
    if (!confirm('Видалити послугу?')) return;
    await http('/services/' + b.dataset.delSvc, { method:'DELETE' }); loadSettings(); showToast('Видалено');
  }));
  panel.querySelectorAll('[data-del-area]').forEach(b => b.addEventListener('click', async () => {
    if (!confirm('Видалити зону?')) return;
    await http('/areas/' + b.dataset.delArea, { method:'DELETE' }); loadSettings(); showToast('Видалено');
  }));
}

async function openSettingsForm(type) {
  const label = { equipment:'Техніка', service:'Послуга', area:'Зона обслуговування' }[type];
  $('setEyebrow').textContent = 'ДОДАВАННЯ';
  $('setTitle').textContent = label;
  const eqList = type === 'service' ? await http('/equipment/my') : [];
  const models = type === 'equipment' ? await http('/catalog/models', { auth:false }) : [];
  const forms = {
    equipment: \`
      <form data-form="equipment" class="neg-form">
        <select id="eqModelKey"><option value="">— Модель ARPAL (автозаповнення) —</option>
          \${models.map(m => \`<option value="\${m.key}" data-max="\${m.maxDiameterMm}" data-hard="\${m.maxDiameterHardMm}" data-drive="\${esc(m.driveType)}" data-cap="\${m.capacityM3h}" data-hp="\${m.powerHp}" data-kg="\${m.weightKg}">\${esc(m.title)} (\${m.maxDiameterMm} мм)</option>\`).join('')}
        </select>
        <input id="eqTitle" placeholder="Назва (напр. ARPAL PRO)" required>
        <input id="eqMax" type="number" placeholder="Макс. діаметр, мм" required>
        <input id="eqDrive" placeholder="Тип приводу">
        <textarea id="eqDesc" rows="2" placeholder="Опис"></textarea>
        <button class="btn btn-primary btn-full" type="submit">Зберегти ↗</button>
      </form>\`,
    service: \`
      <form data-form="service" class="neg-form">
        <input id="svcName" placeholder="Назва (напр. Подрібнення гілля)" required>
        <input id="svcPrice" type="number" placeholder="Ціна від, ₴" required>
        <input id="svcUnit" placeholder="Од. виміру" value="за виїзд">
        <select id="svcTariff">
          <option value="PER_TRIP">PER_TRIP (за виїзд)</option>
          <option value="PER_HOUR">PER_HOUR (за годину)</option>
          <option value="PER_M3">PER_M3 (за м³)</option>
          <option value="PER_TRIP_PLUS_HOUR">PER_TRIP_PLUS_HOUR (виїзд + год)</option>
        </select>
        <select id="svcEq"><option value="">— Обладнання (необов'язково) —</option>
          \${eqList.map(e => \`<option value="\${e.id}">\${esc(e.title)}</option>\`).join('')}
        </select>
        <button class="btn btn-primary btn-full" type="submit">Зберегти ↗</button>
      </form>\`,
    area: \`
      <form data-form="area" class="neg-form">
        <input id="areaCity" placeholder="Місто" required>
        <input id="areaRadius" type="number" placeholder="Радіус, км" value="30" required>
        <button class="btn btn-primary btn-full" type="submit">Зберегти ↗</button>
      </form>\`,
  };
  $('setBody').innerHTML = forms[type];
  openModal('settingsModal');

  if (type === 'equipment') {
    $('eqModelKey').addEventListener('change', e => {
      const opt = e.target.selectedOptions[0];
      if (!opt || !opt.value) return;
      $('eqTitle').value = opt.textContent.split(' (')[0];
      $('eqMax').value = opt.dataset.max;
      $('eqDrive').value = opt.dataset.drive;
    });
  }

  $('setBody').querySelector('form').addEventListener('submit', async e => {
    e.preventDefault();
    try {
      if (type === 'equipment') {
        await http('/equipment', { method:'POST', body: {
          title: $('eqTitle').value.trim(), modelKey: $('eqModelKey').value || undefined,
          maxDiameterMm: Number($('eqMax').value), driveType: $('eqDrive').value || undefined,
          description: $('eqDesc').value || undefined,
        }});
      } else if (type === 'service') {
        await http('/services', { method:'POST', body: {
          serviceName: $('svcName').value.trim(), priceFrom: Number($('svcPrice').value),
          pricingUnit: $('svcUnit').value, tariffModel: $('svcTariff').value,
          equipmentId: $('svcEq').value || undefined,
        }});
      } else if (type === 'area') {
        await http('/areas', { method:'POST', body: {
          city: $('areaCity').value.trim(), radiusKm: Number($('areaRadius').value),
        }});
      }
      closeModals();
      showToast('Збережено.');
      loadSettings();
    } catch (err) { showToast(err.message); }
  });
}

$('mobileMenu').addEventListener('click', () => showToast('Прокрутіть сторінку до потрібного розділу.'));
document.querySelectorAll('.topnav a').forEach(a => a.addEventListener('click', () => {}));

bootstrapAuth();
searchProviders();`;

fs.writeFileSync('public/app.js', jsContent.trim(), 'utf8');
console.log('🎉 Frontend Logic (app.js) успішно створено!');