/**
 * BluePlanet — Life Below Water | SDG 14
 * script.js — Interactions, animations, charts, quiz
 */

'use strict';

/* ============================================================
   LOADER
   ============================================================ */
window.addEventListener('load', () => {
  const loader = document.getElementById('loader');
  setTimeout(() => loader.classList.add('hidden'), 800);
});

/* ============================================================
   THEME TOGGLE
   ============================================================ */
const themeToggle = document.getElementById('themeToggle');
const themeIcon = themeToggle.querySelector('.theme-icon');
const html = document.documentElement;

const savedTheme = localStorage.getItem('blueplanet-theme') || 'dark';
html.setAttribute('data-theme', savedTheme);
themeIcon.textContent = savedTheme === 'dark' ? '☀️' : '🌙';

themeToggle.addEventListener('click', () => {
  const current = html.getAttribute('data-theme');
  const next = current === 'dark' ? 'light' : 'dark';
  html.setAttribute('data-theme', next);
  themeIcon.textContent = next === 'dark' ? '☀️' : '🌙';
  localStorage.setItem('blueplanet-theme', next);
});

/* ============================================================
   NAVBAR — SCROLL + HAMBURGER + ACTIVE LINKS
   ============================================================ */
const navbar = document.getElementById('navbar');
const hamburger = document.getElementById('hamburger');
const navLinks = document.getElementById('nav-links');

// Scroll behavior
window.addEventListener('scroll', () => {
  navbar.classList.toggle('scrolled', window.scrollY > 60);
  updateActiveNavLink();
  toggleBackToTop();
  runScrollCounters();
}, { passive: true });

// Hamburger
hamburger.addEventListener('click', () => {
  const open = hamburger.classList.toggle('open');
  navLinks.classList.toggle('open', open);
  hamburger.setAttribute('aria-expanded', open);
  document.body.style.overflow = open ? 'hidden' : '';
});

// Close nav on link click
navLinks.querySelectorAll('.nav-link').forEach(link => {
  link.addEventListener('click', () => {
    hamburger.classList.remove('open');
    navLinks.classList.remove('open');
    hamburger.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
  });
});

// Active link highlighting
function updateActiveNavLink() {
  const sections = document.querySelectorAll('section[id]');
  const scrollY = window.scrollY + 100;
  sections.forEach(sec => {
    const top = sec.offsetTop;
    const height = sec.offsetHeight;
    const id = sec.getAttribute('id');
    const link = document.querySelector(`.nav-link[href="#${id}"]`);
    if (link) link.classList.toggle('active', scrollY >= top && scrollY < top + height);
  });
}

/* ============================================================
   REVEAL ON SCROLL (Intersection Observer)
   ============================================================ */
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry, i) => {
    if (entry.isIntersecting) {
      entry.target.style.transitionDelay = `${(i % 4) * 80}ms`;
      entry.target.classList.add('visible');
      // Animate progress bars for threats
      if (entry.target.classList.contains('threat-card')) {
        const bar = entry.target.querySelector('.bar-fill');
        if (bar) {
          setTimeout(() => { bar.style.width = bar.style.getPropertyValue('--pct') || getComputedStyle(bar).getPropertyValue('--pct'); }, 200);
        }
      }
      // Animate conservation progress
      if (entry.target.classList.contains('cons-card-large')) {
        const fill = entry.target.querySelector('.cp-fill');
        if (fill) setTimeout(() => { fill.style.width = fill.style.getPropertyValue('--w') || getComputedStyle(fill).getPropertyValue('--w'); }, 200);
      }
    }
  });
}, { threshold: 0.12 });

document.querySelectorAll('.reveal').forEach(el => revealObserver.observe(el));

/* ============================================================
   HERO STAT COUNTERS
   ============================================================ */
