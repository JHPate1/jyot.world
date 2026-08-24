// jyot.world v5.03 — no deps, no build step
'use strict';

const FALLBACK = {
  meta: {
    title: 'jyot.world', version: '5.03',
    weather: { lat: 36.99, lon: -79.89, timezone: 'America/New_York' },
    spotify: { playlistId: '37i9dQZF1DXcBWIGoYBM5M' }
  },
  schedule: {
    default: [
      { name: 'Bus Pickup',           start: '07:30', end: '08:45' },
      { name: 'Programming',          start: '08:45', end: '10:00' },
      { name: 'Intermission',         start: '10:00', end: '10:07' },
      { name: 'Honors English 10',    start: '10:08', end: '11:33' },
      { name: 'Intermission',         start: '11:33', end: '11:40' },
      { name: 'Lunch',                start: '11:40', end: '12:04' },
      { name: 'Intermission',         start: '12:04', end: '12:11' },
      { name: 'Chemistry',            start: '12:11', end: '13:35' },
      { name: 'Intermission',         start: '13:35', end: '13:41' },
      { name: 'Electronic Systems I', start: '13:41', end: '15:15' },
      { name: 'Online / Work',        start: '15:15', end: '22:00' }
    ],
    saturday: [
      { name: 'Sleep In',  start: '08:00', end: '11:00' },
      { name: 'Projects',  start: '11:00', end: '18:00' },
      { name: 'Free Time', start: '18:00', end: '23:59' }
    ],
    sunday: [
      { name: 'Sleep In',      start: '08:00', end: '11:00' },
      { name: 'Projects',      start: '11:00', end: '17:00' },
      { name: 'Prep for Week', start: '17:00', end: '21:00' },
      { name: 'Wind Down',     start: '21:00', end: '23:00' }
    ]
  },
  todos: [
    { text: 'Finish chemistry assignment', done: false },
    { text: 'Review C++ compiler code', done: true },
    { text: 'Read Honors English chapter', done: false },
    { text: 'Electronic Systems lab schematic', done: false }
  ],
  posts: [
    { author: '@jyot', text: 'Refactored the dashboard and split the js out of the html.', time: '10m ago' },
    { author: '@jyot', text: 'Compiler tests passed.', time: '2h ago' }
  ],
  links: [
    { name: 'github',   url: 'https://github.com' },
    { name: 'gmail',    url: 'https://gmail.com' },
    { name: 'youtube',  url: 'https://youtube.com' },
    { name: 'archwiki', url: 'https://wiki.archlinux.org' }
  ],
  quotes: [
    { text: 'First, solve the problem. Then, write the code.', author: 'John Johnson' },
    { text: 'Simplicity is prerequisite for reliability.', author: 'Edsger W. Dijkstra' },
    { text: 'The best error message is the one that never shows up.', author: 'Thomas Fuchs' },
    { text: 'Talk is cheap. Show me the code.', author: 'Linus Torvalds' },
    { text: 'Programs must be written for people to read, and only incidentally for machines to execute.', author: 'Harold Abelson' },
    { text: 'Fear is the mind-killer.', author: 'Frank Herbert' }
  ],
  notes: ''
};

const DAYS = ['sunday','monday','tuesday','wednesday','thursday','friday','saturday'];
const DAY_ABBR = ['SUN','MON','TUE','WED','THU','FRI','SAT'];
const TZ = 'America/New_York';
const THEMES = ['terminal','amber','blue','red','spice'];
const WORLD_CITIES = [
  { city: 'New York', tz: 'America/New_York',  lat: 40.71, lon: -74.01 },
  { city: 'London',   tz: 'Europe/London',     lat: 51.51, lon: -0.13  },
  { city: 'Tokyo',    tz: 'Asia/Tokyo',        lat: 35.68, lon: 139.69 },
  { city: 'Sydney',   tz: 'Australia/Sydney',  lat: -33.87, lon: 151.21 },
  { city: 'Dubai',    tz: 'Asia/Dubai',        lat: 25.20, lon: 55.27  },
  { city: 'Shanghai', tz: 'Asia/Shanghai',     lat: 31.23, lon: 121.47 }
];
const CRYPTOS = ['bitcoin','ethereum','solana','dogecoin','cardano'];
const CRYPTO_SYMBOLS = { bitcoin: 'BTC', ethereum: 'ETH', solana: 'SOL', dogecoin: 'DOGE', cardano: 'ADA' };

// WMO weather code -> [emoji, short label]
const WCODES = {
  0:['☀️','Clear'], 1:['🌤️','Mainly Clear'], 2:['⛅','Partly Cloudy'], 3:['☁️','Overcast'],
  45:['🌫️','Fog'], 48:['🌫️','Rime Fog'],
  51:['🌦️','Lt Drizzle'], 53:['🌦️','Drizzle'], 55:['🌧️','Hv Drizzle'],
  56:['🌧️','Frz Drizzle'], 57:['🌧️','Frz Drizzle'],
  61:['🌧️','Lt Rain'], 63:['🌧️','Rain'], 65:['🌧️','Hv Rain'],
  66:['🌧️','Frz Rain'], 67:['🌧️','Frz Rain'],
  71:['🌨️','Lt Snow'], 73:['🌨️','Snow'], 75:['❄️','Hv Snow'],
  77:['🌨️','Snow Grains'],
  80:['🌦️','Lt Showers'], 81:['🌧️','Showers'], 82:['⛈️','Hv Showers'],
  85:['🌨️','Snow Showers'], 86:['🌨️','Snow Showers'],
  95:['⛈️','T-Storm'], 96:['⛈️','T-Storm'], 99:['⛈️','T-Storm']
};

// ── state ──
let cfg = {}, state = {}, dayOffset = 0;
const sessionStart = Date.now();
let weatherUnit = 'imperial';
let currentTheme = 'terminal';
let achievements = new Set();
let themesTried = new Set(['terminal']);
let lastActivity = Date.now();
let pomoInterval = null, pomoSeconds = 1500, pomoRunning = false, pomoPhase = 'work', pomoRounds = 0;
let snakeGame = null;
let audioCtx = null;
let matrixOn = false, matrixTimer = null;
let screensaverActive = false;
let worldWeatherCache = {};
let cpu = 30, ram = 45, net = 12, gpu = 18;

