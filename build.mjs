import { cp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';

const readJson = async (file) => JSON.parse(await readFile(new URL(file, import.meta.url), 'utf8'));
const [site, work] = await Promise.all([readJson('./content/site.json'), readJson('./content/work.json')]);
const output = new URL('./dist/', import.meta.url);
const originInput = process.env.SITE_URL;
const origin = originInput ? new URL(originInput).origin : '';
const preview = process.env.CF_PAGES_BRANCH && process.env.CF_PAGES_BRANCH !== (process.env.PRODUCTION_BRANCH || 'main');
const esc = (value) => String(value).replace(/[&<>"']/g, (char) => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
const assets = '/assets/';
const email = 'mailto:' + site.email;
const photoWork = work.films.filter((entry) => entry.category === 'Cinematography' && entry.image && !['1cKwVxrPNW7JosimFBEbAQDypGlrY-LKs','1m0uIaz4ajps1_zdJL_6UdrzgkbT265P0'].includes(entry.id));
const pick = (entries, ids) => ids.map(id => entries.find(entry => entry.id === id)).filter(Boolean);
const link = (url, label, cls = '') => '<a class="' + cls + '" href="' + esc(url) + '">' + esc(label) + '</a>';
const external = (url, label, cls = '') => '<a class="' + cls + '" href="' + esc(url) + '" target="_blank" rel="noopener">' + esc(label) + '</a>';
const pill = (url, label, cls = '') => '<a class="pill ' + cls + '" href="' + esc(url) + '">' + esc(label) + '</a>';
const externalPill = (url, label, cls = '') => '<a class="pill ' + cls + '" href="' + esc(url) + '" target="_blank" rel="noopener">' + esc(label) + '</a>';
const intro = (tag, heading, text = '') => '<p class="eyebrow">' + esc(tag) + '</p><h2>' + esc(heading) + '</h2>' + (text ? '<p class="section-copy">' + esc(text) + '</p>' : '');

const nav = (route) => {
  const active = (path) => route === path || (path === '/work/' && route.startsWith('/work/')) ? ' aria-current="page"' : '';
  return `<header class="site-header" id="top"><div class="shell header-inner">
    <a class="wordmark" href="/" aria-label="Rahman home">RAHMAN<span>.</span></a>
    <button class="mobile-menu" type="button" aria-controls="primary-nav" aria-expanded="false" hidden>Menu</button>
    <nav class="primary-nav" id="primary-nav" aria-label="Primary navigation">
      <a href="/work/"${active('/work/')}>Work</a><a href="/#services">Services</a><a href="/about/"${active('/about/')}>About</a><a href="/#contact">Contact</a>
    </nav>
    <button type="button" class="theme-toggle" aria-label="Switch to light mode" hidden><span class="theme-icon" aria-hidden="true"></span></button>
    ${pill('/#contact', "Let’s talk", 'header-cta')}
  </div></header>`;
};

const footer = `<footer class="site-footer"><div class="shell footer-inner">
  <div><a class="wordmark" href="/" aria-label="Rahman home">RAHMAN<span>.</span></a><p>Independent creative · ${esc(site.location)}</p></div>
  <nav aria-label="Social links">${external(site.behance, 'Behance')}${external(site.instagram, 'Instagram')}${external(site.whatsapp, 'WhatsApp')}${link(email, 'Email')}</nav>
  <a class="to-top" href="#top">Back to top </a>
</div></footer>`;

const dialog = `<dialog class="media-dialog" aria-labelledby="media-title">
  <div class="dialog-bar"><h2 id="media-title"></h2><form method="dialog"><button class="close-dialog" aria-label="Close media">×</button></form></div>
  <div class="dialog-body"></div><div class="dialog-footer"></div>
</dialog>`;

function layout(route, title, description, contents, {image = 'share.webp', notFound = false} = {}) {
  const fullTitle = title ? title + ' | ' + site.name : site.name + ' | Graphic Designer, Video Editor & Cinematographer';
  const canonical = origin && !preview && !notFound ? origin + route : '';
  const profile = { '@context': 'https://schema.org', '@type': 'Person', name: site.name, jobTitle: ['Graphic Designer', 'Video Editor', 'Cinematographer'], address: {'@type':'PostalAddress', addressLocality:'New Delhi', addressCountry:'IN'}, sameAs: [site.behance, site.instagram], ...(canonical ? {url: origin + '/about/', image: origin + assets + 'portrait.webp'} : {}) };
  return `<!doctype html>
<html lang="en" data-theme="dark"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(fullTitle)}</title><meta name="description" content="${esc(description)}">
${preview || notFound ? '<meta name="robots" content="noindex">' : ''}
${canonical ? '<link rel="canonical" href="' + esc(canonical) + '"><meta property="og:url" content="' + esc(canonical) + '">' : ''}
<meta name="theme-color" content="#151513">
<meta property="og:site_name" content="Rahman"><meta property="og:type" content="${route === '/about/' ? 'profile' : 'website'}">
<meta property="og:title" content="${esc(fullTitle)}"><meta property="og:description" content="${esc(description)}">
<meta name="twitter:card" content="summary_large_image">
${canonical ? '<meta property="og:image" content="' + esc(origin + assets + image) + '"><meta property="og:image:alt" content="Work by Shaquib Rahman">' : ''}
<link rel="icon" href="/assets/favicon.png"><link rel="stylesheet" href="/site.css">
<link rel="preload" as="font" href="/assets/barlow-condensed.woff2" type="font/woff2" crossorigin>
<script src="/theme.js"></script><script src="/site.js" defer></script>
${route === '/' || route === '/about/' ? '<script type="application/ld+json">' + JSON.stringify(profile).replaceAll('<','\\u003c') + '</script>' : ''}
</head><body><a class="skip" href="#main">Skip to content</a>${nav(route)}<main id="main" tabindex="-1">${contents}</main>${footer}${dialog}</body></html>\n`;
}

const galleryLink = {design: '/work/design/', film: '/work/film/', still: '/work/stills/'};
const categoryClass = {design:'design',film:'film',still:'still'};
function card(entry, type) {
  const title = esc(entry.title);
  const media = entry.image ? assets + entry.image : '';
  const ref = type === 'still' ? media : entry.url;
  const action = type === 'film' ? '<span class="play play-small" aria-hidden="true"></span>' : '<span class="detail-icon" aria-hidden="true">' + ('+') + '</span>';
  return `<article class="work-card ${categoryClass[type]}-card" data-category="${esc(entry.category)}">
    <a class="card-link" href="${esc(ref)}" data-media="${type}" data-title="${title}" data-image="${media}"${type === 'film' ? ' data-frame="https://drive.google.com/file/d/' + esc(entry.id) + '/preview"' : ''}${type === 'still' ? ' data-original="' + esc(entry.url) + '"' : ''}>
      <div class="card-art">${media ? '<img src="' + media + '" alt="" loading="lazy" decoding="async">' : '<span class="card-placeholder">' + esc(entry.category) + '</span>'}${action}</div>
      <div class="card-text"><h3>${title}</h3><p>${type === 'still' ? 'Film still' : esc(entry.category)}</p></div>
    </a></article>`;
}
const grid = (entries, type) => `<div class="work-grid ${type}-grid">${entries.map(entry => card(entry, type)).join('')}</div>`;
const archiveList = `<div class="archive-tabs" aria-label="Portfolio galleries">${link('/work/design/','Graphic design','pill')}${link('/work/film/','Video & motion','pill')}${link('/work/stills/','Photography & stills','pill')}</div>`;

const featuredFilm = pick(work.films, site.featuredFilm);
const featuredDesign = pick(work.design, site.featuredDesign);
const featuredStills = pick(photoWork, site.featuredStills);
const contact = `<section id="contact" class="contact-section"><div class="shell">
  <div class="contact-panel reveal"><div><p class="eyebrow">Get in touch</p><h2>LET’S MAKE<br>SOMETHING.</h2></div>
  <div><p>Tell me what you’re making and where you want to take it.</p><div class="contact-actions">${pill(email,'Email Rahman','inverse')}${externalPill(site.whatsapp,'WhatsApp','contact-outline')}</div><a class="contact-email" href="${email}">${esc(site.email)}</a></div></div>
</div></section>`;

const feature = `<section class="hero shell" aria-labelledby="hero-heading">
  <p class="eyebrow hero-kicker"><span class="status-dot"></span> Shaquib Rahman <span class="kicker-divider"></span> Independent creative</p>
  <div class="hero-line">
    <h1 id="hero-heading"><span class="hero-first">DESIGN.</span><span class="hero-second">IN MOTION<span class="accent">.</span></span></h1>
    <div class="hero-aside"><p>Graphic design, video editing and cinematography for stories worth watching.</p><a class="pill hero-work" href="#work">Explore my work</a></div>
  </div>
  <a class="hero-film" href="/assets/hero.mp4" data-media="reel" data-title="Cinematography reel" data-image="/assets/hero.webp" data-video="/assets/hero.mp4">
    <img src="/assets/hero.webp" width="1600" height="680" alt="" fetchpriority="high">
    <div class="frame-shade"></div><span class="frame-label"><span class="mini-dot"></span> Cinematography reel</span>
    <span class="play" aria-hidden="true"></span><span class="film-caption">Play reel</span>
  </a>
  <div class="film-credit"><span>Filmed &amp; edited by Rahman</span><span>${esc(site.location)}</span></div>
</section>`;

const home = `${feature}
<section class="shell work-section" id="work"><div class="section-head reveal"><div>${intro('Portfolio','SELECTED WORK.')}</div>
  ${pill('/work/','View all work','section-button')}</div>
  <div class="subhead"><h3>Graphic design</h3>${link('/work/design/','All design projects','text-link')}</div>${grid(featuredDesign,'design')}
  <div class="subhead"><h3>Video &amp; motion</h3>${link('/work/film/','All films','text-link')}</div>${grid(featuredFilm,'film')}
  <div class="subhead"><h3>Photography &amp; stills</h3>${link('/work/stills/','View stills gallery','text-link')}</div>${grid(featuredStills,'still')}
</section>
<section class="services-section" id="services"><div class="shell"><div class="section-head reveal"><div>${intro('Services','WHAT I DO.')}</div></div>
  <div class="services-list">${site.services.map((service, index) => `<details ${index === 0 ? 'open' : ''}><summary><h3>${esc(service.name)}</h3><span class="details-toggle" aria-hidden="true"></span></summary><div class="service-detail"><p>${esc(service.description)}</p><ul>${service.items.map(item=>'<li>'+esc(item)+'</li>').join('')}</ul></div></details>`).join('')}</div>
</div></section>
<section class="shell about-teaser"><div class="about-image"><img src="/assets/portrait.webp" alt="Shaquib Rahman" width="440" height="440" loading="lazy"></div><div class="about-copy reveal">${intro('About me','HEY, I’M RAHMAN.', site.bio[0])}${pill('/about/','More about me')}</div></section>
${contact}`;

const workIndex = `<section class="shell page-intro"><p class="eyebrow">Portfolio</p><h1>THE WORK<span class="accent">.</span></h1><p>Graphic design, video editing, motion graphics and cinematography by ${esc(site.name)}.</p>${archiveList}</section>
<div class="shell work-index">${[['Graphic design',featuredDesign,'design'],['Video & motion',featuredFilm,'film'],['Photography & stills',featuredStills,'still']].map(([label,entries,type])=>`<section><div class="subhead"><h2>${esc(label)}</h2>${pill(galleryLink[type],'View gallery')}</div>${grid(entries,type)}</section>`).join('')}</div>${contact}`;

function archivePage(tag, heading, description, entries, type) {
  const categories = [...new Set(entries.map(entry=>entry.category))];
  const controls = categories.length <= 1 ? '' : `<div class="filter-list" role="group" aria-label="Filter projects" hidden><button type="button" data-filter="" aria-pressed="true">All</button>${categories.map(category=>'<button type="button" data-filter="'+esc(category)+'" aria-pressed="false">'+esc(category)+'</button>').join('')}</div><p class="visually-hidden" role="status" data-filter-status></p>`;
  return `<section class="shell page-intro"><a class="breadcrumb" href="/work/">All work</a><h1>${esc(heading)}<span class="accent">.</span></h1><p>${esc(description)}</p></section>
  <section class="shell archive-section" aria-label="${esc(tag)}">${controls}${grid(entries, type)}</section>${contact}`;
}

const about = `<section class="shell page-intro"><p class="eyebrow">About me</p><h1>SHAQUIB<br>RAHMAN<span class="accent">.</span></h1><p>Graphic designer, video editor &amp; cinematographer.</p></section>
<section class="shell about-page"><div class="about-image"><img src="/assets/portrait.webp" alt="Shaquib Rahman" width="440" height="440"></div><div class="about-copy">
<h2>Visuals with a point of view.</h2>${site.bio.map(paragraph=>'<p>'+esc(paragraph)+'</p>').join('')}${pill('/work/','Browse the portfolio')}</div></section>${contact}`;

const listedFilms = [...new Set([...featuredFilm,...work.films])];
const listedStills = [...new Set([...featuredStills,...photoWork])];
const designDescription = 'Brand identities, poster and cover artwork, campaign visuals, and illustration.';
const filmDescription = 'Long-form edits, motion graphics, social films and interiors.';
const stillDescription = 'Frames from my cinematography, from New Delhi street scenes to quieter moments in the hills.';
const pages = [
  ['/', '', site.description, home],
  ['/work/', 'Portfolio', 'Explore graphic design, video editing, motion graphics and cinematography by Shaquib Rahman.', workIndex],
  ['/work/design/', 'Graphic Design', designDescription, archivePage('Graphic design projects','GRAPHIC DESIGN',designDescription,[...new Set([...featuredDesign,...work.design])],'design')],
  ['/work/film/', 'Video & Motion', filmDescription, archivePage('Films','VIDEO & MOTION',filmDescription,listedFilms,'film')],
  ['/work/stills/', 'Photography & Stills', stillDescription, archivePage('Photography and stills','PHOTOGRAPHY & STILLS',stillDescription,listedStills,'still')],
  ['/about/', 'About', site.description, about],
  ['/404.html', 'Page Unavailable', 'The requested page could not be found.', `<section class="shell page-intro"><p class="eyebrow">404</p><h1>OFF FRAME<span class="accent">.</span></h1><p>This page couldn’t be found.</p>${pill('/','Back to home')}</section>`, {notFound:true}],
];
await rm(output, {recursive:true,force:true});
await cp(new URL('./public/', import.meta.url), output, {recursive:true});
for (const [route,title,description,contents,options] of pages) {
  const file = new URL('.' + route + (route.endsWith('/') ? 'index.html' : ''), output);
  await mkdir(new URL('./',file), {recursive:true});
  await writeFile(file, layout(route,title,description,contents,options));
}
if (origin && !preview) {
  const urls = pages.filter(([route]) => route.endsWith('/')).map(([route])=>'<url><loc>'+esc(origin+route)+'</loc></url>').join('');
  await writeFile(new URL('sitemap.xml',output),'<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+urls+'</urlset>\n');
}
await writeFile(new URL('robots.txt',output), preview ? 'User-agent: *\nDisallow: /\n' : 'User-agent: *\nAllow: /\n' + (origin ? 'Sitemap: ' + origin + '/sitemap.xml\n' : ''));
console.log('Built ' + pages.length + ' pages in dist/.');
