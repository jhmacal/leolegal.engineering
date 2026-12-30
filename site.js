'use strict';

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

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
const openHashDetails = (initial = false) => {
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
    if (initial) {
      const portfolio = document.getElementById('business-tools');
      if (portfolio && portfolio !== target) portfolio.open = false;
    }
    target.open = true;
    target.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'start' });
  }
};
openHashDetails(true);
window.addEventListener('hashchange', () => openHashDetails());

/* Capabilities: inline synthetic sample toggles */
document.querySelectorAll('[data-sample-toggle]').forEach(btn => {
  const targetId = btn.getAttribute('data-sample-toggle');
  const panel = targetId ? document.getElementById(targetId) : null;
  if (!panel) return;
  const openLabel = btn.textContent.trim();
  btn.addEventListener('click', () => {
    const willOpen = panel.hidden;
    panel.hidden = !willOpen;
    btn.setAttribute('aria-expanded', String(willOpen));
    btn.textContent = willOpen ? 'Hide example' : openLabel;
  });
});

/* Capabilities: Team Training self-check */
const trainFeedback = document.getElementById('trainFeedback');
const trainButtons = document.querySelectorAll('[data-train-choice]');
if (trainFeedback && trainButtons.length) {
  trainButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      const choice = btn.getAttribute('data-train-choice');
      trainButtons.forEach(b => b.classList.toggle('is-active', b === btn));
      trainFeedback.hidden = false;
      if (choice === 'flag') {
        trainFeedback.className = 'sample-feedback is-ok';
        trainFeedback.textContent = 'Source verified: $720 exceeds the $500 threshold in Policy §2.3, so the reply must be held for written manager sign-off before sending.';
      } else {
        trainFeedback.className = 'sample-feedback is-warn';
        trainFeedback.textContent = 'Policy conflict missed: approving the draft would promise payout on a $720 expense without the written manager sign-off required by Policy §2.3.';
      }
    });
  });
}

/* Capabilities: AI Governance expired-source control */
const govConfirm = document.getElementById('govConfirm');
const govReset = document.getElementById('govReset');
const govStatus = document.getElementById('govStatus');
const govSource = document.getElementById('govSource');
const govAction = document.getElementById('govAction');
if (govConfirm && govReset && govStatus && govSource && govAction) {
  govConfirm.addEventListener('click', () => {
    govStatus.className = 'status-badge status-ok';
    govStatus.textContent = 'Verified — Ready for reviewer release';
    govSource.textContent = 'Policy v2.1 (Current — confirmed by reviewer)';
    govAction.textContent = 'Source check passed. Draft unlocked for standard review.';
    govConfirm.hidden = true;
    govReset.hidden = false;
  });
  govReset.addEventListener('click', () => {
    govStatus.className = 'status-badge status-flag';
    govStatus.textContent = 'Blocked — Expired source';
    govSource.textContent = 'Policy v1.4 (Expired — superseded by v2.1)';
    govAction.textContent = 'Reviewer must verify and link the current source before release.';
    govConfirm.hidden = false;
    govReset.hidden = true;
  });
}

/* Beyond Legal: synthetic queue filter & review action */
const queueDemo = document.getElementById('queueDemo');
if (queueDemo) {
  const filterBtns = queueDemo.querySelectorAll('[data-queue-filter]');
  const rows = queueDemo.querySelectorAll('.queue-row');
  const reviewBtn = document.getElementById('queueReviewBtn');
  const exRow = document.getElementById('queueExceptionRow');
  const exStatus = document.getElementById('queueExceptionStatus');
  let activeFilter = 'all';
  let reviewed = false;

  const applyQueue = () => {
    rows.forEach(row => {
      const isException = row === exRow ? !reviewed : row.getAttribute('data-queue-type') === 'exception';
      row.hidden = activeFilter === 'exception' && !isException;
    });
  };

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      activeFilter = btn.getAttribute('data-queue-filter') || 'all';
      filterBtns.forEach(b => b.classList.toggle('is-active', b === btn));
      applyQueue();
    });
  });

  if (reviewBtn && exStatus) {
    reviewBtn.addEventListener('click', () => {
      reviewed = !reviewed;
      if (reviewed) {
        exStatus.className = 'status-badge status-ok';
        exStatus.textContent = 'Human reviewed';
        reviewBtn.textContent = 'Reset';
      } else {
        exStatus.className = 'status-badge status-flag';
        exStatus.textContent = 'Exception';
        reviewBtn.textContent = 'Mark reviewed';
      }
      applyQueue();
    });
  }
}

