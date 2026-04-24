/* ================================================
   ShieldFranchise — JavaScript
   © Кравчук Юлія 2026
   ================================================ */

// ---- DATA ----

const FRANCHISE_DATA = {
  start: {
    name: '🌱 Старт',
    fee: 45000,
    equipment: 18000,
    renovation: 12000,
    insurance: 5000,
    legal: 8000,
    monthlyBase: 8000,
    royaltyPct: 0.05,
  },
  standard: {
    name: '🚀 Стандарт',
    fee: 120000,
    equipment: 38000,
    renovation: 25000,
    insurance: 9000,
    legal: 14000,
    monthlyBase: 16000,
    royaltyPct: 0.04,
  },
  premium: {
    name: '💎 Преміум',
    fee: 280000,
    equipment: 72000,
    renovation: 55000,
    insurance: 18000,
    legal: 22000,
    monthlyBase: 28000,
    royaltyPct: 0.03,
  },
};

const CITY_COEFFICIENTS = {
  kyiv:        { rent: 1.8, label: 'Київ' },
  kharkiv:     { rent: 1.4, label: 'Харків' },
  odessa:      { rent: 1.35, label: 'Одеса' },
  dnipro:      { rent: 1.3, label: 'Дніпро' },
  lviv:        { rent: 1.4, label: 'Львів' },
  zaporizhzhia:{ rent: 1.1, label: 'Запоріжжя' },
  vinnytsia:   { rent: 1.05, label: 'Вінниця' },
  poltava:     { rent: 0.95, label: 'Полтава' },
  cherkasy:    { rent: 0.9, label: 'Черкаси' },
  small:       { rent: 0.7, label: 'Мале місто' },
};

// Rent cost per m² per month (UAH)
const RENT_PER_SQM = 350;
// Salary per person per month
const SALARY_PER_PERSON = 18000;

// ---- STATE ----
let currentType = 'standard';

// ---- INIT ----
document.addEventListener('DOMContentLoaded', () => {
  calculate();
  initScrollReveal();
  initNavbar();
});

// ---- CALCULATOR ----

function selectType(type, btn) {
  currentType = type;
  document.querySelectorAll('.select-btn').forEach(b => b.classList.remove('select-btn--active'));
  btn.classList.add('select-btn--active');
  calculate();
}

function setFranchiseType(type) {
  currentType = type;
  const btn = document.querySelector(`.select-btn[data-value="${type}"]`);
  if (btn) {
    document.querySelectorAll('.select-btn').forEach(b => b.classList.remove('select-btn--active'));
    btn.classList.add('select-btn--active');
  }
  // Scroll to calculator
  document.getElementById('calculator').scrollIntoView({ behavior: 'smooth' });
  setTimeout(calculate, 300);
}

function updateArea(val) {
  document.getElementById('areaValue').textContent = val;
  calculate();
}

function updateStaff(val) {
  document.getElementById('staffValue').textContent = val;
  calculate();
}

