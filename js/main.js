/* ═══════════════════════════════════════════════════════
   ЛЮБА · Nova — main.js  (complete clean rewrite)
   ═══════════════════════════════════════════════════════ */

/* ── AUDIO ─────────────────────────────────────────── */
const mainAudio = new Audio('audio/main-bg.mp3');
const quizAudio = new Audio('audio/quiz-bg.mp3');
mainAudio.loop = true;  mainAudio.volume = 0.30;
quizAudio.loop = true;  quizAudio.volume = 0.00;
let audioPlaying = false;
const MAIN_VOL = 0.30;
const QUIZ_VOL = 0.38;
const FADE_MS  = 1500;

function fadeTo(audio, targetVol, ms) {
  const startVol  = audio.volume;
  const startTime = performance.now();
  (function tick(now) {
    const t    = Math.min((now - startTime) / ms, 1);
    const ease = t < 0.5 ? 2*t*t : -1+(4-2*t)*t;
    audio.volume = Math.max(0, Math.min(1, startVol + (targetVol - startVol) * ease));
    if (t < 1) requestAnimationFrame(tick);
  })(startTime);
}

function crossfade(fadeOut, fadeIn, targetVol) {
  fadeTo(fadeOut, 0, FADE_MS);
  if (fadeIn.paused) fadeIn.play().catch(() => {});
  fadeTo(fadeIn, targetVol, FADE_MS);
  setTimeout(() => fadeOut.pause(), FADE_MS + 50);
}

const audioBtn = document.getElementById('audio-btn');
audioBtn?.addEventListener('click', () => {
  if (audioPlaying) {
    fadeTo(mainAudio, 0, 600);
    fadeTo(quizAudio, 0, 600);
    setTimeout(() => { mainAudio.pause(); quizAudio.pause(); }, 650);
    audioBtn.classList.remove('playing'); audioPlaying = false;
  } else {
    mainAudio.volume = 0;
    mainAudio.play().catch(() => {});
    fadeTo(mainAudio, MAIN_VOL, 800);
    audioBtn.classList.add('playing'); audioPlaying = true;
  }
});

/* ── OPENING SCREEN ────────────────────────────────── */
const actOpening = document.getElementById('act-opening');
const mainEl     = document.getElementById('main');

function openSite() {
  if (actOpening?.classList.contains('gone')) return;
  actOpening?.classList.add('gone');
  mainEl?.classList.add('visible');
  if (!audioPlaying) {
    mainAudio.volume = 0;
    mainAudio.play().catch(() => {});
    fadeTo(mainAudio, MAIN_VOL, 1200);
    audioBtn?.classList.add('playing');
    audioPlaying = true;
  }
}

document.getElementById('open-btn')?.addEventListener('click', openSite);

let skipEnabled = false;
setTimeout(() => { skipEnabled = true; }, 1200);
actOpening?.addEventListener('click', (e) => {
  if (!skipEnabled) return;
  if (e.target.id === 'open-btn') return;
  openSite();
});
actOpening?.addEventListener('touchstart', (e) => {
  if (!skipEnabled) return;
  if (e.target.id === 'open-btn') return;
  openSite();
}, { passive: true });

/* ── HERO SLIDER ───────────────────────────────────── */
const heroSlides = document.querySelectorAll('.hero-slide');
let slideIdx = 0;
if (heroSlides.length > 1) {
  setInterval(() => {
    heroSlides[slideIdx].classList.remove('active');
    slideIdx = (slideIdx + 1) % heroSlides.length;
    heroSlides[slideIdx].classList.add('active');
  }, 7000);
}

/* ── PLURALISATION ─────────────────────────────────── */
function plural(n, one, few, many) {
  const a = Math.abs(n) % 100, m = a % 10;
  if (a > 10 && a < 20) return many;
  if (m === 1) return one;
  if (m >= 2 && m <= 4) return few;
  return many;
}
const pf = {
  years:  n => plural(n, 'год',     'года',    'лет'),
  months: n => plural(n, 'месяц',   'месяца',  'месяцев'),
  days:   n => plural(n, 'день',    'дня',     'дней'),
  hours:  n => plural(n, 'час',     'часа',    'часов'),
  mins:   n => plural(n, 'минута',  'минуты',  'минут'),
  secs:   n => plural(n, 'секунда', 'секунды', 'секунд'),
};

/* ── COUNTER ───────────────────────────────────────── */
const BIRTH = new Date(1989, 4, 29, 13, 30, 0);
const pad   = n => String(n).padStart(2, '0');

function calcAge() {
  const d = Date.now() - BIRTH.getTime();
  const ts = Math.floor(d / 1000), tm = Math.floor(ts / 60),
        th = Math.floor(tm / 60),  td = Math.floor(th / 24);
  return {
    years:  Math.floor(td / 365.25),
    months: Math.floor((td % 365.25) / 30.44),
    days:   Math.floor((td % 365.25) % 30.44),
    hours:  th % 24, mins: tm % 60, secs: ts % 60,
  };
}

let counterStarted = false;

function animateNum(elId, lblId, key, target, dur) {
  const el = document.getElementById(elId), lb = document.getElementById(lblId);
  const start = performance.now();
  (function tick(now) {
    const t = Math.min((now - start) / dur, 1);
    const ease = 1 - Math.pow(1 - t, 4);
    const v = Math.round(target * ease);
    if (el)  el.textContent  = key === 'years' ? String(v) : pad(v);
    if (lb)  lb.textContent  = pf[key](v);
    if (t < 1) requestAnimationFrame(tick);
  })(start);
}

