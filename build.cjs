'use strict';

const fs = require('node:fs');

const arrow = '<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path d="M4 20 20 4 M4 4H20V20" stroke="currentColor" stroke-width="2" fill="none"/></svg>';
const logo = '<a class="brand" href="index.html" aria-label="LEO home"><img src="assets/leo-wordmark.png" width="328" height="125" alt="LEO"></a>';
const link = (label, to, style = '') => '<a class="pill' + (style ? ' ' + style : '') + '" href="' + to + '">' + label + arrow + '</a>';
const photo = (n, alt = '') => '<img class="cover" src="assets/' + n + '.jpg" width="1600" height="900" loading="lazy" decoding="async" alt="' + alt + '">';
const tag = t => '<div class="tag">' + t + '</div>';

const navItems = [
  ['capabilities', 'capabilities.html', 'Capabilities'],
  ['beyond-legal', 'beyond-legal.html', 'Beyond Legal'],
  ['approach', 'approach.html', 'Approach'],
  ['contact', 'contact.html', 'Contact']
];

const contactEndpoint = 'https://formspree.io/f/mzegwben';
const assetVersion = 6;
function csp(page) {
  const destination = page === 'contact' ? contactEndpoint : "'none'";
  return `default-src 'self' file:; img-src 'self' file: data:; media-src 'self' file:; connect-src ${destination}; form-action ${destination}; base-uri 'none'`;
}

const coreCapabilities = [
  {
    id: 'workflows',
    num: '01',
    title: 'Workflow Automation',
    headline: 'Automate repetitive work and connect business systems.',
    short: 'Automate repetitive work and connect business systems.',
    desc: 'Connect the tools your team already uses and simplify how work moves between people and systems.',
    services: ['Process mapping and task routing', 'Document intake and data extraction', 'Business system integrations', 'Approvals, alerts and exception handling'],
    receive: 'A working automation, documented rules and handover instructions.'
  },
  {
    id: 'business-tools',
    num: '02',
    title: 'Custom Business Tools',
    headline: 'Build tailored software, dashboards and internal applications.',
    short: 'Build tailored software, dashboards and internal applications.',
    desc: '', services: [], receive: ''
  },
  {
    id: 'ai-strategy',
    num: '03',
    title: 'AI Strategy &amp; Governance',
    headline: 'Select, evaluate and deploy AI with effective quality, risk and oversight controls.',
    short: 'Select, evaluate and deploy AI with effective quality, risk and oversight controls.',
    desc: 'Choose appropriate AI tools, assess their outputs and put practical controls in place before deployment.',
    services: ['AI strategy and tool selection', 'Output quality, factual accuracy and source verification', 'Risk assessment, data boundaries and approved use', 'Human review, approval and escalation', 'Ongoing evaluation and change management'],
    receive: 'An AI adoption plan, evaluation results, risk controls and operating documentation.'
  },
  {
    id: 'training',
    num: '04',
    title: 'AI Training &amp; Enablement',
    headline: 'Equip teams to use technology effectively in their everyday work.',
    short: 'Equip teams to use technology effectively in their everyday work.',
    desc: 'Build practical skills around the tools and recurring tasks your team uses every day.',
    services: ['Role-specific AI workshops', 'Prompting and everyday task design', 'Safe information handling and source verification', 'Playbooks and onboarding support'],
    receive: 'Tailored training, realistic exercises and reusable reference materials.'
  }
];

const methodStages = [
  {
    num: '01',
    title: 'Understand',
    desc: 'Observe the existing process, identify where time is lost and agree on what a good result looks like.'
  },
  {
    num: '02',
    title: 'Design',
    desc: 'Decide which steps can be automated, where information comes from and which decisions must remain with people.'
  },
  {
    num: '03',
    title: 'Build',
    desc: 'Develop the smallest useful version, with realistic inputs, clear error handling and practical interfaces.'
  },
  {
    num: '04',
    title: 'Evaluate',
    desc: 'Introduce known failures, check expected against observed results, improve the system and verify it again against agreed criteria.',
    isEvaluate: true
  },
  {
    num: '05',
    title: 'Deliver',
    desc: 'Provide the working solution, documentation, ownership, training and a plan for maintaining it.'
  }
];

