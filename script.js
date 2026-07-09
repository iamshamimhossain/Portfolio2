/* ============================================================
   INIT / UTIL
   ============================================================ */
document.getElementById('year').textContent = new Date().getFullYear();

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ============================================================
   CUSTOM CURSOR
   ============================================================ */
(function cursor(){
  const dot = document.getElementById('cursorDot');
  if (!dot || !window.matchMedia('(hover:hover) and (pointer:fine)').matches) return;

  window.addEventListener('mousemove', (e) => {
    dot.style.left = e.clientX + 'px';
    dot.style.top = e.clientY + 'px';
  });

  const hoverables = document.querySelectorAll('a, button, .stack-layer, .project');
  hoverables.forEach(el => {
    el.addEventListener('mouseenter', () => dot.classList.add('is-hover'));
    el.addEventListener('mouseleave', () => dot.classList.remove('is-hover'));
  });
})();

/* ============================================================
   NAV: scroll state, active link, mobile toggle
   ============================================================ */
(function nav(){
  const nav = document.getElementById('nav');
  const toggle = document.getElementById('navToggle');
  const links = document.querySelectorAll('.nav-link');
  const sections = document.querySelectorAll('main .section, .hero');

  window.addEventListener('scroll', () => {
    nav.classList.toggle('is-scrolled', window.scrollY > 30);
  }, { passive: true });

  toggle.addEventListener('click', () => {
    const isOpen = nav.classList.toggle('menu-open');
    toggle.setAttribute('aria-expanded', String(isOpen));
  });

  links.forEach(link => {
    link.addEventListener('click', () => nav.classList.remove('menu-open'));
  });

  const spy = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const id = entry.target.getAttribute('id');
      links.forEach(l => l.classList.toggle('is-active', l.getAttribute('href') === `#${id}`));
    });
  }, { rootMargin: '-45% 0px -50% 0px' });

  sections.forEach(s => { if (s.id) spy.observe(s); });
})();

/* ============================================================
   HERO: terminal-style rotating line + title stagger
   ============================================================ */
(function terminal(){
  const el = document.getElementById('terminalLine');
  const lines = [
    'available for new projects',
    'currently shipping at Fieldnote',
    'MongoDB · Express · React · Node',
    'coffee-powered, TypeScript-typed'
  ];
  if (!el || prefersReducedMotion) return;

  let idx = 0;
  function type(text, cb){
    el.textContent = '';
    let i = 0;
    const t = setInterval(() => {
      el.textContent += text[i];
      i++;
      if (i >= text.length){ clearInterval(t); cb(); }
    }, 28);
  }
  function erase(cb){
    const t = setInterval(() => {
      el.textContent = el.textContent.slice(0, -1);
      if (el.textContent.length === 0){ clearInterval(t); cb(); }
    }, 16);
  }
  function cycle(){
    idx = (idx + 1) % lines.length;
    erase(() => type(lines[idx], () => setTimeout(cycle, 2200)));
  }
  setTimeout(cycle, 2600);
})();

/* Split hero title lines into spans and stagger them in */
(function heroTitleStagger(){
  const lines = document.querySelectorAll('.hero-title-line');
  lines.forEach((line, i) => {
    const text = line.textContent;
    line.innerHTML = `<span style="display:inline-block; transform:translateY(110%); opacity:0;">${text}</span>`;
  });
  requestAnimationFrame(() => {
    lines.forEach((line, i) => {
      const span = line.querySelector('span');
      span.style.transition = `transform .8s var(--ease) ${i * 0.1 + 0.1}s, opacity .8s var(--ease) ${i * 0.1 + 0.1}s`;
      requestAnimationFrame(() => {
        span.style.transform = 'translateY(0)';
        span.style.opacity = '1';
      });
    });
  });
})();

/* ============================================================
   HERO: animated count-up stats
   ============================================================ */
(function countUp(){
  const nums = document.querySelectorAll('.hero-meta-num');
  const duration = 1400;

  function animate(el){
    const target = parseInt(el.dataset.count, 10);
    const start = performance.now();
    function step(now){
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = Math.round(eased * target);
      if (progress < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  const obs = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
      if (entry.isIntersecting){
        animate(entry.target);
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.6 });

  nums.forEach(n => obs.observe(n));
})();

/* ============================================================
   SIGNATURE: STACK DIAGRAM interactivity
   ============================================================ */
(function stackDiagram(){
  const layers = document.querySelectorAll('.stack-layer');
  const pulse = document.getElementById('stackPulse');
  const stackWords = document.querySelectorAll('.stack-word');
  let running = false;

  function highlight(layerName){
    layers.forEach(l => l.classList.toggle('is-active', l.dataset.layer === layerName));
  }
  function clearHighlight(){
    layers.forEach(l => l.classList.remove('is-active'));
  }

  layers.forEach(layer => {
    layer.addEventListener('mouseenter', () => highlight(layer.dataset.layer));
    layer.addEventListener('mouseleave', clearHighlight);
    layer.addEventListener('click', () => sendPulse());
    layer.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' '){ e.preventDefault(); sendPulse(); }
    });
  });

  // Hovering a word in the hero paragraph highlights its stack layer too
  stackWords.forEach(word => {
    word.addEventListener('mouseenter', () => highlight(word.dataset.layer));
    word.addEventListener('mouseleave', clearHighlight);
  });

  function sendPulse(){
    if (running || prefersReducedMotion) return;
    running = true;
    pulse.classList.remove('is-running');
    void pulse.offsetWidth; // reset animation
    pulse.classList.add('is-running');

    // step through layers top (React) to bottom (Mongo) in sequence
    const order = ['react','node','express','mongo'];
    order.forEach((name, i) => {
      setTimeout(() => highlight(name), i * 400);
    });
    setTimeout(() => { clearHighlight(); running = false; }, 1700);
  }

  // auto-demo once on load, after a short delay, so the feature is discoverable
  if (!prefersReducedMotion){
    const io = new IntersectionObserver((entries, obs) => {
      entries.forEach(entry => {
        if (entry.isIntersecting){
          setTimeout(sendPulse, 900);
          obs.disconnect();
        }
      });
    }, { threshold: 0.5 });
    const target = document.querySelector('.stack-diagram');
    if (target) io.observe(target);
  }
})();

