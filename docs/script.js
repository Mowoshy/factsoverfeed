// Fact Over Feed: shared behaviour for every page. Nothing here stores or sends user answers.

// Menu
const menuBtn = document.querySelector('.menu-btn');
const menu = document.getElementById('menu');
if (menuBtn && menu) {
  const setMenu = (open) => {
    menu.classList.toggle('open', open);
    menuBtn.setAttribute('aria-expanded', String(open));
    menuBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  };
  menuBtn.addEventListener('click', () => setMenu(!menu.classList.contains('open')));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') setMenu(false); });
  menu.addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });
}

// Numbered carousels: build a dot per slide and keep it in sync with the scroll position
document.querySelectorAll('[data-carousel]').forEach((carousel) => {
  const track = carousel.querySelector('.track');
  const slides = [...track.children];
  const dots = carousel.querySelector('.dots');
  const buttons = slides.map((slide, i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = slide.querySelector('.num')?.textContent || i + 1;
    b.setAttribute('aria-label', `Show item ${i + 1} of ${slides.length}`);
    b.addEventListener('click', () => track.scrollTo({ left: slide.offsetLeft - track.offsetLeft, behavior: 'smooth' }));
    dots.append(b);
    return b;
  });
  const update = () => {
    let best = 0;
    slides.forEach((slide, i) => {
      if (Math.abs(slide.offsetLeft - track.offsetLeft - track.scrollLeft) <
          Math.abs(slides[best].offsetLeft - track.offsetLeft - track.scrollLeft)) best = i;
    });
    buttons.forEach((b, i) => b.classList.toggle('on', i === best));
  };
  let queued = false; // at most one check per frame while swiping
  track.addEventListener('scroll', () => { if (!queued) { queued = true; requestAnimationFrame(() => { queued = false; update(); }); } }, { passive: true });
  update();
});

// Spot-the-post quiz
const stage = document.getElementById('quiz-stage');
if (stage) {
  const OPTIONS = ['Personal story', 'Promotion', 'Medical evidence'];
  const POSTS = [
    { handle: 'glowup_journey', text: 'Down two sizes and I finally feel like me. Best decision I ever made. #ozempic #transformation',
      answer: 'Personal story', why: "It's one person's experience. It doesn't mention risks, who the medication is for, or medical supervision." },
    { handle: 'results_daily', text: 'My results came SO fast 😍 Use code GLOW20 at the link in my bio to start today!',
      answer: 'Promotion', why: 'A discount code and a link in bio mean the creator likely earns money if you buy.' },
    { handle: 'ask_your_pharmacist', text: "I'm a licensed pharmacist. Here's who semaglutide is actually prescribed for, the common side effects, and why you need a prescriber. Sources in the caption.",
      answer: 'Medical evidence', why: "A stated qualification, the risks, and sources you can check. Still worth confirming their credentials and reading those sources." },
    { handle: 'week12_checkin', text: 'Month 3 update: the nausea was rough the first few weeks but it eased up. Down 9 lbs so far! Everyone is different though.',
      answer: 'Personal story', why: "Mentioning side effects doesn't make it medical evidence. It's still one person's experience, not advice for you." },
    { handle: 'fastslim_life', text: 'Not sponsored!! This app got me a GLP-1 prescription in 10 minutes, no doctor visit needed. Link in bio 🔗',
      answer: 'Promotion', why: '"Not sponsored" posts can still earn from affiliate links. Skipping a real doctor visit is a red flag, not a perk.' },
    { handle: 'dr.natural.wellness', text: "As a doctor I recommend my Natural GLP-1 Drops. Same results as Ozempic, no needles, no prescription. Shop now!",
      answer: 'Promotion', why: "A title in the username doesn't make it evidence. It's selling a product, makes a big claim with no source, and skips the prescription." },
    { handle: 'public_health_agency', text: "Advisory: unauthorized GLP-1 products are being sold online. Only buy from a licensed pharmacy, and check for an 8-digit DIN. Details at the link.",
      answer: 'Medical evidence', why: 'An official health authority sharing a safety warning with a source you can verify.' },
  ];
  const count = document.getElementById('quiz-count');
  const bar = document.getElementById('quiz-bar');
  const quizBox = document.getElementById('quiz');
  const resultBox = document.getElementById('quiz-result');
  let index = 0;
  let score = 0;

  const render = () => {
    const post = POSTS[index];
    count.textContent = `Post ${index + 1} of ${POSTS.length}`;
    bar.style.width = `${(index / POSTS.length) * 100}%`;

    const card = document.createElement('article');
    card.className = 'post-card';
    const body = document.createElement('div');
    body.className = 'post';
    const head = document.createElement('header');
    head.innerHTML = '<i></i>';
    head.append(`@${post.handle}`);
    const text = document.createElement('p');
    text.textContent = post.text;
    body.append(head, text);

    const options = document.createElement('div');
    options.className = 'options';
    options.setAttribute('role', 'group');
    options.setAttribute('aria-label', 'What kind of post is this?');
    const feedback = document.createElement('div');
    feedback.className = 'feedback';

    OPTIONS.forEach((option) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = option;
      b.addEventListener('click', () => {
        const right = option === post.answer;
        if (right) score += 1;
        [...options.children].forEach((o) => {
          o.disabled = true;
          if (o.textContent === post.answer) o.classList.add('correct');
        });
        if (!right) b.classList.add('wrong');
        const label = document.createElement('strong');
        label.textContent = right ? 'You spotted it.' : `This one is: ${post.answer}.`;
        const why = document.createElement('p');
        why.textContent = post.why;
        const next = document.createElement('button');
        next.type = 'button';
        next.className = 'btn next-btn';
        next.textContent = index + 1 < POSTS.length ? 'Next post' : 'See my result';
        next.addEventListener('click', () => {
          index += 1;
          if (index < POSTS.length) render(); else finish();
        });
        feedback.replaceChildren(label, why, next);
        next.focus();
      });
      options.append(b);
    });

    card.append(body, options, feedback);
    stage.replaceChildren(card);
  };

  const finish = () => {
    bar.style.width = '100%';
    quizBox.hidden = true;
    resultBox.hidden = false;
    const band = score <= 3 ? 'low' : score <= 5 ? 'mid' : 'high';
    const copy = {
      low: ['Keep practising', "These are tricky on purpose, and that's exactly the point: in your feed, they all look alike. Read the facts, then try again."],
      mid: ['Getting there', "You can spot most of them. Watch for promotions that say \"not sponsored\" and personal stories that mention side effects."],
      high: ['Sharp eye', "You can tell a story from an ad from real evidence. Now use the checklist on the next GLP-1 post you see."],
    }[band];
    document.getElementById('result-title').innerHTML = `You spotted <em>${score} of ${POSTS.length}</em>`;
    document.getElementById('result-text').textContent = `${copy[0]}. ${copy[1]}`;
    resultBox.querySelectorAll('[data-band]').forEach((d) => d.classList.toggle('on', d.dataset.band === band));
    resultBox.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  document.getElementById('quiz-restart').addEventListener('click', () => {
    index = 0; score = 0;
    resultBox.hidden = true;
    quizBox.hidden = false;
    render();
    quizBox.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });

  render();
}

