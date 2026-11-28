import { cp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { card, esc, projectContent, projectDescription, projectPath } from './public/_worker.js';

const readJson = (file) => readFile(new URL(file, import.meta.url), 'utf8').then(JSON.parse);
const [site, work] = await Promise.all([readJson('./content/site.json'), readJson('./content/work.json')]);
const output = new URL('./dist/', import.meta.url);
const origin = process.env.SITE_URL ? new URL(process.env.SITE_URL).origin : '';
const preview = process.env.CF_PAGES_BRANCH && process.env.CF_PAGES_BRANCH !== (process.env.PRODUCTION_BRANCH || 'main');
const email = 'mailto:' + site.email;
const links = [['/', 'About'], ['/work/', 'Work'], ['/services/', 'Services'], ['/contact/', 'Contact']];
const external = ' target="_blank" rel="noopener"';
const pill = (url, label, style = '', outside = false) =>
  `<a class="pill ${style}" href="${esc(url)}"${outside ? external : ''}>${esc(label)}</a>`;
const social = (href, label) => `<a href="${esc(href)}"${external}>${esc(label)}</a>`;
const mark = '<span class="brand-icon" aria-hidden="true"></span>rahman<span class="brand-period">.</span>';

function nav(route) {
  return `<span class="scroll-sentinel" id="top" aria-hidden="true"></span><header class="site-header shell"><div class="header-bar glass">
    <a class="wordmark" href="/" aria-label="Rahman home">${mark}</a>
    <nav class="primary-nav" id="primary-nav" aria-label="Primary navigation">
      ${links.map(([path,title])=>`<a href="${path}"${path === '/contact/' ? ' class="nav-contact"' : ''}${route === path || (path === '/work/' && route.startsWith(path)) ? ' aria-current="page"' : ''}>${title}</a>`).join('')}
    </nav>
    <div class="header-controls">
      <button class="mobile-menu icon-button" type="button" aria-controls="primary-nav" aria-expanded="false" hidden>Menu</button>
      <button type="button" class="theme-toggle icon-button" aria-label="Switch to light mode" hidden><span class="theme-icon" aria-hidden="true"></span></button>
    </div>
  </div></header>`;
}

const footer = `<footer class="site-footer shell">
  <div><a class="wordmark" href="/" aria-label="Rahman home">${mark}</a><p>${esc(site.location)}</p></div>
  <nav class="social-links" aria-label="Social links">${social(site.linkedin, 'LinkedIn')}${social(site.behance, 'Behance')}${social(site.instagram, 'Instagram')}${social(site.whatsapp, 'WhatsApp')}<a href="${email}">Email</a></nav>
  <a class="subtle-link" href="#top">Back to top</a>
</footer>`;

const dialog = `<dialog class="media-dialog glass" aria-labelledby="media-title">
  <div class="dialog-bar"><h2 id="media-title"></h2><button class="pill media-expand" type="button" aria-pressed="false" hidden>Fullscreen</button><form method="dialog"><button class="icon-button close-dialog" aria-label="Close media">×</button></form></div>
  <div class="dialog-body"></div><div class="dialog-footer"></div>
</dialog>`;

function layout(route, title, description, content, {notFound = false, shareImage = '/assets/share.webp'} = {}) {
  const fullTitle = title ? title + ' | ' + site.name : site.name + ' | Graphic Designer, Video Editor & Cinematographer';
  const canonical = origin && !preview && !notFound ? origin + route : '';
  const profile = { '@context': 'https://schema.org', '@type': 'Person', name: site.name, jobTitle: ['Graphic Designer', 'Video Editor', 'Cinematographer'], address: {'@type':'PostalAddress', addressLocality:'New Delhi', addressCountry:'IN'}, sameAs: [site.behance, site.instagram, site.linkedin], ...(canonical ? {url: canonical, image: origin + '/assets/portrait.webp'} : {}) };
  return `<!doctype html>
<html lang="en" data-theme="dark"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(fullTitle)}</title><meta name="description" content="${esc(description)}">
${preview || notFound ? '<meta name="robots" content="noindex">' : ''}
${canonical ? '<link rel="canonical" href="' + esc(canonical) + '"><meta property="og:url" content="' + esc(canonical) + '">' : ''}
<meta name="theme-color" content="#170b10">
<meta property="og:site_name" content="Rahmanicfolio"><meta property="og:type" content="${route === '/' ? 'profile' : 'website'}">
<meta property="og:title" content="${esc(fullTitle)}"><meta property="og:description" content="${esc(description)}">
<meta name="twitter:card" content="summary_large_image">
${canonical ? '<meta property="og:image" content="' + esc(origin + shareImage) + '"><meta property="og:image:alt" content="' + esc(title || 'Shaquib Rahman, independent creative') + '">' : ''}
<script src="/theme.js"></script>
<link rel="icon" href="/assets/favicon.png"><link rel="stylesheet" href="/site.css">
<link rel="preload" as="font" href="/assets/dm-sans.woff2" type="font/woff2" crossorigin>
<script src="/site.js" defer></script>
${route === '/' ? '<script type="application/ld+json">' + JSON.stringify(profile).replaceAll('<','\\u003c') + '</script>' : ''}
</head><body><a class="skip" href="#main">Skip to content</a>${nav(route)}<main id="main" tabindex="-1">${content}</main>${footer}${dialog}</body></html>\n`;
}

const orbit = '<div class="orbit" aria-hidden="true"><i></i><i></i><i></i></div>';
const pick = (entries, ids) => ids.map(id => entries.find(entry => entry.id === id)).filter(Boolean);
const featuredDesign = pick(work.design, site.featuredDesign);
const featuredFilm = pick(work.films, site.featuredFilm);
const ordered = (featured, entries) => [...new Set([...featured, ...entries])];
const galleryPath = { design: '/work/design/', film: '/work/film/' };
const tag = (label) => `<p class="eyebrow"><span></span>${esc(label)}</p>`;

const grid = (entries, type) => `<div class="work-grid ${type}-grid" data-managed-work="${type}">${entries.map(entry => card(entry, type)).join('')}</div>`;

function gallerySection(title, entries, type) {
  return `<section class="gallery-section" data-reveal><div class="section-head"><h2>${esc(title)}</h2>${pill(galleryPath[type], type === 'design' ? 'All design projects' : 'All films')}</div>${grid(entries,type)}</section>`;
}

function pageIntro(label, title, description, actions = '') {
  return `<section class="secondary-hero shell"><div class="secondary-panel glass"><div class="secondary-copy">
    ${tag(label)}<h1>${esc(title)}</h1><p class="intro-copy">${esc(description)}</p>${actions}
  </div><div class="secondary-art">${orbit}</div></div></section>`;
}

const contactStrip = `<section id="contact" class="shell bottom-section" data-reveal><div class="invite-panel glass">
  <div>${tag('Contact')}<h2>Have something in mind?</h2></div>${pill('/contact/','Let’s talk','primary')}
</div></section>`;

const bio = `<section class="shell biography-section" id="about" data-reveal>
  <article class="biography-panel glass">
    <div class="biography-heading">${tag('About me')}<h2>Visuals with a point of view.</h2></div>
    <div class="bio-copy">${site.bio.map(paragraph=>'<p>'+esc(paragraph)+'</p>').join('')}</div>
  </article>
  <aside class="profile-panel glass" aria-labelledby="profile-heading">
    <div class="profile-heading"><div>
      ${tag('Professional profile')}
      <h2 id="profile-heading">${esc(site.name)}</h2>
    </div><span class="profile-icon" aria-hidden="true">in</span></div>
    <dl class="profile-facts">
      <div><dt>Practice</dt><dd>Freelance graphic design and video editing</dd></div>
      <div><dt>Experience</dt><dd>Over five years in creative work</dd></div>
      <div><dt>Based in</dt><dd>${esc(site.location)}</dd></div>
    </dl>
    ${pill(site.linkedin,'View LinkedIn profile','',true)}
  </aside>
</section>`;

function professionalHistory(title, entries, id) {
  if (!entries.length) return '';
  return `<section class="career-panel glass" data-tilt="career" aria-labelledby="${id}">
    <h2 id="${id}">${esc(title)}</h2>
    <ol class="career-list">${entries.map(({title, organization, employment, period, location, description}) => `<li>
      <div class="career-entry">
        <h3>${esc(title)}</h3>
        <p class="career-organization">${esc([organization, employment].filter(Boolean).join(' · '))}</p>
      </div>
      ${period || location || description ? `<div class="career-details">
        ${period || location ? '<p class="career-meta">' + esc([period, location].filter(Boolean).join(' · ')) + '</p>' : ''}
        ${description ? '<p class="career-description">' + esc(description) + '</p>' : ''}
      </div>` : ''}
    </li>`).join('')}</ol>
  </section>`;
}

const {experience = [], education = []} = site.professionalDetails ?? {};
const professionalDetails = experience.length || education.length
  ? `<div class="shell career-section" data-reveal>
      ${professionalHistory('Experience', experience, 'experience-heading')}
      ${professionalHistory('Education', education, 'education-heading')}
    </div>`
  : '';

const reelMedia = 'href="/assets/hero.mp4" data-media="reel" data-title="Cinematography reel" data-image="/assets/hero.webp" data-video="/assets/hero.mp4"';
const reel = `<a class="reel-tile glass" data-tilt="reel" ${reelMedia}>
  <img src="/assets/hero.webp" srcset="/assets/hero-small.webp 800w, /assets/hero.webp 1600w" sizes="(max-width: 44rem) 92vw, (max-width: 116rem) 90vw, 108rem" alt="" loading="lazy" decoding="async" width="1600" height="680">
  <span class="reel-caption"><span class="play" aria-hidden="true"></span><span>Play cinematography reel</span></span>
</a>`;

const spotlight = `<section class="shell featured-section" id="selected-work" aria-labelledby="selected-heading">
  <div class="section-head" data-reveal><div>${tag('Portfolio')}<h2 id="selected-heading">Selected work</h2></div>${pill('/work/','View full portfolio')}</div>
  <div class="spotlight-grid">
    ${site.spotlight.map(({type,id,summary}, index) => {
      const entries = type === 'design' ? work.design : work.films;
      const entry = entries.find(project => project.id === id);
      const sizes = index === 0 ? '(max-width: 44rem) 92vw, (max-width: 116rem) 50vw, 60rem' : '(max-width: 44rem) 92vw, (max-width: 116rem) 17vw, 20rem';
      return entry ? card(entry, type, summary, sizes) : '';
    }).join('')}
  </div>
</section>`;

const home = `<section class="about-hero" aria-labelledby="hero-heading">
  <div class="hero-copy">${tag('Shaquib Rahman · Independent creative')}<h1 id="hero-heading"><span>I design identities.</span> <span>I craft stories.</span> <span>I make things move.</span></h1>
    <p class="intro-copy">I’m a graphic designer, video editor and cinematographer based in New Delhi.</p>
    <div class="action-row">${pill('#selected-work','Explore my work','primary')}<a class="pill hero-reel" ${reelMedia}><span class="play" aria-hidden="true"></span>Play showreel</a></div>
  </div>
  <div class="portrait-stage">
    <figure class="portrait-shell glass" data-tilt="portrait">
      <div class="portrait-image"><img src="/assets/portrait.webp" srcset="/assets/portrait-small.webp 560w, /assets/portrait.webp 1100w" sizes="(max-width: 44rem) min(92vw, 26.5rem), min(44vw, 38rem)" alt="Shaquib Rahman against a red backdrop" width="1100" height="1377" fetchpriority="high"></div>
      <figcaption class="portrait-label glass"><span class="portrait-location" aria-hidden="true"></span>${esc(site.location)}</figcaption>
    </figure>
  </div>
</section>
<div class="shell discipline-strip glass" aria-label="Specialties">
  <a href="/work/design/"><span class="discipline-mark design-mark" aria-hidden="true"></span>Graphic design</a>
  <a href="/work/film/"><span class="discipline-mark motion-mark" aria-hidden="true"></span>Video &amp; motion</a>
  <a href="/services/#cinematography"><span class="discipline-mark cinema-mark" aria-hidden="true"></span>Cinematography</a>
</div>
${spotlight}
<section class="shell home-reel" data-reveal><div class="section-head"><div>${tag('In motion')}<h2>See the work in motion.</h2><p>Selected scenes from my cinematography and editing portfolio.</p></div>${pill('/work/film/','Browse video work')}</div>${reel}</section>
${bio}
${professionalDetails}
${contactStrip}`;

const workIndex = `${pageIntro('Portfolio','Selected work.','Graphic design, video editing, motion graphics and cinematography.', '<div class="action-row">' + pill('#design','Graphic design','primary') + pill('#motion','Video & motion') + '</div>')}
<div class="shell galleries">
  <div id="design">${gallerySection('Graphic design', featuredDesign, 'design')}</div>
  <div id="motion">${gallerySection('Video & motion', featuredFilm, 'film')}</div>
  <section class="work-reel" data-reveal>${reel}</section>
</div>${contactStrip}`;

function archivePage(label, title, description, entries, type) {
  const categories = [...new Set(entries.map(entry=>entry.category))];
  return `${pageIntro(label,title,description,'<div class="action-row">'+pill('/work/','All work')+pill(type === 'design' ? '/work/film/' : '/work/design/',type === 'design' ? 'Video & motion' : 'Graphic design')+'</div>')}
  <section class="shell archive-section" aria-label="${esc(label)}">
    <div class="catalog-tools glass" hidden>
      <div class="filter-list" role="group" aria-label="Filter projects"><button type="button" data-filter="" aria-pressed="true">All</button>${categories.map(category=>'<button type="button" data-filter="'+esc(category)+'" aria-pressed="false">'+esc(category)+'</button>').join('')}</div>
      <label class="catalog-search"><span class="visually-hidden">Search projects</span><span class="search-icon" aria-hidden="true"></span><input type="search" placeholder="Search projects" autocomplete="off"></label>
    </div>
    <p class="filter-count" role="status" data-filter-status></p>
    <div class="empty-projects glass" hidden><p>No matching projects.</p><button class="pill" type="button" data-reset-filters>Clear filters</button></div>
    ${grid(entries, type)}
  </section>${contactStrip}`;
}

const serviceIds = ['graphic-design','video-motion','cinematography'];
const approach = `<section class="shell approach-section" aria-labelledby="approach-heading" data-reveal>
  <div class="section-head"><div>${tag('Process')}<h2 id="approach-heading">From brief to delivery.</h2></div></div>
  <ol class="approach-list glass">${site.approach.map(step =>
    `<li><h3>${esc(step.title)}</h3><p>${esc(step.description)}</p></li>`
  ).join('')}</ol>
</section>`;

const services = `${pageIntro('Services', 'What I do.', 'Design, editing and camera work for creators and brands.') }
<section id="services" class="shell service-grid" aria-label="Creative services">
  ${site.services.map((service,index)=>`<article id="${serviceIds[index]}" class="service-card glass" data-reveal>
    <span class="service-symbol discipline-mark ${['design-mark','motion-mark','cinema-mark'][index]}" aria-hidden="true"></span>
    <div><h2>${esc(service.name)}</h2><p>${esc(service.description)}</p></div>
    <details><summary>What’s included<span class="detail-toggle" aria-hidden="true"></span></summary><ul>${service.items.map(item=>'<li>'+esc(item)+'</li>').join('')}</ul></details>
    ${pill('/contact/?service='+encodeURIComponent(service.name),'Discuss a project')}
  </article>`).join('')}
</section>${approach}${contactStrip}`;

const contact = `<section class="shell contact-hero">
  <div class="contact-intro">${tag('Contact')}<h1>Let’s make<br>something <span class="accent">move.</span></h1>
    <p class="intro-copy">Tell me what you’re working on, what you need, and when you’d like to launch.</p>
  </div>
  <div class="contact-frame glass">
    <h2>Tell me about your project</h2>
    <form class="inquiry-form" data-email="${esc(site.email)}" data-whatsapp="${esc(site.whatsapp)}" hidden>
      <fieldset><legend>What do you need?</legend><div class="choice-list">
      ${[...site.services.map(service=>service.name),'Something else'].map(service=>`<label><input type="radio" name="service" value="${esc(service)}"><span>${esc(service)}</span></label>`).join('')}
      </div></fieldset>
      <label class="message-field" for="brief">Project brief <span>(optional)</span></label>
      <textarea id="brief" name="brief" rows="4" maxlength="1300" placeholder="A few lines about your idea, deliverables or timeline"></textarea>
      <div class="contact-actions"><button class="pill primary" type="submit">Open email draft</button><button class="pill" type="submit" value="whatsapp">Continue on WhatsApp</button></div>
    </form>
    <a class="subtle-link direct-email" href="${email}">${esc(site.email)}</a>
    <button class="copy-button pill" type="button" data-copy-email="${esc(site.email)}" hidden>Copy email</button>
    <p data-contact-status class="contact-status" role="status"></p>
  </div>
</section>
<section class="shell contact-links" aria-label="Other ways to reach Rahman" data-reveal>
  <div class="channel-card glass"><h2>LinkedIn</h2><p>Connect with me professionally.</p>${pill(site.linkedin,'Open LinkedIn','',true)}</div>
  <div class="channel-card glass"><h2>WhatsApp</h2><p>Start a conversation about a project.</p>${pill(site.whatsapp,'Open WhatsApp','',true)}</div>
  <div class="channel-card glass"><h2>Instagram</h2><p>Follow recent films and behind-the-scenes work.</p>${pill(site.instagram,'Open Instagram','',true)}</div>
  <div class="channel-card glass"><h2>Behance</h2><p>Explore the full design case studies.</p>${pill(site.behance,'Open Behance','',true)}</div>
</section>`;

const designDescription = 'Brand identities, posters, campaign artwork and illustration.';
const filmDescription = 'Long-form edits, motion graphics, social films and interiors.';
const pages = [
  ['/', '', site.description, home],
  ['/work/', 'Portfolio', 'Explore graphic design, video editing, motion graphics and cinematography by Shaquib Rahman.', workIndex],
  ['/work/design/', 'Graphic Design', designDescription, archivePage('Design portfolio','Graphic design.',designDescription,ordered(featuredDesign,work.design),'design')],
  ['/work/film/', 'Video & Motion', filmDescription, archivePage('Film portfolio','Video & motion.',filmDescription,ordered(featuredFilm,work.films),'film')],
  ['/services/', 'Creative Services', 'Graphic design, video editing, motion graphics and cinematography services by Shaquib Rahman.', services],
  ['/contact/', 'Contact', 'Get in touch with Shaquib Rahman to discuss a design, editing or cinematography project.', contact],
  ['/404.html', 'Page Unavailable', 'The requested page could not be found.', pageIntro('404','Off frame.','This page couldn’t be found.', '<div class="action-row">' + pill('/','Back to About','primary') + '</div>'), {notFound:true}],
];

const projectSummaries = new Map(site.spotlight.map(project => [projectPath(project.type,project.id), project.summary]));
const catalog = [];
for (const [type, entries] of [['design',ordered(featuredDesign,work.design)], ['film',ordered(featuredFilm,work.films)]]) {
  entries.forEach((entry,index) => {
    const path = projectPath(type,entry.id);
    const neighbors = [entries[index + 1], entries[index - 1], entries[0]].filter(item => item && item !== entry);
    const related = [...new Set(neighbors)].slice(0,2);
    const summary = projectSummaries.get(path) || '';
    catalog.push({...entry,type,summary,related:related.map(item => item.id)});
    pages.push([path,entry.title,projectDescription(entry,type),projectContent(entry,type,summary,related),
      entry.image ? {shareImage:'/assets/' + entry.image} : {}]);
  });
}

await rm(output, {recursive:true,force:true});
await cp(new URL('./public/', import.meta.url), output, {recursive:true});
const worker = new URL('_worker.js',output);
const source = await readFile(worker,'utf8');
const catalogLine = 'const originalProjects = []; // Filled by build.mjs.';
if (!source.includes(catalogLine)) throw new Error('The Work editor catalog could not be built.');
await writeFile(worker,source.replace(catalogLine,() => 'const originalProjects = ' + JSON.stringify(catalog) + ';'));
const projectShell = ['/work/project-shell/','Project unavailable','This project could not be found.',pageIntro('Work','Project unavailable.','Browse the portfolio to see more work.',pill('/work/','Back to Work','primary')),{notFound:true}];
for (const [route,title,description,content,options] of [...pages,projectShell]) {
  const file = new URL('.' + route + (route.endsWith('/') ? 'index.html' : ''), output);
  await mkdir(new URL('./',file), {recursive:true});
  await writeFile(file, layout(route,title,description,content,options));
}
if (origin && !preview) {
  const urls = pages.filter(([route]) => route.endsWith('/')).map(([route])=>'<url><loc>'+esc(origin+route)+'</loc></url>').join('');
  await writeFile(new URL('sitemap.xml',output),'<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+urls+'</urlset>\n');
}
await writeFile(new URL('robots.txt',output), preview ? 'User-agent: *\nDisallow: /\n' : 'User-agent: *\nAllow: /\n' + (origin ? 'Sitemap: ' + origin + '/sitemap.xml\n' : ''));
console.log('Built ' + pages.length + ' pages in dist/.');