function startCounter() {
  if (counterStarted) return;
  counterStarted = true;
  const v = calcAge();
  animateNum('cnt-years',  'lbl-years',  'years',  v.years,  1600);
  animateNum('cnt-months', 'lbl-months', 'months', v.months, 1300);
  animateNum('cnt-days',   'lbl-days',   'days',   v.days,   1000);
  animateNum('cnt-hours',  'lbl-hours',  'hours',  v.hours,  800);
  animateNum('cnt-mins',   'lbl-mins',   'mins',   v.mins,   600);
  animateNum('cnt-secs',   'lbl-secs',   'secs',   v.secs,   400);
}

setInterval(() => {
  if (!counterStarted) return;
  const v = calcAge();
  const keys = ['years','months','days','hours','mins','secs'];
  keys.forEach(k => {
    const el = document.getElementById('cnt-' + k);
    const lb = document.getElementById('lbl-' + k);
    if (el) el.textContent = k === 'years' ? String(v[k]) : pad(v[k]);
    if (lb) lb.textContent = pf[k](v[k]);
  });
}, 1000);

/* ── SCROLL REVEAL ─────────────────────────────────── */
const revealObs = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (!e.isIntersecting) return;
    e.target.classList.add('on');
    if (e.target.id === 'counter-grid') startCounter();
    revealObs.unobserve(e.target);
  });
}, { threshold: 0.12 });
document.querySelectorAll('.reveal, #counter-grid').forEach(el => revealObs.observe(el));

/* ── TYPEWRITER LETTER ─────────────────────────────── */
const letterTexts = [
  'Зайка, ты сейчас далеко — в солнечной Валенсии, и между нами километры, горы, моря и пара часовых поясов.',
  'Сегодня тебе исполняется 37, но для меня ты всё та же — родная, удивительная девочка, которая искренне верит в чудеса. Моя невероятная трудяжка, которая способна опоздать на самолёт, но ни за что на свете не бросит недоделанную работу. Моя любимая «потом-потом» — человек, который откладывает до последнего, а потом берёт и делает всё лучше всех.',
  'Ты вредная и упрямая, непредсказуемая и внезапно нежная. Ты умеешь обнимать так, что хочется остановить время. Ты настоящая — без фильтров, без масок.',
  'Эти 2\u00A0700 километров — просто расстояние. А ты — это направление. Куда бы я ни шёл, я иду к тебе.',
];

const sleep = ms => new Promise(r => setTimeout(r, ms));
const rnd   = (a, b) => Math.floor(Math.random() * (b - a + 1)) + a;

async function runTypewriter() {
  for (let i = 0; i < letterTexts.length; i++) {
    const p   = document.getElementById('letter-p' + (i + 1));
    if (!p) continue;
    p.style.display = '';
    const tw  = p.querySelector('.tw-text');
    const cur = p.querySelector('.tw-cursor');
    if (!tw) continue;
    if (cur) cur.style.display = 'inline-block';
    const txt = letterTexts[i];
    for (let c = 0; c <= txt.length; c++) {
      tw.textContent = txt.slice(0, c);
      await sleep(rnd(13, 24));
    }
    await sleep(550);
    if (cur && i < letterTexts.length - 1) cur.style.display = 'none';
  }
  await sleep(400);
  const sig = document.getElementById('letter-sig');
  if (sig) sig.classList.add('visible');
}

let twStarted = false;
const letterSection = document.getElementById('letter');
if (letterSection) {
  new IntersectionObserver(([e], obs) => {
    if (e.isIntersecting && !twStarted) {
      twStarted = true;
      obs.disconnect();
      setTimeout(runTypewriter, 600);
    }
  }, { threshold: 0.20 }).observe(letterSection);
}

/* ── TIMELINE FILL LINE ────────────────────────────── */
const tlFill = document.getElementById('tl-fill');
const tlSect = document.getElementById('timeline');
if (tlFill && tlSect) {
  window.addEventListener('scroll', () => {
    const r = tlSect.getBoundingClientRect();
    const pct = Math.max(0, Math.min(1, (window.innerHeight - r.top) / (r.height + window.innerHeight)));
    tlFill.style.height = (pct * 100) + '%';
  }, { passive: true });
}

/* ── LIGHTBOX (десктоп — стрелки, мобильный — свайп) ── */
const lb    = document.getElementById('lightbox');
const lbImg = document.getElementById('lb-img');
const lbCap = document.getElementById('lb-cap');
let lbCur = 0;

function lbOpen(idx) {
  lbCur = ((idx % starsData.length) + starsData.length) % starsData.length;
  lbShow();
  lb?.removeAttribute('hidden');
  document.body.style.overflow = 'hidden';
}
function lbClose() {
  lb?.setAttribute('hidden', '');
  document.body.style.overflow = '';
}
function lbShow() {
  const it = starsData[lbCur];
  if (!it || !lbImg) return;
  lbImg.style.opacity = '0';
  lbImg.src = it.src;
  if (lbCap) lbCap.textContent = it.cap;
  lbImg.onload = () => { lbImg.style.transition = 'opacity .4s'; lbImg.style.opacity = '1'; };
  if (lbImg.complete && lbImg.naturalWidth) { lbImg.style.opacity = '1'; }
}

