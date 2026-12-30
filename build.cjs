'use strict';

const fs = require('node:fs');

const pages = ['index', 'leo', 'capabilities', 'approach', 'contact', 'test'];
const titles = ['Working Intelligence', 'LEO', 'Capabilities', 'Approach', 'Contact', 'Run a test'];
const descriptions = [
  'We build workflows, test AI and train teams to spend less time on repetitive work.',
  'LEO Legal Engineering & Operations helps teams decide which tasks to automate and where a person needs to make the call.',
  'AI evaluation, workflow design, team training and AI governance from LEO.',
  'How LEO observes, builds, tests and hands over practical workflows.',
  'Share one task that takes too much time. Local preview saves a draft on your device.',
  'Try a quick interactive workflow check on matching access requests.'
];

const logo = '<a class="brand" href="index.html" aria-label="LEO home"><img src="assets/leo-logo.png" width="480" height="326" alt="LEO Legal Engineering &amp; Operations"></a>';
const arrow = '<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path d="M4 20 20 4 M4 4H20V20" stroke="currentColor" stroke-width="2" fill="none"/></svg>';
const link = (label, to, style = '') => '<a class="pill' + (style ? ' ' + style : '') + '" href="' + to + '">' + label + arrow + '</a>';
const photo = (n, alt = '') => '<img class="cover" src="assets/' + n + '.jpg" width="1920" height="1080" loading="lazy" alt="' + alt + '">';
const tag = t => '<div class="tag">' + t + '</div>';
const run = link('Run a test', 'test.html');
const cta = '<section class="cta"><h2>Let’s talk about your work.</h2>' + link('Contact', 'contact.html', 'dark') + '</section>';

const offers = [
  ['evaluation', 'AI evaluation', 'We compare AI answers with work your reviewers trust and flag errors that could change a decision.', 'Choose one tool and a set of cases your reviewers know. We compare the answers, track the time spent correcting them and document where the tool failed.', 'A test report, an error log and a recommendation on whether to proceed, revise or stop.'],
  ['workflows', 'Workflow design', 'We build a pilot that handles routine steps and sends exceptions to the right person.', 'Together we map each handoff and identify the decisions your team wants to keep. We build a small pilot, test exceptions and document how to recover when a step fails.', 'A pilot workflow, a map of responsibilities and instructions for running and checking it.'],
  ['training', 'Team training', 'We use practice cases so your team can spot mistakes and check the source.', 'Reviewers work through a sample, compare their decisions and trace disagreements to the source. We repeat the exercise with a fresh case.', 'Practice cases, an answer key and a review checklist your team can reuse.'],
  ['governance', 'AI governance', 'We define what information a tool can use, who approves changes and when to retest.', 'Your team selects a use case. We identify the information it needs, the decisions that require approval and the events that should trigger another test.', 'A record of permitted uses, named decision makers and a retesting plan.']
];

const method = [
  ['Observe', 'We follow one request from start to finish and identify where your team repeats work.'],
  ['Build', 'We turn a repeatable step into a small working prototype. Your team decides where it should stop.'],
  ['Test', 'We introduce a known mistake, trace it to its source and repeat the test after the correction.'],
  ['Hand over', 'Your team gets the workflow, instructions for reviewers and a record of what passed or failed.']
];