function calculate() {
  const data = FRANCHISE_DATA[currentType];
  const cityKey = document.getElementById('citySelect').value;
  const cityData = CITY_COEFFICIENTS[cityKey];
  const area = parseInt(document.getElementById('areaRange').value);
  const staff = parseInt(document.getElementById('staffRange').value);

  const cbSignage = document.getElementById('cbSignage').checked;
  const cbSoftware = document.getElementById('cbSoftware').checked;
  const cbMarketing = document.getElementById('cbMarketing').checked;
  const cbTraining = document.getElementById('cbTraining').checked;

  // ---- ONE-TIME COSTS ----
  const fee = data.fee;
  const rent3months = Math.round(area * RENT_PER_SQM * cityData.rent * 3); // 3 months deposit+advance
  const equipment = Math.round(data.equipment * (1 + (area - 40) * 0.004));
  const renovation = Math.round(data.renovation * (area / 40) * cityData.rent * 0.8);
  const insurance = data.insurance;
  const legal = data.legal;

  const signage = cbSignage ? 8000 : 0;
  const software = cbSoftware ? 12000 : 0;
  const marketing = cbMarketing ? 15000 : 0;
  const training = cbTraining ? 6000 : 0;

  const totalOneTime = fee + rent3months + equipment + renovation + insurance + legal + signage + software + marketing + training;

  // ---- MONTHLY COSTS ----
  const monthlyRent = Math.round(area * RENT_PER_SQM * cityData.rent);
  const monthlySalary = staff * SALARY_PER_PERSON;
  const monthlyRoyalty = Math.round((totalOneTime * 0.015)); // estimated 1.5% of revenue est.
  const monthlyOther = data.monthlyBase;

  const totalMonthly = monthlyRent + monthlySalary + monthlyRoyalty + monthlyOther;

  // ---- PAYBACK ----
  const estimatedRevenue = Math.round(totalMonthly * 2.2);
  const monthlyProfit = Math.round(estimatedRevenue - totalMonthly);
  const paybackMonths = monthlyProfit > 0 ? Math.ceil(totalOneTime / monthlyProfit) : 99;

  // ---- RENDER ----
  document.getElementById('resultType').textContent = `${data.name} — ${cityData.label}`;

  const items = [
    { label: '🔑 Паушальний внесок', value: fee, highlight: true },
    { label: `🏢 Оренда (3 міс. аванс, ${area} м²)`, value: rent3months },
    { label: '🖥 Обладнання та оргтехніка', value: equipment },
    { label: '🔨 Ремонт та облаштування', value: renovation },
    { label: '📋 Страхування відповідальності', value: insurance },
    { label: '⚖️ Юридичні послуги', value: legal },
    ...(signage ? [{ label: '🪧 Вивіска та брендинг', value: signage }] : []),
    ...(software ? [{ label: '💻 Ліцензія програмного забезпечення', value: software }] : []),
    ...(marketing ? [{ label: '📣 Рекламна кампанія', value: marketing }] : []),
    ...(training ? [{ label: '🎓 Розширений курс навчання', value: training }] : []),
  ];

  const resultItems = document.getElementById('resultItems');
  resultItems.innerHTML = items.map(item => `
    <div class="result-item ${item.highlight ? 'highlight' : ''}">
      <span class="item-label">${item.label}</span>
      <span class="item-value">${formatMoney(item.value)}</span>
    </div>
  `).join('');

  document.getElementById('totalValue').textContent = formatMoney(totalOneTime);
  document.getElementById('monthlyValue').textContent = `${formatMoney(totalMonthly)} / міс`;

  const paybackEl = document.getElementById('paybackInfo');
  if (paybackMonths < 99) {
    paybackEl.innerHTML = `
      📈 Орієнтовна окупність: <strong>${paybackMonths} місяців</strong> 
      (очікуваний прибуток ~${formatMoney(monthlyProfit)}/міс)
    `;
    paybackEl.style.display = 'block';
  } else {
    paybackEl.style.display = 'none';
  }
}

function formatMoney(val) {
  return val.toLocaleString('uk-UA') + ' ₴';
}

// ---- FORMS ----

function submitForm(e) {
  e.preventDefault();
  document.getElementById('modalOverlay').classList.add('open');
}

function closeModal() {
  document.getElementById('modalOverlay').classList.remove('open');
}

function downloadPDF() {
  window.print();
}

function sendRequest() {
  document.getElementById('contact').scrollIntoView({ behavior: 'smooth' });
}

// ---- NAVBAR ----
function initNavbar() {
  const navbar = document.getElementById('navbar');
  window.addEventListener('scroll', () => {
    navbar.style.boxShadow = window.scrollY > 10
      ? '0 4px 32px rgba(0,0,0,0.3)'
      : 'none';
  });

  // Burger
  const burger = document.getElementById('burger');
  const mobileMenu = document.getElementById('mobileMenu');
  burger.addEventListener('click', () => {
    mobileMenu.classList.toggle('open');
  });

  // Close mobile menu on link click
  mobileMenu.querySelectorAll('a').forEach(a => {
    a.addEventListener('click', () => mobileMenu.classList.remove('open'));
  });
}

// ---- SCROLL REVEAL ----
function initScrollReveal() {
  const targets = document.querySelectorAll(
    '.franchise-card, .step, .req-item, .feature-item, .about-text, .contact-item'
  );
  targets.forEach(el => el.classList.add('reveal'));

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry, i) => {
      if (entry.isIntersecting) {
        setTimeout(() => {
          entry.target.classList.add('visible');
        }, 80 * (Array.from(entry.target.parentElement.children).indexOf(entry.target)));
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });

  targets.forEach(el => observer.observe(el));
}

// ---- ACTIVE NAV ----
const sections = document.querySelectorAll('section[id]');
window.addEventListener('scroll', () => {
  let current = '';
  sections.forEach(s => {
    if (window.scrollY >= s.offsetTop - 120) current = s.id;
  });
  document.querySelectorAll('.nav-links a').forEach(a => {
    a.style.color = a.getAttribute('href') === `#${current}`
      ? 'var(--gold)'
      : '';
  });
});