const $ = id => document.getElementById(id);
const estNow = () => new Date(new Date().toLocaleString('en-US', { timeZone: TZ }));
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const pad = n => String(n).padStart(2, '0');

// ── audio ──
function initAudio() {
  if (audioCtx) return;
  try { audioCtx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) {}
}

function beep(freq = 440, dur = 0.08, type = 'square', vol = 0.04) {
  if (!audioCtx) return;
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(vol, audioCtx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + dur);
  osc.connect(gain).connect(audioCtx.destination);
  osc.start();
  osc.stop(audioCtx.currentTime + dur);
}

const sfx = {
  click: () => beep(800, 0.03, 'square', 0.02),
  type: () => beep(1200, 0.02, 'square', 0.015),
  enter: () => beep(600, 0.06, 'square', 0.03),
  error: () => { beep(200, 0.1, 'sawtooth', 0.04); setTimeout(() => beep(150, 0.1, 'sawtooth', 0.04), 80); },
  boot: () => { beep(330, 0.1); setTimeout(() => beep(440, 0.1), 100); setTimeout(() => beep(660, 0.15), 200); },
  achievement: () => { [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => beep(f, 0.12, 'sine', 0.05), i * 80)); },
  glitch: () => beep(120, 0.15, 'sawtooth', 0.05),
  coin: () => { beep(988, 0.05, 'square', 0.04); setTimeout(() => beep(1319, 0.08, 'square', 0.04), 50); }
};

// ── themes ──
function cycleTheme() {
  currentTheme = THEMES[(THEMES.indexOf(currentTheme) + 1) % THEMES.length];
  document.body.dataset.theme = currentTheme;
  $('themePill').textContent = currentTheme;
  themesTried.add(currentTheme);
  sfx.click();
  if (currentTheme === 'spice') unlockAchievement('spice');
  if (themesTried.size === THEMES.length) unlockAchievement('themeAll');
}

// ── achievements ──
const ACHIEVEMENTS = {
  firstCmd:    { icon: '⌨️', title: 'Hello, World', desc: 'ran your first command' },
  explorer:    { icon: '🗺️', title: 'Explorer', desc: 'cycled through all schedule days' },
  matrix:      { icon: '💊', title: 'Red Pill', desc: 'entered the matrix' },
  glitch:      { icon: '📺', title: 'Signal Lost', desc: 'triggered a glitch' },
  coffee:      { icon: '☕', title: 'Caffeinated', desc: 'brewed coffee' },
  snake:       { icon: '🐍', title: 'Snake Charmer', desc: 'played snake' },
  hacker:      { icon: '💀', title: 'Hackerman', desc: 'ran the hack sequence' },
  pomo:        { icon: '🍅', title: 'Focus Master', desc: 'finished a pomodoro round' },
  spice:       { icon: '🌶️', title: 'The Sleeper Has Awakened', desc: 'switched to spice theme' },
  konami:      { icon: '🎮', title: 'Konami', desc: '↑↑↓↓←→←→ B A' },
  themeAll:    { icon: '🎨', title: 'Chameleon', desc: 'tried every theme' },
  shortcut:    { icon: '❓', title: 'Inquisitive', desc: 'opened the shortcut overlay' },
  idle:        { icon: '😴', title: 'AFK', desc: 'let the screensaver kick in' },
  logoRampage: { icon: '💥', title: 'Destabilized', desc: 'clicked the logo 5 times' }
};

function unlockAchievement(key) {
  if (achievements.has(key)) return;
  achievements.add(key);
  const def = ACHIEVEMENTS[key];
  if (!def) return;
  $('achIcon').textContent = def.icon;
  $('achTitle').textContent = def.title;
  $('achDesc').textContent = def.desc;
  const toast = $('achievementToast');
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 4000);
  $('achCount').textContent = achievements.size;
  sfx.achievement();
}

// ── particles ──
function initParticles() {
  const canvas = $('particleCanvas');
  const ctx = canvas.getContext('2d');
  let particles = [];

  function resize() {
    canvas.width = innerWidth;
    canvas.height = innerHeight;
    const count = Math.floor((canvas.width * canvas.height) / 15000);
    particles = Array.from({ length: count }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      vx: (Math.random() - 0.5) * 0.3,
      vy: (Math.random() - 0.5) * 0.3,
      size: Math.random() * 1.5 + 0.5,
      alpha: Math.random() * 0.5 + 0.1
    }));
  }
  resize();
  addEventListener('resize', resize);

  function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const accent = getComputedStyle(document.body).getPropertyValue('--accent').trim();
    particles.forEach(p => {
      p.x += p.vx; p.y += p.vy;
      if (p.x < 0) p.x = canvas.width;
      if (p.x > canvas.width) p.x = 0;
      if (p.y < 0) p.y = canvas.height;
      if (p.y > canvas.height) p.y = 0;
      ctx.fillStyle = accent;
      ctx.globalAlpha = p.alpha;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.globalAlpha = 0.12;
    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const dx = particles[i].x - particles[j].x;
        const dy = particles[i].y - particles[j].y;
        if (dx * dx + dy * dy < 14400) {
          ctx.strokeStyle = accent;
          ctx.lineWidth = 0.5;
          ctx.beginPath();
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(particles[j].x, particles[j].y);
          ctx.stroke();
        }
      }
    }
    ctx.globalAlpha = 1;
    requestAnimationFrame(draw);
  }
  draw();
}

// ── glitch ──
function glitch(duration = 300) {
  const o = $('glitchOverlay');
  o.classList.add('active');
  setTimeout(() => o.classList.remove('active'), duration);
  sfx.glitch();
  unlockAchievement('glitch');
}
setInterval(() => { if (Math.random() < 0.1) glitch(150); }, 3000);

// ── screensaver ──
const IDLE_MS = 60000;
let ssCanvas, ssCtx, ssStars = [];

function resetIdle() {
  lastActivity = Date.now();
  if (screensaverActive) {
    screensaverActive = false;
    $('screensaver').classList.remove('active');
  }
}

function checkIdle() {
  if (Date.now() - lastActivity > IDLE_MS && !screensaverActive) {
    screensaverActive = true;
    $('screensaver').classList.add('active');
    unlockAchievement('idle');
    startScreensaverAnim();
  }
}