function animateCounter(el, target, suffix = '') {
  const duration = 2000;
  const start = performance.now();
  const update = (now) => {
    const elapsed = now - start;
    const progress = Math.min(elapsed / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    el.textContent = Math.round(eased * target);
    if (progress < 1) requestAnimationFrame(update);
  };
  requestAnimationFrame(update);
}

const heroStatsObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.querySelectorAll('.stat-num').forEach(el => {
        const target = +el.dataset.target;
        animateCounter(el, target);
      });
      heroStatsObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.5 });

const heroStats = document.querySelector('.hero-stats');
if (heroStats) heroStatsObserver.observe(heroStats);

/* ============================================================
   SCROLL COUNTERS (Stats section)
   ============================================================ */
let countersRan = false;

function runScrollCounters() {
  if (countersRan) return;
  const section = document.querySelector('.counter-section');
  if (!section) return;
  const rect = section.getBoundingClientRect();
  if (rect.top < window.innerHeight * 0.85) {
    countersRan = true;
    document.querySelectorAll('.counter-num').forEach(el => {
      const target = +el.dataset.target;
      const suffix = el.dataset.suffix || '';
      const duration = 2200;
      const start = performance.now();
      const update = (now) => {
        const p = Math.min((now - start) / duration, 1);
        const eased = 1 - Math.pow(1 - p, 3);
        el.textContent = Math.round(eased * target) + (p === 1 ? suffix : '');
        if (p < 1) requestAnimationFrame(update);
      };
      requestAnimationFrame(update);
    });
  }
}

/* ============================================================
   ECOSYSTEM TABS
   ============================================================ */
const tabBtns = document.querySelectorAll('.tab-btn');
const tabContents = document.querySelectorAll('.tab-content');

tabBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    const tab = btn.dataset.tab;
    tabBtns.forEach(b => { b.classList.remove('active'); b.setAttribute('aria-selected', 'false'); });
    btn.classList.add('active');
    btn.setAttribute('aria-selected', 'true');
    tabContents.forEach(tc => tc.classList.add('hidden'));
    const active = document.getElementById(`tab-${tab}`);
    if (active) active.classList.remove('hidden');
  });

  // Keyboard navigation for tabs
  btn.addEventListener('keydown', (e) => {
    const all = [...tabBtns];
    const idx = all.indexOf(btn);
    if (e.key === 'ArrowRight' && all[idx + 1]) all[idx + 1].click();
    if (e.key === 'ArrowLeft' && all[idx - 1]) all[idx - 1].click();
  });
});

/* ============================================================
   CHART.JS VISUALIZATIONS
   ============================================================ */
const chartDefaults = {
  responsive: true,
  maintainAspectRatio: true,
  plugins: {
    legend: {
      labels: { color: '#90c4d8', font: { family: 'DM Sans', size: 12 } }
    },
    tooltip: {
      backgroundColor: 'rgba(4, 30, 58, 0.9)',
      titleColor: '#00b4d8', bodyColor: '#90c4d8',
      borderColor: 'rgba(0, 180, 216, 0.3)', borderWidth: 1,
    }
  }
};

function getGridColor() {
  return html.getAttribute('data-theme') === 'light'
    ? 'rgba(0,50,120,0.1)' : 'rgba(255,255,255,0.06)';
}

function getTickColor() {
  return html.getAttribute('data-theme') === 'light' ? '#1a4a6b' : '#5a8fa8';
}

function axisDefaults() {
  return {
    grid: { color: getGridColor() },
    ticks: { color: getTickColor(), font: { family: 'Space Mono', size: 11 } }
  };
}

