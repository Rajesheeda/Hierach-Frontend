// Generates the static content pages (product case studies, security, privacy, terms,
// contact thank-you) from one shared layout. Header sprite and footer are copied from
// public/index.html, so edit those there first. Run: npm run pages
import fs from 'node:fs';
import path from 'node:path';

const pub = path.resolve('public');
const index = fs.readFileSync(path.join(pub, 'index.html'), 'utf8');
const sprite = index.match(/<svg width="0" height="0" class="sr-only" aria-hidden="true">[\s\S]*?<\/svg>/)[0];
const footer = index.match(/<footer class="site-footer">[\s\S]*?<\/footer>/)[0];

const ic = (n) => `<svg class="icon"><use href="#i-${n}"/></svg>`;

function page({ file, title, description, canonical, body, noindex }) {
  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${title}</title>
  <meta name="description" content="${description}">
  ${noindex ? '<meta name="robots" content="noindex">' : `<link rel="canonical" href="https://hierachai.com${canonical}">`}
  <meta name="theme-color" content="#06080d">
  <meta property="og:type" content="website">
  <meta property="og:title" content="${title}">
  <meta property="og:description" content="${description}">
  <meta property="og:image" content="https://hierachai.com/assets/hierachai-logo.png">
  <link rel="icon" href="/assets/favicon.svg" type="image/svg+xml">
  <link rel="apple-touch-icon" href="/assets/icon.png">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Instrument+Serif:ital@0;1&family=JetBrains+Mono:wght@400;500&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="/styles.css">
  <script src="/page.js" defer></script>
</head>
<body>
  <div class="backdrop" aria-hidden="true"><span class="blob b1"></span><span class="blob b2"></span><span class="blob b3"></span><span class="spot"></span><span class="grain"></span></div>
  ${sprite}

  <header class="site-header scrolled">
    <div class="container header-inner">
      <a class="brand" href="/" aria-label="HierachAI home">
        <span class="brand-mark">${ic('logo')}</span>HierachAI
      </a>
      <nav class="page-nav" aria-label="Main">
        <a class="hide-sm" href="/#products">Products</a>
        <a class="hide-sm" href="/#services">Services</a>
        <a class="hide-sm" href="/#geospatial">Satellite AI</a>
        <a class="btn btn-primary btn-sm" href="/#contact">Talk to us</a>
      </nav>
    </div>
  </header>

  <main>
${body}
  </main>

  ${footer}
</body>
</html>
`;
  const out = path.join(pub, file);
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, html);
  console.log('wrote', file);
}

const cta = (h, p) => `
    <section class="container case-cta">
      <div class="cta-panel">
        <span class="eyebrow">// Next step</span>
        <h2>${h}</h2>
        <p>${p}</p>
        <div class="hero-actions">
          <a class="btn btn-primary" href="/#contact">Talk to us ${ic('arrow')}</a>
          <a class="btn btn-ghost" href="/#hackathons">See all hackathon work</a>
        </div>
      </div>
    </section>`;

// ---------------------------------------------------------------- Public Pulse
page({
  file: 'products/public-pulse/index.html',
  canonical: '/products/public-pulse/',
  title: 'AP Public Pulse — SLA monitoring & AI prediction | HierachAI',
  description: 'AP Public Pulse monitors citizen-service deadlines across 29 services and 26 districts of Andhra Pradesh, traces each delay to its stage and predicts breaches. Runner-up at the Ratan Tata Innovation Hub.',
  body: `
    <section class="container case-hero">
      <p class="crumbs"><a href="/#hackathons">Hackathons</a> / AP Public Pulse</p>
      <span class="eyebrow">// Case study · GovTech</span>
      <h1>AP Public Pulse: every service delay, <em>traced to its stage.</em></h1>
      <p class="lead">SLA monitoring and AI prediction for Andhra Pradesh citizen services. Built on official application data from 29 services across 26 districts, Public Pulse shows where applications miss their deadlines, which stage caused the delay and which applications are likely to miss theirs next.</p>
      <div class="tag-row"><span class="tag tag-accent">Runner-up · Ratan Tata Innovation Hub</span><span class="tag">GovTech</span><span class="tag">Governance automation</span><span class="tag">Predictive AI</span></div>
      <div class="kpi-row">
        <div class="card kpi"><strong class="gradient-text">2.5M+</strong><span>citizen-service applications analysed</span></div>
        <div class="card kpi"><strong class="gradient-text">29</strong><span>government services covered</span></div>
        <div class="card kpi"><strong class="gradient-text">26</strong><span>districts of Andhra Pradesh</span></div>
        <div class="card kpi"><strong class="gradient-text">#2</strong><span>Public Pulse Hackathon, RTIH</span></div>
      </div>
    </section>

    <section class="case-block">
      <div class="container">
        <h2>The problem</h2>
        <p class="intro">Every citizen service in Andhra Pradesh, from income certificates to rice cards and land mutations, has a legally mandated deadline. Applications move through several officers before a decision, and until now there was no single place to see where they get stuck.</p>
        <div class="three-col">
          <article class="card info-card"><div class="card-icon">${ic('dash')}</div><h3>No single view</h3><p>No dashboard showed SLA breaches across all services and districts at once.</p></article>
          <article class="card info-card"><div class="card-icon">${ic('target')}</div><h3>No stage accountability</h3><p>Nobody could see which stage (village, revenue inspector or tahsildar level) caused a delay.</p></article>
          <article class="card info-card"><div class="card-icon">${ic('trend')}</div><h3>No early warning</h3><p>Breaches were discovered after the deadline had passed, not before.</p></article>
        </div>
      </div>
    </section>

    <section class="case-block">
      <div class="container">
        <h2>From village secretariat <em>to state level</em></h2>
        <p class="intro">Public Pulse follows each application through the same hierarchy officials work in, and measures every hand-off against its sub-deadline.</p>
        <ol class="stage-flow">
          <li><strong>Citizen applies</strong><span>Village or ward secretariat, or the online portal</span></li>
          <li><strong>Village level</strong><span>Verification by the village revenue officer</span></li>
          <li><strong>Revenue inspector</strong><span>Field enquiry and report</span></li>
          <li><strong>Tahsildar</strong><span>Decision and issue of the certificate</span></li>
          <li><strong>District &amp; state</strong><span>Dashboards for collectors and department heads</span></li>
        </ol>
      </div>
    </section>

    <section class="case-block">
      <div class="container">
        <h2>What it does</h2>
        <div class="three-col">
          <article class="card info-card"><div class="card-icon">${ic('chart')}</div><h3>SLA breach monitoring</h3><p>Compares the actual turnaround of every application with its mandated deadline, by service, district and stage, with a district heat-map for quick comparison.</p></article>
          <article class="card info-card"><div class="card-icon">${ic('layers')}</div><h3>Root-cause analysis</h3><p>Finds the stage with the largest overrun on each delayed application, so action goes to the right office instead of the whole chain.</p></article>
          <article class="card info-card"><div class="card-icon">${ic('cpu')}</div><h3>AI turnaround prediction</h3><p>A machine-learning ensemble predicts how many days an application will take and its breach risk, with a confidence score anchored to historical performance.</p></article>
        </div>
      </div>
    </section>

    <section class="case-block">
      <div class="container two-col">
        <article class="card info-card">
          <span class="tag">Built for</span>
          <h3>Everyone in the chain</h3>
          <ul>
            <li>Department heads tracking compliance across services</li>
            <li>District collectors and revenue officers drilling into lagging stages</li>
            <li>Citizens estimating how long their application will take</li>
          </ul>
        </article>
        <article class="card info-card">
          <span class="tag">Design principles</span>
          <h3>Rules first, AI as early warning</h3>
          <ul>
            <li>Breach decisions use the official deadlines only, so the numbers are auditable</li>
            <li>AI predictions are advisory and always show their confidence</li>
            <li>Built with Python, FastAPI, scikit-learn and React</li>
          </ul>
        </article>
      </div>
    </section>
${cta('Bring Public Pulse to <em>your department.</em>', 'We adapt Public Pulse to any service with deadlines and stages: certificates, grievances, permits or welfare schemes.')}`
});

// ------------------------------------------------------------- Agri Satellite
const sol = (n, t, icon, p) => `<article class="card info-card"><span class="tag">RTGS case ${n}</span><div class="card-icon">${ic(icon)}</div><h3>${t}</h3><p>${p}</p></article>`;
page({
  file: 'products/agri-satellite/index.html',
  canonical: '/products/agri-satellite/',
  title: 'AP Agri Satellite Suite — satellite AI for agriculture | HierachAI',
  description: 'Four satellite-AI solutions for the Agriculture Department, Government of Andhra Pradesh: wasteland crop suitability, crop sowing assessment, crop yield intelligence and parametric crop insurance.',
  body: `
    <section class="container case-hero">
      <p class="crumbs"><a href="/#hackathons">Hackathons</a> / AP Agri Satellite Suite</p>
      <span class="eyebrow">// Case study · Agriculture</span>
      <h1>AP Agri Satellite Suite: from orbit to <em>field-level action.</em></h1>
      <p class="lead">Four satellite-AI solutions built for the Agriculture Department, Government of Andhra Pradesh, through RTGS hackathons. All four were shortlisted for proof-of-concept on districts and mandals nominated by the department.</p>
      <div class="tag-row"><span class="tag tag-accent">4 POCs · RTGS AP</span><span class="tag">Satellite imaging</span><span class="tag">Crop intelligence</span><span class="tag">Agri insurance</span></div>
      <div class="kpi-row">
        <div class="card kpi"><strong class="gradient-text">4</strong><span>proof-of-concepts shortlisted by the department</span></div>
        <div class="card kpi"><strong class="gradient-text">S1 + S2</strong><span>Sentinel radar and optical imagery, cloud or no cloud</span></div>
        <div class="card kpi"><strong class="gradient-text">Parcel</strong><span>to village-level maps, statistics and alerts</span></div>
        <div class="card kpi"><strong class="gradient-text">Kharif · Rabi</strong><span>season-long monitoring, sowing to harvest</span></div>
      </div>
    </section>

    <section class="case-block">
      <div class="container">
        <h2>Four solutions, <em>one satellite backbone</em></h2>
        <p class="intro">Each solution answers a question the department asks every season, using the same pipeline of satellite time-series, weather data and department records.</p>
        <div class="two-col">
          ${sol('100076', 'Crop suitability for culturable wastelands', 'map', 'Parcel-scale maps of culturable wastelands from multi-temporal Sentinel data, with village-wise statistics, conversion potential and crop suitability based on soil, water availability and terrain.')}
          ${sol('100081', 'Automated crop sowing assessment', 'leaf', 'Fortnightly sowing status for every parcel, reconciled with e-Panta crop records, plus a fallow-land advisory with crop recommendations and alerts for field officers.')}
          ${sol('100078', 'Crop yield intelligence', 'trend', 'Village-level yield estimates at mid-season, pre-harvest and post-harvest for paddy, tur and Bengal gram, with production forecasts from mid-season to harvest.')}
          ${sol('100075', 'Parametric insurance &amp; disaster loss assessment', 'shield', 'Parametric triggers from rainfall and satellite indices, combined with satellite loss assessment and smartphone photo analytics for faster, objective compensation.')}
        </div>
      </div>
    </section>

    <section class="case-block">
      <div class="container">
        <h2>How it works</h2>
        <ol class="stage-flow">
          <li><strong>Acquire</strong><span>Sentinel-2 optical, Sentinel-1 radar, weather and rainfall data</span></li>
          <li><strong>Combine</strong><span>Department records such as e-Panta and cadastral parcels</span></li>
          <li><strong>Process</strong><span>Cloud masking, vegetation and water indices, crop time-series</span></li>
          <li><strong>Model</strong><span>Machine-learning classifiers and crop-phenology models</span></li>
          <li><strong>Deliver</strong><span>Maps, village dashboards, alerts and reports for officers</span></li>
        </ol>
      </div>
    </section>
${cta('Satellite intelligence for <em>your region.</em>', 'We build crop monitoring, land-use and disaster-loss solutions for departments, insurers and agri-businesses.')}`
});

// ---------------------------------------------------------- Security & trust
const tc = (icon, h, p) => `<article class="card info-card"><div class="card-icon">${ic(icon)}</div><h3>${h}</h3><p>${p}</p></article>`;
page({
  file: 'security/index.html',
  canonical: '/security/',
  title: 'Security & trust — HierachAI',
  description: 'How HierachAI protects data in its AI deployments: on-prem and private-cloud options, role-based access, human approval, audit trails and alignment with India\'s DPDP Act.',
  body: `
    <section class="container case-hero">
      <span class="eyebrow">// Security &amp; trust</span>
      <h1>AI you can deploy <em>where your data lives.</em></h1>
      <p class="lead">Government departments and enterprises trust us with sensitive records. These are the principles every HierachAI deployment is built on.</p>
    </section>
    <section class="case-block">
      <div class="container three-col">
        ${tc('cpu', 'Your choice of deployment', 'Run HierachAI on your own servers, in a private cloud or as managed SaaS. On-prem deployments keep data inside your network and in India.')}
        ${tc('human', 'Humans approve what matters', 'Agents prepare, summarise and route work. Consequential actions wait for approval by the responsible officer.')}
        ${tc('layers', 'Role-based access', 'Each agent works for one role and sees only what that role is allowed to see, as set in the Role Rule Book.')}
        ${tc('link', 'Traceable answers', 'The Summary Lineage Engine links every answer back to the updates and documents it came from, so it can be checked.')}
        ${tc('shield', 'Data minimisation', 'We collect only what a workflow needs, and can redact personal data before it reaches a language model.')}
        ${tc('bot', 'Model choice', 'The platform is model-agnostic. You can choose the language model, including Indian-language models and models hosted on your own infrastructure.')}
      </div>
    </section>
    <section class="case-block">
      <div class="container two-col">
        <article class="card info-card">
          <span class="tag">Data protection</span>
          <h3>Designed around India's DPDP Act, 2023</h3>
          <p>Deployments follow the principles of the Digital Personal Data Protection Act: a clear purpose for each data set, minimal collection, access limited by role, and a named contact for grievances. Data processing terms are agreed with each client before go-live.</p>
        </article>
        <article class="card info-card">
          <span class="tag">Verifiable credentials</span>
          <h3>Certificates that can't be faked</h3>
          <p>Every internship and training certificate we issue has a unique ID and QR code that resolves to our own records at <a href="/verify/">hierachai.com/verify</a>.</p>
        </article>
      </div>
    </section>
    <section class="case-block">
      <div class="container">
        <div class="card info-card">
          <span class="tag">Responsible disclosure</span>
          <h3>Found a security issue?</h3>
          <p>Email <a href="mailto:founder@hierachai.com?subject=Security%20report">founder@hierachai.com</a> with the subject "Security report". Please give us reasonable time to fix the issue before sharing it publicly. We reply to every report.</p>
        </div>
      </div>
    </section>
${cta('Security questions for <em>your procurement?</em>', 'We are happy to walk your IT and security teams through the architecture and deployment options.')}`
});

// ------------------------------------------------------------------ Privacy
page({
  file: 'privacy/index.html',
  canonical: '/privacy/',
  title: 'Privacy policy — HierachAI',
  description: 'How HierachAI Technologies Private Limited collects, uses and protects personal data on hierachai.com.',
  body: `
    <section class="container page">
      <div class="doc">
        <span class="eyebrow">// Legal</span>
        <h1>Privacy policy</h1>
        <p class="updated">Last updated: 18 December 2026</p>
        <p>This policy explains how HierachAI Technologies Private Limited ("HierachAI", "we") handles personal data collected through hierachai.com. It is written to meet India's Digital Personal Data Protection Act, 2023.</p>

        <h2>What we collect</h2>
        <ul>
          <li><strong>Contact form:</strong> your name, organisation, email, optional phone number, area of interest and message.</li>
          <li><strong>Certificates:</strong> for interns and trainees we issue certificates to, we keep the name, programme, role, dates, skills, grade and email. The email is never shown publicly.</li>
          <li><strong>Technical data:</strong> our hosting provider keeps standard server logs (such as IP address and browser type) for security and reliability. We do not use advertising or analytics cookies.</li>
        </ul>

        <h2>How we use it</h2>
        <ul>
          <li>To reply to your enquiry and continue the conversation you started.</li>
          <li>To issue certificates and let anyone confirm a certificate is genuine on our <a href="/verify/">verification page</a>, which shows only the name, programme, role, dates and status.</li>
          <li>To keep the website secure.</li>
        </ul>
        <p>We do not sell personal data or use it for advertising.</p>

        <h2>Who processes it</h2>
        <p>The website and its data are hosted by Netlify, Inc. Web fonts are loaded from Google Fonts, which receives your IP address when the page loads. We share data with no one else unless the law requires it.</p>

        <h2>How long we keep it</h2>
        <ul>
          <li>Enquiries: up to 24 months after our last contact, unless we start working together.</li>
          <li>Certificate records: for as long as the certificate needs to be verifiable, so that employers can check it.</li>
        </ul>

        <h2>Your rights</h2>
        <p>You can ask to see, correct or delete your personal data, withdraw consent, or raise a grievance. Write to <a href="mailto:founder@hierachai.com?subject=Privacy%20request">founder@hierachai.com</a> with the subject "Privacy request". We reply within 30 days. If you are not satisfied, you may complain to the Data Protection Board of India.</p>

        <h2>Contact</h2>
        <p>Grievance contact: E Nagamani, Founder &amp; Director<br>HierachAI Technologies Private Limited, Andhra Pradesh, India<br><a href="mailto:founder@hierachai.com">founder@hierachai.com</a></p>
        <p>We will post any change to this policy on this page and update the date above.</p>
      </div>
    </section>`
});

// -------------------------------------------------------------------- Terms
page({
  file: 'terms/index.html',
  canonical: '/terms/',
  title: 'Terms of use — HierachAI',
  description: 'Terms of use for the hierachai.com website.',
  body: `
    <section class="container page">
      <div class="doc">
        <span class="eyebrow">// Legal</span>
        <h1>Terms of use</h1>
        <p class="updated">Last updated: 18 December 2026</p>
        <p>These terms apply to your use of hierachai.com, run by HierachAI Technologies Private Limited (CIN U62013AP2025PTC121714). By using the site you agree to them.</p>

        <h2>Information on this site</h2>
        <p>Content on this site describes our products, services and projects for general information. It is not an offer or a contract. Product capabilities, pilots and results are described as accurately as we can; specific commitments are made only in a signed agreement.</p>

        <h2>Intellectual property</h2>
        <p>The HierachAI name, logo, text, designs and software shown on this site belong to HierachAI Technologies Private Limited or its licensors. You may share links to the site, but you may not copy or reuse its content or branding without written permission.</p>

        <h2>Certificates</h2>
        <p>Only certificates that show as valid on our <a href="/verify/">verification page</a> were issued by HierachAI. Creating, altering or presenting a fake HierachAI certificate is prohibited, and we may report it.</p>

        <h2>Acceptable use</h2>
        <p>Do not try to break, overload or gain unauthorised access to the site or its systems, and do not use the contact form to send spam or harmful content.</p>

        <h2>Links</h2>
        <p>Links to other websites, including government portals and our live demo, are provided for convenience. We are not responsible for the content of sites we do not run.</p>

        <h2>Liability</h2>
        <p>The site is provided "as is". To the extent the law allows, HierachAI is not liable for losses arising from use of the site.</p>

        <h2>Governing law</h2>
        <p>These terms are governed by the laws of India, and the courts of Andhra Pradesh have jurisdiction.</p>

        <h2>Contact</h2>
        <p>Questions about these terms: <a href="mailto:founder@hierachai.com">founder@hierachai.com</a>. See also our <a href="/privacy/">privacy policy</a>.</p>
      </div>
    </section>`
});

// ------------------------------------------------------------ Contact thanks
page({
  file: 'contact/thanks/index.html',
  noindex: true,
  title: 'Thank you — HierachAI',
  description: 'Your message has been sent to HierachAI.',
  body: `
    <section class="container thanks">
      <div class="result-badge">${ic('check')}</div>
      <span class="eyebrow">// Message sent</span>
      <h1>Thank you. <em>We'll be in touch.</em></h1>
      <p>Your message has reached our team. We reply within two working days. For anything urgent, email <a href="mailto:founder@hierachai.com">founder@hierachai.com</a>.</p>
      <div class="hero-actions">
        <a class="btn btn-primary" href="/">Back to home</a>
        <a class="btn btn-ghost" href="/#products">See our products</a>
      </div>
    </section>`
});
