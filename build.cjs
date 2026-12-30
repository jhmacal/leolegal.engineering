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
const assetVersion = 5;
function csp(page) {
  const destination = page === 'contact' ? contactEndpoint : "'none'";
  return `default-src 'self' file:; img-src 'self' file: data:; media-src 'self' file:; connect-src ${destination}; form-action ${destination}; base-uri 'none'`;
}

const coreCapabilities = [
  {
    id: 'evaluation',
    num: '01',
    title: 'AI Evaluation',
    headline: 'Know whether your AI is ready.',
    short: 'Find out whether an AI tool is accurate, reliable and ready for real work.',
    desc: 'Evaluate what an AI system actually produces before relying on it. We define the expected result with subject-matter experts, construct representative cases, compare outputs against trusted references, track errors and identify when the system needs human review.',
    services: [
      'AI output quality and factual accuracy assessment',
      'Prompt and model comparison for a defined task',
      'Legal and domain-specific evaluation cases',
      'Citation, source fidelity and missing-information checks',
      'Failure analysis, regression checks and readiness recommendations'
    ],
    receive: 'Evaluation criteria, a test set, an error register grouped by severity, evidence-backed findings, and a recommendation to proceed, revise or stop.',
    example: 'Compare an AI-generated contract summary against a synthetic agreement and expected answer. A referenced clause does not support a claim. Mark the output for human review and show the specific source discrepancy.',
    action: `
      <button type="button" class="btn-sample" data-sample-toggle="sample-eval" aria-expanded="false" aria-controls="sample-eval">View an evaluation example</button>
      <div id="sample-eval" class="sample-box" hidden>
        <div class="sample-head">
          <span class="sample-label">Illustrative synthetic sample</span>
          <span class="status-badge status-flag">Severity: High — Source discrepancy</span>
        </div>
        <div class="sample-compare">
          <div>
            <h4>Synthetic Agreement · Clause §4.2</h4>
            <p>“Either party may terminate this agreement upon <strong>30 days’ written notice</strong> to the other party.”</p>
          </div>
          <div>
            <h4>AI-Generated Summary Claim</h4>
            <p>“Either party may <strong>terminate immediately without notice</strong> for convenience.”</p>
          </div>
        </div>
        <dl class="sample-meta">
          <div><dt>Error type</dt><dd>Unsupported claim / misstated notice period</dd></div>
          <div><dt>Action</dt><dd>Flagged for human review before release</dd></div>
          <div><dt>Recommendation</dt><dd>Revise prompt &amp; add mandatory clause-check gate</dd></div>
        </dl>
      </div>`
  },
  {
    id: 'workflows',
    num: '02',
    title: 'Workflow Automation',
    headline: 'Automate the repetition, not the judgment.',
    short: 'Remove repetitive manual steps and keep critical decisions with the right people.',
    desc: 'Turn existing business processes into practical automated workflows. We map how work moves between people, documents and tools; automate suitable repetitive steps; and create clear exception paths for anything requiring expertise or approval.',
    services: [
      'Process mapping, task triage, handoff and bottleneck analysis',
      'Document intake, extraction, routing and classification',
      'AI-assisted document generation with review',
      'Integrations between forms, email, spreadsheets, databases and business applications',
      'Custom rules, alerts, exception queues, approvals and audit trails',
      'Prototype-to-deployment support and handover'
    ],
    receive: 'A process map, working automation or scoped pilot, documented rules and integrations, exception/recovery logic, validation results and instructions for your team.',
    example: 'An intake system classifies two requests, extracts relevant fields and creates separate records. It flags a possible duplicate for review rather than silently merging different people.',
    action: link('Explore a workflow demonstration', 'test.html')
  },
  {
    id: 'training',
    num: '03',
    title: 'Team Training',
    headline: 'Give people tools they can actually use.',
    short: 'Help your team use AI on the work they actually do.',
    desc: 'Train teams on their own roles and recurring tasks instead of delivering generic AI lectures. We develop practical exercises that teach people how to use AI, spot unreliable results, check sources and know when not to use it.',
    services: [
      'AI literacy for legal and other professional teams',
      'Role-specific prompting and task design',
      'Training on approved tools and safe information handling',
      'Workshops for verifying answers, spotting errors and reviewing sources',
      'Reusable playbooks, exercises and onboarding support'
    ],
    receive: 'A tailored workshop or training program, realistic practice scenarios, a review checklist, reference materials, and feedback that identifies remaining gaps.',
    example: 'A team reviews an AI-generated email against the original policy and identifies when to correct the result or seek approval.',
    action: `
      <button type="button" class="btn-sample" data-sample-toggle="sample-train" aria-expanded="false" aria-controls="sample-train">View a sample training exercise</button>
      <div id="sample-train" class="sample-box" hidden>
        <div class="sample-head">
          <span class="sample-label">Illustrative synthetic exercise</span>
          <span class="status-badge status-hold">Source verification</span>
        </div>
        <div class="sample-compare">
          <div>
            <h4>Internal Expense Policy · §2.3</h4>
            <p>“Expenses over <strong>$500</strong> require <strong>written manager sign-off</strong> before payout can be scheduled.”</p>
          </div>
          <div>
            <h4>AI-Drafted Reply</h4>
            <p>“Thanks for submitting your <strong>$720</strong> receipt. Your reimbursement is <strong>approved for payout today</strong>.”</p>
          </div>
        </div>
        <div class="sample-actions">
          <button type="button" class="btn-ghost" data-train-choice="approve">Approve as drafted</button>
          <button type="button" class="btn-ghost" data-train-choice="flag">Flag for manager sign-off</button>
        </div>
        <p id="trainFeedback" class="sample-feedback" role="status" aria-live="polite" hidden></p>
      </div>`
  },
  {
    id: 'governance',
    num: '04',
    title: 'AI Governance',
    headline: 'Make oversight part of the system.',
    short: 'Set clear rules for AI use, oversight, approval and ongoing review.',
    desc: 'Translate organizational requirements into the way AI is used every day. Define what tools and information may be used, which outputs require review, who owns decisions and how changes are evaluated over time.',
    services: [
      'AI use-case and risk inventory',
      'Acceptable-use rules, data boundaries and reviewer responsibilities',
      'Approval processes for outputs, tools and changes',
      'Model/prompt change records and escalation procedures',
      'Retesting schedules, documentation and evidence retention'
    ],
    receive: 'An approved-use matrix, named decision roles, review and escalation procedures, change/retest criteria and practical operating documentation.',
    example: 'An AI response uses an expired internal source. The system blocks the proposed message, displays the reason and resumes only after a reviewer confirms the current source.',
    action: `
      <button type="button" class="btn-sample" data-sample-toggle="sample-gov" aria-expanded="false" aria-controls="sample-gov">View a sample governance control</button>
      <div id="sample-gov" class="sample-box" hidden>
        <div class="sample-head">
          <span class="sample-label">Illustrative governance control</span>
          <span id="govStatus" class="status-badge status-flag">Blocked — Expired source</span>
        </div>
        <dl class="sample-meta">
          <div><dt>Cited source</dt><dd id="govSource">Policy v1.4 (Expired — superseded by v2.1)</dd></div>
          <div><dt>Control rule</dt><dd>Block outbound draft when cited policy status is Expired or Archived.</dd></div>
          <div><dt>Required action</dt><dd id="govAction">Reviewer must verify and link the current source before release.</dd></div>
        </dl>
        <div class="sample-actions">
          <button type="button" class="btn-ghost" id="govConfirm">Confirm current source (Policy v2.1)</button>
          <button type="button" class="btn-ghost" id="govReset" hidden>Reset control</button>
        </div>
      </div>`
  }
];

