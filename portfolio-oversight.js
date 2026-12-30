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
    preview: `<div class="lp-label">Agreement review · Five tests</div>
      ${row('A · 4 / 5', 'Critical miss', 'lp-bad')}
      ${row('B · 4 / 5', 'Style miss')}
      <div class="lp-paper">§ 4.2 &nbsp; <del>Immediately</del> &nbsp; <ins>30 days</ins></div>`,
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
    preview: `<div class="lp-label">Draft 18 · Internal pilot</div>
      ${row('Policy 1.4', 'Expired', 'lp-bad')}
      ${row('Policy 2.1', 'Current', 'lp-good')}
      <div class="lp-note">Release on hold · 2 signatures pending</div>`,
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
    preview: `<div class="lp-paper"><div class="lp-label">Draft reply · $720</div>
       <p>We received your receipt. Your payment is <mark>approved for today.</mark></p></div>
       ${row('Manager sign-off', 'Missing', 'lp-bad')}`,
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