function startScreensaverAnim() {
  ssCanvas = $('screensaverCanvas');
  ssCtx = ssCanvas.getContext('2d');
  ssCanvas.width = innerWidth;
  ssCanvas.height = innerHeight;
  ssStars = Array.from({ length: 200 }, () => ({
    x: Math.random() * ssCanvas.width,
    y: Math.random() * ssCanvas.height,
    z: Math.random() * 1000,
    pz: 0
  }));

  function anim() {
    if (!screensaverActive) return;
    ssCtx.fillStyle = 'rgba(4,4,5,0.3)';
    ssCtx.fillRect(0, 0, ssCanvas.width, ssCanvas.height);
    const accent = getComputedStyle(document.body).getPropertyValue('--accent').trim();
    ssCtx.fillStyle = accent;
    ssStars.forEach(s => {
      s.pz = s.z;
      s.z -= 5;
      if (s.z <= 0) {
        s.z = 1000;
        s.x = Math.random() * ssCanvas.width;
        s.y = Math.random() * ssCanvas.height;
        s.pz = s.z;
      }
      const sx = (s.x - ssCanvas.width / 2) * (500 / s.z) + ssCanvas.width / 2;
      const sy = (s.y - ssCanvas.height / 2) * (500 / s.z) + ssCanvas.height / 2;
      const psx = (s.x - ssCanvas.width / 2) * (500 / s.pz) + ssCanvas.width / 2;
      const psy = (s.y - ssCanvas.height / 2) * (500 / s.pz) + ssCanvas.height / 2;
      ssCtx.strokeStyle = accent;
      ssCtx.lineWidth = Math.max(0.5, (1 - s.z / 1000) * 3);
      ssCtx.beginPath();
      ssCtx.moveTo(psx, psy);
      ssCtx.lineTo(sx, sy);
      ssCtx.stroke();
    });
    requestAnimationFrame(anim);
  }
  anim();
}

['mousemove','keydown','click','touchstart'].forEach(ev =>
  document.addEventListener(ev, resetIdle, { passive: true })
);
setInterval(checkIdle, 5000);

// ── data loading ──
async function loadConfig() {
  try {
    const res = await fetch('dashboard.json');
    if (!res.ok) throw new Error('HTTP ' + res.status);
    cfg = await res.json();
  } catch (err) {
    console.error('dashboard.json fetch failed:', err);
    cfg = structuredClone(FALLBACK);
    $('errorBanner').classList.add('show');
  }
  state = structuredClone(cfg);
  renderAll();
  applyMeta();
}

function applyMeta() {
  const m = state.meta || {};
  if (m.spotify && m.spotify.playlistId) {
    $('spotifyPlayer').src = 'https://open.spotify.com/embed/playlist/' + m.spotify.playlistId + '?utm_source=generator&theme=0';
  }
  if (m.title) document.title = m.title;
}

// ── schedule ──
function selectedDayName() {
  const d = estNow();
  d.setDate(d.getDate() + dayOffset);
  return DAYS[d.getDay()];
}
function selectedDayAbbr() {
  const d = estNow();
  d.setDate(d.getDate() + dayOffset);
  return DAY_ABBR[d.getDay()];
}
const isToday = () => dayOffset === 0;

function scheduleFor(dayName) {
  const sched = state.schedule || {};
  return sched[dayName] || sched.default || [];
}

function cycleDay(dir) {
  dayOffset += dir;
  if (dayOffset > 6) dayOffset = -6;
  if (dayOffset < -6) dayOffset = 6;
  renderSchedule();
  sfx.click();
}

function goToToday() {
  dayOffset = 0;
  renderSchedule();
  sfx.click();
}

function renderSchedule() {
  const dayName = selectedDayName();
  const dayShort = selectedDayAbbr();
  const sched = scheduleFor(dayName);
  const today = isToday();

  const label = $('dayLabel');
  label.textContent = today ? 'TODAY · ' + dayShort : dayShort;
  label.classList.toggle('is-today', today);

  const now = estNow();
  const curMins = now.getHours() * 60 + now.getMinutes();
  const curSecs = now.getSeconds();

  const list = $('scheduleList');
  list.innerHTML = '';

  if (!sched.length) {
    list.innerHTML = '<div style="color:#444;padding:8px;">nothing scheduled</div>';
    if (today) setFocus('offline', 'no schedule for today', '0%', '--:--', '');
    return;
  }

  let active = null;
  sched.forEach((item, i) => {
    const [sh, sm] = item.start.split(':').map(Number);
    const [eh, em] = item.end.split(':').map(Number);
    const start = sh * 60 + sm;
    const end = eh * 60 + em;
    const done = today && curMins >= end;
    const running = today && curMins >= start && curMins < end;

    if (running) {
      active = item;
      const next = sched[i + 1];
      const totalSecs = (end - start) * 60;
      const elapsed = (curMins - start) * 60 + curSecs;
      $('periodProgress').style.width = clamp(elapsed / totalSecs * 100, 0, 100) + '%';
      updateTimer((end - curMins) * 60 - curSecs, 'until ' + (next ? next.name : 'end'));
    }

    const row = document.createElement('div');
    row.className = 'schedule-item' + (running ? ' active' : '') + (done ? ' done' : '');
    const timeStr = formatTime(item.start) + ' — ' + formatTime(item.end);
    row.innerHTML = '<span class="p-name">' + item.name + '</span><span class="p-time">' + timeStr + '</span>';
    list.appendChild(row);
  });

  if (!today) return;
  if (!active) {
    setFocus('offline', 'nothing in session', '0%', '--:--', 'schedule done for today');
  } else {
    $('currentPeriod').textContent = active.name;
    $('currentClass').textContent = formatTime(active.start) + ' — ' + formatTime(active.end);
  }
}

function formatTime(t) {
  const [h, m] = t.split(':').map(Number);
  const ampm = h >= 12 ? 'PM' : 'AM';
  const hr = h % 12 || 12;
  return hr + ':' + pad(m) + ' ' + ampm;
}

function setFocus(period, cls, progress, timer, note) {
  $('currentPeriod').textContent = period;
  $('currentClass').textContent = cls;
  $('periodProgress').style.width = progress;
  $('timer').textContent = timer;
  $('timerNote').textContent = note;
}

