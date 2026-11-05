// Checklist carousel
const carousel = document.getElementById('carousel');
const dots = [...document.querySelectorAll('#dots i')];
const count = document.getElementById('slide-count');
let current = 0;

function goTo(index) {
  const target = Math.max(0, Math.min(dots.length - 1, index));
  carousel.scrollTo({ left: target * carousel.clientWidth, behavior: 'smooth' });
}

carousel.addEventListener('scroll', () => {
  const index = Math.round(carousel.scrollLeft / carousel.clientWidth);
  if (index === current) return;
  current = index;
  dots.forEach((dot, i) => dot.classList.toggle('on', i === index));
  count.textContent = `${index + 1}/${dots.length}`;
}, { passive: true });

document.getElementById('prev').addEventListener('click', () => goTo(current - 1));
document.getElementById('next').addEventListener('click', () => goTo(current + 1));
carousel.addEventListener('keydown', (event) => {
  if (event.key === 'ArrowLeft') goTo(current - 1);
  if (event.key === 'ArrowRight') goTo(current + 1);
});

// Spot the post
const OPTIONS = ['Personal story', 'Promotion', 'Medical evidence'];
const POSTS = [
  {
    handle: 'example_creator',
    text: 'Down two sizes and I finally feel like me. Best decision I ever made. #ozempic #transformation',
    answer: 'Personal story',
    why: 'This is one person\'s experience. It doesn\'t mention risks, eligibility or medical supervision.',
  },
  {
    handle: 'example_glowup',
    text: 'My results came so fast! Use code GLOW20 at the link in my bio to get started today.',
    answer: 'Promotion',
    why: 'A discount code and a link suggest the creator may earn money if you buy.',
  },
  {
    handle: 'example_pharmacist',
    text: 'I\'m a licensed pharmacist. Here\'s who this medication is prescribed for, its side effects, and why you need medical supervision. Sources in the caption.',
    answer: 'Medical evidence',
    why: 'The creator states a qualification, covers the risks and shares sources. It\'s still worth checking those sources.',
  },
];

const quiz = document.getElementById('quiz');
const score = document.createElement('p');
score.className = 'quiz-score';
score.hidden = true;
let answered = 0;
let correct = 0;

POSTS.forEach((post) => {
  const card = document.createElement('article');
  card.className = 'quiz-card';

  const body = document.createElement('div');
  body.className = 'quiz-post';
  const head = document.createElement('header');
  head.innerHTML = '<i></i>';
  head.append(post.handle);
  const text = document.createElement('p');
  text.textContent = post.text;
  body.append(head, text);

  const options = document.createElement('div');
  options.className = 'quiz-options';
  const result = document.createElement('p');
  result.className = 'quiz-result';
  result.setAttribute('role', 'status');

  OPTIONS.forEach((option) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = option;
    button.addEventListener('click', () => {
      const right = option === post.answer;
      [...options.children].forEach((other) => {
        other.disabled = true;
        if (other.textContent === post.answer) other.classList.add('correct');
      });
      if (!right) button.classList.add('wrong');
      const label = document.createElement('strong');
      label.textContent = right ? 'You spotted it.' : `This one is: ${post.answer}.`;
      result.replaceChildren(label, post.why);
      answered += 1;
      if (right) correct += 1;
      if (answered === POSTS.length) {
        score.hidden = false;
        score.textContent = `You spotted ${correct} of ${POSTS.length}. Use the checklist on the next post you see.`;
      }
    });
    options.append(button);
  });

  card.append(body, options, result);
  quiz.append(card);
});
quiz.append(score);

// Fade posts in as they scroll into view
if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('seen');
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.12 });

  document.querySelectorAll('.post, .quiz-card, .stat, .promise, .about, .sources').forEach((element) => {
    element.classList.add('reveal');
    observer.observe(element);
  });
}

// Share
document.getElementById('share').addEventListener('click', async () => {
  const status = document.getElementById('share-status');
  const data = { title: 'Facts Over Feed', text: 'Check before you trust a GLP-1 post.', url: location.href };
  try {
    if (navigator.share) {
      await navigator.share(data);
    } else {
      await navigator.clipboard.writeText(data.url);
      status.textContent = 'Link copied.';
    }
  } catch (error) {
    if (error.name !== 'AbortError') status.textContent = `Copy this link: ${data.url}`;
  }
});