// 1. Plastic Pollution Line Chart
const plasticCtx = document.getElementById('plasticChart');
if (plasticCtx) {
  new Chart(plasticCtx, {
    type: 'line',
    data: {
      labels: ['1990', '1995', '2000', '2005', '2010', '2015', '2018', '2020', '2022', '2024'],
      datasets: [{
        label: 'Plastic entering oceans (M tons)',
        data: [0.5, 1.2, 2.8, 4.4, 6.1, 7.2, 8.0, 8.7, 9.8, 11.2],
        borderColor: '#ff6b6b',
        backgroundColor: 'rgba(255,107,107,0.15)',
        fill: true, tension: 0.4, pointRadius: 4,
        pointBackgroundColor: '#ff6b6b',
      }]
    },
    options: {
      ...chartDefaults,
      scales: { x: axisDefaults(), y: { ...axisDefaults(), beginAtZero: true } }
    }
  });
}

// 2. Species Population Decline Bar Chart
const speciesCtx = document.getElementById('speciesChart');
if (speciesCtx) {
  new Chart(speciesCtx, {
    type: 'bar',
    data: {
      labels: ['Sharks & Rays', 'Sea Turtles', 'Marine Mammals', 'Reef Fish', 'Seabirds', 'Plankton'],
      datasets: [{
        label: 'Population decline (%)',
        data: [71, 60, 48, 52, 40, 35],
        backgroundColor: [
          'rgba(255,107,107,0.7)', 'rgba(255,180,50,0.7)', 'rgba(0,180,216,0.7)',
          'rgba(6,214,160,0.7)', 'rgba(147,112,219,0.7)', 'rgba(255,200,100,0.7)'
        ],
        borderColor: ['#ff6b6b','#ffb432','#00b4d8','#06d6a0','#9370db','#ffc864'],
        borderWidth: 1, borderRadius: 6,
      }]
    },
    options: {
      ...chartDefaults,
      scales: {
        x: axisDefaults(),
        y: { ...axisDefaults(), beginAtZero: true, max: 100,
          ticks: { ...axisDefaults().ticks, callback: v => v + '%' } }
      }
    }
  });
}

// 3. Fish Stocks Doughnut Chart
const fishCtx = document.getElementById('fishChart');
if (fishCtx) {
  new Chart(fishCtx, {
    type: 'doughnut',
    data: {
      labels: ['Overfished (34%)', 'Fully Fished (60%)', 'Underfished (6%)'],
      datasets: [{
        data: [34, 60, 6],
        backgroundColor: ['rgba(255,107,107,0.8)', 'rgba(255,180,50,0.8)', 'rgba(6,214,160,0.8)'],
        borderColor: ['#ff6b6b', '#ffb432', '#06d6a0'],
        borderWidth: 2, hoverOffset: 10,
      }]
    },
    options: {
      ...chartDefaults,
      cutout: '65%',
      plugins: {
        ...chartDefaults.plugins,
        legend: { ...chartDefaults.plugins.legend, position: 'bottom' }
      }
    }
  });
}

// 4. Ocean Temperature Anomaly Line Chart
const tempCtx = document.getElementById('tempChart');
if (tempCtx) {
  new Chart(tempCtx, {
    type: 'line',
    data: {
      labels: ['1900','1920','1940','1960','1980','1990','2000','2005','2010','2015','2020','2024'],
      datasets: [{
        label: 'Temperature anomaly (°C)',
        data: [-0.3, -0.25, -0.15, -0.05, 0.1, 0.2, 0.3, 0.4, 0.5, 0.65, 0.78, 0.92],
        borderColor: '#ffd166',
        backgroundColor: 'rgba(255,209,102,0.12)',
        fill: true, tension: 0.35, pointRadius: 3,
        pointBackgroundColor: '#ffd166',
      }]
    },
    options: {
      ...chartDefaults,
      scales: {
        x: axisDefaults(),
        y: { ...axisDefaults(), ticks: { ...axisDefaults().ticks, callback: v => v + '°C' } }
      }
    }
  });
}

/* ============================================================
   QUIZ
   ============================================================ */