function updateTimer(totalSecs, note) {
  totalSecs = Math.max(0, totalSecs);
  const h = Math.floor(totalSecs / 3600);
  const m = Math.floor((totalSecs % 3600) / 60);
  const s = totalSecs % 60;
  $('timer').textContent = h > 0 ? h + ':' + pad(m) + ':' + pad(s) : m + ':' + pad(s);
  $('timerNote').textContent = note;
}

// ── pomodoro ──
function pomoStart() {
  if (pomoRunning) return;
  pomoRunning = true;
  $('pomoStatus').textContent = pomoPhase === 'work' ? 'focusing' : 'break';
  sfx.click();
  pomoInterval = setInterval(() => {
    pomoSeconds--;
    if (pomoSeconds <= 0) {
      if (pomoPhase === 'work') {
        pomoRounds++;
        pomoPhase = 'break';
        pomoSeconds = 300;
        $('pomoDisplay').classList.add('break');
        $('pomoStatus').textContent = 'break';
        sfx.coin();
        unlockAchievement('pomo');
      } else {
        pomoPhase = 'work';
        pomoSeconds = 1500;
        $('pomoDisplay').classList.remove('break');
        $('pomoStatus').textContent = 'focusing';
        sfx.boot();
      }
      renderPomoDots();
    }
    renderPomoDisplay();
  }, 1000);
}

function pomoPause() {
  pomoRunning = false;
  clearInterval(pomoInterval);
  $('pomoStatus').textContent = 'paused';
  sfx.click();
}

function pomoReset() {
  pomoRunning = false;
  clearInterval(pomoInterval);
  pomoPhase = 'work';
  pomoSeconds = 1500;
  pomoRounds = 0;
  $('pomoDisplay').classList.remove('break');
  $('pomoStatus').textContent = 'ready';
  renderPomoDisplay();
  renderPomoDots();
  sfx.click();
}

function renderPomoDisplay() {
  $('pomoDisplay').textContent = pad(Math.floor(pomoSeconds / 60)) + ':' + pad(pomoSeconds % 60);
}

function renderPomoDots() {
  const dots = $('pomoDots');
  dots.innerHTML = '';
  for (let i = 0; i < 4; i++) {
    const d = document.createElement('div');
    d.className = 'pomo-dot' + (i < pomoRounds ? ' filled' : '');
    dots.appendChild(d);
  }
}

// ── world clock ──
function renderWorldClock() {
  const now = new Date();
  $('worldClock').innerHTML = WORLD_CITIES.map(({ city, tz }) => {
    const timeStr = now.toLocaleTimeString('en-US', {
      hour: '2-digit', minute: '2-digit', hour12: false, timeZone: tz
    });
    const hr = parseInt(now.toLocaleString('en-US', {
      hour: '2-digit', hour12: false, timeZone: tz
    }));
    const isNight = hr < 7 || hr > 19;
    const dnIcon = isNight ? '🌙' : '☀️';

    const w = worldWeatherCache[city];
    const wxIcon = w ? (WCODES[w.code] || ['·','?'])[0] : '·';
    const wxTemp = w ? Math.round(w.temp) + '°' : '';

    return '<div class="wc-card">' +
      '<div class="wc-info">' +
        '<div class="wc-city">' + city + '</div>' +
        '<div class="wc-time' + (isNight ? ' night' : '') + '">' + timeStr + '</div>' +
      '</div>' +
      '<div class="wc-icons">' +
        '<span class="wc-dn">' + dnIcon + '</span>' +
        '<span class="wc-wx">' + wxIcon + '</span>' +
        '<span class="wc-temp">' + wxTemp + '</span>' +
      '</div>' +
    '</div>';
  }).join('');
}

async function fetchWorldWeather() {
  const results = await Promise.allSettled(
    WORLD_CITIES.map(async ({ city, lat, lon }) => {
      const url = 'https://api.open-meteo.com/v1/forecast?latitude=' + lat +
        '&longitude=' + lon + '&current=weather_code,temperature_2m&timezone=auto';
      const res = await fetch(url);
      if (!res.ok) throw new Error('HTTP ' + res.status);
      const d = await res.json();
      return { city, code: d.current.weather_code, temp: d.current.temperature_2m };
    })
  );
  results.forEach(r => {
    if (r.status === 'fulfilled') worldWeatherCache[r.value.city] = r.value;
  });
  renderWorldClock();
}

// ── crypto ──
async function fetchCrypto() {
  const ids = CRYPTOS.join(',');
  const url = 'https://api.coingecko.com/api/v3/simple/price?ids=' + ids +
    '&vs_currencies=usd&include_24hr_change=true';
  try {
    const res = await fetch(url);
    if (!res.ok) throw new Error('HTTP ' + res.status);
    const data = await res.json();
    $('cryptoList').innerHTML = CRYPTOS.map(id => {
      const info = data[id];
      if (!info) return '';
      const price = info.usd >= 1
        ? '$' + info.usd.toLocaleString('en-US', { maximumFractionDigits: 2 })
        : '$' + info.usd.toFixed(6);
      const change = info.usd_24h_change || 0;
      const dir = change >= 0 ? 'up' : 'down';
      const sym = CRYPTO_SYMBOLS[id] || id.slice(0, 3).toUpperCase();
      return '<div class="crypto-row"><span class="crypto-symbol">' + sym + '</span>' +
        '<span><span class="crypto-price">' + price + '</span>' +
        '<span class="crypto-change ' + dir + '">' + (change >= 0 ? '+' : '') +
        change.toFixed(2) + '%</span></span></div>';
    }).join('');
  } catch (err) {
    console.error('crypto fetch failed:', err);
    $('cryptoList').innerHTML = '<div style="color:#555;font-size:12px;">crypto data unavailable</div>';
  }
}

// ── weather ──
function toggleWeatherUnit() {
  weatherUnit = weatherUnit === 'imperial' ? 'metric' : 'imperial';
  $('unitToggle').textContent = weatherUnit === 'imperial' ? '°F' : '°C';
  fetchWeather();
  sfx.click();
}

