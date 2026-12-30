(function () {
  'use strict';

  const row = (label, value, tone = '') => `<div class="lp-row"><span>${label}</span><b class="${tone}">${value}</b></div>`;
  const stats = entries => `<div class="lp-stats">${entries.map(([label, value]) => `<div><small>${label}</small><strong>${value}</strong></div>`).join('')}</div>`;
  const panel = (label, content, paper = false) => `<section class="lp-panel${paper ? ' lp-paper' : ''}"><small class="lp-label">${label}</small>${content}</section>`;
  const grid = (left, right) => `<div class="lp-grid">${left}${right}</div>`;
  const button = (action, label, primary = false, disabled = false) =>
    `<button type="button" data-op="${action}"${primary ? ' class="lp-primary"' : ''}${disabled ? ' disabled' : ''}>${label}</button>`;
  const actions = (...items) => `<div class="lp-actions">${items.join('')}</div>`;
  const status = text => `<div class="lp-output" role="status">${text}</div>`;
  const flow = stages => `<div class="lp-flow">${stages.map(([step, value, tone = '']) => `<div class="${tone}"><small>${step}</small><b>${value}</b></div>`).join('')}</div>`;
  const history = (entries, label = 'Activity history') => panel(label, entries.slice().reverse().map((entry, index) => row(String(entries.length - index).padStart(2, '0'), entry)).join(''));

  // One delegated handler per mounted instance. Rendering preserves the clicked control
  // when it remains available, so keyboard visitors can continue operating the example.
  function connect(root, render, operate) {
    root.addEventListener('click', event => {
      const control = event.target.closest('button[data-op]');
      if (!control || !root.contains(control) || control.disabled) return;
      const action = control.dataset.op;
      const keyboard = event.detail === 0;
      operate(action);
      render();
      if (keyboard) {
        const nextControl = [...root.querySelectorAll('button[data-op]')].find(item => item.dataset.op === action && !item.disabled);
        const focusTarget = nextControl || root.querySelector('button[data-op]:not(:disabled)');
        if (focusTarget) focusTarget.focus({ preventScroll: true });
      }
    });
    render();
  }

  const days = [
    { short: 'M', name: 'Monday', requests: 15, records: [['REQ 201', 'Missing document', 'M. Rivera', '10:05']] },
    { short: 'Tu', name: 'Tuesday', requests: 24, records: [['REQ 202', 'Waiting for owner', '', '09:15'], ['REQ 203', 'Possible duplicate', 'J. Kim', '11:30']] },
    { short: 'W', name: 'Wednesday', requests: 19, records: [['REQ 204', 'Waiting for owner', '', '09:00'], ['REQ 205', 'Missing document', 'M. Rivera', '13:25']] },
    { short: 'Th', name: 'Thursday', requests: 28, records: [['REQ 206', 'Waiting for owner', '', '08:41'], ['REQ 207', 'Waiting for owner', '', '09:12'], ['REQ 208', 'Waiting for owner', '', '10:08'], ['REQ 209', 'Missing document', 'M. Rivera', '11:20'], ['REQ 210', 'Possible duplicate', 'J. Kim', '15:03']] },
    { short: 'F', name: 'Friday', requests: 22, records: [['REQ 211', 'Waiting for owner', '', '08:20'], ['REQ 212', 'Missing document', 'J. Kim', '14:42']] },
    { short: 'Sa', name: 'Saturday', requests: 0, records: [] }
  ];

  const dashboard = {
    title: 'Internal dashboards',
    summary: 'Find operational bottlenecks and act on the records behind them.',
    preview: `<svg class="lp-signal" viewBox="0 0 340 132" aria-hidden="true" focusable="false">
        <rect x="4" y="6" width="91" height="68" rx="4" fill="#171e26" stroke="#374452"/>
        <text x="14" y="23" fill="#b9c5cf" font-size="11.5" font-family="monospace">REQUESTS</text>
        <text x="13" y="57" fill="#f6f7fa" font-size="32" font-weight="700">108</text>
        <rect x="4" y="80" width="91" height="46" rx="4" fill="#171e26" stroke="#374452"/>
        <text x="14" y="98" fill="#b9c5cf" font-size="11.5" font-family="monospace">EXCEPTIONS</text>
        <text x="14" y="119" fill="#ffd600" font-size="20" font-weight="700">12</text>
        <circle cx="79" cy="112" r="4" fill="#ffd600" class="lp-blink"/>
        <rect x="103" y="6" width="233" height="120" rx="4" fill="#171e26" stroke="#374452"/>
        <text x="113" y="22" fill="#b9c5cf" font-family="monospace" font-size="11.5">WEEKLY VOLUME</text>
        <text x="326" y="22" text-anchor="end" fill="#ffd600" font-size="12">5 of 28</text>
        <g stroke="#374452" stroke-width="0.7" opacity=".72">
          <line x1="115" y1="43" x2="325" y2="43"/><line x1="115" y1="61" x2="325" y2="61"/>
          <line x1="115" y1="79" x2="325" y2="79"/><line x1="115" y1="99" x2="325" y2="99"/>
        </g>
        <g fill="#728da6">
          <rect class="lp-grow" x="125" y="64" width="22" height="35" rx="2"/><rect class="lp-grow" x="166" y="43" width="22" height="56" rx="2"/>
          <rect class="lp-grow" x="207" y="55" width="22" height="44" rx="2"/><rect class="lp-grow" x="248" y="34" width="22" height="65" rx="2"/>
          <rect class="lp-grow" x="289" y="48" width="22" height="51" rx="2"/>
        </g>
        <g fill="#ffd600">
          <rect class="lp-grow" x="125" y="64" width="22" height="3"/><rect class="lp-grow" x="166" y="43" width="22" height="5"/>
          <rect class="lp-grow" x="207" y="55" width="22" height="5"/><rect class="lp-blink" x="248" y="34" width="22" height="12"/>
          <rect class="lp-grow" x="289" y="48" width="22" height="5"/>
        </g>
        <g font-size="12" font-family="monospace" fill="#b9c5cf" text-anchor="middle">
          <text x="136" y="115">M</text><text x="177" y="115">Tu</text><text x="218" y="115">W</text>
          <text x="259" y="115" fill="#ffd600">Th</text><text x="300" y="115">F</text>
        </g>
      </svg>`,
    mount(root) {
      const records = days.flatMap((day, dayIndex) => day.records.map(([id, reason, owner, time]) => ({ dayIndex, id, reason, owner, time })));
      let dayIndex = 3;
      let onlyUnowned = false;
      let selected = '';
      let message = 'Thursday recorded five exceptions in 28 requests.';
      const log = ['Week loaded: 108 requests and 12 historical exceptions.'];

      function render() {
        const day = days[dayIndex];
        const daily = records.filter(record => record.dayIndex === dayIndex);
        const unowned = daily.filter(record => !record.owner);
        const visible = onlyUnowned ? unowned : daily;
        const active = visible.find(record => record.id === selected);
        const bars = days.map((entry, i) => `<div><span data-day-bar="${i}" class="${i === dayIndex ? 'lp-active' : ''}" title="${entry.requests} requests"><span data-exceptions="${i}" class="lp-bad" title="${entry.records.length} exceptions"></span></span><small>${entry.short} · ${entry.records.length}</small></div>`).join('');
        root.innerHTML =
          stats([['Weekly requests', 108], ['Historical exceptions', records.length], ['Open owner backlog', records.filter(record => !record.owner).length]]) +
          grid(panel('Requests · Exceptions in gold',
            '<div class="lp-chart" role="img" aria-label="Requests by day: 15, 24, 19, 28, 22, 0; exceptions: 1, 2, 2, 5, 2, 0">' + bars + '</div>' +
            actions(...days.map((entry, i) => button('day-' + i, entry.short, i === dayIndex)))),
          panel(day.name + ' · ' + daily.length + ' of ' + day.requests,
            row('Waiting for owner', unowned.length, unowned.length ? 'lp-bad' : 'lp-good') +
            row('Missing document', daily.filter(record => record.reason === 'Missing document').length) +
            row('Possible duplicate', daily.filter(record => record.reason === 'Possible duplicate').length) +
            row('Historical exceptions', daily.length) +
            row('Exception rate', day.requests ? (daily.length / day.requests * 100).toFixed(1) + '%' : 'Unavailable') +
            actions(button('unowned', 'Unassigned only', onlyUnowned), button('all', 'All exceptions', !onlyUnowned)))) +
          grid(panel('Exception queue · ' + day.name,
            visible.length ? visible.map(record => row(record.id + ' · ' + record.time,
              record.owner || 'Unassigned', record.owner ? '' : 'lp-bad') +
              actions(button('inspect-' + record.id, selected === record.id ? 'Selected: ' + record.id : 'Inspect ' + record.id, selected === record.id))).join('') : '<p class="lp-note">No records match this view.</p>'),
          panel('Case record', active ? row('Request', active.id) + row('Received', active.time) +
            row('Original incident', active.reason) + row('Current owner', active.owner || 'Unassigned', active.owner ? 'lp-good' : 'lp-bad') +
            actions(button('assign', 'Assign to J. Kim', true, Boolean(active.owner))) : '<p class="lp-note">Inspect a record in the queue. The oldest appears first.</p>')) +
          status(message) + history(log);
        root.querySelectorAll('[data-day-bar]').forEach(bar => {
          bar.style.height = (days[Number(bar.dataset.dayBar)].requests / 28 * 100) + '%';
        });
        root.querySelectorAll('[data-exceptions]').forEach(bar => {
          const entry = days[Number(bar.dataset.exceptions)];
          bar.style.height = (entry.requests ? entry.records.length / entry.requests * 100 : 0) + '%';
        });
      }

      connect(root, render, action => {
        if (action.startsWith('day-')) {
          const index = Number(action.slice(4));
          if (!days[index]) return;
          dayIndex = index;
          selected = '';
          message = days[index].requests ? days[index].name + ': ' + days[index].records.length + ' historical exceptions.' : 'Saturday has no requests and no exception rate.';
        } else if (action === 'all' || action === 'unowned') {
          onlyUnowned = action === 'unowned';
          selected = '';
          message = onlyUnowned ? 'Showing requests without owners.' : 'All exceptions for the selected day.';
        } else if (action.startsWith('inspect-')) {
          const candidate = records.find(record => record.dayIndex === dayIndex && record.id === action.slice(8));
          if (!candidate || (onlyUnowned && candidate.owner)) return;
          selected = candidate.id;
          message = 'Inspecting ' + selected + '.';
        } else if (action === 'assign') {
          const record = records.find(item => item.dayIndex === dayIndex && item.id === selected);
          if (!record || record.owner) return;
          record.owner = 'J. Kim';
          log.push(record.id + ' assigned to J. Kim.');
          message = record.id + ' assigned. Historical incident count remains ' + records.length + '.';
          if (onlyUnowned) selected = '';
        }
      });
    }
  };

  const caseDesk = {
    title: 'Intake & case management',
    summary: 'Reconcile similar requests and assign cases with a traceable handoff.',
    preview: `<svg class="lp-signal" viewBox="0 0 340 132" aria-hidden="true" focusable="false">
        <text x="7" y="15" fill="#b9c5cf" font-size="11.5" font-family="monospace">A17 · DAMAGE CLAIMS</text>
        <text x="333" y="15" fill="#ffd600" font-size="11.5" font-family="monospace" text-anchor="end">2 RECORDS</text>
        <rect x="5" y="22" width="113" height="40" rx="4" fill="#171e26" stroke="#374452"/>
        <rect x="5" y="79" width="113" height="40" rx="4" fill="#171e26" stroke="#ffd600"/>
        <g font-family="monospace" font-size="12" fill="#b9c5cf">
          <text x="15" y="37">REQ 104</text><text x="15" y="94">REQ 105</text>
        </g>
        <text x="15" y="54" fill="#f6f7fa" font-size="15" font-weight="700">Order 804</text>
        <text x="15" y="111" fill="#ffd600" font-size="15" font-weight="700">Order 840</text>
        <path d="M118 42H132V66H142 M118 99H132V76H142" fill="none" stroke="#ffd600" stroke-width="1.5" pathLength="1" class="lp-draw"/>
        <rect x="142" y="52" width="74" height="38" rx="4" fill="#171e26" stroke="#ffd600"/>
        <text x="179" y="67" fill="#ffd600" text-anchor="middle" font-size="11.5" font-family="monospace">MATCH</text>
        <text x="179" y="82" fill="#f6f7fa" font-size="13" text-anchor="middle">Distinct</text>
        <path d="M216 66H228V42H235 M216 76H228V99H235" fill="none" stroke="#78e4bf" stroke-width="1.5" pathLength="1" class="lp-draw lp-late"/>
        <g class="lp-pop lp-late">
          <rect x="235" y="22" width="100" height="40" rx="4" fill="#171e26" stroke="#374452"/>
          <text x="244" y="38" fill="#b9c5cf" font-family="monospace" font-size="11.5">OWNER</text>
          <text x="244" y="54" fill="#78e4bf" font-size="14">M. Rivera</text>
          <rect x="235" y="79" width="100" height="40" rx="4" fill="#171e26" stroke="#374452"/>
          <text x="244" y="95" fill="#b9c5cf" font-family="monospace" font-size="11.5">NEW OWNER</text>
          <text x="244" y="111" fill="#78e4bf" font-size="14">J. Kim</text>
        </g>
      </svg>`,
    mount(root) {
      let order = '840';
      let decision = '';
      let owner = '';
      let followUp = '';
      let inspected = true;
      let message = 'Two messages share the same account and issue. Check their order numbers.';
      const log = ['09:18 · REQ 105 received.', '09:19 · Possible match to REQ 104.'];
      const undo = [];

      function snapshot() {
        undo.push({ order, decision, owner, followUp, inspected });
      }
      function render() {
        const recordState = decision === 'linked' ? 'Linked to 104' : decision === 'clarify' ? 'Needs clarification' : owner ? 'Assigned' : decision === 'separate' ? 'Separate case' : 'New';
        root.innerHTML =
          grid(panel('Intake inbox',
            row('09:12 · REQ 104', 'M. Rivera') + row('09:18 · REQ 105', recordState, decision ? 'lp-good' : 'lp-bad') +
            actions(button('inspect', 'Inspect REQ 105', inspected)) +
            row('Account', 'A17') + row('Issue', 'Damage · replacement') +
            row('Current owner', owner || 'Unassigned')),
          panel('Match evidence · source records',
            row('Account', 'A17 / A17', 'lp-good') + row('Order', '804 / ' + (order || 'Missing'), order === '804' ? 'lp-good' : 'lp-bad') +
            row('Issue', 'Damage / Damage', 'lp-good') +
            '<div class="lp-note">Choose a sample intake scenario.</div>' +
            actions(button('order-840', 'Different order', order === '840'), button('order-804', 'Same order', order === '804'), button('order-missing', 'Missing order', !order)), true)) +
          (inspected ? panel('Human decision',
            flow([['01 Received', 'REQ 105', 'lp-good'], ['02 Compare', order ? (order === '804' ? 'Same order' : 'Different orders') : 'Missing order'], ['03 Review', decision || 'Pending', decision ? 'lp-good' : 'lp-active'], ['04 Handoff', owner || 'Pending']]) +
            actions(button('separate', 'Keep separate', true, order !== '840' || Boolean(decision)),
              button('link', 'Confirm duplicate link', true, order !== '804' || Boolean(decision)),
              button('clarify', 'Request clarification', false, Boolean(order) || Boolean(decision)))) : '') +
          grid(panel('Assignment',
            row('Owner', owner || 'Unassigned') +
            row('Follow-up', followUp || 'Not scheduled') +
            actions(button('assign', 'Assign to J. Kim', true, decision !== 'separate' || Boolean(owner)),
              button('follow', 'Set follow-up · Apr 10 09:00', false, !owner || Boolean(followUp)))),
          panel('Case register',
            row('REQ 104 / order 804', 'Original case') +
            row('REQ 105 / order ' + (order || '?'), recordState) +
            '<p class="lp-note">Both intake messages remain searchable.</p>' +
            actions(button('undo', 'Undo last change', false, !undo.length)))) +
          status(message) + history(log);
      }

      connect(root, render, action => {
        if (action === 'inspect') {
          inspected = true;
          message = 'Account, order and issue reviewed.';
          return;
        }
        if (action === 'undo') {
          if (!undo.length) return;
          ({ order, decision, owner, followUp, inspected } = undo.pop());
          log.push('Undo recorded. Previous state restored.');
          message = 'Previous state restored. Review history retained.';
          return;
        }
        if (action.startsWith('order-')) {
          const nextOrder = action === 'order-missing' ? '' : action.slice(6);
          if (!['840', '804', ''].includes(nextOrder) || order === nextOrder) return;
          snapshot();
          order = nextOrder;
          decision = owner = followUp = '';
          inspected = true;
          message = order === '840' ? 'The orders differ. Keep both records.' : order === '804' ? 'Confirm whether the second message belongs to order 804.' : 'Request the missing order number.';
          log.push('Scenario changed. Previous approval cleared.');
          return;
        }
        if (action === 'separate' && inspected && order === '840' && !decision) {
          snapshot(); decision = 'separate';
          message = 'Orders 804 and 840 remain separate.';
          log.push('09:20 · Reviewer confirmed different order numbers.');
        } else if (action === 'link' && inspected && order === '804' && !decision) {
          snapshot(); decision = 'linked'; owner = 'M. Rivera';
          message = 'REQ 105 linked to REQ 104. Both source messages retained.';
          log.push('09:20 · Reviewer confirmed duplicate order 804.');
        } else if (action === 'clarify' && inspected && !order && !decision) {
          snapshot(); decision = 'clarify';
          message = 'Intake held until the requester supplies the order number.';
          log.push('09:20 · Clarification requested.');
        } else if (action === 'assign' && decision === 'separate' && !owner) {
          snapshot(); owner = 'J. Kim';
          log.push('09:21 · REQ 105 assigned to J. Kim.');
          message = 'Owner assigned. Schedule a follow-up.';
        } else if (action === 'follow' && owner && !followUp) {
          snapshot(); followUp = 'Apr 10 · 09:00';
          log.push('09:22 · Follow-up scheduled for Apr 10 at 09:00.');
          message = 'Follow-up scheduled. Both cases remain in the register.';
        }
      });
    }
  };

  const sourceFiles = [
    { region: 'East', name: 'report.pdf', folder: 'PDF', version: 'v1' },
    { region: 'West', name: 'report.pdf', folder: 'PDF', version: 'v1' },
    { region: 'West', name: 'notes.docx', folder: 'Word', version: 'v1' }
  ];
  const files = {
    title: 'Specialized desktop & web applications',
    summary: 'Preview file operations, catch collisions and safely undo completed copies.',
    preview: `<svg class="lp-signal" viewBox="0 0 340 132" aria-hidden="true" focusable="false">
        <rect x="5" y="6" width="123" height="120" rx="4" fill="#171e26" stroke="#374452"/>
        <text x="14" y="23" fill="#b9c5cf" font-family="monospace" font-size="11.5">INTAKE / APRIL</text>
        <g fill="none" stroke="#7891a9" stroke-width="1.3">
          <path d="M14 32h11l4 4h11v13H14z M14 63h11l4 4h11V80H14z"/>
          <path d="M27 49v10h10 M27 80v10h10v21"/>
        </g>
        <g fill="#f6f7fa" font-size="13"><text x="45" y="45">East</text><text x="45" y="76">West</text></g>
        <g fill="#b9c5cf" font-family="monospace" font-size="12">
          <text x="43" y="59">report.pdf</text><text x="43" y="90">report.pdf</text><text x="43" y="111">notes.docx</text>
        </g>
        <g fill="none" pathLength="1">
          <path d="M128 53H141V39H155 M128 85H141V39H155" stroke="#ff907a" stroke-width="1.5" pathLength="1" class="lp-draw"/>
          <path d="M128 109H155" stroke="#78e4bf" stroke-width="1.5" pathLength="1" class="lp-draw"/>
        </g>
        <rect x="155" y="6" width="180" height="72" rx="4" fill="#171e26" stroke="#ff907a"/>
        <path d="M166 17l7 13h-14z" fill="none" stroke="#ff907a" stroke-width="1.3" class="lp-blink"/>
        <text x="182" y="27" fill="#ff907a" font-size="12.5" font-weight="700">NAME COLLISION</text>
        <text x="166" y="47" fill="#f6f7fa" font-family="monospace" font-size="12">PDF/report.pdf</text>
        <text x="166" y="65" fill="#78e4bf" font-family="monospace" font-size="11.5" class="lp-pop lp-late">PDF/West_report.pdf</text>
        <rect x="155" y="85" width="180" height="41" rx="4" fill="#171e26" stroke="#374452"/>
        <text x="166" y="101" fill="#78e4bf" font-size="11.5" font-family="monospace">READY</text>
        <text x="166" y="117" fill="#f6f7fa" font-size="12" font-family="monospace">Word/notes.docx</text>
        <text x="329" y="101" fill="#b9c5cf" text-anchor="end" font-size="11.5">DRY RUN</text>
      </svg>`,
    mount(root) {
      let includeRegion = false;
      let simulatedFailure = false;
      let failReason = 'Existing destination';
      let applied = false;
      const copies = new Map();
      const log = ['Dry run opened. Originals intact.'];
      let message = 'Two reports have identical destination names.';
      const pathFor = file => file.folder + '/' + (includeRegion && file.folder === 'PDF' ? file.region + '_' : '') + file.name;
      const paths = () => sourceFiles.map(pathFor);
      const collisions = () => paths().filter((path, index, all) => all.indexOf(path) !== index || all.lastIndexOf(path) !== index);
      function render() {
        const conflicts = collisions();
        root.innerHTML =
          stats([['Source files', sourceFiles.length], ['Plan conflicts', conflicts.length], ['Virtual copies', copies.size]]) +
          grid(panel('Source tree · April',
            row('East/', 'report.pdf') + row('West/', 'report.pdf') + row('West/', 'notes.docx') +
            '<div class="lp-note">Original files stay in their folders.</div>'),
          panel('Destination manifest',
            sourceFiles.map(file => row(file.region + ' / ' + file.name, pathFor(file),
              conflicts.includes(pathFor(file)) ? 'lp-bad' : 'lp-good')).join('') +
            actions(button('region', 'Include region in report names', includeRegion, applied),
              button('original', 'Restore original names', !includeRegion, applied)), true)) +
          panel('Dry run and recovery',
            actions(button('failure-existing', 'Simulate existing destination', simulatedFailure && failReason === 'Existing destination', applied),
              button('failure-changed', 'Simulate changed file', simulatedFailure && failReason === 'Source changed', applied),
              button('failure-none', 'Clear failure', false, applied || !simulatedFailure),
              button('apply', 'Apply virtual plan', true, Boolean(conflicts.length) || applied),
              button('undo', 'Undo matching copies', false, !copies.size))) +
          grid(panel('Virtual destination', copies.size ?
            [...copies].map(([path, item]) => row(path, item.version, 'lp-good')).join('') :
            '<p class="lp-note">No virtual files copied.</p>'),
          panel('Run state', row('Plan', conflicts.length ? 'Resolve collisions' : 'Ready', conflicts.length ? 'lp-bad' : 'lp-good') +
            row('Simulation', simulatedFailure ? failReason : 'Normal') +
            row('Originals', '3 preserved', 'lp-good'))) +
          status(message) + history(log, 'Copy manifest history');
      }

      connect(root, render, action => {
        if (action === 'region' || action === 'original') {
          if (applied) return;
          includeRegion = action === 'region';
          log.push(includeRegion ? 'Region added to both report paths.' : 'Original names restored.');
          message = collisions().length ? 'Resolve both naming collisions before applying.' : 'Three distinct destinations ready.';
        } else if (action.startsWith('failure-')) {
          if (applied) return;
          simulatedFailure = action !== 'failure-none';
          failReason = action === 'failure-changed' ? 'Source changed' : 'Existing destination';
          message = simulatedFailure ? 'Failure will stop the West report copy. Other copies remain recorded.' : 'Failure simulation cleared.';
        } else if (action === 'apply' && !collisions().length && !applied) {
          applied = true;
          sourceFiles.forEach((file, index) => {
            const path = pathFor(file);
            if (simulatedFailure && index === 1) {
              log.push(path + ' stopped: ' + failReason + '.');
              return;
            }
            copies.set(path, { source: file.region + '/' + file.name, version: file.version });
            log.push('Copied ' + file.region + '/' + file.name + ' to ' + path + '.');
          });
          message = copies.size === 3 ? 'All three virtual files copied. Originals intact.' : copies.size + ' copies completed. Failed item isolated; Undo rolls back recorded copies.';
        } else if (action === 'undo' && copies.size) {
          // All simulated copies retain their recorded version in this run.
          // No real filesystem or external destinations are touched.
          copies.forEach((copy, path) => {
            if (copy.version === 'v1') {
              copies.delete(path);
              log.push('Undo removed matching copy ' + path + '.');
            }
          });
          applied = copies.size > 0;
          message = copies.size ? 'Changed copies remain for manual review.' : 'Virtual destination cleared. Originals and manifest retained.';
        }
      });
    }
  };

  const routing = {
    title: 'Request routing',
    summary: 'Connect systems, stop at approval exceptions and resume without duplicates.',
    preview: `<svg class="lp-signal" viewBox="0 0 340 132" aria-hidden="true" focusable="false">
        <text x="5" y="15" fill="#b9c5cf" font-size="11.5" font-family="monospace">RUN 812</text>
        <text x="335" y="15" fill="#ffd600" font-size="12" text-anchor="end">APPROVAL REQUIRED</text>
        <g fill="none" stroke-width="1.5">
          <path d="M72 53H88 M155 53H171" stroke="#78e4bf" pathLength="1" class="lp-draw"/>
          <path d="M254 53H269" stroke="#ffd600" stroke-dasharray="3 3" pathLength="1" class="lp-draw lp-late"/>
        </g>
        <g fill="#171e26">
          <rect x="5" y="30" width="67" height="46" rx="4" stroke="#374452"/>
          <rect x="88" y="30" width="67" height="46" rx="4" stroke="#374452"/>
          <rect x="171" y="30" width="83" height="46" rx="4" stroke="#ffd600"/>
          <rect x="269" y="30" width="66" height="46" rx="4" stroke="#374452"/>
        </g>
        <g font-size="12" font-family="monospace" text-anchor="middle" fill="#b9c5cf">
          <text x="38" y="46">INBOX</text><text x="121" y="46">VENDOR</text><text x="212" y="46" fill="#ffd600">APPROVAL</text><text x="302" y="46">REGISTER</text>
        </g>
        <g font-size="14" text-anchor="middle">
          <text x="38" y="64" fill="#78e4bf">901</text><text x="121" y="64" fill="#78e4bf">V04</text>
          <text x="212" y="64" fill="#ffd600">Paused</text><text x="302" y="64" fill="#b9c5cf">Waiting</text>
        </g>
        <path d="M212 76V85H170V92" stroke="#ffd600" stroke-width="1.4" fill="none" pathLength="1" class="lp-draw lp-late"/>
        <circle cx="212" cy="77" r="3.5" fill="#ffd600" class="lp-blink"/>
        <rect x="5" y="92" width="330" height="34" rx="4" fill="#171e26" stroke="#374452"/>
        <text x="15" y="106" fill="#b9c5cf" font-size="11.5" font-family="monospace">AMOUNT</text>
        <text x="15" y="120" fill="#f6f7fa" font-size="15" font-weight="700">$6,400</text>
        <line x1="100" y1="99" x2="100" y2="119" stroke="#374452"/>
        <text x="112" y="107" fill="#b9c5cf" font-size="11.5" font-family="monospace">FALLBACK</text>
        <text x="112" y="120" fill="#78e4bf" font-size="13" class="lp-pop lp-late">Procurement lead</text>
        <text x="325" y="120" text-anchor="end" fill="#ffd600" font-size="12">1 request</text>
      </svg>`,
    mount(root) {
      let owner = '';
      let decision = '';
      let replayCount = 0;
      let registered = false;
      let message = 'Message 901 paused: contract owner missing.';
      const log = ['08:41 · Message 901 received.', '08:42 · Vendor V04 matched; $6,400 renewal extracted.', '08:42 · Paused at owner lookup.'];

      function render() {
        const review = decision === 'denied' ? 'Denied' : decision === 'approved' ? 'Signed' : owner ? 'Awaiting signature' : 'Owner missing';
        root.innerHTML =
          stats([['Unique request', '1'], ['Replay attempts', replayCount], ['Register entries', registered ? '1' : '0']]) +
          flow([['01 Inbox', 'Message 901', 'lp-good'], ['02 Vendor directory', 'V04 matched', 'lp-good'],
            ['03 Approval', review, decision === 'approved' ? 'lp-good' : 'lp-bad'], ['04 Register', registered ? 'Renewal R812' : decision === 'denied' ? 'Closed' : 'Waiting', registered ? 'lp-good' : '']]) +
          grid(panel('Source · Message 901', row('Subject', 'Vendor renewal') + row('Vendor', 'V04 · Quay Supply') +
            row('Extracted amount', '$6,400') + row('Contract owner', 'Unavailable', 'lp-bad') +
            '<div class="lp-note">Renewals over $5,000 require approval.</div>' +
            actions(button('replay', 'Replay message 901'))),
          panel('Human approval', row('Approver', owner || 'Unassigned') + row('Signature', review, decision === 'approved' ? 'lp-good' : 'lp-bad') +
            actions(button('fallback', 'Choose procurement lead', true, Boolean(owner || decision)),
              button('approve', 'Approve renewal', true, !owner || Boolean(decision)),
              button('deny', 'Deny renewal', false, !owner || Boolean(decision))), true)) +
          panel(registered ? 'Registered record · R812' : 'Register dry run',
            row('Source message', '901') + row('Vendor', 'V04') + row('Renewal', '$6,400') +
            row('Decision', decision === 'approved' ? 'Approved by procurement lead' : decision === 'denied' ? 'Denied' : 'Pending approval') +
            row('Record state', registered ? 'Written once' : decision === 'denied' ? 'Closed without entry' : 'Not written', registered ? 'lp-good' : 'lp-bad') +
            actions(button('resume', 'Resume at register', true, decision !== 'approved' || registered))) +
          status(message) + history(log, 'Run 812 history');
      }

      connect(root, render, action => {
        if (action === 'replay') {
          replayCount += 1;
          log.push('Message 901 replay ignored. Request R812 already exists.');
          message = 'Replay ignored. One unique request retained.';
        } else if (action === 'fallback' && !owner && !decision) {
          owner = 'Procurement lead';
          log.push('Backup approver assigned.');
          message = 'Backup approver assigned. Awaiting signature.';
        } else if (action === 'approve' && owner && !decision) {
          decision = 'approved';
          log.push('Procurement lead approved the renewal.');
          message = 'Approval signed. Resume the last pending step.';
        } else if (action === 'deny' && owner && !decision) {
          decision = 'denied';
          log.push('Procurement lead denied the renewal.');
          message = 'Request closed. No register entry created.';
        } else if (action === 'resume' && decision === 'approved' && !registered) {
          registered = true;
          log.push('R812 entered in register once. Run complete.');
          message = 'Run complete. One approved register entry linked to message 901.';
        }
      });
    }
  };

  Object.assign(globalThis.LEOPortfolio ||= {}, { dashboard, case: caseDesk, files, routing });
}());