const homeBody = `
<section class="hero">
  <video id="heroVideo" class="hero-bg" width="1280" height="720" poster="assets/threshold.jpg" autoplay muted loop playsinline preload="auto" aria-hidden="true">
    <source src="assets/leo-60.mp4" type="video/mp4">
  </video>
  <img id="heroFallback" class="hero-bg" src="assets/threshold.jpg" width="1600" height="900" fetchpriority="high" alt="Colleagues in a meeting room transitioning into wireframe lines as a woman walks past" hidden>
  <div class="hero-scrim" aria-hidden="true"></div>
  <div class="intro">
    ${tag('Legal Engineering &amp; Operations')}
    <h1>Working<br><em>Intelligence</em></h1>
    <p>We automate workflows, build custom business tools, guide AI adoption and equip teams to use technology effectively.</p>
  </div>
  <div class="hero-corner">
    <button type="button" id="filmToggle" class="bg-toggle" aria-controls="heroVideo" aria-label="Pause background film">Pause</button>
    <a class="explore" href="#services">Explore our capabilities ${arrow}</a>
  </div>
</section>
<section class="split light services" id="services">
  <div>
    ${tag('Capabilities')}
    <h2>Where can we help?</h2>
  </div>
  <div class="links">
    ${coreCapabilities.map(c => `<a href="capabilities.html#${c.id}"><span class="link-num">${c.num}</span><span class="link-copy"><span class="link-label">${c.title}</span><span class="link-desc">${c.short}</span></span>${arrow}</a>`).join('\n    ')}
  </div>
</section>
<section class="split flush">
  <div class="pic">${photo('09', 'Two colleagues reviewing a screen together')}</div>
  <div class="pad">
    ${tag('Approach')}
    <h2>Start with<br><em>one task.</em></h2>
    <p>Identify the work that slows your team down. We map the process, choose where automation adds value, and test the result against real requirements. The people doing the work stay involved in the decisions.</p>
    ${link('See our approach', 'approach.html', 'white')}
  </div>
</section>
<section class="split flush light">
  <div class="pad">
    ${tag('Beyond Legal')}
    <h2>Beyond <em>Legal</em></h2>
    <p>The same principles apply wherever expert knowledge, repetitive work and technology meet: from professional services and business operations to digital products and creative work.</p>
    ${link('Explore Beyond Legal', 'beyond-legal.html', 'dark')}
  </div>
  <div class="pic">${photo('14', 'Overhead view of colleagues walking across a geometric yellow-and-black floor')}</div>
</section>`;