async function fetchWeather() {
  const w = (state.meta && state.meta.weather) || { lat: 36.99, lon: -79.89, timezone: TZ };
  const isImp = weatherUnit === 'imperial';
  const tempU = isImp ? 'fahrenheit' : 'celsius';
  const windU = isImp ? 'mph' : 'kmh';
  const windLabel = isImp ? 'mph' : 'km/h';

  const url = 'https://api.open-meteo.com/v1/forecast?latitude=' + w.lat +
    '&longitude=' + w.lon +
    '&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m' +
    '&daily=temperature_2m_max,temperature_2m_min' +
    '&temperature_unit=' + tempU + '&wind_speed_unit=' + windU +
    '&timezone=' + encodeURIComponent(w.timezone || TZ);

  try {
    const res = await fetch(url);
    if (!res.ok) throw new Error('HTTP ' + res.status);
    const d = await res.json();
    const c = d.current;
    $('weatherTemp').textContent = Math.round(c.temperature_2m) + '°';
    $('weatherDesc').textContent = (WCODES[c.weather_code] || ['?','Unknown'])[1];
    $('weatherDetail').textContent =
      'H:' + Math.round(d.daily.temperature_2m_max[0]) + '° L:' + Math.round(d.daily.temperature_2m_min[0]) +
      '° | wind ' + Math.round(c.wind_speed_10m) + ' ' + windLabel +
      ' | ' + c.relative_humidity_2m + '% humidity';
  } catch (err) {
    console.error('weather fetch failed:', err);
    $('weatherTemp').textContent = '--°';
    $('weatherDesc').textContent = 'unavailable';
    $('weatherDetail').textContent = 'could not fetch weather';
  }
}

// ── system monitor ──
function updateSysmon() {
  cpu = clamp(cpu + (Math.random() - 0.5) * 15, 5, 85);
  ram = clamp(ram + (Math.random() - 0.5) * 5, 30, 75);
  net = clamp(net + (Math.random() - 0.5) * 20, 2, 90);
  gpu = clamp(gpu + (Math.random() - 0.5) * 25, 5, 95);

  [['cpu', cpu], ['ram', ram], ['net', net], ['gpu', gpu]].forEach(([p, v]) => {
    const pct = Math.round(v);
    $(p + 'Fill').style.width = pct + '%';
    const el = $(p + 'Val');
    el.textContent = pct + '%';
    el.className = 'sysmon-val' + (pct > 75 ? ' crit' : pct > 50 ? ' warn' : '');
  });
}
setInterval(updateSysmon, 2000);

// ── render ──
function renderAll() {
  renderSchedule();
  renderTodos();
  renderFeed();
  renderLinks();
  renderQuote();
  renderPomoDisplay();
  renderPomoDots();
  $('notesArea').value = state.notes || '';
}

function renderLinks() {
  $('linkList').innerHTML = (state.links || [])
    .map(l => '<a class="link-item" href="' + l.url + '" target="_blank">' + l.name + '</a>')
    .join('');
}

function renderQuote() {
  const quotes = state.quotes || [];
  if (!quotes.length) return;
  const q = quotes[estNow().getDate() % quotes.length];
  $('quoteText').textContent = '"' + q.text + '"';
  $('quoteAuthor').textContent = '— ' + q.author;
}

function renderFeed() {
  $('blogFeed').innerHTML = (state.posts || [])
    .map(p => '<div class="blog-post"><div class="blog-post-header">' +
      '<span class="blog-post-author">' + p.author + '</span>' +
      '<span>' + p.time + '</span></div>' +
      '<div class="blog-post-text">' + p.text + '</div></div>')
    .join('');
}

function renderTodos() {
  const todos = state.todos || [];
  $('todoList').innerHTML = todos
    .map(t => '<li class="todo-item' + (t.done ? ' done' : '') + '">' +
      '<span class="todo-check">' + (t.done ? '✓' : '') + '</span>' +
      '<span>' + t.text + '</span></li>')
    .join('');
  const done = todos.filter(t => t.done).length;
  $('taskCount').textContent = done + '/' + todos.length;
}

// ── clock + uptime ──
function tick() {
  $('clock').textContent = new Date().toLocaleTimeString('en-US', {
    hour: 'numeric', minute: '2-digit', second: '2-digit', hour12: true, timeZone: TZ
  });
  const elapsed = Math.floor((Date.now() - sessionStart) / 1000);
  $('uptimeVal').textContent =
    pad(Math.floor(elapsed / 3600)) + ':' +
    pad(Math.floor(elapsed % 3600 / 60)) + ':' +
    pad(elapsed % 60);
  $('livePulse').style.color = new Date().getSeconds() % 2 === 0 ? 'var(--accent)' : '#222';
  if (isToday()) renderSchedule();
  renderWorldClock();
}
setInterval(tick, 1000);

// ── cursor trail ──
if (!('ontouchstart' in window) && window.matchMedia('(hover: hover)').matches) {
  document.addEventListener('mousemove', e => {
    const dot = document.createElement('div');
    dot.className = 'trail-dot';
    dot.style.cssText = 'left:' + e.clientX + 'px;top:' + e.clientY + 'px;';
    document.body.appendChild(dot);
    dot.animate(
      [{ opacity: 0.8, transform: 'scale(1)' }, { opacity: 0, transform: 'scale(.3)' }],
      { duration: 500, easing: 'ease-out' }
    );
    setTimeout(() => dot.remove(), 500);
  });
}
// ── terminal ──
const termInput = $('terminalInput');
const termOutput = $('terminalOutput');
let history = [], histIdx = -1, firstCmd = true;

function termPrint(text, cls) {
  const line = document.createElement('div');
  line.className = 'term-line' + (cls ? ' ' + cls : '');
  line.textContent = text;
  termOutput.appendChild(line);
  termOutput.scrollTop = termOutput.scrollHeight;
}

function termShow() { termOutput.classList.add('show'); }
function termHide() {
  setTimeout(() => {
    if (!termOutput.querySelector('.term-line') && !snakeGame) termOutput.classList.remove('show');
  }, 5000);
}