// Post check: four checklist questions, scored in the browser
const checkForm = document.getElementById('post-check');
if (checkForm) {
  checkForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const data = new FormData(checkForm);
    const answers = ['q1', 'q2', 'q3', 'q4'].map((q) => data.get(q));
    const out = document.getElementById('check-result');
    if (answers.includes(null)) {
      out.hidden = false;
      document.getElementById('check-title').textContent = 'Answer all four questions';
      document.getElementById('check-text').textContent = '"Not sure" is a fine answer. It counts as something to check.';
      out.querySelectorAll('[data-band]').forEach((d) => d.classList.remove('on'));
      return;
    }
    const concerns = answers.reduce((sum, a) => sum + (a === 'bad' ? 1 : a === 'unsure' ? 0.5 : 0), 0);
    const band = concerns >= 2.5 ? 'low' : concerns > 0 ? 'mid' : 'high';
    const copy = {
      low: ['Red flags', "This post is missing most of what you'd need to trust it. Don't make a health decision based on it. Look for the original source, or ask a doctor or pharmacist."],
      mid: ['Check further', "Some of this post holds up, some doesn't. Before you act on it, find the original source and see what's missing."],
      high: ['Good signs', "This post ticks the right boxes. Even so, it can't tell you what's right for your body. Bring it to a doctor or pharmacist."],
    }[band];
    out.hidden = false;
    out.querySelectorAll('[data-band]').forEach((d) => d.classList.toggle('on', d.dataset.band === band));
    // Receipt lines: one per question, ticked, crossed or marked "?"
    const lines = document.getElementById('check-lines');
    if (lines) {
      const names = ['qualified creator', 'risks & side effects', 'real sources', 'not selling anything'];
      lines.innerHTML = '';
      answers.forEach((a, i) => {
        const li = document.createElement('li');
        li.className = a;
        li.innerHTML = '<span></span><b></b>';
        li.firstChild.textContent = names[i];
        li.lastChild.textContent = a === 'good' ? '✓' : a === 'bad' ? '✗' : '?';
        lines.append(li);
      });
    }
    document.getElementById('check-title').textContent = copy[0];
    document.getElementById('check-text').textContent = copy[1];
    out.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  });
}

// Share buttons: native share sheet on phones, copy link elsewhere
document.querySelectorAll('[data-share]').forEach((button) => {
  button.addEventListener('click', async () => {
    const status = document.querySelector('[data-share-status]');
    const url = location.href.split('#')[0];
    const data = { title: 'Fact Over Feed', text: button.dataset.shareText || 'Check before you trust a GLP-1 post. #FactOverFeed', url };
    try {
      if (navigator.share) await navigator.share(data);
      else { await navigator.clipboard.writeText(url); status.textContent = 'Link copied.'; }
    } catch (err) {
      if (err.name !== 'AbortError') status.textContent = `Copy this link: ${url}`;
    }
  });
});

// Scroll-linked animation: write each [data-scroll] element's progress through the viewport to --p.
//   "hero": 0 at the top of the page, 1 once the hero has scrolled away
//   "raw":  0 as the element enters at the bottom, 1 as it leaves at the top
//   default: 0 as it enters, 1 once its top reaches 40% down the screen
const scrollers = [...document.querySelectorAll('[data-scroll]')];
if (scrollers.length) {
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const clamp = (n) => Math.min(1, Math.max(0, n));
  const target = new Map();
  const current = new Map();
  const ease = (t) => t * t * (3 - 2 * t); // smoothstep: soft start and soft landing
  const measure = () => {
    const vh = innerHeight;
    scrollers.forEach((el) => {
      const r = el.getBoundingClientRect();
      const mode = el.dataset.scroll;
      let p;
      if (still.matches) p = mode === 'hero' ? 0 : mode === 'raw' ? 0.5 : 1;
      else if (mode === 'hero') p = clamp(-r.top / r.height);
      else if (mode === 'raw') p = clamp((vh - r.top) / (vh + r.height));
      else if (mode === 'in') p = ease(clamp((vh - r.top) / r.height)); // 1 once the whole element is on screen
      else p = ease(clamp((vh - r.top) / (vh * 0.7)));
      target.set(el, p);
      if (!current.has(el)) current.set(el, p);
    });
  };
  // Each frame, move the drawn value a fraction of the way to the target so motion glides and settles
  let running = false;
  const frame = () => {
    let moving = false;
    scrollers.forEach((el) => {
      const goal = target.get(el);
      let now = current.get(el);
      now += (goal - now) * (still.matches ? 1 : 0.09);
      if (Math.abs(goal - now) < 0.0005) now = goal; else moving = true;
      current.set(el, now);
      el.style.setProperty('--p', now.toFixed(4));
    });
    running = moving;
    if (moving) requestAnimationFrame(frame);
  };
  const kick = () => { measure(); if (!running) { running = true; requestAnimationFrame(frame); } };
  addEventListener('scroll', kick, { passive: true });
  addEventListener('resize', kick);
  still.addEventListener('change', kick);
  kick();
}