document.getElementById('lb-close')?.addEventListener('click', lbClose);
document.getElementById('lb-prev')?.addEventListener('click', e => { e.stopPropagation(); lbCur = (lbCur - 1 + starsData.length) % starsData.length; lbShow(); });
document.getElementById('lb-next')?.addEventListener('click', e => { e.stopPropagation(); lbCur = (lbCur + 1) % starsData.length; lbShow(); });
lb?.addEventListener('click', e => { if (e.target === lb) lbClose(); });
document.addEventListener('keydown', e => {
  if (!lb || lb.hasAttribute('hidden')) return;
  if (e.key === 'Escape')     lbClose();
  if (e.key === 'ArrowLeft')  { lbCur = (lbCur - 1 + starsData.length) % starsData.length; lbShow(); }
  if (e.key === 'ArrowRight') { lbCur = (lbCur + 1) % starsData.length; lbShow(); }
});
let lbTouchX = 0;
lb?.addEventListener('touchstart', e => { lbTouchX = e.touches[0].clientX; }, { passive: true });
lb?.addEventListener('touchend', e => {
  const dx = e.changedTouches[0].clientX - lbTouchX;
  if (Math.abs(dx) < 40) return;
  lbCur = dx < 0
    ? (lbCur + 1) % starsData.length
    : (lbCur - 1 + starsData.length) % starsData.length;
  lbShow();
}, { passive: true });

/* ════════════════════════════════════════════════════
   STAR MAP GALLERY
   ════════════════════════════════════════════════════ */

const starsData = [
  { src:'photos/gallery-1.jpg',  cap:'Кофе + море = идеальное утро' },
  { src:'photos/gallery-5.jpg',  cap:'Когда дарят цветы — это праздник 🌹' },
  { src:'photos/gallery-2.jpg',  cap:'Момент покоя. Редкий. 🌾' },
  { src:'photos/gallery-3.jpg',  cap:'Не думая о работе 💼' },
  { src:'photos/gallery-6.jpg',  cap:'37 — это уровень ✨' },
  { src:'photos/gallery-4.jpg',  cap:'Зима не остановит ❄️' },
  { src:'photos/gallery-7.jpg',  cap:'Красивая. Всегда. Везде. 🌹' },
  { src:'photos/gallery-8.jpg',  cap:'В своей стихии ✨' },
  { src:'photos/gallery-9.jpg',  cap:'Такой её видел только я ❤' },
  { src:'photos/gallery-10.jpg', cap:'Непредсказуемая 💕' },
  { src:'photos/gallery-11.jpg', cap:'Она не знает, как это красиво 🌸' },
  { src:'photos/gallery-12.jpg', cap:'Вот за это я и влюбился ☕' },
  { src:'photos/gallery-13.jpg', cap:'Улыбка, от которой всё хорошо 😊' },
  { src:'photos/gallery-14.jpg', cap:'Лучший вид — это она 🌹' },
  { src:'photos/gallery-15.jpg', cap:'С каждым годом лучше ✨' },
];

// Предзагружаем все фото заранее — Map src → HTMLImageElement
const _imgCache = new Map();
function preloadStarImages() {
  starsData.forEach(d => {
    if (_imgCache.has(d.src)) return;
    const img = new Image();
    img.src = d.src;
    _imgCache.set(d.src, img);
  });
}

/*
  Позиции звёзд в % от размера поля (220% × 160%).
  Расставлены вручную так, чтобы:
  — 6-7 штук попадали в начальный viewport (центр поля)
  — остальные равномерно покрывали все стороны
  — между соседними не менее ~12% по обоим осям
*/
const starPositions = [
  [18, 14], [45, 11], [72, 18], [88, 9],  [6,  28],
  [33, 32], [60, 26], [82, 38], [14, 48], [50, 44],
  [76, 55], [28, 62], [55, 70], [90, 65], [38, 80],
];

const starSizes = [28, 22, 28, 22, 20, 20, 20, 20, 18, 18, 18, 18, 18, 18, 18];

const starField = document.getElementById('star-field');
const starCanvas = document.getElementById('star-canvas');
const starWrap   = document.getElementById('star-field-wrap');
const spoOverlay = document.getElementById('star-polaroid-overlay');
const spoImg     = document.getElementById('spo-img');
const spoCap     = document.getElementById('spo-cap');

function isMobile() { return window.innerWidth <= 768; }

/* ── Mobile polaroid overlay ──────────────────────── */
function spoOpen(d) {
  if (!spoOverlay || !spoImg || !spoCap) return;

  const cached = _imgCache.get(d.src);
  const ready  = cached && cached.complete && cached.naturalWidth > 0;

  // Сначала скрываем содержимое карточки, показываем overlay
  spoImg.style.opacity = '0';
  spoCap.textContent   = d.cap;
  spoOverlay.setAttribute('aria-hidden', 'false');
  spoOverlay.classList.add('visible');

  function reveal() {
    spoImg.style.transition = 'opacity .25s';
    spoImg.style.opacity    = '1';
  }

  if (ready) {
    // Уже в кэше — меняем src и сразу показываем
    spoImg.src = d.src;
    requestAnimationFrame(reveal);
  } else {
    // Грузим: показываем когда загружено
    const tmp = new Image();
    tmp.onload = () => {
      _imgCache.set(d.src, tmp);
      spoImg.src = d.src;
      requestAnimationFrame(reveal);
    };
    tmp.onerror = () => {
      spoImg.src = d.src; // всё равно показываем
      requestAnimationFrame(reveal);
    };
    tmp.src = d.src;
  }
}
function spoClose() {
  if (!spoOverlay) return;
  spoOverlay.classList.remove('visible');
  spoOverlay.setAttribute('aria-hidden', 'true');
  // Сбрасываем opacity чтобы следующее фото не мелькало
  setTimeout(() => { if (spoImg) spoImg.style.opacity = '0'; }, 350);
}