function hackSequence() {
  const lines = [
    'scanning target 192.168.1.1...',
    'port 22 open — ssh brute force',
    'trying root:admin... denied',
    'trying root:toor... denied',
    'trying root:password123... granted',
    'escalating privileges...',
    'sudo su -',
    '# whoami -> root',
    '# cat /etc/shadow | grep jyot',
    'jyot:$6$xH3l:19432:0:99999:7:::',
    'decrypting hash with john --wordlist=rockyou.txt',
    'cracked: password = "spiceMustFlow"',
    'exfiltrating data... 100%',
    'covering tracks... rm -rf /var/log/auth.log',
    'connection closed. you are now a ghost.'
  ];
  lines.forEach((l, i) => {
    setTimeout(() => {
      termPrint(l, i > 8 ? 'success' : i > 4 ? 'err' : 'info');
      sfx.type();
      if (i === lines.length - 1) {
        termPrint('hack complete. no real systems were harmed.', 'success');
        unlockAchievement('hacker');
      }
    }, i * 250);
  });
}

// ── snake game (canvas, self-contained) ──
function startSnake() {
  if (snakeGame) {
    termPrint('snake already running — finish your current game first', 'err');
    return;
  }

  const GRID = 20, CELL = 14;
  const canvas = document.createElement('canvas');
  canvas.className = 'snake-canvas';
  canvas.width = GRID * CELL;
  canvas.height = GRID * CELL;
  const ctx = canvas.getContext('2d');

  const wrap = document.createElement('div');
  wrap.className = 'snake-wrap';
  wrap.appendChild(canvas);

  const scoreEl = document.createElement('div');
  scoreEl.className = 'snake-score';
  scoreEl.textContent = 'score: 0  ·  wasd or arrows';
  wrap.appendChild(scoreEl);

  termOutput.appendChild(wrap);
  termShow();

  let snake = [{ x: 10, y: 10 }];
  let dir = { x: 1, y: 0 };
  let nextDir = { x: 1, y: 0 };
  let food = spawnFood();
  let score = 0;
  let alive = true;

  function spawnFood() {
    let f;
    do {
      f = { x: Math.floor(Math.random() * GRID), y: Math.floor(Math.random() * GRID) };
    } while (snake.some(s => s.x === f.x && s.y === f.y));
    return f;
  }

  function draw() {
    ctx.fillStyle = '#080808';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // food
    ctx.fillStyle = '#ff3366';
    ctx.fillRect(food.x * CELL + 1, food.y * CELL + 1, CELL - 2, CELL - 2);

    // snake
    snake.forEach((s, i) => {
      if (i === 0) ctx.fillStyle = getComputedStyle(document.body).getPropertyValue('--accent').trim() || '#00ff66';
      else ctx.fillStyle = getComputedStyle(document.body).getPropertyValue('--accent-dim').trim() || '#008833';
      ctx.fillRect(s.x * CELL + 1, s.y * CELL + 1, CELL - 2, CELL - 2);
    });
  }

  function step() {
    if (!alive) return;

    // apply queued direction (prevent 180 turns)
    if (nextDir.x !== -dir.x || nextDir.y !== -dir.y) {
      dir = nextDir;
    }

    const head = { x: snake[0].x + dir.x, y: snake[0].y + dir.y };

    // wall collision
    if (head.x < 0 || head.x >= GRID || head.y < 0 || head.y >= GRID) {
      gameOver();
      return;
    }
    // self collision
    if (snake.some(s => s.x === head.x && s.y === head.y)) {
      gameOver();
      return;
    }

    snake.unshift(head);

    if (head.x === food.x && head.y === food.y) {
      score++;
      scoreEl.textContent = 'score: ' + score + '  ·  wasd or arrows';
      sfx.coin();
      food = spawnFood();
    } else {
      snake.pop();
    }

    draw();
  }

  function gameOver() {
    alive = false;
    clearInterval(loop);
    scoreEl.textContent = 'game over — score: ' + score + '  ·  press esc or type to dismiss';
    sfx.error();
    termPrint('snake: game over, score ' + score, 'err');
    unlockAchievement('snake');
  }

  function setDir(dx, dy) {
    nextDir = { x: dx, y: dy };
  }

  function destroy() {
    clearInterval(loop);
    alive = false;
    wrap.remove();
    snakeGame = null;
  }

  draw();
  const loop = setInterval(step, 120);

  snakeGame = { setDir, destroy, wrap };
}

