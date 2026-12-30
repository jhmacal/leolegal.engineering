'use strict';

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// A cached gallery controller may also predate the inline buttons. Give all
// deferred scripts a chance to upgrade the cards before one cache-bypassing load.
if (document.querySelector('.lp-launch[data-example]')) {
  document.addEventListener('DOMContentLoaded', () => {
    if (!document.querySelector('.lp-launch[data-example]')) return;
    const url = new URL(location.href);
    if (url.searchParams.get('portfolio') === 'inline3') return;
    url.searchParams.set('portfolio', 'inline3');
    location.replace(url.href);
  }, { once: true });
}

/* Transparent floating navbar transitions to dark once scrolled past hero */
const siteHeader = document.querySelector('.page-index header');
const heroSection = document.querySelector('.page-index .hero');
if (siteHeader && heroSection) {
  const syncHeader = () => {
    const threshold = Math.max(40, heroSection.offsetHeight - siteHeader.offsetHeight - 20);
    siteHeader.classList.toggle('scrolled', window.scrollY > threshold);
  };
  syncHeader();
  window.addEventListener('scroll', syncHeader, { passive: true });
  window.addEventListener('resize', syncHeader, { passive: true });
}

/* Mobile navigation */
const navToggle = document.getElementById('toggle');
const nav = document.getElementById('nav');
if (navToggle && nav) {
  const setNav = open => {
    nav.classList.toggle('open', open);
    navToggle.setAttribute('aria-expanded', String(open));
    const label = navToggle.querySelector('.toggle-label');
    if (label) label.textContent = open ? 'Close' : 'Menu';
  };
  navToggle.addEventListener('click', () => setNav(!nav.classList.contains('open')));
  nav.querySelectorAll('a').forEach(a => a.addEventListener('click', () => setNav(false)));
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && nav.classList.contains('open')) {
      setNav(false);
      navToggle.focus();
    }
  });
}

/* Contact */
const contactForm = document.getElementById('contactForm');
if (contactForm) {
  const send = contactForm.querySelector('button[type="submit"]');
  const status = contactForm.querySelector('output');
  const controls = contactForm.querySelectorAll('input, select, textarea, button');

  contactForm.addEventListener('input', () => {
    status.textContent = '';
  });

  contactForm.addEventListener('submit', async event => {
    event.preventDefault();
    if (send.disabled) return;

    const body = new FormData(contactForm);
    controls.forEach(control => { control.disabled = true; });
    status.textContent = 'Sending your inquiry…';
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 20000);
    try {
      const response = await fetch(contactForm.action, {
        method: 'POST',
        headers: { Accept: 'application/json' },
        body,
        redirect: 'error',
        signal: controller.signal
      });
      const result = await response.json();
      if (!response.ok || result.ok === false || result.error || result.errors?.length) {
        status.textContent = "We couldn't send your inquiry. Please check your entries and try again.";
        return;
      }
      contactForm.reset();
      status.textContent = 'Your inquiry was sent.';
    } catch {
      status.textContent = "We couldn't confirm your submission. Please check your connection and try again.";
    } finally {
      clearTimeout(timeout);
      controls.forEach(control => { control.disabled = false; });
    }
  });
}

/* Full-bleed background hero video (LEO-60.mp4) */
const heroVideo = document.getElementById('heroVideo');
const heroFallback = document.getElementById('heroFallback');
const filmToggle = document.getElementById('filmToggle');