// Factie, the Fact Over Feed mascot (CSS/JS names still say fofo): an original glossy cat-ghost drawn in SVG.
// <button class="fofo-btn" data-pose="wave|phone|magnifier|heart|star|sleep" data-greet="…"> gets filled in here.
const FOFO_TIPS = [
  'Check who\'s posting ✦', 'Look for #ad or a code 👀', 'No side effects mentioned? Red flag', 'Ask a pharmacist, not the comments',
  'One story isn\'t evidence ✦', '"Not sponsored" can still mean $$', 'No judgement, just facts 💙', 'Pause before you save ✦',
];
const BLOB = 'M58 176C40 176 32 158 33 134 34 108 37 86 44 68L41 34C41 28 46 26 50 29L72 47C86 42 114 42 128 47L150 29C154 26 159 28 159 34L156 68C163 86 166 108 167 134 168 158 160 176 142 176 132 176 126 170 118 173 108 178 92 178 82 173 74 170 68 176 58 176Z';
let fofoCount = 0;
function fofoSVG(pose) {
  const u = 'f' + (++fofoCount);
  const body = `url(#${u}b)`;
  const arm = (cx, cy, rot, cls = '') => `<ellipse class="${cls}" cx="${cx}" cy="${cy}" rx="15" ry="10.5" transform="rotate(${rot} ${cx} ${cy})" fill="url(#${u}a)" stroke="rgba(255,255,255,.7)" stroke-width="1.6"/>`;
  const eyes = pose === 'sleep'
    ? '<path d="M77 108q7 5 14 0M109 108q7 5 14 0" fill="none" stroke="#26305e" stroke-width="3.4" stroke-linecap="round"/>'
    : pose === 'star' || pose === 'heart'
      ? '<path d="M77 110q7-8 14 0M109 110q7-8 14 0" fill="none" stroke="#26305e" stroke-width="3.6" stroke-linecap="round"/>'
      : '<g class="f-eyes"><ellipse cx="84" cy="107" rx="5.6" ry="6.8" fill="#26305e"/><ellipse cx="116" cy="107" rx="5.6" ry="6.8" fill="#26305e"/><circle cx="86" cy="104.5" r="1.9" fill="#fff"/><circle cx="118" cy="104.5" r="1.9" fill="#fff"/></g>';
  let back = '', front = '', arms = arm(40, 138, -30) + arm(160, 138, 30);
  if (pose === 'wave') arms = arm(40, 138, -30) + `<g class="f-wave">${arm(166, 100, -65)}</g>`;
  if (pose === 'phone') {
    arms = '';
    front = `<rect x="76" y="120" width="48" height="58" rx="10" fill="url(#${u}p)" stroke="#fff" stroke-width="3"/><path d="M90 149l7 7 13-15" fill="none" stroke="#fff" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>${arm(72, 156, -60)}${arm(128, 156, 60)}`;
  }
  if (pose === 'magnifier') {
    arms = arm(40, 138, -30);
    front = `<path d="M146 128l-14 18" stroke="#8b6cff" stroke-width="8" stroke-linecap="round"/><circle cx="158" cy="112" r="17" fill="rgba(255,255,255,.4)" stroke="#fff" stroke-width="6"/>${arm(150, 136, 40)}`;
  }
  if (pose === 'heart') {
    arms = '';
    front = `<path d="M100 178c-26-15-30-33-19-41 7-5 15-2 19 5 4-7 12-10 19-5 11 8 7 26-19 41z" fill="#ff9cc6" stroke="#fff" stroke-width="3"/>${arm(76, 152, -55)}${arm(124, 152, 55)}`;
  }
  if (pose === 'star') back = '<path class="f-star" transform="translate(-14 -16) scale(1.5)" d="M52 6l14 30 33 4-24 22 6 33-29-16-29 16 6-33L5 40l33-4z" fill="#ffd54a" stroke="#fff" stroke-width="6" stroke-linejoin="round"/>';
  const zz = pose === 'sleep' ? '<text class="f-zz" x="150" y="40" font-size="26" font-weight="800" fill="#8b6cff">z</text><text class="f-zz two" x="168" y="20" font-size="18" font-weight="800" fill="#b9a2f1">z</text>' : '';
  return `<svg viewBox="0 0 200 210" aria-hidden="true" focusable="false"><defs>
    <radialGradient id="${u}b" cx=".4" cy=".3" r=".8"><stop offset="0" stop-color="#f4f6ff"/><stop offset=".2" stop-color="#cbd6ff"/><stop offset=".48" stop-color="#90a6ff"/><stop offset=".76" stop-color="#6c83f5"/><stop offset="1" stop-color="#5568df"/></radialGradient>
    <radialGradient id="${u}a" cx=".35" cy=".3" r=".9"><stop offset="0" stop-color="#e4e9ff"/><stop offset=".55" stop-color="#9caeff"/><stop offset="1" stop-color="#6a7ff0"/></radialGradient>
    <radialGradient id="${u}r" cx=".82" cy=".86" r=".6"><stop offset="0" stop-color="#d9c9ff" stop-opacity=".95"/><stop offset="1" stop-color="#d9c9ff" stop-opacity="0"/></radialGradient>
    <linearGradient id="${u}p" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#6cbcff"/><stop offset="1" stop-color="#1458b0"/></linearGradient>
    <filter id="${u}s" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="5"/></filter>
    <filter id="${u}g" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="3.5"/></filter></defs>
    <ellipse class="f-shadow" cx="100" cy="198" rx="50" ry="8" fill="#5b7cff" opacity=".35" filter="url(#${u}s)"/>
    <g class="f-body">${back}
      <path d="${BLOB}" fill="${body}"/><path d="${BLOB}" fill="url(#${u}r)"/>
      <path d="M50 38l15 13M150 38l-15 13" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".55" filter="url(#${u}g)"/>
      <ellipse cx="78" cy="72" rx="22" ry="11" transform="rotate(-22 78 72)" fill="#fff" opacity=".8" filter="url(#${u}g)"/>
      ${arms}${eyes}<ellipse cx="72" cy="121" rx="8" ry="4.5" fill="#ff9cc6" opacity=".45"/><ellipse cx="128" cy="121" rx="8" ry="4.5" fill="#ff9cc6" opacity=".45"/>
      ${front}${zz}</g></svg>`;
}
document.querySelectorAll('.fofo-btn').forEach((btn) => {
  btn.type = 'button';
  btn.setAttribute('aria-label', 'Factie, the Fact Over Feed mascot. Tap for a tip.');
  btn.insertAdjacentHTML('afterbegin', fofoSVG(btn.dataset.pose || 'wave'));
  const say = document.createElement('span');
  say.className = 'fofo-say';
  say.setAttribute('role', 'status');
  btn.append(say);
  let hideTimer;
  if (btn.dataset.greet) { say.textContent = btn.dataset.greet; say.classList.add('show'); }
  let tipIndex = Math.floor(Math.random() * FOFO_TIPS.length);
  btn.addEventListener('click', () => {
    tipIndex = (tipIndex + 1) % FOFO_TIPS.length;
    say.textContent = FOFO_TIPS[tipIndex];
    say.classList.add('show');
    btn.classList.remove('hop'); void btn.offsetWidth; btn.classList.add('hop');
    clearTimeout(hideTimer);
    hideTimer = setTimeout(() => say.classList.remove('show'), 3200);
  });
});

// Clouds and twinkles: decorative, injected into [data-clouds] / [data-twinkles] at fixed, varied spots
const SVGNS = 'http://www.w3.org/2000/svg';
const deco = (cls, viewBox, d, style) => {
  const svg = document.createElementNS(SVGNS, 'svg');
  svg.setAttribute('class', cls);
  svg.setAttribute('viewBox', viewBox);
  svg.setAttribute('aria-hidden', 'true');
  svg.style.cssText = style;
  const path = document.createElementNS(SVGNS, 'path');
  path.setAttribute('d', d);
  svg.append(path);
  return svg;
};
const CLOUD = 'M12 56C-2 56-3 36 12 35 10 19 31 12 41 24 45 7 73 5 78 23 86 13 106 17 104 34 119 34 121 56 106 56Z';
// Spots hug the edges and corners so clouds never hide behind the card, posts or buttons
const CLOUD_SPOTS = [
  [-6, 62, 150, 30], [88, 4, 120, -30], [86, 86, 160, 40], [2, 6, 100, -20], [30, 94, 130, 25], [0, 30, 90, -35],
  [92, 46, 110, 28], [56, -1, 110, -25], [-8, 88, 120, 22], [94, 22, 90, 34], [66, 96, 120, -22], [16, 97, 95, 30],
];
const SPARK = 'M50 0C54 36 64 46 100 50 64 54 54 64 50 100 46 64 36 54 0 50 36 46 46 36 50 0Z';
const TWINKLE_SPOTS = [[8, 12, 22], [90, 8, 14], [22, 34, 10], [70, 28, 26], [94, 46, 12], [4, 54, 16], [32, 70, 12],
  [60, 62, 18], [84, 84, 22], [14, 88, 14], [50, 16, 10], [40, 46, 8], [76, 52, 10], [26, 6, 12], [64, 92, 12], [96, 70, 18]];