// Тап на backdrop закрывает поляроид, НО не останавливает drag поля
spoOverlay?.querySelector('.spo-backdrop')?.addEventListener('pointerdown', spoClose);
// Тап прямо на карточке — НЕ закрывает (смотрит фото)
spoOverlay?.querySelector('.spo-card')?.addEventListener('pointerdown', e => e.stopPropagation());

/* ── Строим звёздное поле ─────────────────────────── */
if (starField && starWrap) {
  let openStar = null;

  function buildStars() {
    starField.innerHTML = '';
    openStar = null;
    if (isMobile()) spoClose();

    // Поле: 220% ширины контейнера × 160% высоты контейнера
    const W = starWrap.offsetWidth  * 2.2;
    const H = starWrap.offsetHeight * 1.6;
    starField.style.width  = W + 'px';
    starField.style.height = H + 'px';
    // Стартовая позиция — центр поля совпадает с центром контейнера
    cX = (starWrap.offsetWidth  - W) / 2;
    cY = (starWrap.offsetHeight - H) / 2;

    starsData.forEach((d, i) => {
      const [lp, tp] = starPositions[i] || [Math.random()*85+5, Math.random()*80+5];
      const mobile   = isMobile();
      const baseSize = (mobile ? starSizes[i] * 1.35 : starSizes[i]) || 18;
      const delay    = (Math.random() * 2.4).toFixed(2);
      const dur      = (1.8 + Math.random() * 1.4).toFixed(2);

      const star = document.createElement('div');
      star.className = 'star';
      star.dataset.idx = i;
      star.style.left = lp + '%';
      star.style.top  = tp + '%';

      const dot = document.createElement('div');
      dot.className = 'star-dot';
      dot.style.cssText = `font-size:${baseSize}px;animation-delay:${delay}s;animation-duration:${dur}s`;
      star.appendChild(dot);

      star.addEventListener('click', e => {
        e.stopPropagation();
        if (isMobile()) {
          // Мобильный: показываем fixed overlay по центру экрана
          const wasOpen = spoOverlay.classList.contains('visible') && spoImg.src.includes(d.src.split('/').pop());
          if (wasOpen) { spoClose(); return; }
          spoOpen(d);
        } else {
          // Десктоп: умный поляроид рядом со звездой
          if (openStar === star) {
            star.classList.remove('open');
            star.querySelector('.star-inline-photo')?.remove();
            openStar = null;
            return;
          }
          if (openStar) {
            openStar.classList.remove('open');
            openStar.querySelector('.star-inline-photo')?.remove();
          }
          star.classList.add('open');
          openStar = star;
          showDesktopPhoto(star, d);
        }
      });

      starField.appendChild(star);
    });

    // Фоновые звёздочки
    const bgCount = isMobile() ? 150 : 350;
    for (let i = 0; i < bgCount; i++) {
      const bg   = document.createElement('div');
      const tier = Math.random();
      let sz, op, dur;
      if      (tier > 0.85) { sz = (5 + Math.random()*4).toFixed(1);   op = (0.45+Math.random()*0.3).toFixed(2);  dur = (2+Math.random()*2).toFixed(1); }
      else if (tier > 0.55) { sz = (3 + Math.random()*3).toFixed(1);   op = (0.2+Math.random()*0.2).toFixed(2);   dur = (3+Math.random()*3).toFixed(1); }
      else                  { sz = (1.5+Math.random()*2).toFixed(1);   op = (0.07+Math.random()*0.12).toFixed(2); dur = (4+Math.random()*4).toFixed(1); }
      const delay = (Math.random()*6).toFixed(2);
      bg.style.cssText =
        `position:absolute;left:${(Math.random()*98+1).toFixed(1)}%;top:${(Math.random()*98+1).toFixed(1)}%;`
        +`font-size:${sz}px;color:rgba(242,232,210,${op});pointer-events:none;line-height:1;`
        +`animation:star-twinkle ${dur}s ease-in-out ${delay}s infinite;`
        +`filter:drop-shadow(0 0 ${(parseFloat(sz)*0.4).toFixed(1)}px rgba(220,200,160,${parseFloat(op)*0.8}))`;
      bg.textContent = '★';
      starField.appendChild(bg);
    }

    applyPos();

    // Hint-анимация: лёгкий толчок через 800ms после появления секции
    hintPulse();
  }

  /* ── Hint pulse — показывает что поле двигается ── */
  let hintDone = false;
  function hintPulse() {
    if (hintDone || !isMobile()) return;
    hintDone = true;
    setTimeout(() => {
      const savedX = cX;
      const step1 = -38, step2 = 18;
      let t = 0;
      const frames = [
        { dx: step1, ms: 320 },
        { dx: -step1 + step2, ms: 360 },
        { dx: -step2, ms: 300 },
      ];
      function runFrame(idx) {
        if (idx >= frames.length) { cX = savedX; applyPos(); return; }
        const { dx, ms } = frames[idx];
        const start = performance.now(), from = cX;
        ;(function tick(now) {
          const p = Math.min((now - start) / ms, 1);
          const e = p < 0.5 ? 2*p*p : -1+(4-2*p)*p;
          cX = from + dx * e;
          applyPos();
          if (p < 1) requestAnimationFrame(tick);
          else runFrame(idx + 1);
        })(start);
      }
      runFrame(0);
    }, 900);
  }

  /* ── Десктоп: умный поляроид ──────────────────── */
  function showDesktopPhoto(star, d) {
    const photo = document.createElement('div');
    photo.className = 'star-inline-photo';
    // loading="eager" + src из кэша — без мигания
    photo.innerHTML = `<img src="${d.src}" alt="${d.cap}" loading="eager"/><p class="star-photo-cap">${d.cap}</p>`;
    photo.style.cssText = 'position:absolute;opacity:0;pointer-events:none;';
    star.appendChild(photo);

    requestAnimationFrame(() => {
      const sr = star.getBoundingClientRect();
      const wr = starWrap.getBoundingClientRect();
      const pw = photo.offsetWidth  || 220;
      const ph = photo.offsetHeight || 240;

      let top  = -(ph + 16);
      let left = -(pw / 2);

      // Не уходит за верх
      if (sr.top + top < wr.top + 8)          top  = 28;
      // Не уходит за левый край viewport
      if (sr.left + left < 10)                 left = -(sr.left - wr.left) + 10;
      // Не уходит за правый край viewport
      if (sr.left + left + pw > window.innerWidth - 10)
        left = window.innerWidth - 10 - pw - sr.left;

      photo.style.cssText = `position:absolute;top:${top}px;left:${left}px;`
        + `opacity:0;transform:scale(0.88) translateY(6px);`
        + `transition:opacity .38s var(--ease-slow),transform .38s var(--ease-slow);`
        + `pointer-events:auto;z-index:20;`;
      requestAnimationFrame(() => {
        photo.style.opacity   = '1';
        photo.style.transform = 'scale(1) translateY(0)';
      });
    });
  }

  // Закрытие поляроида кликом на фон (десктоп)
  starWrap.addEventListener('click', () => {
    if (openStar) {
      openStar.classList.remove('open');
      openStar.querySelector('.star-inline-photo')?.remove();
      openStar = null;
    }
  });

  /* ── Drag + инерция ───────────────────────────── */
  let cX = 0, cY = 0;
  let dragging = false, dStartX = 0, dStartY = 0, vX = 0, vY = 0;

  function getLimits() {
    const W = parseFloat(starField.style.width)  || starWrap.offsetWidth  * 2.2;
    const H = parseFloat(starField.style.height) || starWrap.offsetHeight * 1.6;
    const wW = starWrap.offsetWidth;
    const wH = starWrap.offsetHeight;
    return {
      minX: wW - W,  maxX: 0,
      minY: wH - H,  maxY: 0,
    };
  }

  function clamp(nx, ny) {
    const l = getLimits();
    return [
      Math.max(l.minX, Math.min(l.maxX, nx)),
      Math.max(l.minY, Math.min(l.maxY, ny)),
    ];
  }

  function applyPos() {
    starField.style.transform = `translate(${cX}px,${cY}px)`;
  }

  // Mouse
  starWrap.addEventListener('mousedown', e => {
    if (e.target.closest('.star-inline-photo')) return;
    dragging = true; vX = vY = 0;
    dStartX = e.clientX - cX; dStartY = e.clientY - cY;
    starWrap.classList.add('dragging');
  });
  window.addEventListener('mousemove', e => {
    if (!dragging) return;
    const nx = e.clientX - dStartX, ny = e.clientY - dStartY;
    vX = nx - cX; vY = ny - cY;
    [cX, cY] = clamp(nx, ny);
    applyPos();
  });
  window.addEventListener('mouseup', () => {
    if (!dragging) return;
    dragging = false;
    starWrap.classList.remove('dragging');
    glide();
  });

  // Touch — поле двигается всегда, даже если открыт поляроид
  let tPrevX = 0, tPrevY = 0;
  starWrap.addEventListener('touchstart', e => {
    vX = vY = 0;
    tPrevX = e.touches[0].clientX;
    tPrevY = e.touches[0].clientY;
  }, { passive: true });

  starWrap.addEventListener('touchmove', e => {
    const tx = e.touches[0].clientX;
    const ty = e.touches[0].clientY;
    vX = tx - tPrevX;
    vY = ty - tPrevY;
    tPrevX = tx; tPrevY = ty;
    [cX, cY] = clamp(cX + vX, cY + vY);
    applyPos();
  }, { passive: true });

  starWrap.addEventListener('touchend', glide, { passive: true });

  function glide() {
    if (Math.abs(vX) < 0.5 && Math.abs(vY) < 0.5) return;
    vX *= 0.88; vY *= 0.88;
    [cX, cY] = clamp(cX + vX, cY + vY);
    applyPos();
    requestAnimationFrame(glide);
  }

  /* ── Intersection Observer — запускаем поле когда видно ── */
  let built = false;
  new IntersectionObserver(([e], obs) => {
    if (e.isIntersecting && !built) {
      built = true;
      preloadStarImages();
      buildStars();
      obs.disconnect();
    }
  }, { threshold: 0.1 }).observe(starWrap);

  // Перестройка при смене ориентации
  let resizeTimer;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      built = false;
      hintDone = false;
      buildStars();
    }, 350);
  }, { passive: true });
}

