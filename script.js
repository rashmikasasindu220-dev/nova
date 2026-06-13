// ===== NAVBAR SCROLL =====
const navbar = document.getElementById('navbar');
const scrollTopBtn = document.getElementById('scrollTop');

window.addEventListener('scroll', () => {
  if (window.scrollY > 50) {
    navbar.classList.add('scrolled');
    scrollTopBtn.classList.add('visible');
  } else {
    navbar.classList.remove('scrolled');
    scrollTopBtn.classList.remove('visible');
  }
});

// ===== HAMBURGER MENU =====
const hamburger = document.getElementById('hamburger');
const navLinks = document.getElementById('navLinks');

hamburger.addEventListener('click', () => {
  navLinks.classList.toggle('open');
});

// Close menu on link click
navLinks.querySelectorAll('a').forEach(link => {
  link.addEventListener('click', () => navLinks.classList.remove('open'));
});

// ===== SMOOTH ACTIVE NAV LINK =====
const sections = document.querySelectorAll('section[id]');
const navItems = document.querySelectorAll('.nav-links a');

window.addEventListener('scroll', () => {
  let current = '';
  sections.forEach(section => {
    const sectionTop = section.offsetTop - 100;
    if (window.scrollY >= sectionTop) current = section.getAttribute('id');
  });
  navItems.forEach(link => {
    link.style.color = '';
    if (link.getAttribute('href') === `#${current}`) {
      link.style.color = '#6366f1';
    }
  });
});

// ===== ANIMATED COUNTERS =====
function animateCounter(el) {
  const target = parseInt(el.getAttribute('data-target'));
  const duration = 2000;
  const step = target / (duration / 16);
  let current = 0;
  const timer = setInterval(() => {
    current += step;
    if (current >= target) {
      current = target;
      clearInterval(timer);
    }
    el.textContent = Math.floor(current);
  }, 16);
}

const counterObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      animateCounter(entry.target);
      counterObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.5 });

document.querySelectorAll('.stat-num').forEach(el => counterObserver.observe(el));

// ===== SCROLL REVEAL =====
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry, i) => {
    if (entry.isIntersecting) {
      const delay = entry.target.getAttribute('data-delay') || 0;
      setTimeout(() => {
        entry.target.classList.add('visible');
      }, parseInt(delay));
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.1 });

document.querySelectorAll(
  '.service-card, .portfolio-card, .team-card, .about-content, .contact-info, .contact-form, .section-header'
).forEach(el => {
  el.classList.add('reveal');
  revealObserver.observe(el);
});

// ===== PORTFOLIO FILTER =====
const filterBtns = document.querySelectorAll('.filter-btn');
const portfolioCards = document.querySelectorAll('.portfolio-card');

filterBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    filterBtns.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');

    const filter = btn.getAttribute('data-filter');
    portfolioCards.forEach(card => {
      const category = card.getAttribute('data-category');
      if (filter === 'all' || category === filter) {
        card.classList.remove('hidden');
        card.style.animation = 'fadeInUp 0.4s ease both';
      } else {
        card.classList.add('hidden');
      }
    });
  });
});

// ===== CONTACT FORM =====
const contactForm = document.getElementById('contactForm');
const formSuccess = document.getElementById('formSuccess');

contactForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const btn = contactForm.querySelector('button[type="submit"]');
  btn.textContent = 'Sending...';
  btn.disabled = true;

  setTimeout(() => {
    formSuccess.style.display = 'block';
    contactForm.reset();
    btn.innerHTML = 'Send Message <i class="fas fa-paper-plane"></i>';
    btn.disabled = false;
    setTimeout(() => { formSuccess.style.display = 'none'; }, 5000);
  }, 1500);
});

// ===== TYPING EFFECT (hero badge) =====
const badge = document.querySelector('.hero-badge');
if (badge) {
  badge.style.opacity = '0';
  setTimeout(() => {
    badge.style.transition = 'opacity 0.6s ease';
    badge.style.opacity = '1';
  }, 200);
}