// Use the same data for static previews and interactive examples.
const portfolioScripts = {
  capabilities: ['documents', 'operations', 'oversight'],
  'beyond-legal': ['industry']
};
for (const moduleName of Object.values(portfolioScripts).flat()) {
  require('./portfolio-' + moduleName + '.js');
}
const examples = globalThis.LEOPortfolio;
const industryNames = {
  dispatch: 'Custom Business Tools',
  knowledge: 'Data, Documentation & Knowledge Systems',
  booking: 'Digital Products & Experiences',
  story: 'Creative Technology & Production'
};
const exampleTasks = {
  routing: 'Route a vendor renewal',
  compare: 'Check the renewal deadline',
  validate: 'Reconcile invoice 204',
  assistant: 'Verify a payment request',
  dashboard: 'Find unassigned requests',
  case: 'Check for a duplicate',
  files: 'Resolve a filename conflict',
  evaluation: 'Choose a candidate for a pilot',
  release: 'Review a draft for release',
  training: 'Correct a payout promise',
  dispatch: 'Schedule a repair',
  knowledge: 'Trace a policy change',
  booking: 'Reserve three seats',
  story: 'Fit a 12 second brief'
};
const capabilitiesExamples = {
  workflows: ['routing'],
  'business-tools': ['compare', 'validate', 'assistant', 'dashboard', 'case', 'files'],
  'ai-strategy': ['evaluation', 'release'],
  training: ['training']
};
const escapeText = s => s.replace(/&(?!(?:amp|quot|lt|gt|#39);)/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

function portfolio(ids, label) {
  const cards = ids.map(id => {
    const { title, summary, preview } = examples[id];
    const name = escapeText(title);
    const category = industryNames[id];
    return `<article class="lp-card" data-product="${id}">
          <div class="lp-headline">
            ${category ? '<div class="lp-kicker">' + escapeText(category) + '</div>' : ''}
            <h3><button type="button" class="lp-toggle" data-example="${id}" aria-expanded="false" aria-controls="panel-${id}" aria-describedby="description-${id}">${name}<span class="lp-plus" aria-hidden="true"></span></button></h3>
            <p id="description-${id}">${escapeText(summary)}</p>
          </div>
          <div class="lp-preview" aria-hidden="true">${preview}</div>
        </article>
        <section class="lp-stage" id="panel-${id}" aria-label="${name}" tabindex="-1" hidden>
          <div class="lp-rail">
            <h3>${exampleTasks[id]}</h3>
            <button type="button" class="lp-reset">Reset</button>
            <button type="button" class="lp-collapse" aria-label="Collapse ${name}"><span aria-hidden="true"></span></button>
          </div>
          <div class="lp-body"></div>
        </section>`;
  });
  return `<section class="lp-section" aria-label="${escapeText(label)}">
      <div class="lp-intro"><h3>${escapeText(label)}</h3><span>Interactive · Sample data</span></div>
      <div class="lp-cards lp-count-${ids.length}">
        ${cards.join('\n        ')}
      </div>
      <noscript>Enable JavaScript to use the tools.</noscript>
    </section>`;
}


function portfolioIncludes(page) {
  return [
    '<link rel="stylesheet" href="portfolio.css?v=2">',
    ...portfolioScripts[page].map(name => '<script defer src="portfolio-' + name + '.js?v=2"></script>'),
    '<script defer src="portfolio.js?v=3"></script>'
  ].join('\n  ');
}

const filmHead = `
  <link rel="stylesheet" href="header-film.css?v=center1">
  <script defer src="header-film.js"></script>`;

const filmHeader = (file, description, page, heading, intro, portrait = false) => {
  const poster = `<img src="assets/films/${file}.jpg" alt="${description}" width="1280" height="720" fetchpriority="high">`;
  return `<section class="film-header">
  <div class="film-frame${portrait ? ' film-portrait' : ''}">
    ${portrait ? `<picture>
      <source media="(max-width: 640px)" srcset="assets/films/${file}-small.jpg" width="720" height="900">
      ${poster}
    </picture>` : poster}
    <video id="page-film" data-file="assets/films/${file}" muted loop playsinline preload="none" aria-hidden="true" hidden></video>
    <h1><span>${portrait ? `<small class="tag">${page}</small>` : ''}${heading}</span></h1>
  </div>
  <div class="film-copy">
    <div class="film-label">
      ${portrait ? '' : tag(page)}
      <button type="button" aria-controls="page-film" hidden>Play</button>
    </div>
    <p>${intro}</p>
  </div>
</section>`;
};

const capabilitiesBody = `
${filmHeader('review', 'A reviewer examines a document grid, and a passage lights up.', 'Capabilities',
  'Practical AI.<br><em>Measurable work.</em>',
  'We help organizations find the right work to automate, build the systems to support it, and verify that the technology performs as intended. Choose a capability to see what an engagement could produce.', true)}
<section class="light rows cap-list">
  ${coreCapabilities.map(c => `
  <details id="${c.id}" open>
    <summary>
      <small>${c.num}</small>
      <h2>${c.title}</h2>
      <p>${c.headline}</p>
      <span aria-hidden="true">+</span>
    </summary>
    ${c.id === 'business-tools' ? '' : `<div class="cap-detail">
      <div class="cap-overview">
        <p class="cap-lead">${c.desc}</p>
        <h3>Services</h3>
        <ul class="service-list">
          ${c.services.map(s => `<li>${s}</li>`).join('\n          ')}
        </ul>
      </div>
      <div class="cap-outcomes">
        <div class="info-block">
          <h3>What you receive</h3>
          <p>${c.receive}</p>
        </div>
      </div>
    </div>`}
    ${portfolio(capabilitiesExamples[c.id], c.id === 'business-tools' ? 'Explore six tools' : c.id === 'ai-strategy' ? 'Evaluate and oversee AI' : c.id === 'training' ? 'Practice a payout review' : 'Follow a renewal request')}
  </details>`).join('\n  ')}
</section>
<section class="close-band">
  <div>
    <h2>One well-defined problem is enough to begin.</h2>
  </div>
  ${link('Contact LEO', 'contact.html', 'white')}
</section>`;

const beyondBody = `
${filmHeader('industries', 'A circuit board, trading desk, dress fitting, sound mixer and gallery projection.', 'Beyond Legal',
  'Intelligence has more than<br><em>one application.</em>',
  'We apply the same expertise to business operations, information systems, digital products and creative projects.', true)}
<section class="light pad beyond-offerings" id="applications">
  ${tag('Applications')}
  ${portfolio(Object.keys(industryNames), 'Technology across industries')}
</section>
<section class="pad beyond-sectors">
  <div class="section-intro">
    ${tag('Across industries')}
    <h2>Across industries.</h2>
    <p class="honesty-note">Explore a related example for each industry.</p>
  </div>
  <div class="table-wrap">
    <table class="sector-table">
      <thead>
        <tr>
          <th scope="col">Sector / workflow</th>
          <th scope="col">Input</th>
          <th scope="col">Automation or tool</th>
          <th scope="col">Human decision</th>
          <th scope="col">Output</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <th scope="row"><a class="lp-related" href="capabilities.html#example-routing">Small business operations</a></th>
          <td>Customer inquiries</td>
          <td>Extract details, categorize and route requests</td>
          <td>Resolve unclear or sensitive cases</td>
          <td>Organized request queue</td>
        </tr>
        <tr>
          <th scope="row"><a class="lp-related" href="capabilities.html#example-compare">Professional services</a></th>
          <td>Documents, emails, policies</td>
          <td>Compare versions, check completeness, assemble review materials</td>
          <td>Approve conclusions or communications</td>
          <td>Traceable review packet</td>
        </tr>
        <tr>
          <th scope="row"><a class="lp-related" href="#example-dispatch">Healthcare administration</a></th>
          <td>Synthetic scheduling or administrative intake</td>
          <td>Organize records and route follow-up tasks</td>
          <td>Qualified staff handle care or sensitive decisions</td>
          <td>Administrative queue</td>
        </tr>
        <tr>
          <th scope="row"><a class="lp-related" href="#example-story">Creative teams</a></th>
          <td>Project brief, scripts, image references</td>
          <td>Organize assets, compare versions, prototype interactions</td>
          <td>Creative director approves story/design</td>
          <td>Production-ready handoff</td>
        </tr>
      </tbody>
    </table>
  </div>
</section>
<section class="close-band light">
  <p class="close-statement">Different work. Same principle: understand the people and the process, build the right tool, and verify the result.</p>
  ${link('Explore our approach', 'approach.html')}
</section>`;

const approachBody = `
${filmHeader('stage', 'A lighting operator adjusts the console as a dancer moves in the spotlight.', 'Approach',
  'Start with <em>the work.</em>',
  'We understand how your team works, build the right solution and verify the result.', true)}
<section class="rows method-flow">
  ${methodStages.map(s => `
  <div class="step${s.isEvaluate ? ' step-evaluate' : ''}">
    <small>${s.num}</small>
    <h2>${s.title}</h2>
    <div class="step-content">
      <p>${s.desc}</p>
    </div>
  </div>`).join('\n  ')}
</section>
<section id="about" class="light split flush about-leo">
  <div class="pad">
    ${tag('About LEO')}
    <h2>Expertise made <em>useful.</em></h2>
    <p>LEO combines legal expertise, technology and creative problem-solving to build practical systems for people and organizations.</p>
    <p class="about-end">Turning human expertise into intelligent systems.</p>
  </div>
  <div class="pic"><img class="cover" src="assets/supervisor-office.png" width="1672" height="941" loading="lazy" decoding="async" alt="A supervisor and her colleague review a screen together"></div>
</section>`;

const testBody = `
<section class="pad demo-hero">
  <div class="demo-hero-head">
    ${tag('Workflow demonstration')}
    <span class="status-badge status-hold">Illustrative synthetic fixture</span>
  </div>
  <h1>When two requests<br><em>look the same.</em></h1>
  <p>This fictional workflow shows how automation can fail, how a control catches the problem, and how a human decision restores the correct outcome. No real data or external submission.</p>
  <div class="demo-toolbar">
    <span id="demoCaseLabel" class="sample-label">Case A of 2 · Access requests</span>
    <div class="demo-toolbar-actions">
      <button type="button" class="mini-btn" id="demoSwitchCase">Try another case</button>
      <button type="button" class="mini-btn" id="demoReset">Reset</button>
    </div>
  </div>
</section>
<section class="rows demo-stages" id="workflowDemo">
  <div class="demo-stage">
    <div class="demo-stage-head">
      <small>01</small>
      <h2>Intake</h2>
      <p>Two distinct synthetic records enter the queue with matching subject lines.</p>
    </div>
    <div class="record-grid" id="demoIntake"></div>
  </div>

  <div class="demo-stage">
    <div class="demo-stage-head">
      <small>02</small>
      <h2>Automation</h2>
      <p>An intentionally flawed matching rule evaluates the subject field alone and proposes a merge.</p>
    </div>
    <div class="automation-box">
      <div>
        <span class="artifact-label">Flawed rule (v1)</span>
        <pre class="rule-code" id="demoBadRule"></pre>
      </div>
      <div>
        <span class="artifact-label">Proposed automated output</span>
        <p id="demoProposal" class="proposal-text"></p>
      </div>
    </div>
  </div>

  <div class="demo-stage">
    <div class="demo-stage-head">
      <small>03</small>
      <h2>Review</h2>
      <p>A control halts automatic execution because requester identities differ and approval states are unresolved. Choose how to proceed.</p>
    </div>
    <div class="review-alert" id="demoAlert"></div>
    <div class="demo-choices" role="group" aria-label="Review decision">
      <button type="button" class="demo-choice" data-demo-decision="merge">Merge</button>
      <button type="button" class="demo-choice" data-demo-decision="separate">Keep separate</button>
      <button type="button" class="demo-choice" data-demo-decision="info">Request more information</button>
    </div>
  </div>

  <div class="demo-stage">
    <div class="demo-stage-head">
      <small>04</small>
      <h2>Outcome</h2>
      <p>Resulting synthetic record states based on your review selection.</p>
    </div>
    <div class="table-wrap">
      <table class="outcome-table">
        <thead>
          <tr>
            <th scope="col">Record ID</th>
            <th scope="col">Requester</th>
            <th scope="col">Scope / Permission</th>
            <th scope="col">Status</th>
            <th scope="col">Risk / Audit Flag</th>
          </tr>
        </thead>
        <tbody id="demoOutcomeBody"></tbody>
      </table>
    </div>
    <p id="demoOutcomeNote" class="outcome-note" role="status" aria-live="polite"></p>
  </div>

  <div class="demo-stage">
    <div class="demo-stage-head">
      <small>05</small>
      <h2>Correction</h2>
      <p>Revise the matching rule to require matching identity and relevant fields, then compare before and after.</p>
    </div>
    <div class="automation-box">
      <div>
        <span class="artifact-label">Revised rule (v2)</span>
        <pre class="rule-code" id="demoGoodRule"></pre>
      </div>
      <div class="correction-action">
        <button type="button" class="btn-sample" id="demoApplyRule">Apply revised rule</button>
        <p id="demoRuleDiff" class="proposal-text" role="status" aria-live="polite" hidden></p>
      </div>
    </div>
  </div>

  <div class="demo-stage">
    <div class="demo-stage-head">
      <small>06</small>
      <h2>Evidence</h2>
      <p>Structured record of source items, why automation stopped, the human decision, and resulting IDs.</p>
    </div>
    <dl class="evidence-list" id="demoEvidence"></dl>
    <div class="sample-actions">
      <button type="button" class="btn-ghost" id="demoResetBottom">Reset</button>
      <button type="button" class="btn-ghost" id="demoSwitchBottom">Try another case</button>
    </div>
  </div>
</section>
<section class="close-band light">
  <div class="demo-closing">
    <p class="close-statement">A reliable workflow is not one that never makes a mistake. It is one that detects when the result is unsafe, makes the reason visible, and lets the right person decide what happens next.</p>
    <p class="honesty-note">All fixtures and records shown are synthetic and illustrative.</p>
  </div>
</section>`;

const contactBody = `
<section class="split flush contact-split">
  <div class="contact pad">
    <img class="contact-bg" src="assets/37.jpg" width="1600" height="900" fetchpriority="high" alt="">
    <div class="contact-scrim" aria-hidden="true"></div>
    <div class="contact-inner">
      ${tag('Contact')}
      <h1>Tell us what you<br><em>want to improve.</em></h1>
      <p>Describe a task, a technology question, a product idea or a creative project. A short explanation is enough to start.</p>
      <p class="contact-helper" id="contactHelper">Please leave out confidential, sensitive, or client-identifying information.</p>
    </div>
  </div>
  <div class="pad contact-status">
    <form class="status-card" id="contactForm" action="${contactEndpoint}" method="POST">
      <label for="name">Name
        <input id="name" name="name" autocomplete="name" maxlength="110" required>
      </label>
      <label for="email">Email
        <input id="email" name="email" type="email" autocomplete="email" required>
      </label>
      <label for="topic">What do you need?
        <select id="topic" name="topic" required>
          <option value="">Choose a topic</option>
          <option>Capability</option>
          <option>Other service</option>
          <option>Not sure</option>
        </select>
      </label>
      <label for="message">Your message
        <textarea id="message" name="message" rows="4" maxlength="2500" aria-describedby="contactHelper" required></textarea>
      </label>
      <div class="form-actions">
        <button class="pill" type="submit">Send inquiry${arrow}</button>
      </div>
      <output role="status" aria-live="polite" aria-atomic="true"></output>
    </form>
  </div>
</section>`;

const pages = [
  {
    file: 'index',
    title: 'Working Intelligence',
    description: 'We automate workflows, build custom business tools, guide AI adoption and equip teams to use technology effectively.',
    canonical: 'https://leolegal.engineering/',
    extraHead: '\n  <link rel="preload" as="image" href="assets/threshold.jpg" fetchpriority="high">',
    body: homeBody
  },
  {
    file: 'capabilities',
    title: 'Capabilities',
    description: 'Workflow Automation, Custom Business Tools, AI Strategy &amp; Governance, and AI Training &amp; Enablement from LEO.',
    canonical: 'https://leolegal.engineering/capabilities.html',
    extraHead: '',
    film: true,
    filmStyle: '<link rel="stylesheet" href="acquisition.css?v=review8">',
    body: capabilitiesBody
  },
  {
    file: 'beyond-legal',
    title: 'Beyond Legal',
    description: 'Custom business tools, knowledge systems, digital products and creative technology across industries.',
    canonical: 'https://leolegal.engineering/beyond-legal.html',
    extraHead: '',
    film: true,
    filmStyle: '<link rel="stylesheet" href="acquisition.css?v=review8">',
    body: beyondBody
  },
  {
    file: 'approach',
    title: 'Approach',
    description: 'How LEO understands, designs, builds, evaluates, and delivers practical AI and workflow systems.',
    canonical: 'https://leolegal.engineering/approach.html',
    extraHead: '',
    film: true,
    filmStyle: '<link rel="stylesheet" href="acquisition.css?v=review8">',
    body: approachBody
  },
  {
    file: 'contact',
    title: 'Contact',
    description: 'Contact LEO about a task, a technology question, a product idea or a creative project.',
    canonical: 'https://leolegal.engineering/contact.html',
    extraHead: '',
    body: contactBody
  },
  {
    file: 'test',
    title: 'Workflow Demonstration',
    description: 'Interactive fictional workflow showing how automation fails, how a control catches it, and how human review restores the outcome.',
    canonical: 'https://leolegal.engineering/test.html',
    extraHead: '',
    body: testBody
  }
];

pages.forEach(p => {
  const nav = navItems.map(([key, href, label]) => {
    const active = key === p.file ? ' aria-current="page"' : '';
    return `<a href="${href}"${active}>${label}</a>`;
  }).join('\n      ');

  const version = portfolioScripts[p.file] ? 9 : assetVersion;
  const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <meta name="theme-color" content="#070707">
  <meta name="description" content="${p.description}">
  <meta name="robots" content="noindex,nofollow">
  <meta property="og:title" content="${p.title} · LEO Legal Engineering &amp; Operations">
  <meta property="og:description" content="${p.description}">
  <meta property="og:type" content="website">
  <meta property="og:url" content="${p.canonical}">
  <meta property="og:image" content="https://leolegal.engineering/assets/threshold.jpg">
  <link rel="canonical" href="${p.canonical}">
  <link rel="icon" type="image/svg+xml" href="assets/favicon.svg">${p.extraHead}
  <meta http-equiv="Content-Security-Policy" content="${csp(p.file)}">
  <title>${p.title} · Legal Engineering &amp; Operations</title>
  <link rel="stylesheet" href="style.css?v=${version}">
  <script defer src="site.js?v=${version}"></script>${p.film ? filmHead : ''}${p.filmStyle ? '\n  ' + p.filmStyle : ''}${portfolioScripts[p.file] ? '\n  ' + portfolioIncludes(p.file) : ''}
</head>
<body id="top" class="page-${p.file}">
  <a href="#main" class="skip">Skip to content</a>
  <header>
    ${logo}
    <button type="button" id="toggle" aria-expanded="false" aria-controls="nav"><span class="toggle-label">Menu</span> <i aria-hidden="true"></i></button>
    <nav id="nav" aria-label="Main">
      ${nav}
    </nav>
  </header>
  <main id="main">${p.body}</main>
  <footer>
    ${logo}
    <span>Turning human expertise into intelligent systems.</span>
    <a href="#top">Back to top ↑</a>
  </footer>
</body>
</html>
`;
  fs.writeFileSync(p.file + '.html', html.replace(/[ \t]+$/gm, ''));
});

/* Legacy URL redirect: leo.html -> approach.html#about */
const leoRedirect = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <meta name="theme-color" content="#070707">
  <meta name="robots" content="noindex,nofollow">
  <meta http-equiv="refresh" content="0; url=approach.html#about">
  <link rel="canonical" href="https://leolegal.engineering/approach.html#about">
  <link rel="icon" type="image/svg+xml" href="assets/favicon.svg">
  <meta http-equiv="Content-Security-Policy" content="${csp('leo')}">
  <title>About LEO · Redirecting</title>
  <link rel="stylesheet" href="style.css?v=${assetVersion}">
</head>
<body class="page-redirect">
  <main class="redirect-box">
    ${logo}
    <h1>About LEO has moved to Approach.</h1>
    <p><a class="pill" href="approach.html#about">Continue to Approach${arrow}</a></p>
  </main>
</body>
</html>
`;
fs.writeFileSync('leo.html', leoRedirect);

console.log('Built ' + (pages.length + 1) + ' HTML pages (including leo.html redirect).');