// ── terminal commands ──
const cmds = {
  help: () => {
    termPrint('commands:', 'info');
    [
      '  help              this list',
      '  clear             clear output',
      '  time              current time',
      '  date              current date',
      '  weather           refresh weather',
      '  schedule [day]    show schedule (today, monday, etc.)',
      '  tasks             list tasks',
      '  links             list links',
      '  notes             show notes',
      '  uptime            session uptime',
      '  glitch            screen glitch',
      '  matrix            enter the matrix',
      '  coffee            brew coffee',
      '  snake             play snake',
      '  hack              hack sequence',
      '  theme [name]      switch theme (terminal/amber/blue/red/spice)',
      '  pomo              pomodoro status',
      '  achievements      list unlocked',
      '  shortcuts         show shortcuts',
      '  about             about this site',
      '  echo <text>       print text'
    ].forEach(l => termPrint(l));
  },

  clear: () => {
    termOutput.innerHTML = '';
    termOutput.classList.remove('show');
    if (snakeGame) { snakeGame.destroy(); }
  },

  time: () => termPrint(new Date().toLocaleTimeString('en-US', {
    hour: 'numeric', minute: '2-digit', second: '2-digit', hour12: true, timeZone: TZ
  }), 'info'),

  date: () => termPrint(new Date().toLocaleDateString('en-US', {
    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric', timeZone: TZ
  }), 'info'),

  weather: () => {
    termPrint('refreshing weather...', 'info');
    fetchWeather();
    setTimeout(() => termPrint('done.', 'success'), 1500);
  },

  schedule: (args) => {
    let day;
    if (!args[0] || args[0] === 'today') {
      day = DAYS[estNow().getDay()];
    } else {
      const found = DAYS.find(d => d.startsWith(args[0].toLowerCase()));
      if (!found) return termPrint('unknown day: ' + args[0], 'err');
      day = found;
    }
    const sched = scheduleFor(day);
    termPrint('schedule for ' + day + ':', 'info');
    if (!sched.length) return termPrint('  (nothing scheduled)');
    sched.forEach(item => {
      termPrint('  ' + formatTime(item.start) + ' — ' + formatTime(item.end) + '  ' + item.name);
    });
  },

  tasks: () => {
    termPrint('tasks:', 'info');
    const todos = state.todos || [];
    if (!todos.length) return termPrint('  (none)');
    todos.forEach((t, i) => termPrint('  ' + (i + 1) + '. [' + (t.done ? 'x' : ' ') + '] ' + t.text));
  },

  links: () => {
    termPrint('links:', 'info');
    const links = state.links || [];
    if (!links.length) return termPrint('  (none)');
    links.forEach((l, i) => termPrint('  ' + (i + 1) + '. ' + l.name + ' -> ' + l.url));
  },

  notes: () => {
    termPrint('notes:', 'info');
    termPrint(state.notes || '  (empty)');
  },

  uptime: () => {
    const e = Math.floor((Date.now() - sessionStart) / 1000);
    termPrint('session uptime: ' + pad(Math.floor(e / 3600)) + ':' +
      pad(Math.floor(e % 3600 / 60)) + ':' + pad(e % 60), 'info');
  },

  glitch: () => { glitch(500); termPrint('glitch triggered', 'err'); },
  matrix: () => activateMatrix(),
  coffee: () => brewCoffee(),
  snake: () => startSnake(),
  hack: () => hackSequence(),

  theme: (args) => {
    if (!args[0]) {
      termPrint('current theme: ' + currentTheme + '. available: ' + THEMES.join(', '), 'info');
      return;
    }
    const t = args[0].toLowerCase();
    if (!THEMES.includes(t)) return termPrint('unknown theme: ' + args[0] + '. available: ' + THEMES.join(', '), 'err');
    currentTheme = t;
    document.body.dataset.theme = t;
    $('themePill').textContent = t;
    themesTried.add(t);
    sfx.click();
    termPrint('theme: ' + t, 'success');
    if (t === 'spice') unlockAchievement('spice');
    if (themesTried.size === THEMES.length) unlockAchievement('themeAll');
  },

  pomo: () => {
    const phase = pomoPhase === 'work' ? 'focusing' : 'break';
    const status = pomoRunning ? 'running' : 'paused';
    termPrint('pomodoro: ' + status + ' / ' + phase + ' / rounds: ' + pomoRounds, 'info');
  },

  achievements: () => {
    if (!achievements.size) return termPrint('none unlocked yet.', 'info');
    termPrint('achievements (' + achievements.size + '):', 'info');
    achievements.forEach(key => {
      const a = ACHIEVEMENTS[key];
      if (a) termPrint('  ' + a.icon + '  ' + a.title + ' — ' + a.desc);
    });
  },

  shortcuts: () => toggleShortcuts(),

  about: () => {
    const m = state.meta || {};
    termPrint(m.title || 'jyot.world' + ' — web terminal v' + (m.version || '5.03'), 'info');
    termPrint('a crt-style personal dashboard. vanilla html/css/js, no deps, no build.');
    termPrint('type "help" for commands. try the konami code. type "spice" anywhere.');
  },

  echo: (args) => termPrint(args.join(' '))
};

termInput.addEventListener('keydown', e => {
  if (e.key === 'Enter') {
    const raw = termInput.value.trim();
    if (!raw) return;
    termPrint('$ ' + raw, 'cmd');
    history.unshift(raw);
    histIdx = -1;
    const parts = raw.split(/\s+/);
    const cmd = parts[0].toLowerCase();
    const args = parts.slice(1);
    const fn = cmds[cmd];
    if (fn) {
      fn(args);
      sfx.enter();
    } else {
      termPrint('command not found: ' + cmd + ' — type "help"', 'err');
      sfx.error();
    }
    if (firstCmd) { unlockAchievement('firstCmd'); firstCmd = false; }
    termShow();
    termHide();
    termInput.value = '';
  } else if (e.key === 'ArrowUp') {
    e.preventDefault();
    if (histIdx < history.length - 1) { histIdx++; termInput.value = history[histIdx]; }
  } else if (e.key === 'ArrowDown') {
    e.preventDefault();
    if (histIdx > 0) { histIdx--; termInput.value = history[histIdx]; }
    else { histIdx = -1; termInput.value = ''; }
  }
});

termInput.addEventListener('focus', termShow);
termInput.addEventListener('input', () => sfx.type());

// snake key routing — only when game is active and terminal input isn't focused
document.addEventListener('keydown', e => {
  if (!snakeGame) return;
  if (e.target === termInput) return;
  const map = {
    'ArrowUp': [0, -1], 'w': [0, -1], 'W': [0, -1],
    'ArrowDown': [0, 1], 's': [0, 1], 'S': [0, 1],
    'ArrowLeft': [-1, 0], 'a': [-1, 0], 'A': [-1, 0],
    'ArrowRight': [1, 0], 'd': [1, 0], 'D': [1, 0]
  };
  const d = map[e.key];
  if (d) {
    e.preventDefault();
    snakeGame.setDir(d[0], d[1]);
  }
  if (e.key === 'Escape') {
    snakeGame.destroy();
  }
});

// ── keyboard shortcuts ──
const SHORTCUTS = [
  ['?', 'show shortcuts'],
  ['t', 'cycle theme'],
  ['g', 'glitch'],
  ['m', 'matrix'],
  ['c', 'coffee'],
  ['h', 'hack'],
  ['/', 'focus terminal'],
  ['esc', 'exit overlays / snake']
];

function renderShortcuts() {
  $('shortcutList').innerHTML = SHORTCUTS.map(([k, d]) =>
    '<kbd>' + k + '</kbd><span>' + d + '</span>'
  ).join('');
}

function toggleShortcuts() {
  const o = $('shortcutOverlay');
  o.classList.toggle('show');
  if (o.classList.contains('show')) unlockAchievement('shortcut');
}