/* ── QUIZ ──────────────────────────────────────────── */
const QD = [
  {q:'Сколько чашек кофе — это «нормально»?',
   o:['Одна, я слежу за собой','Две — утром и после обеда','Сколько налито — столько и выпито'],c:2,
   f:'☕ Именно! Кофе не считают — его просто пьют.'},
  {q:'Какая суперсила просыпается в тебе, когда речь заходит о любимой работе?',
   o:['Способность игнорировать сон, еду и время суток','Режим «Я сама всё сделаю быстрее и идеальнее»','Все вышеперечисленное, помноженное на бесконечность'],c:2,
   f:'💼 Её трудоголизм и перфекционизм не знают границ!'},
  {q:'Ты заходишь в магазин «просто посмотреть». Что происходит?',
   o:['Выхожу с тем, зачем пришла','Включится режим «Вижу цель, не вижу препятствий», тарелки уже едут домой','Выхожу с новой лишней мелочью, которая «была нужна»'],c:1,
   f:'🍽️ Посуда сама себя не купит!'},
  {q:'Какое идеальное количество сумок должно быть в гардеробе?',
   o:['Мне буквально не с чем ходить, эта последняя!','Одна базовая и одна вечерняя','Столько, чтобы можно было открыть филиал бутика прямо дома'],c:0,
   f:'👜 Правильный ответ всегда кроется в её фирменной фразе!'},
  {q:'До встречи 20 минут. Ты...',
   o:['Уже на месте, жду','Только крашусь — успею','Выхожу прямо сейчас'],c:1,
   f:'💄 Опоздать красиво — тоже искусство!'},
  {q:'Еда должна быть:',
   o:['Нежной и лёгкой','Сытной и домашней','Острой. Очень острой. Ещё и солёной'],c:2,
   f:'🌶 Муж страдает, но молчит. Потому что любит.'},
  {q:'Что означает фраза «Потом-потом»?',
   o:['Я займусь этим прямо сейчас','В самый последний момент — и то не факт','Это вообще не важно'],c:1,
   f:'😄 Потом-потом — это целая философия жизни!'},
  {q:'Если в споре ты не права, то...',
   o:['Я сразу признаю ошибку','Включается закон физики: Люба права по умолчанию','Законы логики переписываются, и я снова права'],c:2,
   f:'🐏 Бесполезно!'},
  {q:'Какое фирменное слово звучит, когда ты включаешь своё фирменное упрямство?',
   o:['Потому что','Я так решила','Ой, всё'],c:0,
   f:'🤫 Бесполезно!'},
  {q:'Что важнее самолёта?',
   o:['Ничего, самолёт ждать не будет','Укроп, петрушка, грибы... и работа','Красивый маникюр перед вылетом'],c:1,
   f:'✈️ Самолёт подождёт. Укроп — нет.'},
  {q:'Сколько часов в сутки ты сидишь в Instagram?',
   o:['Я не сижу в Instagram 24 часа в сутки','Ну... иногда','Постоянно, это моя работа'],c:0,
   f:'📱 Это не Instagram — это исследование рынка.'},
  {q:'Каков твой главный жизненный принцип?',
   o:['Всё, что ни делается — к лучшему','Живи и давай жить другим','Всруся, но не покорюся'],c:2,
   f:'💪 Это не принцип — это суперсила!'},
  {q:'Кто здесь самая красивая, самая любимая и самая-самая?',
   o:['Я. Конечно я.','Кто бы сомневался — я.','Ну а кто ещё, как не я?'],c:-1,
   f:'💕 Правильно! Ты вообще всегда права. 💕'},
];

