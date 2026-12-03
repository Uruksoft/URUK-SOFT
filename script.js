const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const root = document.documentElement;

$('#y').textContent = new Date().getFullYear();

// Theme
$('#theme').onclick = () => {
  const dark = root.dataset.theme ? root.dataset.theme === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
  const next = dark ? 'light' : 'dark';
  root.dataset.theme = next;
  try { localStorage.setItem('theme', next); } catch (e) {}
};

// Mobile menu
const links = $('#links');
$('#burger').onclick = () => links.classList.toggle('open');
$$('a', links).forEach(a => a.onclick = () => links.classList.remove('open'));

// Stars
const ns = 'http://www.w3.org/2000/svg', stars = $('#stars');
for (let i = 0; i < 55; i++) {
  const c = document.createElementNS(ns, 'circle');
  c.setAttribute('cx', Math.random() * 1200);
  c.setAttribute('cy', Math.random() * 380);
  c.setAttribute('r', 0.6 + Math.random() * 1.2);
  c.setAttribute('class', 'tw');
  c.style.animationDelay = (Math.random() * 3) + 's';
  stars.appendChild(c);
}

// Cuneiform band (duplicate for a seamless loop)
const band = $('#band');
band.innerHTML = band.innerHTML + band.innerHTML;

// Parallax
const scene = $('.scene'), hero = $('.hero');
if (!reduce) {
  hero.addEventListener('pointermove', e => scene.style.setProperty('--mx', ((e.clientX / innerWidth) - .5) * 2));
  hero.addEventListener('pointerleave', () => scene.style.setProperty('--mx', 0));
}

// Scroll: progress bar + hero depth + scrollspy
const bar = $('#bar');
addEventListener('scroll', () => {
  const max = root.scrollHeight - innerHeight;
  bar.style.width = (max > 0 ? scrollY / max * 100 : 0) + '%';
  if (!reduce && scrollY < innerHeight) scene.style.setProperty('--sy', scrollY / 12);
}, { passive: true });

const spy = new IntersectionObserver(es => es.forEach(e => {
  if (e.isIntersecting) $$('a', links).forEach(a => a.classList.toggle('on', a.getAttribute('href') === '#' + e.target.id));
}), { rootMargin: '-45% 0px -50% 0px' });
$$('section.s').forEach(s => spy.observe(s));

// Counters
function count(el) {
  const target = el.dataset.since ? new Date().getFullYear() - +el.dataset.since : +el.dataset.n;
  const pre = el.dataset.pre || '';
  if (reduce) { el.textContent = pre + target; return; }
  const t0 = performance.now();
  (function step(t) {
    const p = Math.min((t - t0) / 1400, 1);
    el.textContent = pre + Math.round(target * (1 - Math.pow(1 - p, 3)));
    if (p < 1) requestAnimationFrame(step);
  })(t0);
}

// Reveal on scroll
const io = new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting) return;
  e.target.classList.add('in');
  $$('[data-n],[data-since]', e.target).forEach(count);
  io.unobserve(e.target);
}), { threshold: .12 });
$$('.rv').forEach(el => io.observe(el));

// Card tilt (desktop pointers only)
if (!reduce && matchMedia('(hover:hover)').matches) {
  $$('[data-tilt]').forEach(card => {
    card.addEventListener('pointermove', e => {
      const r = card.getBoundingClientRect();
      card.style.setProperty('--ry', ((e.clientX - r.left) / r.width - .5) * 7 + 'deg');
      card.style.setProperty('--rx', (.5 - (e.clientY - r.top) / r.height) * 7 + 'deg');
    });
    card.addEventListener('pointerleave', () => { card.style.setProperty('--rx', '0deg'); card.style.setProperty('--ry', '0deg'); });
  });
}

// Portfolio filter
$$('.filters button').forEach(b => b.onclick = () => {
  $$('.filters button').forEach(x => x.classList.toggle('on', x === b));
  $$('.proj').forEach(p => p.classList.toggle('hide', b.dataset.f !== 'all' && p.dataset.t !== b.dataset.f));
});

// Typing effect
const words = ['تصميم واجهات الويب', 'تطوير تطبيقات الأندرويد', 'بناء الأنظمة المخصصة'], typed = $('#typed');
if (reduce) typed.textContent = words[0];
else {
  let w = 0, c = 0, del = false;
  (function tick() {
    const full = words[w];
    typed.textContent = full.slice(0, c);
    if (!del && c === full.length) { del = true; return setTimeout(tick, 1800); }
    if (del && c === 0) { del = false; w = (w + 1) % words.length; }
    c += del ? -1 : 1;
    setTimeout(tick, del ? 40 : 90);
  })();
}