/* ============================================================
   SCROLL REVEALS (about, skills, projects, contact)
   ============================================================ */
(function scrollReveals(){
  const targets = document.querySelectorAll(
    '.section-heading, .about-body, .skill-card, .project, .contact-form, .contact-side'
  );
  targets.forEach(t => t.classList.add('reveal'));

  const obs = new IntersectionObserver((entries) => {
    entries.forEach((entry, i) => {
      if (entry.isIntersecting){
        entry.target.style.transitionDelay = (i % 4) * 0.08 + 's';
        entry.target.classList.add('is-visible');
      }
    });
  }, { threshold: 0.15 });

  targets.forEach(t => obs.observe(t));
})();

/* ============================================================
   TIMELINE: progress line + item reveal
   ============================================================ */
(function timeline(){
  const track = document.getElementById('timeline');
  const progress = document.getElementById('timelineProgress');
  const items = document.querySelectorAll('.timeline-item');
  if (!track) return;

  const obs = new IntersectionObserver((entries) => {
    entries.forEach(entry => entry.target.classList.toggle('is-visible', entry.isIntersecting));
  }, { threshold: 0.4 });
  items.forEach(item => obs.observe(item));

  function updateProgress(){
    const rect = track.getBoundingClientRect();
    const vh = window.innerHeight;
    const total = rect.height;
    const scrolled = Math.min(Math.max(vh * 0.6 - rect.top, 0), total);
    const pct = total > 0 ? (scrolled / total) * 100 : 0;
    progress.style.height = pct + '%';
  }
  window.addEventListener('scroll', updateProgress, { passive: true });
  window.addEventListener('resize', updateProgress);
  updateProgress();
})();

/* ============================================================
   PROJECT CARDS: subtle tilt on mouse move
   ============================================================ */
(function tilt(){
  if (prefersReducedMotion || !window.matchMedia('(hover:hover) and (pointer:fine)').matches) return;
  const cards = document.querySelectorAll('[data-tilt]');

  cards.forEach(card => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;
      card.style.transform = `perspective(800px) rotateX(${(-y * 4).toFixed(2)}deg) rotateY(${(x * 4).toFixed(2)}deg) translateY(-4px)`;
    });
    card.addEventListener('mouseleave', () => {
      card.style.transform = '';
    });
  });
})();

/* ============================================================
   CONTACT FORM: client-side validation + fake submit
   ============================================================ */
(function contactForm(){
  const form = document.getElementById('contactForm');
  if (!form) return;
  const submitBtn = document.getElementById('submitBtn');
  const status = document.getElementById('formStatus');

  const fields = {
    name: { input: document.getElementById('name'), error: document.getElementById('nameError'),
      validate: v => v.trim().length >= 2 ? '' : 'Please enter your name.' },
    email: { input: document.getElementById('email'), error: document.getElementById('emailError'),
      validate: v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) ? '' : 'Please enter a valid email address.' },
    message: { input: document.getElementById('message'), error: document.getElementById('messageError'),
      validate: v => v.trim().length >= 10 ? '' : 'Message should be at least 10 characters.' },
  };

  Object.values(fields).forEach(({ input }) => {
    input.addEventListener('blur', () => validateField(input.name));
    input.addEventListener('input', () => {
      const field = fields[input.name];
      if (field.input.closest('.field').classList.contains('has-error')) validateField(input.name);
    });
  });

  function validateField(name){
    const field = fields[name];
    const msg = field.validate(field.input.value);
    field.error.textContent = msg;
    field.input.closest('.field').classList.toggle('has-error', Boolean(msg));
    return !msg;
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const results = Object.keys(fields).map(validateField);
    const allValid = results.every(Boolean);
    if (!allValid){
      status.textContent = 'Please fix the fields above.';
      status.style.color = '#E5734D';
      return;
    }

    submitBtn.classList.add('is-loading');
    status.textContent = '';

    // Simulated submit — wire this up to your own backend/email service.
    setTimeout(() => {
      submitBtn.classList.remove('is-loading');
      status.textContent = 'Message sent — I\'ll get back to you within a day or two.';
      status.style.color = '#5FAE6E';
      form.reset();
    }, 1200);
  });
})();