let qIdx = 0, qScore = 0, qDone = false;

const qNum      = document.getElementById('quiz-q-num');
const qQuestion = document.getElementById('quiz-question');
const qOptions  = document.getElementById('quiz-options');
const qFeedback = document.getElementById('quiz-feedback');
const qNext     = document.getElementById('quiz-next');
const qProgress = document.getElementById('quiz-progress');
const qContent  = document.getElementById('quiz-content');
const qResult   = document.getElementById('quiz-result');
const qVideo    = document.getElementById('quiz-video-reveal');

function quizRender() {
  qDone = false;
  const q = QD[qIdx];
  if (qNum)      qNum.textContent      = `Вопрос ${qIdx + 1} из ${QD.length}`;
  if (qQuestion) qQuestion.textContent = q.q;
  if (qFeedback) qFeedback.textContent = '';
  if (qNext)     qNext.classList.remove('show');
  if (qProgress) qProgress.style.width = `${(qIdx / QD.length) * 100}%`;
  if (!qOptions) return;
  qOptions.innerHTML = '';
  ['А', 'Б', 'В'].forEach((letter, i) => {
    const btn = document.createElement('button');
    btn.className = 'quiz-option';
    btn.innerHTML = `<span class="opt-letter">${letter}</span><span>${q.o[i]}</span>`;
    btn.addEventListener('click', () => quizAnswer(i, btn));
    qOptions.appendChild(btn);
  });
}