document.addEventListener('keydown', e => {
  if (e.target === termInput || e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
  if (snakeGame) return;
  switch (e.key.toLowerCase()) {
    case '?': toggleShortcuts(); break;
    case 't': cycleTheme(); break;
    case 'g': glitch(500); break;
    case 'm': activateMatrix(); break;
    case 'c': brewCoffee(); break;
    case 'h': hackSequence(); termShow(); break;
    case '/': e.preventDefault(); termInput.focus(); break;
    case 'escape':
      if (matrixOn) deactivateMatrix();
      $('shortcutOverlay').classList.remove('show');
      break;
  }
});

// ── easter eggs ──
let konami = [];
const KONAMI = ['ArrowUp','ArrowUp','ArrowDown','ArrowDown','ArrowLeft','ArrowRight','ArrowLeft','ArrowRight','b','a'];

document.addEventListener('keydown', e => {
  if (e.target === termInput) return;
  konami.push(e.key);
  if (konami.length > KONAMI.length) konami.shift();
  if (konami.join(',').toLowerCase() === KONAMI.join(',').toLowerCase()) {
    activateMatrix();
    unlockAchievement('konami');
    konami = [];
  }
});

let typeBuf = '';
document.addEventListener('keydown', e => {
  if (e.target === termInput || e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
  if (snakeGame) return;
  typeBuf = (typeBuf + e.key.toLowerCase()).slice(-10);
  if (typeBuf.endsWith('glitch')) { glitch(500); typeBuf = ''; }
  if (typeBuf.endsWith('coffee')) { brewCoffee(); typeBuf = ''; }
  if (typeBuf.endsWith('spice')) {
    currentTheme = 'spice';
    document.body.dataset.theme = 'spice';
    $('themePill').textContent = 'spice';
    unlockAchievement('spice');
    typeBuf = '';
  }
});

// ── matrix rain ──
function activateMatrix() {
  if (matrixOn) return;
  matrixOn = true;
  $('matrixOverlay').classList.add('active');
  $('matrixExitHint').classList.add('show');
  startMatrixRain();
  termPrint('welcome to the matrix. esc to exit.', 'info');
  termShow();
  unlockAchievement('matrix');
}

function deactivateMatrix() {
  if (!matrixOn) return;
  matrixOn = false;
  $('matrixOverlay').classList.remove('active');
  $('matrixExitHint').classList.remove('show');
  if (matrixTimer) { clearInterval(matrixTimer); matrixTimer = null; }
}

function startMatrixRain() {
  const canvas = $('matrixCanvas');
  const ctx = canvas.getContext('2d');
  canvas.width = innerWidth;
  canvas.height = innerHeight;
  const chars = 'アカサタナハマヤラワガザダバパ0123456789ABCDEF';
  const fontSize = 14;
  let drops = Array(Math.floor(canvas.width / fontSize)).fill(1);

  matrixTimer = setInterval(() => {
    ctx.fillStyle = 'rgba(0,0,0,0.05)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = '#00ff66';
    ctx.font = fontSize + 'px VT323';
    for (let i = 0; i < drops.length; i++) {
      ctx.fillText(chars[Math.floor(Math.random() * chars.length)], i * fontSize, drops[i] * fontSize);
      if (drops[i] * fontSize > canvas.height && Math.random() > 0.975) drops[i] = 0;
      drops[i]++;
    }
  }, 50);
}

document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && matrixOn) deactivateMatrix();
});

// ── coffee ──
function brewCoffee() {
  termPrint('brewing coffee...', 'info');
  termShow();
  for (let i = 0; i < 20; i++) {
    setTimeout(() => {
      const steam = document.createElement('div');
      steam.textContent = '~';
      steam.style.cssText = 'position:fixed;pointer-events:none;z-index:9997;color:rgba(200,200,200,0.3);font-size:14px;left:' + (40 + Math.random() * 30) + '%;bottom:50px;';
      document.body.appendChild(steam);
      steam.animate([
        { transform: 'translateY(0) scale(1)', opacity: 0.5 },
        { transform: 'translateY(-' + (200 + Math.random() * 100) + 'px) translateX(' + ((Math.random() - 0.5) * 60) + 'px) scale(2)', opacity: 0 }
      ], { duration: 2000 + Math.random() * 1000, easing: 'ease-out' });
      setTimeout(() => steam.remove(), 3000);
    }, i * 100);
  }
  unlockAchievement('coffee');
}

// ── logo click rampage ──
let logoClicks = 0, logoTimer;
$('logo').addEventListener('click', () => {
  logoClicks++;
  clearTimeout(logoTimer);
  logoTimer = setTimeout(() => { logoClicks = 0; }, 2000);
  if (logoClicks < 5) return;
  glitch(800);
  document.body.animate([
    { transform: 'translate(0,0)' },
    { transform: 'translate(-5px,2px)' },
    { transform: 'translate(5px,-2px)' },
    { transform: 'translate(-3px,3px)' },
    { transform: 'translate(0,0)' }
  ], { duration: 400, easing: 'ease-out' });
  termPrint('system destabilized', 'err');
  termShow();
  unlockAchievement('logoRampage');
  logoClicks = 0;
});

// ── boot ──
function boot() {
  const overlay = $('bootOverlay');
  const bar = $('bootBar');
  const text = $('bootText');
  const msgs = [
    'loading', 'mounting filesystems', 'fetching dashboard.json',
    'starting daemons', 'connecting to network', 'ready'
  ];
  let progress = 0, msgIdx = 0;

  const interval = setInterval(() => {
    progress = Math.min(100, progress + Math.random() * 15 + 5);
    bar.style.width = progress + '%';
    const newIdx = Math.min(Math.floor(progress / 17), msgs.length - 1);
    if (newIdx !== msgIdx) {
      msgIdx = newIdx;
      text.style.opacity = '0';
      setTimeout(() => { text.textContent = msgs[msgIdx]; text.style.opacity = '1'; }, 100);
    }
    if (progress >= 100) {
      clearInterval(interval);
      sfx.boot();
      setTimeout(() => overlay.classList.add('done'), 400);
    }
  }, 120);
}

// ── console banner ──
console.log('%c\n  jyot.world\n  web terminal v5.03\n', 'color:#00ff66;font-family:monospace;font-size:16px;font-weight:bold;');
console.log('%ctype "help" in the terminal. try the konami code. type "spice" anywhere.', 'color:#888;font-size:12px;');

// ── init ──
(async () => {
  boot();
  await loadConfig();
  tick();
  renderWorldClock();
  fetchWeather();
  fetchCrypto();
  fetchWorldWeather();
  initParticles();
  renderShortcuts();

  setInterval(fetchWeather, 600000);
  setInterval(fetchCrypto, 60000);
  setInterval(fetchWorldWeather, 600000);

  document.addEventListener('click', () => initAudio(), { once: true });
  document.addEventListener('keydown', () => initAudio(), { once: true });
})();
