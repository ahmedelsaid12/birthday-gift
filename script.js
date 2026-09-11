/* =========================================================
   HAPPY BIRTHDAY — LUXURY DIGITAL GIFT
   Vanilla JS: content generation, scroll reveals, gallery,
   music player, countdown, confetti.
   ========================================================= */
(() => {
  'use strict';

  /* ---------------------------------------------------------
     -1. FORCE START AT TOP OF PAGE
     Stops the browser from restoring a previous scroll
     position on reload/revisit, and stops any smooth-scroll
     CSS from animating that reset (which can visually read as
     an unwanted "auto scroll" on mobile).
     IMPORTANT: once the user has touched/scrolled/clicked the
     page, we must never call this again — otherwise a late
     safety timer can snap the page back to 0 while a real,
     user-triggered scroll (e.g. tapping "Start Our Story") is
     still animating, causing a jarring jump-then-snap-back.
     --------------------------------------------------------- */
  if ('scrollRestoration' in history) {
    history.scrollRestoration = 'manual';
  }
  let userHasInteracted = false;
  ['touchstart', 'wheel', 'keydown', 'mousedown'].forEach(evt => {
    window.addEventListener(evt, () => { userHasInteracted = true; }, { once: true, passive: true, capture: true });
  });
  // Force instant (non-smooth) jumps to top, regardless of the
  // `scroll-behavior: smooth` set on <html> in CSS.
  function forceTop() {
    if (userHasInteracted) return;
    const root = document.documentElement;
    const prevBehavior = root.style.scrollBehavior;
    root.style.scrollBehavior = 'auto';
    window.scrollTo(0, 0);
    root.style.scrollBehavior = prevBehavior;
  }
  forceTop();
  document.addEventListener('DOMContentLoaded', forceTop);
  window.addEventListener('load', forceTop);
  window.addEventListener('pageshow', forceTop); // covers back-forward cache restores
  setTimeout(forceTop, 0);

  /* ---------------------------------------------------------
     0. CONFIG — edit these placeholders freely
     --------------------------------------------------------- */
  const CONFIG = {
    herName: 'Noouuuryyyy',
    yourName: 'Ahmed',
    relationshipStart: '2022-09-09T00:00:00', // <-- change to your real start date
    photoCount: 30,       // gallery images: assets/images/1.jpg ... 30.jpg
    imageExt: 'jpg',      // change if you use png/webp
  };

  /* ---------------------------------------------------------
     1. IMAGE RESOLUTION HELPER
     Tries assets/images/N.jpg first; falls back to the
     bundled SVG placeholder so the site always looks right
     even before real photos are added.
     --------------------------------------------------------- */
  function imgSrc(n) {
    return `assets/images/${n}.${CONFIG.imageExt}`;
  }
  function imgFallback(el, n) {
    el.onerror = () => {
      // .jpg didn't work — try .jpeg next
      el.onerror = () => {
        // .jpeg didn't work either — fall back to placeholder
        el.onerror = null;
        el.src = `assets/images/${n}.svg`;
      };
      el.src = `assets/images/${n}.jpeg`;
    };
  }

  /* ---------------------------------------------------------
     2. LOADER
     --------------------------------------------------------- */
  window.addEventListener('load', () => {
    setTimeout(() => {
      document.getElementById('loader').classList.add('hidden');
      startHeroReveal();
    }, 600);
  });
  // Failsafe in case 'load' is slow/blocked
  setTimeout(() => {
    const l = document.getElementById('loader');
    if (l && !l.classList.contains('hidden')) {
      l.classList.add('hidden');
      startHeroReveal();
    }
  }, 2600);

  let heroRevealed = false;
  function startHeroReveal() {
    if (heroRevealed) return;
    heroRevealed = true;
    document.querySelectorAll('.hero [data-delay]').forEach(el => {
      const delay = parseInt(el.dataset.delay || 0, 10) * 140;
      setTimeout(() => el.classList.add('in-view'), 200 + delay);
    });
  }

  /* ---------------------------------------------------------
     3. CURSOR GLOW (desktop)
     --------------------------------------------------------- */
  const cursorGlow = document.getElementById('cursorGlow');
  if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    let cx = 0, cy = 0, tx = 0, ty = 0;
    window.addEventListener('mousemove', (e) => {
      tx = e.clientX; ty = e.clientY;
      cursorGlow.classList.add('active');
    });
    (function loop() {
      cx += (tx - cx) * 0.12;
      cy += (ty - cy) * 0.12;
      cursorGlow.style.transform = `translate(${cx}px, ${cy}px) translate(-50%,-50%)`;
      requestAnimationFrame(loop);
    })();
  }

  /* ---------------------------------------------------------
     4. FLOATING HEARTS + PARTICLES (hero background)
     --------------------------------------------------------- */
  function spawnHearts() {
    const wrap = document.getElementById('floatingHearts');
    const count = window.innerWidth < 640 ? 8 : 14;
    for (let i = 0; i < count; i++) {
      const h = document.createElement('div');
      h.className = 'f-heart';
      h.innerHTML = '❤';
      const size = 12 + Math.random() * 22;
      h.style.left = `${Math.random() * 100}%`;
      h.style.fontSize = `${size}px`;
      h.style.setProperty('--drift', `${(Math.random() - 0.5) * 120}px`);
      h.style.animationDuration = `${10 + Math.random() * 10}s`;
      h.style.animationDelay = `${Math.random() * 12}s`;
      wrap.appendChild(h);
    }
  }
  function spawnParticles() {
    const wrap = document.getElementById('particles');
    const count = window.innerWidth < 640 ? 16 : 30;
    for (let i = 0; i < count; i++) {
      const p = document.createElement('div');
      p.className = 'p-dot';
      p.style.left = `${Math.random() * 100}%`;
      p.style.top = `${Math.random() * 100}%`;
      p.style.animationDuration = `${2 + Math.random() * 3}s`;
      p.style.animationDelay = `${Math.random() * 3}s`;
      wrap.appendChild(p);
    }
  }
  spawnHearts();
  spawnParticles();

  /* ---------------------------------------------------------
     5. SCROLL REVEAL (IntersectionObserver)
     --------------------------------------------------------- */
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('in-view');
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15, rootMargin: '0px 0px -60px 0px' });

  function observeReveals(root = document) {
    root.querySelectorAll('.fade-up, .reveal-text, .reveal-line, .reason-card, .polaroid')
      .forEach(el => revealObserver.observe(el));
  }

  /* Staggered paragraph delays for the letter-text section */
  document.querySelectorAll('#storyText p').forEach((p, i) => {
    p.style.transitionDelay = `${Math.min(i * 60, 300)}ms`;
  });

  /* ---------------------------------------------------------
     6. START STORY BUTTON — smooth scroll
     --------------------------------------------------------- */
  document.getElementById('startStoryBtn').addEventListener('click', () => {
    document.getElementById('story').scrollIntoView({ behavior: 'smooth' });
  });
  document.getElementById('replayBtn').addEventListener('click', () => {
    document.getElementById('hero').scrollIntoView({ behavior: 'smooth' });
  });

  /* ---------------------------------------------------------
     7. SECTION NAV DOTS
     --------------------------------------------------------- */
  const navDots = document.querySelectorAll('.nav-dot');
  const sections = Array.from(navDots).map(d => document.getElementById(d.dataset.target)).filter(Boolean);

  navDots.forEach(dot => {
    dot.addEventListener('click', () => {
      const target = document.getElementById(dot.dataset.target);
      if (target) target.scrollIntoView({ behavior: 'smooth' });
    });
  });

  const navObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      const dot = document.querySelector(`.nav-dot[data-target="${entry.target.id}"]`);
      if (!dot) return;
      if (entry.isIntersecting) {
        navDots.forEach(d => d.classList.remove('active'));
        dot.classList.add('active');
      }
    });
  }, { threshold: 0.5 });
  sections.forEach(s => navObserver.observe(s));

  /* ---------------------------------------------------------
     8. PARALLAX BLOBS on scroll (rAF driven)
     --------------------------------------------------------- */
  let lastScroll = window.scrollY;
  let ticking = false;
  function updateParallax() {
    const blobs = document.querySelectorAll('.blob');
    blobs.forEach((b, i) => {
      const speed = 0.04 + (i % 3) * 0.02;
      b.style.transform = `translateY(${lastScroll * speed * (i % 2 === 0 ? 1 : -1)}px)`;
    });
    ticking = false;
  }
  window.addEventListener('scroll', () => {
    lastScroll = window.scrollY;
    if (!ticking) {
      requestAnimationFrame(updateParallax);
      ticking = true;
    }
  }, { passive: true });

  /* ---------------------------------------------------------
     9. TIMELINE — 10 memories
     --------------------------------------------------------- */
  const memories = [
    { date: 'Chapter One', title: 'The First Message', desc: 'The day you messaged me in the school group, and the conversation that started everything.' },
    { date: 'Chapter Two', title: 'Our First Conversations', desc: 'The days of talking for hours and slowly becoming closer.' },
    { date: 'Chapter Three', title: 'The Story Replies', desc: 'Your little replies to my stories that gave me every excuse to keep talking to you.' },
    { date: 'Chapter Four', title: 'Our First Date', desc: 'The day of the Zamalek match — walking together, talking, joking, laughing, and realizing how special it felt.' },
    { date: 'Chapter Five', title: 'Goodbye For A While', desc: 'When I finished my term and travelled, and suddenly there was distance between us.' },
    { date: 'Chapter Six', title: 'Every Day, All Day', desc: 'How we stayed close by talking every single day, all through the vacation.' },
   { date: 'Chapter Seven', title: 'My Favorite Kiss', desc: 'Not our first, but the one I think about the most .' },
    { date: 'Chapter Eight', title: 'A day that u love and i really hate but i made it for u only', desc: '' },
    { date: 'Chapter Nine', title: 'ElA7ya2', desc: 'The place that became one of the most important parts of our story, full of our walks and memories.' },
    { date: 'Chapter Ten', title: 'Still Us', desc: 'Where we are now — a story that started from one simple message and is still being written.' },
  ];

  const timelineList = document.getElementById('timelineList');
  memories.forEach((m, i) => {
    const item = document.createElement('div');
    item.className = 'timeline-item fade-up';
    const imgNum = (i % CONFIG.photoCount) + 1;
    item.innerHTML = `
      <div class="timeline-dot"></div>
      <div class="timeline-card">
        <div class="timeline-img"><img data-n="${imgNum}" alt="${m.title}"></div>
        <p class="timeline-date">${m.date}</p>
        <h3 class="timeline-title">${m.title}</h3>
        ${m.desc ? `<p class="timeline-desc">${m.desc}</p>` : ''}
      </div>
    `;
    timelineList.appendChild(item);
  });

  /* ---------------------------------------------------------
     11. FAVORITE MOMENTS — 8 cards
     --------------------------------------------------------- */