// ===== CURSOR GLOW (desktop only) =====
if (window.innerWidth > 768) {
  const glow = document.createElement('div');
  glow.style.cssText = `
    position: fixed; width: 300px; height: 300px;
    border-radius: 50%; pointer-events: none; z-index: 0;
    background: radial-gradient(circle, rgba(99,102,241,0.06) 0%, transparent 70%);
    transform: translate(-50%, -50%);
    transition: left 0.15s ease, top 0.15s ease;
  `;
  document.body.appendChild(glow);
  document.addEventListener('mousemove', (e) => {
    glow.style.left = e.clientX + 'px';
    glow.style.top = e.clientY + 'px';
  });
}


// ===== NOVA AI CHATBOT - ENGLISH + SINHALA =====
const chatToggle = document.getElementById('chatToggle');
const chatPanel = document.getElementById('chatPanel');
const chatClose = document.getElementById('chatClose');
const chatBody = document.getElementById('chatBody');
const chatForm = document.getElementById('chatForm');
const chatInput = document.getElementById('chatInput');
const langButtons = document.querySelectorAll('.lang-btn');
const quickQuestions = document.getElementById('quickQuestions');
let chatLang = 'en';

const novaData = {
  phone: '0762041031',
  whatsapp: 'https://wa.me/94762041031',
  email: 'novacodestudio@gmail.com',
  projects: {
    bikehub: 'https://bikehubmotors.lk/',
    gym: 'https://rashmikasasindu220-dev.github.io/Gym-Management-Web-System./',
    fashion: 'https://rashmikasasindu220-dev.github.io/fashion-store-web-system/',
    inventory: 'https://rashmikasasindu220-dev.github.io/Inventory-Sales-Web-System./#pos'
  }
};

// LIVE AI MODE
// Upload this website to PHP/cPanel hosting and add your OpenAI API key in api/config.php.
// If the API is not available, the chatbot automatically uses the offline answer system below.
const LIVE_AI_ENDPOINT = 'api/chat.php';
let chatHistory = [];

function escapeHTML(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

function formatAIReply(text) {
  const escaped = escapeHTML(text || '');
  const linked = escaped.replace(/(https?:\/\/[^\s<]+)/g, '<a href="$1" target="_blank" rel="noopener noreferrer">$1</a>');
  return linked.replace(/\n/g, '<br>');
}

function showTyping() {
  const row = document.createElement('div');
  row.className = 'bot-message typing-row';
  row.innerHTML = `<span class="bot-avatar">NC</span><div class="message-bubble typing-bubble"><span></span><span></span><span></span></div>`;
  chatBody.appendChild(row);
  chatBody.scrollTop = chatBody.scrollHeight;
  return row;
}

async function getLiveAIReply(message) {
  const res = await fetch(LIVE_AI_ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      message,
      lang: chatLang,
      history: chatHistory.slice(-8)
    })
  });

  if (!res.ok) throw new Error('AI server error');
  const data = await res.json();
  if (!data || !data.reply) throw new Error(data && data.error ? data.error : 'No AI reply');
  return data.reply;
}

const quickSets = {
  en: [
    ['What services do you offer?', 'Services'],
    ['How much does a website cost?', 'Prices'],
    ['Show your projects', 'Projects'],
    ['How can I contact Nova Code Studio?', 'Contact']
  ],
  si: [
    ['ඔයාලා කරන සේවා මොනවාද?', 'සේවා'],
    ['Website එකකට මිල කීයද?', 'මිල'],
    ['Projects බලන්න ඕන', 'Projects'],
    ['Contact කරන්නේ කොහොමද?', 'Contact']
  ]
};

function addMessage(text, sender = 'bot') {
  const row = document.createElement('div');
  row.className = sender === 'user' ? 'user-message' : 'bot-message';
  if (sender === 'bot') {
    const avatar = document.createElement('span');
    avatar.className = 'bot-avatar';
    avatar.textContent = 'NC';
    row.appendChild(avatar);
  }
  const bubble = document.createElement('div');
  bubble.className = 'message-bubble';
  bubble.innerHTML = text;
  row.appendChild(bubble);
  chatBody.appendChild(row);
  chatBody.scrollTop = chatBody.scrollHeight;
}

function normalizeText(text) {
  return text.toLowerCase().trim();
}