const methodStages = [
  {
    num: '01',
    title: 'Understand',
    desc: 'Observe the existing process, identify where time is lost and agree on what a good result looks like.',
    artifactLabel: 'Stage artifact · Process map',
    artifactText: 'Mapped synthetic access-intake flow: form → inbox triage → ticket log → manager approval.'
  },
  {
    num: '02',
    title: 'Design',
    desc: 'Decide which steps can be automated, where information comes from and which decisions must remain with people.',
    artifactLabel: 'Stage artifact · Decision boundary',
    artifactText: 'Automation extracts fields and routes tickets. Duplicate merges and access approvals remain human decisions.'
  },
  {
    num: '03',
    title: 'Build',
    desc: 'Develop the smallest useful version, with realistic inputs, clear error handling and practical interfaces.',
    artifactLabel: 'Stage artifact · Scoped pilot',
    artifactText: 'Working intake prototype built with synthetic fixtures, exception queue, and audit log fields.'
  },
  {
    num: '04',
    title: 'Evaluate',
    desc: 'Introduce known failures, check expected against observed results, improve the system and verify it again against agreed criteria.',
    artifactLabel: 'Stage artifact · Failure & correction record',
    artifactText: 'Injected failure: two distinct requesters shared the same subject line and the v1 rule merged them. Fix: required matching requester identity + email + request fields. Re-test passed.',
    isEvaluate: true
  },
  {
    num: '05',
    title: 'Deliver',
    desc: 'Provide the working solution, documentation, ownership, training and a plan for maintaining it.',
    artifactLabel: 'Stage artifact · Handover packet',
    artifactText: 'Documented rules, reviewer checklist, escalation owner, and quarterly retest schedule.'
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
    <p>We automate workflows, evaluate AI systems, and train teams to use AI confidently and effectively.</p>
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

const capabilitiesBody = `
<section class="cap pad">
  <img class="cap-bg" src="assets/19.jpg" width="1600" height="900" fetchpriority="high" alt="">
  <div class="cap-scrim" aria-hidden="true"></div>
  <div class="cap-inner">
    ${tag('Capabilities')}
    <h1>Practical AI.<br><em>Measurable work.</em></h1>
    <p>We help organizations find the right work to automate, build the systems to support it, and verify that the technology performs as intended. Choose a capability to see what an engagement could produce.</p>
  </div>
</section>
<section class="light rows cap-list">
  ${coreCapabilities.map(c => `
  <details id="${c.id}">
    <summary>
      <small>${c.num}</small>
      <h2>${c.title}</h2>
      <p>${c.headline}</p>
      <span aria-hidden="true">+</span>
    </summary>
    <div class="cap-detail">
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
        <div class="info-block">
          <h3>Illustrative example</h3>
          <p>${c.example}</p>
        </div>
        <div class="cap-action">
          ${c.action}
        </div>
      </div>
    </div>
  </details>`).join('\n  ')}
</section>
<section class="close-band">
  <div>
    <h2>One well-defined problem is enough to begin.</h2>
  </div>
  ${link('Contact LEO', 'contact.html', 'white')}
</section>`;

const beyondBody = `
<section class="cap pad">
  <img class="cap-bg" src="assets/14.jpg" width="1600" height="900" fetchpriority="high" alt="">
  <div class="cap-scrim" aria-hidden="true"></div>
  <div class="cap-inner">
    ${tag('Beyond Legal')}
    <h1>Intelligence has more than<br><em>one application.</em></h1>
    <p>LEO began at the intersection of law and technology. The same skills can support organizations outside legal: the systems people use, the information they rely on, the work they repeat, and the ideas they want to bring to life.</p>
  </div>
</section>
<section class="light pad beyond-offerings">
  <div class="section-intro">
    ${tag('Additional offerings')}
    <h2>Additional capability offerings.</h2>
    <p class="honesty-note">All visual examples below are synthetic interfaces or original internal LEO work — not client case studies.</p>
  </div>
  <div class="offering-grid">
    <article class="offering-card">
      <div class="offering-copy">
        <small class="offering-num">01</small>
        <h3>Custom Software &amp; Internal Tools</h3>
        <p>When an existing tool does not fit the work, build a focused one that does. We design practical internal applications, interactive dashboards, document utilities, and prototypes around the people who will use them.</p>
        <dl class="offering-meta">
          <div><dt>Examples</dt><dd>Lightweight case managers, task queues, record comparison tools, internal document assistants, tailored dashboards, desktop utilities, custom browser interfaces.</dd></div>
          <div><dt>Deliverable</dt><dd>A scoped functional prototype or application, documented data and integration requirements, deployment/handover instructions, and agreed acceptance criteria.</dd></div>
        </dl>
      </div>
      <div class="proof-box" id="queueDemo">
        <div class="proof-head">
          <span class="sample-label">Synthetic internal queue</span>
          <div class="proof-filters" role="group" aria-label="Filter queue items">
            <button type="button" class="mini-btn is-active" data-queue-filter="all">All</button>
            <button type="button" class="mini-btn" data-queue-filter="exception">Exceptions</button>
          </div>
        </div>
        <div class="queue-list">
          <div class="queue-row" data-queue-type="processed">
            <span class="queue-id">INQ-204</span>
            <span>Vendor onboarding form</span>
            <span class="status-badge status-ok">Processed</span>
          </div>
          <div class="queue-row" data-queue-type="exception" id="queueExceptionRow">
            <span class="queue-id">INQ-205</span>
            <span>Missing approval field</span>
            <span class="status-badge status-flag" id="queueExceptionStatus">Exception</span>
            <button type="button" class="mini-btn" id="queueReviewBtn">Mark reviewed</button>
          </div>
          <div class="queue-row" data-queue-type="queued">
            <span class="queue-id">INQ-206</span>
            <span>Renewal summary check</span>
            <span class="status-badge status-hold">Queued</span>
          </div>
        </div>
      </div>
    </article>

    <article class="offering-card">
      <div class="offering-copy">
        <small class="offering-num">02</small>
        <h3>Data, Documentation &amp; Knowledge Systems</h3>
        <p>Make information easier to find, understand and act on. We organize fragmented documents and structured data into usable, searchable resources and reporting tools, with clear source references and ownership.</p>
        <dl class="offering-meta">
          <div><dt>Examples</dt><dd>Knowledge bases, internal search and retrieval, document inventories, version comparison, structured data extraction, recurring reporting, operational dashboards, source-linked summaries.</dd></div>
          <div><dt>Deliverable</dt><dd>Organized data model or knowledge system, source map, search/retrieval or reporting interface, quality checks and maintenance instructions.</dd></div>
        </dl>
      </div>
      <div class="proof-box">
        <div class="proof-head">
          <span class="sample-label">Synthetic version comparison · Vendor Retention Policy</span>
          <span class="status-badge status-hold">2 changes flagged</span>
        </div>
        <div class="diff-grid">
          <div class="diff-col">
            <div class="diff-head">Version 1.0 (Previous)</div>
            <div class="diff-line"><span class="diff-ref">§ 3.1</span><span>Retention window: <del>36 months</del></span></div>
            <div class="diff-line"><span class="diff-ref">§ 5.4</span><span>Review cadence: <del>Quarterly</del></span></div>
          </div>
          <div class="diff-col">
            <div class="diff-head">Version 1.1 (Proposed)</div>
            <div class="diff-line"><span class="diff-ref">§ 3.1</span><span>Retention window: <ins>60 months</ins></span></div>
            <div class="diff-line"><span class="diff-ref">§ 5.4</span><span>Review cadence: <ins>Semi-annual</ins></span></div>
          </div>
        </div>
      </div>
    </article>

    <article class="offering-card">
      <div class="offering-copy">
        <small class="offering-num">03</small>
        <h3>Digital Products &amp; Experiences</h3>
        <p>Bring an idea from an early concept to an interactive product. We combine research, information design, product prototyping and software development to turn complex requirements into experiences that people can understand and use.</p>
        <dl class="offering-meta">
          <div><dt>Examples</dt><dd>Product prototypes, visual explainers, interactive websites, decision tools, educational applications, digital experience design.</dd></div>
          <div><dt>Deliverable</dt><dd>User journey, interface mockups, interactive prototype or scoped implementation, accessible design and product handover.</dd></div>
        </dl>
      </div>
      <div class="proof-box" id="productStepper">
        <div class="proof-head">
          <span class="sample-label">Synthetic product progression</span>
        </div>
        <div class="stepper-tabs" role="tablist" aria-label="Product stages">
          <button type="button" class="mini-btn is-active" role="tab" aria-selected="true" data-stepper-tab="1">01 Concept</button>
          <button type="button" class="mini-btn" role="tab" aria-selected="false" data-stepper-tab="2">02 Interactive mockup</button>
          <button type="button" class="mini-btn" role="tab" aria-selected="false" data-stepper-tab="3">03 Completed visitor task</button>
        </div>
        <div class="stepper-panel" data-stepper-panel="1">
          <p>Problem framed: visitors struggle to compare three service tiers. Draft journey maps a single choice to a scoped summary.</p>
        </div>
        <div class="stepper-panel" data-stepper-panel="2" hidden>
          <p>Clickable wireframe validates hierarchy, plain-language labels, and keyboard focus order before full build.</p>
        </div>
        <div class="stepper-panel" data-stepper-panel="3" hidden>
          <p class="stepper-prompt">Select a synthetic priority to preview a scoped output:</p>
          <div class="proof-filters">
            <button type="button" class="mini-btn" data-priority-opt="Clarify intake">Clarify intake</button>
            <button type="button" class="mini-btn" data-priority-opt="Compare versions">Compare versions</button>
            <button type="button" class="mini-btn" data-priority-opt="Train reviewers">Train reviewers</button>
          </div>
          <p id="priorityOutput" class="stepper-output" role="status" aria-live="polite">Choose a priority above to generate a synthetic scope preview.</p>
        </div>
      </div>
    </article>

    <article class="offering-card">
      <div class="offering-copy">
        <small class="offering-num">04</small>
        <h3>Creative Technology &amp; Production</h3>
        <p>Technology can be a creative medium as well as a business tool. We develop visual narratives and digital experiences using a combination of creative direction, interactive design, production tools and AI-assisted workflows.</p>
        <dl class="offering-meta">
          <div><dt>Examples</dt><dd>Creative concept development, brand storytelling, visual scripts, storyboards and motion concepts, web-based interactive storytelling, creative workflow systems, digital media prototypes.</dd></div>
          <div><dt>Deliverable</dt><dd>Creative brief, visual direction, storyboard or concept frames, and agreed production assets or interactive prototype. Full-scale production is scoped separately.</dd></div>
        </dl>
      </div>
      <div class="proof-box">
        <div class="proof-head">
          <span class="sample-label">Original LEO internal development frames</span>
        </div>
        <div class="frame-strip">
          <figure>
            <img src="assets/threshold.jpg" width="1600" height="900" decoding="async" alt="Meeting room transitioning into wireframe lines">
            <figcaption>Stage 01 — Concept</figcaption>
          </figure>
          <figure>
            <img src="assets/19.jpg" width="1600" height="900" decoding="async" alt="Abstract converging white and yellow lines">
            <figcaption>Stage 02 — Motion study</figcaption>
          </figure>
          <figure>
            <img src="assets/14.jpg" width="1600" height="900" decoding="async" alt="Overhead view of colleagues crossing a yellow-and-black floor">
            <figcaption>Stage 03 — Production frame</figcaption>
          </figure>
        </div>
        <p class="frame-caption">Original LEO internal development frames labeled by stage. Not commissioned client work.</p>
      </div>
    </article>
  </div>
</section>
<section class="pad beyond-sectors">
  <div class="section-intro">
    ${tag('Across industries')}
    <h2>How these services apply across industries.</h2>
    <p class="honesty-note">Each row is a synthetic, illustrative workflow — not a client case study or revenue claim. The healthcare example covers administrative operations only.</p>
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
          <th scope="row">Small business operations</th>
          <td>Customer inquiries</td>
          <td>Extract details, categorize and route requests</td>
          <td>Resolve unclear or sensitive cases</td>
          <td>Organized request queue</td>
        </tr>
        <tr>
          <th scope="row">Professional services</th>
          <td>Documents, emails, policies</td>
          <td>Compare versions, check completeness, assemble review materials</td>
          <td>Approve conclusions or communications</td>
          <td>Traceable review packet</td>
        </tr>
        <tr>
          <th scope="row">Healthcare administration</th>
          <td>Synthetic scheduling or administrative intake</td>
          <td>Organize records and route follow-up tasks</td>
          <td>Qualified staff handle care or sensitive decisions</td>
          <td>Administrative queue</td>
        </tr>
        <tr>
          <th scope="row">Creative teams</th>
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
<section class="yellow pad">
  ${tag('Approach')}
  <h1>Start with the work.</h1>
  <p>The people closest to a process know where it breaks. We use that knowledge to design automation and AI systems that serve the work instead of forcing the work to adapt to a tool.</p>
</section>
<section class="rows method-flow">
  <div class="flow-banner">
    <span class="sample-label">Continuous synthetic workflow (illustrative)</span>
    <p>Tracking one access-intake pilot through design, injected failure, correction, and handover.</p>
  </div>
  ${methodStages.map(s => `
  <div class="step${s.isEvaluate ? ' step-evaluate' : ''}">
    <small>${s.num}</small>
    <h2>${s.title}</h2>
    <div class="step-content">
      <p>${s.desc}</p>
      <div class="stage-artifact${s.isEvaluate ? ' artifact-flagged' : ''}">
        <span class="artifact-label">${s.artifactLabel}</span>
        <p>${s.artifactText}</p>
      </div>
    </div>
  </div>`).join('\n  ')}
</section>
<section class="try">
  <h3>See the failure and correction interactively</h3>
  ${link('Explore a workflow demonstration', 'test.html')}
</section>
<section id="about" class="light split flush about-leo">
  <div class="pad">
    ${tag('About LEO')}
    <h2>Expertise made <em>useful.</em></h2>
    <p>LEO connects professional expertise, technology and creative problem-solving. Its founder combines legal training with hands-on experience designing and evaluating AI-enabled systems, bringing a practical understanding of both complex work and the people responsible for its outcome.</p>
    <p class="about-end">Turning human expertise into intelligent systems.</p>
  </div>
  <div class="pic">${photo('28', 'Two colleagues discussing a workflow at a dark conference table')}</div>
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
    description: 'We automate workflows, evaluate AI systems, and train teams to use AI confidently and effectively.',
    canonical: 'https://leolegal.engineering/',
    extraHead: '\n  <link rel="preload" as="image" href="assets/threshold.jpg" fetchpriority="high">',
    body: homeBody
  },
  {
    file: 'capabilities',
    title: 'Capabilities',
    description: 'AI Evaluation, Workflow Automation, Team Training, and AI Governance from LEO Legal Engineering & Operations.',
    canonical: 'https://leolegal.engineering/capabilities.html',
    extraHead: '',
    body: capabilitiesBody
  },
  {
    file: 'beyond-legal',
    title: 'Beyond Legal',
    description: 'Additional capability offerings and synthetic cross-industry workflow examples from LEO Legal Engineering & Operations.',
    canonical: 'https://leolegal.engineering/beyond-legal.html',
    extraHead: '',
    body: beyondBody
  },
  {
    file: 'approach',
    title: 'Approach',
    description: 'How LEO understands, designs, builds, evaluates, and delivers practical AI and workflow systems.',
    canonical: 'https://leolegal.engineering/approach.html',
    extraHead: '',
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
  <link rel="stylesheet" href="style.css?v=${assetVersion}">
  <script defer src="site.js?v=${assetVersion}"></script>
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
  fs.writeFileSync(p.file + '.html', html);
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