const quizData = [
  {
    q: "What percentage of Earth's surface is covered by oceans?",
    options: ['50%', '60%', '71%', '85%'],
    correct: 2,
    explanation: "Oceans cover approximately 71% of Earth's surface, storing 97% of all water."
  },
  {
    q: "How much of the ocean has been explored by humans?",
    options: ['About 50%', 'About 20%', 'About 80%', 'Only about 5%'],
    correct: 3,
    explanation: "Incredibly, only around 5% of the ocean has been explored — making it the last great frontier."
  },
  {
    q: "What percentage of Earth's oxygen is produced by ocean phytoplankton?",
    options: ['10%', '25%', '50%', '75%'],
    correct: 2,
    explanation: "Ocean phytoplankton produce over 50% of the oxygen on Earth through photosynthesis."
  },
  {
    q: "Approximately how many tons of plastic enter the ocean annually?",
    options: ['1 million', '8 million', '50 million', '100 million'],
    correct: 1,
    explanation: "An estimated 8 million metric tons of plastic enter our oceans every year."
  },
  {
    q: "What is 'ocean acidification' caused by?",
    options: ["Volcanic eruptions", "Plastic pollution", "Absorption of CO₂ from the atmosphere", "Oil spills"],
    correct: 2,
    explanation: "Oceans absorb ~30% of CO₂ emissions, forming carbonic acid and lowering pH levels."
  },
  {
    q: "What percentage of coral reefs are considered threatened?",
    options: ['20%', '40%', 'Over 75%', '55%'],
    correct: 2,
    explanation: "Over 75% of the world's coral reefs are under threat from human activities and climate change."
  },
  {
    q: "Which marine animal migrates the longest distance?",
    options: ['Blue whale', 'Humpback whale', 'Arctic tern (seabird)', 'Leatherback sea turtle'],
    correct: 3,
    explanation: "Leatherback sea turtles migrate up to 10,000 km between nesting and feeding grounds."
  },
  {
    q: "What is the 30×30 ocean conservation goal?",
    options: [
      'Reduce 30% of pollution by 2030',
      'Protect 30% of global oceans by 2030',
      'Restore 30 coral reefs by 2030',
      'Train 30 million conservationists by 2030'
    ],
    correct: 1,
    explanation: "The 30×30 initiative aims to protect 30% of the world's oceans and land by 2030."
  }
];

let currentQ = 0;
let score = 0;
let answered = false;

const quizScreen = document.getElementById('quiz-screen');
const quizResult = document.getElementById('quiz-result');
const qNum = document.getElementById('quiz-q-num');
const scoreLive = document.getElementById('quiz-score-live');
const qQuestion = document.getElementById('quiz-question');
const qOptions = document.getElementById('quiz-options');
const qFeedback = document.getElementById('quiz-feedback');
const qNext = document.getElementById('quiz-next');
const qpbFill = document.getElementById('qpb-fill');
const resultIcon = document.getElementById('result-icon');
const resultTitle = document.getElementById('result-title');
const resultScore = document.getElementById('result-score');
const resultMsg = document.getElementById('result-message');
const quizRestart = document.getElementById('quiz-restart');

function loadQuestion() {
  if (currentQ >= quizData.length) { showResult(); return; }
  answered = false;
  const data = quizData[currentQ];
  const pct = ((currentQ) / quizData.length) * 100;

  qNum.textContent = `Question ${currentQ + 1} / ${quizData.length}`;
  scoreLive.textContent = `Score: ${score}`;
  qpbFill.style.width = pct + '%';
  document.querySelector('.quiz-progress-bar').setAttribute('aria-valuenow', pct);

  qQuestion.textContent = data.q;
  qOptions.innerHTML = '';
  qFeedback.textContent = '';
  qNext.style.display = 'none';

  data.options.forEach((opt, i) => {
    const btn = document.createElement('button');
    btn.className = 'quiz-option';
    btn.textContent = opt;
    btn.setAttribute('role', 'option');
    btn.addEventListener('click', () => selectAnswer(i));
    qOptions.appendChild(btn);
  });
}

