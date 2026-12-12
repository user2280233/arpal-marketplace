const fs = require('fs');
const path = require('path');

const files = {
  'public/index.html': `<!doctype html>
<html lang="uk">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="theme-color" content="#101713">
  <title>ARPAL — маркетплейс подрібнення гілля</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Manrope:wght@400;500;600;700;800&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="styles.css">
</head>
<body>
  <div class="ambient ambient-one"></div><div class="ambient ambient-two"></div>
  <header class="topbar">
    <a class="brand" href="#"><span class="brand-mark">A</span><span>ARPAL<span class="brand-dot">.</span><small>GREEN SERVICES MARKETPLACE</small></span></a>
    <nav class="topnav"><a href="#how">Як це працює</a><a href="#market">Виконавці</a><a href="#dashboard">Кабінет</a></nav>
    <div class="top-actions">
      <span class="live-dot"></span><span class="online-label">Платформа працює</span>
      <button class="btn btn-quiet" id="authOpen">Увійти</button>
      <button class="btn btn-primary" id="registerOpen">Розпочати <span>↗</span></button>
      <button class="btn btn-primary" id="userBadge" style="display:none"></button>
    </div>
    <button class="mobile-menu" id="mobileMenu" aria-label="Відкрити меню">☰</button>
  </header>

  <main>
    <section class="hero wrap">
      <div class="hero-copy">
        <div class="eyebrow"><span class="eyebrow-line"></span> МАРКЕТПЛЕЙС ПОСЛУГ ПОДРІБНЕННЯ</div>
        <h1>Гілля — у роботу.<br><span>Час — під контроль.</span></h1>
        <p class="hero-text">Знаходьте перевірених виконавців із подрібнювачами або отримуйте нові замовлення на свою техніку. Усе в одному місці.</p>
        <div class="hero-buttons"><a class="btn btn-primary btn-large" href="#market">Знайти виконавця <span>↗</span></a><button class="btn btn-outline btn-large" id="providerCta">Я виконавець</button></div>
        <div class="hero-proof"><div class="avatar-stack"><i>О</i><i>М</i><i>А</i><i>+</i></div><span><b>Єдина платформа</b><br>для замовників і виконавців</span></div>
      </div>
      <div class="hero-visual">
        <div class="visual-grid"></div><div class="visual-orbit orbit-a"></div><div class="visual-orbit orbit-b"></div>
        <div class="machine-card">
          <div class="machine-top"><span class="tag tag-green">● ДОСТУПНИЙ ВИКОНАВЕЦЬ</span><span class="dots">•••</span></div>
          <div class="machine-image"><div class="machine-glow"></div><div class="chip">ARPAL<br><b>PRO</b></div><div class="machine-illustration"><span class="wheel wheel-one"></span><span class="wheel wheel-two"></span><span class="machine-body"></span><span class="machine-hopper"></span><span class="machine-leg"></span></div></div>
          <div class="machine-info"><div><small>ПОДРІБНЮВАЧ</small><h3>Щепоріз професійний</h3></div><div class="price">від 1 200 ₴<small>/ виїзд</small></div></div>
          <div class="machine-meta"><span>⌖ Вінницька область</span><span>★ 4.9 <small>(18)</small></span></div>
        </div>
        <div class="floating-note note-top"><span class="note-icon">↗</span><div><b>Нове замовлення</b><small>Щойно надійшло</small></div><span class="note-pulse"></span></div>
        <div class="floating-note note-bottom"><span class="check-icon">✓</span><div><b>Заявку підтверджено</b><small>Узгоджено дату та ціну</small></div></div>
        <div class="hero-stamp"><span>SMART</span><b>GREEN<br>FUTURE</b><small>ARPAL MARKETPLACE</small></div>
      </div>
    </section>

    <section class="metrics wrap">
      <div><strong>01</strong><span>Єдина точка пошуку</span></div><div><strong>02</strong><span>Прозорі умови та тарифи</span></div><div><strong>03</strong><span>Контроль кожного замовлення</span></div><div><strong>04</strong><span>Аналітика попиту</span></div>
    </section>

    <section class="section wrap" id="how">
      <div class="section-heading"><div><div class="eyebrow">ПРОСТО І ЗРОЗУМІЛО</div><h2>Від потреби —<br><span>до результату.</span></h2></div><p>ARPAL об'єднує всі етапи роботи: від пошуку техніки поруч до завершення замовлення та відгуку.</p></div>
      <div class="steps-grid"><article class="step-card"><span class="step-no">01 / ЗАМОВНИК</span><div class="step-icon">⌕</div><h3>Створіть заявку</h3><p>Опишіть обсяг робіт, адресу та бажану дату. Система допоможе знайти відповідних виконавців.</p><span class="step-arrow">↗</span></article><article class="step-card"><span class="step-no">02 / ВИКОНАВЕЦЬ</span><div class="step-icon">⚙</div><h3>Отримайте запит</h3><p>Додавайте обладнання, тарифи та зони обслуговування. Обирайте замовлення за своїми умовами.</p><span class="step-arrow">↗</span></article><article class="step-card"><span class="step-no">03 / РАЗОМ</span><div class="step-icon">✓</div><h3>Узгодьте й виконайте</h3><p>Погодьте вартість і час, стежте за статусом, а після роботи залиште відгук.</p><span class="step-arrow">↗</span></article></div>
    </section>

    <section class="market-section" id="market"><div class="wrap">
      <div class="section-heading market-heading"><div><div class="eyebrow">ЗНАЙДІТЬ СВОГО ВИКОНАВЦЯ</div><h2>Техніка, яка<br><span>працює на вас.</span></h2></div><p>Підберіть виконавця за регіоном, типом обладнання та орієнтовною вартістю.</p></div>
      <div class="search-panel search-panel-ext">
        <div class="search-field"><label>ЛОКАЦІЯ</label><input id="filterCity" placeholder="Наприклад, Вінниця"></div>
        <div class="search-field"><label>ТИП РОБІТ</label><select id="filterService"><option value="">Усі послуги</option><option>Подрібнення гілля</option><option>Комплексне прибирання</option></select></div>
        <div class="search-field"><label>МАКС. ЦІНА, ₴</label><input id="filterPrice" type="number" min="0" placeholder="Без обмежень"></div>
        <div class="search-field"><label>ДІАМЕТР ГІЛЛЯ, ММ</label><input id="filterDiameter" type="number" min="0" placeholder="Напр. 80"></div>
        <div class="search-field"><label>ДОСТУПНІСТЬ НА ДАТУ</label><input id="filterDate" type="date"></div>
        <button class="btn btn-primary" id="searchProviders">Знайти <span>⌕</span></button>
      </div>
      <div class="provider-toolbar"><span><b id="providerCount">0</b> профілів знайдено</span><span class="demo-label">ЖИВІ ДАНІ З POSTGRESQL</span></div>
      <div class="provider-grid" id="providerGrid"><div class="empty-state">Завантаження…</div></div>
    </div></section>

    <section class="dashboard-section wrap" id="dashboard">
      <div class="section-heading"><div><div class="eyebrow">ВАШ ПРОСТІР</div><h2>Керуйте роботою<br><span>в одному кабінеті.</span></h2></div><p>Особистий простір адаптується до ролі користувача — замовника або виконавця.</p></div>
      <div class="dashboard-preview">
        <aside class="dash-sidebar">
          <div class="dash-brand"><span class="brand-mark">A</span> ARPAL</div>
          <div class="dash-user"><div class="user-avatar" id="dashAvatar">?</div><div><b id="dashName">Гість</b><small id="dashRole">Не авторизовано</small></div></div>
          <div class="dash-menu" id="dashMenu">
            <span class="active" data-tab="overview">▦ Огляд</span>
            <span data-tab="orders">▤ Мої замовлення</span>
            <span data-tab="calendar">▦ Календар</span>
            <span data-tab="settings">⚙ Налаштування</span>
          </div>
          <button class="btn btn-sidebar" id="dashboardAuth">Увійти / Реєстрація ↗</button>
        </aside>
        <div class="dash-main">
          <div class="dash-tab" data-panel="overview">
            <div class="dash-top"><div><small id="dashDate">—</small><h3>Огляд платформи</h3></div><span class="dash-status"><i></i> <span id="dashStatusLabel">ДЕМО</span></span></div>
            <div class="stat-grid">
              <div class="stat-card"><small>ЗАМОВЛЕННЯ</small><b id="statOrders">—</b><span>За весь період</span></div>
              <div class="stat-card"><small>АКТИВНІ ВИКОНАВЦІ</small><b id="statProviders">—</b><span>З активною технікою</span></div>
              <div class="stat-card"><small>СЕРЕДНЯ ОЦІНКА</small><b><span id="statRating">—</span> <em>★</em></b><span id="statReviews">0 відгуків</span></div>
            </div>
            <div class="dash-bottom">
              <div class="activity-card">
                <div class="card-heading"><b>Попит за 7 днів</b><span>АКТУАЛЬНО</span></div>
                <div class="bars" id="analyticsBars"></div>
                <div class="bar-labels" id="analyticsLabels"></div>
              </div>
              <div class="demand-card">
                <small>ТОП РЕГІОНІВ</small>
                <div id="topRegions" style="margin-top:14px;font-size:11px;line-height:2"></div>
              </div>
            </div>
          </div>
          <div class="dash-tab" data-panel="orders" style="display:none">
            <div class="dash-top"><div><small>ВАШІ ЗАМОВЛЕННЯ</small><h3 id="ordersTitle">Список замовлень</h3></div></div>
            <div id="ordersList" class="orders-list"><div class="empty-state">Увійдіть, щоб побачити замовлення.</div></div>
          </div>
          <div class="dash-tab" data-panel="calendar" style="display:none">
            <div class="dash-top"><div><small>КАЛЕНДАР ЗАЙНЯТОСТІ</small><h3 id="calendarTitle">Мій календар</h3></div><button class="btn btn-small btn-outline" id="addBlockBtn">+ Заблокувати дату</button></div>
            <div id="calendarGrid" class="calendar-grid"><div class="empty-state">Доступно лише виконавцям.</div></div>
          </div>
          <div class="dash-tab" data-panel="settings" style="display:none">
            <div class="dash-top"><div><small>НАЛАШТУВАННЯ ПРОФІЛЮ</small><h3>Мої дані</h3></div></div>
            <div id="settingsPanel"><div class="empty-state">Увійдіть, щоб редагувати профіль.</div></div>
          </div>
        </div>
      </div>
    </section>

    <section class="cta-section wrap"><div><div class="eyebrow">ПОЧНІМО СПІВПРАЦЮ</div><h2>Менше простою.<br><span>Більше результату.</span></h2><p>Приєднуйтесь до платформи, що робить послуги подрібнення доступнішими.</p></div><div class="cta-actions"><button class="btn btn-primary btn-large" id="ctaRegister">Створити акаунт ↗</button><span>Безкоштовна реєстрація в пілоті</span></div><div class="cta-orb"></div></section>
  </main>

  <footer class="footer wrap"><a class="brand" href="#"><span class="brand-mark">A</span><span>ARPAL<span class="brand-dot">.</span><small>GREEN SERVICES MARKETPLACE</small></span></a><span>© 2026 ARPAL PoC · Демонстраційна версія</span><span>Створено для пілотного тестування</span></footer>

  <!-- AUTH MODAL -->
  <div class="modal-backdrop" id="authModal" aria-hidden="true"><div class="modal"><button class="modal-close" data-close>×</button><div class="eyebrow">ПРИЄДНАТИСЯ ДО ARPAL</div><h2 id="modalTitle">Створити акаунт</h2><p class="modal-subtitle">Оберіть роль та заповніть дані для входу.</p>
    <form id="authForm">
      <label>Ваше ім'я<input id="fullName" required placeholder="Наприклад, Олександр"></label>
      <label>Email<input id="email" type="email" required placeholder="name@example.com"></label>
      <label>Пароль<input id="password" type="password" required minlength="6" placeholder="Мінімум 6 символів"></label>
      <label>Телефон<input id="regPhone" placeholder="+380 ..."></label>
      <label>Місто<input id="regCity" placeholder="Наприклад, Вінниця"></label>
      <label>Я хочу<select id="role"><option value="CUSTOMER">Замовляти послуги</option><option value="EXECUTOR">Надавати послуги</option></select></label>
      <div id="authMessage" class="form-message"></div>
      <button class="btn btn-primary btn-full" type="submit" id="authSubmit">Зареєструватися ↗</button>
      <button class="text-button" type="button" id="switchAuth">Вже маєте акаунт? Увійти</button>
      <div class="demo-logins">
        <div class="demo-label" style="text-align:center;margin:14px 0 8px">ШВИДКИЙ ВХІД (ДЕМО)</div>
        <button class="btn btn-outline btn-small btn-full" type="button" id="demoCustomer">Увійти як замовник</button>
        <button class="btn btn-outline btn-small btn-full" type="button" id="demoExecutor" style="margin-top:6px">Увійти як виконавець</button>
      </div>
    </form>
  </div></div>

  <!-- ORDER MODAL -->
  <div class="modal-backdrop" id="orderModal" aria-hidden="true"><div class="modal"><button class="modal-close" data-close>×</button><div class="eyebrow">НОВЕ ЗАМОВЛЕННЯ</div><h2>Опишіть вашу задачу.</h2><p class="modal-subtitle" id="orderSubtitle">Заявка буде збережена у вашому кабінеті.</p><form id="orderForm">
    <label>Ім'я<input id="orderName" required placeholder="Ваше ім'я"></label>
    <label>Телефон<input id="orderPhone" required placeholder="+380 ..."></label>
    <label>Місто / населений пункт<input id="orderCity" required placeholder="Наприклад, Вінниця"></label>
    <label>Тип робіт<select id="orderType"><option>Подрібнення гілля</option><option>Комплексне прибирання</option></select></label>
    <div class="form-two"><label>Обсяг, м³<input id="orderVolume" type="number" step="0.5" placeholder="Напр. 5"></label><label>Діаметр, мм<input id="orderDiameter" type="number" placeholder="Напр. 80"></label></div>
    <label>Бажана дата<input id="orderDate" type="date"></label>
    <label>Деталі<textarea id="orderDetails" rows="3" placeholder="Доступ до ділянки, товщина гілок, інші умови..."></textarea></label>
    <div class="form-message" id="orderMessage"></div>
    <button class="btn btn-primary btn-full" type="submit">Надіслати заявку ↗</button>
  </form></div></div>

  <!-- NEGOTIATION MODAL -->
  <div class="modal-backdrop" id="negotiationModal" aria-hidden="true"><div class="modal"><button class="modal-close" data-close>×</button><div class="eyebrow">УЗГОДЖЕННЯ УМОВ</div><h2 id="negTitle">Пропозиція</h2><div id="negBody"></div></div></div>

  <!-- REVIEW MODAL -->
  <div class="modal-backdrop" id="reviewModal" aria-hidden="true"><div class="modal"><button class="modal-close" data-close>×</button><div class="eyebrow">ВІДГУК ПРО ВИКОНАВЦЯ</div><h2>Оцініть роботу</h2>
    <form id="reviewForm">
      <label>Оцінка<select id="reviewRating"><option value="5">★★★★★ (5)</option><option value="4">★★★★☆ (4)</option><option value="3">★★★☆☆ (3)</option><option value="2">★★☆☆☆ (2)</option><option value="1">★☆☆☆☆ (1)</option></select></label>
      <label>Коментар<textarea id="reviewComment" rows="3" placeholder="Що сподобалось, що можна покращити..."></textarea></label>
      <div class="form-message" id="reviewMessage"></div>
      <button class="btn btn-primary btn-full" type="submit">Надіслати відгук ↗</button>
    </form>
  </div></div>

  <!-- GENERIC SETTINGS MODAL -->
  <div class="modal-backdrop" id="settingsModal" aria-hidden="true"><div class="modal"><button class="modal-close" data-close>×</button><div class="eyebrow" id="setEyebrow">РЕДАГУВАННЯ</div><h2 id="setTitle">Форма</h2><div id="setBody"></div></div></div>

  <div class="toast" id="toast"></div>
  <script src="app.js"></script>
</body>
</html>`
};
for (const [filePath, content] of Object.entries(files)) {
  const dir = path.dirname(filePath);
  if (dir !== '.') fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(filePath, content.trim(), 'utf8');
  console.log('✅ Створено:', filePath);
}
console.log('🎉 HTML успішно створено!');