(function () {
  'use strict';

  const row = (label, value, tone = '') => `<div class="lp-row"><span>${label}</span><b class="${tone}">${value}</b></div>`;
  const stats = entries => `<div class="lp-stats">${entries.map(([label, value]) => `<div><small>${label}</small><strong>${value}</strong></div>`).join('')}</div>`;
  const panel = (label, content) => `<section class="lp-panel"><small class="lp-label">${label}</small>${content}</section>`;
  const grid = (left, right) => `<div class="lp-grid">${left}${right}</div>`;
  const button = (action, label, selected = false, disabled = false) =>
    `<button type="button" data-op="${action}" aria-pressed="${selected}"${selected ? ' class="lp-primary"' : ''}${disabled ? ' disabled' : ''}>${label}</button>`;
  const actions = (...items) => `<div class="lp-actions">${items.join('')}</div>`;
  const status = text => `<div class="lp-output" role="status">${text}</div>`;
  const note = text => `<p class="lp-note">${text}</p>`;
  const wrapper = (body, label) => `<svg ${label ? 'role="img" aria-label="' + label + '"' : 'class="lp-signal" aria-hidden="true" focusable="false"'} viewBox="0 0 340 132">${body}</svg>`;
  const color = { gold: '#ffd600', mint: '#78e4bf', coral: '#ff907a', white: '#f6f7fa', dim: '#b9c5cf', panel: '#171e26', border: '#374452' };
  const box = (x, y, w, h, stroke = color.border) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="4" fill="${color.panel}" stroke="${stroke}"/>`;
  const txt = (x, y, value, options = '') => `<text x="${x}" y="${y}" ${options.includes('fill="') ? '' : 'fill="' + color.white + '"'} ${options.includes('font-size="') ? '' : 'font-size="12"'} ${options}>${value}</text>`;

  function connect(root, render, operate) {
    root.addEventListener('click', event => {
      const control = event.target.closest('button[data-op]');
      if (!control || !root.contains(control) || control.disabled) return;
      const action = control.dataset.op;
      const keyboard = event.detail === 0;
      operate(action);
      render();
      if (keyboard) {
        const matching = [...root.querySelectorAll('button[data-op]')].find(item => item.dataset.op === action && !item.disabled);
        (matching || root.querySelector('button[data-op]:not(:disabled)'))?.focus({ preventScroll: true });
      }
    });
    render();
  }

  // The longitude-based points and travel intervals are illustrative planning assumptions.
  const stops = [
    { code: 'LA', name: 'Los Angeles', x: 50, y: 51, date: 3, venue: 'Arena' },
    { code: 'NY', name: 'New York', x: 94, y: 45, date: 7, venue: 'Theatre' },
    { code: 'LDN', name: 'London', x: 170, y: 32, date: 10, venue: 'Arena' },
    { code: 'PAR', name: 'Paris', x: 174, y: 39, date: 12, venue: 'Arena' }
  ];
  const transitDays = [0, 2, 2, 1];
  const stageDays = venue => venue === 'Arena' ? 2 : 1;
  const days = n => n + (n === 1 ? ' day' : ' days');
  const tourGap = (route, index) => index === 0 ? route[0].date - stageDays(route[0].venue) :
    route[index].date - route[index - 1].date - transitDays[index] - stageDays(route[index].venue);

  function tourMap(route, selected, expanded = false) {
    const land = '<path d="M16 26L39 18 65 12 87 23 106 24 117 35 105 43 91 46 88 55 76 61 70 75 58 72 45 58 29 55 21 45Z M84 68L101 71 112 86 108 100 99 116 92 108 88 90Z M157 24L179 18 198 23 207 21 232 12 259 20 281 24 320 34 308 49 287 51 264 62 252 53 236 56 218 45 194 48 184 41 163 43Z M161 49L184 45 202 57 192 80 179 95 170 82 159 68Z M276 85L298 79 320 91 317 104 292 107 276 100Z" fill="#26333f" stroke="#374452" stroke-width=".7"/>';
    const line = route.slice(1).map((stop, i) => {
      const previous = route[i];
      const tone = tourGap(route, i + 1) < 0 ? color.coral : color.gold;
      return `<path d="M${previous.x} ${previous.y}Q${(previous.x + stop.x) / 2} ${Math.min(previous.y, stop.y) - (Math.abs(stop.x - previous.x) > 10 ? 24 : 8)} ${stop.x} ${stop.y}" fill="none" stroke="${tone}" stroke-width="1.6" pathLength="1" class="lp-draw"/>`;
    }).join('');
    const cities = route.map((stop, i) => `<circle cx="${stop.x}" cy="${stop.y}" r="${i === selected ? 6 : 3}" fill="${i === selected ? color.gold : color.mint}" ${i === selected ? 'class="lp-blink"' : ''}/>`).join('');
    const labelX = [24, 92, 151, 180];
    const labelY = [67, 62, 25, 55];
    const labels = route.map((stop, i) => txt(labelX[i], labelY[i], stop.code, 'font-family="monospace" font-size="11.5"')).join('');
    const detail = expanded ? '' : box(214, 73, 120, 51, color.coral) + txt(224, 90, 'LOAD-IN ALERT', 'font-family="monospace" fill="#ff907a" font-size="11.5"') + txt(224, 114, '2 tight stops', 'font-size="18" font-weight="700"');
    return wrapper(land + line + cities + labels + detail, expanded ? 'Tour route across Los Angeles, New York, London and Paris' : null);
  }

  const routing = {
    title: 'World Tour Architect',
    summary: 'Fit travel and stage setup between international shows.',
    preview: tourMap(stops, 2),
    mount(root) {
      const route = stops.map(stop => ({ ...stop }));
      let selected = 2;
      const firstDate = () => (route[selected - 1]?.date ?? 0) + 1;
      const lastDate = () => (route[selected + 1]?.date ?? 32) - 1;
      let message = 'London and Paris need more crew setup time.';
      function render() {
        const stop = route[selected];
        const gap = tourGap(route, selected);
        const risky = route.filter((_, index) => tourGap(route, index) < 0).length;
        const bufferText = gap < 0 ? days(-gap) + ' short' : gap ? days(gap) + ' spare' : 'On time';
        root.innerHTML =
          stats([['Concerts', route.length], ['Alerts', risky], ['Stop', stop.code]]) +
          panel('World tour · July', tourMap(route, selected, true) +
            actions(...route.map((item, index) => button('city-' + index, item.name, selected === index)))) +
          grid(panel('Selected concert · ' + stop.name,
            row('Show date', 'July ' + stop.date) +
            actions(button('earlier', 'One day earlier', false, stop.date <= firstDate()), button('later', 'One day later', false, stop.date >= lastDate())) +
            row('Venue', stop.venue) +
            actions(button('theatre', 'Theatre', stop.venue === 'Theatre'), button('arena', 'Arena', stop.venue === 'Arena'))),
          panel('Crew plan', row('Transit', selected ? days(transitDays[selected]) : 'Local') +
            row('Load-in', days(stageDays(stop.venue))) +
            row('Time available', days(selected ? stop.date - route[selected - 1].date : stop.date)) +
            row('Crew buffer', bufferText, gap < 0 ? 'lp-bad' : 'lp-good') +
            note('Allow one day for a theatre load-in and two for an arena.'))) +
          panel('Production itinerary', route.map((item, index) => {
            const buffer = tourGap(route, index);
            return row('July ' + item.date + ' · ' + item.code + ' · ' + item.venue, buffer < 0 ? 'Short ' + Math.abs(buffer) + 'd' : 'Ready +' + buffer + 'd', buffer < 0 ? 'lp-bad' : 'lp-good');
          }).join('')) + status(message);
      }
      connect(root, render, action => {
        if (action.startsWith('city-')) {
          selected = Number(action.slice(5));
        } else if (action === 'earlier' && route[selected].date > firstDate()) {
          route[selected].date -= 1;
        } else if (action === 'later' && route[selected].date < lastDate()) {
          route[selected].date += 1;
        } else if (action === 'theatre' || action === 'arena') {
          route[selected].venue = action === 'theatre' ? 'Theatre' : 'Arena';
        }
        const gap = tourGap(route, selected);
        const nextGap = selected < route.length - 1 ? tourGap(route, selected + 1) : 0;
        message = route[selected].name + ' · ' + (gap < 0 ? 'Allow another ' + days(-gap) + ' for setup.' : 'Production ready.' ) +
          (nextGap < 0 ? ' The next stop needs another ' + days(-nextGap) + '.' : '');
      });
    }
  };

  const assetNames = ['Equities', 'Bonds', 'Real assets', 'Cash'];
  const allocations = {
    balanced: [45, 30, 15, 10],
    growth: [65, 15, 15, 5],
    defensive: [20, 40, 15, 25]
  };
  const shocks = {
    contraction: { name: 'Demand contraction', changes: [-24, 5, -7, 0] },
    inflation: { name: 'Inflation shock', changes: [-10, -12, 8, 0] },
    recovery: { name: 'Recovery rally', changes: [18, -3, 6, 0] },
    liquidity: { name: 'Liquidity shock', changes: [-16, -6, -14, 0] }
  };
  const stress = (weights, changes) => weights.map((weight, index) => weight * changes[index] / 100);
  const signed = value => (value > 0 ? '+' : '') + value.toFixed(2) + '%';
  function stressChart(values, expanded = false) {
    const baseline = 190;
    const scale = 6.5;
    const labels = ['EQ', 'FI', 'RA', 'CA'];
    const bars = values.map((value, i) => {
      const y = 24 + 26 * i;
      const end = baseline + value * scale;
      const fill = value < 0 ? color.coral : color.mint;
      return txt(8, y + 12, labels[i], 'font-family="monospace"') +
        `<rect x="${Math.min(baseline, end)}" y="${y}" width="${Math.max(1, Math.abs(value * scale))}" height="15" rx="2" fill="${fill}" class="lp-pop"/>` +
        txt(value < 0 ? Math.min(baseline, end) - 7 : end + 7, y + 12, signed(value), `text-anchor="${value < 0 ? 'end' : 'start'}" fill="${fill}" font-family="monospace" font-size="11.5"`);
    }).join('');
    const total = values.reduce((sum, value) => sum + value, 0);
    const header = txt(8, 13, 'WEIGHTED SCENARIO CONTRIBUTION', 'font-size="11.5" fill="#b9c5cf" font-family="monospace"');
    return wrapper(header + `<line x1="${baseline}" y1="19" x2="${baseline}" y2="122" stroke="#b9c5cf" stroke-dasharray="3 3"/>` + bars,
      expanded ? 'Weighted contribution to modeled return ' + signed(total) : null);
  }
  const initialStress = stress(allocations.balanced, shocks.contraction.changes);
  const dashboard = {
    title: 'Portfolio Stress Lab',
    summary: 'See how a market shock affects each asset class.',
    preview: wrapper(box(4, 6, 82, 120) + txt(13, 23, 'STRESS', 'font-size="11.5" fill="#b9c5cf" font-family="monospace"') +
      txt(11, 52, signed(initialStress.reduce((a, b) => a + b)), 'font-size="17" fill="#ff907a" font-weight="700"') +
      txt(13, 72, 'BALANCED', 'font-size="11.5" fill="#b9c5cf" font-family="monospace"') +
      txt(13, 114, 'Scenario', 'font-size="12" fill="#b9c5cf"') +
      box(94, 6, 242, 120) +
      '<g stroke="#374452"><line x1="276" y1="16" x2="276" y2="116" stroke-dasharray="3 3"/></g>' +
      initialStress.map((value, i) => {
        const y = 23 + i * 24;
        const end = 276 + value * 7.3;
        return txt(105, y + 12, ['EQ', 'FI', 'RA', 'CA'][i], 'font-family="monospace"') +
          `<rect x="${Math.min(276, end)}" y="${y}" width="${Math.max(1, Math.abs(value * 7.3))}" height="14" rx="2" fill="${value < 0 ? color.coral : color.mint}" class="lp-pop"/>` +
          txt(value < 0 ? Math.min(276, end) - 5 : end + 5, y + 11, signed(value), `font-size="11.5" text-anchor="${value < 0 ? 'end' : 'start'}"`);
      }).join('')),
    mount(root) {
      let allocation = 'balanced';
      let scenario = 'contraction';
      let message = 'Demand contraction · Balanced allocation. Change the scenario or the mix.';
      const results = () => stress(allocations[allocation], shocks[scenario].changes);
      function render() {
        const weights = allocations[allocation];
        const values = results();
        const total = values.reduce((sum, value) => sum + value, 0);
        const largest = values.reduce((index, value, i) => Math.abs(value) > Math.abs(values[index]) ? i : index, 0);
        root.innerHTML =
          stats([['Return', signed(total)], ['Main driver', assetNames[largest]], ['Weight total', weights.reduce((sum, value) => sum + value, 0) + '%']]) +
          grid(panel('Exposure mix', actions(...Object.keys(allocations).map(key => button('allocation-' + key, key[0].toUpperCase() + key.slice(1), allocation === key))) +
            weights.map((value, i) => row(assetNames[i], value + '%')).join('')),
          panel('Stress scenario', actions(...Object.entries(shocks).map(([key, value]) => button('scenario-' + key, value.name, scenario === key))) +
            shocks[scenario].changes.map((value, i) => row(assetNames[i] + ' shock', signed(value), value < 0 ? 'lp-bad' : 'lp-good')).join(''))) +
          panel('Return by asset class',
            stressChart(values, true) +
            values.map((value, i) => row(assetNames[i], signed(value), value < 0 ? 'lp-bad' : 'lp-good')).join('') +
            note('Each bar shows the asset weight times its assumed return. This simulation uses fictional market moves.')) +
          status(message);
      }
      connect(root, render, action => {
        if (action.startsWith('allocation-') && allocations[action.slice(11)]) allocation = action.slice(11);
        if (action.startsWith('scenario-') && shocks[action.slice(9)]) scenario = action.slice(9);
        const total = results().reduce((sum, value) => sum + value, 0);
        message = shocks[scenario].name + ' · ' + allocation + ' allocation: modeled return ' + signed(total) + '.';
      });
    }
  };

  const actors = [
    { name: 'Mara Voss', code: 'MV', pace: 'Measured', physical: 'Restrained', notes: 'Holds silence after a difficult line.' },
    { name: 'Elias Park', code: 'EP', pace: 'Quick', physical: 'Open', notes: 'Shifts emphasis with each new cue.' },
    { name: 'Leona Vale', code: 'LV', pace: 'Steady', physical: 'Precise', notes: 'Maintains clear eyeline through a pause.' },
    { name: 'Theo Reid', code: 'TR', pace: 'Variable', physical: 'Energetic', notes: 'Responds physically to a partner’s movement.' }
  ];
  const scenes = [
    { name: 'The reunion', note: 'Two siblings meet after years apart. A long pause precedes recognition.' },
    { name: 'The confession', note: 'One character reveals a secret. The other listens and interrupts with a question.' },
    { name: 'The farewell', note: 'Two characters end a conversation before leaving in opposite directions.' }
  ];
  function castingGraphic(a, b, label) {
    // The cue strip belongs to the selected audition, not the role column.
    const beats = {
      MV: [1,4,8,13,6,2,1,1,1,1,1,3,8,16,18,9,4,1],
      EP: [4,8,15,11,5,8,13,6,12,16,6,1,9,18,8,11,4,1],
      LV: [1,6,12,8,5,1,6,12,8,5,1,6,12,8,5,1,6,12],
      TR: [6,16,11,1,1,4,7,10,11,16,3,1,1,14,10,7,5,2]
    };
    const trace = [a, b].map((actor, side) => {
      const bars = beats[actor.code].map((height, i) =>
        'M' + (16 + 172 * side + i * 8) + ' ' + (73 - height) + 'v' + 2 * height
      ).join('');
      return `<path d="${bars}" stroke="${side ? color.mint : color.gold}" stroke-width="3.5" stroke-linecap="round" class="lp-pop"/>`;
    }).join('');
    return wrapper(box(4, 6, 160, 120) + box(176, 6, 160, 120) +
      txt(15, 23, 'AUDITION A', 'fill="#b9c5cf" font-family="monospace"') +
      txt(187, 23, 'AUDITION B', 'fill="#b9c5cf" font-family="monospace"') +
      txt(15, 43, a.name, 'font-weight="700" font-size="16"') +
      txt(187, 43, b.name, 'font-weight="700" font-size="16"') +
      txt(15, 112, a.pace + ' · ' + a.physical, 'font-size="11.5"') +
      txt(187, 112, b.pace + ' · ' + b.physical, 'font-size="11.5"') + trace +
      '<circle cx="170" cy="80" r="5" fill="#ffd600" class="lp-blink"/>',
      label);
  }
  const caseDesk = {
    title: 'Casting Studio',
    summary: 'Compare auditions and shortlist pairs for a scene.',
    preview: castingGraphic(actors[0], actors[1]),
    mount(root) {
      let scene = 0;
      let left = 0;
      let right = 1;
      const shortlist = new Map();
      let message = 'Compare the two auditions for the reunion.';
      const key = () => scene + ':' + left + ':' + right;
      function render() {
        const a = actors[left], b = actors[right];
        root.innerHTML = panel('Scene brief', '<h3>' + scenes[scene].name + '</h3>' + note(scenes[scene].note) +
          actions(...scenes.map((item, index) => button('scene-' + index, item.name, scene === index)))) +
          panel('Screen test · Delivery and pauses', castingGraphic(a, b, 'Abstract cue traces for ' + a.name + ' and ' + b.name) +
            grid(panel('Performer A', actions(...actors.map((actor, index) => button('left-' + index, actor.name, index === left, index === right))) +
              row('Delivery', a.pace) + row('Movement', a.physical) + note(a.notes)),
            panel('Performer B', actions(...actors.map((actor, index) => button('right-' + index, actor.name, index === right, index === left))) +
              row('Delivery', b.pace) + row('Movement', b.physical) + note(b.notes)))) +
          panel('Director shortlist · ' + scenes[scene].name,
            actions(button('swap', 'Swap roles'), button('shortlist', shortlist.has(key()) ? 'Pair shortlisted' : 'Shortlist this pair', shortlist.has(key()), shortlist.has(key()))) +
            [...shortlist.entries()].filter(([id]) => Number(id.split(':')[0]) === scene).map(([id, pairing]) => row(pairing, 'Shortlisted', 'lp-good') +
              actions(button('remove-' + id, 'Remove ' + pairing))).join('') +
            note('Select a scene to see the pairs you saved for it.')) + status(message);
      }
      connect(root, render, action => {
        if (action.startsWith('scene-')) scene = Number(action.slice(6));
        else if (action.startsWith('left-') && Number(action.slice(5)) !== right) left = Number(action.slice(5));
        else if (action.startsWith('right-') && Number(action.slice(6)) !== left) right = Number(action.slice(6));
        else if (action === 'swap') [left, right] = [right, left];
        else if (action === 'shortlist') {
          shortlist.set(key(), actors[left].name + ' / ' + actors[right].name);
          message = 'Pair shortlisted for ' + scenes[scene].name + '.';
          return;
        } else if (action.startsWith('remove-')) {
          shortlist.delete(action.slice(7));
          message = 'Pair removed from shortlist.';
          return;
        }
        message = scenes[scene].name + ': comparing ' + actors[left].name + ' and ' + actors[right].name + '.';
      });
    }
  };

  const models = ['Ari', 'Liv', 'Noor'];
  const looks = [
    { id: 'L01', name: 'Obsidian', model: 'Ari', change: 40, shape: 'coat', tone: '#9eabb9' },
    { id: 'L02', name: 'Sculpture', model: 'Liv', change: 55, shape: 'dress', tone: '#d9b57c' },
    { id: 'L03', name: 'Liquid silver', model: 'Ari', change: 110, shape: 'gown', tone: '#b8c5d5' },
    { id: 'L04', name: 'Silhouette', model: 'Noor', change: 60, shape: 'suit', tone: '#c395ad' },
    { id: 'L05', name: 'Finale', model: 'Liv', change: 95, shape: 'train', tone: '#dfc37a' }
  ];
  // Technical flats retain the same cut and seam lines as looks move.
  const flats = {
    coat: ['M16 4H24L25 7 33 10 39 34 34 36 28 19 27 26 32 57H8L13 26 12 19 6 36 1 34 7 10 15 7Z',
      'M16 4L20 20 24 4M15 7L11 13 16 13 14 16 22 24V57M25 7L29 13 24 13 26 16 22 20M13 24H27V27H13ZM12 35L17 32M28 35L23 32'],
    dress: ['M12 6L23 14 30 4 34 7 26 23Q39 29 36 40L31 46 27 49 14 49 7 45Q1 30 14 23L9 12Z',
      'M12 7L24 19 33 7M10 12L26 23 14 23 28 13M14 23Q3 38 13 48M19 23Q14 32 15 49M24 23Q34 36 28 48M8 43Q20 47 33 42'],
    gown: ['M13 5L15 4Q18 14 29 11L25 24Q30 29 27 40Q25 51 37 60Q22 64 3 60Q15 51 13 40Q10 30 15 24Z',
      'M15 6Q19 16 28 12L15 24 25 21 14 28Q23 25 26 28M14 31L26 28M26 30Q22 44 12 61M17 48L18 61M24 41Q22 53 27 61'],
    suit: ['M14 6Q20 11 26 6L34 9 39 32 34 33 28 18 27 23 31 57 21 59 20 32 18 59 8 57 13 23 12 18 6 33 1 32 6 9Z',
      'M14 6L21 22 26 6M13 7L10 12 15 13 14 16 21 22 28 14 25 13 30 11 27 7M12 28L21 24 28 28M16 29L14 56M24 29L26 57'],
    train: ['M11 10L15 6Q20 11 25 6L29 10 25 22Q30 27 31 39Q32 51 40 59Q20 65 0 59Q8 51 9 39Q10 27 15 22Z',
      'M12 10L25 22 15 22 28 10M16 24L6 60M18 24L13 61M20 24V62M22 24L27 61M24 24L34 60M10 37Q20 41 30 37']
  };
  function quickChange(order, interval, index) {
    const previous = order.slice(0, index).map(item => item.model).lastIndexOf(order[index].model);
    if (previous < 0) return null;
    return (index - previous) * interval - 20 - order[index].change;
  }
  function runwayGraphic(order, interval, selected, label) {
    const body = order.map((item, i) => {
      const x = 5 + i * 67;
      const [cut, seams] = flats[item.shape];
      const gap = quickChange(order, interval, i);
      const stroke = gap !== null && gap < 0 ? color.coral : i === selected ? color.gold : color.border;
      return box(x, 10, 61, 112, stroke) +
        txt(x + 8, 26, item.id, 'font-family="monospace" fill="#b9c5cf"') +
        `<g transform="translate(${x + 10} 30)" stroke-linejoin="round" stroke-width=".75"><path d="${cut}" fill="${item.tone}" stroke="#f6f7fa"/><path d="${seams}" stroke="#273142" fill="none" class="lp-draw" pathLength="1"/></g>` +
        txt(x + 8, 111, item.model, `font-size="12" fill="${stroke === color.coral ? color.coral : color.white}"`) +
        (gap !== null && gap < 0 ? `<circle cx="${x + 51}" cy="22" r="4" fill="#ff907a" class="lp-blink"/>` : '');
    }).join('');
    return wrapper(body, label);
  }

  const files = {
    title: 'Runway Director',
    summary: 'Reorder looks and spot impossible backstage changes.',
    preview: runwayGraphic(looks, 60, 2),
    mount(root) {
      let order = looks.map(item => ({ ...item }));
      let selected = 2;
      let interval = 60;
      function render() {
        const look = order[selected];
        const conflicts = order.flatMap((item, i) => {
          const remaining = quickChange(order, interval, i);
          return remaining < 0 ? [item.id + ' · ' + item.model + ' needs ' + Math.abs(remaining) + ' more seconds for ' + item.name + '.'] : [];
        });
        const message = conflicts.join(' ') || 'All dressing intervals are clear.';
        const gap = quickChange(order, interval, selected);
        const minutes = (order.length - 1) * interval / 60;
        root.innerHTML =
          stats([['Looks', order.length], ['Conflicts', conflicts.length], ['Run time', minutes.toFixed(1) + ' min']]) +
          panel('Run of show · Couture', runwayGraphic(order, interval, selected, 'Five garment silhouettes in current runway order') +
            actions(...order.map((item, i) => button('look-' + i, item.name, selected === i)))) +
          grid(panel('Selected look · ' + look.name,
            row('Model', look.model) +
            actions(...models.map(model => button('model-' + model, model, look.model === model))) +
            actions(button('up', 'Move earlier', false, selected === 0), button('down', 'Move later', false, selected === order.length - 1))),
          panel('Show cadence',
            row('Time between looks', interval + ' sec') +
            actions(...[45, 60, 75].map(value => button('interval-' + value, value + ' sec', interval === value))) +
            row('Dressing requirement', look.change + ' sec') +
            row('Selected dressing buffer', gap === null ? 'Pre-dressed' : (gap < 0 ? 'Short ' + Math.abs(gap) : 'Spare ' + gap) + ' sec', gap < 0 ? 'lp-bad' : 'lp-good') +
            note('Allow 20 seconds for the model to return backstage. The next assigned look needs its full dressing allowance.'))) +
          panel('Backstage run sheet', order.map((item, i) => {
            const gap = quickChange(order, interval, i);
            const elapsed = i * interval;
            const timestamp = String(Math.floor(elapsed / 60)).padStart(2, '0') + ':' + String(elapsed % 60).padStart(2, '0');
            return row(timestamp + ' · ' + item.name + ' · ' + item.model, gap === null ? 'Pre-dressed' : gap < 0 ? 'Short ' + Math.abs(gap) + ' sec' : '+' + gap + ' sec', gap < 0 ? 'lp-bad' : 'lp-good');
          }).join('')) + status(message);
      }
      connect(root, render, action => {
        if (action.startsWith('look-')) selected = Number(action.slice(5));
        else if (action.startsWith('model-') && models.includes(action.slice(6))) order[selected].model = action.slice(6);
        else if (action.startsWith('interval-') && [45, 60, 75].includes(Number(action.slice(9)))) interval = Number(action.slice(9));
        else if ((action === 'up' && selected > 0) || (action === 'down' && selected < order.length - 1)) {
          const next = selected + (action === 'up' ? -1 : 1);
          [order[next], order[selected]] = [order[selected], order[next]];
          selected = next;
        }
      });
    }
  };

  Object.assign(globalThis.LEOPortfolio ||= {}, { dashboard, case: caseDesk, files, routing });
}());