// Little confetti puff of hearts and sparkles around a cloud when it changes shape
const burst = (host, cloud, shape) => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const h = host.getBoundingClientRect(), c = cloud.getBoundingClientRect();
  const cx = c.left - h.left + c.width / 2, cy = c.top - h.top + c.height / 2;
  const bits = shape === 'heart' ? ['♥', '♥', '✦', '♥', '✧', '♥', '✦', '♥'] : shape === 'cat' ? ['✦', '♥', '✧', '✦', 'ᐢ', '✦', '♥', '✧'] : ['✦', '✧', '✦', '✧', '✦', '✧'];
  bits.forEach((ch, i) => {
    const s = document.createElement('span');
    s.className = 'puff' + (ch === '♥' ? ' heart' : '');
    s.textContent = ch;
    s.setAttribute('aria-hidden', 'true');
    const angle = (i / bits.length) * Math.PI * 2 + Math.random() * 0.6;
    const dist = 40 + Math.random() * 40;
    s.style.cssText = `left:${cx}px;top:${cy}px;--dx:${Math.cos(angle) * dist}px;--dy:${Math.sin(angle) * dist - 30}px;--rot:${(Math.random() - 0.5) * 80}deg;--size:${12 + Math.random() * 12}px;animation-delay:${Math.random() * 0.08}s`;
    host.append(s);
    setTimeout(() => s.remove(), 1300);
  });
};

// Tap a cloud and it pops into a heart or a cat face; tap again to turn it back into a cloud
const HEART = 'M60 56C22 33 25 7 45 8c8 .5 12 6 15 11 3-5 7-10.5 15-11 20-1 23 25-15 48Z';
const CAT = 'M38 57c-7 0-11-5-11-13V19l8-14 11 12c9-3 19-3 28 0L85 5l8 14v25c0 8-4 13-11 13Z';
const CAT_FACE = '<g class="face"><circle cx="49" cy="34" r="3.4"/><circle cx="71" cy="34" r="3.4"/><path d="M57 42h6l-3 3.5z"/><path class="w" d="M45 44h-12M45 47l-11 3M75 44h12M75 47l11 3M60 45.5c-1.5 3-5 3-6 1M60 45.5c1.5 3 5 3 6 1"/></g>';
// Where cloud k of a host goes (left %, top %, width px, scroll drift px)
const cloudSpot = (host, k) => {
  let [x, y, w, drift] = CLOUD_SPOTS[k % CLOUD_SPOTS.length];
  if (host.matches('.band.dark, .band.lav')) x = Math.min(84, Math.max(3, x)); // keep clouds inside rounded inset panels
  if (host.querySelector('.feed, .carousel') && y > 12 && y < 86) y = y < 50 ? 2 : 93; // posts/carousels fill the middle: use top and bottom edges
  return [x, y, w, drift];
};
const placeCloud = (cloud, host, k) => {
  const [x, y, w, drift] = cloudSpot(host, k);
  Object.assign(cloud.style, { left: `${x}%`, top: `${y}%`, width: `${w}px` });
  cloud.style.setProperty('--drift', `${drift}px`);
  cloud.dataset.spot = k;
};
// Things that take a tap themselves: a cloud underneath them could never be tapped
const TAPPABLE = 'a, button, input, select, textarea, label, .ig-post, .spin-stage, .slide, .basket, .receipt, .result, .check-q';
// The cloud's resting box from its left/top/width, not its live position: the drift animation moves it
// up to ~14px, and measuring mid-drift made edge cases pass or fail at random
const restingBox = (cloud, h) => {
  const w = parseFloat(cloud.style.width), ht = w / 2; // viewBox is 120×60
  const left = h.left + (parseFloat(cloud.style.left) / 100) * h.width, top = h.top + (parseFloat(cloud.style.top) / 100) * h.height;
  return { left, top, right: left + w, bottom: top + ht, area: w * ht };
};
const overlap = (a, b) => Math.max(0, Math.min(a.right, b.right) - Math.max(a.left, b.left)) * Math.max(0, Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top));
const cloudIsStuck = (cloud, host, placed = []) => {
  const h = host.getBoundingClientRect();
  const r = restingBox(cloud, h), area = r.area;
  if (placed.some((p) => overlap(r, p) / area > 0.2)) return true; // sitting on another cloud: only the top one could be tapped
  const visW = Math.min(r.right, h.right, document.documentElement.clientWidth) - Math.max(r.left, h.left, 0);
  const visH = Math.min(r.bottom, h.bottom - 16) - Math.max(r.top, h.top); // 16px margin: it must stay tappable while drifting down
  if (visW <= 0 || visH <= 0 || (visW * visH) / area < 0.5) return true; // mostly off screen or clipped away
  return [...host.querySelectorAll(TAPPABLE)].some((el) => {
    if (el.closest('.cloud')) return false;
    const e = el.getBoundingClientRect();
    const ow = Math.min(r.right, e.right) - Math.max(r.left, e.left), oh = Math.min(r.bottom, e.bottom) - Math.max(r.top, e.top);
    return ow > 0 && oh > 0 && (ow * oh) / area > 0.15; // a button or post covers part of the cloud
  });
};
// Move any cloud that sits under a button/link/post, on another cloud, or off screen to the next free spot,
// so every cloud you can see can be tapped. A cloud with no free spot (small sections on small phones) is hidden.
const fitClouds = () => document.querySelectorAll('[data-clouds]').forEach((host) => {
  const clouds = [...host.querySelectorAll(':scope > .cloud')];
  const used = new Set(), placed = [];
  clouds.forEach((cloud) => {
    const home = Number(cloud.dataset.home);
    for (let t = 0; t < CLOUD_SPOTS.length; t++) {
      const k = (home + t) % CLOUD_SPOTS.length;
      if (used.has(k)) continue;
      placeCloud(cloud, host, k);
      if (!cloudIsStuck(cloud, host, placed)) {
        used.add(k); placed.push(restingBox(cloud, host.getBoundingClientRect()));
        cloud.style.display = '';
        return;
      }
    }
    placeCloud(cloud, host, home);
    cloud.style.display = 'none'; // nowhere it could be tapped: leave it out rather than show a "dead" cloud
  });
});
document.querySelectorAll('[data-clouds]').forEach((host, h) => {
  const n = Number(host.dataset.clouds) || 0;
  for (let i = 0; i < n; i++) {
    const cloud = deco('cloud', '0 0 120 60', CLOUD, `--float:${(7 + ((i + h) % 5) * 1.3).toFixed(1)}s;animation-delay:${-i * 2.3}s`);
    cloud.dataset.home = (i + h * 2) % CLOUD_SPOTS.length;
    placeCloud(cloud, host, Number(cloud.dataset.home));
    cloud.addEventListener('click', () => morphCloud(cloud, host));
    host.prepend(cloud);
  }
  // A cloud can be visible through a transparent but tappable layer (the swipeable post row, a carousel,
  // the 3D card's box). Catch taps on empty space anywhere in the section and hand them to the cloud underneath.
  host.addEventListener('click', (e) => {
    if (e.target.closest('.cloud, a, button, input, label, select, textarea, .ig-post, .spin-stage, .slide, .chip-card, .result, .check-q')) return;
    const hit = [...host.querySelectorAll(':scope > .cloud')].reverse().find((c) => {
      const r = c.getBoundingClientRect();
      return e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top + r.height * 0.15 && e.clientY <= r.bottom;
    });
    if (hit) morphCloud(hit, host);
  });
});
// Fit whenever a cloud section changes size: first layout, the web font arriving and re-wrapping text,
// images loading, rotating the phone. (The address bar sliding away doesn't resize sections, so clouds don't jump.)
let fitTimer = 0;
const refit = () => { clearTimeout(fitTimer); fitTimer = setTimeout(fitClouds, 150); };
const fitSizes = new WeakMap();
const fitWatcher = new ResizeObserver((entries) => {
  entries.forEach((e) => {
    const size = `${Math.round(e.contentRect.width)}x${Math.round(e.contentRect.height)}`;
    if (fitSizes.get(e.target) !== size) { fitSizes.set(e.target, size); refit(); }
  });
});
document.querySelectorAll('[data-clouds]').forEach((host) => fitWatcher.observe(host));
function morphCloud(cloud, host) {
  if (cloud.classList.contains('morphing')) return;
  const path = cloud.querySelector('path');
  const next = cloud.dataset.shape ? '' : (Math.random() < 0.5 ? 'heart' : 'cat');
  cloud.classList.add('morphing');
  setTimeout(() => { // swap the shape while it's squished small
    cloud.querySelector('.face')?.remove();
    path.setAttribute('d', next === 'heart' ? HEART : next === 'cat' ? CAT : CLOUD);
    if (next === 'cat') cloud.insertAdjacentHTML('beforeend', CAT_FACE);
    cloud.dataset.shape = next;
    cloud.setAttribute('class', `cloud morphing${next ? ' is-' + next : ''}`);
    burst(host, cloud, next);
  }, 260);
  setTimeout(() => cloud.classList.remove('morphing'), 900);
}
document.querySelectorAll('[data-twinkles]').forEach((host, h) => {
  const n = Number(host.dataset.twinkles) || 0;
  for (let i = 0; i < n; i++) {
    const [x, y, s] = TWINKLE_SPOTS[(i + h * 5) % TWINKLE_SPOTS.length];
    const tone = (i + h) % 4 === 1 ? ' lav' : (i + h) % 7 === 3 ? ' blue' : '';
    const size = Math.round(Math.max(18, s * 1.9)); // bigger sparkles
    // The glowing SVG sits still inside a plain <span>; only the span animates. The GPU can then move and fade
    // the already-drawn glow, instead of the browser repainting two glow filters for every star on every frame.
    const art = deco('twinkle-art', '0 0 100 100', SPARK, '');
    if (i % 3 === 0) { // every third one gets a smaller diagonal glint: an eight-point starburst
      const glint = document.createElementNS(SVGNS, 'path');
      glint.setAttribute('d', SPARK);
      glint.setAttribute('class', 'glint');
      glint.setAttribute('transform', 'rotate(45 50 50) scale(.6) translate(33 33)');
      art.append(glint);
    }
    const star = document.createElement('span');
    star.className = 'twinkle' + tone;
    star.setAttribute('aria-hidden', 'true');
    star.style.cssText = `left:${x}%;top:${y}%;width:${size}px;height:${size}px;animation-delay:${-(i * 0.7) % 3.6}s;animation-duration:${3 + (i % 4) * 0.6}s`;
    star.append(art);
    host.prepend(star);
  }
});