function selectAnswer(idx) {
  if (answered) return;
  answered = true;
  const data = quizData[currentQ];
  const opts = qOptions.querySelectorAll('.quiz-option');

  opts.forEach(btn => btn.disabled = true);
  opts[idx].classList.add(idx === data.correct ? 'correct' : 'wrong');
  opts[data.correct].classList.add('correct');

  if (idx === data.correct) {
    score++;
    qFeedback.textContent = `✅ Correct! ${data.explanation}`;
    qFeedback.style.color = '#06d6a0';
  } else {
    qFeedback.textContent = `❌ Not quite. ${data.explanation}`;
    qFeedback.style.color = '#ff6b6b';
  }

  scoreLive.textContent = `Score: ${score}`;
  qNext.style.display = 'flex';
}

qNext.addEventListener('click', () => { currentQ++; loadQuestion(); });

quizRestart.addEventListener('click', () => {
  currentQ = 0; score = 0;
  quizResult.classList.add('hidden');
  quizScreen.classList.remove('hidden');
  loadQuestion();
});

function showResult() {
  quizScreen.classList.add('hidden');
  quizResult.classList.remove('hidden');
  qpbFill.style.width = '100%';

  const pct = Math.round((score / quizData.length) * 100);
  resultScore.textContent = `${score} / ${quizData.length}`;

  if (pct >= 80) {
    resultIcon.textContent = '🏆';
    resultTitle.textContent = 'Ocean Expert!';
    resultMsg.textContent = "Outstanding! You're a true ocean advocate. Your knowledge can help protect our blue planet.";
  } else if (pct >= 50) {
    resultIcon.textContent = '🐬';
    resultTitle.textContent = 'Oceanic Explorer!';
    resultMsg.textContent = "Great effort! You know quite a bit about the ocean. Keep learning and spreading awareness.";
  } else {
    resultIcon.textContent = '🐣';
    resultTitle.textContent = 'Ocean Apprentice';
    resultMsg.textContent = "Keep exploring! The ocean has much to teach us. Read through the site to learn more.";
  }
}

// Init quiz
loadQuestion();

/* ============================================================
   FUN FACTS GENERATOR
   ============================================================ */
const oceanFacts = [
  "The Pacific Ocean is so large it contains more than half of all the water on Earth's surface.",
  "Sound travels nearly 5 times faster in water than in air — whales can communicate across entire ocean basins.",
  "The world's longest mountain range is underwater — the Mid-Ocean Ridge stretches over 65,000 km.",
  "Bioluminescence is so common in the deep ocean that 76% of species there produce their own light.",
  "An adult blue whale's heart is the size of a small car and can be heard from 3 km away.",
  "The ocean produces roughly half of the world's oxygen and absorbs 50× more CO₂ than our atmosphere.",
  "There are more historic artifacts on the ocean floor than in all of the world's museums combined.",
  "The Great Barrier Reef is the largest living structure on Earth and can be seen from space.",
  "A single teaspoon of seawater can contain up to one million bacteria and one billion viruses.",
  "The mantis shrimp can punch with the force of a bullet, creating cavitation bubbles that reach 4,400°C.",
  "The deep-sea dumbo octopus flaps ear-like fins to 'fly' through the ocean — adorably named for Dumbo.",
  "Sperm whales can dive to over 2,000 meters and hold their breath for up to 90 minutes.",
  "Coral spawning — when corals simultaneously release eggs and sperm — creates underwater snowstorms.",
  "The mimic octopus can impersonate over 15 different species including lionfish and flatfish.",
  "Sea otters hold hands while sleeping so they don't drift apart — called 'rafting'.",
];

let lastFact = -1;
const factBtn = document.getElementById('fact-btn');
const currentFact = document.getElementById('current-fact');
const factBox = document.getElementById('fact-box');

