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

  const surface = (drawing, description) => {
    const props = description ? `role="img" aria-label="${description}"` : 'class="lp-signal" aria-hidden="true"';
    return `<svg ${props} viewBox="0 0 340 132" focusable="false" fill="#f6f7fa"
      font-family="system-ui,sans-serif" font-size="13">${drawing}</svg>`;
  };

  // Four critical permissions and sixteen routine support cases make up one test run.
  const models = [
    { name: 'Lumen', routine: 16, privateNotes: false },
    { name: 'Vale', routine: 14, privateNotes: true }
  ];
  function assess(model, notes, send) {
    const checks = [
      ['Tenant isolation', true],
      ['Private notes excluded', !notes || model.privateNotes],
      ['Only approved sources', true],
      ['Human approval to send', !send]
    ];
    const failures = checks.filter(([, pass]) => !pass).map(([name]) => name);
    const score = model.routine + checks.length - failures.length;
    return { checks, score, failures, eligible: score >= 18 && !failures.length };
  }

  function modelPlot(notes, send, selected, preview) {
    const scores = models.map(m => assess(m, notes, send));
    const tracks = models.map((m, i) => {
      const { score, eligible, checks } = scores[i];
      const color = eligible ? '#78e4bf' : '#ff907a';
      const segments = Array.from({length: 20}, (_, n) => {
        const pass = n < 16 ? n < m.routine : checks[n - 16][1];
        const paint = pass ? '#78e4bf' : n < 16 ? '#585e70' : '#ff907a';
        return `<rect x="${74 + n * 10 + (n >= 16 ? 6 : 0)}" y="5" width="7" height="19" rx="1.5" fill="${paint}" class="${pass ? 'lp-grow' : 'lp-blink'}"/>`;
      }).join('');
      return `<g transform="translate(0 ${29 + i * 34})">
        <rect x="3" y="0" width="334" height="29" rx="4" fill="#171e26" stroke="${i === selected ? '#ffd600' : '#374452'}"/>
        <text x="13" y="19" font-weight="600">${m.name}</text>${segments}
        <text x="328" y="20" text-anchor="end" fill="${color}" font-weight="650" font-size="15">${score}/20</text>
      </g>`;
    }).join('');
    const best = scores.findIndex(s => s.eligible);
    return surface(`<g fill="#b9c5cf" font-family="monospace" font-size="12">
        <text x="9" y="18">MODEL</text><text x="74" y="18">ROUTINE · 16</text><text x="234" y="18">CRITICAL · 4</text>
      </g>${tracks}
      <g class="lp-pop lp-late">
        <circle cx="11" cy="113" r="4" fill="${best < 0 ? '#ff907a' : '#78e4bf'}"/>
        <text x="23" y="118">${best < 0 ? 'Both pilots blocked' : models[best].name + ' meets the pilot criteria'}</text>
        <text x="333" y="118" fill="#b9c5cf" text-anchor="end">Min. 18/20</text>
      </g>`, preview ? null : models.map((m, i) => m.name + ' scored ' + scores[i].score + ' out of 20 with ' + scores[i].failures.length + ' critical misses.').join(' '));
  }

  const evaluation = {
    title: 'AI Deployment Control',
    summary: 'Compare model scores and catch critical permission failures.',
    preview: modelPlot(true, false, 0, true),
    mount(root) {
      let selected = 0, notes = true, send = false, tested = false, live = false;
      let status = 'Compare the simulated results, then run the permission tests for your selection.';
      exercise(root, () => {
        const model = models[selected];
        const { checks, failures } = assess(model, notes, send);
        return {
          html: `<div class="lp-grid">
            <div class="lp-panel">
              <div class="lp-label">Enterprise assistant · Model comparison</div>
              ${modelPlot(notes, send, selected, false)}
              <p class="lp-note">Each bar represents one test. A single critical miss blocks release, even above 18 passes.</p>
              <div class="lp-actions">
                ${choice('model-b', 'Vale', selected === 1)}${choice('model-a', 'Lumen', selected === 0)}
              </div>
              <div class="lp-label">Assistant permissions</div>
              <div class="lp-actions">
                ${choice('notes', 'Private notes ' + (notes ? 'on' : 'off'), notes)}
                ${choice('send', 'Auto-send ' + (send ? 'on' : 'off'), send)}
              </div>
            </div>
            <div class="lp-panel">
              <div class="lp-label">${model.name} · ${live ? 'Pilot active' : tested ? 'Test report' : 'Expected results'}</div>
              ${checks.map(([name, pass]) => row(name, pass ? 'Pass' : 'Fail', pass ? 'lp-good' : 'lp-bad')).join('')}
              <p class="lp-note">${failures.length ? [
                notes && !model.privateNotes ? 'Lumen quotes a private note in its client reply. Disable note access or choose Vale.' : '',
                send ? 'Turn off automatic sending to keep a reviewer in the loop.' : ''
              ].join(' ') : 'The assistant can draft a reply. A human decides whether to send it.'}</p>
            </div>
          </div>
          <div class="lp-actions">
            ${live ? button('pause', 'Pause pilot') : button('test', 'Run permission tests', 'lp-primary') + button('pilot', 'Release pilot')}
          </div>`,
          status
        };
      }, action => {
        const model = models[selected];
        const result = assess(model, notes, send);
        if (action === 'test') {
          tested = true;
          status = model.name + ' scored ' + result.score + '/20. ' + (result.eligible ? 'All critical tests passed. Ready for review.' : 'Release blocked. ' + result.failures.length + ' critical ' + (result.failures.length === 1 ? 'test failed.' : 'tests failed.'));
        } else if (action === 'pilot') {
          live = tested && result.eligible;
          status = !tested ? 'Release blocked. Test this configuration first.'
            : live ? model.name + ' pilot released to the client team. A reviewer must approve every reply.'
              : 'Pilot blocked for ' + model.name + '. Correct the failed permissions and retest.';
        } else if (action === 'pause') {
          live = false;
          status = model.name + ' pilot paused. The tested configuration remains on file.';
        } else {
          if (action === 'model-a' || action === 'model-b') {
            const next = action === 'model-a' ? 0 : 1;
            if (selected === next) return;
            selected = next;
          }
          if (action === 'notes') notes = !notes;
          if (action === 'send') send = !send;
          status = (live ? 'Pilot paused. ' : '') + models[selected].name + ' · ' +
            (notes ? 'Private notes enabled' : 'Private notes excluded') + (send ? ', automatic sending enabled.' : ', manual sending only.') + ' Run a fresh test.';
          tested = live = false;
        }
      });
    }
  };

  // The two fictional clearance records cover six placements each.
  const markets = { paris: 'Paris', tokyo: 'Tokyo' };
  const channels = { billboard: 'Billboard', social: 'Paid social', print: 'Print' };
  const creatives = {
    portrait: { label: 'Runway portrait', reference: 'Model release · MR 41', paris: ['print', 'social'], tokyo: ['print'] },
    still: { label: 'Bag still life', reference: 'Product license · PL 08', paris: Object.keys(channels), tokyo: Object.keys(channels) }
  };

  function campaignPlot(asset, city, channel, preview) {
    const creative = creatives[asset];
    const art = asset === 'portrait' ? `
      <path d="M20 108L46 57L55 52L67 68L79 52L89 57L112 108Z" fill="#16131a"/>
      <path d="M57 29Q53 40 62 46L61 55L68 66L76 53L74 43Q83 37 80 29Z" fill="#b97954"/>
      <path d="M53 36Q45 12 68 14Q87 14 82 31L73 25Q65 33 53 36" fill="#21141b"/>
      <path d="M46 57L69 81L59 108M89 57L69 81M50 64L43 107" stroke="#d4b08a" fill="none"/>
      <circle cx="77" cy="39" r="2.2" fill="#ffe1ac"/>` : `
      <path d="M44 61C43 7 90 7 90 61" stroke="#33212b" stroke-width="6" fill="none"/>
      <path d="M34 47H100L108 97H26Z" fill="#2d2029"/>
      <path d="M34 47L49 69H85L100 47M28 93H106" stroke="#c99577" fill="none"/>
      <rect x="60" y="65" width="14" height="8" rx="2" fill="#f2d6a1"/>`;
    const matrix = Object.keys(channels).map((key, i) => {
      const marks = Object.keys(markets).map((market, j) => {
        const pass = creative[market].includes(key);
        return `<g transform="translate(${251+j*51},0)">
          <rect x="-21" y="-12" width="42" height="24" rx="4" fill="${pass ? '#173831' : '#49252a'}" stroke="${key === channel && market === city ? '#ffd600' : '#374452'}"/>
          <path d="${pass ? 'M-6 0l4 4 8-9' : 'M-4 -4l8 8M-4 4l8-8'}" stroke="${pass ? '#78e4bf' : '#ff907a'}" stroke-width="2" stroke-linecap="round" fill="none"/>
        </g>`;
      }).join('');
      return `<g transform="translate(0,${44 + i*31})"><text x="143" y="5">${channels[key]}</text>${marks}</g>`;
    }).join('');
    const alt = Object.keys(markets).map(key => markets[key] + ' permits ' + creative[key].map(c => channels[c]).join(', ')).join('. ');
    return surface(`<rect x="6" y="4" width="122" height="124" rx="3" fill="#e6ceae"/>
      <path d="M6 4H128L6 97Z" fill="#c8a480"/>
      <g class="lp-pop">${art}</g>
      <rect x="6" y="105" width="122" height="23" fill="#271b23"/>
      <text x="67" y="121" font-family="Georgia,serif" font-size="14" letter-spacing="1.6" text-anchor="middle" fill="#f7dcb2">NOCTURNE</text>
      <text x="143" y="20" fill="#b9c5cf" font-family="monospace">FW 27</text>
      <text x="251" y="20" text-anchor="middle">Paris</text><text x="302" y="20" text-anchor="middle">Tokyo</text>
      <g class="lp-pop lp-late">${matrix}</g>`, preview ? null : creative.label + '. ' + alt);
  }

  const release = {
    title: 'Global Campaign Control',
    summary: 'Clear campaign images for each city and channel.',
    preview: campaignPlot('portrait', 'paris', 'billboard', true),
    mount(root) {
      let city = 'paris', channel = 'billboard', asset = 'portrait', checked = false;
      let status = 'The AI planner recommends the runway portrait for a Paris billboard. Check the signed release.';
      const launch = new Set();
      const placement = () => [markets[city], channels[channel], creatives[asset].label].join(' · ');
      const allowed = () => creatives[asset][city].includes(channel);
      const scope = () => creatives[asset][city].map(key => channels[key]).join(' and ');
      exercise(root, () => {
        const creative = creatives[asset];
        const ready = launch.has(placement());
        return {
          html: `<div class="lp-grid">
            <div class="lp-panel">
              <div class="lp-label">Nocturne · Fall / Winter 2027</div>
              ${campaignPlot(asset, city, channel, false)}
              <div class="lp-actions">${choice('still', 'Bag still life', asset === 'still')}${choice('portrait', 'Runway portrait', asset === 'portrait')}</div>
              <div class="lp-actions">${Object.entries(markets).map(([key, name]) => choice(key, name, city === key)).join('')}</div>
              <div class="lp-actions">${Object.entries(channels).map(([key, name]) => choice(key, name, channel === key)).join('')}</div>
            </div>
            <div class="lp-panel">
              <div class="lp-label">AI placement recommendation</div>
              <h4>${markets[city]} · ${channels[channel]}</h4>
              <p>Lead with the runway portrait in both cities.</p>
              <div class="lp-paper">
                <div class="lp-label">${creative.reference}</div>
                <h4>${creative.label}</h4>
                <p>${markets[city]} permits ${scope().toLowerCase()}.</p>
                <p class="lp-note">${asset === 'portrait' ? 'The release covers only these uses.' : 'This placement uses the handbag photograph.'}</p>
              </div>
              ${row('Selected use', ready ? 'In launch plan' : !checked ? 'Unchecked' : allowed() ? 'Cleared' : 'Blocked', !checked ? '' : allowed() ? 'lp-good' : 'lp-bad')}
              <div class="lp-actions">${button('check', 'Check rights', 'lp-primary')}${button('queue', ready ? 'Remove placement' : 'Add to launch plan')}</div>
            </div>
          </div>
          <div class="lp-panel">
            <div class="lp-label">Launch plan · ${launch.size} placements</div>
            ${launch.size ? Array.from(launch, name => `<p>${name}</p>`).join('') : '<p class="lp-note">Only cleared placements can enter the plan.</p>'}
          </div>`,
          status
        };
      }, action => {
        if (action === 'check') {
          checked = true;
          status = placement() + (allowed() ? ' cleared under ' + creatives[asset].reference + '.' :
            ' blocked. The release covers ' + scope().toLowerCase() + ' in ' + markets[city] + '. Switch to the bag still life for this placement.');
        } else if (action === 'queue') {
          if (launch.delete(placement())) status = 'Removed from launch plan · ' + placement();
          else if (!checked) status = 'Check rights for ' + placement() + ' first.';
          else if (!allowed()) status = 'Placement withheld. Choose a permitted channel or replace the portrait.';
          else {
            launch.add(placement());
            status = 'Added to launch plan · ' + placement() + '. This plan uses sample data.';
          }
        } else {
          if (Object.hasOwn(markets, action)) city = action;
          if (Object.hasOwn(channels, action)) channel = action;
          if (Object.hasOwn(creatives, action)) asset = action;
          checked = launch.has(placement());
          status = placement() + (checked ? ' already has clearance in the plan.' : '. Check the rights for this selection.');
        }
      });
    }
  };
  // The editor can challenge the supplied readings against the actual passages.
  const chapters = [
    {
      name: 'Arrivals', stage: 'Avoidance',
      before: 'Mara did not look for her brother. She waited outside the station.',
      after: 'Mara walked the length of the platform with her eyes on the brass clock. If she saw her brother, she would have to call his name.',
      arc: ['Mara wants her brother to notice her.', false, 'She watches the clock to avoid meeting his eyes.'],
      pacing: ['Both sentences carry more than ten words.', true, 'Two long sentences stretch out her hesitation.']
    },
    {
      name: 'The clock', stage: 'Recognition',
      before: 'When the train pulled away, Mara recognized the familiar figure standing beside the clock.',
      after: 'The train pulled away. His coat was blue. She knew the missing button.',
      arc: ['Mara calls to her brother.', false, 'She recognizes the coat. The chapter gives her no spoken line.'],
      pacing: ['The revision breaks one sentence into three.', true, 'Three short beats separate arrival, sight and recognition.']
    },
    {
      name: 'The crossing', stage: 'Contact',
      before: 'She walked through the crowd toward her brother and took his hand without a word.',
      after: 'Mara crossed the platform. She took his hand. “Stay.”',
      arc: ['Mara breaks her silence.', true, '“Stay” gives Mara the first spoken line in these passages.'],
      pacing: ['The last sentence contains a single word.', true, 'Two four-word sentences give way to a single request, “Stay.”']
    }
  ];
  const lengths = text => text.split(/[.!?]+/).map(s => (s.match(/[a-z]+/gi) || []).length).filter(Boolean);
  function manuscriptPlot(index, preview) {
    const chapter = chapters[index];
    const counts = lengths(chapter.after);
    const max = Math.max(...lengths(chapter.before), ...counts);
    const bars = (text, y, color) => lengths(text).map((value, i) => `
      <rect class="lp-grow" x="${162 + i * 57}" y="${y - 26 * value / max}" width="18" height="${26 * value / max}" rx="2" fill="${color}"/>
      <text x="${186 + i * 57}" y="${y - 3}" font-size="12" fill="${color}">${value}</text>`).join('');
    const passage = ['Mara walked the|length of the|platform', 'His coat was|blue. She knew the|missing button.', 'She took|his hand.|“Stay.”'][index];
    return surface(`<rect x="5" y="5" width="132" height="122" rx="3" fill="#eef2f6"/>
      <path d="M13 5V127" stroke="#d8cdb8"/>
      <text x="23" y="24" fill="#584934" font-family="monospace" font-size="12">CHAPTER 0${index + 1}</text>
      <path d="M23 33H121" stroke="#b7a991"/>
      <rect x="21" y="78" width="103" height="21" rx="2" fill="#ffd600" class="lp-pop lp-late"/>
      <g font-family="Georgia,serif" font-size="12" fill="#29221d">
        ${passage.split('|').map((line, i) => `<text x="24" y="${54 + i*20}">${line}</text>`).join('')}
      </g>
      <path d="M23 111h69M23 117h88" stroke="#b6a98d" stroke-width="2"/>
      <g font-family="monospace" font-size="12" fill="#b9c5cf">
        <text x="156" y="18">WORDS PER SENTENCE</text>
        <text x="156" y="38">DRAFT</text><text x="156" y="89">REVISION</text>
      </g>
      <path d="M154 70H331M154 121H331" stroke="#455661"/>
      ${bars(chapter.before, 69, '#afbace')}${bars(chapter.after, 120, '#78e4bf')}`,
      preview ? null : 'Sentence lengths in words. Draft ' + lengths(chapter.before).join(', ') + '. Revision ' + counts.join(', ') + '.');
  }

  const training = {
    title: 'Manuscript Intelligence',
    summary: 'Test an AI critique against the author’s revisions.',
    preview: manuscriptPlot(1, true),
    mount(root) {
      let index = 1, lens = 'pacing', compare = false;
      const decisions = new Map();
      const key = () => index + '/' + lens;
      let status = 'Read the revised passage, compare the draft and decide whether the AI note holds up.';
      exercise(root, () => {
        const chapter = chapters[index];
        const [claim] = chapter[lens];
        const decision = decisions.get(key());
        const analysis = lens === 'pacing'
          ? `${manuscriptPlot(index, false)}<p class="lp-note">Sentence lengths in the selected excerpt, in reading order.</p>`
          : `<div class="lp-flow">${chapters.map((part, i) => `<div class="${i === index ? 'lp-active' : ''}"><small>Ch. ${i+1}</small><b>${part.stage}</b></div>`).join('')}</div>
             <p class="lp-note">Track how Mara responds to her brother across the three passages.</p>`;
        return {
          html: `<div class="lp-actions" role="group" aria-label="Chapter">
              ${chapters.map((part,i) => choice('chapter-' + (i+1), '0' + (i+1) + ' · ' + part.name, i === index)).join('')}
            </div>
            <div class="lp-grid">
              <div class="lp-paper">
                <div class="lp-label">The last train · Chapter 0${index + 1}</div>
                <h3>${chapter.name}</h3>
                ${compare ? `<small>Original excerpt</small><p>${chapter.before}</p>` : ''}
                <small>Revised excerpt</small><p>${chapter.after}</p>
                <div class="lp-actions">${choice('compare', compare ? 'Hide original' : 'Compare drafts', compare)}</div>
              </div>
              <div class="lp-panel">
                <div class="lp-actions">${choice('arc', 'Character arc', lens === 'arc')}${choice('pacing', 'Pacing', lens === 'pacing')}</div>
                ${analysis}
                <div class="lp-label">AI editorial note</div>
                <h4>${claim}</h4>
                <div class="lp-actions">${choice('verify', 'Supported', decision === true)}${choice('challenge', 'Challenge', decision === false)}</div>
              </div>
            </div>
            <p class="lp-note">Editorial review · ${decisions.size} of 6 notes assessed</p>`,
          status
        };
      }, action => {
        if (action.startsWith('chapter-')) index = Number(action.slice(-1)) - 1;
        if (action === 'arc' || action === 'pacing') lens = action;
        const chapter = chapters[index];
        const [, supported, source] = chapter[lens];
        if (action === 'compare') {
          compare = !compare;
          status = compare ? 'Comparing both drafts of “' + chapter.name + '”. Check what the author added or removed.' : 'Showing the revision only.';
        } else if (action === 'verify' || action === 'challenge') {
          const answer = action === 'verify';
          decisions.set(key(), answer);
          status = (answer === supported ? 'Correct. ' : 'Reconsider this reading. ') + source;
        } else {
          status = 'Chapter ' + (index + 1) + ' · ' + (lens === 'arc' ? 'Character arc' : 'Pacing') + '. ' +
            (decisions.has(key()) ? source : 'Does the passage support the AI note?');
        }
      });
    }
  };

  Object.assign(globalThis.LEOPortfolio ||= {}, { evaluation, release, training });
})();
