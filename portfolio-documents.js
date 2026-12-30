(() => {
  'use strict';

  // The generator reads the previews in Node. Each browser instance owns its own decisions.
  const label = text => `<div class="lp-label">${text}</div>`;
  const row = (name, value) => `<div class="lp-row"><span>${name}</span><strong>${value}</strong></div>`;
  const metric = (name, value) => `<div><small>${name}</small><strong>${value}</strong></div>`;
  const button = (id, text, primary = false) =>
    `<button type="button" data-doc="${id}"${primary ? ' class="lp-primary"' : ''}>${text}</button>`;
  const lookup = root => id => root.querySelector(`[data-doc="${id}"]`);

  function showActions(group, html) {
    const moveFocus = group.contains(group.ownerDocument.activeElement);
    group.innerHTML = html;
    if (moveFocus) group.querySelector('button')?.focus({ preventScroll: true });
  }

  function mountComparison(root) {
    root.innerHTML = `
      <div class="lp-grid">
        <div class="lp-paper">
          ${label('03 · Signed agreement')}
          <h4>§ 8.2 &nbsp; Renewal</h4>
          <p>Either party may decline renewal by giving written notice at least <span data-doc="before"><del>30 days</del></span> before the term ends.</p>
        </div>
        <div class="lp-paper">
          ${label('04 · Proposed revision')}
          <h4>§ 9.2 &nbsp; Renewal</h4>
          <p>Either party may decline renewal by giving written notice at least <span data-doc="after"><ins>60 days</ins></span> before the term ends.</p>
        </div>
      </div>
      <div class="lp-actions">
        <label>Proposed notice
          <select data-doc="days">
            <option value="60">60 days</option>
            <option value="45">45 days</option>
            <option value="30">30 days</option>
          </select>
        </label>
        ${button('inspect', 'Inspect § 1.1')}
        ${button('missing', 'Remove end date')}
      </div>
      <div class="lp-panel" data-doc="definition" hidden></div>
      <div class="lp-stats">
        ${metric('Signed cutoff', 'May 31')}
        ${metric('Proposed cutoff', '<span data-doc="cutoff"></span>')}
        ${metric('Date in use', '<span data-doc="active"></span>')}
      </div>
      <div class="lp-output" data-doc="decision" role="status"></div>
      <div class="lp-actions" data-doc="review"></div>`;

    const el = lookup(root);
    const date = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' });
    let hasDate = true;
    let stage = 'draft';

    function render() {
      const days = Number(el('days').value);
      const earlier = days - 30;
      const cutoff = date.format(Date.UTC(2027, 5, 30 - days));
      el('before').innerHTML = earlier ? '<del>30 days</del>' : '30 days';
      el('after').innerHTML = earlier ? `<ins>${days} days</ins>` : '30 days';
      el('definition').textContent = hasDate
        ? `§ 1.1 · Both terms end June 30, 2027. Subtract ${days} calendar days for the proposed cutoff of ${cutoff}.`
        : '§ 1.1 · The signed term ends June 30, 2027. The proposed revision omits the end date.';
      el('inspect').setAttribute('aria-expanded', String(!el('definition').hidden));
      el('inspect').textContent = el('definition').hidden ? 'Inspect § 1.1' : 'Hide § 1.1';
      el('missing').textContent = hasDate ? 'Remove end date' : 'Restore end date';
      el('cutoff').textContent = hasDate ? cutoff : 'Unknown';
      el('active').textContent = stage === 'approved' ? cutoff : 'May 31';
      let message;
      let actions;
      if (!hasDate) {
        message = 'Review paused. Supply the missing end date in § 1.1 to calculate a cutoff.';
        actions = button('request', stage === 'requested' ? 'Cancel request' : 'Request missing date', true);
        if (stage === 'requested') message = 'Draft request for the author · Please confirm the term end date in § 1.1.';
      } else if (!earlier) {
        message = 'Only the section number changed. The signed deadline still applies.';
        actions = button('restore', 'Restore 60 days');
      } else if (stage === 'review') {
        message = `Reviewer decision · Move the deadline ${earlier} days earlier to ${cutoff}?`;
        actions = button('approve', 'Approve revision', true) + button('keep', 'Keep signed terms');
      } else if (stage === 'approved' || stage === 'kept') {
        message = stage === 'approved'
          ? `Revision 04 approved. The notice deadline moves from May 31 to ${cutoff}, 2027.`
          : 'Revision 04 declined. The signed notice period remains 30 days.';
        actions = button('undo', 'Undo decision');
      } else {
        message = `§ 8.2 moved to § 9.2. The longer notice period moves the deadline ${earlier} days earlier.`;
        actions = button('send', 'Send for review', true);
      }
      el('decision').textContent = message;
      el('decision').classList.toggle('lp-good', stage === 'approved');
      el('decision').classList.toggle('lp-bad', !hasDate);
      showActions(el('review'), actions);
    }

    el('days').addEventListener('change', () => { stage = 'draft'; render(); });
    root.addEventListener('click', event => {
      switch (event.target.closest('button')?.dataset.doc) {
        case 'inspect':
          el('definition').hidden = !el('definition').hidden;
          break;
        case 'missing':
          hasDate = !hasDate;
          el('definition').hidden = false;
          stage = 'draft';
          break;
        case 'request': stage = stage === 'requested' ? 'draft' : 'requested'; break;
        case 'restore': el('days').value = '60'; stage = 'draft'; break;
        case 'send': stage = 'review'; break;
        case 'approve': stage = 'approved'; break;
        case 'keep': stage = 'kept'; break;
        case 'undo': stage = 'draft'; break;
        default: return;
      }
      render();
    });
    render();
  }

  function mountInvoice(root) {
    root.innerHTML = `
      <div class="lp-grid">
        <div class="lp-paper">
          ${label('North Quay Supply · 08 Apr')}
          <h4>Invoice 204</h4>
          ${row('5 kits × $240', '$1,200')}
          ${row('Freight', '<span data-doc="freight">$50</span>')}
          ${row('Amount due', '<span data-doc="source"></span>')}
          <p>PO 771 &nbsp; / &nbsp; Net 30</p>
        </div>
        <div class="lp-panel">
          ${label('Field inspector · USD')}
          <label>Recorded total
            <input data-doc="total" type="number" inputmode="decimal" step="0.01" min="0" value="1200" required>
          </label>
          <div class="lp-actions">
            ${button('copy', 'Use invoice total', true)}
            ${button('blur', 'Simulate unreadable total')}
          </div>
          ${row('Approved order', '$1,200')}
          <p class="lp-note">PO 771 covers the kits only. Purchasing must approve shipping separately.</p>
        </div>
      </div>
      <div class="lp-flow">
        <div><small>01 · Record</small><b data-doc="record"></b></div>
        <div><small>02 · Freight</small><b data-doc="charge"></b></div>
        <div><small>03 · Invoice</small><b data-doc="release"></b></div>
      </div>
      <div class="lp-output" data-doc="status" role="status"></div>
      <div class="lp-actions" data-doc="controls"></div>
      <p class="lp-note" data-doc="history"></p>`;

    const el = lookup(root);
    const total = el('total');
    let readable = true;
    let decision = 'pending';

    function render() {
      const correct = total.validity.valid && total.valueAsNumber === 1250;
      const released = correct && decision === 'approved';
      el('source').innerHTML = !readable ? 'Unreadable' : correct ? '$1,250' : '<mark>$1,250</mark>';
      el('freight').innerHTML = correct ? '<mark>$50</mark>' : '$50';
      el('copy').disabled = !readable || correct;
      el('blur').textContent = readable ? 'Simulate unreadable total' : 'Restore source';
      el('record').textContent = correct ? 'Matched' : 'Check total';
      el('charge').textContent = { pending: 'Unapproved', review: 'In review', approved: 'Approved', rejected: 'Rejected' }[decision];
      el('release').textContent = released ? 'Cleared' : 'On hold';
      el('record').parentElement.className = correct ? 'lp-good' : 'lp-bad';
      el('charge').parentElement.className = released ? 'lp-good' : decision === 'rejected' ? 'lp-bad' : 'lp-active';
      el('release').parentElement.className = released ? 'lp-good' : 'lp-bad';
      el('history').textContent = 'Original record · $1,200' + (correct ? '  /  Corrected total · $1,250' : '');
      let message;
      let actions = '';
      if (!correct) {
        message = readable ? 'The recorded value must match the invoice. Correct the amount to check the order.'
          : 'The total is unreadable. Add the two line items and enter the sum manually.';
      } else if (decision === 'pending') {
        message = 'The amount matches. The $50 freight charge exceeds the approved order.';
        actions = button('submit', 'Request freight review', true);
      } else if (decision === 'review') {
        message = 'Purchasing task · Approve $50 in freight or request a revised invoice for the kits only.';
        actions = button('accept', 'Approve $50', true) + button('reject', 'Reject freight');
      } else {
        message = released ? 'Purchasing approved $50. The $1,250 invoice now clears both checks.'
          : 'Purchasing declined freight. Request a revised invoice for $1,200 before release.';
        actions = button('undo', 'Undo freight decision');
      }
      el('status').textContent = message;
      showActions(el('controls'), actions);
    }
    total.addEventListener('input', () => { decision = 'pending'; render(); });
    root.addEventListener('click', event => {
      const action = event.target.closest('button')?.dataset.doc;
      switch (action) {
        case 'copy': total.value = '1250'; break;
        case 'blur':
          readable = !readable;
          decision = 'pending';
          total.value = readable ? '1200' : '';
          break;
        case 'submit': decision = 'review'; break;
        case 'accept': decision = 'approved'; break;
        case 'reject': decision = 'rejected'; break;
        case 'undo': decision = 'pending'; break;
        default: return;
      }
      render();
      if (action === 'copy' || action === 'blur') total.focus({ preventScroll: true });
    });
    render();
  }

  function mountAssistant(root) {
    root.innerHTML = `
      <div class="lp-actions">
        <label>Request from
          <select data-doc="role">
            <option value="employee">US employee</option>
            <option value="contractor">Contractor</option>
          </select>
        </label>
        <label>Policy library
          <select data-doc="version">
            <option value="current">Current</option>
            <option value="expired">Expired copy only</option>
            <option value="conflict">Conflicting copies</option>
          </select>
        </label>
        <span class="lp-tag">Scripted answers</span>
      </div>
      <div class="lp-grid">
        <div class="lp-panel">
          ${label('Accounts team · Receipt attached')}
          <h4>The receipt is in. Can I schedule the $720 payment?</h4>
          <p data-doc="reply" role="status"></p>
          <div class="lp-actions">${button('ask', 'What proves approval?', true)}</div>
          <p data-doc="follow" hidden></p>
        </div>
        <div class="lp-paper">
          ${label('Source inspector · Expenses')}
          <h4 data-doc="citation"></h4>
          <p data-doc="excerpt"></p>
          <p data-doc="scope"></p>
          <div class="lp-actions">${button('inspect', 'Inspect citation')}</div>
          <p data-doc="evidence" hidden></p>
        </div>
      </div>
      <div class="lp-actions">${button('note', 'Prepare review note')}</div>
      <div class="lp-output" data-doc="memo" role="status" hidden></div>`;

    const el = lookup(root);
    function render() {
      const contractor = el('role').value === 'contractor';
      const version = el('version').value;
      const scope = contractor ? 'Contractor' : 'US employee';
      const valid = !contractor && version === 'current';
      const source = {
        current: '2.1 · Current',
        expired: '1.4 · Expired',
        conflict: '2.1 and 2.1B · Conflict'
      }[version];
      el('citation').textContent = '§ 2.3 / ' + source;
      el('excerpt').innerHTML = version === 'conflict'
        ? 'Copy 2.1 sets the threshold at $500. Copy 2.1B lists $1,000. Both claim the same effective date.'
        : 'Expenses over $500 require <mark>written manager sign-off</mark> before payout can be scheduled.';
      el('scope').textContent = 'Coverage · US employees only';
      el('reply').textContent = contractor ? 'This policy covers employees only. Ask the owner for the contractor terms.'
        : version === 'expired' ? 'The only available policy has expired. Ask the owner for a current copy.'
        : version === 'conflict' ? 'The sources disagree on the threshold. Pause until the policy owner resolves the conflict.'
        : 'Wait for written manager approval under § 2.3. The file contains only a receipt.';
      el('reply').classList.toggle('lp-bad', !valid);
      const question = contractor ? 'Which current terms cover contractor expenses?'
        : version === 'expired' ? 'Which approved version replaced policy 1.4?'
        : version === 'conflict' ? 'Which threshold governs this request?'
        : 'Where is the written sign-off for this $720 expense?';
      el('evidence').textContent = valid ? 'Request record · $720 exceeds $500. The attachments include one receipt and no written sign-off.'
        : 'Source check · This copy cannot establish authority to release the payment.';
      el('follow').textContent = valid ? 'Look for a dated manager approval tied to this request and amount. Verify the signer before scheduling payment.'
        : 'Ask the policy owner · ' + question;
      el('memo').textContent = `Review note · ${scope} · $720 · Expenses § 2.3 / ${source}. ${question}`;
      for (const [control, detail, open, close] of [
        ['ask', 'follow', valid ? 'What proves approval?' : 'What should I ask?', 'Hide follow-up'],
        ['inspect', 'evidence', 'Inspect citation', 'Hide citation details'],
        ['note', 'memo', 'Prepare review note', 'Hide review note']
      ]) {
        const expanded = !el(detail).hidden;
        el(control).textContent = expanded ? close : open;
        el(control).setAttribute('aria-expanded', String(expanded));
      }
    }
    root.addEventListener('change', () => {
      for (const id of ['follow', 'evidence', 'memo']) el(id).hidden = true;
      render();
    });
    root.addEventListener('click', event => {
      const action = event.target.closest('button')?.dataset.doc;
      const detail = { ask: 'follow', inspect: 'evidence', note: 'memo' }[action];
      if (!detail) return;
      el(detail).hidden = !el(detail).hidden;
      render();
    });
    render();
  }

  Object.assign(globalThis.LEOPortfolio ||= {}, {
    compare: {
      title: 'Intelligent document comparison',
      summary: 'Trace a change in contract language to a new renewal deadline.',
      preview: `
        <svg class="lp-signal" viewBox="0 0 340 132" aria-hidden="true" focusable="false">
          <g fill="#f6f7fa">
            <path d="M8 6H139L154 21V95H8Z"/>
            <path d="M186 6H317L332 21V95H186Z"/>
          </g>
          <path fill="#cbd4db" d="M139 6V21H154ZM317 6V21H332Z"/>
          <g font-family="monospace" font-size="12" fill="#42505d">
            <text x="19" y="24">§ 8.2 · SIGNED</text>
            <text x="197" y="24">§ 9.2 · DRAFT</text>
          </g>
          <path d="M19 32H143M197 32H321" stroke="#c2cbd1"/>
          <g font-family="Georgia,serif" font-size="15" fill="#151d24">
            <text x="19" y="49">Renewal notice</text>
            <text x="197" y="49">Renewal notice</text>
            <rect x="18" y="56" width="82" height="26" rx="2" fill="#ff907a" fill-opacity=".48"/>
            <text x="24" y="75" font-size="19" font-weight="bold">30 days</text>
            <path class="lp-draw" pathLength="1" stroke="#af3829" stroke-width="2" d="M21 69H97"/>
            <g class="lp-pop lp-late">
              <rect x="196" y="56" width="82" height="26" rx="2" fill="#78e4bf" fill-opacity=".6"/>
              <text x="202" y="75" font-size="19" font-weight="bold">60 days</text>
              <path stroke="#1f795b" stroke-width="2" d="M196 82H278"/>
            </g>
          </g>
          <path class="lp-draw" pathLength="1" d="M160 52H179L173 46M179 52L173 58" stroke="#ffd600" fill="none" stroke-width="2"/>
          <g font-family="system-ui,sans-serif" font-size="14" font-weight="600">
            <text x="8" y="120" fill="#b9c5cf">Cutoff</text>
            <text x="92" y="120" fill="#f6f7fa">May 31</text>
            <path class="lp-draw lp-late" pathLength="1" d="M151 115H268L262 110M268 115L262 120" stroke="#ffd600" stroke-width="1.5" fill="none"/>
            <text x="332" y="120" text-anchor="end" fill="#ffd600">May 1</text>
          </g>
        </svg>`,
      mount: mountComparison
    },
    validate: {
      title: 'Data extraction & validation',
      summary: 'Match invoice totals and flag charges outside the purchase order.',
      preview: `
        <svg class="lp-signal" viewBox="0 0 340 132" aria-hidden="true" focusable="false">
          <path d="M8 6H170V120L161 125L152 120L143 125L134 120L125 125L116 120L107 125L98 120L89 125L80 120L71 125L62 120L53 125L44 120L35 125L26 120L17 125L8 120Z" fill="#f6f7fa"/>
          <g font-family="system-ui,sans-serif" fill="#171e26" font-size="13">
            <text x="19" y="25" font-weight="700" font-size="15">Invoice 204</text>
            <path d="M19 33H159M19 89H159" stroke="#acb9c5" stroke-dasharray="3 2"/>
            <text x="19" y="51">5 kits</text>
            <text x="158" y="51" text-anchor="end">$1,200</text>
            <rect x="15" y="59" width="148" height="23" rx="2" fill="#ffd600" fill-opacity=".53"/>
            <text x="19" y="75">Freight</text>
            <text x="158" y="75" text-anchor="end" font-weight="700">$50</text>
            <text x="19" y="109" font-weight="600">Total</text>
            <text x="158" y="109" text-anchor="end" font-weight="700" font-size="15">$1,250</text>
          </g>
          <path class="lp-scan" d="M9 12H169" stroke="#ffd600" stroke-width="2"/>
          <rect x="197" y="7" width="135" height="44" rx="4" fill="#171e26" stroke="#374452"/>
          <text x="209" y="24" fill="#b9c5cf" font-size="12" font-family="monospace">PO 771</text>
          <text x="209" y="42" fill="#f6f7fa" font-size="15" font-weight="600">$1,200</text>
          <path class="lp-draw" pathLength="1" d="M297 30L303 36L319 20" fill="none" stroke="#78e4bf" stroke-width="2.5"/>
          <path class="lp-draw lp-late" pathLength="1" d="M165 70H182Q186 70 186 74V87Q186 91 190 91H199" fill="none" stroke="#ffd600" stroke-width="1.6"/>
          <g class="lp-pop lp-late">
            <rect x="197" y="60" width="135" height="65" rx="4" fill="#171e26" stroke="#ff907a"/>
            <text x="209" y="78" fill="#ff907a" font-family="monospace" font-size="12">UNAPPROVED</text>
            <text x="209" y="106" fill="#f6f7fa" font-size="22" font-weight="600">$50</text>
            <text x="258" y="105" fill="#b9c5cf" font-size="13">freight</text>
          </g>
        </svg>`,
      mount: mountInvoice
    },
    assistant: {
      title: 'Custom AI assistants',
      summary: 'Check an answer against the policy that supports it.',
      preview: `
        <svg class="lp-signal" viewBox="0 0 340 132" aria-hidden="true" focusable="false">
          <g font-family="system-ui,sans-serif">
            <path d="M121 5H325Q332 5 332 12V39L322 34H121Q114 34 114 27V12Q114 5 121 5Z" fill="#26323e" stroke="#46596b"/>
            <text x="128" y="24" fill="#f6f7fa" font-size="14">Can I schedule the $720?</text>
            <g class="lp-pop">
              <rect x="8" y="43" width="284" height="47" rx="5" fill="#171e26" stroke="#374452"/>
              <path d="M20 61H26M20 66H31M20 71H26" stroke="#ffd600" stroke-width="2.5"/>
              <text x="43" y="63" fill="#f6f7fa" font-size="14" font-weight="600">Wait for written approval.</text>
              <text x="43" y="80" fill="#b9c5cf" font-size="13">Only the receipt is on file.</text>
              <text x="255" y="62" fill="#78e4bf" font-size="13" font-family="monospace">[1]</text>
            </g>
            <path class="lp-draw lp-late" pathLength="1" d="M266 68V88Q266 93 261 93H204Q199 93 199 99V111" fill="none" stroke="#78e4bf" stroke-width="1.5"/>
            <g class="lp-pop lp-late">
              <rect x="8" y="99" width="324" height="28" rx="3" fill="#f6f7fa"/>
              <text x="17" y="118" font-size="13" font-weight="600" fill="#171e26">Expenses § 2.3</text>
              <rect x="124" y="104" width="196" height="18" rx="2" fill="#78e4bf" fill-opacity=".47"/>
              <text x="130" y="118" font-size="13" fill="#171e26">Over $500 · Manager sign-off</text>
            </g>
          </g>
        </svg>`,
      mount: mountAssistant
    }
  });
})();