function getBotReply(message) {
  const msg = normalizeText(message);
  const isSinhala = chatLang === 'si' || /[\u0D80-\u0DFF]/.test(message);

  const en = {
    services: `Nova Code Studio offers:<br>• Business websites<br>• E-commerce stores<br>• Inventory & POS systems<br>• Gym management systems<br>• Admin dashboards<br>• UI/UX design<br>• Website maintenance`,
    prices: `Our starter prices:<br>• One-page website: LKR 25,000+<br>• Business website: LKR 60,000+<br>• E-commerce website: LKR 100,000+<br>• Custom software system: LKR 150,000+<br><br>Final price depends on features and design level.`,
    projects: `You can explore our live projects:<br>• <a href="${novaData.projects.bikehub}" target="_blank" rel="noopener noreferrer">BikeHub Website</a><br>• <a href="${novaData.projects.gym}" target="_blank" rel="noopener noreferrer">Gym Management System</a><br>• <a href="${novaData.projects.fashion}" target="_blank" rel="noopener noreferrer">Fashion Store System</a><br>• <a href="${novaData.projects.inventory}" target="_blank" rel="noopener noreferrer">Inventory & Sales POS</a>`,
    contact: `You can contact Nova Code Studio here:<br>Call / WhatsApp: <a href="${novaData.whatsapp}" target="_blank" rel="noopener noreferrer">${novaData.phone}</a><br>Email: <a href="mailto:${novaData.email}">${novaData.email}</a>`,
    time: `Small websites usually take 3–7 days. Business websites take 1–2 weeks. Software systems depend on features and can take 2–6 weeks.`,
    founders: `Nova Code Studio has 2 founding members:<br>• Rashmika Sasindu<br>• Chamathki Umayangana<br><br>Starting date: June 2026.`,
    greeting: `Hi! Welcome to Nova Code Studio. How can we help your business today?`,
    default: `I can help with services, prices, projects, delivery time, and contact details.<br><br>You can also WhatsApp us directly: <a href="${novaData.whatsapp}" target="_blank" rel="noopener noreferrer">${novaData.phone}</a>`
  };

  const si = {
    services: `Nova Code Studio කරන සේවා:<br>• Business websites<br>• E-commerce stores<br>• Inventory & POS systems<br>• Gym management systems<br>• Admin dashboards<br>• UI/UX design<br>• Website maintenance`,
    prices: `අපේ starting prices:<br>• One-page website: LKR 25,000+<br>• Business website: LKR 60,000+<br>• E-commerce website: LKR 100,000+<br>• Custom software system: LKR 150,000+<br><br>අවසාන මිල features සහ design level එක අනුව වෙනස් වෙනවා.`,
    projects: `අපේ live projects බලන්න:<br>• <a href="${novaData.projects.bikehub}" target="_blank" rel="noopener noreferrer">BikeHub Website</a><br>• <a href="${novaData.projects.gym}" target="_blank" rel="noopener noreferrer">Gym Management System</a><br>• <a href="${novaData.projects.fashion}" target="_blank" rel="noopener noreferrer">Fashion Store System</a><br>• <a href="${novaData.projects.inventory}" target="_blank" rel="noopener noreferrer">Inventory & Sales POS</a>`,
    contact: `Nova Code Studio contact කරන්න:<br>Call / WhatsApp: <a href="${novaData.whatsapp}" target="_blank" rel="noopener noreferrer">${novaData.phone}</a><br>Email: <a href="mailto:${novaData.email}">${novaData.email}</a>`,
    time: `Simple website එකක් සාමාන්‍යයෙන් දවස් 3–7ක්. Business website එකක් සතිය 1–2ක්. Software system එකක් features අනුව සති 2–6ක් වගේ ගන්න පුළුවන්.`,
    founders: `Nova Code Studio founding members දෙන්නෙක් ඉන්නවා:<br>• Rashmika Sasindu<br>• Chamathki Umayangana<br><br>Starting date: June 2026.`,
    greeting: `ආයුබෝවන්! Nova Code Studio වෙත සාදරයෙන් පිළිගන්නවා. ඔබේ business එකට අපි කොහොමද help කරන්නෙ?`,
    default: `මට services, prices, projects, delivery time, contact details ගැන answer කරන්න පුළුවන්.<br><br>Direct WhatsApp කරන්න: <a href="${novaData.whatsapp}" target="_blank" rel="noopener noreferrer">${novaData.phone}</a>`
  };

  const r = isSinhala ? si : en;

  if (/hello|hi|hey|ayubowan|ආයුබෝවන්|හෙලෝ|හායි/.test(msg)) return r.greeting;
  if (/service|services|website|software|ecommerce|e-commerce|ui|ux|system|සේවා|කරන|වෙබ්|සොෆ්ට්|සිස්ටම්/.test(msg)) return r.services;
  if (/price|cost|package|payment|charge|fee|මිල|කීය|ගාන|පැකේජ්|ගෙවීම/.test(msg)) return r.prices;
  if (/project|portfolio|work|demo|live|bikehub|gym|fashion|inventory|pos|projects|වැඩ|ප්‍රොජෙක්ට්|බලන්න/.test(msg)) return r.projects;
  if (/contact|call|phone|whatsapp|email|number|කතා|දුරකථන|නම්බර්|වට්සැප්|ඊමේල්|contact/.test(msg)) return r.contact;
  if (/time|deliver|delivery|days|week|කාලය|දවස්|සති|කවදා/.test(msg)) return r.time;
  if (/founder|team|member|rashmika|chamathki|starting|date|ආරම්භ|කණ්ඩායම|members|සාමාජික/.test(msg)) return r.founders;
  return r.default;
}