if (heroVideo) {
  heroVideo.muted = true;
  heroVideo.defaultMuted = true;
  heroVideo.loop = true;
  heroVideo.playsInline = true;
  let userPaused = false;

  const syncToggleLabel = () => {
    if (!filmToggle) return;
    const playing = !heroVideo.paused && !heroVideo.ended;
    filmToggle.setAttribute('aria-label', playing ? 'Pause background film' : 'Play background film');
    filmToggle.textContent = playing ? 'Pause' : 'Play';
  };

  const attemptPlay = () => {
    heroVideo.play().then(syncToggleLabel).catch(syncToggleLabel);
  };

  heroVideo.addEventListener('playing', syncToggleLabel);
  heroVideo.addEventListener('play', syncToggleLabel);
  heroVideo.addEventListener('pause', syncToggleLabel);
  heroVideo.addEventListener('ended', syncToggleLabel);
  heroVideo.addEventListener('error', () => {
    heroVideo.hidden = true;
    if (heroFallback) heroFallback.hidden = false;
    if (filmToggle) filmToggle.hidden = true;
  });

  if (filmToggle) {
    filmToggle.addEventListener('click', () => {
      if (heroVideo.paused || heroVideo.ended) {
        userPaused = false;
        if (heroVideo.ended) heroVideo.currentTime = 0;
        attemptPlay();
      } else {
        userPaused = true;
        heroVideo.pause();
      }
    });
  }

  if (!reducedMotion) {
    attemptPlay();
    heroVideo.addEventListener('canplay', () => {
      if (!userPaused && heroVideo.paused) attemptPlay();
    }, { once: true });
  } else {
    heroVideo.hidden = true;
    if (heroFallback) heroFallback.hidden = false;
    if (filmToggle) filmToggle.hidden = true;
  }
}

/* Open matching capability accordion from URL hash & handle legacy #beyond redirect */
const openHashDetails = () => {
  const hash = window.location.hash;
  if (!hash) return;
  if (document.body.classList.contains('page-capabilities') && hash === '#beyond') {
    window.location.replace('beyond-legal.html');
    return;
  }
  const legacy = { evaluation: 'ai-strategy', governance: 'ai-strategy' };
  const id = hash.slice(1);
  const target = document.getElementById(legacy[id] || id);
  if (target && target.tagName === 'DETAILS') {
    target.open = true;
    target.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'start' });
  }
};
openHashDetails();
window.addEventListener('hashchange', openHashDetails);

