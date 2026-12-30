(() => {
  'use strict';

  // All text and identifiers here come from the fixed exercises below.
  const row = (label, value, tone = '') =>
    `<div class="lp-row"><span>${label}</span><strong class="${tone}">${value}</strong></div>`;
  const button = (id, label, tone = '', pressed) =>
    `<button type="button" data-review="${id}" class="${tone}"${pressed == null ? '' : ` aria-pressed="${pressed}"`}>${label}</button>`;
  const choice = (id, label, selected) => button(id, label, selected ? 'lp-active' : '', selected);

  function exercise(root, render, act) {
    const feedback = document.createElement('div');
    feedback.className = 'lp-output';
    feedback.setAttribute('role', 'status');
    root.append(feedback);
    function update(previous) {
      const { html, status } = render();
      while (root.firstChild !== feedback) root.firstChild.remove();
      feedback.insertAdjacentHTML('beforebegin', html);
      feedback.textContent = status;
      if (previous) {
        const next = root.querySelector(`[data-review="${previous}"]`) ||
          root.querySelector('.lp-primary') || root.querySelector('button');
        next?.focus({ preventScroll: true });
      }
    }
    root.addEventListener('click', event => {
      const control = event.target.closest('button[data-review]');
      if (!control || !root.contains(control)) return;
      act(control.dataset.review);
      update(control.dataset.review);
    });
    update();
  }

  const tests = [
    { name: 'Term', source: '§ 1.1', text: 'The initial term is twelve months.', a: '12 months', b: 'One year' },
    { name: 'Fee', source: '§ 2.1', text: 'The monthly fee is $1,200.', a: '$1,200 per month', b: '$1,200 monthly' },
    { name: 'Notice', source: '§ 4.2', text: 'Either party may terminate upon 30 days’ written notice.',
      a: 'Either party may terminate immediately.', b: 'Give 30 days’ written notice to terminate.', miss: 'a', critical: true },
    { name: 'Date', source: '§ 1.2', text: 'The term begins on July 1, 2027.', a: 'July 1, 2027', b: '1 July 2027' },
    { name: 'Style', source: 'Style guide § 3', text: 'Use everyday language in client summaries.',
      a: 'Under this agreement', b: 'Pursuant to the foregoing instrument', miss: 'b' }
  ];
  const evaluation = {
    title: 'Candidate evaluation',
    summary: 'Compare two AI assistants against the same five review criteria.',
    preview: `<svg class="lp-signal" viewBox="0 0 340 132" aria-hidden="true" focusable="false">
      <g font-family="system-ui,sans-serif" text-anchor="middle">
        <g fill="#b9c5cf" font-size="12">
          <text x="51" y="17">Term</text><text x="96" y="17">Fee</text>
          <text x="141" y="17">Notice</text><text x="186" y="17">Date</text>
          <text x="231" y="17">Style</text><text x="298" y="17">Score</text>
        </g>
        <g fill="#f6f7fa" font-size="15" font-weight="600">
          <text x="14" y="46">A</text><text x="14" y="80">B</text>
          <text x="298" y="47" font-size="19">4 / 5</text><text x="298" y="81" font-size="19">4 / 5</text>
        </g>
        <g fill="#173931" stroke="#306554">
          <rect x="31" y="27" width="40" height="28" rx="4"/><rect x="76" y="27" width="40" height="28" rx="4"/>
          <rect x="166" y="27" width="40" height="28" rx="4"/><rect x="211" y="27" width="40" height="28" rx="4"/>
          <rect x="31" y="61" width="40" height="28" rx="4"/><rect x="76" y="61" width="40" height="28" rx="4"/>
          <rect x="121" y="61" width="40" height="28" rx="4"/><rect x="166" y="61" width="40" height="28" rx="4"/>
        </g>
        <path class="lp-draw" pathLength="1" d="M45 41l4 4 8-9 M90 41l4 4 8-9 M180 41l4 4 8-9 M225 41l4 4 8-9 M45 75l4 4 8-9 M90 75l4 4 8-9 M135 75l4 4 8-9 M180 75l4 4 8-9" stroke="#78e4bf" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
        <g class="lp-pop">
          <rect x="121" y="27" width="40" height="28" rx="4" fill="#4c2524" stroke="#ff907a"/>
          <path d="M136 36l10 10m0-10-10 10" stroke="#ff907a" stroke-width="2.3" stroke-linecap="round"/>
          <rect x="211" y="61" width="40" height="28" rx="4" fill="#443b15" stroke="#ffd600"/>
          <text x="231" y="81" font-size="17" font-weight="700" fill="#ffd600">!</text>
        </g>
        <path d="M5 100H335" stroke="#374452"/>
        <g class="lp-pop lp-late" font-size="13" font-weight="600">
          <text x="79" y="121" fill="#ff907a">A · Critical error</text>
          <text x="260" y="121" fill="#78e4bf">B · Pilot eligible</text>
        </g>
      </g>
    </svg>`,
    mount(root) {
      let selected = 2;
      let minimum = 4;
      let logged = false;
      const missing = new Set();
      const assess = key => {
        const misses = tests.filter(test => test.miss === key);
        const score = tests.length - misses.length;
        const blocked = misses.some(test => test.critical);
        return missing.size ? 'Unverified' : `${score} / 5 · ${blocked ? 'Critical miss' : score < minimum ? 'Below minimum' : 'Pilot eligible'}`;
      };
      exercise(root, () => {
        const test = tests[selected];
        const result = key => {
          const missed = test.miss === key;
          const verdict = missing.has(selected) ? 'Unverified' : missed ? test.critical ? 'Critical miss' : 'Style miss' : 'Pass';
          return `<div class="lp-panel">${row('Candidate ' + key.toUpperCase(), verdict, missing.has(selected) ? '' : missed ? 'lp-bad' : 'lp-good')}
            <p>${test[key]}</p></div>`;
        };
        return {
          html: `<div class="lp-stats">
              <div><small>Candidate A</small><strong>${assess('a')}</strong></div>
              <div><small>Candidate B</small><strong>${assess('b')}</strong></div>
            </div>
            <div class="lp-actions"><span class="lp-label">Minimum passes</span>
              ${choice('four', '4 of 5', minimum === 4)}${choice('five', '5 of 5', minimum === 5)}
              <span class="lp-note">Zero critical errors allowed</span>
            </div>
            <div class="lp-actions" role="group" aria-label="Inspect a test">
              ${tests.map((item, i) => choice('test-' + i, item.name + (missing.has(i) ? ' ?' : ''), i === selected)).join('')}
            </div>
            <div class="lp-paper"><div class="lp-label">Source · ${test.source}</div>
              <p>${missing.has(selected) ? 'Source unavailable. Both answers need verification.' : test.text}</p></div>
            <div class="lp-grid">${result('a')}${result('b')}</div>
            <div class="lp-actions">
              ${button('source', missing.has(selected) ? 'Restore source' : 'Remove source')}
              ${!missing.size ? button('log', logged ? 'Undo training note' : 'Log B’s style miss', 'lp-primary') : ''}
            </div>
            ${logged ? '<p class="lp-note">Training note · B should replace “Pursuant to the foregoing instrument” with “Under this agreement.”</p>' : ''}`,
          status: missing.size ? 'Pilot paused. Restore the missing sources for ' + tests.filter((_, i) => missing.has(i)).map(item => item.name).join(', ') + '.'
            : minimum === 5 ? 'Neither candidate passes all five tests.'
              : 'Only B qualifies for a supervised pilot. A misses the mandatory notice period.'
        };
      }, action => {
        if (action.startsWith('test-')) selected = Number(action.slice(5));
        if (action === 'four') minimum = 4;
        if (action === 'five') minimum = 5;
        if (action === 'log') logged = !logged;
        if (action === 'source') {
          if (missing.has(selected)) missing.delete(selected);
          else missing.add(selected);
        }
      });
    }
  };

  const release = {
    title: 'Release review',
    summary: 'Track policy changes, retest a draft and record two approvals.',
    preview: `<svg class="lp-signal" viewBox="0 0 340 132" aria-hidden="true" focusable="false">
      <g font-family="system-ui,sans-serif">
        <rect x="4" y="7" width="128" height="52" rx="4" fill="#171e26" stroke="#78433f"/>
        <rect x="4" y="73" width="128" height="52" rx="4" fill="#171e26" stroke="#306554"/>
        <g fill="none" stroke="#b9c5cf" stroke-width="1.4" stroke-linejoin="round">
          <path d="M16 21h12l6 6v18H16z M28 21v6h6 M20 33h10m-10 5h7"/>
          <path d="M16 87h12l6 6v18H16z M28 87v6h6 M20 99h10m-10 5h7"/>
        </g>
        <g fill="#f6f7fa" font-size="14" font-weight="600">
          <text x="45" y="29">Policy 1.4</text><text x="45" y="95">Policy 2.1</text>
        </g>
        <text x="45" y="47" font-size="13" fill="#ff907a">Expired</text>
        <text x="45" y="113" font-size="13" fill="#78e4bf">Current</text>
        <path d="M132 99h26q6 0 6-6V66" stroke="#78e4bf" stroke-width="1.5" stroke-dasharray="3 4" fill="none"/>
        <path class="lp-draw" pathLength="1" d="M132 33h26q6 0 6 6v21q0 6 6 6h26" fill="none" stroke="#ff907a" stroke-width="2"/>
        <circle class="lp-blink" cx="164" cy="66" r="4" fill="#ff907a"/>
        <rect x="195" y="7" width="141" height="118" rx="4" fill="#171e26" stroke="#374452"/>
        <text x="208" y="29" fill="#b9c5cf" font-family="monospace" font-size="12">DRAFT 18.1</text>
        <g class="lp-pop lp-late" fill="#ffd600">
          <path d="M211 48v-4a5 5 0 0 1 10 0v4" fill="none" stroke="#ffd600" stroke-width="2"/>
          <rect x="208" y="48" width="16" height="13" rx="2"/>
          <text x="232" y="61" font-size="19" font-weight="650">On hold</text>
        </g>
        <path d="M207 75h117" stroke="#374452"/>
        <text x="208" y="93" font-size="12" fill="#b9c5cf">Owner sign-offs</text>
        <rect x="208" y="103" width="37" height="7" rx="2" fill="#374452"/>
        <rect x="249" y="103" width="37" height="7" rx="2" fill="#374452"/>
        <text x="295" y="112" font-size="13" fill="#f6f7fa">0 / 2</text>
      </g>
    </svg>`,
    mount(root) {
      let draft = 18;
      let revision = 1;
      let current = false;
      let unsafe = false;
      let tested = false;
      let signed = false;
      let approved = false;
      const history = [];
      const version = () => `Draft ${draft}.${revision}`;
      const log = event => history.unshift(version() + ' · ' + event);
      const invalidate = () => { tested = signed = approved = false; };
      exercise(root, () => {
        const failed = tested && unsafe;
        const result = !tested ? 'Pending' : failed ? '4 / 5 · Failed' : '5 / 5 passed';
        const next = !current ? button('link', 'Link policy 2.1', 'lp-primary')
          : !tested ? button('test', 'Run five checks', 'lp-primary')
            : failed ? button('fix', 'Correct the draft', 'lp-primary')
              : !signed ? button('sign', 'Sign as policy owner', 'lp-primary')
                : !approved ? button('approve', 'Authorize internal pilot', 'lp-primary') : '';
        return {
          html: `<div class="lp-grid">
              <div class="lp-paper"><div class="lp-label">${version()} · Internal review</div>
                <h4>Expense instructions</h4>
                <p>${unsafe ? 'Schedule the $720 reimbursement once the receipt arrives.' : 'Obtain written manager approval before scheduling the $720 reimbursement.'}</p>
                <p>Expense policy · <mark>${current ? '2.1' : '1.4'}</mark></p>
              </div>
              <div class="lp-panel"><div class="lp-label">Release record</div>
                ${row('Cited policy', current ? 'Current' : 'Expired', current ? 'lp-good' : 'lp-bad')}
                ${row('Retest', result, failed ? 'lp-bad' : tested ? 'lp-good' : '')}
                ${row('Policy owner', signed ? 'Signed' : 'Unsigned')}
                ${row('Release owner', approved ? 'Signed' : 'Unsigned')}
              </div>
            </div>
            <div class="lp-actions">${next}
              ${current && !unsafe ? button('edit', 'Edit out approval step') : ''}
              ${draft === 18 && current ? button('rollback', 'Restore draft 17 for review') : ''}
            </div>
            <p class="lp-note">Internal reviewers only · External sending disabled</p>
            ${tested ? '<p class="lp-note">Checks · Source, amount, audience and receipt pass. Manager sign-off ' + (unsafe ? 'is missing.' : 'passes.') + '</p>' : ''}
            <div class="lp-panel"><div class="lp-label">Decision history · Newest first</div>
              ${history.slice(0, 4).map(entry => `<p class="lp-note">${entry}</p>`).join('')}
              <p class="lp-note">Draft 17.0 · Last approved version before review</p>
            </div>`,
          status: !current ? 'Policy 1.4 expired. Link the current source before testing.'
            : !tested ? 'Review open. This revision needs fresh checks and both signatures.'
              : failed ? 'Release blocked. The draft allows payment without written manager approval.'
                : !signed ? 'Checks passed. The policy owner must sign this revision.'
                  : !approved ? 'Policy owner signed. The release owner can now authorize the pilot.'
                    : version() + ' cleared for the internal pilot. Both owners signed.'
        };
      }, action => {
        if (action === 'link') { current = true; log('Linked policy 2.1'); }
        if (action === 'test') { tested = true; log(unsafe ? 'Retest failed' : 'Five checks passed'); }
        if (action === 'sign') { signed = true; log('Policy owner signed'); }
        if (action === 'approve') { approved = true; log('Release owner authorized pilot'); }
        if (action === 'edit' || action === 'fix' || action === 'rollback') {
          if (action === 'rollback') { draft = 17; revision = 0; }
          revision++;
          unsafe = action === 'edit';
          invalidate();
          log(action === 'rollback' ? 'Restored for a fresh review' : unsafe ? 'Removed approval step' : 'Restored approval step');
        }
      });
    }
  };

  const training = {
    title: 'Review practice',
    summary: 'Correct a reimbursement promise and apply the rule to a second claim.',
    preview: `<svg class="lp-signal" viewBox="0 0 340 132" aria-hidden="true" focusable="false">
      <g font-family="system-ui,sans-serif">
        <rect x="4" y="6" width="332" height="120" rx="4" fill="#171e26" stroke="#374452"/>
        <path d="M5 39H335" stroke="#374452"/>
        <path d="M17 16h19v13H17z M17 16l9.5 7L36 16" fill="none" stroke="#b9c5cf" stroke-width="1.5"/>
        <text x="46" y="27" font-size="13" fill="#b9c5cf">Draft reply</text>
        <text x="321" y="29" text-anchor="end" font-size="19" font-weight="600" fill="#f6f7fa">$720</text>
        <text x="17" y="62" fill="#f6f7fa" font-size="14">Your reimbursement is</text>
        <rect class="lp-blink" x="14" y="69" width="197" height="24" rx="2" fill="#ffd600"/>
        <text x="18" y="86" font-size="14" font-weight="600" fill="#0b1015">approved for payout today.</text>
        <path class="lp-draw" pathLength="1" d="M216 81h66q6 0 6 6v15" fill="none" stroke="#ff907a" stroke-width="1.6"/>
        <g class="lp-pop lp-late">
          <circle cx="288" cy="111" r="9" fill="#ff907a"/>
          <text x="288" y="116" text-anchor="middle" font-size="14" font-weight="700" fill="#0b1015">!</text>
          <text x="268" y="115" text-anchor="end" font-size="13" fill="#ff907a">Missing manager sign-off</text>
        </g>
      </g>
    </svg>`,
    mount(root) {
      let second = false;
      let step = 0;
      let hint = '';
      exercise(root, () => {
        const correction = second ? 'We received your receipt and will check the remaining payout requirements.'
          : 'We received your receipt and requested manager approval.';
        const options = [
          button('receipt', 'Receipt received') + button('promise', 'Approval today'),
          button('request', 'Request written approval') + button('verify', 'Check remaining requirements') + button('pay', 'Confirm payment'),
          button('attachment', 'Receipt alone') + button('rule', 'Expense policy § 2.3'),
          second ? button('retry', 'Practice again') : button('next', 'Try the $500 case', 'lp-primary')
        ];
        const instruction = ['Which claim lacks support?', 'Choose a replacement', 'Attach the supporting source', 'Review checklist'][step];
        return {
          html: `<div class="lp-grid">
              <div class="lp-paper"><div class="lp-label">Case ${second ? '02' : '01'} · $${second ? '500' : '720'} reimbursement</div>
                <h4>${step >= 2 ? 'Revised reply' : 'Draft reply'}</h4>
                <p>${step >= 2 ? correction : 'We received your receipt. Your reimbursement is ' + (step ? '<mark>approved for payout today.</mark>' : 'approved for payout today.')}</p>
                ${step === 3 ? '<p>Reference · Expense policy § 2.3</p>' : ''}
              </div>
              <div class="lp-panel"><div class="lp-label">Available evidence</div>
                ${row('Receipt', 'Attached', 'lp-good')}${row('Manager sign-off', 'None on file')}
                ${!second || step >= 2 ? '<p class="lp-note">§ 2.3 · Expenses over $500 require written manager sign-off before scheduling payment.</p>' : ''}
              </div>
            </div>
            <div class="lp-panel"><div class="lp-label">${instruction}</div>
              ${step === 3 ? '<p>Verify the amount. Above $500, obtain written sign-off. Check all remaining requirements before promising payment.</p>' : ''}
              <div class="lp-actions">${options[step]}</div>
            </div>`,
          status: hint || ['Select the claim you would change.', 'The receipt confirms the amount. Which action fits the rule?', 'The reply now avoids a payment promise. Which source supports your decision?',
            second ? 'Exactly $500 falls outside the extra approval rule. Other payout checks still apply.' : 'You linked the corrected reply to the written approval rule.'][step]
        };
      }, action => {
        hint = '';
        if (action === 'receipt') hint = 'The receipt is attached. Check whether it also proves payment approval.';
        if (action === 'promise') step = 1;
        if (action === 'request' || action === 'verify' || action === 'pay') {
          if (action === (second ? 'verify' : 'request')) step = 2;
          else hint = second ? 'The policy says over $500. At exactly $500, verify other requirements before promising payment.'
            : 'The $720 expense exceeds $500. Written manager approval is missing.';
        }
        if (action === 'attachment') hint = 'The receipt proves the amount. It contains no approval rule.';
        if (action === 'rule') step = 3;
        if (action === 'next' || action === 'retry') { second = action === 'next'; step = 0; }
      });
    }
  };

  Object.assign(globalThis.LEOPortfolio ||= {}, { evaluation, release, training });
})();
