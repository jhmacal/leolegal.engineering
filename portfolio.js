'use strict';

(() => {
  // HTML from the former gallery can outlive its scripts in the browser cache.
  // Upgrade it before binding controls, even on a saved page or a deep link.
  const oldCards = document.querySelectorAll('.lp-card > a.lp-launch[data-example]');
  if (oldCards.length) {
    for (const node of document.querySelectorAll('.lp-section > .lp-stage')) node.remove();
    for (const link of oldCards) {
      const id = link.dataset.example;
      const product = globalThis.LEOPortfolio?.[id];
      if (!product) continue;
      const card = link.closest('.lp-card');
      const group = card.closest('details');
      if (group) group.open = true;
      card.dataset.product = id;
      const control = document.createElement('button');
      control.type = 'button';
      control.className = 'lp-toggle';
      control.dataset.example = id;
      control.textContent = product.title;
      control.setAttribute('aria-expanded', 'false');
      control.setAttribute('aria-controls', 'panel-' + id);
      const plus = document.createElement('span');
      plus.className = 'lp-plus';
      plus.setAttribute('aria-hidden', 'true');
      control.append(plus);
      card.querySelector('.lp-headline h3').replaceChildren(control);
      card.querySelector('.lp-preview').innerHTML = product.preview;
      link.remove();

      const panel = document.createElement('section');
      panel.className = 'lp-stage';
      panel.id = 'panel-' + id;
      panel.setAttribute('aria-label', product.title);
      panel.hidden = true;
      panel.tabIndex = -1;
      panel.innerHTML = '<div class="lp-rail"><h3></h3><button type="button" class="lp-reset">Reset</button>' +
        '<button type="button" class="lp-collapse" aria-label="Collapse"><span aria-hidden="true"></span></button></div>' +
        '<div class="lp-body"></div>';
      panel.querySelector('h3').textContent = product.title;
      card.after(panel);
    }
    // A cached stylesheet may still position the retired full-card link.
    for (const sheet of document.querySelectorAll('link[rel="stylesheet"]')) {
      const url = new URL(sheet.href);
      if (/\/(style|portfolio)\.css$/.test(url.pathname)) {
        url.searchParams.set('v', 'tools1');
        sheet.href = url.href;
      }
    }
  }

  // A previously cached page has different categories, task labels and module lists.
  // Fetch the matching document once, keeping existing query values and bookmarks.
  const page = new URL(location.href);
  if (page.protocol.startsWith('http') && document.querySelector('.lp-card:not([data-slug]), .sector-nav') &&
      page.searchParams.get('portfolio') !== 'tools1') {
    page.searchParams.set('portfolio', 'tools1');
    location.replace(page.href);
    return;
  }

  const controls = new Map();
  const mounted = new Set();
  let current;

  // Use native section links so the entire collection is available without JS.
  const nav = document.querySelector('.tool-nav');
  if (nav) {
    const links = Array.from(nav.querySelectorAll('a'));
    const sections = links.map(link => document.getElementById(link.hash.slice(1)));
    let active;
    function markSection() {
      const edge = nav.getBoundingClientRect().bottom + innerHeight * .25;
      const index = sections.findLastIndex(section => section.getBoundingClientRect().top <= edge);
      const next = links[Math.max(0, index)];
      if (next === active) return;
      active?.removeAttribute('aria-current');
      active = next;
      active.setAttribute('aria-current', 'location');
      if (nav.scrollWidth > nav.clientWidth) {
        nav.scrollLeft = active.offsetLeft - (nav.clientWidth - active.offsetWidth) / 2;
      }
    }
    window.addEventListener('scroll', markSection, {passive: true});
    window.addEventListener('resize', markSection);
    markSection();
  }

  // Run the miniature when it first comes into view, including inside a reopened capability.
  const observer = 'IntersectionObserver' in window && new IntersectionObserver(entries => {
    for (const entry of entries) {
      entry.target.classList.toggle('is-visible', entry.isIntersecting);
    }
  }, {threshold: 0.15});

  function mount(item) {
    const root = document.createElement('div');
    root.className = 'lp-body';
    item.panel.querySelector('.lp-body').replaceWith(root);
    globalThis.LEOPortfolio[item.id].mount(root);
    mounted.add(item);
  }

  function hide(item) {
    item.control.setAttribute('aria-expanded', 'false');
    item.card.classList.remove('is-expanded');
    item.panel.hidden = true;
  }

  function fold() {
    if (!current) return;
    const previous = current;
    hide(previous);
    current = null;
    const parent = previous.card.closest('details, .lp-tool-group')?.id || 'applications';
    history.replaceState(null, '', '#' + parent);
    previous.control.focus({preventScroll: true});
    previous.card.scrollIntoView({behavior: 'instant', block: 'nearest'});
  }

  function show(item, fromLink = false) {
    if (current && current !== item) hide(current);
    const group = item.card.closest('details');
    if (group) group.open = true;
    if (!mounted.has(item)) mount(item);
    current = item;
    item.panel.hidden = false;
    item.card.classList.add('is-expanded');
    item.control.setAttribute('aria-expanded', 'true');
    if (fromLink) item.panel.focus({preventScroll: true});
    // On a phone the card collapses to its title. Larger previews would push
    // the actual controls below the fold, so bring the task itself into view.
    const anchor = window.matchMedia('(min-width: 731px)').matches ? item.panel : item.card;
    anchor.scrollIntoView({behavior: 'instant', block: 'start'});
  }

  for (const control of document.querySelectorAll('.lp-toggle')) {
    const id = control.dataset.example;
    const card = control.closest('.lp-card');
    const panel = document.getElementById(control.getAttribute('aria-controls'));
    const product = globalThis.LEOPortfolio?.[id];
    if (!product || !panel) continue;
    if (!card.dataset.slug) {
      // Offline copies may still contain the previous product summaries.
      const plus = control.querySelector('.lp-plus');
      control.replaceChildren(product.title, plus);
      card.querySelector('.lp-headline p').textContent = product.summary;
      card.querySelector('.lp-preview').innerHTML = product.preview;
      card.querySelector('.lp-kicker')?.remove();
      panel.querySelector('.lp-rail h3').textContent = product.title;
      panel.setAttribute('aria-label', product.title);
      panel.querySelector('.lp-collapse').setAttribute('aria-label', 'Collapse ' + product.title);
    }
    const item = {id, control, card, panel};
    const hash = card.dataset.slug ? '#' + card.dataset.slug : '#example-' + id;
    controls.set('#example-' + id, item);
    controls.set(hash, item);
    if (observer) observer.observe(card);
    control.addEventListener('click', () => {
      if (current === item) return fold();
      if (current) history.replaceState(null, '', hash);
      else history.pushState(null, '', hash);
      show(item);
    });
    panel.querySelector('.lp-collapse').addEventListener('click', fold);
    panel.querySelector('.lp-reset').addEventListener('click', () => mount(item));
  }

  // Old group bookmarks follow the first tool from that group.
  const previousGroups = new Map([
    ['#technology', 'evaluation'], ['#finance', 'compare'], ['#fashion', 'release'],
    ['#music', 'validate'], ['#publishing', 'knowledge'], ['#television', 'assistant'],
    ['#cinema', 'case']
  ]);
  function sync() {
    const oldKey = previousGroups.get(location.hash);
    if (nav && oldKey) {
      const group = controls.get('#example-' + oldKey)?.card.closest('.lp-tool-group');
      if (group) {
        history.replaceState(null, '', '#' + group.id);
        if (!current) group.scrollIntoView({behavior: 'instant', block: 'start'});
      }
    }
    const item = controls.get(location.hash);
    if (item) {
      show(item, true);
    } else if (current) {
      const previous = current;
      hide(previous);
      current = null;
      const target = document.getElementById(location.hash.slice(1));
      if (target?.matches('.lp-tool-group')) {
        // Collapsing an earlier panel changes the destination's position.
        target.scrollIntoView({behavior: 'instant', block: 'start'});
      } else if (!location.hash || location.hash === '#' + (previous.card.closest('details')?.id || 'applications')) {
        previous.control.focus({preventScroll: true});
        previous.card.scrollIntoView({behavior: 'instant', block: 'nearest'});
      }
    }
  }

  document.querySelectorAll('.lp-related[href^="#example-"]').forEach(link => {
    link.addEventListener('click', event => {
      if (link.hash !== location.hash || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      sync();
    });
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && current && !event.target.matches('select,input,textarea') &&
        (current.panel.contains(event.target) || current.control === event.target)) fold();
  });
  window.addEventListener('hashchange', sync);
  sync();
})();
