'use strict';

// Cards are rendered by build.cjs. A workspace lives only for this page visit.
(() => {
  const links = Array.from(document.querySelectorAll('.lp-launch'));
  const sessions = new Map();
  let active = null;

  function reveal(node) {
    node.focus({ preventScroll: true });
    node.scrollIntoView({ behavior: 'instant', block: 'start' });
  }

  function workspace(link) {
    const id = link.dataset.example;
    const product = globalThis.LEOPortfolio[id];
    const node = document.createElement('section');
    node.className = 'lp-work';
    node.setAttribute('aria-labelledby', 'workspace-' + id);
    node.innerHTML = `
      <div class="lp-rail">
        <button type="button" class="lp-return">← Back to previews</button>
        <span>Example · Sample data</span>
        <button type="button" class="lp-reset">Reset</button>
      </div>
      <div class="lp-heading"><h3></h3><p></p></div>
      <div class="lp-body"></div>`;
    const title = node.querySelector('h3');
    title.id = 'workspace-' + id;
    title.textContent = product.title;
    node.querySelector('.lp-heading p').textContent = product.summary;
    const back = node.querySelector('.lp-return');
    back.addEventListener('click', close);
    function reset() {
      // Replace the root so old listeners and form values cannot survive Reset.
      const body = document.createElement('div');
      body.className = 'lp-body';
      node.querySelector('.lp-body').replaceWith(body);
      product.mount(body);
    }
    node.querySelector('.lp-reset').addEventListener('click', reset);
    reset();
    return node;
  }

  function close() {
    if (!active) return;
    // A shared deep link may be the visitor's first page on the site.
    if (history.state?.openedExample === active.link.hash) {
      history.back();
    } else {
      const parent = active.link.closest('details')?.id || 'applications';
      history.replaceState(null, '', '#' + parent);
      sync();
    }
  }

  function sync() {
    const link = links.find(a => a.hash === location.hash);
    const previous = active;
    if (previous && previous.link !== link) {
      previous.stage.hidden = true;
      previous.stage.replaceChildren();
      previous.browse.hidden = false;
      active = null;
    }
    if (!link) {
      if (previous && location.hash !== '#top' && !previous.link.closest('details:not([open])')) {
        previous.link.focus({ preventScroll: true });
        previous.link.closest('.lp-card').scrollIntoView({ behavior: 'instant', block: 'nearest' });
      }
      return;
    }
    const details = link.closest('details');
    if (details) details.open = true;
    const section = link.closest('.lp-section');
    const browse = section.querySelector('.lp-browse');
    const stage = section.querySelector('.lp-stage');
    if (!sessions.has(link)) sessions.set(link, workspace(link));
    stage.replaceChildren(sessions.get(link));
    browse.hidden = true;
    stage.hidden = false;
    active = {link, stage, browse};
    stage.tabIndex = -1;
    reveal(stage);
  }

  // Preserve native modified clicks and the ability to share a specific task.
  document.querySelectorAll('.lp-launch, .lp-related[href^="#example-"]').forEach(link => {
    link.addEventListener('click', event => {
      if (event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      if (location.hash !== link.hash) {
        history.pushState({openedExample: link.hash}, '', link.hash);
      }
      sync();
    });
  });
  window.addEventListener('hashchange', sync);
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && active?.stage.contains(event.target) &&
        !event.target.matches('select, input, textarea')) close();
  });
  sync();
})();