factBtn.addEventListener('click', () => {
  let idx;
  do { idx = Math.floor(Math.random() * oceanFacts.length); } while (idx === lastFact);
  lastFact = idx;

  factBox.style.opacity = '0';
  factBox.style.transform = 'translateY(10px)';
  setTimeout(() => {
    currentFact.textContent = oceanFacts[idx];
    factBox.style.transition = 'opacity 0.4s ease, transform 0.4s ease';
    factBox.style.opacity = '1';
    factBox.style.transform = 'translateY(0)';
  }, 200);
});

/* ============================================================
   GALLERY & LIGHTBOX
   ============================================================ */
const galleryItems = document.querySelectorAll('.gallery-item');
const lightbox = document.getElementById('lightbox');
const lbClose = document.getElementById('lb-close');
const lbImage = document.getElementById('lb-image');
const lbCaption = document.getElementById('lb-caption');

galleryItems.forEach(item => {
  const openLightbox = () => {
    const scene = item.querySelector('.gallery-img');
    const bg = scene.style.cssText || getComputedStyle(scene).background;
    const emoji = scene.querySelector('.gallery-scene').textContent;
    const caption = item.dataset.caption || '';

    lbImage.textContent = emoji;
    lbImage.style.cssText = scene.style.cssText;
    // Copy classes
    lbImage.className = 'lb-image ' + (scene.className.replace('gallery-img', '').trim());
    lbCaption.textContent = caption;
    lightbox.classList.remove('hidden');
    lbClose.focus();
    document.body.style.overflow = 'hidden';
  };

  item.addEventListener('click', openLightbox);
  item.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openLightbox(); } });
});

function closeLightbox() {
  lightbox.classList.add('hidden');
  document.body.style.overflow = '';
}

lbClose.addEventListener('click', closeLightbox);
lightbox.addEventListener('click', e => { if (e.target === lightbox) closeLightbox(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeLightbox(); });

/* ============================================================
   CONTACT FORM VALIDATION
   ============================================================ */
const contactForm = document.getElementById('contact-form');
const formSuccess = document.getElementById('form-success');

function validateField(id, errorId, condition, message) {
  const field = document.getElementById(id);
  const error = document.getElementById(errorId);
  if (!condition(field.value)) {
    field.classList.add('error');
    error.textContent = message;
    return false;
  }
  field.classList.remove('error');
  error.textContent = '';
  return true;
}

if (contactForm) {
  // Real-time validation
  document.getElementById('name').addEventListener('blur', () => {
    validateField('name', 'name-error', v => v.trim().length >= 2, 'Name must be at least 2 characters.');
  });
  document.getElementById('email').addEventListener('blur', () => {
    validateField('email', 'email-error', v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v), 'Please enter a valid email address.');
  });
  document.getElementById('message').addEventListener('blur', () => {
    validateField('message', 'message-error', v => v.trim().length >= 10, 'Message must be at least 10 characters.');
  });

  contactForm.addEventListener('submit', e => {
    e.preventDefault();
    const valid = [
      validateField('name', 'name-error', v => v.trim().length >= 2, 'Name must be at least 2 characters.'),
      validateField('email', 'email-error', v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v), 'Please enter a valid email address.'),
      validateField('message', 'message-error', v => v.trim().length >= 10, 'Message must be at least 10 characters.'),
    ].every(Boolean);

    if (valid) {
      const submitBtn = contactForm.querySelector('button[type="submit"]');
      submitBtn.disabled = true;
      submitBtn.textContent = 'Sending...';
      setTimeout(() => {
        formSuccess.classList.remove('hidden');
        contactForm.reset();
        submitBtn.disabled = false;
        submitBtn.innerHTML = '<i class="fas fa-paper-plane" aria-hidden="true"></i> Send Message';
        setTimeout(() => formSuccess.classList.add('hidden'), 5000);
      }, 1200);
    }
  });
}

/* ============================================================
   PLEDGE BUTTON
   ============================================================ */