// 3D logo card: drag (with momentum), arrow keys, slow idle spin, and a nudge from scrolling
const spinner = document.getElementById('spinner');
if (spinner) {
  const card = spinner.querySelector('.spin-card');
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  let ry = -18, rx = 4, vy = 0, vx = 0, dragging = false, lastX = 0, lastY = 0, lastMove = 0, lastScroll = scrollY, idleAt = 0;
  const draw = () => {
    card.style.setProperty('--ry', `${ry}deg`);
    card.style.setProperty('--rx', `${rx}deg`);
    const a = ((ry % 360) + 360) % 360;
    card.style.setProperty('--sheen', `${(a / 360) * 200 - 50}%`);
    spinner.style.setProperty('--shadow', (0.55 + 0.45 * Math.abs(Math.cos(a * Math.PI / 180))).toFixed(3));
  };
  // Only spin while the card is on screen; the loop stops completely once it scrolls away
  let onScreen = true, looping = false;
  const start = () => { if (!looping && onScreen) { looping = true; requestAnimationFrame(loop); } };
  new IntersectionObserver(([e]) => { onScreen = e.isIntersecting; start(); }).observe(spinner);
  const loop = (t) => {
    if (!onScreen && !dragging) { looping = false; return; }
    if (!dragging) {
      vy = Math.max(-24, Math.min(24, vy)); // a hard flick, held arrow key or fast scroll spins it, never into a strobing blur
      ry += vy; rx += vx;
      vy *= 0.95; vx *= 0.9;
      rx += (4 - rx) * 0.04; // ease the tilt back to level
      if (!still.matches && t - idleAt > 1200 && Math.abs(vy) < 0.4) ry += 0.25; // gentle idle spin
    }
    rx = Math.max(-28, Math.min(28, rx));
    draw();
    requestAnimationFrame(loop);
  };
  let pointer = null; // the one finger or mouse doing the spinning; a second finger is ignored instead of making the card jump
  spinner.addEventListener('pointerdown', (e) => {
    if (dragging || e.button !== 0) return; // left button or a touch only: a right-click opens the menu and its pointerup can get lost
    dragging = true; pointer = e.pointerId; lastX = e.clientX; lastY = e.clientY; lastMove = performance.now();
    spinner.setPointerCapture(e.pointerId);
    start();
  });
  spinner.addEventListener('pointermove', (e) => {
    if (!dragging || e.pointerId !== pointer) return;
    const dx = e.clientX - lastX, dy = e.clientY - lastY;
    ry += dx * 0.6; rx -= dy * 0.3;
    vy = dx * 0.6; vx = -dy * 0.15;
    lastX = e.clientX; lastY = e.clientY; lastMove = performance.now();
  });
  const release = (e) => {
    if (!dragging || e.pointerId !== pointer) return;
    dragging = false; pointer = null; idleAt = performance.now();
    if (performance.now() - lastMove > 80) vy = 0;
  };
  spinner.addEventListener('pointerup', release);
  spinner.addEventListener('pointercancel', release);
  spinner.addEventListener('lostpointercapture', release); // the drag ended somewhere we didn't hear about: never leave the card stuck to the pointer
  spinner.addEventListener('keydown', (e) => {
    const step = { ArrowLeft: [-0, -6], ArrowRight: [0, 6], ArrowUp: [3, 0], ArrowDown: [-3, 0] }[e.key];
    if (!step) return;
    e.preventDefault(); vx += step[0] * 0.4; vy += step[1]; idleAt = performance.now();
  });
  addEventListener('scroll', () => {
    const dy = scrollY - lastScroll; lastScroll = scrollY;
    if (still.matches || !onScreen || dragging) return; // off screen the loop is paused, so nudges would pile up into a wild spin on the way back
    vy += dy * 0.04; idleAt = performance.now();
  }, { passive: true });
  start();
}

