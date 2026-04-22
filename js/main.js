/* Nav, reveal, mobile menu, current-year */
(() => {
  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  const nav = document.querySelector('.nav');
  const burger = document.querySelector('.nav__burger');

  const onScroll = () => {
    if (!nav) return;
    nav.classList.toggle('is-scrolled', window.scrollY > 40);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  if (burger && nav) {
    burger.addEventListener('click', () => nav.classList.toggle('is-open'));
    nav.querySelectorAll('.nav__links a').forEach(a =>
      a.addEventListener('click', () => nav.classList.remove('is-open'))
    );
  }

  // mark active nav link by filename
  const path = (location.pathname.split('/').pop() || 'home.html').toLowerCase();
  document.querySelectorAll('.nav__links a').forEach(a => {
    const href = (a.getAttribute('href') || '').toLowerCase();
    if (href && href === path) a.classList.add('is-active');
  });

  // reveal on scroll
  const targets = document.querySelectorAll(
    '.section, .tl-item, .feature, .paper, .note, .research-item, .tile, .portrait-grid'
  );
  targets.forEach(el => el.classList.add('reveal'));
  const io = new IntersectionObserver(
    entries => entries.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('is-visible'); io.unobserve(e.target); }
    }),
    { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
  );
  targets.forEach(el => io.observe(el));

  // Scroll progress bar
  const progress = document.createElement('div');
  progress.className = 'progress';
  document.body.appendChild(progress);
  const updateProgress = () => {
    const h = document.documentElement;
    const total = (h.scrollHeight - h.clientHeight) || 1;
    progress.style.width = ((h.scrollTop / total) * 100).toFixed(2) + '%';
  };
  window.addEventListener('scroll', updateProgress, { passive: true });
  updateProgress();

  // Cursor aura — soft warm glow following the pointer
  if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
    const aura = document.createElement('div');
    aura.className = 'aura';
    document.body.appendChild(aura);
    let tx = 0, ty = 0, cx = 0, cy = 0;
    window.addEventListener('pointermove', e => { tx = e.clientX; ty = e.clientY; });
    (function loop() {
      cx += (tx - cx) * 0.12;
      cy += (ty - cy) * 0.12;
      aura.style.transform = `translate3d(${cx}px, ${cy}px, 0)`;
      requestAnimationFrame(loop);
    })();
  }
})();