function quizAnswer(idx, btn) {
  if (qDone) return;
  qDone = true;
  const q = QD[qIdx];
  qOptions.querySelectorAll('.quiz-option').forEach(b => b.classList.add('disabled'));
  if (q.c === -1 || idx === q.c) {
    btn.classList.add('correct');
    qScore++;
    if (qFeedback) qFeedback.textContent = q.f;
  } else {
    btn.classList.add('wrong');
    qOptions.querySelectorAll('.quiz-option')[q.c]?.classList.add('correct');
    if (qFeedback) qFeedback.textContent = '😅 Почти... но нет!';
  }
  if (qNext) qNext.classList.add('show');
}

qNext?.addEventListener('click', () => {
  qIdx++;
  if (qIdx < QD.length) quizRender();
  else quizFinish();
});

function quizFinish() {
  if (qProgress) qProgress.style.width = '100%';
  if (qContent)  qContent.style.display = 'none';
  if (qResult)   qResult.classList.add('show');

  const pct = qScore / QD.length;
  const [em, ti, di] = pct === 1
    ? ['🏆', 'Идеально!', 'Ты официально признана идеальной Зайкой, которая всегда права (и спорить с этим бесполезно!).']
    : pct >= 0.7
    ? ['🌹', 'Отличный результат!', 'Ты почти разгадала все свои секреты. Но где-то ты всё же поскромничала.']
    : pct >= 0.5
    ? ['☕', 'Знаешь себя... примерно!', 'Возможно, часть ответов откладывалась на потом?']
    : ['😄', 'Себя познать сложнее всего!', 'Загадочная личность. Даже ты сама — тайна.'];

  const rEmoji = document.getElementById('result-emoji');
  const rTitle = document.getElementById('result-title');
  const rDiag  = document.getElementById('result-diagnosis');
  const rScore = document.getElementById('result-score');
  if (rEmoji) rEmoji.textContent = em;
  if (rTitle) rTitle.textContent = ti;
  if (rDiag)  rDiag.textContent  = di;
  if (rScore) rScore.textContent  = `${qScore} из ${QD.length} правильно`;

  launchConfetti(5000);
  if (audioPlaying) {
    if (mainAudio.paused) mainAudio.play().catch(() => {});
    crossfade(quizAudio, mainAudio, MAIN_VOL);
  }
  setTimeout(() => { if (qVideo) qVideo.classList.add('show'); }, 1600);
}

const quizSect = document.getElementById('quiz');
if (quizSect) {
  new IntersectionObserver(([e]) => {
    if (e.isIntersecting && audioPlaying) {
      crossfade(mainAudio, quizAudio, QUIZ_VOL);
    } else if (!e.isIntersecting && audioPlaying) {
      crossfade(quizAudio, mainAudio, MAIN_VOL);
    }
  }, { threshold: 0.5 }).observe(quizSect);
}

quizRender();

/* ── 37 REASONS ────────────────────────────────────── */
const reasonsList = [
  'Потому что ты умеешь любить так глубоко и искренне, как никто другой на этой планете.',
  'За твою упрямость. Это невероятная сила, которая меняет реальность вокруг тебя.',
  'За то, что твоё «потом-потом» в итоге всегда превращается в шедевр.',
  'Потому что рядом с тобой не бывает серых будней. Каждый день — маленькое событие.',
  'За то, как загораются твои глаза, когда ты видишь охапку свежих цветов. 🌹',
  'Потому что твоя целеустремлённость и вера в успех восхищают меня каждый день.',
  'Потому что ты способна превратить любое блюдо в кулинарный праздник.',
  'За твою трогательную заботу, которую ты проявляешь даже в самых незаметных мелочах.',
  'Потому что ты бываешь невероятно нежной и хрупкой.',
  'За то, с каким священным трепетом ты создавала нашу свадьбу.',
  'За твой легендарный девиз «Всруся, но не покорюся»!',
  'Потому что рядом с тобой мир обретает яркие краски и глубокий смысл.',
  'За то, с каким удовольствием ты делаешь первый глоток утреннего горячего кофе.',
  'Потому что ты умеешь искренне радоваться простым маленьким вещам.',
  'Потому что твои болградские корни подарили тебе уникальный, завораживающий шарм.',
  'Потому что даже когда ты вредничаешь, ты остаёшься моей самой любимой девочкой.',
  'За твой фантастический трудоголизм. Ты горишь своим делом так ярко, что авиация тихо отдыхает.',
  'Потому что ты умеешь создавать неповторимый уют абсолютно везде.',
  'Потому что твоя искренняя улыбка — лучшее зрелище, которое я видел в своей жизни.',
  'Потому что мы прошли 8 лет, а я влюбляюсь в тебя всё сильнее с каждым днём.',
  'За твою внутреннюю стойкость — умение держать удар и оставаться королевой в любых ситуациях.',
  'Потому что ты вся — острое, солёное, пряное и безумно притягательное пламя.',
  'За то, что ты умеешь находить вещи, которые магически делают наш дом особенным.',
  'Потому что ты главная муза в моей жизни.',
  'Потому что твоя красота завораживает, и мне приятно осознавать, что ты — моя женщина.',
  'За редкие, но такие ценные моменты, когда ты полностью открываешь мне свою ласковую душу.',
  'Потому что само понятие «дом» привязано не к стенам, а к твоему голосу.',
  'Потому что ...',
  'За твоё умение великодушно прощать меня, даже когда я не виноват.',
  'Потому что ты — абсолютный оригинал. Нет ни одной точной копии твоей многогранной души.',
  'Потому что благодаря твоей любви и поддержке я стал намного лучше и увереннее.',
  'За твою несокрушимую внутреннюю силу. Ты никогда не опускаешь руки.',
  'Потому что даже за тысячи километров ты остаёшься моей упрямой, родной Зайкой.',
  'Потому что само слово «любовь» ассоциируется у меня исключительно с тобой.',
  'Потому что твои 37 лет — это лишь потрясающее начало нашей новой главы.',
  'Потому что... ну, ты сама знаешь. Просто за всё. Сразу. Навсегда.',
  'Потому что я люблю тебя. Без условий. Просто за то, что ты есть. ❤',
];