function renderQuickQuestions() {
  if (!quickQuestions) return;
  quickQuestions.innerHTML = '';
  quickSets[chatLang].forEach(([question, label]) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.dataset.question = question;
    btn.textContent = label;
    quickQuestions.appendChild(btn);
  });
}

if (chatToggle && chatPanel) {
  chatToggle.addEventListener('click', () => {
    chatPanel.classList.toggle('open');
    if (chatPanel.classList.contains('open')) setTimeout(() => chatInput && chatInput.focus(), 180);
  });
}
if (chatClose && chatPanel) {
  chatClose.addEventListener('click', () => chatPanel.classList.remove('open'));
}
if (chatForm) {
  chatForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const text = chatInput.value.trim();
    if (!text) return;

    addMessage(text, 'user');
    chatHistory.push({ role: 'user', content: text });
    chatInput.value = '';

    const typing = showTyping();
    try {
      const aiReply = await getLiveAIReply(text);
      typing.remove();
      addMessage(formatAIReply(aiReply), 'bot');
      chatHistory.push({ role: 'assistant', content: aiReply });
    } catch (err) {
      // Offline fallback: still answers common Nova Code Studio questions without API/hosting.
      typing.remove();
      const fallback = getBotReply(text);
      addMessage(fallback, 'bot');
      chatHistory.push({ role: 'assistant', content: fallback.replace(/<[^>]*>/g, ' ') });
    }
  });
}
langButtons.forEach(btn => {
  btn.addEventListener('click', () => {
    langButtons.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    chatLang = btn.dataset.lang;
    renderQuickQuestions();
    addMessage(chatLang === 'si'
      ? 'සිංහල mode එක activate වුණා. Services, prices, projects, contact ගැන අහන්න.'
      : 'English mode activated. Ask about services, prices, projects, or contact details.', 'bot');
  });
});
if (quickQuestions) {
  quickQuestions.addEventListener('click', async (e) => {
    const btn = e.target.closest('button');
    if (!btn) return;
    const question = btn.dataset.question;
    addMessage(question, 'user');
    chatHistory.push({ role: 'user', content: question });

    const typing = showTyping();
    try {
      const aiReply = await getLiveAIReply(question);
      typing.remove();
      addMessage(formatAIReply(aiReply), 'bot');
      chatHistory.push({ role: 'assistant', content: aiReply });
    } catch (err) {
      typing.remove();
      const fallback = getBotReply(question);
      addMessage(fallback, 'bot');
      chatHistory.push({ role: 'assistant', content: fallback.replace(/<[^>]*>/g, ' ') });
    }
  });
}
renderQuickQuestions();