const home = `
<section class="hero">
  <video id="heroVideo" class="hero-bg" width="1280" height="720" poster="assets/threshold.jpg" autoplay muted loop playsinline preload="auto" aria-hidden="true">
    <source src="assets/leo-60.mp4" type="video/mp4">
  </video>
  <img id="heroFallback" class="hero-bg" src="assets/threshold.jpg" width="1672" height="941" fetchpriority="high" alt="Colleagues in a meeting room transitioning into wireframe lines as a woman walks past" hidden>
  <div class="hero-scrim" aria-hidden="true"></div>
  <div class="intro">
    ${tag('Legal Engineering &amp; Operations')}
    <h1>Working<br><em>Intelligence</em></h1>
    <p>We build workflows, test AI and train teams to spend less time on repetitive work.</p>
    <div class="actions">
      ${run}
      <button type="button" id="watch" aria-haspopup="dialog"><span class="play" aria-hidden="true"></span>Play film <small>01:00</small></button>
    </div>
  </div>
  <div class="hero-corner">
    <button type="button" id="filmToggle" class="bg-toggle" aria-pressed="true" aria-label="Pause background video">Pause</button>
    <a class="explore" href="#services">Explore ${arrow}</a>
  </div>
</section>
<section class="split light services" id="services">
  <div>
    ${tag('Capabilities')}
    <h2>Where can we help?</h2>
    <p>Start with a tool you need to evaluate, a task you want to automate or a team you want to train.</p>
    ${link('All capabilities', 'capabilities.html', 'dark')}
  </div>
  <div class="links">
    ${offers.map(([id, t]) => '<a href="capabilities.html#' + id + '">' + t + arrow + '</a>').join('')}
  </div>
</section>
<section class="split flush">
  <div class="pic">${photo('09', 'Two colleagues reviewing a screen together')}</div>
  <div class="pad">
    ${tag('Approach')}
    <h2>Start with<br><em>one task.</em></h2>
    <p>We watch your team do the work, build a small test and check the results together.</p>
    ${link('See our approach', 'approach.html', 'white')}
  </div>
</section>
${cta}
<dialog id="film" aria-label="LEO silent film">
  <button type="button" id="closeFilm" aria-label="Close film">Close ×</button>
  <video width="1280" height="720" poster="assets/threshold.jpg" preload="none" controls playsinline muted aria-label="Working Intelligence, silent film, 60 seconds">
    <source src="assets/leo-60.mp4" type="video/mp4">
  </video>
  <div id="after" hidden>
    <button type="button" class="pill" id="replay">Replay ↻</button>
    ${link('Capabilities', 'capabilities.html', 'white')}
    ${link('Approach', 'approach.html', 'white')}
    ${link('Contact', 'contact.html', 'white')}
  </div>
  <p hidden id="error">The film could not load. <a href="assets/leo-60.mp4">Open the video file</a></p>
</dialog>`;

const leo = `
<section class="split flush">
  <div class="pad">
    ${tag('LEO')}
    <h1>Legal<br>Engineering<br><em>&amp; Operations</em></h1>
    <p>We help teams decide which tasks to automate and where a person needs to make the call.</p>
  </div>
  <div class="pic">${photo('03', 'Manhattan skyline at sunset')}</div>
</section>
<section class="light pad">
  ${tag('How we work')}
  <h2>The people closest to the work<br>know where it breaks.</h2>
  <div class="split pair">
    <div class="pic">${photo('28', 'Team members discussing a workflow')}</div>
    <div>
      <p>A reviewer knows which mistakes matter. A team lead knows where requests stall. We use that knowledge to design checks and handoffs your team can put to the test.</p>
      ${link('Explore capabilities', 'capabilities.html', 'dark')}
    </div>
  </div>
</section>
${cta}`;

const capabilities = `
<section class="cap pad">
  <img class="cap-bg" src="assets/19.jpg" width="1920" height="1080" fetchpriority="high" alt="">
  <div class="cap-scrim" aria-hidden="true"></div>
  <div class="cap-inner">
    <h1>Capabilities</h1>
    <p>Choose the part of your work you want to improve.</p>
  </div>
</section>
<section class="light rows">
  ${offers.map(([id, t, short, how, out], i) => `<details id="${id}"><summary><small>0${i + 1}</small><h2>${t}</h2><p>${short}</p><span aria-hidden="true">+</span></summary><div class="more"><p>${how}</p><div><h3>What you get</h3><p>${out}</p>${link('Discuss this work', 'contact.html?topic=' + id, 'dark')}</div></div></details>`).join('')}
</section>
<section id="beyond" class="split flush">
  <div class="pad">
    ${tag('Capabilities')}
    <h2><em>Beyond Legal</em></h2>
    <p>If repetitive work takes time from your team outside legal, tell us where. We can explore the fit together.</p>
    ${link('Start a conversation', 'contact.html?topic=beyond', 'white')}
  </div>
  <div class="pic">${photo('14', 'Operational workspace outside legal')}</div>
</section>
${cta}`;

const approach = `
<section class="yellow pad">
  ${tag('Approach')}
  <h1>How we build.</h1>
</section>
<div class="wide">${photo('09', 'Two colleagues reviewing a screen together')}</div>
<section class="rows">
  ${method.map(([t, p], i) => `<div class="step"><small>0${i + 1}</small><h2>${t}</h2><p>${p}</p></div>`).join('')}
</section>
<section class="try">
  <h3>Try a workflow check</h3>
  ${run}
</section>
${cta}`;