const rGrid = document.getElementById('reasons-grid');
reasonsList.forEach((text, i) => {
  const card = document.createElement('div');
  card.className = 'reason-card';
  card.innerHTML =
    `<div class="reason-inner">
       <div class="reason-face reason-front">
         <span class="reason-num">${i + 1}</span>
         <span class="reason-tap">нажми</span>
       </div>
       <div class="reason-face reason-back"><p>${text}</p></div>
     </div>`;
  card.addEventListener('click', () => card.classList.toggle('flipped'));
  rGrid?.appendChild(card);
});

/* ── CONFETTI ──────────────────────────────────────── */
const cCanvas = document.getElementById('confetti-canvas');
const cCtx    = cCanvas?.getContext('2d');
function resizeCanvas() {
  if (cCanvas) { cCanvas.width = innerWidth; cCanvas.height = innerHeight; }
}
resizeCanvas();
window.addEventListener('resize', resizeCanvas, { passive: true });

const COLORS = ['#c17f3e','#d4a06a','#f2ede4','#8a5820','#e8d5b0'];
let cParts = [];

class Particle {
  constructor() {
    this.x = Math.random() * innerWidth; this.y = -10;
    this.w = Math.random() * 8 + 4;     this.h = this.w * 0.5;
    this.color = COLORS[Math.floor(Math.random() * COLORS.length)];
    this.rot = Math.random() * Math.PI * 2;
    this.vx = (Math.random() - 0.5) * 1.5;
    this.vy = Math.random() * 2 + 1.5;
    this.vr = (Math.random() - 0.5) * 0.12;
  }
  step() { this.x += this.vx; this.y += this.vy; this.rot += this.vr; }
  draw(ctx) {
    ctx.save(); ctx.translate(this.x, this.y); ctx.rotate(this.rot);
    ctx.fillStyle = this.color;
    ctx.fillRect(-this.w / 2, -this.h / 2, this.w, this.h);
    ctx.restore();
  }
}

function launchConfetti(ms) {
  if (!cCtx) return;
  const end = Date.now() + ms;
  const addBatch = () => { for (let i = 0; i < 4; i++) cParts.push(new Particle()); };
  addBatch();
  const timer = setInterval(addBatch, 80);
  setTimeout(() => clearInterval(timer), ms);
  (function loop() {
    cCtx.clearRect(0, 0, cCanvas.width, cCanvas.height);
    cParts = cParts.filter(p => p.y < cCanvas.height + 20);
    cParts.forEach(p => { p.step(); p.draw(cCtx); });
    if (Date.now() < end || cParts.length) requestAnimationFrame(loop);
    else cCtx.clearRect(0, 0, cCanvas.width, cCanvas.height);
  })();
}

/* ── CAPSULE ───────────────────────────────────────── */
const CAP_KEY   = 'lubasha-capsule-nova';
const capForm   = document.getElementById('capsule-form');
const capLocked = document.getElementById('capsule-locked');
const capOpen   = document.getElementById('capsule-open');
const capInput  = document.getElementById('capsule-input');
const capSave   = document.getElementById('capsule-save');
const capReset  = document.getElementById('capsule-reset');
const capMsg    = document.getElementById('capsule-message');
const capMeta   = document.getElementById('capsule-locked-meta');

function capsuleShow() {
  [capForm, capLocked, capOpen].forEach(el => { if (el) el.hidden = true; });
  const raw = localStorage.getItem(CAP_KEY);
  if (!raw) { if (capForm) capForm.hidden = false; return; }
  try {
    const d = JSON.parse(raw);
    if (Date.now() >= d.openAt) {
      if (capMsg)  capMsg.textContent = d.text;
      if (capOpen) capOpen.hidden = false;
    } else {
      if (capMeta) capMeta.textContent =
        `Откроется ${new Date(d.openAt).toLocaleDateString('ru-RU', { day:'numeric', month:'long', year:'numeric' })}`;
      if (capLocked) capLocked.hidden = false;
    }
  } catch { if (capForm) capForm.hidden = false; }
}

capSave?.addEventListener('click', () => {
  const text = capInput?.value.trim();
  if (!text) {
    if (capInput) {
      capInput.focus();
      capInput.style.borderColor = 'rgba(193,127,62,.5)';
      setTimeout(() => { capInput.style.borderColor = ''; }, 2000);
    }
    return;
  }
  localStorage.setItem(CAP_KEY, JSON.stringify({
    text, openAt: Date.now() + 365 * 24 * 60 * 60 * 1000, sealedAt: Date.now(),
  }));
  capsuleShow();
  launchConfetti(2500);
});

capReset?.addEventListener('click', () => {
  if (confirm('Переписать желание?')) { localStorage.removeItem(CAP_KEY); capsuleShow(); }
});

capsuleShow();