// Pause the looping decorations (clouds, twinkles, Factie, stickers) in sections that are off screen,
// so the phone only animates what you can actually see
const pauser = new IntersectionObserver((entries) => {
  entries.forEach((e) => e.target.classList.toggle('paused', !e.isIntersecting));
}, { rootMargin: '120px 0px' });
document.querySelectorAll('section, footer, .fofo-btn').forEach((el) => pauser.observe(el));

// Example social posts: like (button or double-tap), save, comments, and an inline "what is this?" guess
const LABELS = { story: 'a personal story', ad: 'a promotion', evidence: 'medical evidence' };
document.querySelectorAll('.ig-post').forEach((post) => {
  const likeBtn = post.querySelector('.like');
  const count = post.querySelector('.ig-likes .n');
  const media = post.querySelector('.ig-media');
  const setLike = (on) => {
    likeBtn.setAttribute('aria-pressed', String(on));
    const n = Number(count.dataset.n) + (on ? 1 : 0);
    count.textContent = n.toLocaleString('en-CA');
  };
  likeBtn.addEventListener('click', () => setLike(likeBtn.getAttribute('aria-pressed') !== 'true'));
  media.addEventListener('dblclick', () => {
    setLike(true);
    media.classList.remove('pop'); void media.offsetWidth; media.classList.add('pop');
  });
  post.querySelector('.save').addEventListener('click', (e) => {
    const b = e.currentTarget;
    b.setAttribute('aria-pressed', String(b.getAttribute('aria-pressed') !== 'true'));
  });
  const commentBtn = post.querySelector('.comment');
  const comments = post.querySelector('.ig-comments');
  commentBtn.addEventListener('click', () => {
    comments.hidden = !comments.hidden;
    commentBtn.setAttribute('aria-expanded', String(!comments.hidden));
  });
  const verdict = post.querySelector('.ig-verdict');
  const opts = [...post.querySelectorAll('.ig-opts button')];
  opts.forEach((b) => b.addEventListener('click', () => {
    const right = b.dataset.pick === post.dataset.answer;
    opts.forEach((o) => {
      o.disabled = true;
      if (o.dataset.pick === post.dataset.answer) o.classList.add('correct');
    });
    if (!right) b.classList.add('wrong');
    verdict.innerHTML = '';
    const head = document.createElement('b');
    head.textContent = right ? 'You spotted it. ' : `Not quite: it's ${LABELS[post.dataset.answer]}. `;
    verdict.append(head, post.dataset.why);
  }));
});

// ---------- Grocery stickers (the "basket" look) ----------
// Die-cut sticker groceries, drawn into <span data-grocery="milk|can|cereal|jar|banana|tomato">
const T = (x, y, s, fill, txt) => `<text x="${x}" y="${y}" text-anchor="middle" font-size="${s}" font-weight="800" fill="${fill}" font-family="Plus Jakarta Sans, sans-serif">${txt}</text>`;
const GROCERY = {
  milk: `<svg viewBox="0 0 120 210"><path d="M18 60 L40 20 H80 L102 60 V200 H18 Z" fill="#f4f8ff"/><path d="M40 20 L60 52 L80 20 Z" fill="#dbe7fb"/><path d="M18 60 L60 52 L102 60" fill="none" stroke="#c8d6ee" stroke-width="3"/><rect x="34" y="6" width="52" height="16" rx="4" fill="#2b9bff"/><rect x="18" y="96" width="84" height="64" fill="#2b9bff"/>${T(60, 136, 21, '#fff', 'CREDS')}<circle cx="60" cy="182" r="9" fill="#c8b5f3"/></svg>`,
  can: `<svg viewBox="0 0 140 190"><rect x="12" y="16" width="116" height="160" rx="14" fill="#e7f3ff"/><ellipse cx="70" cy="18" rx="58" ry="12" fill="#cfe6ff"/><ellipse cx="70" cy="18" rx="46" ry="8" fill="#b6d8fb"/><rect x="12" y="58" width="116" height="84" fill="#c8b5f3"/>${T(70, 96, 21, '#fff', 'FINE')}${T(70, 122, 21, '#fff', 'PRINT')}<rect x="22" y="150" width="96" height="6" rx="3" fill="#cfe6ff"/></svg>`,
  cereal: `<svg viewBox="0 0 150 200"><rect x="8" y="10" width="134" height="182" rx="12" fill="#c8b5f3"/><rect x="8" y="10" width="134" height="40" rx="12" fill="#9c82e6"/>${T(75, 40, 20, '#fff', 'CEREAL')}<circle cx="75" cy="112" r="40" fill="#fff"/>${T(75, 108, 22, '#6d4fc2', 'NO')}${T(75, 132, 22, '#6d4fc2', '#AD')}<rect x="22" y="166" width="106" height="12" rx="6" fill="#fff" opacity=".6"/></svg>`,
  jar: `<svg viewBox="0 0 150 190"><rect x="30" y="8" width="90" height="30" rx="8" fill="#1872d0"/><rect x="30" y="8" width="90" height="10" rx="5" fill="#5db4ff"/><path d="M24 44 Q24 36 32 36 H118 Q126 36 126 44 V170 Q126 184 112 184 H38 Q24 184 24 170 Z" fill="#ffd54a"/><path d="M36 52 V160" stroke="#fff" stroke-width="8" stroke-linecap="round" opacity=".45"/><rect x="30" y="80" width="90" height="62" rx="8" fill="#fff"/>${T(75, 118, 17, '#1458b0', 'SOURCES')}</svg>`,
  banana: `<svg viewBox="0 0 300 150"><path d="M14 50 C 60 140, 220 150, 286 40 C 250 80, 110 100, 30 30 Z" fill="#ffd54a"/><path d="M30 30 C 110 96, 240 84, 282 44" fill="none" stroke="#f0b72a" stroke-width="6" stroke-linecap="round"/><path d="M14 50 L4 40 L18 30 L30 30" fill="#7a5a12"/><circle cx="286" cy="40" r="6" fill="#7a5a12"/></svg>`,
  tomato: `<svg viewBox="0 0 200 200"><circle cx="100" cy="112" r="84" fill="#ff6f6f"/><ellipse cx="68" cy="84" rx="20" ry="12" fill="#fff" opacity=".45" transform="rotate(-30 68 84)"/><path d="M100 36 l14 -22 l2 26 l26 -6 l-18 20 l22 12 l-28 2 l-18 22 l-18 -22 l-28 -2 l22 -12 l-18 -20 l26 6 l2 -26 z" fill="#3fb27f"/></svg>`,
};
document.querySelectorAll('[data-grocery]').forEach((el) => el.insertAdjacentHTML('afterbegin', GROCERY[el.dataset.grocery] || ''));