/* Workflow Demonstration (test.html) */
const workflowDemo = document.getElementById('workflowDemo');
if (workflowDemo) {
  const cases = [
    {
      label: 'Case A of 2 · Access requests',
      badRule: 'IF request_a.subject == request_b.subject\n  THEN merge_into_single_ticket()',
      goodRule: 'IF request_a.requester_id == request_b.requester_id\n   AND request_a.email == request_b.email\n   AND request_a.target_system == request_b.target_system\n  THEN flag_possible_duplicate()\nELSE keep_records_separate()',
      proposal: 'Merge REQ-1041 and REQ-1042 into a single ticket (#REQ-1041) combining permissions and approval logs.',
      stopReason: 'Identity mismatch: requester names, email addresses, and requested permissions differ despite identical subject line “Access request”.',
      revisedResult: 'Rule v2 evaluated REQ-1041 vs. REQ-1042: requester_id mismatch (arivera ≠ mchen). Before: 1 proposed merged ticket. After: 2 separate tickets retained with independent approval queues.',
      records: [
        { id: 'REQ-1041', requester: 'A. Rivera (arivera@example.org)', dept: 'Operations', subject: 'Access request', scope: 'Read-only · Billing ledger', time: '09:14 UTC' },
        { id: 'REQ-1042', requester: 'M. Chen (mchen@example.org)', dept: 'Legal', subject: 'Access request', scope: 'Editor · Contract archive', time: '09:17 UTC' }
      ],
      mergedScope: 'Read-only · Billing ledger + Editor · Contract archive (combined)',
      mergedId: 'REQ-1041 (merged)'
    },
    {
      label: 'Case B of 2 · Policy exception requests',
      badRule: 'IF request_a.subject == request_b.subject\n  THEN merge_into_single_ticket()',
      goodRule: 'IF request_a.requester_id == request_b.requester_id\n   AND request_a.policy_ref == request_b.policy_ref\n   AND request_a.exception_scope == request_b.exception_scope\n  THEN flag_possible_duplicate()\nELSE keep_records_separate()',
      proposal: 'Merge EXC-2088 and EXC-2089 into a single ticket (#EXC-2088) attaching both policy waivers to one approver.',
      stopReason: 'Identity and policy mismatch: two separate staff submitted waivers under different policies with the same subject line “Exception review”.',
      revisedResult: 'Rule v2 evaluated EXC-2088 vs. EXC-2089: requester_id mismatch (dokafor ≠ spatel) and policy_ref mismatch. Before: 1 proposed merged waiver. After: 2 separate waiver records routed to their respective owners.',
      records: [
        { id: 'EXC-2088', requester: 'D. Okafor (dokafor@example.org)', dept: 'Procurement', subject: 'Exception review', scope: 'Waiver · Travel cap (§4.1)', time: '14:02 UTC' },
        { id: 'EXC-2089', requester: 'S. Patel (spatel@example.org)', dept: 'Finance', subject: 'Exception review', scope: 'Waiver · Vendor notice (§7.2)', time: '14:08 UTC' }
      ],
      mergedScope: 'Waiver · Travel cap (§4.1) + Vendor notice (§7.2) (combined)',
      mergedId: 'EXC-2088 (merged)'
    }
  ];

  let caseIdx = 0;
  let decision = null;
  let ruleApplied = false;

  const caseLabel = document.getElementById('demoCaseLabel');
  const intakeEl = document.getElementById('demoIntake');
  const badRuleEl = document.getElementById('demoBadRule');
  const goodRuleEl = document.getElementById('demoGoodRule');
  const proposalEl = document.getElementById('demoProposal');
  const alertEl = document.getElementById('demoAlert');
  const outcomeBody = document.getElementById('demoOutcomeBody');
  const outcomeNote = document.getElementById('demoOutcomeNote');
  const ruleDiff = document.getElementById('demoRuleDiff');
  const evidenceEl = document.getElementById('demoEvidence');
  const choiceBtns = workflowDemo.querySelectorAll('[data-demo-decision]');
  const applyRuleBtn = document.getElementById('demoApplyRule');
  const switchBtns = [document.getElementById('demoSwitchCase'), document.getElementById('demoSwitchBottom')].filter(Boolean);
  const resetBtns = [document.getElementById('demoReset'), document.getElementById('demoResetBottom')].filter(Boolean);

  const makeRow = (cells, flagClass) => {
    const tr = document.createElement('tr');
    cells.forEach((text, i) => {
      const td = document.createElement('td');
      if (i === cells.length - 1 && flagClass) {
        const span = document.createElement('span');
        span.className = 'status-badge ' + flagClass;
        span.textContent = text;
        td.appendChild(span);
      } else {
        td.textContent = text;
      }
      tr.appendChild(td);
    });
    return tr;
  };

  const renderEvidence = (c, decisionLabel, revisedIds) => {
    evidenceEl.replaceChildren();
    const pairs = [
      ['Source records', c.records.map(r => r.id + ' (' + r.requester.split(' (')[0] + ')').join(' · ')],
      ['Stop reason', c.stopReason],
      ['Human decision', decisionLabel],
      ['Revised record IDs', revisedIds]
    ];
    pairs.forEach(([k, v]) => {
      const wrap = document.createElement('div');
      const dt = document.createElement('dt');
      dt.textContent = k;
      const dd = document.createElement('dd');
      dd.textContent = v;
      wrap.append(dt, dd);
      evidenceEl.appendChild(wrap);
    });
  };

  const render = () => {
    const c = cases[caseIdx];
    if (caseLabel) caseLabel.textContent = c.label;
    badRuleEl.textContent = c.badRule;
    goodRuleEl.textContent = c.goodRule;
    proposalEl.textContent = c.proposal;
    alertEl.textContent = 'Control triggered — ' + c.stopReason;

    intakeEl.replaceChildren();
    c.records.forEach(r => {
      const card = document.createElement('div');
      card.className = 'record-card';
      const head = document.createElement('div');
      head.className = 'record-card-head';
      const idSpan = document.createElement('span');
      idSpan.className = 'queue-id';
      idSpan.textContent = r.id;
      const timeSpan = document.createElement('span');
      timeSpan.className = 'record-time';
      timeSpan.textContent = r.time;
      head.append(idSpan, timeSpan);
      const dl = document.createElement('dl');
      [['Requester', r.requester], ['Department', r.dept], ['Subject', r.subject], ['Requested', r.scope]].forEach(([k, v]) => {
        const div = document.createElement('div');
        const dt = document.createElement('dt');
        dt.textContent = k;
        const dd = document.createElement('dd');
        dd.textContent = v;
        div.append(dt, dd);
        dl.appendChild(div);
      });
      card.append(head, dl);
      intakeEl.appendChild(card);
    });

    choiceBtns.forEach(btn => {
      const active = btn.getAttribute('data-demo-decision') === decision;
      btn.classList.toggle('is-selected', active);
      btn.setAttribute('aria-pressed', String(active));
    });

    outcomeBody.replaceChildren();
    if (!decision) {
      c.records.forEach(r => {
        outcomeBody.appendChild(makeRow([r.id, r.requester.split(' (')[0], r.scope, 'Paused pending review', 'Merge halted'], 'status-hold'));
      });
      outcomeNote.textContent = 'Select one of the three review actions in Stage 03 to observe the resulting synthetic record state.';
      renderEvidence(c, 'Pending reviewer decision', 'None written yet');
    } else if (decision === 'merge') {
      outcomeBody.appendChild(makeRow([c.mergedId, 'Ascribed to first requester only', c.mergedScope, 'Combined (unverified)', 'Risk: lost attribution'], 'status-flag'));
      outcomeNote.textContent = 'State change: merging combined two distinct scopes into one record. The second requester loses independent attribution and approval history.';
      renderEvidence(c, 'Merge (accepted proposed merge)', c.mergedId);
    } else if (decision === 'separate') {
      c.records.forEach(r => {
        outcomeBody.appendChild(makeRow([r.id, r.requester.split(' (')[0], r.scope, 'Separate approval queue', 'Preserved attribution'], 'status-ok'));
      });
      outcomeNote.textContent = 'State change: both records remain independent with separate approval queues, owners, and audit trails.';
      renderEvidence(c, 'Keep separate', c.records.map(r => r.id).join(' and '));
    } else {
      c.records.forEach(r => {
        outcomeBody.appendChild(makeRow([r.id, r.requester.split(' (')[0], r.scope, 'On hold — info requested', 'Awaiting clarification'], 'status-hold'));
      });
      outcomeNote.textContent = 'State change: both records are placed on hold until requesters confirm whether these actions are related.';
      renderEvidence(c, 'Request more information', c.records.map(r => r.id + ' (hold)').join(' and '));
    }

    if (ruleApplied) {
      ruleDiff.hidden = false;
      ruleDiff.textContent = c.revisedResult;
      applyRuleBtn.textContent = 'Rule v2 applied';
    } else {
      ruleDiff.hidden = true;
      ruleDiff.textContent = '';
      applyRuleBtn.textContent = 'Apply revised rule';
    }
  };

  choiceBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      decision = btn.getAttribute('data-demo-decision');
      render();
    });
  });

  if (applyRuleBtn) {
    applyRuleBtn.addEventListener('click', () => {
      ruleApplied = true;
      render();
    });
  }

  switchBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      caseIdx = (caseIdx + 1) % cases.length;
      decision = null;
      ruleApplied = false;
      render();
    });
  });

  resetBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      decision = null;
      ruleApplied = false;
      render();
    });
  });

  render();
}
