(function () {
  'use strict';

  // All markup comes from the fixed sample records below. The generator loads
  // the same definitions in Node without mounting the interactive workspaces.
  const label = text => `<div class="lp-label">${text}</div>`;
  const row = (name, value, tone = '') => `<div class="lp-row"><span>${name}</span><b class="${tone}">${value}</b></div>`;
  const panel = (content, paper = false) => `<div class="${paper ? 'lp-paper' : 'lp-panel'}">${content}</div>`;
  const grid = (a, b) => `<div class="lp-grid">${a}${b}</div>`;
  const actions = (...items) => `<div class="lp-actions">${items.join('')}</div>`;
  const button = (key, text, state = '') => `<button type="button" data-choice="${key}"${state === 'main' ? ' class="lp-primary"' : state === 'off' ? ' disabled' : typeof state === 'boolean' ? ` aria-pressed="${state}" class="${state ? 'lp-active' : ''}"` : ''}>${text}</button>`;
  const field = (key, title, options, selected) => `<label>${title}
    <select data-choice="${key}">${options.map((text, index) =>
      `<option value="${index}"${index === selected ? ' selected' : ''}>${text}</option>`).join('')}</select></label>`;
  const note = text => `<p class="lp-note">${text}</p>`;

  // Keep announcements mounted, restore keyboard focus after a state change.
  function workspace(root, controls, render) {
    root.innerHTML = '<div></div><div class="lp-output" role="status" aria-atomic="true" tabindex="-1"></div>';
    const view = root.firstElementChild;
    const status = root.lastElementChild;
    function update(key) {
      const { body, message } = render();
      view.innerHTML = body;
      status.textContent = message;
      if (key) {
        const next = view.querySelector(`[data-choice="${key}"]:not(:disabled)`);
        (next || status).focus({ preventScroll: true });
      }
    }
    function handle(event) {
      const control = event.target.closest(event.type === 'click' ? 'button[data-choice]' : 'select[data-choice]');
      if (!control || control.disabled || !view.contains(control)) return;
      const key = control.dataset.choice;
      if (!Object.prototype.hasOwnProperty.call(controls, key)) return;
      controls[key](control.selectedIndex);
      update(key);
    }
    root.addEventListener('click', handle);
    root.addEventListener('change', handle);
    update();
  }

  // One scale per comparison, with gaps between intervals.
  function track(parts, scale) {
    let x = 0;
    return `<svg aria-hidden="true" viewBox="0 0 420 14" width="100%" height="14" preserveAspectRatio="none">
      <rect width="420" height="14" rx="3" fill="#353a40"/>
      ${parts.map(([length, color]) => {
        const width = 420 * length / scale;
        const segment = `<rect x="${x}" y="0" width="${Math.max(0, width - 2)}" height="14" rx="2" fill="${color}"/>`;
        x += width;
        return segment;
      }).join('')}
    </svg>`;
  }
  const gold = '#ffd600', mint = '#80d9c6', slate = '#87949f', coral = '#ff9279';
  const clock = hour => hour === 12 ? 'Noon' : hour < 12 ? `${hour} am` : `${hour - 12} pm`;
  const span = (from, to) => `${clock(from)} to ${clock(to).toLowerCase()}`;

  const dispatch = {
    title: 'Field dispatch',
    summary: 'Match a repair to a crew, travel time and arrival window.',
    preview: `<svg class="lp-signal" viewBox="0 0 340 132" aria-hidden="true" focusable="false">
      <g font-family="system-ui, sans-serif" font-size="13" fill="#f6f7fa">
        <text x="7" y="17" font-weight="650">Cooling repair 105</text>
        <text x="331" y="17" text-anchor="end" fill="#b9c5cf" font-family="monospace" font-size="12">WED / ZONE 04</text>
        <path d="M76 43V121M118 43V121M160 43V121M202 43V121M244 43V121M286 43V121M328 43V121" stroke="#374452"/>
        <g fill="#b9c5cf" font-size="12" text-anchor="middle" font-family="monospace">
          <text x="76" y="37">09</text><text x="118" y="37">10</text><text x="160" y="37">11</text>
          <text x="202" y="37" fill="#ffd600">12</text><text x="244" y="37">13</text><text x="286" y="37">14</text><text x="328" y="37">15</text>
        </g>
        <text x="7" y="66">Crew A</text><text x="7" y="104">Crew B</text>
        <rect x="77" y="47" width="123" height="29" rx="4" fill="#171e26" stroke="#374452"/>
        <rect x="204" y="47" width="81" height="29" rx="4" fill="#432828" stroke="#ff907a"/>
        <text x="88" y="66">North install</text><text x="244" y="66" text-anchor="middle" fill="#ff907a">Late · 2 pm</text>
        <rect x="77" y="85" width="81" height="29" rx="4" fill="#171e26" stroke="#374452"/>
        <text x="88" y="104">Service</text>
        <path class="lp-draw" pathLength="1" d="M164 100H194M187 93L194 100L187 107" stroke="#78e4bf" stroke-width="2" fill="none"/>
        <g class="lp-pop lp-late"><rect x="204" y="85" width="81" height="29" rx="4" fill="#ffd600"/>
          <text x="244" y="104" text-anchor="middle" fill="#0b1015" font-weight="700">Repair</text>
          <path d="M297 99l6 6 13-14" stroke="#78e4bf" stroke-width="2.5" fill="none"/></g>
        <path d="M202 41V122" stroke="#ffd600" stroke-dasharray="3 3"/><circle class="lp-blink" cx="202" cy="122" r="3" fill="#ffd600"/>
      </g>
    </svg>`,
    mount(root) {
      let crew = 0, slot = 0, occupied = false, reserved = false;
      const names = ['Crew A', 'Crew B', 'Crew C'];
      const arrival = ['Noon', '1 pm'];
      const conflict = () => {
        if (crew === 0) return 'Crew A finishes at noon. Two hours of travel puts arrival at 2 pm, outside the window.';
        if (crew === 2) return 'Crew C handles electrical work. This repair requires a cooling technician.';
        if (occupied && slot === 0) return 'An urgent job in Zone 04 took the noon slot. Crew B can start at 1 pm.';
        return '';
      };
      workspace(root, {
        crew: i => { crew = i; reserved = false; },
        slot: i => { slot = i; reserved = false; },
        suggest: () => { crew = 1; slot = occupied ? 1 : 0; reserved = false; },
        urgent: () => { occupied = !occupied; reserved = false; },
        reserve: () => { reserved = !reserved && !conflict(); }
      }, () => {
        const error = conflict();
        const start = 12 + slot;
        const visit = span(start, start + 2);
        const proposed = crew === 1 && !error;
        const timeline = [[2, slate], [1, mint]];
        if (occupied) timeline.push([1, coral]);
        else if (slot) timeline.push([1, '#353a40']);
        if (proposed) timeline.push([2, gold]);
        const board = panel(label('Wednesday · 9 am to 3 pm') +
          row('Crew A · Cooling', '2 pm arrival', 'lp-bad') + track([[3, slate], [2, coral]], 6) +
          note('North installation until noon. Two hours to Zone 04.') +
          row('Crew B · Cooling', proposed ? visit : occupied ? 'Free at 1 pm' : 'Free at noon', 'lp-good') +
          track(timeline, 6) + note('Service until 11 am. Travel from 11 am to noon.' +
          (occupied ? ' Urgent repair until 1 pm.' : '')) +
          row('Crew C', 'Electrical only') +
          note('Gray shows prior work, green travel, red conflicts and gold the selected visit.'));
        const editor = panel(label('Repair 105 · Zone 04') +
          '<h3>Cooling system</h3>' + note('Arrive between noon and 1 pm. Allow two hours on site.') +
          actions(field('crew', 'Technician', names, crew), field('slot', 'Start time', arrival, slot)) +
          row('Visit', visit) +
          actions(button('suggest', 'Find earliest crew'), button('reserve', reserved ? 'Undo reservation' : 'Reserve visit', error ? 'off' : 'main')) +
          actions(button('urgent', occupied ? 'Clear urgent job' : 'Simulate noon conflict', occupied)));
        return {
          body: grid(board, editor),
          message: error || (reserved
            ? `Staff review · Repair 105 reserved for Crew B. Travel from 11 am to noon. Visit from ${visit.toLowerCase()}. Confirmation pending.`
            : `Crew B qualifies. ${visit} fits the arrival window. Reserve the visit for staff review.`)
        };
      });
    }
  };

  const knowledge = {
    title: 'Policy dependencies',
    summary: 'Trace policy changes to the records and owners they affect.',
    preview: `<svg class="lp-signal" viewBox="0 0 340 132" aria-hidden="true" focusable="false">
      <g font-family="system-ui, sans-serif" font-size="13" fill="#f6f7fa">
        <text x="7" y="17" font-weight="650">Vendor retention</text>
        <text x="333" y="17" fill="#b9c5cf" text-anchor="end" font-family="monospace" font-size="12">3 LINKED RECORDS</text>
        <rect x="7" y="30" width="133" height="94" rx="4" fill="#171e26" stroke="#374452"/>
        <path d="M8 88H139" stroke="#374452"/>
        <text x="17" y="48" fill="#b9c5cf" font-family="monospace" font-size="12">§ 3.1 / MONTHS</text>
        <text x="17" y="76" fill="#ff907a" font-size="21">36</text>
        <path d="M16 69H45" stroke="#ff907a" stroke-width="2"/>
        <path d="M53 69H76M70 63L76 69L70 75" stroke="#b9c5cf" stroke-width="1.5" fill="none"/>
        <text x="86" y="77" fill="#ffd600" font-size="25" font-weight="700">60</text>
        <text x="17" y="110" fill="#78e4bf">§ 5.4 Review</text>
        <g fill="none" stroke-width="1.8">
          <path class="lp-draw" pathLength="1" d="M140 62H162Q168 62 168 56V49Q168 43 174 43H192M162 62Q168 62 168 68V70Q168 76 174 76H192" stroke="#ffd600"/>
          <path class="lp-draw lp-late" pathLength="1" d="M140 106H160L172 110H192" stroke="#78e4bf"/>
        </g>
        <circle class="lp-blink" cx="140" cy="62" r="3.5" fill="#ffd600"/><circle cx="140" cy="106" r="3.5" fill="#78e4bf"/>
        <g class="lp-pop lp-late">
          <g fill="#171e26" stroke="#374452"><rect x="192" y="29" width="141" height="28" rx="4"/><rect x="192" y="62" width="141" height="28" rx="4"/><rect x="192" y="96" width="141" height="28" rx="4"/></g>
          <circle cx="203" cy="43" r="3" fill="#ffd600"/><circle cx="203" cy="76" r="3" fill="#ffd600"/><circle cx="203" cy="110" r="3" fill="#78e4bf"/>
          <text x="213" y="48">Archive rule</text><text x="213" y="81">Vendor checklist</text><text x="213" y="115">Review calendar</text>
        </g>
      </g>
    </svg>`,
    mount(root) {
      const clauses = [
        { name: '§ 3.1 Retention', from: '36 months', to: '60 months',
          records: [['Archive rule', 'Records'], ['Vendor checklist', 'Procurement']] },
        { name: '§ 5.4 Review', from: 'Quarterly', to: 'Twice a year',
          records: [['Review calendar', 'Procurement']] }
      ];
      const dates = ['Jan 1, 2027', 'Apr 1, 2027', 'Jul 1, 2027'];
      const assigned = new Set();
      let clause = 0, effective = 1, asOf = 1, decision = 'Pending';
      workspace(root, {
        retention: () => { clause = 0; },
        frequency: () => { clause = 1; },
        assign: () => { assigned.add(clause); },
        date: i => { effective = i + 1; decision = 'Pending'; },
        lookup: i => { asOf = i; },
        approve: () => { if (assigned.size === 2) decision = 'Approved'; },
        reject: () => { assigned.clear(); decision = 'Rejected'; },
        reopen: () => { decision = 'Pending'; }
      }, () => {
        const selected = clauses[clause];
        const pending = decision === 'Pending';
        const active = decision === 'Approved' && asOf >= effective;
        const total = Array.from(assigned).reduce((sum, i) => sum + clauses[i].records.length, 0);
        const changes = panel(label('Vendor retention · 1.1') +
          actions(button('retention', clauses[0].name, clause === 0), button('frequency', clauses[1].name, clause === 1)) +
          `<h3><del>${selected.from}</del> <ins>${selected.to}</ins></h3>` +
          label('Affected records · Owner') +
          selected.records.map(([record, owner]) => row(record, owner)).join('') +
          actions(button('assign', assigned.has(clause) ? 'Owners assigned' : 'Assign to owners', pending && !assigned.has(clause) ? 'main' : 'off')) +
          row('Assignments', `${total} of 3 records`));
        const review = panel(label('Version history') +
          actions(field('date', 'Effective date', dates.slice(1), effective - 1), field('lookup', 'Look up policy on', dates, asOf)) +
          row('Proposal 1.1', decision) +
          actions(...(pending ? [button('approve', 'Approve revision', assigned.size === 2 ? 'main' : 'off'), button('reject', 'Reject revision')] : [button('reopen', 'Reopen review')])) +
          panel(label(`In force · ${dates[asOf]} · v${active ? '1.1' : '1.0'}`) +
            clauses.map(c => row(c.name, active ? c.to : c.from)).join(''), true));
        return {
          body: grid(changes, review),
          message: decision === 'Rejected' ? 'Revision rejected. All assignments cleared. Version 1.0 stays in force.'
            : pending ? total === 3 ? 'All records have owners. Review the effective date and approve or reject the change.'
              : 'Assign the records under both clauses before approval. Version 1.0 remains in force.'
            : `Version 1.1 takes effect on ${dates[effective]}. The lookup shows version ${active ? '1.1' : '1.0'} on ${dates[asOf]}.`
        };
      });
    }
  };

  const booking = {
    title: 'Workshop booking',
    summary: 'Find a session for the whole group and review the booking.',
    preview: `<svg class="lp-signal" viewBox="0 0 340 132" aria-hidden="true" focusable="false">
      <g font-family="system-ui, sans-serif" font-size="13" fill="#f6f7fa">
        <text x="7" y="17" font-weight="650">Light &amp; form</text>
        <text x="331" y="17" text-anchor="end" fill="#b9c5cf" font-family="monospace" font-size="12">JUN 12 / STUDIO B</text>
        <rect x="6" y="61" width="211" height="31" rx="4" fill="#ffd600" fill-opacity=".08" stroke="#ffd600"/>
        <text x="14" y="49">10 am</text><text x="14" y="81" fill="#ffd600" font-weight="700">1 pm</text><text x="14" y="113">4 pm</text>
        <g stroke="#374452" stroke-width="13" stroke-dasharray="11 5">
          <path d="M70 44H161M70 76H161M70 108H161"/>
        </g>
        <path d="M70 44H97M70 76H129" stroke="#78e4bf" stroke-width="13" stroke-dasharray="11 5"/>
        <g class="lp-pop">
          <path d="M70 76H113" stroke="#ffd600" stroke-width="13" stroke-dasharray="11 5"/>
          <path d="M72 76l2 2 5-5M88 76l2 2 5-5M104 76l2 2 5-5" fill="none" stroke="#0b1015" stroke-width="1.5"/>
        </g>
        <text x="208" y="49" text-anchor="end" fill="#b9c5cf">2 left</text>
        <text x="208" y="81" text-anchor="end" fill="#78e4bf">1 left</text>
        <text x="208" y="113" text-anchor="end" fill="#ff907a">Full</text>
        <g class="lp-pop lp-late" text-anchor="middle">
          <rect x="229" y="29" width="104" height="95" rx="4" fill="#171e26" stroke="#374452"/>
          <text x="281" y="51" fill="#b9c5cf" font-family="monospace" font-size="12">3 GUESTS</text>
          <text x="281" y="82" font-size="26" font-weight="700" fill="#ffd600">$135</text>
          <text x="281" y="106" fill="#b9c5cf">90 min</text>
        </g>
      </g>
    </svg>`,
    mount(root) {
      const times = ['10 am', '1 pm', '4 pm'];
      const ends = ['11:30 am', '2:30 pm', '5:30 pm'];
      const access = ['Standard seating', 'Step-free access', 'Front row'];
      const counts = [1, 2, 3, 4].map(n => n + (n === 1 ? ' guest' : ' guests'));
      let guests = 3, slot = 0, preference = 0, reduced = false, confirmed = false;
      const capacity = () => [2, reduced ? 1 : 4, 0];
      workspace(root, {
        party: i => { guests = i + 1; confirmed = false; },
        access: i => { preference = i; confirmed = false; },
        ...Object.fromEntries(times.map((_, i) => [`slot${i}`, () => { slot = i; confirmed = false; }])),
        capacity: () => { reduced = !reduced; confirmed = false; },
        confirm: () => { confirmed = !confirmed && capacity()[slot] >= guests; }
      }, () => {
        const remaining = capacity();
        const valid = remaining[slot] >= guests;
        const alternative = remaining.findIndex(seats => seats >= guests);
        const time = `${times[slot]} to ${ends[slot]}`;
        const receipt = `${time} · ${counts[guests - 1]} · $${guests * 45}`;
        const choices = panel(label('June 12 · Studio B') +
          '<h3>Light &amp; form</h3>' + note('90 minute workshop · $45 per guest') +
          actions(field('party', 'Party size', counts, guests - 1), field('access', 'Seating request', access, preference)) +
          label('Choose a session') + actions(...times.map((t, i) => {
            const n = remaining[i] - (confirmed && slot === i ? guests : 0);
            return button(`slot${i}`, `${t} · ${n ? n + (n === 1 ? ' seat' : ' seats') : 'Full'}`, slot === i);
          })));
        const details = panel(label(confirmed ? 'Booking confirmation · B12' : 'Reservation review') +
          row('Session', time) + row('Seating', access[preference]) +
          row(`${guests} × $45`, `$${guests * 45}`) +
          (confirmed ? note('Sample confirmation only. No payment taken.') : note('Check availability again before confirming.')), true);
        return {
          body: grid(choices, panel(details +
            actions(button('confirm', confirmed ? 'Edit booking' : 'Confirm example', valid ? 'main' : 'off'),
              button('capacity', reduced ? 'Restore 1 pm seats' : 'Simulate 3 seats taken at 1 pm', reduced)))),
          message: confirmed ? `Staff roster · B12 · ${receipt} · ${access[preference]}. Editing releases the seats.`
            : valid ? `Available for the full party. ${receipt}.`
            : alternative === -1 ? 'No session fits your group. Restore the 1 pm seats or change the party size.'
            : `${times[slot]} cannot fit ${counts[guests - 1]}. Choose ${times[alternative]} to keep everyone together.`
        };
      });
    }
  };

  const shots = [
    ['threshold', 'Room', 'A meeting room traced in wireframe'],
    ['19', 'Signal', 'White and gold lines converging'],
    ['14', 'Team', 'Colleagues crossing a yellow floor']
  ];
  function frames(lengths) {
    let elapsed = 0;
    return '<div class="lp-frames">' + shots.map(([src, name, alt], i) => {
      const from = elapsed;
      if (lengths) elapsed += lengths[i];
      return `<figure><img src="assets/${src}.jpg" alt="${alt}" width="1600" height="900" loading="lazy" decoding="async">
        <figcaption>${name}${lengths ? ` · ${from} to ${elapsed}s` : ''}</figcaption></figure>`;
    }).join('') + '</div>';
  }
  const duration = lengths => lengths.reduce((sum, n) => sum + n, 0);
  const timeline = (name, lengths) => row(name, duration(lengths) + ' s') +
    track(lengths.map((n, i) => [n, [slate, gold, mint][i]]), 16);
  const baseline = [4, 3, 5];
  const story = {
    title: 'Production timeline',
    summary: 'Compare cuts and protect the closing shot while editing to time.',
    preview: `<svg class="lp-signal" viewBox="0 0 340 132" aria-hidden="true" focusable="false">
      <g font-family="system-ui, sans-serif" font-size="13" fill="#f6f7fa">
        <text x="7" y="16" font-weight="650">Sequence review</text>
        <text x="333" y="16" text-anchor="end" font-family="monospace" font-size="12" fill="#ff907a">+2 S OVER</text>
        <image href="assets/threshold.jpg" x="7" y="24" width="105" height="53" preserveAspectRatio="xMidYMid slice"/>
        <image href="assets/19.jpg" x="117" y="24" width="105" height="53" preserveAspectRatio="xMidYMid slice"/>
        <image href="assets/14.jpg" x="227" y="24" width="106" height="53" preserveAspectRatio="xMidYMid slice"/>
        <rect x="117" y="24" width="105" height="53" stroke="#ffd600" stroke-width="1.5" fill="none"/>
        <text x="7" y="98">A</text><text x="7" y="122">B</text>
        <g fill="#374452"><rect x="29" y="86" width="264" height="14" rx="2"/><rect x="29" y="110" width="264" height="14" rx="2"/></g>
        <g fill="#b9c5cf"><rect x="29" y="86" width="74" height="14" rx="2"/><rect x="29" y="110" width="74" height="14" rx="2"/></g>
        <rect x="105" y="86" width="54" height="14" rx="2" fill="#ffd600"/>
        <rect x="161" y="86" width="94" height="14" rx="2" fill="#78e4bf"/>
        <g class="lp-pop"><rect x="105" y="110" width="92" height="14" rx="2" fill="#ffd600"/>
          <rect x="199" y="110" width="94" height="14" rx="2" fill="#78e4bf"/></g>
        <path class="lp-draw lp-late" pathLength="1" d="M160 22V129" stroke="#f6f7fa" stroke-width="1.5"/>
        <path class="lp-blink" d="M155 21H165L160 29Z" fill="#f6f7fa"/>
        <text x="333" y="98" text-anchor="end">12 s</text><text x="333" y="122" text-anchor="end" fill="#ff907a">14 s</text>
      </g>
    </svg>`,
    mount(root) {
      const lengths = [4, 5, 5];
      let decision = 'Pending';
      const reasons = ['Meet the runtime', 'Adjust the pace', 'Preserve the closing shot'];
      let reason = 0;
      const valid = () => duration(lengths) === 12 && lengths[2] === 5;
      workspace(root, {
        signal: i => { lengths[1] = i + 1; decision = 'Pending'; },
        team: i => { lengths[2] = i + 3; decision = 'Pending'; },
        reason: i => { reason = i; decision = 'Pending'; },
        approve: () => { if (valid()) decision = 'Approved'; },
        reject: () => { decision = 'Rejected'; },
        reopen: () => { decision = 'Pending'; }
      }, () => {
        const delta = duration(lengths) - 12;
        const current = decision === 'Rejected' ? baseline : lengths;
        const options = (start, n) => Array.from({ length: n }, (_, i) => `${i + start} s`);
        const timelinePanel = panel(label('Target · 12 seconds') +
          timeline('Cut A · Original', baseline) + timeline('Cut B · Revision', lengths) +
          note('Each track spans 16 seconds. Gold marks Signal. Green marks Team.'));
        const editor = panel(label('Director review · Cut B') +
          actions(field('signal', 'Signal', options(1, 6), lengths[1] - 1),
            field('team', 'Team', options(3, 4), lengths[2] - 3),
            field('reason', 'Revision reason', reasons, reason)) +
          note('Keep Team at 5 seconds. Changes reopen review.') +
          actions(...(decision === 'Pending' ? [button('approve', 'Approve cut B', valid() ? 'main' : 'off'), button('reject', 'Keep cut A')] : [button('reopen', 'Reopen review')])));
        return {
          body: label(decision === 'Rejected' ? 'Cut A · Shot list' : 'Cut B · Shot list') +
            frames(current) + grid(timelinePanel, editor),
          message: decision === 'Rejected' ? 'Director kept cut A. The original shot list remains in place.'
            : decision === 'Approved' ? `Director approved cut B · 12 seconds. Revision reason · ${reasons[reason]}.`
            : lengths[2] !== 5 ? 'The closing shot must last 5 seconds, even if the total reaches 12.'
            : delta ? `${Math.abs(delta)} s ${delta > 0 ? 'over' : 'under'} the brief. Adjust Signal to reach 12 seconds.`
            : 'Timing matches the brief. The director still needs to approve the revision.'
        };
      });
    }
  };

  Object.assign(globalThis.LEOPortfolio ||= {}, { dispatch, knowledge, booking, story });
})();