const contact = `
<section class="split flush">
  <div class="contact pad">
    <img class="contact-bg" src="assets/37.jpg" width="1920" height="1080" fetchpriority="high" alt="">
    <div class="contact-scrim" aria-hidden="true"></div>
    <div class="contact-inner">
      ${tag('Contact')}
      <h1>Where does<br><em>work stall?</em></h1>
      <p>Tell us about one task that takes too much time.</p>
    </div>
  </div>
  <form id="brief" class="pad" novalidate>
    <label for="person">Name<input id="person" name="person" autocomplete="name" required maxlength="110"></label>
    <label for="email">Work email<input id="email" type="email" name="email" autocomplete="email" required></label>
    <label for="task">What would you like to change?<textarea id="task" name="task" rows="4" required maxlength="2500"></textarea></label>
    <p class="fine">Leave out confidential details. This preview saves a draft on your device only. Nothing is sent until a live contact route is connected.</p>
    <div class="form-actions">
      <button class="pill" type="submit">Save brief ${arrow}</button>
      <button class="btn-ghost" type="button" id="clearDraft">Clear draft</button>
    </div>
    <output role="status" aria-live="polite"></output>
  </form>
</section>`;

const test = `
<section class="split flush">
  <div class="pic portrait">${photo('13', 'Reviewing records on a workstation')}</div>
  <div class="pad exercise">
    ${tag('Workflow test')}
    <div id="question" aria-live="polite">
      <h1>Two requests.<br><em>One ticket?</em></h1>
      <p>Two people sent requests with the same subject. The system merged them.</p>
    </div>
    <div class="record"><span>Access request</span><strong>A. Rivera</strong></div>
    <div class="record"><span>Access request</span><strong>M. Chen</strong></div>
    <div class="actions" id="choices">
      <button type="button" class="pill" id="split">Keep separate</button>
      <button type="button" class="pill white" id="merge">Merge</button>
    </div>
    <div id="result" tabindex="-1" role="status" aria-live="polite" hidden></div>
    <div class="actions" hidden id="again">
      <button type="button" class="pill" id="reset">Replay</button>
      ${link('Capabilities', 'capabilities.html', 'white')}
    </div>
  </div>
</section>`;

const pagesBody = [home, leo, capabilities, approach, contact, test];

pages.forEach((file, i) => {
  const tab = n => '<a href="' + pages[n] + '.html"' + (n === i ? ' aria-current="page"' : '') + '>' + titles[n] + '</a>';
  const canonical = file === 'index' ? 'https://leolegal.engineering/' : 'https://leolegal.engineering/' + file + '.html';
  const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <meta name="description" content="${descriptions[i]}">
  <meta name="robots" content="noindex,nofollow">
  <meta property="og:title" content="${titles[i]} · LEO Legal Engineering &amp; Operations">
  <meta property="og:description" content="${descriptions[i]}">
  <meta property="og:type" content="website">
  <meta property="og:url" content="${canonical}">
  <meta property="og:image" content="https://leolegal.engineering/assets/threshold.jpg">
  <link rel="canonical" href="${canonical}">
  <link rel="icon" type="image/svg+xml" href="assets/favicon.svg">
  <meta http-equiv="Content-Security-Policy" content="default-src 'self' file:; img-src 'self' file: data:; media-src 'self' file:; connect-src 'none'; form-action 'none'; base-uri 'none'">
  <title>${titles[i]} · Legal Engineering &amp; Operations</title>
  <link rel="stylesheet" href="style.css">
  <script defer src="site.js"></script>
</head>
<body id="top" class="page-${file}">
  <a href="#main" class="skip">Skip to content</a>
  <header>
    ${logo}
    <button type="button" id="toggle" aria-expanded="false" aria-controls="nav"><span class="toggle-label">Menu</span> <i aria-hidden="true"></i></button>
    <nav id="nav" aria-label="Main">
      ${tab(1)}
      <div class="group">${tab(2)}<a class="badge" href="capabilities.html#beyond">Beyond Legal</a></div>
      ${tab(3)}
      ${link('Contact', 'contact.html', i === 4 ? '' : 'white')}
    </nav>
  </header>
  <main id="main">${pagesBody[i]}</main>
  <footer>
    ${logo}
    <span>Turning human expertise into intelligent systems.</span>
    <a href="#top">Back to top ↑</a>
  </footer>
</body>
</html>
`;
  fs.writeFileSync(file + '.html', html);
});

console.log('Built ' + pages.length + ' HTML pages.');
