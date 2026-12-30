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
    preview: `${stats([['Requests', '108'], ['Exceptions', '12'], ['Unassigned', days.flatMap(day => day.records).filter(record => !record[2]).length]])}
      <svg class="lp-trend" viewBox="0 0 260 84" aria-hidden="true">
        ${days.slice(0, 5).map((day, i) => `<g transform="translate(${i * 52} 0)">
          <rect x="10" y="${60 - day.requests * 2}" width="32" height="${day.requests * 2}" fill="#8795a3"/>
          <rect x="10" y="${60 - day.requests * 2}" width="32" height="${day.records.length * 2}" fill="#ffd600"/>
          <text x="26" y="78" fill="#e5ebf2" font-size="11" text-anchor="middle">${day.short}</text>
        </g>`).join('')}
      </svg>
      ${row('Thursday exceptions', '5 of 28', 'lp-active')}`,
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
    preview: `${grid(panel('Inbox', row('REQ 104', 'Assigned', 'lp-good') + row('REQ 105', 'New', 'lp-bad')),
      panel('Match evidence', row('Account', 'A17') + row('Order 104', '804') + row('Order 105', '840', 'lp-bad'), true))}
      ${flow([['Received', '09:18', 'lp-good'], ['Match', '2 records'], ['Next', 'Review', 'lp-active']])}`,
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
    preview: `${panel('VIRTUAL INTAKE / DRY RUN', row('East · report.pdf', 'PDF/report.pdf') +
      row('West · report.pdf', 'Collision', 'lp-bad') + row('West · notes.docx', 'Word/notes.docx', 'lp-good'))}
      ${stats([['Files', '3'], ['Conflicts', '2'], ['Written', '0']])}`,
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
    preview: `${flow([['01 Inbox', 'Email 901', 'lp-good'], ['02 Directory', 'V04', 'lp-good'], ['03 Approval', 'Owner missing', 'lp-bad'], ['04 Register', 'Waiting']])}
      ${panel('RULE · RENEWALS', row('Request amount', '$6,400') + row('Approval limit', '$5,000') + row('Fallback', 'Procurement lead', 'lp-active'))}`,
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
