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
    relationshipStart: '2023-09-09T00:00:00', // <-- change to your real start date
    photoCount: 30,       // gallery images: assets/images/1.jpg ... 30.jpg
    imageExt: 'jpg',      // change if you use png/webp
    // All songs available in assets/music/. Add or remove filenames here
    // if you add more songs later — everything else adjusts automatically.
    songs: [
      'assets/music/song.mp3',
      'assets/music/song%202.mp3',
      'assets/music/song%203.mp3',
      'assets/music/song%204.mp3',
      'assets/music/song%205.mp3',
      'assets/music/song%206.mp3',
    ],
  };

  /* Fisher-Yates shuffle — returns a new shuffled array, doesn't mutate input */
  function shuffleArray(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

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
    root.querySelectorAll('.fade-up, .reveal-text, .reveal-line, .reason-card, .polaroid, .be-hero-line')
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
  'I really really really love YOur Ass.',
  'I love listening to you talk.',
  'I love how close we are and how we get closer every day.',
  'I love YOur wet pussy.',
  'I love your eyes.',
  'I love your smile.',
  'I love making you happy.',
  'I love how much you appreciate things.',
  'I love how respectful you are.',
  'I love how much you’re like me.',
  'I love that you’re صعيدية.',
  'I love that you’re always trying to become better.',
  'I love the way your mind works because you make me laugh so much.',
  'I love the way you talk.',
  'I love how you always worry that you’re not doing enough, even though you’re always trying your best.',
  'I love waking up and finding a message from you.',
  'I love your voice.',
  'I love making you laugh.',

  'I love how easy everything feels with you.',
  'I love how you can make a normal day feel like a good day.',
  'I love when you randomly message me.',
  'I love when you send me something and I immediately wanna talk to you about it.',
  'I love how one message from you can completely change my mood.',
  'I love how I still get happy when I see your name on my phone.',
  'I love that I can talk to you about literally random shit.',
  'I love that we never really needed a reason to keep talking.',
  'I love how we somehow always end up talking for way longer than we planned.',
  'I love how comfortable I feel with you.',
  'I love being myself around you.',
  'I love that I never feel like I have to act different around you.',
  'I love how much I enjoy just having you around.',
  'I love your face.',
  'I love how cute you are when I’m actually standing next to you.',
  'I love looking at you and just thinking how lucky I am.',
  'I love how you became such a big part of my life without me even noticing it happening.',
  'I love that I can remember so many little things about us and smile.',
  'I love thinking about the first time you messaged me.',
  'I love that you were the one who started that conversation.',
  'I love that I already knew you before we actually started talking.',
  'I love that I had already noticed you before all of this started.',
  'I love that even back then I felt like there was something different about you.',
  'I love how getting to know you made me like you even more.',
  'I love how I slowly went from wanting to talk to you to not wanting to stop talking to you.',
  'I love those stupid little story replies.',
  'I love that you used to ask me to send you the videos from my stories.',
  'I love how I knew exactly what to do when you gave me an excuse to talk to you.',
  'I love how happy those little messages used to make me.',
  'I love that sometimes the smallest things between us mean the most to me.',
  'I love that we have so many memories that probably looked normal to everyone else.',
  'I love that they don’t feel normal to me at all.',
  'I love remembering our first date.',
  'I love that I still remember that it was the day of the Zamalek match.',
  'I love how much we walked that day.',
  'I love how much we talked that day.',
  'I love how much we laughed that day.',
  'I love how we were just messing around and having fun.',
  'I love how cute you were that day.',
  'I love that our first date wasn’t some crazy perfect plan.',
  'I love that it was just us spending time together.',
  'I love that I got to see how good it feels to actually be with you.',
  'I love every time I get to see you in real life.',
  'I love that feeling right before I see you.',
  'I love getting excited just because I know I’m about to see you.',
  'I love how much I miss you when you’re not around.',
  'I love that even after seeing you, I can still miss you later.',
  'I love that being far away from you never stopped us from being close.',
  'I love all the days we spent talking during the vacation.',
  'I love how we could talk basically the whole day and still continue the next day.',
  'I love that we never really ran out of things to say.',
  'I love that distance just made me want to see you more.',
  'I love remembering how badly I wanted to see you again.',
  'I love the feeling of finally seeing you after missing you.',
  'I love my first hug with you.',
  'I love how nervous and happy I was when I finally hugged you.',
  'I love that I could finally have you close to me after all that time.',
  'I love my first kiss on your cheek.',
  'I love that I still remember how that moment felt.',
  'I love how something so small became such a big memory for me.',
  'I love our first real kiss.',
  'I love how happy we were that day.',
  'I love how much closer we felt after that.',
  'I love all the random days we spent together after that.',
  'I love ElA7ya2.',
  'I love that ElA7ya2 became our place without us even planning for it to.',
  'I love walking there with you.',
  'I love talking to you there.',
  'I love laughing with you there.',
  'I love that so many memories of us are connected to that place.',
  'I love that I can think about ElA7ya2 and immediately think about you.',
  'I love that a normal place became special just because you were there with me.',
  'I love every random memory we made there.',
  'I love going out with you even when we have absolutely nothing special planned.',
  'I love visiting you at your house.',
  'I love how every time I come see you it ends up being a good time.',
  'I love that I don’t need anything special to be happy with you.',
  'I love sitting with you.',
  'I love walking with you.',
  'I love talking with you.',
  'I love doing absolutely nothing with you.',
  'I love how you can make the simplest moments feel important.',
  'I love that so much of what I love about us is just the little things.',
  'I love how much history we already have together.',
  'I love looking back at everything and realizing how much we’ve changed and how much closer we’ve become.',
  'I love that there are so many versions of us that I remember.',
  'I love the girl who first messaged me in that school group.',
  'I love the girl I went on that first date with.',
  'I love the girl I missed while I was away.',
  'I love the girl I finally hugged again.',
  'I love the girl I had my first kiss with.',
  'I love the girl I kept making memories with in ElA7ya2.',
  'I love the girl I keep choosing every day.',
  'I love that somehow you became my favorite person.',
  'I love that I get to call all of this ours.',
  'I love that I have you.',
  'I love us.',
  'I love everything we’ve become.',
  'I love every little thing that brought us here.',
  'I love that our story started so randomly.',
  'I love that one message gave me all of this.',
  'I love that if I could go back, I would still want to talk to you.',
  'I love that I would choose you again.',
  'I love that after all this time, I still want more time with you.',
  'I love that I still find new things to love about you.',
  'I love that our story is still going.',
  'I love that I’m still here making memories with you.',
  'I love you because being with you just feels right.',
  'I love you because somehow you became home to me.',
  'I love you because you’re you.',
  'And honestly, I love you for way more reasons than I could ever fit in these 100.'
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

    const text = reasonTemplates[i];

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
renderReasonsBatch();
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

  /* ---------------------------------------------------------
     PLAYLIST — freshly shuffled every page load, so the whole
     set of songs plays each visit, in a new random order each
     time. When one song ends, the next one in the shuffled
     order starts automatically. Once all songs have played,
     it reshuffles and keeps going. If a file fails to load
     (bad filename, 404, etc.) it's skipped automatically so
     the whole player doesn't go silent.
     --------------------------------------------------------- */
  let playlist = shuffleArray(CONFIG.songs);
  let playlistIndex = 0;
  let wantsToPlay = false; // tracks intent so we can resume after loading a new src

  function loadCurrentSong() {
    bgMusic.src = playlist[playlistIndex];
    bgMusic.load(); // force the browser to actually pick up the new src
  }

  function advanceToNextSong() {
    playlistIndex++;
    if (playlistIndex >= playlist.length) {
      // Played through the whole set — reshuffle for a new random order
      playlist = shuffleArray(CONFIG.songs);
      playlistIndex = 0;
    }
    loadCurrentSong();
    if (wantsToPlay) playMusic();
  }

  // When the current song finishes, move on to the next random one
  bgMusic.addEventListener('ended', advanceToNextSong);

  // If a song fails to load (wrong filename, 404, etc.), skip it
  // instead of leaving the player stuck silent.
  bgMusic.addEventListener('error', () => {
    console.warn('Could not load song:', playlist[playlistIndex]);
    advanceToNextSong();
  });

  loadCurrentSong();

  function playMusic() {
    wantsToPlay = true;
    const p = bgMusic.play();
    if (p && typeof p.then === 'function') {
      p.then(() => {
        musicToggle.classList.add('playing');
        iconPlay.style.display = 'none';
        iconPause.style.display = '';
        musicHint.classList.add('hidden');
      }).catch(() => {
        // Autoplay blocked — show hint, wait for interaction
        musicHint.classList.remove('hidden');
      });
    }
  }
  function pauseMusic() {
    wantsToPlay = false;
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
     17.5 CHAPTER TEN — "Before This Birthday Ends"
     Live countdown to the end of her birthday (Sep 12, local
     time), with a gentle no-reload / no-scroll crossfade into
     a post-midnight message once the day turns over.
     --------------------------------------------------------- */
  (function birthdayEndChapter() {
    const section = document.getElementById('birthday-end');
    if (!section) return;

    const eyebrowEl   = document.getElementById('beEyebrow');
    const titleEl     = document.getElementById('beTitle');
    const subEl       = document.getElementById('beSub');
    const preEl       = document.getElementById('beMessagePre');
    const heroLineEl  = document.getElementById('beHeroLine');
    const post1El     = document.getElementById('beMessagePost1');
    const countdownWrapEl = document.getElementById('beCountdownWrap');
    const captionEl   = document.getElementById('beCountdownCaption');
    const hoursEl      = document.getElementById('beHours');
    const minutesEl    = document.getElementById('beMinutes');
    const secondsEl    = document.getElementById('beSeconds');
    const postEl       = document.getElementById('beMessagePost');
    const postTitleEl  = document.getElementById('bePostTitle');

    // A few soft floating hearts local to this section, same
    // visual language as the hero's floating hearts.
    (function spawnBirthdayEndHearts() {
      const wrap = document.getElementById('birthdayEndHearts');
      if (!wrap) return;
      const count = window.innerWidth < 640 ? 5 : 9;
      for (let i = 0; i < count; i++) {
        const h = document.createElement('div');
        h.className = 'f-heart';
        h.innerHTML = '❤';
        const size = 10 + Math.random() * 16;
        h.style.left = `${Math.random() * 100}%`;
        h.style.fontSize = `${size}px`;
        h.style.setProperty('--drift', `${(Math.random() - 0.5) * 100}px`);
        h.style.animationDuration = `${12 + Math.random() * 10}s`;
        h.style.animationDelay = `${Math.random() * 14}s`;
        wrap.appendChild(h);
      }
    })();

    /* Her birthday: September 12, local time. "End of birthday"
       = the coming local midnight (Sep 12 -> Sep 13). We find
       the most recent/current Sep 12 relative to now, so this
       behaves correctly whenever the page is opened. */
    function getBirthdayWindow(now) {
      const year = now.getFullYear();
      const bdayStart = new Date(year, 8, 12, 0, 0, 0, 0);   // Sep 12, 00:00 local
      const bdayEnd   = new Date(year, 8, 13, 0, 0, 0, 0);   // Sep 13, 00:00 local (midnight)
      return { bdayStart, bdayEnd };
    }

    let transitioned = false;

    function renderPost() {
      if (transitioned) return;
      transitioned = true;
      countdownWrapEl.classList.add('is-hidden');
      titleEl.textContent = 'Your Birthday Is Over...';
      subEl.textContent = 'but I still had one more thing to say.';
      postEl.classList.add('is-visible');
    }

    function renderPre() {
      countdownWrapEl.classList.remove('is-hidden');
      postEl.classList.remove('is-visible');
    }

    function pad2(n) { return String(n).padStart(2, '0'); }

    function tick() {
      const now = new Date();
      const { bdayStart, bdayEnd } = getBirthdayWindow(now);

      // Opened after midnight on the 13th (or any time outside
      // the Sep 12 window, since we don't want a confusing
      // "almost over" message on unrelated days) -> show the
      // post-midnight state immediately, no countdown.
      if (now >= bdayEnd) {
        renderPost();
        return;
      }

      // Opened before Sep 12 started this year, or during the
      // 12th itself -> show the pre-midnight state with a live
      // countdown to midnight.
      renderPre();
      const diff = Math.max(0, bdayEnd - now);
      const totalSeconds = Math.floor(diff / 1000);
      const h = Math.floor(totalSeconds / 3600);
      const m = Math.floor((totalSeconds % 3600) / 60);
      const s = totalSeconds % 60;
      hoursEl.textContent = pad2(h);
      minutesEl.textContent = pad2(m);
      secondsEl.textContent = pad2(s);

      if (now < bdayStart) {
        captionEl.textContent = "Your birthday is coming.";
      } else {
        captionEl.textContent = "Your birthday isn't over yet.";
      }

      if (diff <= 0) {
        clearInterval(intervalId);
        renderPost();
      }
    }

    tick();
    const intervalId = setInterval(tick, 1000);

    // Clean up if the page is torn down (bfcache navigations, etc.)
    window.addEventListener('pagehide', () => clearInterval(intervalId));
  })();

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


/* =========================================================
   19. 75 WAYS TO SAY IT — heart built from "I love you"
   in 75 languages. Layout is computed on-device (words are
   measured with the real font, then packed into the heart
   shape so nothing overlaps), then assembled bottom-to-tip.
   ========================================================= */
(function languageHeart() {
  const stage = document.getElementById('langHeart');
  if (!stage) return;
  const countEl = document.getElementById('langCount');
  const capEl = document.getElementById('langCaption');
  const replayBtn = document.getElementById('langReplay');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // [text, BCP-47 code, language name, (optional) hers]
  const LOVE = [
    ['أنا بحبك', 'ar', 'Arabic (Egyptian)', true],
    ['I love you', 'en', 'English'],
    ['Te amo', 'es', 'Spanish'],
    ['Je t’aime', 'fr', 'French'],
    ['Ich liebe dich', 'de', 'German'],
    ['Ti amo', 'it', 'Italian'],
    ['Eu te amo', 'pt', 'Portuguese'],
    ['Я тебя люблю', 'ru', 'Russian'],
    ['愛してる', 'ja', 'Japanese'],
    ['사랑해', 'ko', 'Korean'],
    ['我爱你', 'zh', 'Chinese (Mandarin)'],
    ['Ngo oi nei', 'yue', 'Cantonese'],
    ['मुझे तुमसे प्यार है', 'hi', 'Hindi'],
    ['مجھے تم سے محبت ہے', 'ur', 'Urdu'],
    ['আমি তোমাকে ভালোবাসি', 'bn', 'Bengali'],
    ['நான் உன்னை காதலிக்கிறேன்', 'ta', 'Tamil'],
    ['నేను నిన్ను ప్రేమిస్తున్నాను', 'te', 'Telugu'],
    ['ഞാൻ നിന്നെ സ്നേഹിക്കുന്നു', 'ml', 'Malayalam'],
    ['म तिमीलाई माया गर्छु', 'ne', 'Nepali'],
    ['මම ඔබට ආදරෙයි', 'si', 'Sinhala'],
    ['دوستت دارم', 'fa', 'Persian'],
    ['Seni seviyorum', 'tr', 'Turkish'],
    ['אני אוהב אותך', 'he', 'Hebrew'],
    ['Σ’ αγαπώ', 'el', 'Greek'],
    ['Ik hou van je', 'nl', 'Dutch'],
    ['Jag älskar dig', 'sv', 'Swedish'],
    ['Jeg elsker deg', 'no', 'Norwegian'],
    ['Jeg elsker dig', 'da', 'Danish'],
    ['Minä rakastan sinua', 'fi', 'Finnish'],
    ['Ég elska þig', 'is', 'Icelandic'],
    ['Kocham cię', 'pl', 'Polish'],
    ['Miluji tě', 'cs', 'Czech'],
    ['Ľúbim ťa', 'sk', 'Slovak'],
    ['Szeretlek', 'hu', 'Hungarian'],
    ['Te iubesc', 'ro', 'Romanian'],
    ['Обичам те', 'bg', 'Bulgarian'],
    ['Volim te', 'hr', 'Croatian'],
    ['Ljubim te', 'sl', 'Slovenian'],
    ['Те сакам', 'mk', 'Macedonian'],
    ['Я тебе кохаю', 'uk', 'Ukrainian'],
    ['Aš tave myliu', 'lt', 'Lithuanian'],
    ['Es tevi mīlu', 'lv', 'Latvian'],
    ['Ma armastan sind', 'et', 'Estonian'],
    ['Të dua', 'sq', 'Albanian'],
    ['Tá grá agam duit', 'ga', 'Irish'],
    ['Rwy’n dy garu di', 'cy', 'Welsh'],
    ['Tha gaol agam ort', 'gd', 'Scottish Gaelic'],
    ['T’estimo', 'ca', 'Catalan'],
    ['Maite zaitut', 'eu', 'Basque'],
    ['Quérote', 'gl', 'Galician'],
    ['Inħobbok', 'mt', 'Maltese'],
    ['Mi amas vin', 'eo', 'Esperanto'],
    ['Ech hunn dech gär', 'lb', 'Luxembourgish'],
    ['Ek is lief vir jou', 'af', 'Afrikaans'],
    ['Nakupenda', 'sw', 'Swahili'],
    ['Ngiyakuthanda', 'zu', 'Zulu'],
    ['Mo nifẹ rẹ', 'yo', 'Yoruba'],
    ['Ahụrụ m gị n’anya', 'ig', 'Igbo'],
    ['Ina son ki', 'ha', 'Hausa'],
    ['እወድሻለሁ', 'am', 'Amharic'],
    ['Waan ku jeclahay', 'so', 'Somali'],
    ['Aku cinta kamu', 'id', 'Indonesian'],
    ['Saya cintakan awak', 'ms', 'Malay'],
    ['Mahal kita', 'fil', 'Filipino'],
    ['Anh yêu em', 'vi', 'Vietnamese'],
    ['ฉันรักเธอ', 'th', 'Thai'],
    ['ខ្ញុំស្រលាញ់អ្នក', 'km', 'Khmer'],
    ['ချစ်တယ်', 'my', 'Burmese'],
    ['Би чамд хайртай', 'mn', 'Mongolian'],
    ['Мен сені сүйемін', 'kk', 'Kazakh'],
    ['მიყვარხარ', 'ka', 'Georgian'],
    ['Սիրում եմ քեզ', 'hy', 'Armenian'],
    ['Aloha wau iā ʻoe', 'haw', 'Hawaiian'],
    ['Aroha au ki a koe', 'mi', 'Māori'],
    ['Mwen renmen ou', 'ht', 'Haitian Creole']
  ];
  const N = LOVE.length; // 75

  /* ---------- helpers ---------- */
  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  const rng = mulberry32(1209);
  const FONT = '"Jost", "Segoe UI", system-ui, sans-serif';
  const mctx = document.createElement('canvas').getContext('2d');
  const measure = (text, fs) => {
    mctx.font = `500 ${fs}px ${FONT}`;
    return mctx.measureText(text).width * 1.03;
  };

  /* ---------- heart geometry (logical 1000-wide space) ---------- */
  const W = 1000, MARGIN = 8;
  const f = (X, Y) => Math.pow(X * X + Y * Y - 1, 3) - X * X * Y * Y * Y; // <= 0 inside
  let xMax = 0, yTop = -9, yBot = 9;
  for (let X = 0; X <= 1.4; X += 0.004) {
    for (let Y = -1.4; Y <= 1.5; Y += 0.004) {
      if (f(X, Y) <= 0) {
        if (X > xMax) xMax = X;
        if (Y > yTop) yTop = Y;
        if (Y < yBot) yBot = Y;
      }
    }
  }
  const S = (W / 2 - MARGIN) / xMax;
  // On phones the heart is drawn taller so the words can be bigger and readable.
  let STRETCH = 1, H = 0, cy = 0;
  function setGeometry() {
    STRETCH = window.innerWidth < 640 ? 1.45 : 1;
    H = Math.round((yTop - yBot) * S * STRETCH + MARGIN * 2);
    cy = MARGIN + yTop * S * STRETCH;
  }
  setGeometry();
  const inside = (px, py) => f((px - W / 2) / S, (cy - py) / (S * STRETCH)) <= 0;

  function segmentsFor(fs) {
    const rh = fs * 1.36, out = [];
    for (let top = MARGIN; top + rh <= H - MARGIN + 2; top += rh) {
      const ys = [top + rh * 0.06, top + rh * 0.5, top + rh * 0.94];
      let start = null;
      for (let x = 0; x <= W; x += 2) {
        const ok = ys.every(y => inside(x, y));
        if (ok && start === null) start = x;
        if (start !== null && (!ok || x + 2 > W)) {
          const end = ok ? x : x - 2;
          if (end - start > fs * 2.2) out.push({ top, rh, x0: start + 2, x1: end - 2 });
          start = null;
        }
      }
    }
    return out;
  }

  // Best-fit-decreasing: widest rows take the longest phrases.
  function pack(fs) {
    const gap = fs * 0.62;
    const widths = LOVE.map(l => measure(l[0], fs));
    const segs = segmentsFor(fs).map(s => ({ ...s, cap: s.x1 - s.x0, used: 0, items: [] }));
    const bySize = segs.slice().sort((a, b) => b.cap - a.cap);
    const left = LOVE.map((_, i) => i).sort((a, b) => widths[b] - widths[a]);
    for (const s of bySize) {
      for (;;) {
        const room = s.cap - s.used - (s.items.length ? gap : 0);
        const k = left.findIndex(i => widths[i] <= room);
        if (k < 0) break;
        const i = left.splice(k, 1)[0];
        s.used += widths[i] + (s.items.length ? gap : 0);
        s.items.push(i);
      }
    }
    return left.length ? null : { fs, gap, widths, segs: segs.filter(s => s.items.length) };
  }

  function bestLayout() {
    let lo = 14, hi = 60, best = null;
    for (let i = 0; i < 18; i++) {
      const mid = (lo + hi) / 2, r = pack(mid);
      if (r) { best = r; lo = mid; } else { hi = mid; }
    }
    return best || pack(14);
  }

  /* soft blush heart behind the words, so the shape reads even mid-build */
  function silhouette() {
    const left = [], inner = [];
    for (let y = 0; y <= H; y += 3) {
      let xl = null, xe = null;
      for (let x = 0; x <= W / 2; x += 2) {
        if (inside(x, y)) { if (xl === null) xl = x; xe = x; }
        else if (xl !== null) break;
      }
      if (xl !== null) { left.push([xl, y]); inner.push([xe, y]); }
    }
    const pts = left.concat(inner.slice().reverse());
    const mirror = pts.map(([x, y]) => [W - x, y]).reverse();
    const all = pts.concat(mirror).map(p => p.join(',')).join(' ');
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    svg.setAttribute('preserveAspectRatio', 'none');
    svg.setAttribute('class', 'lang-silhouette');
    svg.setAttribute('aria-hidden', 'true');
    svg.innerHTML = `<defs><radialGradient id="langSilGrad" cx="50%" cy="42%" r="65%">
      <stop offset="0%" stop-color="#fbeae7"/><stop offset="100%" stop-color="#f5d5d0"/></radialGradient></defs>
      <polygon points="${all}" fill="url(#langSilGrad)"/>`;
    return svg;
  }

  /* ---------- render ---------- */
  let words = [];       // [{el, y}]
  let timers = [];
  let started = false;

  function build() {
    const L = bestLayout();
    if (!L) return false;
    stage.style.aspectRatio = `${W} / ${H}`;
    stage.innerHTML = '';
    stage.appendChild(silhouette());
    words = [];
    const palette = ['c1', 'c2', 'c3', 'c1', 'c2', 'c3', 'c4'];
    L.segs.forEach(s => {
      const order = s.items.slice().sort(() => rng() - 0.5);
      const total = order.reduce((a, i) => a + L.widths[i], 0);
      const n = order.length;
      const gap = n > 1 ? Math.min(L.gap * 2.2, (s.cap - total) / (n - 1)) : 0;
      let x = s.x0 + (s.cap - (total + gap * (n - 1))) / 2;
      const y = s.top + (s.rh - L.fs) / 2;
      order.forEach(i => {
        const [text, lang, name, hers] = LOVE[i];
        const el = document.createElement('span');
        el.className = 'lang-word ' + (hers ? 'hers' : palette[Math.floor(rng() * palette.length)]);
        el.textContent = text;
        el.lang = lang;
        el.dataset.name = name;
        el.style.left = (x / W * 100) + '%';
        el.style.top = (y / H * 100) + '%';
        el.style.fontSize = (L.fs / W * 100) + 'cqw';
        stage.appendChild(el);
        words.push({ el, y: y + (rng() - 0.5) * H * 0.2 });
        x += L.widths[i] + gap;
      });
    });
    return true;
  }

  function setCount(n) {
    countEl.classList.remove('done');
    countEl.textContent = `${n} of ${N} languages`;
  }
  function finish() {
    stage.classList.add('complete');
    countEl.classList.add('done');
    countEl.textContent = `${N} languages • one feeling ❤`;
    capEl.textContent = 'Tap any word to see its language';
    replayBtn.classList.add('show');
  }

  function play() {
    timers.forEach(clearTimeout); timers = [];
    stage.classList.remove('complete');
    replayBtn.classList.remove('show');
    capEl.innerHTML = '&nbsp;';
    words.forEach(w => w.el.classList.remove('on', 'picked'));
    setCount(0);
    if (reduceMotion) {
      words.forEach(w => w.el.classList.add('on'));
      finish();
      return;
    }
    // Fill up from the tip of the heart toward the top, like love rising.
    const seq = words.slice().sort((a, b) => b.y - a.y);
    const STEP = 85;
    seq.forEach((w, i) => {
      timers.push(setTimeout(() => {
        w.el.classList.add('on');
        setCount(i + 1);
      }, 350 + i * STEP));
    });
    timers.push(setTimeout(finish, 350 + N * STEP + 500));
  }

  /* ---------- interaction: tap/hover a word to see its language ---------- */
  let capTimer = null;
  function showName(el) {
    if (!stage.classList.contains('complete')) return;
    stage.querySelectorAll('.picked').forEach(p => p.classList.remove('picked'));
    el.classList.add('picked');
    clearTimeout(capTimer);
    capEl.textContent = el.classList.contains('hers')
      ? `${el.dataset.name} — this one's yours ❤`
      : el.dataset.name;
    capTimer = setTimeout(() => {
      el.classList.remove('picked');
      capEl.textContent = 'Tap any word to see its language';
    }, 2600);
  }
  stage.addEventListener('pointerover', e => {
    const el = e.target.closest('.lang-word');
    if (el && e.pointerType === 'mouse') showName(el);
  });
  stage.addEventListener('click', e => {
    const el = e.target.closest('.lang-word');
    if (el) showName(el);
  });
  replayBtn.addEventListener('click', play);

  let wasNarrow = window.innerWidth < 640;
  window.addEventListener('resize', () => {
    const narrow = window.innerWidth < 640;
    if (narrow === wasNarrow || !words.length) return;
    wasNarrow = narrow;
    const wasStarted = started;
    timers.forEach(clearTimeout); timers = [];
    setGeometry();
    if (!build()) return;
    if (wasStarted) { words.forEach(w => w.el.classList.add('on')); finish(); }
  });

  /* ---------- start ---------- */
  function init() {
    try {
      if (!build()) return;
    } catch (err) { console.error('language heart failed', err); return; }
    new IntersectionObserver((entries, obs) => {
      entries.forEach(en => {
        if (en.isIntersecting && !started) {
          started = true;
          obs.disconnect();
          play();
        }
      });
    }, { threshold: 0.35 }).observe(stage);
  }
  const fontsReady = (document.fonts && document.fonts.load)
    ? document.fonts.load('500 24px Jost').catch(() => {}).then(() => document.fonts.ready)
    : Promise.resolve();
  fontsReady.then(init);

  // soft floating hearts behind the section, same as the other chapters
  (function bgHearts() {
    const wrap = document.getElementById('langBgHearts');
    if (!wrap) return;
    const count = window.innerWidth < 640 ? 5 : 9;
    for (let i = 0; i < count; i++) {
      const h = document.createElement('div');
      h.className = 'f-heart';
      h.innerHTML = '❤';
      h.style.left = `${Math.random() * 100}%`;
      h.style.fontSize = `${10 + Math.random() * 16}px`;
      h.style.setProperty('--drift', `${(Math.random() - 0.5) * 100}px`);
      h.style.animationDuration = `${12 + Math.random() * 10}s`;
      h.style.animationDelay = `${Math.random() * 14}s`;
      wrap.appendChild(h);
    }
  })();
})();
