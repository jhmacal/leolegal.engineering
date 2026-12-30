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
        url.searchParams.set('v', 'inline3');
        sheet.href = url.href;
      }
    }
  }

  const controls = new Map();
  const mounted = new Set();
  let current;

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
    const parent = previous.card.closest('details')?.id || 'applications';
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
    // Keep the selected preview in sight, while revealing the controls below it.
    const anchor = fromLink && window.matchMedia('(min-width: 731px)').matches
      ? item.panel : item.card;
    anchor.scrollIntoView({behavior: 'instant', block: 'start'});
  }

  for (const control of document.querySelectorAll('.lp-toggle')) {
    const id = control.dataset.example;
    const card = control.closest('.lp-card');
    const panel = document.getElementById(control.getAttribute('aria-controls'));
    const item = {id, control, card, panel};
    controls.set('#example-' + id, item);
    if (observer) observer.observe(card);
    control.addEventListener('click', () => {
      if (current === item) return fold();
      const hash = '#example-' + id;
      if (current) history.replaceState(null, '', hash);
      else history.pushState(null, '', hash);
      show(item);
    });
    panel.querySelector('.lp-collapse').addEventListener('click', fold);
    panel.querySelector('.lp-reset').addEventListener('click', () => mount(item));
  }

  // Preserve bookmarked tools and Back/Forward, including cross-page industry links.
  function sync() {
    const item = controls.get(location.hash);
    if (item) {
      show(item, true);
    } else if (current) {
      const previous = current;
      hide(previous);
      current = null;
      if (!location.hash || location.hash === '#' + (previous.card.closest('details')?.id || 'applications')) {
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