const moments = [
    { title: 'That First message', desc: 'The first long conversation that started everything — I didn\u2019t want it to end.' },
    { title: 'The First Date', desc: 'The Zamalek match day — walking, talking, laughing, joking around like we\u2019d done it forever.' },
    { title: 'Our First Kiss', desc: 'The day everything between us became even more real.' },
    { title: 'The Day We Met Again', desc: 'After all that distance, finally seeing you standing in front of me.' },
    { title: 'My First Hug With You', desc: 'The first time I got to hug you — nervous, happy, and a little surreal.' },
    { title: 'Those Story Replies', desc: 'The little moments you\u2019d reply to my stories, and I secretly loved the excuse to talk to you.' },
    { title: 'Me In Your Place', desc: '' },
    { title: 'El Helal', desc: 'A place where everything start.' },
];
  const momentsGrid = document.getElementById('momentsGrid');
  moments.forEach((m, i) => {
    const card = document.createElement('div');
    card.className = 'moment-card fade-up';
    const imgNum = m.imgNum || (((i * 3) % CONFIG.photoCount) + 1);
    card.innerHTML = `
      <img data-n="${imgNum}" alt="${m.title}" loading="lazy">
      <div class="moment-heart"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 21s-6.7-4.35-9.3-8.1C1 10.1 1.6 6.6 4.6 5.1 7 3.9 9.6 4.7 12 7.4c2.4-2.7 5-3.5 7.4-2.3 3 1.5 3.6 5 1.9 7.8C18.7 16.65 12 21 12 21z"/></svg></div>
      <div class="moment-overlay">
        <h3 class="moment-title">${m.title}</h3>
        ${m.desc ? `<p class="moment-desc">${m.desc}</p>` : ''}
      </div>
    `;
    momentsGrid.appendChild(card);
  });

  /* ---------------------------------------------------------
     12. REASONS I LOVE YOU — generated, revealed progressively
     --------------------------------------------------------- */
  const reasonTemplates = [
    'I love your laugh.',
    'I love how our story started.',
    'I love how you randomly messaged me that day.',
    'I love listening to you talk.',
    'I love how close we are and how we get closer every day.',
    'I love our dates.',
    'I love your eyes.',
    'I love your smile.',
    'I love making you happy.',
    'I love how much you appreciate things.',
    'I love how respectful you are.',
    'I love how much you\u2019re like me.',
    'I love that you\u2019re \u0635\u0639\u064a\u062f\u064a\u0629.',
    'I love that you\u2019re always trying to become better.',
    'I love the way your mind works because you make me laugh so much.',
    'I love the way you talk.',
    'I love how you always worry that you\u2019re not doing enough, even though you\u2019re always trying your best.',
    'I love waking up and finding a message from you.',
    'I love your voice.',
    'I love making you laugh.',
    'I love how I can recognize your laugh instantly.',
    'I love the way you look at me.',
    'I love how you make me want to stay close to you.',
    'I love that our conversations never feel boring.',
    'I love that we can talk for hours and still have more to say.',
    'I love how even the most random conversations with you feel special.',
    'I love how I always look forward to seeing you.',
    'I love the feeling I get when I know I\u2019m going to see you.',
    'I love remembering our first date.',
    'I love that our first date was on the day of the Zamalek match.',
    'I love walking with you.',
    'I love messing around with you.',
    'I love how easily we laugh together.',
    'I love how cute you were on our first date.',
    'I love that our first date was so simple but still means so much to me.',
    'I love every date we\u2019ve had since then.',
    'I love how every time we go out together becomes another memory.',
    'I love every minute I get to spend with you.',
    'I love how I can miss you even when I just saw you.',
    'I love waiting for the next time I get to see you.',
    'I love that distance never managed to make us less close.',
    'I love that we talked every single day.',
    'I love that we could basically talk all day.',
    'I love getting messages from you when I\u2019m away.',
    'I love how we stayed so close even when we were far apart.',
    'I love remembering all those days we spent talking during the vacation.',
    'I love the feeling of knowing I\u2019m going to see you again after missing you.',
    'I love the feeling I had when I finally saw you again.',
    'I love our first hug.',
    'I love remembering what it felt like to finally hug you.',
    'I love that I could finally have you next to me instead of just talking to you from far away.',
    'I love my first kiss on your cheek.',
    'I love how such a small moment meant so much to me.',
    'I love our first real kiss.',
    'I love remembering the day we had our first kiss.',
    'I love how happy we were that day.',
    'I love how much closer we became after that.',
    'I love everything that happened between us after that.',
    'I love ElA7ya2 because it reminds me of you.',
    'I love walking around ElA7ya2 with you.',
    'I love all the conversations we\u2019ve had there.',
    'I love all the times we laughed there.',
    'I love that whenever I think about that place, I think about us.',
    'I love how ElA7ya2 became part of our story.',
    'I love all the memories we made there.',
    'I love that you made an ordinary place feel special to me.',
    'I love every time we went there, even when we weren\u2019t doing anything special.',
    'I love how our best memories can come from the most random moments.',
    'I love visiting you at your house.',
    'I love every time I get to come see you.',
    'I love that just being with you is enough.',
    'I love that we don\u2019t need some huge plan to have a good time.',
    'I love sitting with you even when nothing special is happening.',
    'I love all the little things that are just ours.',
    'I love how simply being around you can change my whole mood.',
    'I love how happy I feel when I\u2019m with you.',
    'I love the feeling of being next to you.',
    'I love how I never want our time together to end.',
    'I love how you understand me without me having to explain everything.',
    'I love how you know the way I think.',
    'I love how similar we are in so many ways.',
    'I love how your personality caught my attention from the beginning.',
    'I love that the more I know you, the more things I find to love about you.',
    'I love how naturally you became part of my everyday life.',
    'I love that having you in my day started feeling like something I never want to lose.',
    'I love that everything between us started with just talking.',
    'I love those little story replies you used to send me.',
    'I love how happy I used to get when you found an excuse to talk to me.',
    'I love that sometimes all it took was one little message from you to make my day better.',
    'I love that I already knew you from school before I ever really knew you.',
    'I love that I noticed something different about you from the beginning.',
    'I love how my feelings for you grew without me even realizing it.',
    'I love how every stage of us made me love you a little more.',
    'I love how our relationship was built from so many tiny moments.',
    'I love that I have so many memories with you that I can look back on and smile.',
    'I love that you became one of the most important people in my life.',
    'I love every little thing that made us who we are.',
    'I love you because after everything we\u2019ve been through, I still find new reasons to love you every single day.',
  ];
  const TOTAL_REASONS = 100;
  const reasonsGrid = document.getElementById('reasonsGrid');
  const loadMoreBtn = document.getElementById('loadMoreReasons');
  const BATCH_SIZE = 20;
  let reasonsShown = 0;

  function renderReasonsBatch() {
    const next = Math.min(reasonsShown + BATCH_SIZE, TOTAL_REASONS);
    for (let i = reasonsShown; i < next; i++) {
      const card = document.createElement('div');
      card.className = 'reason-card';
      card.style.transitionDelay = `${(i % BATCH_SIZE) * 40}ms`;
      const text = reasonTemplates[i % reasonTemplates.length];
      card.innerHTML = `
        <span class="reason-num">Reason #${i + 1}</span>
        <p class="reason-text">${text}</p>
      `;
      reasonsGrid.appendChild(card);
      revealObserver.observe(card);
    }
    reasonsShown = next;
    if (reasonsShown >= TOTAL_REASONS) {
      loadMoreBtn.classList.add('hidden');
    } else {
      loadMoreBtn.textContent = `Show more reasons (${reasonsShown}/${TOTAL_REASONS})`;
    }
  }
  loadMoreBtn.addEventListener('click', renderReasonsBatch);
  renderReasonsBatch(); // first batch of 20

  /* ---------------------------------------------------------
     13. POLAROID WALL — 30 photos, randomized rotation
     --------------------------------------------------------- */
  /* ---------------------------------------------------------
     13. POLAROID WALL — 29 photos, randomized rotation
     --------------------------------------------------------- */
   /* ---------------------------------------------------------
     13. POLAROID WALL — 30 photos, randomized rotation
     --------------------------------------------------------- */
   /* ---------------------------------------------------------
     13. POLAROID WALL — 30 photos, randomized rotation
     --------------------------------------------------------- */
  const polaroidCaptions = [
    'the first message', 'a random chat at the beginning', 'استعباطك', 'first date❤️',
    'look at your face in this one😉😉', 'my favorite pic ever', '😉😉', 'the worst day for me the happiest for u',
    'you was almost full this day😉', 'after a very long while we were back', 'one of my favorite', 'my wallpaper',
    'our second date photo', 'a lovely one', 'first day as a hijabi', '..',
    'a warm one', 'a lovely one', 'just me', 'a bed that can say alot about us 😉',
    'a warm one', 'first coffee date then it went better after😉😉', 'my fav', 'I really love this photo',
    'a warm photo', 'the same coffee date (شربت وراكي وكنتي لسا مرجعه)', 'the warmest photo', 'tamam',
    '❤️', 'after a long while date ( u dont remember that day)'
  ];
  const polaroidWall = document.getElementById('polaroidWall');
  for (let i = 1; i <= 30; i++) {
    const p = document.createElement('div');
    p.className = 'polaroid';
    const rot = (Math.random() * 16 - 8).toFixed(1);
    p.style.setProperty('--r', `${rot}deg`);
    const imgNum = i;
    const cap = polaroidCaptions[(i - 1) % polaroidCaptions.length];
    p.innerHTML = `
      <img data-n="${imgNum}" alt="Polaroid ${i}" loading="lazy">
      <div class="polaroid-cap">${cap}</div>
    `;
    polaroidWall.appendChild(p);
  }
  /* ---------------------------------------------------------
     14. QUOTES CAROUSEL
     --------------------------------------------------------- */
  const quotes = [
    { text: 'Somehow, one message became my favorite story.', attr: 'You & Me' },
    { text: 'I still love that you found little reasons to talk to me.', attr: 'You & Me' },
    { text: 'Distance changed where we were, not how close we felt.', attr: 'You & Me' },
    { text: 'Some places become special because of the people you share them with.', attr: 'You & Me' },
    { text: 'ElA7ya2 will always remind me of us.', attr: 'You & Me' },
    { text: 'I didn\u2019t know that first conversation would become all of this.', attr: 'You & Me' },
  ];
  const quotesTrack = document.getElementById('quotesTrack');
  const quotesDots = document.getElementById('quotesDots');
  quotes.forEach((q, i) => {
    const slide = document.createElement('div');
    slide.className = 'quote-slide';
    slide.innerHTML = `
      <div class="quote-card">
        <div class="quote-mark">"</div>
        <p class="quote-text">${q.text}</p>
        <p class="quote-attr">${q.attr}</p>
      </div>
    `;
    quotesTrack.appendChild(slide);
    const dot = document.createElement('button');
    dot.className = 'g-dot';
    dot.setAttribute('aria-label', `Quote ${i + 1}`);
    quotesDots.appendChild(dot);
  });
  let quoteIndex = 0;
  const quoteDotEls = quotesDots.querySelectorAll('.g-dot');
  function renderQuotes() {
    quotesTrack.style.transform = `translateX(-${quoteIndex * 100}%)`;
    quoteDotEls.forEach((d, i) => d.classList.toggle('active', i === quoteIndex));
  }
  function goToQuote(i) {
    quoteIndex = (i + quotes.length) % quotes.length;
    renderQuotes();
  }
  quoteDotEls.forEach((d, i) => d.addEventListener('click', () => goToQuote(i)));
  renderQuotes();

  // swipe for quotes
  (function enableQuoteDrag() {
    let startX = 0, startY = 0, currentX = 0, dragging = false, isHorizontal = null, width = 0;
    function down(x, y) {
      startX = x; startY = y; currentX = 0;
      dragging = false; isHorizontal = null;
      width = quotesTrack.parentElement.offsetWidth;
    }
    function move(x, y, evt) {
      if (startX === null) return;
      const dx = x - startX;
      const dy = y - startY;
      if (isHorizontal === null) {
        if (Math.abs(dx) < 6 && Math.abs(dy) < 6) return;
        isHorizontal = Math.abs(dx) > Math.abs(dy);
        if (isHorizontal) {
          dragging = true;
          quotesTrack.classList.add('dragging');
        } else {
          startX = null;
          return;
        }
      }
      if (!dragging) return;
      if (evt && evt.cancelable) evt.preventDefault();
      currentX = dx;
      quotesTrack.style.transform = `translateX(${-quoteIndex * width + currentX}px)`;
    }
    function up() {
      if (!dragging) { startX = null; return; }
      dragging = false;
      startX = null;
      quotesTrack.classList.remove('dragging');
      if (currentX < -width * 0.18) goToQuote(quoteIndex + 1);
      else if (currentX > width * 0.18) goToQuote(quoteIndex - 1);
      else renderQuotes();
      currentX = 0;
    }
    quotesTrack.addEventListener('mousedown', (e) => { down(e.clientX, e.clientY); e.preventDefault(); });
    window.addEventListener('mousemove', (e) => move(e.clientX, e.clientY, e));
    window.addEventListener('mouseup', up);
    quotesTrack.addEventListener('touchstart', (e) => down(e.touches[0].clientX, e.touches[0].clientY), { passive: true });
    quotesTrack.addEventListener('touchmove', (e) => move(e.touches[0].clientX, e.touches[0].clientY, e), { passive: false });
    quotesTrack.addEventListener('touchend', up);
    quotesTrack.addEventListener('touchcancel', up);
  })();

  // Auto-advance quotes gently
  let quoteAuto = setInterval(() => goToQuote(quoteIndex + 1), 6000);
  document.getElementById('quotesCarousel').addEventListener('mouseenter', () => clearInterval(quoteAuto));

  /* ---------------------------------------------------------
     15. COUNTDOWN — days/hours/min/sec together
     --------------------------------------------------------- */
  const startDate = new Date(CONFIG.relationshipStart);
  document.getElementById('startDateLabel').textContent = startDate.toLocaleDateString(undefined, {
    year: 'numeric', month: 'long', day: 'numeric'
  });

  function updateCountdown() {
    const now = new Date();
    let diff = Math.max(0, now - startDate);
    const days = Math.floor(diff / 86400000);
    const hours = Math.floor((diff % 86400000) / 3600000);
    const minutes = Math.floor((diff % 3600000) / 60000);
    const seconds = Math.floor((diff % 60000) / 1000);
    setCount('countDays', days, 4);
    setCount('countHours', hours, 2);
    setCount('countMinutes', minutes, 2);
    setCount('countSeconds', seconds, 2);
  }
  function setCount(id, val, pad) {
    document.getElementById(id).textContent = String(val).padStart(pad, '0');
  }
  updateCountdown();
  setInterval(updateCountdown, 1000);

  /* ---------------------------------------------------------
     16. IMAGE LOADING — apply src + fallback to every [data-n]
     --------------------------------------------------------- */
  function hydrateImages(root = document) {
    root.querySelectorAll('img[data-n]').forEach(img => {
      if (img.src) return;
      const n = img.dataset.n;
      imgFallback(img, n);
      img.src = imgSrc(n);
    });
  }
  hydrateImages();
  // observe newly injected content already covered since all injected synchronously above

  /* Fill in today's date on the letter */
  const letterDateEl = document.getElementById('letterDate');
  if (letterDateEl) {
    letterDateEl.textContent = new Date('2026-09-12T00:00:00').toLocaleDateString(undefined, {
      year: 'numeric', month: 'long', day: 'numeric'
    });
  }

  /* Kick off scroll reveal observation for everything now in DOM */
  observeReveals();

  /* ---------------------------------------------------------
     17. MUSIC PLAYER
     --------------------------------------------------------- */
  const bgMusic = document.getElementById('bgMusic');
  const musicToggle = document.getElementById('musicToggle');
  const musicPlayer = document.getElementById('musicPlayer');
  const muteToggle = document.getElementById('muteToggle');
  const volumeSlider = document.getElementById('volumeSlider');
  const musicHint = document.getElementById('musicHint');
  const iconPlay = musicToggle.querySelector('.icon-play');
  const iconPause = musicToggle.querySelector('.icon-pause');
  const iconUnmuted = muteToggle.querySelector('.icon-unmuted');
  const iconMuted = muteToggle.querySelector('.icon-muted');

  bgMusic.volume = 0.3;
  let userMuted = false;

  function playMusic() {
    bgMusic.play().then(() => {
      musicToggle.classList.add('playing');
      iconPlay.style.display = 'none';
      iconPause.style.display = '';
      musicHint.classList.add('hidden');
    }).catch(() => {
      // Autoplay blocked — show hint, wait for interaction
      musicHint.classList.remove('hidden');
    });
  }
  function pauseMusic() {
    bgMusic.pause();
    musicToggle.classList.remove('playing');
    iconPlay.style.display = '';
    iconPause.style.display = 'none';
  }

  // Try autoplay on load (will usually be blocked, handled gracefully)
  window.addEventListener('load', () => {
    setTimeout(playMusic, 1000);
  });

  musicToggle.addEventListener('click', () => {
    if (bgMusic.paused) playMusic(); else pauseMusic();
    musicPlayer.classList.add('expanded');
    setTimeout(() => musicPlayer.classList.remove('expanded'), 3000);
  });

  // First user interaction anywhere unlocks autoplay
  ['click', 'touchstart', 'keydown'].forEach(evt => {
    document.addEventListener(evt, () => {
      if (bgMusic.paused && !userMuted) playMusic();
    }, { once: true, passive: true });
  });

  volumeSlider.addEventListener('input', (e) => {
    bgMusic.volume = e.target.value / 100;
    if (bgMusic.volume === 0) {
      iconUnmuted.style.display = 'none';
      iconMuted.style.display = '';
    } else {
      iconUnmuted.style.display = '';
      iconMuted.style.display = 'none';
    }
  });

  muteToggle.addEventListener('click', () => {
    userMuted = !userMuted;
    bgMusic.muted = userMuted;
    iconUnmuted.style.display = userMuted ? 'none' : '';
    iconMuted.style.display = userMuted ? '' : 'none';
  });

  /* ---------------------------------------------------------
     18. CONFETTI — finale section, triggered on view
     --------------------------------------------------------- */
  const canvas = document.getElementById('confettiCanvas');
  const ctx = canvas.getContext('2d');
  let confettiPieces = [];
  let confettiRunning = false;

  function resizeCanvas() {
    canvas.width = canvas.offsetWidth * devicePixelRatio;
    canvas.height = canvas.offsetHeight * devicePixelRatio;
    ctx.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0);
  }

  const confettiColors = ['#e29aa3', '#d17a8c', '#c9a15f', '#f5d5d0', '#e4cfa0', '#a85068'];
  function createConfetti() {
    resizeCanvas();
    const w = canvas.offsetWidth;
    confettiPieces = Array.from({ length: 90 }, () => ({
      x: Math.random() * w,
      y: -20 - Math.random() * 300,
      size: 5 + Math.random() * 7,
      color: confettiColors[Math.floor(Math.random() * confettiColors.length)],
      speedY: 1.2 + Math.random() * 2.2,
      speedX: (Math.random() - 0.5) * 1.6,
      rotation: Math.random() * 360,
      rotSpeed: (Math.random() - 0.5) * 8,
      shape: Math.random() > 0.5 ? 'circle' : 'rect',
    }));
  }

  function animateConfetti() {
    if (!confettiRunning) return;
    const w = canvas.offsetWidth, h = canvas.offsetHeight;
    ctx.clearRect(0, 0, w, h);
    let stillActive = false;
    confettiPieces.forEach(p => {
      p.y += p.speedY;
      p.x += p.speedX;
      p.rotation += p.rotSpeed;
      if (p.y < h + 20) stillActive = true;
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate((p.rotation * Math.PI) / 180);
      ctx.fillStyle = p.color;
      if (p.shape === 'circle') {
        ctx.beginPath();
        ctx.arc(0, 0, p.size / 2, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2);
      }
      ctx.restore();
    });
    if (stillActive) {
      requestAnimationFrame(animateConfetti);
    } else {
      confettiRunning = false;
    }
  }

  let confettiFired = false;
  const finaleObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting && !confettiFired) {
        confettiFired = true;
        createConfetti();
        confettiRunning = true;
        animateConfetti();
        document.getElementById('bigHeart').style.animationPlayState = 'running';
      }
    });
  }, { threshold: 0.4 });
  finaleObserver.observe(document.getElementById('finale'));

  window.addEventListener('resize', () => {
    if (confettiFired) resizeCanvas();
  });

})();
