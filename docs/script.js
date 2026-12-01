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
  track.addEventListener('scroll', update, { passive: true });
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

// Scatter decorative stars (filled and outlined) into [data-stars] sections at fixed, varied spots
const STAR_SPOTS = [
  [6, 8, 34], [88, 12, 22], [78, 46, 44], [4, 62, 26], [92, 78, 30],
  [20, 90, 18], [50, 4, 16], [64, 70, 20], [36, 30, 14], [12, 38, 20],
];
document.querySelectorAll('[data-stars]').forEach((section, s) => {
  const n = Number(section.dataset.stars) || 0;
  for (let i = 0; i < n; i++) {
    const [x, y, size] = STAR_SPOTS[(i + s * 3) % STAR_SPOTS.length];
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('class', (i + s) % 3 === 1 ? 'star o' : 'star');
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('viewBox', '0 0 100 100');
    svg.style.cssText = `left:${x}%;top:${y}%;width:${size}px;height:${size}px;animation-delay:${-i * 1.3}s`;
    svg.innerHTML = '<use href="#star"/>';
    section.prepend(svg);
  }
});

// Fade sections in as they scroll into view
const observer = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) { entry.target.classList.add('seen'); observer.unobserve(entry.target); }
  });
}, { rootMargin: '0px 0px -12% 0px' });
document.querySelectorAll('.reveal').forEach((el) => observer.observe(el));