/* Beyond Legal: digital product 3-stage stepper */
const productStepper = document.getElementById('productStepper');
if (productStepper) {
  const tabs = productStepper.querySelectorAll('[data-stepper-tab]');
  const panels = productStepper.querySelectorAll('[data-stepper-panel]');
  const priorityBtns = productStepper.querySelectorAll('[data-priority-opt]');
  const priorityOutput = document.getElementById('priorityOutput');
  const previews = {
    'Clarify intake': 'Scope preview: 1-page intake form, validation rules, structured routing queue, and exception alert.',
    'Compare versions': 'Scope preview: side-by-side diff view, clause-level reference links, and downloadable review log.',
    'Train reviewers': 'Scope preview: 3 synthetic practice scenarios, inline policy check, and reusable review checklist.'
  };

  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      const idx = tab.getAttribute('data-stepper-tab');
      tabs.forEach(t => {
        const active = t === tab;
        t.classList.toggle('is-active', active);
        t.setAttribute('aria-selected', String(active));
      });
      panels.forEach(p => {
        p.hidden = p.getAttribute('data-stepper-panel') !== idx;
      });
    });
  });

  priorityBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const key = btn.getAttribute('data-priority-opt');
      priorityBtns.forEach(b => b.classList.toggle('is-active', b === btn));
      if (priorityOutput && previews[key]) {
        priorityOutput.textContent = previews[key];
      }
    });
  });
}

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

/* Local product portfolio previews */
document.querySelectorAll('[data-tool]').forEach(button => {
  const panel = button.closest('.tool-window');
  const output = panel.querySelector('output');
  const chartBars = panel.querySelectorAll('.tool-chart i');

  // Synthetic activity buckets share the same totals as the displayed metrics.
  const periods = {
    today: { requests: [3, 6, 4, 5, 6], exceptions: 3 },
    week: { requests: [15, 24, 19, 28, 22], exceptions: 12 }
  };
  const renderDashboard = weekly => {
    const period = weekly ? periods.week : periods.today;
    const maximum = Math.max(...period.requests);
    button.setAttribute('aria-pressed', String(weekly));
    button.textContent = weekly ? 'Show today' : 'Show this week';
    panel.querySelector('#toolMetric').textContent = period.requests.reduce((sum, value) => sum + value, 0);
    panel.querySelector('#toolExceptions').textContent = period.exceptions;
    panel.querySelector('.tool-chart').setAttribute('aria-label', 'Requests by period: ' + period.requests.join(', '));
    panel.querySelector('.tool-chart').removeAttribute('aria-hidden');
    panel.querySelector('.tool-chart').setAttribute('role', 'img');
    chartBars.forEach((bar, index) => {
      bar.style.height = (period.requests[index] / maximum * 100) + '%';
      bar.title = period.requests[index] + ' requests';
    });
    output.textContent = weekly ? 'This week' : 'Today';
  };

  if (button.dataset.tool === 'dashboard') renderDashboard(false);

  if (button.dataset.tool === 'validate') {
    panel.querySelector('input').addEventListener('input', () => {
      output.textContent = 'Awaiting validation';
    });
  }

  if (button.dataset.tool === 'assistant') {
    panel.querySelector('select').addEventListener('change', () => {
      output.textContent = 'Ready to answer';
    });
  }

  button.addEventListener('click', () => {
    switch (button.dataset.tool) {
      case 'compare': {
        const notices = [...panel.querySelectorAll('.tool-split p')]
          .map(paragraph => Number(paragraph.textContent.match(/(\d+) days/)?.[1]));
        const difference = notices[1] - notices[0];
        if (!Number.isFinite(difference)) {
          output.textContent = 'Review: notice periods could not be parsed.';
          break;
        }
        output.textContent = difference === 0
          ? 'No changes detected.'
          : '1 change detected: notice ' + (difference > 0 ? 'increased' : 'decreased') + ' by ' + Math.abs(difference) + ' days.';
        break;
      }
      case 'validate': {
        const input = panel.querySelector('input');
        const invoiceTotal = Number(panel.querySelector('.tool-fields strong').textContent.replace(/[^0-9.]/g, ''));
        output.textContent = input.value === ''
          ? 'Review: recorded total is missing.'
          : !input.validity.valid || Number(input.value) !== invoiceTotal
            ? 'Review: recorded total must match $1,250.'
            : 'Valid: totals match.';
        break;
      }
      case 'assistant':
        output.textContent = panel.querySelector('select').value === 'expense'
          ? 'Expenses over $500 require manager approval. Source: sample policy §2.3.'
          : 'Review is required before payout. Source: sample policy §2.3.';
        break;
      case 'dashboard':
        renderDashboard(button.getAttribute('aria-pressed') !== 'true');
        break;
      case 'case': {
        const record = panel.querySelector('#toolCase');
        const assigned = record.textContent === 'New';
        record.textContent = assigned ? 'Assigned' : 'New';
        button.textContent = assigned ? 'Undo assignment' : 'Assign REQ-105';
        output.textContent = assigned ? 'Both sample cases assigned.' : '1 case awaiting assignment';
        break;
      }
      case 'files': {
        const fields = panel.querySelectorAll('.tool-fields strong');
        const organized = button.getAttribute('aria-pressed') !== 'true';
        fields.forEach(field => {
          const file = field.previousElementSibling.textContent;
          const extension = file.split('.').pop().toUpperCase();
          field.textContent = organized
            ? 'Documents / ' + (extension === 'DOCX' ? 'Word' : extension)
            : extension;
        });
        button.setAttribute('aria-pressed', String(organized));
        button.textContent = organized ? 'Undo organization' : 'Organize files';
        output.textContent = organized ? '2 sample files organized by type.' : '2 sample files';
        break;
      }
    }
  });
});
