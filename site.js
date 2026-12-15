(() => {
  const $ = id => document.getElementById(id);
  const root = document.documentElement;
  function setTheme(theme) {
    root.dataset.theme = theme;
    const light = theme === 'light';
    $('theme').querySelector('use').setAttribute('href', light ? '#moon' : '#sun');
    $('theme').setAttribute('aria-label', light ? 'Switch to dark theme' : 'Switch to light theme');
    document.querySelector('meta[name="theme-color"]').content = light ? '#fcfcfb' : '#151619';
    try { localStorage.setItem('portfolio-theme', theme); } catch {}
  }
  try { root.dataset.theme = localStorage.getItem('portfolio-theme') === 'dark' ? 'dark' : 'light'; } catch {}
  setTheme(root.dataset.theme);
  $('theme').onclick = () => setTheme(root.dataset.theme === 'light' ? 'dark' : 'light');
  function menu(open) {
    $('nav').classList.toggle('open', open);
    $('menu').setAttribute('aria-expanded', String(open));
    $('menu').setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  }
  $('menu').onclick = () => {
    const open = !$('nav').classList.contains('open');
    menu(open);
    if (open) $('nav').querySelector('a').focus();
  };
  document.addEventListener('click', e => { if (!e.target.closest('#menu')) menu(false); });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && $('nav').classList.contains('open')) { menu(false); $('menu').focus(); }
  });
  document.querySelector('header').addEventListener('focusout', e => {
    if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) menu(false);
  });
  matchMedia('(max-width:850px)').addEventListener('change', () => menu(false));
  const links = Array.from($('nav').querySelectorAll('a'));
  function track() {
    for (const link of links) {
      const r = document.querySelector(link.hash).getBoundingClientRect();
      if (r.top < innerHeight * .35 && r.bottom > innerHeight * .35) link.setAttribute('aria-current','location');
      else link.removeAttribute('aria-current');
    }
  }
  window.addEventListener('scroll', track, {passive:true});
  track();
  const dialog = $('screens');
  function display(mobile) {
    $('mobile').setAttribute('aria-pressed',String(mobile));
    $('desktop').setAttribute('aria-pressed',String(!mobile));
    dialog.querySelector('img').src = document.querySelector(mobile ? '.phone' : '.desktop').src;
  }
  $('screen').onclick = () => { display(innerWidth < 640); dialog.showModal(); };
  $('mobile').onclick = () => display(true);
  $('desktop').onclick = () => display(false);
  $('close').onclick = () => dialog.close();
  dialog.onclick = e => { if (e.target === dialog) dialog.close(); };
  const clock = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'America/Toronto', hour: '2-digit', minute: '2-digit',
    hourCycle: 'h23', timeZoneName: 'short'
  });
  function localTime() { $('clock').textContent = clock.format(new Date()); }
  localTime();
  window.setInterval(localTime, 15000);

  const jobs = Array.from(document.querySelectorAll('#experience details'));
  const expanded = () => jobs.every(job => job.open);
  const expand = $('expand');
  function updateToggle() {
    expand.textContent = expanded() ? 'Collapse all' : 'Expand all';
  }
  expand.hidden = false;
  expand.onclick = () => {
    const open = !expanded();
    jobs.forEach(job => { job.open = open; });
    updateToggle();
  };
  jobs.forEach(job => job.addEventListener('toggle', updateToggle));
  updateToggle();

  // Each question can need multiple sources. Weight by required citations.
  // See the paired runs in Memora/docs/retrieval.md, Phase 3.
  const trials = [
    { name: 'Held out', questions: 36, required: 47, before: 41, after: 45 },
    { name: 'Historical review', questions: 54, required: 54, before: 48, after: 51 },
    { name: 'Confirmation', questions: 24, required: 32, before: 28, after: 30 },
    { name: 'Stress test', questions: 48, required: 67, before: 59, after: 66 }
  ];
  const total = { name: 'All questions', questions: 0, required: 0, before: 0, after: 0 };
  for (const trial of trials) {
    for (const key of ['questions', 'required', 'before', 'after']) total[key] += trial[key];
  }
  const cohorts = [total, ...trials];
  const select = $('cohort');
  cohorts.forEach((set, index) => select.add(new Option(set.name + ' (' + set.questions + ')', index)));
  function compare() {
    const { required, before, after } = cohorts[select.value];
    for (const [id, found] of [['previous', before], ['revised', after]]) {
      const row = $(id);
      const percent = found / required * 100;
      row.querySelector('span + span').textContent = found + ' of ' + required;
      row.querySelector('b').textContent = Number(percent.toFixed(1)) + '%';
      row.querySelector('i').style.setProperty('--rate', percent + '%');
    }
  }
  select.hidden = false;
  select.onchange = compare;
  compare();

  // A link from the profile should open the evidence, including on a fresh visit.
  function openStudy() {
    if (location.hash === '#citations') $('citations').open = true;
  }
  openStudy();
  window.addEventListener('hashchange', openStudy);

  // A pointer can inspect one spot. Keyboard and touch can toggle the entire drawing.
  const city = document.querySelector('.cityscape');
  const skyline = city.querySelector('svg');
  const blueprint = $('blueprint');
  const lens = $('lens');
  const ring = city.querySelector('.scope-ring');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let drawing = false;
  let frame = 0;
  function setRadius(r) {
    cancelAnimationFrame(frame);
    const initial = Number(lens.getAttribute('r'));
    if (motion.matches || initial === r) {
      lens.setAttribute('r', r);
      return;
    }
    const start = performance.now();
    const duration = Math.abs(r - initial) > 100 ? 500 : 180;
    function animate(now) {
      const t = Math.max(0, Math.min(1, (now - start) / duration));
      lens.setAttribute('r', initial + (r - initial) * (1 - (1 - t) ** 3));
      if (t < 1) frame = requestAnimationFrame(animate);
    }
    frame = requestAnimationFrame(animate);
  }
  function inspect(e) {
    if (drawing || e.pointerType !== 'mouse' || motion.matches) return;
    const bounds = skyline.getBoundingClientRect();
    const x = (e.clientX - bounds.left) * 584 / bounds.width;
    const y = (e.clientY - bounds.top) * 438 / bounds.height;
    lens.setAttribute('cx', x);
    lens.setAttribute('cy', y);
    ring.setAttribute('transform', 'translate(' + x + ' ' + y + ')');
    if (!city.classList.contains('scanning')) {
      city.classList.add('scanning');
      setRadius(95);
    }
  }
  function stopInspecting() {
    city.classList.remove('scanning');
    if (!drawing) setRadius(0);
  }
  function toggleDrawing() {
    drawing = !drawing;
    city.classList.remove('scanning');
    city.classList.toggle('draft', drawing);
    blueprint.setAttribute('aria-label', drawing ? 'Show photo' : 'Show blueprint');
    blueprint.querySelector('span').textContent = drawing ? 'Photo' : 'Blueprint';
    skyline.setAttribute('aria-label', drawing ? 'Toronto skyline in architectural linework' : 'Toronto skyline at sunset');
    setRadius(drawing ? 740 : 0);
  }
  blueprint.hidden = false;
  blueprint.onclick = toggleDrawing;
  skyline.addEventListener('click', toggleDrawing);
  skyline.addEventListener('pointermove', inspect);
  skyline.addEventListener('pointerleave', stopInspecting);
  skyline.addEventListener('pointercancel', stopInspecting);
  motion.addEventListener('change', stopInspecting);
  const path = $('flight');
  const flightLength = path.getTotalLength();
  let flight = 0;
  function sendPlane() {
    if (motion.matches || flight) return;
    const start = performance.now();
    function fly(now) {
      const t = Math.max(0, Math.min(1, (now - start) / 1550));
      const d = (1 - (1 - t) ** 2.6) * flightLength;
      const p = path.getPointAtLength(d);
      const q = path.getPointAtLength(Math.max(0, d - 1));
      const angle = Math.atan2(p.y - q.y, p.x - q.x) * 180 / Math.PI;
      $('plane').setAttribute('transform', 'translate(' + p.x + ' ' + p.y + ') rotate(' + angle + ') scale(' + Math.min(1, t * 5) + ')');
      flight = t < 1 ? requestAnimationFrame(fly) : 0;
    }
    flight = requestAnimationFrame(fly);
  }
  sendPlane();
  blueprint.addEventListener('click', sendPlane);
  skyline.addEventListener('click', sendPlane);
  const chart = document.querySelector('.results');
  if ('IntersectionObserver' in window) {
    const reveal = new IntersectionObserver(entries => {
      if (entries[0].isIntersecting) {
        chart.classList.add('in-view');
        reveal.disconnect();
      }
    }, {threshold:.3});
    reveal.observe(chart);
  }

  let timeout;
  $('copy').onclick = async () => {
    const a = document.querySelector('a[href^="mailto:"]');
    try {
      await navigator.clipboard.writeText(a.href.slice(7));
      $('feedback').textContent = 'Copied';
    } catch {
      const range = document.createRange();
      range.selectNodeContents(a.firstChild);
      document.getSelection().removeAllRanges();
      document.getSelection().addRange(range);
      $('feedback').textContent = 'Email selected. Copy it manually.';
    }
    clearTimeout(timeout);
    timeout = setTimeout(() => { $('feedback').textContent = ''; }, 3000);
  };
})();