// Basket checklist (home): tap each grocery into the basket; the receipt ticks it off
const basket = document.querySelector('[data-basket]');
if (basket) {
  const items = [...basket.querySelectorAll('button.grocery')];
  const receipt = document.querySelector('[data-basket-receipt]');
  const total = receipt.querySelector('[data-basket-total]');
  const note = receipt.querySelector('[data-basket-note]');
  items.forEach((b) => b.addEventListener('click', () => {
    const on = b.getAttribute('aria-pressed') !== 'true';
    b.setAttribute('aria-pressed', String(on));
    b.querySelector('.check-pill i').textContent = on ? '✓' : '+';
    receipt.querySelector(`li[data-item="${b.dataset.item}"]`).classList.toggle('on', on);
    const n = items.filter((x) => x.getAttribute('aria-pressed') === 'true').length;
    total.textContent = n === items.length ? 'informed' : `${n} of ${items.length}`;
    note.textContent = n === items.length
      ? 'Full basket. It still isn\'t medical advice: bring it to a doctor or pharmacist.'
      : n ? 'Missing an item? Put the post back.' : 'Tap each item to add it to your basket.';
    receipt.classList.toggle('done', n === items.length);
    if (on) burst(basket, b, n === items.length ? 'heart' : 'spark');
  }));
}

// Fade sections in as they scroll into view
const observer = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) { entry.target.classList.add('seen'); observer.unobserve(entry.target); }
  });
}, { rootMargin: '0px 0px -12% 0px' });
document.querySelectorAll('.reveal').forEach((el) => observer.observe(el));

