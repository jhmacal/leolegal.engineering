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

  const gold = '#ffd600', mint = '#78e4bf', red = '#ff907a', blue = '#8dc7ff';
  const white = '#f6f7fa', muted = '#b9c5cf', edge = '#374452', dark = '#0b1015';
  const text = (x, y, value, color = white, size = 13, anchor = 'start', weight = 500) =>
    `<text x="${x}" y="${y}" fill="${color}" font-size="${size}" font-weight="${weight}" text-anchor="${anchor}">${value}</text>`;
  const rect = (x, y, w, h, fill, r = 3, stroke = 'none') =>
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" stroke="${stroke}"/>`;
  const circle = (x, y, r, fill, motion = '') =>
    `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" class="${motion}"/>`;
  const trace = (path, color, motion = '', weight = 1.5) =>
    `<path d="${path}" pathLength="1" stroke="${color}" stroke-width="${weight}" stroke-linecap="round" fill="none" class="${motion}"/>`;
  const preview = art => `<svg class="lp-signal" viewBox="0 0 340 132" aria-hidden="true" focusable="false">
    <g font-family="system-ui, sans-serif">${art}</g></svg>`;
  const visual = (height, alt, art) => `<svg role="img" aria-label="${alt}" viewBox="0 0 340 ${height}">
    <g font-family="system-ui, sans-serif">${art}</g></svg>`;
  const stats = pairs => `<div class="lp-stats">${pairs.map(([name, value]) =>
    `<div><small>${name}</small><strong>${value}</strong></div>`).join('')}</div>`;
  const sum = values => values.reduce((a, b) => a + b, 0);

  // Each region owns its normal share. Only a reroute may use another region's spare capacity.
  const regions = ['East', 'Central', 'West'];
  const shares = [450, 350, 200];
  const capacity = [600, 550, 450];
  const demand = sum(shares);
  function network(online, loads, limits) {
    const served = sum(loads);
    const routes = regions.map((region, i) => {
      const y = 21 + 45 * i;
      const color = !online[i] ? red : loads[i] > shares[i] ? gold : mint;
      const path = `M88 66H110C129 66 127 ${y} 145 ${y}H171`;
      return trace(path, edge, '', 3) +
        (online[i] ? trace(path, color, 'lp-draw', 2.2) + circle(154, y, 3.6, color, 'lp-blink')
          : trace(`M146 ${y - 5}l10 10m-10 0l10-10`, red, '', 2)) +
        rect(172, y - 18, 162, 36, '#171e26', 5, color) +
        text(182, y + 1, region, white, 13, 'start', 650) +
        text(323, y + 1, online[i] ? `${loads[i]} / ${limits[i]}` : 'Offline', color, 13, 'end') +
        rect(182, y + 7, 141, 4, edge, 2) + rect(182, y + 7, 141 * loads[i] / limits[i], 4, color, 2);
    }).join('');
    return routes + rect(5, 37, 84, 58, '#171e26', 6, edge) +
      text(47, 56, 'SERVED', muted, 12, 'middle') +
      text(47, 82, Math.round(100 * served / demand) + '%', served === demand ? mint : red, 21, 'middle', 700) +
      circle(89, 66, 4, gold);
  }
  const dispatch = {
    title: 'Cloud Infrastructure Simulator',
    summary: 'Simulate an outage and reroute traffic across regions.',
    preview: preview(network([false, true, true], [0, 550, 450], capacity)),
    mount(root) {
      const online = [true, true, true];
      let balanced = false, surge = false;
      function toggle(i) {
        online[i] = !online[i];
        balanced = false;
      }
      workspace(root, {
        east: () => toggle(0),
        central: () => toggle(1),
        west: () => toggle(2),
        reroute: () => { balanced = !balanced; },
        surge: () => { surge = !surge; }
      }, () => {
        const limits = capacity.map(n => n + (surge ? 250 : 0));
        const loads = shares.map((n, i) => online[i] ? n : 0);
        const missing = demand - sum(loads);
        let lost = missing;
        if (balanced) {
          loads.forEach((load, i) => {
            if (!online[i]) return;
            const diverted = Math.min(lost, limits[i] - load);
            loads[i] += diverted;
            lost -= diverted;
          });
        }
        const down = regions.filter((_, i) => !online[i]);
        const topology = panel(label('Traffic router · 1,000 requests per second') +
          visual(132, 'Regional traffic and capacity in requests per second. ' +
            regions.map((r, i) => r + (online[i] ? ` ${loads[i]} of ${limits[i]}` : ' offline')).join(', '),
            network(online, loads, limits)) +
          stats([['Dropped per second', lost], ['Rerouted per second', missing - lost]]) +
          note('Each link shows the requests served and the regional limit. Gold links carry diverted traffic.'));
        const controls = panel(label('Region availability') +
          '<h3>Test a regional outage</h3>' +
          note('Switch off East. Try a second outage to test the remaining capacity.') +
          actions(...regions.map((r, i) => button(r.toLowerCase(), `${r} · ${online[i] ? 'On' : 'Off'}`, online[i]))) +
          row('Available capacity', sum(limits.filter((_, i) => online[i])) + ' / s') +
          actions(button('reroute', balanced ? 'Undo reroute' : 'Reroute traffic', missing && down.length < 3 ? 'main' : 'off'),
            button('surge', surge ? 'Release reserves' : 'Add 250 per region', down.length < 3 ? surge : 'off')) +
          note('A change to the network resets the route. Reserves increase capacity in each active region.'));
        const advice = !down.length ? 'All three regions are online.' : down.length === 3 ? 'Bring one region back online.'
          : !balanced ? 'Reroute the displaced traffic.' : lost ? surge ? 'Restore a region to cover the shortfall.' : 'Activate reserves or restore a region.'
          : 'The remaining regions cover the load.';
        return {
          body: grid(topology, controls),
          message: `${demand - lost} of ${demand} requests served per second. ${missing - lost} rerouted. ${surge ? 'Reserves active. ' : ''}${advice}`
        };
      });
    }
  };

  const knowledge = {
    title: 'International Rights Desk',
    summary: 'Check a novel’s rights by language, format and territory.',
    preview: preview(
      rect(8, 7, 91, 117, '#d8e4eb', 3) + rect(13, 7, 2, 117, '#8c9ba4', 0) +
      '<g fill="#232c37" font-family="Georgia, serif" font-size="17"><text x="23" y="31">The Glass</text><text x="23" y="50">Orchard</text></g>' +
      circle(56, 89, 24, '#26393d') + circle(57, 82, 12, '#f1b14e') +
      trace('M20 110L42 83L54 100L75 73L93 110', '#859a87', 'lp-draw', 3) +
      text(116, 21, 'PRINT  /  ENGLISH', muted, 12) + text(330, 21, '3 MARKETS', gold, 12, 'end') +
      ['Canada', 'United States', 'Ireland'].map((name, i) => {
        const y = 33 + i * 32;
        return rect(116, y, 216, 27, '#171e26', 4, edge) +
          circle(128, y + 13, 3, i === 1 ? red : mint, i === 1 ? 'lp-blink' : '') + text(139, y + 18, name) +
          `<g class="lp-pop lp-late">${text(321, y + 18, i === 1 ? 'Exclusive' : 'Available', i === 1 ? red : mint, 12, 'end')}</g>`;
      }).join('')),
    mount(root) {
      const markets = ['Canada', 'United States', 'Ireland', 'United Kingdom', 'France', 'Spain'];
      const formats = ['Print', 'Ebook', 'Audio'];
      const languages = ['English', 'French', 'Spanish'];
      // Synthetic, mutually exclusive grants for the sample novel.
      const grants = [
        ['Print', 'English', [1, 3], 'North House', 2029],
        ['Print', 'French', [0, 4], 'River Press', 2028],
        ['Ebook', 'Spanish', [1, 5], 'Luna Books', 2030],
        ['Audio', 'English', [0, 2, 3], 'Oak Audio', 2029],
        ['Audio', 'French', [4], 'Studio Iris', 2028]
      ];
      let format = 0, language = 0, selected = new Set([0, 1, 2]), excluded = [], assembled = false;
      const grantFor = i => grants.find(([f, l, ids]) => formats[format] === f && languages[language] === l && ids.includes(i));
      const conflicts = () => [...selected].filter(grantFor);
      function revise() {
        assembled = false;
        excluded = [];
      }
      workspace(root, {
        format: i => { format = i; revise(); },
        language: i => { language = i; revise(); },
        ...Object.fromEntries(markets.map((_, i) => [`market${i}`, () => {
          if (selected.has(i)) selected.delete(i); else selected.add(i);
          revise();
        }])),
        resolve: () => {
          if (excluded.length) { excluded.forEach(i => selected.add(i)); excluded = []; }
          else { excluded = conflicts(); excluded.forEach(i => selected.delete(i)); }
          assembled = false;
        },
        assemble: () => { assembled = !assembled && selected.size > 0 && !conflicts().length; }
      }, () => {
        const blocked = conflicts();
        const edition = `${languages[language]} · ${formats[format]}`;
        const territories = markets.filter((_, i) => selected.has(i)).join(', ');
        const offer = panel(label('Fiction · Translation and edition rights') +
          '<h3>The Glass Orchard</h3>' +
          actions(field('format', 'Format', formats, format), field('language', 'Language', languages, language)) +
          label('Requested territories') + actions(...markets.map((m, i) => button(`market${i}`, m, selected.has(i)))) +
          actions(button('resolve', excluded.length ? 'Undo exclusions' : 'Exclude overlaps', blocked.length || excluded.length ? '' : 'off'),
            button('assemble', assembled ? 'Edit package' : 'Assemble package', selected.size && !blocked.length ? 'main' : 'off')));
        const record = panel(label(assembled ? 'Negotiation brief' : 'Rights ledger · Exclusive grants') +
          '<h3>' + edition + '</h3>' + (selected.size ? markets.map((m, i) => {
            if (!selected.has(i)) return '';
            const grant = grantFor(i);
            return row(m, grant ? `<mark>${grant[3]}</mark> · through ${grant[4]}` : '<ins>Available</ins>');
          }).join('') : '<p>Select at least one territory.</p>') +
          (excluded.length ? note('Excluded · ' + excluded.map(i => markets[i]).join(', ')) : '') +
          (assembled ? '<p>Scope covers only the listed edition and territories. The agent will negotiate term and exclusivity.</p>'
            : note('Check existing grants before sharing the brief with an editor.')), true);
        const result = assembled ? 'Negotiation package ready.' : blocked.length ? 'Overlapping grants in ' + blocked.map(i => markets[i]).join(', ') + '.'
          : selected.size ? 'Ready to assemble.' : 'Select a territory.';
        return { body: grid(offer, record), message: `${edition} · ${territories || 'No territories'}. ${result}` };
      });
    }
  };

  const two = n => String(n).padStart(2, '0');
  const duration = seconds => two(Math.floor(seconds / 60)) + ':' + two(seconds % 60);
  function airtime(elapsed) {
    const time = 20 * 3600 + 52 * 60 + elapsed;
    return two(Math.floor(time / 3600)) + ':' + duration(time % 3600);
  }
  const hardOut = 480;
  const weatherDeadline = 240;
  function rundown(over, early, short) {
    const lineup = [
      ['Interview', 180 + over, red], ['Arts', 60, blue], ['Weather', 90, mint],
      ['Field report', short ? 75 : 120, gold], ['Credits', 30, muted]
    ];
    if (early) [lineup[1], lineup[2]] = [lineup[2], lineup[1]];
    let elapsed = 0;
    return lineup.map(([name, length, color]) => {
      const start = elapsed;
      elapsed += length;
      return {name, length, color, start, end: elapsed};
    });
  }
  function rundownArt(items) {
    // Keep the out marker fixed when the running order or total changes.
    const scale = 323 / 525;
    const outX = 8 + hardOut * scale;
    const late = items[items.length - 1].end > hardOut;
    return text(8, 17, '20:52', muted, 12) + text(outX, 17, '21:00 OUT', late ? red : mint, 12, 'end', 650) +
      items.map(({start, color, length}) =>
        rect(8 + start * scale, 26, length * scale - 2, 17, color, 2)).join('') +
      trace(`M${outX} 20v30`, white, 'lp-draw', 2);
  }
  const booking = {
    title: 'Live Broadcast Control',
    summary: 'Reorder a live show to hit the network cutoff after an overrun.',
    preview: preview(
      rect(7, 6, 89, 26, '#452529', 4) + circle(20, 19, 4, red, 'lp-blink') +
      text(30, 24, 'ON AIR', red, 13, 'start', 750) + text(108, 24, 'Studio 02', muted) +
      text(331, 25, '+00:45', red, 22, 'end', 700) +
      text(8, 54, 'Interview', white, 14, 'start', 650) + text(117, 54, '03:45', muted) +
      trace('M166 49H325', edge, '', 5) + trace('M166 49H269', red, 'lp-draw', 5) +
      '<g class="lp-pop lp-late">' + text(8, 75, 'Up next', muted) +
      text(117, 75, 'Weather', mint, 14, 'start', 650) + text(330, 75, '20:55:45', mint, 13, 'end') +
      '</g><g transform="translate(0 81)">' + rundownArt(rundown(45, true, false)) + '</g>'),
    mount(root) {
      let over = 0, early = false, short = false, cued = false;
      function state() {
        const items = rundown(over, early, short);
        const delta = items[items.length - 1].end - hardOut;
        const weatherStart = items.find(item => item.name === 'Weather').start;
        const late = Math.max(0, weatherStart - weatherDeadline);
        return {items, delta, late, ready: delta === 0 && late === 0};
      }
      workspace(root, {
        overrun: () => { over = over ? 0 : 45; cued = false; },
        weather: () => { early = !early; cued = false; },
        shorten: () => { short = !short; cued = false; },
        cue: () => { cued = !cued && state().ready; }
      }, () => {
        const {items, delta, late, ready} = state();
        const end = airtime(hardOut + delta);
        const balance = delta === 0 ? 'On time' : duration(Math.abs(delta)) + (delta > 0 ? ' over' : ' short');
        const sequence = panel(label('Studio 02 · Evening rundown') +
          visual(52, `Scheduled finish ${end}. Network cutoff at 21:00.`, rundownArt(items)) +
          items.map(({name, start, length}, i) => row(
            `${airtime(start)} · ${name}${i === 1 ? ' · Next' : ''}`, duration(length),
            i === 0 ? 'lp-bad' : i === 1 ? 'lp-good' : '')).join(''));
        const desk = panel(label('Control room · Network handoff') +
          stats([['Projected finish', end], ['To hard out', balance]]) +
          note('Weather must start by 20:56. Keep the full credits and finish at 21:00.') +
          actions(button('overrun', over ? 'Undo overrun' : 'Interview runs 45 s over', over ? true : 'main')) +
          actions(button('weather', early ? 'Put arts first' : 'Move weather up'),
            button('shorten', short ? 'Restore full report' : 'Trim report by 45 s')) +
          row('Weather window', late ? `${late} s late` : 'Met', late ? 'lp-bad' : 'lp-good') +
          actions(button('cue', cued ? 'Cancel cue' : 'Cue next segment', ready ? 'main' : 'off')));
        const instruction = late ? 'Move weather ahead of arts.' : delta > 0 ? 'Use the shorter field report.'
          : delta < 0 ? 'Restore the full report to close the gap.' : cued ? 'Producer cue ready.' : 'Ready for the producer cue.';
        return {
          body: grid(sequence, desk),
          message: `Next · ${items[1].name} at ${airtime(items[1].start)}. ${balance} at ${end}. ${instruction}`
        };
      });
    }
  };

  // The insert sits between a five second wide shot and the first line of dialogue.
  // Audio, subtitles and effects keep independent cue times until the editor relinks them.
  const cues = [
    {name: 'Dialogue', code: 'A1', offset: 0, length: 6, color: mint},
    {name: 'Captions', code: 'CC', offset: 0.5, length: 3.5, color: blue},
    {name: 'Light FX', code: 'FX', offset: 5, length: 1, color: '#d4a8fb'}
  ];
  function sequenceArt(insert, starts) {
    const cut = 5 + insert;
    const scale = 16;
    const x = t => 36 + scale * t;
    const pictures = [[0, 5, 'Wide', muted], [5, insert, 'B', gold], [cut, 6, 'Close', blue], [cut + 6, 3, 'Out', muted]];
    return [0, 3, 6, 9, 12, 15, 18].map(t =>
      text(x(t), 12, t + 's', muted, 12, 'middle') + trace(`M${x(t)} 17v107`, edge, '', 1)).join('') +
      text(7, 37, 'V1', white, 13) +
      pictures.filter(([, n]) => n).map(([start, n, name, color]) =>
        rect(x(start), 20, n * scale - 2, 25, color) +
        text(x(start + n / 2) - 1, 37, name, dark, 12, 'middle', 700)).join('') +
      cues.map(({code, color, length, offset}, i) => {
        const y = 52 + i * 26;
        const target = cut + offset;
        const drift = target !== starts[i];
        const px = x(starts[i]);
        const wave = Array.from({length: 29}, (_, j) => {
          const v = 2 + Math.abs(Math.sin(j * 1.71) * Math.cos(j * .34)) * 6;
          return `M${px + 5 + j * 3} ${y + 9 - v}v${2 * v}`;
        }).join('');
        return text(7, y + 14, code, color, 13) +
          (drift ? rect(x(target), y, length * scale, 18, 'none', 2, red) : '') +
          rect(px, y, length * scale, 18, color) +
          (i === 0 ? trace(wave, dark, '', 1.6) : i === 1 ? text(px + 28, y + 13, 'Line 1', dark, 12, 'middle', 650) : '') +
          (drift ? text(328, y + 14, `${starts[i] > target ? '+' : ''}${starts[i] - target}s`, red, 13, 'end', 600) : '');
      }).join('') +
      trace(`M${x(cut)} 16v111`, white, 'lp-draw', 1.5) + circle(x(cut), 18, 3, white, 'lp-blink');
  }
  const originalCues = cues.map(cue => 9 + cue.offset);
  const story = {
    title: 'Final Cut Intelligence',
    summary: 'Trim a shot and realign dialogue, captions and effects.',
    preview: preview(sequenceArt(2, originalCues)),
    mount(root) {
      let insert = 4;
      const starts = originalCues.slice();
      const target = i => 5 + insert + cues[i].offset;
      const align = i => { starts[i] = target(i); };
      workspace(root, {
        trim: () => { if (insert > 1) insert--; },
        remove: () => { insert = 0; },
        restore: () => { insert = 4; },
        ...Object.fromEntries(cues.map((_, i) => [`align${i}`, () => align(i)])),
        sync: () => { cues.forEach((_, i) => align(i)); }
      }, () => {
        const offsets = starts.map((n, i) => n - target(i));
        const drifting = offsets.filter(Boolean).length;
        const cut = 5 + insert;
        const editor = panel(label('Scene 08 · Picture edit') +
          visual(132, `Insert B lasts ${insert} seconds. Close shot starts at ${cut} seconds. ${drifting} tracks need alignment.`,
            sequenceArt(insert, starts)) +
          note('The white line marks the close shot. Red outlines show where cues belong.') +
          actions(button('trim', 'Trim B by 1 s', insert > 1 ? 'main' : 'off'),
            button('remove', 'Remove B', insert ? '' : 'off'), button('restore', 'Restore B', insert === 4 ? 'off' : '')) +
          row('Insert B', insert ? `${insert} s` : 'Removed') + row('Running time', duration(14 + insert)));
        const review = panel(label('Track inspector') +
          '<h3>' + (drifting ? `${drifting} of 3 off cue` : 'All tracks in sync') + '</h3>' +
          cues.map(({name}, i) => {
            const seconds = Math.abs(offsets[i]);
            const error = seconds ? seconds + (offsets[i] > 0 ? ' s late' : ' s early') : 'In sync';
            return row(`${name} · ${starts[i]} s`, error, seconds ? 'lp-bad' : 'lp-good');
          }).join('') +
          note(`Dialogue starts at ${cut} s, the first caption follows at ${cut + 0.5} s and the light cue lands at ${cut + 5} s.`) +
          actions(...cues.map(({code}, i) => button(`align${i}`, 'Align ' + code, offsets[i] ? '' : 'off'))) +
          actions(button('sync', 'Sync all tracks', drifting ? 'main' : 'off')));
        return {
          body: grid(editor, review),
          message: `${14 + insert} s cut. ${drifting ? 'Off cue · ' + offsets.map((n, i) => n ? cues[i].name : '').filter(Boolean).join(', ') + '.' : 'Dialogue, captions and effects match the picture.'}`
        };
      });
    }
  };

  Object.assign(globalThis.LEOPortfolio ||= {}, { dispatch, knowledge, booking, story });
})();
