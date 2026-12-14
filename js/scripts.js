// Kevin Chen — personal site. No libraries.

document.documentElement.classList.add('js');

document.addEventListener('DOMContentLoaded', () => {
  const root = document.documentElement;

  // ----- Theme (light / dark), remembered between visits -----
  const themeToggle = document.getElementById('theme-toggle');
  themeToggle.addEventListener('click', () => {
    const next = root.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
    root.setAttribute('data-theme', next);
    try { localStorage.setItem('theme', next); } catch (e) {}
  });

  // ----- Accent color, remembered between visits -----
  const swatches = document.querySelectorAll('.swatch');
  const markAccent = () => {
    const current = root.getAttribute('data-accent') || 'cyan';
    swatches.forEach((s) => s.classList.toggle('is-active', s.dataset.accent === current));
  };
  swatches.forEach((swatch) => {
    swatch.addEventListener('click', () => {
      root.setAttribute('data-accent', swatch.dataset.accent);
      try { localStorage.setItem('accent', swatch.dataset.accent); } catch (e) {}
      markAccent();
    });
  });
  markAccent();

  // ----- Navigation: border once scrolled, mobile menu, current section -----
  const nav = document.getElementById('nav');
  const onScroll = () => nav.classList.toggle('is-scrolled', window.scrollY > 8);
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  const burger = document.getElementById('nav-burger');
  const links = document.getElementById('nav-links');
  const closeMenu = () => {
    links.classList.remove('is-open');
    burger.setAttribute('aria-expanded', 'false');
  };
  burger.addEventListener('click', () => {
    const open = links.classList.toggle('is-open');
    burger.setAttribute('aria-expanded', String(open));
  });
  links.addEventListener('click', (e) => { if (e.target.closest('a')) closeMenu(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeMenu(); });

  const navLinks = [...links.querySelectorAll('a')];
  const sections = navLinks
    .map((a) => document.querySelector(a.getAttribute('href')))
    .filter(Boolean);

  if ('IntersectionObserver' in window) {
    // A section counts as current while it crosses a band just below the nav bar.
    const spy = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        navLinks.forEach((a) => a.classList.toggle('is-active', a.getAttribute('href') === '#' + entry.target.id));
      });
    }, { rootMargin: '-30% 0px -65% 0px' });
    sections.forEach((s) => spy.observe(s));

    // ----- Reveal on scroll -----
    const reveal = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        reveal.unobserve(entry.target);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.05 });

    document.querySelectorAll('.reveal').forEach((el) => {
      // Stagger cards that sit side by side in a grid.
      const siblings = [...el.parentElement.children].filter((c) => c.classList.contains('reveal'));
      el.style.transitionDelay = Math.min(siblings.indexOf(el), 5) * 70 + 'ms';
      reveal.observe(el);
    });
  } else {
    document.querySelectorAll('.reveal').forEach((el) => el.classList.add('is-visible'));
  }

  // ----- Contact form: no server, so hand the message to the visitor's email app -----
  const form = document.getElementById('contact-form');
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const data = new FormData(form);
    const body = `${data.get('message')}\n\n${data.get('name')}`;
    window.location.href =
      'mailto:chkev@umich.edu' +
      '?subject=' + encodeURIComponent(data.get('subject')) +
      '&body=' + encodeURIComponent(body);
  });

  document.getElementById('year').textContent = new Date().getFullYear();

  // ----- Mi Mi Mi: music and floating lights, off until the button is pressed -----
  const music = document.getElementById('bg-music');
  const mimiBtn = document.getElementById('mimi-btn');
  const mimiLabel = document.getElementById('mimi-label');
  const orbColors = ['#22d3ee', '#a78bfa', '#fb7185', '#fbbf24', '#34d399'];
  let orbTimer = null;

  const spawnOrb = () => {
    const orb = document.createElement('div');
    orb.className = 'party-orb';
    orb.style.left = Math.random() * 100 + 'vw';
    orb.style.top = Math.random() * 100 + 'vh';
    orb.style.setProperty('--orb', orbColors[Math.floor(Math.random() * orbColors.length)]);
    orb.style.setProperty('--dx', (Math.random() * 240 - 120) + 'px');
    orb.style.setProperty('--dy', (Math.random() * 240 - 120) + 'px');
    document.body.appendChild(orb);
    orb.addEventListener('animationend', () => orb.remove());
  };

  const stopParty = () => {
    music.pause();
    clearInterval(orbTimer);
    orbTimer = null;
    document.querySelectorAll('.party-orb').forEach((o) => o.remove());
    document.body.classList.remove('party-mode');
    mimiBtn.setAttribute('aria-pressed', 'false');
    mimiLabel.textContent = 'Mi Mi Mi';
  };

  const startParty = () => {
    music.volume = 0.2;
    music.play().then(() => {
      document.body.classList.add('party-mode');
      mimiBtn.setAttribute('aria-pressed', 'true');
      mimiLabel.textContent = 'Stop';
      const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (!still) orbTimer = setInterval(spawnOrb, 500);
    }).catch(stopParty);
  };

  mimiBtn.addEventListener('click', () => (music.paused ? startParty() : stopParty()));
});