// ---------- Our posts: Instagram preview (our-posts.html) ----------
// Grid tiles open a post viewer (swipeable slides, like/save, caption); highlight circles open a story viewer.
// Likes and saves only change this screen: nothing is stored or sent.
const gramView = document.getElementById('gram-view');
if (gramView) {
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const posts = document.querySelector('.gram-posts');
  const MULTI = '<svg viewBox="0 0 24 24"><rect x="7.5" y="7.5" width="12.5" height="12.5" rx="2.5"/><path d="M16.5 4h-10A2.5 2.5 0 0 0 4 6.5v10"/></svg>';
  const lock = (on) => document.documentElement.classList.toggle('gram-lock-scroll', on);

  const REEL = '<svg viewBox="0 0 24 24"><rect x="4" y="4" width="16" height="16" rx="4"/><path d="m10 9 5 3-5 3z" fill="currentColor"/></svg>';

  // Carousel icon on multi-slide tiles, play icon on reels
  document.querySelectorAll('.gram-grid [data-post]').forEach((tile) => {
    const art = posts.querySelector(`article[data-post="${tile.dataset.post}"]`);
    if (art?.querySelector(':scope > video')) tile.insertAdjacentHTML('beforeend', `<span class="multi" aria-hidden="true">${REEL}</span>`);
    else if (art?.querySelectorAll(':scope > img').length > 1) tile.insertAdjacentHTML('beforeend', `<span class="multi" aria-hidden="true">${MULTI}</span>`);
  });

  // Profile tabs: all posts, or reels only
  const gram = document.querySelector('.gram');
  document.querySelectorAll('.gram-tabs [data-tab]').forEach((tab, _, tabs) => tab.addEventListener('click', () => {
    tabs.forEach((t) => { t.classList.toggle('on', t === tab); t.setAttribute('aria-pressed', String(t === tab)); });
    gram.classList.toggle('show-reels', tab.dataset.tab === 'reels');
  }));

  // Colour hashtags blue (text nodes only, so links stay intact)
  const tagify = (root) => {
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    const nodes = [];
    while (walker.nextNode()) if (/#\w/.test(walker.currentNode.nodeValue)) nodes.push(walker.currentNode);
    nodes.forEach((node) => {
      const frag = document.createDocumentFragment();
      node.nodeValue.split(/(#\w+)/).forEach((part) => {
        if (!part) return;
        if (part[0] === '#') { const s = document.createElement('span'); s.className = 'tag'; s.textContent = part; frag.append(s); }
        else frag.append(part);
      });
      node.replaceWith(frag);
    });
  };

  const track = gramView.querySelector('.gram-track');
  const count = gramView.querySelector('.gram-count');
  const dots = gramView.querySelector('.gram-dots');
  const prev = gramView.querySelector('.gram-arrow.prev');
  const next = gramView.querySelector('.gram-arrow.next');
  const caption = gramView.querySelector('.gram-caption');
  const text = gramView.querySelector('.gram-text');
  const like = gramView.querySelector('.gram-like');
  const save = gramView.querySelector('.gram-save');
  const pop = gramView.querySelector('.gram-pop');
  const liked = new Set(); const saved = new Set();
  let current = null; let opener = null;

  const slideIndex = () => Math.round(track.scrollLeft / (track.clientWidth || 1));
  const sync = () => {
    const n = track.children.length; const i = slideIndex();
    count.textContent = n > 1 ? `${i + 1}/${n}` : '';
    [...dots.children].forEach((d, k) => d.classList.toggle('on', k === i));
    prev.hidden = n < 2 || i === 0; next.hidden = n < 2 || i === n - 1;
  };
  let queued = false;
  track.addEventListener('scroll', () => { if (!queued) { queued = true; requestAnimationFrame(() => { queued = false; sync(); }); } }, { passive: true });
  const go = (d) => track.scrollTo({ left: (slideIndex() + d) * track.clientWidth, behavior: still.matches ? 'auto' : 'smooth' });
  prev.addEventListener('click', () => go(-1));
  next.addEventListener('click', () => go(1));
  track.addEventListener('keydown', (e) => { if (e.key === 'ArrowLeft') go(-1); if (e.key === 'ArrowRight') go(1); });

  const setLike = (on) => {
    on ? liked.add(current) : liked.delete(current);
    like.setAttribute('aria-pressed', String(on)); like.setAttribute('aria-label', on ? 'Unlike' : 'Like');
  };
  like.addEventListener('click', () => setLike(!liked.has(current)));
  save.addEventListener('click', () => {
    const on = !saved.has(current); on ? saved.add(current) : saved.delete(current);
    save.setAttribute('aria-pressed', String(on)); save.setAttribute('aria-label', on ? 'Remove from saved' : 'Save');
  });
  // Double-tap the picture to like it, like the real app
  let lastTap = 0;
  track.addEventListener('pointerup', (e) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    const now = performance.now();
    if (now - lastTap < 320) {
      setLike(true); pop.classList.remove('go'); void pop.offsetWidth; pop.classList.add('go'); lastTap = 0;
    } else lastTap = now;
  });
  track.addEventListener('dblclick', (e) => e.preventDefault());
  gramView.querySelector('.gram-more').addEventListener('click', () => text.classList.remove('short'));

  const openPost = (id, from) => {
    const data = posts.querySelector(`article[data-post="${id}"]`);
    if (!data) return;
    current = id; opener = from;
    track.replaceChildren(...[...data.querySelectorAll(':scope > img, :scope > video')].map((img) => {
      const c = img.cloneNode(); c.draggable = false;
      if (c.tagName === 'VIDEO') c.preload = 'auto'; else c.loading = 'eager';
      return c;
    }));
    const reel = track.querySelector('video');
    gramView.classList.toggle('reel', !!reel);
    dots.replaceChildren(...(track.children.length > 1 ? [...track.children].map(() => document.createElement('i')) : []));
    caption.innerHTML = '';
    const body = data.querySelector('.gram-cap').cloneNode(true);
    const first = body.querySelector('p');
    const h = document.createElement('b'); h.className = 'h'; h.textContent = 'factoverfeed';
    first.prepend(h);
    caption.append(...body.childNodes);
    tagify(caption);
    text.classList.add('short');
    gramView.querySelector('.gram-when').textContent = data.dataset.when || '';
    like.setAttribute('aria-pressed', String(liked.has(id))); like.setAttribute('aria-label', liked.has(id) ? 'Unlike' : 'Like');
    save.setAttribute('aria-pressed', String(saved.has(id))); save.setAttribute('aria-label', saved.has(id) ? 'Remove from saved' : 'Save');
    gramView.setAttribute('aria-label', `Post: ${from?.querySelector('img')?.alt || 'Fact Over Feed'}`);
    lock(true);
    gramView.showModal();
    track.scrollLeft = 0; gramView.querySelector('.gram-sheet').scrollTop = 0; text.scrollTop = 0;
    sync();
    reel?.play().catch(() => {}); // opened by a tap, so it can play with sound; the controls are there if not
  };
  const closePost = () => { if (gramView.open) gramView.close(); };
  let jumpTo = null; // a citation tapped in a caption: scroll there once the post has closed (the browser moves focus back first)
  gramView.addEventListener('close', () => {
    lock(false);
    track.querySelectorAll('video').forEach((v) => { v.pause(); v.removeAttribute('src'); v.load(); }); // stop playing and downloading
    track.replaceChildren();
    if (jumpTo) { const t = jumpTo; jumpTo = null; t.setAttribute('tabindex', '-1'); t.focus({ preventScroll: true }); requestAnimationFrame(() => t.scrollIntoView({ behavior: still.matches ? 'auto' : 'smooth' })); }
    else opener?.focus();
  });
  gramView.querySelector('.gram-close').addEventListener('click', closePost);
  gramView.addEventListener('click', (e) => { if (e.target === gramView) closePost(); }); // tap outside the post (desktop)
  // A citation in a caption: close the post, then jump to the References list
  caption.addEventListener('click', (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (!a) return;
    e.preventDefault(); jumpTo = document.querySelector(a.getAttribute('href')); closePost();
  });
  document.querySelectorAll('.gram-grid [data-post]').forEach((tile) => tile.addEventListener('click', () => openPost(tile.dataset.post, tile)));

  // Stories
  const story = document.getElementById('gram-story');
  const items = [...posts.querySelectorAll('[data-story-item]')];
  const bars = story.querySelector('.story-bars');
  const holder = story.querySelector('.story-img');
  const link = story.querySelector('.story-link');
  const STORY_MS = 6000;
  let at = 0; let timer = 0; let started = 0; let left = STORY_MS; let storyOpener = null;
  bars.replaceChildren(...items.map(() => { const i = document.createElement('i'); i.append(document.createElement('b')); return i; }));
  bars.style.setProperty('--story-ms', `${STORY_MS}ms`);
  const runTimer = (ms) => {
    clearTimeout(timer);
    if (still.matches) return; // reduced motion: no auto-advance, tap to move on
    started = performance.now(); left = ms;
    timer = setTimeout(() => show(at + 1), ms);
  };
  const show = (i) => {
    if (i < 0) i = 0;
    if (i >= items.length) { story.close(); return; }
    at = i;
    const img = items[i].querySelector('img').cloneNode(); img.loading = 'eager';
    holder.replaceChildren(img);
    link.href = items[i].dataset.link; link.querySelector('span').textContent = items[i].dataset.linkText;
    [...bars.children].forEach((bar, k) => {
      bar.classList.toggle('done', k < i);
      bar.classList.remove('now');
      if (k === i) { void bar.offsetWidth; bar.classList.add('now'); }
    });
    story.classList.remove('held');
    runTimer(STORY_MS);
  };
  // Press and hold pauses, like the real app
  const hold = () => { if (!timer) return; clearTimeout(timer); timer = 0; left -= performance.now() - started; story.classList.add('held'); };
  const release = () => { if (story.classList.contains('held')) { story.classList.remove('held'); runTimer(Math.max(left, 200)); } };
  story.querySelectorAll('.story-tap').forEach((tap) => {
    let down = 0;
    tap.addEventListener('pointerdown', () => { down = performance.now(); setTimeout(() => { if (down) hold(); }, 220); });
    tap.addEventListener('pointerup', () => { const quick = performance.now() - down < 220; down = 0; if (!quick) { release(); return; } show(at + (tap.classList.contains('next') ? 1 : -1)); });
    tap.addEventListener('pointerleave', () => { down = 0; release(); });
    tap.addEventListener('click', (e) => { if (e.detail === 0) show(at + (tap.classList.contains('next') ? 1 : -1)); }); // keyboard "click"
  });
  story.addEventListener('keydown', (e) => { if (e.key === 'ArrowRight') show(at + 1); if (e.key === 'ArrowLeft') show(at - 1); });
  story.querySelector('.gram-close').addEventListener('click', () => story.close());
  story.addEventListener('click', (e) => { if (e.target === story) story.close(); });
  story.addEventListener('close', () => { clearTimeout(timer); timer = 0; lock(false); storyOpener?.focus(); });
  document.querySelectorAll('[data-story]').forEach((b) => b.addEventListener('click', () => {
    storyOpener = b; lock(true); story.showModal(); show(Number(b.dataset.story));
  }));
}

// Why trust us (home): tap each stamp to check the site off against its own four questions
const trustCheck = document.querySelector('.trust-check');
if (trustCheck) {
  const stamps = [...trustCheck.querySelectorAll('.st-btn')];
  const count = trustCheck.querySelector('[data-trust-count]');
  const word = trustCheck.querySelector('[data-trust-word]');
  const seal = trustCheck.querySelector('.trust-stamp');
  const replay = (el, cls) => { el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); };
  stamps.forEach((b) => b.addEventListener('click', () => {
    const on = b.getAttribute('aria-pressed') !== 'true';
    b.setAttribute('aria-pressed', String(on));
    replay(b, 'pop');
    const n = stamps.filter((s) => s.getAttribute('aria-pressed') === 'true').length;
    count.textContent = `${n}/${stamps.length}`;
    word.textContent = n === stamps.length ? 'passed' : 'checked';
    trustCheck.classList.toggle('done', n === stamps.length);
    if (on) burst(trustCheck, b, n === stamps.length ? 'heart' : 'spark');
    if (on && n === stamps.length) replay(seal, 'slam');
  }));
}