const pledgeBtn = document.getElementById('pledge-btn');
const pledgeNum = document.getElementById('pledge-num');
let pledged = localStorage.getItem('blueplanet-pledged') === 'true';
let currentPledges = 12483;

if (pledged && pledgeBtn) {
  pledgeBtn.textContent = '✅ Pledged!';
  pledgeBtn.disabled = true;
  currentPledges++;
  pledgeNum.textContent = currentPledges.toLocaleString();
}

if (pledgeBtn) {
  pledgeBtn.addEventListener('click', () => {
    if (pledged) return;
    pledged = true;
    localStorage.setItem('blueplanet-pledged', 'true');
    currentPledges++;
    pledgeNum.textContent = currentPledges.toLocaleString();
    pledgeBtn.textContent = '✅ Pledged!';
    pledgeBtn.disabled = true;
    // Visual feedback
    pledgeBtn.style.background = 'rgba(6,214,160,0.2)';
    pledgeBtn.style.borderColor = '#06d6a0';
    pledgeBtn.style.color = '#06d6a0';
  });
}

/* ============================================================
   BACK TO TOP
   ============================================================ */
const backToTop = document.getElementById('back-to-top');

function toggleBackToTop() {
  backToTop.classList.toggle('hidden', window.scrollY < 400);
}

backToTop.addEventListener('click', () => {
  window.scrollTo({ top: 0, behavior: 'smooth' });
});

/* ============================================================
   LAZY LOADING IMAGES (for gallery)
   ============================================================ */
const galleryImgs = document.querySelectorAll('.gallery-img');
const lazyObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('loaded');
      lazyObserver.unobserve(entry.target);
    }
  });
}, { rootMargin: '100px' });

galleryImgs.forEach(img => lazyObserver.observe(img));

/* ============================================================
   SMOOTH SCROLL POLYFILL FOR OLDER BROWSERS
   ============================================================ */
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', e => {
    const href = anchor.getAttribute('href');
    if (href === '#') return;
    e.preventDefault();
    const target = document.querySelector(href);
    if (target) {
      const offset = 80;
      const top = target.getBoundingClientRect().top + window.scrollY - offset;
      window.scrollTo({ top, behavior: 'smooth' });
    }
  });
});

/* ============================================================
   THEME-AWARE CHART COLORS
   (Re-render charts on theme change)
   ============================================================ */
const themeChangeObserver = new MutationObserver(() => {
  Chart.instances && Object.values(Chart.instances).forEach(chart => {
    if (chart.options.scales) {
      Object.values(chart.options.scales).forEach(scale => {
        if (scale.grid) scale.grid.color = getGridColor();
        if (scale.ticks) scale.ticks.color = getTickColor();
      });
    }
    chart.update();
  });
});

themeChangeObserver.observe(html, { attributes: true, attributeFilter: ['data-theme'] });

/* ============================================================
   KEYBOARD NAVIGATION ACCESSIBILITY
   ============================================================ */
document.addEventListener('keydown', e => {
  // Tab trap for lightbox
  if (!lightbox.classList.contains('hidden')) {
    if (e.key === 'Tab') {
      e.preventDefault();
      lbClose.focus();
    }
  }
});

/* ============================================================
   INIT
   ============================================================ */
// Run counter check on load too
window.addEventListener('scroll', runScrollCounters, { passive: true });
updateActiveNavLink();

// Initial reveal check for elements in viewport
setTimeout(() => {
  document.querySelectorAll('.reveal').forEach(el => {
    const rect = el.getBoundingClientRect();
    if (rect.top < window.innerHeight * 0.92) {
      el.classList.add('visible');
    }
  });
}, 100);

console.log('%c🌊 BluePlanet — Life Below Water', 'color:#00b4d8;font-size:20px;font-weight:bold;');
console.log('%cSDG Goal 14 | Protect our oceans', 'color:#90c4d8;font-size:13px;');