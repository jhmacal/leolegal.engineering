(() => {
  'use strict';

  // build.cjs reads the same scenes that the browser mounts with local sample data.
  const label = text => `<div class="lp-label">${text}</div>`;
  const row = (name, value) => `<div class="lp-row"><span>${name}</span><strong>${value}</strong></div>`;
  const button = (id, text, primary = false) =>
    `<button type="button" data-doc="${id}"${primary ? ' class="lp-primary"' : ''}>${text}</button>`;
  const lookup = root => id => root.querySelector(`[data-doc="${id}"]`);
  const status = '<div class="lp-output" data-doc="status" role="status"></div>';
  const preview = body => `<svg class="lp-signal" viewBox="0 0 340 132" aria-hidden="true" focusable="false"
      font-family="system-ui,sans-serif" font-size="14" fill="#f6f7fa">${body}</svg>`;

  const dealPreview = preview(`
    <path d="M7 8H148L165 25V124H7Z" fill="#edf2f6"/>
    <path d="M148 8V25H165Z" fill="#bbc5cd"/>
    <text x="18" y="27" font-family="monospace" font-size="12" fill="#3a4957">§ 7 · LICENSE</text>
    <path d="M18 35H153" stroke="#b3c2cb"/>
    <g fill="#212e38" font-family="Georgia,serif" font-size="16">
      <text x="18" y="54">Consent covers</text>
      <text x="18" y="74">assignment</text>
      <rect x="15" y="80" width="141" height="37" rx="2" fill="#78e4bf" fill-opacity=".53"/>
      <text x="18" y="95">and a change</text>
      <text x="18" y="112">of control.</text>
    </g>
    <path class="lp-draw" pathLength="1" d="M154 96H174V31H190" stroke="#ffd600" fill="none" stroke-width="2"/>
    <circle cx="154" cy="96" r="3" fill="#ffd600"/>
    <g class="lp-pop">
      <rect x="186" y="8" width="147" height="46" rx="4" fill="#181f28" stroke="#3a4c5e"/>
      <text x="198" y="26" font-family="monospace" font-size="12" fill="#b9c5cf">SHARE SALE</text>
      <text x="198" y="44" font-weight="600">Control shifts</text>
    </g>
    <path class="lp-draw lp-late" pathLength="1" d="M259 54V72M254 67L259 72L264 67" fill="none" stroke="#ffd600" stroke-width="2"/>
    <g class="lp-pop lp-late">
      <rect x="186" y="77" width="147" height="47" rx="4" fill="#302c1d" stroke="#ffd600"/>
      <text x="198" y="95" font-family="monospace" font-size="12" fill="#ffd600">NEW CONSENT</text>
      <text x="198" y="114" font-weight="600">Licensor</text>
      <circle class="lp-blink" cx="318" cy="91" r="3" fill="#ffd600"/>
    </g>`);

  function mountDeal(root) {
    root.innerHTML = `
      <div class="lp-actions">
        ${button('amend', 'Apply amendment', true)}
        <label>Deal structure
          <select data-doc="structure">
            <option value="shares">Share sale</option>
            <option value="assets">Asset transfer</option>
          </select>
        </label>
      </div>
      <div class="lp-grid">
        <div class="lp-paper">
          ${label('Software license · § 7')}
          <h4>Transfer restrictions</h4>
          <p>The customer must obtain written consent before assigning this license<ins data-doc="redline"> or changing control</ins>.</p>
          <p data-doc="amendment"></p>
          ${row('Schedule B', 'Transfer review')}
          <p>Before a license assignment, security must verify the new operator.</p>
          ${row('Closing memo', 'Both structures')}
          <p>Attach a copy of the license to the closing file.</p>
        </div>
        <div class="lp-panel">
          ${label('Diligence checklist')}
          <div data-doc="path"></div>
          <div data-doc="tasks"></div>
          <div class="lp-actions">${button('complete', 'Record next item')}${button('undo', 'Undo')}</div>
        </div>
      </div>
      ${status}`;

    const el = lookup(root);
    let amended = false;
    let completed = 0;
    function render() {
      const assignment = el('structure').value === 'assets';
      const needsConsent = assignment || amended;
      const tasks = [];
      if (needsConsent) tasks.push(['Licensor consent', 'Attach consent']);
      if (assignment) tasks.push(['Security review', 'Record review']);
      tasks.push(['License copy', 'File license']);
      const remaining = tasks.length - completed;
      const trigger = assignment ? 'Assignment' : 'Control change';
      const basis = amended ? 'Amended § 7' : 'Signed § 7';
      el('amend').textContent = amended ? 'Remove amendment' : 'Apply amendment';
      el('amend').setAttribute('aria-pressed', String(amended));
      el('redline').hidden = !amended;
      el('amendment').innerHTML = amended
        ? '<mark>Amendment 01 applied</mark> · Control changes now require consent.'
        : 'Amendment 01 adds a change of control to § 7. Compare its effect on closing.';
      el('path').innerHTML = `
        <svg role="img" aria-label="${trigger} under ${basis}. ${needsConsent ? 'Consent required' : 'No consent required'}."
             viewBox="0 0 340 78" fill="#f6f7fa" font-size="14" font-family="system-ui,sans-serif">
          <rect x="1" y="16" width="124" height="46" rx="5" fill="#121920" stroke="#506172"/>
          <text x="63" y="44" text-anchor="middle">${trigger}</text>
          <path d="M125 39H207M200 33L207 39L200 45" stroke="#ffd600" stroke-width="2" fill="none"/>
          <text x="166" y="26" text-anchor="middle" fill="#ffd600" font-size="12">§ 7</text>
          <rect x="215" y="16" width="124" height="46" rx="5" fill="#121920" stroke="${needsConsent ? '#ffd600' : '#78e4bf'}"/>
          <text x="277" y="44" text-anchor="middle">${needsConsent ? 'Get consent' : 'No consent'}</text>
        </svg>`;
      el('tasks').innerHTML = tasks.map(([task], index) =>
        row(task, index < completed ? '<span class="lp-good">Filed</span>' : '<span class="lp-tag">Open</span>')).join('');
      el('complete').textContent = remaining ? tasks[completed][1] : 'All items filed';
      el('complete').disabled = !remaining;
      el('undo').disabled = completed === 0;
      const reason = assignment ? 'An assignment triggers § 7 and Schedule B.'
        : amended ? 'A change of control now triggers § 7.' : 'The share sale leaves the license in place.';
      el('status').textContent = `${basis} · ${reason} ${completed} of ${tasks.length} items filed. ${remaining ? tasks[completed][0] + ' pending.' : 'Ready for closing review.'}`;
    }
    el('structure').addEventListener('change', () => { completed = 0; render(); });
    el('amend').addEventListener('click', () => { amended = !amended; completed = 0; render(); });
    el('complete').addEventListener('click', () => {
      completed++;
      render();
      if (el('complete').disabled) el('undo').focus({ preventScroll: true });
    });
    el('undo').addEventListener('click', () => {
      completed--;
      render();
      if (completed === 0) el('complete').focus({ preventScroll: true });
    });
    render();
  }

  // Recording identifiers remain fixed while the composition credits change.
  function creditGraph(share, resolved) {
    return `
      <g fill="none" stroke-width="1.6">
        <circle cx="44" cy="57" r="34" fill="#171e26" stroke="#65758a"/>
        <circle cx="44" cy="57" r="28" stroke="#384758"/>
        <circle cx="44" cy="57" r="23" stroke="#384758"/>
        <circle cx="44" cy="57" r="17" stroke="#384758"/>
        <circle cx="44" cy="57" r="11" fill="#ffd600" stroke="#ffd600"/>
        <circle cx="44" cy="57" r="2" fill="#171e26"/>
        <path class="lp-draw" pathLength="1" d="M78 57H112" stroke="#ffd600"/>
        <path class="lp-draw lp-late" pathLength="1" d="M204 57H218V26H244M218 57V89H244" stroke="#78e4bf"/>
      </g>
      <rect x="112" y="35" width="92" height="44" rx="5" fill="#172333" stroke="#52667e"/>
      <text x="158" y="52" text-anchor="middle" font-size="12" fill="#b9c5cf" font-family="monospace">WORK 06</text>
      <text x="158" y="69" text-anchor="middle" font-weight="600">Relay</text>
      <g font-size="12" fill="#b9c5cf" text-anchor="middle">
        <text x="44" y="110">Recording</text>
        <text x="158" y="110">Composition</text>
      </g>
      <g class="lp-pop lp-late">
        <rect x="244" y="7" width="89" height="38" rx="4" fill="#17282a" stroke="#78e4bf"/>
        <text x="253" y="31">Ira</text>
        <text x="325" y="31" text-anchor="end" fill="#78e4bf" font-weight="700">${share}%</text>
        <rect x="244" y="70" width="89" height="38" rx="4" fill="#17282a" stroke="#78e4bf"/>
        <text x="253" y="94">Sol</text>
        <text x="325" y="94" text-anchor="end" fill="#78e4bf" font-weight="700">${100 - share}%</text>
        <text x="288" y="62" text-anchor="middle" font-size="12" font-family="monospace" fill="${resolved ? '#78e4bf' : '#ff907a'}">${resolved ? 'MATCHED' : 'CONFLICT'}</text>
      </g>`;
  }

  function mountCatalog(root) {
    root.innerHTML = `
      <div class="lp-grid">
        <div class="lp-panel">
          ${label('Relay · Rights map')}
          <div data-doc="graph"></div>
          ${row('Recording 18', 'Oriole Studio')}
          ${row('Composition 06', 'Ira + Sol')}
          <p class="lp-note">Both writers signed the second sheet. The recording credit stays with the studio.</p>
        </div>
        <div class="lp-paper">
          ${label('Composition · Split sheets')}
          <h4>Writing credits</h4>
          <div class="lp-actions">
            ${button('draft', 'First sheet')}
            ${button('signed', 'Signed sheet')}
          </div>
          <p data-doc="source"></p>
          <div data-doc="splits"></div>
          <div class="lp-actions">
            ${button('sync', 'Apply signed credits', true)}
            ${button('hold', 'Flag for review')}
          </div>
        </div>
      </div>
      ${status}`;

    const el = lookup(root);
    let signed = false;
    let applied = false;
    let flagged = false;
    function render() {
      const saved = applied ? 60 : 50;
      const proposed = signed ? 60 : 50;
      el('graph').innerHTML = `
        <svg viewBox="0 0 340 120" role="img" aria-label="Recording 18 links to Relay. Catalog credits Ira ${saved} percent and Sol ${100 - saved} percent."
             fill="#f6f7fa" font-size="14" font-family="system-ui,sans-serif">${creditGraph(saved, applied)}</svg>`;
      el('draft').setAttribute('aria-pressed', String(!signed));
      el('signed').setAttribute('aria-pressed', String(signed));
      el('source').textContent = signed ? 'May 16 · Ira and Sol signed this revision.' : 'May 10 · First draft. Both signatures missing.';
      el('splits').innerHTML = row('Writer', 'Catalog → Sheet') +
        ['Ira', 'Sol'].map((name, index) => {
          const old = index ? 100 - saved : saved;
          const next = index ? 100 - proposed : proposed;
          return row(name, old === next ? `${old}% → ${next}%` : `<del>${old}%</del> → <ins>${next}%</ins>`);
        }).join('') + row('Sheet total', '100%');
      el('sync').disabled = !signed && !applied;
      el('sync').textContent = applied ? 'Undo credit change' : 'Apply signed credits';
      el('hold').disabled = applied;
      el('hold').textContent = flagged ? 'Remove flag' : 'Flag for review';
      const inspection = signed ? 'Signed sheet selected.' : 'First sheet selected.';
      const result = applied ? 'Catalog updated to 60% for Ira and 40% for Sol. Recording 18 stays unchanged.'
        : flagged ? 'The catalog team must review the conflicting splits. Current credits stay at 50% each.'
        : signed ? 'Ira gains 10 points and Sol gives up 10. Apply the signed split to clear the conflict.'
        : 'The first sheet matches the catalog but lacks signatures. Inspect the signed sheet.';
      el('status').textContent = inspection + ' ' + result;
    }
    el('draft').addEventListener('click', () => { signed = false; render(); });
    el('signed').addEventListener('click', () => { signed = true; render(); });
    el('hold').addEventListener('click', () => { flagged = !flagged; render(); });
    el('sync').addEventListener('click', () => {
      applied = !applied;
      flagged = false;
      render();
      if (el('sync').disabled) el('signed').focus({ preventScroll: true });
    });
    render();
  }

  function continuityTrack(fix) {
    const resolved = Boolean(fix);
    return `
      <g fill="#171e26" stroke="#374452">
        <rect x="6" y="7" width="146" height="64" rx="4"/>
        <rect x="188" y="7" width="146" height="64" rx="4"/>
      </g>
      <g fill="#b9c5cf" font-family="monospace" font-size="12">
        <text x="18" y="25">E02 · SCENE 14</text>
        <text x="200" y="25">E04 · SCENE 03</text>
      </g>
      <g stroke="#ffd600" fill="none" stroke-width="2.6">
        <circle cx="27" cy="48" r="7"/>
        <path d="M34 48H50V54M44 48V52"/>
      </g>
      <text x="59" y="53" font-weight="600">Teo</text>
      <text x="200" y="53" font-weight="600" fill="${resolved ? '#78e4bf' : '#ff907a'}">${fix === 'rewrite' ? 'Teo' : 'Mara'}</text>
      <path class="lp-draw" pathLength="1" d="M80 71V91H260V71" stroke="${resolved ? '#78e4bf' : '#ff907a'}" stroke-width="2" fill="none"/>
      <circle cx="80" cy="91" r="4" fill="#ffd600"/>
      <circle cx="260" cy="91" r="4" fill="${resolved ? '#78e4bf' : '#ff907a'}"/>
      <g class="lp-pop lp-late">
        <path d="M170 81L180 91L170 101L160 91Z" fill="${resolved ? '#78e4bf' : '#ff907a'}"/>
        <text x="170" y="96" text-anchor="middle" fill="#0b1015" font-weight="700">${resolved ? '✓' : '!'}</text>
        <text x="170" y="122" text-anchor="middle" font-size="14" font-weight="600">${fix === 'bridge' ? 'E03 · Teo returns the key' : fix === 'rewrite' ? 'E04 · Teo unlocks the door' : 'Missing key handoff'}</text>
      </g>`;
  }

  function mountSeries(root) {
    root.innerHTML = `
      <div class="lp-grid">
        <div class="lp-panel">
          ${label('Continuity assistant · Script review')}
          <h4>Who has the only key to the boathouse?</h4>
          <div data-doc="track"></div>
          <p data-doc="reply"></p>
          <div class="lp-actions">
            ${button('inspect', 'Inspect script evidence', true)}
            ${button('suggest', 'Suggest a fix')}
          </div>
        </div>
        <div class="lp-paper">
          ${label('Season 01 · Script editor')}
          <h4>Episode 04 · Scene 03</h4>
          <p data-doc="current"></p>
          <div data-doc="evidence" hidden>
            ${label('Episode 02 · Scene 14 · Locked')}
            <p>Mara hands Teo <mark>the only boathouse key</mark>. He pockets it.</p>
            ${label('Episode 03 · Scene 22')}
            <p data-doc="middle"></p>
          </div>
          <div class="lp-actions">
            ${button('bridge', 'Add handoff in E03')}
            ${button('rewrite', 'Rewrite E04')}
            ${button('undo', 'Undo revision')}
          </div>
        </div>
      </div>
      ${status}`;

    const el = lookup(root);
    let fix = '';
    let inspected = false;
    let suggestion = false;
    function render() {
      const bridge = fix === 'bridge';
      const rewrite = fix === 'rewrite';
      const trace = bridge ? 'Teo gives Mara the key in episode 3.' : rewrite ? 'Teo keeps the key through episode 4.' : 'Teo has the key in episode 2. Mara uses it in episode 4 without a handoff.';
      el('track').innerHTML = `
        <svg viewBox="0 0 340 132" role="img" aria-label="${trace}" fill="#f6f7fa" font-size="15" font-family="system-ui,sans-serif">
          ${continuityTrack(fix)}
        </svg>`;
      el('current').innerHTML = `${rewrite ? '<del>Mara</del> <ins>Teo</ins>' : '<mark>Mara</mark>'} unlocks the boathouse and slips inside.`;
      el('middle').innerHTML = 'Teo meets Mara on the pier.' + (bridge ? ' <ins>He presses the key into her palm.</ins>' : '');
      el('evidence').hidden = !inspected;
      el('inspect').setAttribute('aria-expanded', String(inspected));
      el('inspect').textContent = inspected ? 'Hide script evidence' : 'Inspect script evidence';
      el('reply').textContent = suggestion
        ? 'Keep Mara at the door by adding a handoff on the pier, or give Teo the entrance in episode 4.'
        : trace;
      el('suggest').textContent = suggestion ? 'Show key history' : 'Suggest a fix';
      el('bridge').setAttribute('aria-pressed', String(bridge));
      el('rewrite').setAttribute('aria-pressed', String(rewrite));
      el('undo').hidden = !fix;
      const outcome = fix ? 'Continuity restored. ' + trace : 'One conflict · The script skips the transfer.';
      const detail = inspected ? ' Evidence open for episodes 2 and 3.' : '';
      el('status').textContent = outcome + detail + (suggestion ? ' Two alternatives available.' : '');
    }
    el('inspect').addEventListener('click', () => { inspected = !inspected; render(); });
    el('suggest').addEventListener('click', () => { suggestion = !suggestion; render(); });
    for (const id of ['bridge', 'rewrite', 'undo']) {
      el(id).addEventListener('click', () => {
        fix = id === 'undo' ? '' : id;
        suggestion = false;
        inspected = true;
        render();
        if (!fix) el('bridge').focus({ preventScroll: true });
      });
    }
    render();
  }

  Object.assign(globalThis.LEOPortfolio ||= {}, {
    compare: {
      title: 'Acquisition Intelligence',
      summary: 'Compare license clauses and update the closing checklist.',
      preview: dealPreview,
      mount: mountDeal
    },
    validate: {
      title: 'Catalog Intelligence',
      summary: 'Map recordings to compositions and reconcile writer credits.',
      preview: preview(creditGraph(50, false)),
      mount: mountCatalog
    },
    assistant: {
      title: 'Series Continuity',
      summary: 'Trace a missing prop through the scripts and fix the handoff.',
      preview: preview(continuityTrack('')),
      mount: mountSeries
    }
  });
})();
