export const esc = (value) => String(value).replace(/[&<>"']/g, (char) =>
  ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));

const originalProjects = []; // Filled by build.mjs.
const originalSite = {}; // Filled by build.mjs.
const publishedProjectCovers = {}; // Filled by build.mjs.
const profileFields = [
  ['name','Name','text',110],['brand','Wordmark','text',34],['location','Location','text',140],
  ['email','Contact email','email',254],['whatsapp','WhatsApp link','url',1800],
  ['linkedin','LinkedIn link','url',1800],['behance','Behance link','url',1800],['instagram','Instagram link','url',1800],
];
const copyGroups = [
  ['Navigation and footer', [
    ['navAbout','About link','text','About'],['navWork','Work link','text','Work'],
    ['navServices','Services link','text','Services'],['navContact','Contact link','text','Contact'],
    ['footerTop','Back-to-top link','text','Back to top'],['contactPrompt','Contact callout','text','Have something in mind?'],
    ['contactCta','Contact callout button','text','Let’s talk'],
  ]],
  ['Homepage and showreel', [
    ['heroKicker','Hero label','text','Shaquib Rahman · Independent creative'],
    ['heroTitle','Hero headline (one line per row)','lines','I design identities.\nI craft stories.\nI make things move.'],
    ['heroIntro','Hero introduction','long','I’m a graphic designer, video editor and cinematographer based in New Delhi.'],
    ['heroWork','Work button','text','Explore my work'],['heroReel','Showreel button','text','Play showreel'],
    ['portraitAlt','Portrait description for screen readers','text','Shaquib Rahman against a red backdrop'],
    ['workKicker','Portfolio label','text','Portfolio'],['spotlightTitle','Showcase heading','text','Selected work'],
    ['spotlightLink','Portfolio button','text','View full portfolio'],['reelKicker','Showreel label','text','In motion'],
    ['reelTitle','Showreel player title','text','Cinematography reel'],['reelHeading','Showreel heading','text','See the work in motion.'],
    ['reelIntro','Showreel introduction','long','Selected scenes from my cinematography and editing portfolio.'],
    ['reelLink','Video gallery button','text','Browse video work'],
  ]],
  ['About and career', [
    ['aboutKicker','About label','text','About me'],['aboutTitle','About heading','text','Visuals with a point of view.'],
    ['profileKicker','Professional profile label','text','Professional profile'],
    ['practiceLabel','Practice label','text','Practice'],['practice','Practice','text','Freelance graphic design and video editing'],
    ['careerLabel','Experience label','text','Experience'],['careerYears','Experience line','text','Over five years in creative work'],
    ['basedIn','Location label','text','Based in'],['profileLink','LinkedIn button','text','View LinkedIn profile'],
    ['experienceTitle','Experience heading','text','Experience'],['educationTitle','Education heading','text','Education'],
  ]],
  ['Work and galleries', [
    ['workTitle','Work page browser title','text','Portfolio'],['workHeading','Work heading','text','Selected work.'],
    ['workIntro','Work introduction','long','Graphic design, video editing, motion graphics and cinematography.'],
    ['designLabel','Design gallery label','text','Graphic design'],['filmLabel','Video gallery label','text','Video & motion'],
    ['cinemaLabel','Cinematography label','text','Cinematography'],
    ['designKicker','Design page label','text','Design portfolio'],['designTitle','Design page heading','text','Graphic design.'],
    ['designIntro','Design introduction','long','Brand identities, posters, campaign artwork and illustration.'],
    ['filmKicker','Video page label','text','Film portfolio'],['filmTitle','Video page heading','text','Video & motion.'],
    ['filmIntro','Video introduction','long','Long-form edits, motion graphics, social films and interiors.'],
    ['allWork','Back-to-Work button','text','All work'],['allDesign','All-design button','text','All design projects'],
    ['allFilms','All-video button','text','All films'],['searchWork','Project search label','text','Search projects'],
    ['allCategories','All categories label','text','All'],['emptyWork','Empty results message','text','No matching projects.'],
    ['clearFilters','Clear filters button','text','Clear filters'],['caseTitle','Case study section heading','text','Case study'],
    ['viewArtwork','Artwork preview button','text','Enlarge artwork'],['watchVideo','Video player button','text','Watch video'],
  ]],
  ['Services and process', [
    ['servicesTitle','Services browser title','text','Creative Services'],['servicesHeading','Services heading','text','What I do.'],
    ['servicesIntro','Services introduction','long','Design, editing and camera work for creators and brands.'],
    ['serviceItems','Service details button','text','What’s included'],['serviceContact','Service inquiry button','text','Discuss a project'],
    ['processKicker','Process label','text','Process'],['processTitle','Process heading','text','From brief to delivery.'],
  ]],
  ['Contact', [
    ['contactTitle','Contact headline (one line per row)','lines','Let’s make\nsomething move.'],
    ['contactIntro','Contact introduction','long','Tell me what you’re working on, what you need, and when you’d like to launch.'],
    ['contactForm','Form heading','text','Tell me about your project'],['contactChoice','Form question','text','What do you need?'],
    ['otherService','Other service option','text','Something else'],['briefLabel','Project brief label','text','Project brief'],
    ['briefPlaceholder','Project brief placeholder','long','A few lines about your idea, deliverables or timeline'],
    ['emailButton','Email draft button','text','Open email draft'],['whatsappButton','WhatsApp button','text','Continue on WhatsApp'],
    ['copyEmail','Copy email button','text','Copy email'],
    ['linkedinContact','LinkedIn description','text','Connect with me professionally.'],
    ['whatsappContact','WhatsApp description','text','Start a conversation about a project.'],
    ['instagramContact','Instagram description','text','Follow recent films and behind-the-scenes work.'],
    ['behanceContact','Behance description','text','Explore the full design case studies.'],
  ]],
  ['Search and link previews', [
    ['siteName','Site name for link previews','text','Rahmanicfolio'],
    ['homeSeoTitle','Homepage title after your name','text','Graphic Designer, Video Editor & Cinematographer'],
    ['workSeo','Work search description','long','Explore graphic design, video editing, motion graphics and cinematography by Shaquib Rahman.'],
    ['servicesSeo','Services search description','long','Graphic design, video editing, motion graphics and cinematography services by Shaquib Rahman.'],
    ['contactSeo','Contact search description','long','Get in touch with Shaquib Rahman to discuss a design, editing or cinematography project.'],
  ]],
];
const careerFields = [
  ['title','Title','text',120],['organization','Organization','text',120],['employment','Employment type','text',80],
  ['period','Dates','text',90],['location','Location','text',140],['description','Description','long',1400],
];
const listGroups = [
  ['experience','Experience',careerFields],['education','Education',careerFields],
  ['services','Services',[['name','Name','text',100],['description','Description','long',900],['items','What’s included (one line per item)','lines',1200]]],
  ['approach','Process steps',[['title','Title','text',100],['description','Description','long',900]]],
];
const mediaFields = [['portrait','Homepage portrait','/assets/portrait.webp'],['poster','Showreel cover','/assets/covers/showreel.webp'],['share','Link preview image','/assets/share.webp'],['icon','Browser tab icon','/assets/favicon.png']];
const siteCopyDefaults = Object.fromEntries(copyGroups.flatMap(([,fields]) => fields.map(([key,,,value]) => [key,value])));
const copyLimit = (kind,key) => key.startsWith('nav') ? 26 : kind === 'long' ? 1200 : kind === 'lines' ? 360 : 160;
const defaultServices = ['graphic-design','video-motion','cinematography'];
export function prepareSite(values = {}) {
  const site = {...originalSite,...values};
  return {
    ...site, copy:{...siteCopyDefaults,...site.copy}, media:site.media || {}, reelUrl:site.reelUrl || '',
    services:(site.services || []).map((service,index) => ({...service,id:service.id || defaultServices[index] || 'service-' + index})),
  };
}
function siteMediaUrl(site,key) {
  const revision = site.media[key];
  const replaced = key === 'poster' && revision === site.posterReplacesRevision;
  return revision && !replaced ? '/api/site/media/' + key + '.webp?v=' + revision : mediaFields.find(([name]) => name === key)[2];
}

const projectKey = (type,id) => type + '/' + id;
const originals = new Map(originalProjects.map(entry => [projectKey(entry.type,entry.id),entry]));
export const projectPath = (type, id) => `/work/${type}/${encodeURIComponent(id)}/`;
const coverPath = (type,id,revision) => `/api/work/covers/${type}/${encodeURIComponent(id)}.webp?v=${revision}`;
const artworkPath = entry => entry.imageUrl || (entry.image ? '/assets/' + entry.image : '');
const imagePath = entry => entry.cover ? '/assets/' + entry.cover.image : artworkPath(entry);
const videoFrame = entry => entry.embedUrl || 'https://drive.google.com/file/d/' + encodeURIComponent(entry.id) + '/preview';

export function card(entry, type, summary = '', sizes = '(max-width: 32rem) 92vw, (max-width: 44rem) 44vw, (max-width: 116rem) 30vw, 35rem') {
  const image = imagePath(entry);
  const thumbnail = entry.cover?.thumbnail || entry.thumbnail;
  const width = entry.cover?.width || entry.imageWidth;
  const responsive = thumbnail && width
    ? ' srcset="/assets/' + esc(thumbnail) + ' 420w, ' + esc(image) + ' ' + esc(width) + 'w" sizes="' + esc(sizes) + '"'
    : '';
  const details = projectPath(type, entry.id);
  return `<article class="work-card" data-project-type="${type}" data-project-id="${esc(entry.id)}" data-image-sizes="${esc(sizes)}"${summary ? ' data-card-summary' : ''} data-category="${esc(entry.category)}" data-search="${esc(entry.title + ' ' + entry.category)}">
    <div class="card-link glass" data-tilt="card">
      <a class="card-art" href="${details}" aria-label="Preview ${esc(entry.title)}" data-project="${details}" data-source="${esc(entry.url)}" data-media="${type}" data-title="${esc(entry.title)}" data-image="${esc(type === 'film' ? image : artworkPath(entry))}"${type === 'film' ? ' data-frame="' + esc(videoFrame(entry)) + '"' : ''}>
        ${image ? '<img src="' + esc(image) + '"' + responsive + ' alt="" loading="lazy" decoding="async">' : ''}${type === 'film' ? '<span class="play" aria-hidden="true"></span>' : '<span class="card-preview" aria-hidden="true">+</span>'}
      </a>
      <div class="card-text"><div><p class="card-category">${esc(entry.category)}</p><h3><a href="${details}">${esc(entry.title)}</a></h3>${summary ? '<p class="card-summary">' + esc(summary) + '</p>' : ''}</div></div>
    </div></article>`;
}

export function projectDescription(entry, type) {
  return `${entry.title}, ${entry.category.toLowerCase()} in Shaquib Rahman’s ${type === 'film' ? 'video and motion' : 'graphic design'} portfolio.`;
}

export function projectContent(entry, type, summary = '', neighbors = [], copy = siteCopyDefaults) {
  const film = type === 'film';
  const archive = film ? copy.filmLabel : copy.designLabel;
  const image = imagePath(entry);
  const title = esc(entry.title);
  const source = esc(entry.url);
  const sourceHost = new URL(entry.url).hostname.replace(/^www\./,'');
  const sourceLabel = film ? (sourceHost === 'drive.google.com' ? 'Open on Google Drive' : 'Open on YouTube')
    : (sourceHost === 'behance.net' ? 'View full case study on Behance' : 'View original project');
  const previewText = film ? copy.watchVideo : copy.viewArtwork;
  const previewImage = film ? image : artworkPath(entry);
  const preview = film || previewImage ? `<a class="pill primary" href="${source}" data-media="${type}" data-title="${title}" data-image="${esc(previewImage)}"${film ? ' data-frame="' + esc(videoFrame(entry)) + '"' : ''}>${esc(previewText)}</a>` : '';
  const more = neighbors.length ? `<section class="shell project-related" aria-labelledby="related-heading">
    <div class="section-head"><h2 id="related-heading">More in ${esc(archive.toLowerCase())}</h2><a class="pill" href="/work/${type}/">View all</a></div>
    <div class="project-related-grid ${type}-grid">${neighbors.map(item => card(item,type,'','(max-width: 32rem) 92vw, (max-width: 116rem) 50vw, 58rem')).join('')}</div>
  </section>` : '';
  return `<article class="shell project-page">
    <nav class="project-trail" aria-label="Breadcrumb"><a class="subtle-link" href="/work/">${esc(copy.navWork)}</a><span aria-hidden="true">/</span><a class="subtle-link" href="/work/${type}/">${esc(archive)}</a></nav>
    <header class="project-heading glass"><div>
      <p class="eyebrow"><span></span>${esc(entry.category)}</p>
      <h1>${title}</h1>
      ${summary ? '<p class="intro-copy">' + esc(summary) + '</p>' : ''}
      </div><div class="project-actions">${preview}<a class="pill" href="${source}" target="_blank" rel="noopener">${sourceLabel}</a></div>
    </header>
    ${image ? `<figure class="project-art glass"><img src="${esc(image)}" alt="${film ? 'Video cover for ' : entry.cover ? 'Project cover for ' : 'Artwork for '}${title}" fetchpriority="high" decoding="async"></figure>` : ''}
    ${entry.details ? `<section class="project-case glass" aria-labelledby="case-study-heading">
      <h2 id="case-study-heading">${esc(copy.caseTitle)}</h2>
      <div>${entry.details.split(/\n\s*\n/).map(paragraph => '<p>' + esc(paragraph) + '</p>').join('')}</div>
    </section>` : ''}
  </article>${more}`;
}


export function renderPortfolio(site, work = {design:[], films:[]}, {origin = "", preview = false} = {}) {
  const {copy} = site;
  const portrait = siteMediaUrl(site,'portrait');
  const poster = siteMediaUrl(site,'poster');
  const [mailbox, mailHost] = site.email.split('@');
  const email = 'mailto:' + encodeURIComponent(mailbox) + '@' + mailHost;
  const links = [['/',copy.navAbout], ['/work/',copy.navWork], ['/services/',copy.navServices], ['/contact/',copy.navContact]];
  const external = ' target="_blank" rel="noopener"';
  const pill = (url, label, style = '', outside = false) =>
    `<a class="pill ${style}" href="${esc(url)}"${outside ? external : ''}>${esc(label)}</a>`;
  const social = (href, label) => href ? `<a href="${esc(href)}"${external}>${esc(label)}</a>` : '';
  const suffix = site.brand.endsWith('.');
  const mark = '<span class="brand-icon" aria-hidden="true"></span><span class="brand-name">' + esc(suffix ? site.brand.slice(0,-1) : site.brand) + (suffix ? '<span class="brand-period">.</span>' : '') + '</span>';

  function nav(route) {
    return `<span class="scroll-sentinel" id="top" aria-hidden="true"></span><header class="site-header shell"><div class="header-bar glass">
      <a class="wordmark" href="/" aria-label="${esc(site.brand)} home">${mark}</a>
      <nav class="primary-nav" id="primary-nav" aria-label="Primary navigation">
        ${links.map(([path,title])=>`<a href="${path}"${path === '/contact/' ? ' class="nav-contact"' : ''}${route === path || (path === '/work/' && route.startsWith(path)) ? ' aria-current="page"' : ''}>${esc(title)}</a>`).join('')}
      </nav>
      <div class="header-controls">
        <button class="mobile-menu icon-button" type="button" aria-controls="primary-nav" aria-expanded="false" hidden>Menu</button>
        <button type="button" class="theme-toggle icon-button" aria-label="Switch to light mode" hidden><span class="theme-icon" aria-hidden="true"></span></button>
      </div>
    </div></header>`;
  }

  const footer = `<footer class="site-footer shell">
    <div><a class="wordmark" href="/" aria-label="${esc(site.brand)} home">${mark}</a><p>${esc(site.location)}</p></div>
    <nav class="social-links" aria-label="Social links">${social(site.linkedin, 'LinkedIn')}${social(site.behance, 'Behance')}${social(site.instagram, 'Instagram')}${social(site.whatsapp, 'WhatsApp')}<a href="${esc(email)}">Email</a></nav>
    <a class="subtle-link" href="#top">${esc(copy.footerTop)}</a>
  </footer>`;

  const dialog = `<dialog class="media-dialog glass" aria-labelledby="media-title">
    <div class="dialog-bar"><h2 id="media-title"></h2><button class="pill media-expand" type="button" aria-pressed="false" hidden>Fullscreen</button><form method="dialog"><button class="icon-button close-dialog" aria-label="Close media">×</button></form></div>
    <div class="dialog-body"></div><div class="dialog-footer"></div>
  </dialog>`;

  function layout(route, title, description, content, {notFound = false, shareImage = siteMediaUrl(site,'share')} = {}) {
    const fullTitle = title ? title + ' | ' + site.name : site.name + ' | ' + copy.homeSeoTitle;
    const canonical = origin && !preview && !notFound ? origin + route : '';
    const profile = { '@context': 'https://schema.org', '@type': 'Person', name: site.name, jobTitle:copy.homeSeoTitle, address:site.location, sameAs: [site.behance, site.instagram, site.linkedin].filter(Boolean), ...(canonical ? {url: canonical, image: origin + portrait} : {}) };
    return `<!doctype html>
  <html lang="en" data-theme="dark"><head>
  <meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${esc(fullTitle)}</title><meta name="description" content="${esc(description)}">
  ${preview || notFound ? '<meta name="robots" content="noindex">' : ''}
  ${canonical ? '<link rel="canonical" href="' + esc(canonical) + '"><meta property="og:url" content="' + esc(canonical) + '">' : ''}
  <meta name="theme-color" content="#170b10">
  <meta property="og:site_name" content="${esc(copy.siteName)}"><meta property="og:type" content="${route === '/' ? 'profile' : 'website'}">
  <meta property="og:title" content="${esc(fullTitle)}"><meta property="og:description" content="${esc(description)}">
  <meta name="twitter:card" content="summary_large_image">
  ${canonical ? '<meta property="og:image" content="' + esc(origin + shareImage) + '"><meta property="og:image:alt" content="' + esc(title || site.name) + '">' : ''}
  <script src="/theme.js"></script>
  <link rel="icon" href="${esc(siteMediaUrl(site,'icon'))}"><link rel="stylesheet" href="/site.css">
  <link rel="preload" as="font" href="/assets/dm-sans.woff2" type="font/woff2" crossorigin>
  <script src="/site.js" defer></script>
  ${route === '/' ? '<script type="application/ld+json">' + JSON.stringify(profile).replaceAll('<','\\u003c') + '</script>' : ''}
  </head><body><a class="skip" href="#main">Skip to content</a>${nav(route)}<main id="main" tabindex="-1">${content}</main>${footer}${dialog}</body></html>\n`;
  }

  const orbit = '<div class="orbit" aria-hidden="true"><i></i><i></i><i></i></div>';
  const pick = (entries, ids) => ids.map(id => entries.find(entry => entry.id === id)).filter(Boolean);
  const featuredDesign = pick(work.design,site.featuredDesign);
  const featuredFilm = pick(work.films,site.featuredFilm);
  const ordered = (featured, entries) => [...new Set([...featured, ...entries])];
  const galleryPath = { design: '/work/design/', film: '/work/film/' };
  const tag = (label) => `<p class="eyebrow"><span></span>${esc(label)}</p>`;

  const grid = (entries, type) => `<div class="work-grid ${type}-grid" data-managed-work="${type}">${entries.map(entry => card(entry, type)).join('')}</div>`;

  function gallerySection(title, entries, type) {
    return `<section class="gallery-section" data-reveal><div class="section-head"><h2>${esc(title)}</h2>${pill(galleryPath[type], type === 'design' ? copy.allDesign : copy.allFilms)}</div>${grid(entries,type)}</section>`;
  }

  function pageIntro(label, title, description, actions = '') {
    return `<section class="secondary-hero shell"><div class="secondary-panel glass"><div class="secondary-copy">
      ${tag(label)}<h1>${esc(title)}</h1><p class="intro-copy">${esc(description)}</p>${actions}
    </div><div class="secondary-art">${orbit}</div></div></section>`;
  }

  const contactStrip = () => `<section id="contact" class="shell bottom-section" data-reveal><div class="invite-panel glass">
    <div>${tag(copy.navContact)}<h2>${esc(copy.contactPrompt)}</h2></div>${pill('/contact/',copy.contactCta,'primary')}
  </div></section>`;

  const bio = () => `<section class="shell biography-section" id="about" data-reveal>
    <article class="biography-panel glass">
      <div class="biography-heading">${tag(copy.aboutKicker)}<h2>${esc(copy.aboutTitle)}</h2></div>
      <div class="bio-copy">${site.bio.map(paragraph=>'<p>'+esc(paragraph)+'</p>').join('')}</div>
    </article>
    <aside class="profile-panel glass" aria-labelledby="profile-heading">
      <div class="profile-heading"><div>
        ${tag(copy.profileKicker)}
        <h2 id="profile-heading">${esc(site.name)}</h2>
      </div><span class="profile-icon" aria-hidden="true">in</span></div>
      <dl class="profile-facts">
        <div><dt>${esc(copy.practiceLabel)}</dt><dd>${esc(copy.practice)}</dd></div>
        <div><dt>${esc(copy.careerLabel)}</dt><dd>${esc(copy.careerYears)}</dd></div>
        <div><dt>${esc(copy.basedIn)}</dt><dd>${esc(site.location)}</dd></div>
      </dl>
      ${site.linkedin ? pill(site.linkedin,copy.profileLink,'',true) : ''}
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
        ${professionalHistory(copy.experienceTitle, experience, 'experience-heading')}
        ${professionalHistory(copy.educationTitle, education, 'education-heading')}
      </div>`
    : '';

  const externalReel = site.reelUrl && projectSource('film',site.reelUrl);
  const reelMedia = `href="${esc(externalReel?.url || '/assets/hero.mp4')}" data-media="${externalReel ? 'film' : 'reel'}" data-title="${esc(copy.reelTitle)}" data-image="${esc(poster)}"${externalReel ? ' data-frame="' + esc(externalReel.embed) + '"' : ' data-video="/assets/hero.mp4"'}`;
  const reel = () => `<a class="reel-tile glass" data-tilt="reel" ${reelMedia}>
    <img src="${esc(poster)}"${poster === '/assets/covers/showreel.webp' ? ' srcset="/assets/covers/showreel-small.webp 800w, /assets/covers/showreel.webp 1600w" sizes="(max-width: 44rem) 92vw, (max-width: 116rem) 90vw, 108rem" width="1600" height="680"' : ''} alt="" loading="lazy" decoding="async">
    <span class="reel-caption"><span class="play" aria-hidden="true"></span><span>${esc(site.media.poster || site.reelUrl ? copy.heroReel : 'Play ' + copy.reelTitle.toLowerCase())}</span></span>
  </a>`;

  const spotlight = () => `<section class="shell featured-section" id="selected-work" aria-labelledby="selected-heading">
    <div class="section-head" data-reveal><div>${tag(copy.workKicker)}<h2 id="selected-heading">${esc(copy.spotlightTitle)}</h2></div>${pill('/work/',copy.spotlightLink)}</div>
    <div class="spotlight-grid">
      ${site.spotlight.map(({type,id,summary}, index) => {
        const entries = type === 'design' ? work.design : work.films;
        const entry = entries.find(project => project.id === id);
        const sizes = index === 0 ? '(max-width: 44rem) 92vw, (max-width: 116rem) 50vw, 60rem' : '(max-width: 44rem) 92vw, (max-width: 116rem) 17vw, 20rem';
        return entry ? card(entry, type, entry.summary ?? summary ?? '', sizes) : '';
      }).join('')}
    </div>
  </section>`;

  const home = () => `<section class="about-hero" aria-labelledby="hero-heading">
    <div class="hero-copy">${tag(copy.heroKicker)}<h1 id="hero-heading">${copy.heroTitle.split('\n').map(line => '<span>' + esc(line) + '</span>').join(' ')}</h1>
      <p class="intro-copy">${esc(copy.heroIntro)}</p>
      <div class="action-row">${pill('#selected-work',copy.heroWork,'primary')}<a class="pill hero-reel" ${reelMedia}><span class="play" aria-hidden="true"></span>${esc(copy.heroReel)}</a></div>
    </div>
    <div class="portrait-stage">
      <figure class="portrait-shell glass" data-tilt="portrait">
        <div class="portrait-image"><img src="${esc(portrait)}"${site.media.portrait ? '' : ' srcset="/assets/portrait-small.webp 560w, /assets/portrait.webp 1100w" sizes="(max-width: 44rem) min(92vw, 26.5rem), min(44vw, 38rem)"'} alt="${esc(copy.portraitAlt)}" width="1100" height="1377" fetchpriority="high"></div>
        <figcaption class="portrait-label glass"><span class="portrait-location" aria-hidden="true"></span>${esc(site.location)}</figcaption>
      </figure>
    </div>
  </section>
  <div class="shell discipline-strip glass" aria-label="Specialties">
    <a href="/work/design/"><span class="discipline-mark design-mark" aria-hidden="true"></span>${esc(copy.designLabel)}</a>
    <a href="/work/film/"><span class="discipline-mark motion-mark" aria-hidden="true"></span>${esc(copy.filmLabel)}</a>
    <a href="/services/${site.services.some(service => service.id === 'cinematography') ? '#cinematography' : ''}"><span class="discipline-mark cinema-mark" aria-hidden="true"></span>${esc(copy.cinemaLabel)}</a>
  </div>
  ${spotlight()}
  <section class="shell home-reel" data-reveal><div class="section-head"><div>${tag(copy.reelKicker)}<h2>${esc(copy.reelHeading)}</h2><p>${esc(copy.reelIntro)}</p></div>${pill('/work/film/',copy.reelLink)}</div>${reel()}</section>
  ${bio()}
  ${professionalDetails}
  ${contactStrip()}`;

  const workIndex = () => `${pageIntro(copy.workKicker,copy.workHeading,copy.workIntro, '<div class="action-row">' + pill('#design',copy.designLabel,'primary') + pill('#motion',copy.filmLabel) + '</div>')}
  <div class="shell galleries">
    <div id="design">${gallerySection(copy.designLabel, ordered(featuredDesign,(work.recentDesign || []).slice(0,3)), 'design')}</div>
    <div id="motion">${gallerySection(copy.filmLabel, ordered(featuredFilm,(work.recentFilm || []).slice(0,3)), 'film')}</div>
    <section class="work-reel" data-reveal>${reel()}</section>
  </div>${contactStrip()}`;

  function archivePage(label, title, description, entries, type) {
    const categories = [...new Set(entries.map(entry=>entry.category))];
    return `${pageIntro(label,title,description,'<div class="action-row">'+pill('/work/',copy.allWork)+pill(type === 'design' ? '/work/film/' : '/work/design/',type === 'design' ? copy.filmLabel : copy.designLabel)+'</div>')}
    <section class="shell archive-section" aria-label="${esc(label)}">
      <div class="catalog-tools glass" hidden>
        <div class="filter-list" role="group" aria-label="Filter projects"><button type="button" data-filter="" aria-pressed="true">${esc(copy.allCategories)}</button>${categories.map(category=>'<button type="button" data-filter="'+esc(category)+'" aria-pressed="false">'+esc(category)+'</button>').join('')}</div>
        <label class="catalog-search"><span class="visually-hidden">${esc(copy.searchWork)}</span><span class="search-icon" aria-hidden="true"></span><input type="search" placeholder="${esc(copy.searchWork)}" autocomplete="off"></label>
      </div>
      <p class="filter-count" role="status" data-filter-status></p>
      <div class="empty-projects glass" hidden><p>${esc(copy.emptyWork)}</p><button class="pill" type="button" data-reset-filters>${esc(copy.clearFilters)}</button></div>
      ${grid(entries, type)}
    </section>${contactStrip()}`;
  }

  const approach = () => `<section class="shell approach-section" aria-labelledby="approach-heading" data-reveal>
    <div class="section-head"><div>${tag(copy.processKicker)}<h2 id="approach-heading">${esc(copy.processTitle)}</h2></div></div>
    <ol class="approach-list glass">${site.approach.map(step =>
      `<li><h3>${esc(step.title)}</h3><p>${esc(step.description)}</p></li>`
    ).join('')}</ol>
  </section>`;

  const services = () => `${pageIntro(copy.navServices, copy.servicesHeading, copy.servicesIntro)}
  <section id="services" class="shell service-grid" aria-label="Creative services">
    ${site.services.map((service,index)=>`<article id="${esc(service.id)}" class="service-card glass" data-reveal>
      <span class="service-symbol discipline-mark ${['design-mark','motion-mark','cinema-mark'][index % 3]}" aria-hidden="true"></span>
      <div><h2>${esc(service.name)}</h2><p>${esc(service.description)}</p></div>
      ${service.items.length ? `<details><summary>${esc(copy.serviceItems)}<span class="detail-toggle" aria-hidden="true"></span></summary><ul>${service.items.map(item=>'<li>'+esc(item)+'</li>').join('')}</ul></details>` : ''}
      ${pill('/contact/?service='+encodeURIComponent(service.name),copy.serviceContact)}
    </article>`).join('')}
  </section>${approach()}${contactStrip()}`;

  const contactLines = copy.contactTitle.split('\n');
  const lastLine = contactLines.pop();
  const lastWord = lastLine.lastIndexOf(' ') + 1;
  const contactHeading = [...contactLines.map(esc),esc(lastLine.slice(0,lastWord)) + '<span class="accent">' + esc(lastLine.slice(lastWord)) + '</span>'].join('<br>');
  const channels = [
    [site.linkedin,'LinkedIn',copy.linkedinContact], [site.whatsapp,'WhatsApp',copy.whatsappContact],
    [site.instagram,'Instagram',copy.instagramContact], [site.behance,'Behance',copy.behanceContact],
  ];
  const contact = () => `<section class="shell contact-hero">
    <div class="contact-intro">${tag(copy.navContact)}<h1>${contactHeading}</h1>
      <p class="intro-copy">${esc(copy.contactIntro)}</p>
    </div>
    <div class="contact-frame glass">
      <h2>${esc(copy.contactForm)}</h2>
      <form class="inquiry-form" data-email="${esc(email)}" data-whatsapp="${esc(site.whatsapp)}" data-contact-name="${esc(site.name === 'Shaquib Rahman' ? 'Rahman' : site.name)}" hidden>
        <fieldset><legend>${esc(copy.contactChoice)}</legend><div class="choice-list">
        ${[...site.services.map(service=>service.name),copy.otherService].map(service=>`<label><input type="radio" name="service" value="${esc(service)}"><span>${esc(service)}</span></label>`).join('')}
        </div></fieldset>
        <label class="message-field" for="brief">${esc(copy.briefLabel)} <span>(optional)</span></label>
        <textarea id="brief" name="brief" rows="4" maxlength="1300" placeholder="${esc(copy.briefPlaceholder)}"></textarea>
        <div class="contact-actions"><button class="pill primary" type="submit">${esc(copy.emailButton)}</button>${site.whatsapp ? '<button class="pill" type="submit" value="whatsapp">' + esc(copy.whatsappButton) + '</button>' : ''}</div>
      </form>
      <a class="subtle-link direct-email" href="${esc(email)}">${esc(site.email)}</a>
      <button class="copy-button pill" type="button" data-copy-email="${esc(site.email)}" hidden>${esc(copy.copyEmail)}</button>
      <p data-contact-status class="contact-status" role="status"></p>
    </div>
  </section>
  ${channels.some(([href])=>href) ? `<section class="shell contact-links" aria-label="Other ways to get in touch" data-reveal>
    ${channels.filter(([href])=>href).map(([href,label,description]) => `<div class="channel-card glass"><h2>${label}</h2><p>${esc(description)}</p>${pill(href,'Open ' + label,'',true)}</div>`).join('')}
  </section>` : ''}`;

  const pages = new Map([
    ['/', ['', site.description, home]],
    ['/work/', [copy.workTitle, copy.workSeo, workIndex]],
    ['/work/design/', [copy.designTitle, copy.designIntro, () => archivePage(copy.designKicker,copy.designTitle,copy.designIntro,ordered(work.recentDesign || [],ordered(featuredDesign,work.design)),'design')]],
    ['/work/film/', [copy.filmTitle, copy.filmIntro, () => archivePage(copy.filmKicker,copy.filmTitle,copy.filmIntro,ordered(work.recentFilm || [],ordered(featuredFilm,work.films)),'film')]],
    ['/services/', [copy.servicesTitle, copy.servicesSeo, services]],
    ['/contact/', [copy.navContact, copy.contactSeo, contact]],
    ['/404.html', ['Page unavailable', 'The requested page could not be found.', () => pageIntro('404','Off frame.','This page couldn’t be found.', '<div class="action-row">' + pill('/','Back to About','primary') + '</div>')]],
  ]);
  return {
    paths:[...pages.keys()],
    render(route) {
      const [title,description,content] = pages.get(route);
      return layout(route,title,description,content(),{notFound:route === '/404.html'});
    },
    project(route, entry, type, related) {
      const shade = imagePath(entry) || siteMediaUrl(site,'share');
      return layout(route,entry.title,entry.summary || projectDescription(entry,type),projectContent(entry,type,entry.summary,related,copy),{shareImage:shade});
    },
    unavailable() {
      return layout('/work/project-shell/','Project unavailable','This project could not be found.',
        pageIntro(copy.navWork,'Project unavailable.','Browse the portfolio to see more work.',pill('/work/','Back to Work','primary')),{notFound:true});
    },
  };
}

const productionHost = 'rahmanicfolio.pages.dev';
const cookieName = '__Host-rahman_admin_v2';
const sessionSeconds = 2 * 60 * 60;
const limitSeconds = 15 * 60;
const hexBytes = hex => Uint8Array.from(hex.match(/../g), pair => Number.parseInt(pair,16));
const coverLimit = 384 * 1024;
const itemLimit = Math.ceil(coverLimit / 3) * 4 + 32768;
const encoder = new TextEncoder();
const workRoutes = new Map([
  ['/', ['design', 'film']],
  ['/work', ['design', 'film']],
  ['/work/design', ['design']],
  ['/work/film', ['film']],
]);
const editableRoutes = new Set([...workRoutes.keys(),'/services','/contact']);
const commonSecurity = {
  'Strict-Transport-Security': 'max-age=31536000',
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), payment=(), usb=()',
  'Cross-Origin-Opener-Policy': 'same-origin',
};
const security = {
  ...commonSecurity,
  'Referrer-Policy': 'no-referrer',
  'Cross-Origin-Resource-Policy': 'same-origin',
  'Cache-Control': 'no-store',
  'X-Robots-Tag': 'noindex, nofollow',
};
const adminCsp = "default-src 'none'; script-src 'self'; style-src 'self'; font-src 'self'; base-uri 'none'; object-src 'none'; frame-ancestors 'none'; img-src 'self' blob:; form-action 'self'; connect-src 'self';";
let schemaReady;

const sql = [
  `CREATE TABLE IF NOT EXISTS portfolio_work (
    id TEXT PRIMARY KEY,
    type TEXT NOT NULL CHECK (type IN ('design','film')),
    title TEXT NOT NULL,
    category TEXT NOT NULL,
    url TEXT NOT NULL,
    embed_url TEXT,
    cover TEXT NOT NULL,
    created_at INTEGER NOT NULL,
    UNIQUE (type, url)
  )`,
  'CREATE INDEX IF NOT EXISTS portfolio_work_recent ON portfolio_work(type, created_at DESC, id DESC)',
  `CREATE TABLE IF NOT EXISTS portfolio_project_changes (
    type TEXT NOT NULL CHECK (type IN ('design','film')),
    id TEXT NOT NULL,
    fields TEXT NOT NULL,
    cover TEXT,
    revision INTEGER NOT NULL,
    removed INTEGER NOT NULL,
    PRIMARY KEY (type, id)
  )`,
  `CREATE TABLE IF NOT EXISTS site_settings (
    singleton INTEGER PRIMARY KEY CHECK (singleton = 1),
    revision INTEGER NOT NULL,
    document TEXT NOT NULL,
    write_token TEXT NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS site_media (
    slot TEXT PRIMARY KEY,
    revision INTEGER NOT NULL,
    image TEXT NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS admin_login_limit (
    fingerprint TEXT PRIMARY KEY,
    time_slot INTEGER NOT NULL,
    attempts INTEGER NOT NULL
  )`,
  'CREATE INDEX IF NOT EXISTS admin_login_expiry ON admin_login_limit(time_slot)',
  'CREATE TABLE IF NOT EXISTS admin_sessions (token TEXT PRIMARY KEY, expires INTEGER NOT NULL)',
  'CREATE INDEX IF NOT EXISTS admin_session_expiry ON admin_sessions(expires)',
];

function ensureSchema(db) {
  schemaReady ??= db.batch(sql.map(statement => db.prepare(statement))).catch(error => {
    schemaReady = undefined;
    throw error;
  });
  return schemaReady;
}

const json = (data, status = 200, headers = {}) =>
  Response.json(data, {status, headers: {...security, ...headers}});
const error = (message, status) => json({error: message}, status);
const toSafeBase64 = (bytes) => btoa(String.fromCharCode(...new Uint8Array(bytes)))
  .replaceAll('+', '-').replaceAll('/', '_').replace(/=+$/, '');
function fromBase64(text) {
  if (Uint8Array.fromBase64) return Uint8Array.fromBase64(text);
  const binary = atob(text);
  const bytes = new Uint8Array(binary.length);
  for (let index = 0; index < bytes.length; index++) bytes[index] = binary.charCodeAt(index);
  return bytes;
}
function authConfig(env) {
  const parsed = typeof env.ADMIN_AUTH === 'string' && env.ADMIN_AUTH.match(/^v1:([a-f0-9]{32}):([a-f0-9]{64}):([a-f0-9]{64})$/);
  return parsed ? {salt:parsed[1], digest:hexBytes(parsed[2]), key:hexBytes(parsed[3])} : null;
}

function signingKey(bytes) {
  return crypto.subtle.importKey('raw', bytes, {name:'HMAC', hash:'SHA-256'}, false, ['sign','verify']);
}

async function matchesCredential(key, auth, input) {
  if (typeof input.proof !== 'string' || !/^[a-f0-9]{64}$/.test(input.proof)) return false;
  const candidate = await crypto.subtle.digest('SHA-256', hexBytes(input.proof));
  const expected = await crypto.subtle.sign('HMAC', key, auth.digest);
  return crypto.subtle.verify('HMAC', key, expected, candidate);
}

function sessionCookie(value, age) {
  return `${cookieName}=${value}; Path=/; Secure; HttpOnly; SameSite=Strict; Max-Age=${age}`;
}

function cookieValue(request) {
  const token = request.headers.get('Cookie')?.split(';').find(part =>
    part.trim().startsWith(cookieName + '='))?.trim().slice(cookieName.length + 1);
  return /^[A-Za-z0-9_-]{43}$/.test(token) ? token : null;
}

async function sessionFingerprint(key, origin, token) {
  return toSafeBase64(await crypto.subtle.sign('HMAC', key, encoder.encode('session:' + origin + ':' + token)));
}

async function issueCookie(db, key, origin, previous) {
  const token = toSafeBase64(crypto.getRandomValues(new Uint8Array(32)));
  const fingerprint = await sessionFingerprint(key, origin, token);
  const now = Math.floor(Date.now() / 1000);
  await db.batch([
    db.prepare('DELETE FROM admin_sessions WHERE expires <= ?').bind(now),
    ...(previous ? [db.prepare('DELETE FROM admin_sessions WHERE token = ?').bind(await sessionFingerprint(key,origin,previous))] : []),
    db.prepare('INSERT INTO admin_sessions (token,expires) VALUES (?,?)')
      .bind(fingerprint,now + sessionSeconds),
  ]);
  return sessionCookie(token, sessionSeconds);
}

async function getSession(token, db, key, origin) {
  const fingerprint = await sessionFingerprint(key, origin, token);
  return db.prepare('SELECT token FROM admin_sessions WHERE token = ? AND expires > ?')
    .bind(fingerprint,Math.floor(Date.now() / 1000)).first();
}

async function readJson(request, limit) {
  if ((request.headers.get('Content-Type') || '').split(';')[0].trim().toLowerCase() !== 'application/json') {
    return {failure:error('Send a JSON request.',415)};
  }
  if (Number(request.headers.get('Content-Length')) > limit) {
    return {failure:error('That upload is too large.',413)};
  }
  const reader = request.body?.getReader();
  if (!reader) return {failure:error('Enter the required fields.',400)};
  const decoder = new TextDecoder('utf-8',{fatal:true});
  let size = 0;
  let text = '';
  try {
    while (true) {
      const {done,value} = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > limit) {
        await reader.cancel();
        return {failure:error('That upload is too large.',413)};
      }
      text += decoder.decode(value, {stream:true});
    }
    const input = JSON.parse(text + decoder.decode());
    if (input && typeof input === 'object' && !Array.isArray(input)) return {input};
  } catch {
    return {failure:error('The request could not be read.',400)};
  }
  return {failure:error('Enter the required fields.',400)};
}

function quota(db, fingerprint, slot, maximum) {
  return db.prepare(`INSERT INTO admin_login_limit (fingerprint,time_slot,attempts)
    VALUES (?, ?, 1) ON CONFLICT(fingerprint) DO UPDATE SET
    attempts = CASE WHEN time_slot = excluded.time_slot THEN attempts + 1 ELSE 1 END,
    time_slot = excluded.time_slot
    WHERE time_slot <> excluded.time_slot OR attempts < ?
    RETURNING attempts`).bind(fingerprint,slot,maximum);
}

function throttled() {
  const retry = limitSeconds - Math.floor(Date.now() / 1000) % limitSeconds;
  return json({error:'Too many requests. Try again shortly.'},429,{'Retry-After':String(retry)});
}

const quotaSlot = () => Math.floor(Date.now() / 1000 / limitSeconds);

async function login(request, db, auth, key, origin, token) {
  const {input,failure} = await readJson(request, 4096);
  if (failure) return failure;
  const ip = request.headers.get('CF-Connecting-IP') || 'unknown';
  const fingerprint = 'login:' + toSafeBase64(await crypto.subtle.sign('HMAC', key, encoder.encode('rate:' + ip)));
  const slot = quotaSlot();
  if (!await quota(db,fingerprint,slot,8).first()) return throttled();
  if (!await quota(db,'global-login-v2',slot,96).first()) return throttled();
  if (!await matchesCredential(key,auth,input)) return error('The password is incorrect.',401);
  await db.prepare('DELETE FROM admin_login_limit WHERE fingerprint = ? OR time_slot < ?')
    .bind(fingerprint,slot - 96).run();
  return json({ok:true},200,{'Set-Cookie':await issueCookie(db,key,origin,token)});
}

function projectSource(type, value) {
  if (typeof value !== 'string' || value.length > 1800) return null;
  let url;
  try { url = new URL(value.trim()); } catch { return null; }
  if (url.protocol !== 'https:' || url.username || url.password) return null;
  if (type === 'design') {
    url.hash = '';
    return {url:url.href, embed:null};
  }
  if (url.hostname === 'drive.google.com') {
    const id = url.pathname.match(/^\/file\/d\/([\w-]+)(?:\/|$)/)?.[1] || url.searchParams.get('id');
    if (!id || !/^[\w-]{15,120}$/.test(id)) return null;
    const key = url.searchParams.get('resourcekey');
    const query = key && /^[\w-]{1,160}$/.test(key) ? '?resourcekey=' + key : '';
    const base = 'https://drive.google.com/file/d/' + id;
    return {url:base + '/view' + query, embed:base + '/preview' + query};
  }
  const youtube = ['youtube.com','www.youtube.com','m.youtube.com'].includes(url.hostname);
  const id = url.hostname === 'youtu.be'
    ? url.pathname.split('/')[1]
    : youtube ? url.searchParams.get('v') || url.pathname.match(/^\/(?:shorts|live|embed)\/([\w-]+)\/?$/)?.[1] : null;
  return id && /^[\w-]{11}$/.test(id)
    ? {url:'https://www.youtube.com/watch?v=' + id, embed:'https://www.youtube-nocookie.com/embed/' + id}
    : null;
}

function validCover(value) {
  if (typeof value !== 'string' || value.length > Math.ceil(coverLimit / 3) * 4 || !/^[A-Za-z0-9+/]+={0,2}$/.test(value)) return false;
  try {
    const bytes = fromBase64(value);
    const tags = new TextDecoder().decode(bytes.subarray(0,16));
    const size = new DataView(bytes.buffer).getUint32(4,true) + 8;
    return bytes.length >= 20 && bytes.length <= coverLimit && size === bytes.length
      && tags.startsWith('RIFF') && /^WEBPVP8[ LX]$/.test(tags.slice(8));
  } catch { return false; }
}

function siteText(value,limit,label,required = false) {
  const normalized = typeof value === 'string' ? value.replace(/\r\n?/g,'\n').replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g,'').trim() : '';
  if (typeof value !== 'string' || value.length > limit || (required && !normalized)) {
    throw new Error(label + ' must ' + (required ? 'be filled in and ' : '') + 'use at most ' + limit + ' characters.');
  }
  return normalized;
}

function siteRows(rows,key,label,fields) {
  if (!Array.isArray(rows) || rows.length > 12) throw new Error('Use up to 12 entries for ' + label.toLowerCase() + '.');
  return rows.map((row,index) => {
    if (!row || typeof row !== 'object' || Array.isArray(row)) throw new Error('Check the entries under ' + label + '.');
    const values = Object.fromEntries(fields.map(([field,name,kind,limit],position) => [
      field,siteText(row[field] ?? '',limit,label + ' ' + (index + 1) + ' ' + name.toLowerCase(),position === 0),
    ]));
    if (key !== 'services') return values;
    return {...values,id:/^[a-z0-9-]{1,80}$/.test(row.id || '') ? row.id : 'service-' + crypto.randomUUID(),
      items:values.items.split('\n').map(line => line.trim()).filter(Boolean)};
  });
}

function projectSelections(values,key,type) {
  if (!Array.isArray(values) || values.length > 3) throw new Error('Choose up to three projects for ' + key + '.');
  const chosen = new Set();
  for (const item of values) {
    const id = type ? item : item?.id;
    const kind = type || item?.type;
    if (!validType(kind) || typeof id !== 'string' || !/^[\w-]{1,120}$/.test(id)) throw new Error('Choose a valid project for ' + key + '.');
    const keyOfProject = projectKey(kind,id);
    if (chosen.has(keyOfProject)) throw new Error('Choose each project only once within ' + key + '.');
    chosen.add(keyOfProject);
  }
  return values.map(value => type ? value : {type:value.type,id:value.id});
}

function siteDocument(input) {
  const result = {};
  for (const [key,label,kind,limit] of profileFields) {
    const value = siteText(input[key],limit,label,kind !== 'url');
    if (kind === 'email' && !/^[a-z0-9.!#$%&'*+\/=?^_`{|}~-]+@[a-z0-9.-]+\.[a-z]{2,}$/i.test(value)) throw new Error('Enter a valid contact email.');
    if (kind === 'url' && value) {
      let url;
      try { url = new URL(value); } catch { throw new Error('Enter a valid HTTPS address for ' + label.toLowerCase() + '.'); }
      if (url.protocol !== 'https:' || url.username || url.password) throw new Error('Use an HTTPS address for ' + label.toLowerCase() + '.');
      if (key === 'whatsapp' && !['wa.me','api.whatsapp.com','www.whatsapp.com','whatsapp.com'].includes(url.hostname)) throw new Error('Use a WhatsApp link for WhatsApp.');
      result[key] = url.href;
    } else {
      result[key] = value;
    }
  }
  result.description = siteText(input.description,500,'Homepage search description',true);
  result.copy = Object.fromEntries(copyGroups.flatMap(([,fields]) => fields.map(([key,label,kind,defaultValue]) => {
    const value = siteText(input.copy?.[key] ?? defaultValue,copyLimit(kind,key),label,kind !== 'long');
    if (kind !== 'lines') return [key,value];
    const lines = value.split('\n').map(line => line.trim()).filter(Boolean);
    if (lines.length > 6) throw new Error('Use up to six lines for ' + label.toLowerCase() + '.');
    return [key,lines.join('\n')];
  })));
  result.bio = siteText(input.bio,12000,'Biography').split(/\n\s*\n/).map(paragraph=>paragraph.trim()).filter(Boolean);
  if (result.bio.length > 12) throw new Error('Use up to 12 paragraphs for the biography.');
  result.professionalDetails = {};
  for (const [key,label,fields] of listGroups) {
    const rows = siteRows(input.rows?.[key],key,label,fields);
    if (key === 'experience' || key === 'education') result.professionalDetails[key] = rows;
    else result[key] = rows;
  }
  if (new Set(result.services.map(service=>service.id)).size !== result.services.length) throw new Error('Each service needs a unique entry.');
  const reel = siteText(input.reelUrl,1800,'Showreel link');
  const source = reel && projectSource('film',reel);
  if (reel && !source) throw new Error('Use a public or unlisted YouTube video or a shared Google Drive video for the showreel.');
  result.reelUrl = source?.url || '';
  result.spotlight = projectSelections(input.spotlight,'the homepage showcase');
  result.featuredDesign = projectSelections(input.featuredDesign,'featured design','design');
  result.featuredFilm = projectSelections(input.featuredFilm,'featured video','film');
  return result;
}

async function readSite(db) {
  const row = await projectQuery(db,() => db.prepare('SELECT revision,document FROM site_settings WHERE singleton = 1').first());
  return {revision:row?.revision || 0,site:prepareSite(row ? JSON.parse(row.document) : {})};
}

async function getSiteEditor(db) {
  const current = await readSite(db);
  return json({
    ...current,
    fields:profileFields,
    groups:copyGroups.map(([name,fields]) => [name,fields.map(([key,label,kind]) => [key,label,kind,copyLimit(kind,key)])]),
    lists:listGroups,
    media:mediaFields.map(([key,label]) => [key,label,siteMediaUrl(current.site,key)]),
  });
}

async function saveSite(request,db) {
  const {input,failure} = await readJson(request,mediaFields.length * itemLimit + 262144);
  if (failure) return failure;
  const revision = input.revision;
  if (!Number.isSafeInteger(revision) || revision < 0) return error('Refresh the editor and try again.',400);
  const current = await readSite(db);
  const stale = 'The site changed in another tab. Reload the editor before saving again.';
  if (current.revision !== revision) return error(stale,409);
  let document;
  try { document = siteDocument(input.content || {}); }
  catch (failure) { return error(failure.message,400); }
  const images = input.images || {};
  if (typeof images !== 'object' || Array.isArray(images)) return error('Choose valid site images.',400);
  const knownMedia = new Set(mediaFields.map(([key]) => key));
  const next = revision + 1;
  const token = crypto.randomUUID();
  const writes = [];
  document.media = {...current.site.media};
  for (const [slot,value] of Object.entries(images)) {
    if (!knownMedia.has(slot) || (value !== null && !validCover(value))) return error('Choose a valid image for each upload.',400);
    if (value === null) {
      delete document.media[slot];
      writes.push(db.prepare('DELETE FROM site_media WHERE slot = ? AND EXISTS (SELECT 1 FROM site_settings WHERE write_token = ?)').bind(slot,token));
    } else {
      document.media[slot] = next;
      writes.push(db.prepare(`INSERT INTO site_media (slot,revision,image)
        SELECT ?,?,? WHERE EXISTS (SELECT 1 FROM site_settings WHERE write_token = ?)
        ON CONFLICT(slot) DO UPDATE SET revision = excluded.revision, image = excluded.image`).bind(slot,next,value,token));
    }
  }
  const stored = JSON.stringify(document);
  const write = revision === 0
    ? db.prepare('INSERT INTO site_settings (singleton,revision,document,write_token) VALUES (1,?,?,?) ON CONFLICT(singleton) DO NOTHING').bind(next,stored,token)
    : db.prepare('UPDATE site_settings SET revision = ?, document = ?, write_token = ? WHERE singleton = 1 AND revision = ?').bind(next,stored,token,revision);
  const [result] = await db.batch([write,...writes]);
  if (!result.meta.changes) return error(stale,409);
  return getSiteEditor(db);
}

async function siteMedia(request,db,slot) {
  if (!db || !mediaFields.some(([key])=>key === slot)) return error('Not found.',404);
  const row = await projectQuery(db,() => db.prepare('SELECT revision,image FROM site_media WHERE slot = ?').bind(slot).first());
  if (!row) return error('Not found.',404);
  const etag = '"site-' + slot + '-' + row.revision + '"';
  const headers = {...commonSecurity,'Content-Type':'image/webp','Cache-Control':'public, no-cache',ETag:etag};
  if (request.headers.get('If-None-Match') === etag) return new Response(null,{status:304,headers});
  return new Response(request.method === 'HEAD' ? null : fromBase64(row.image),{headers});
}

const validType = type => type === 'design' || type === 'film';
const workColumns = 'id,type,title,category,url,embed_url,created_at';
const changeColumns = 'id,type,fields,revision,removed,cover IS NOT NULL AS has_cover';

function makeProject(base, change) {
  if (!base) return null;
  const revision = change?.revision || 0;
  const project = {...base, embedUrl:base.embedUrl || base.embed_url, ...JSON.parse(change?.fields || '{}'), revision, removed:Boolean(change?.removed)};
  if (change?.has_cover || base.created_at !== undefined) {
    project.imageUrl = coverPath(project.type,project.id,revision);
    project.thumbnail = null;
    project.cover = change?.has_cover ? null : publishedProjectCovers[projectKey(project.type,project.id)];
  }
  return project;
}

async function readCatalog(db, {types, homepage = false} = {}) {
  const filter = types?.length === 1 ? ' WHERE type = ?' : '';
  const edits = db.prepare('SELECT ' + changeColumns + ' FROM portfolio_project_changes' + filter);
  const changes = new Map();
  let managed = [];
  if (homepage) {
    for (const row of (await edits.all()).results) changes.set(projectKey(row.type,row.id),row);
  } else {
    const projects = db.prepare('SELECT ' + workColumns + ' FROM portfolio_work' + filter + ' ORDER BY created_at DESC, id DESC');
    const [projectRows, changeRows] = await db.batch(filter ? [projects.bind(types[0]),edits.bind(types[0])] : [projects,edits]);
    for (const row of changeRows.results) changes.set(projectKey(row.type,row.id),row);
    managed = projectRows.results.map(row => makeProject(row,changes.get(projectKey(row.type,row.id))));
  }
  return {
    managed,
    original(type,id) {
      const key = projectKey(type,id);
      return makeProject(originals.get(key),changes.get(key));
    },
    changes,
  };
}

async function projectQuery(db, query) {
  try { return await query(); }
  catch (failure) {
    if (!String(failure.message).includes('no such table')) throw failure;
    await ensureSchema(db);
    return query();
  }
}

async function getProject(db,type,id) {
  const base = originals.get(projectKey(type,id));
  const change = db.prepare('SELECT ' + changeColumns + ' FROM portfolio_project_changes WHERE type = ? AND id = ?').bind(type,id);
  if (base) return makeProject(base,await change.first());
  const [projects,changes] = await db.batch([
    db.prepare('SELECT ' + workColumns + ' FROM portfolio_work WHERE type = ? AND id = ?').bind(type,id),
    change,
  ]);
  return makeProject(projects.results[0],changes.results[0]);
}

function projectFields(input,type,current) {
  const title = typeof input.title === 'string' ? input.title.trim() : '';
  const category = typeof input.category === 'string' ? input.category.trim() : '';
  const summary = typeof input.summary === 'string' ? input.summary.trim() : '';
  const details = typeof input.details === 'string' ? input.details.trim() : '';
  if (!title || title.length > 110 || !category || category.length > 45) return {failure:error('Enter a title and category.',400)};
  if (summary.length > 300 || details.length > 4000) return {failure:error('Keep the summary within 300 characters and the case study within 4,000.',400)};
  const source = current && input.url === current.url ? {url:current.url,embed:current.embedUrl} : projectSource(type,input.url);
  if (!source) return {failure:error(type === 'film' ? 'Enter a public Google Drive or YouTube video link.' : 'Enter an HTTPS project link.',400)};
  return {fields:{title,category,url:source.url,embedUrl:source.embed,summary,details}};
}

async function publish(request, db) {
  const {input,failure} = await readJson(request, itemLimit);
  if (failure) return failure;
  const {type,cover} = input;
  if (!validType(type)) return error('Choose a project type.',400);
  const data = projectFields(input,type);
  if (data.failure) return data.failure;
  if (!validCover(cover)) return error('Choose a valid cover image.',400);
  const {title,category,url,embedUrl,summary,details} = data.fields;
  const id = crypto.randomUUID();
  const insert = db.prepare(`INSERT INTO portfolio_work
    (id,type,title,category,url,embed_url,cover,created_at)
    VALUES (?,?,?,?,?,?,?,?) ON CONFLICT(type,url) DO NOTHING`)
    .bind(id,type,title,category,url,embedUrl,cover,Date.now());
  const [result] = await db.batch([insert,db.prepare(`INSERT INTO portfolio_project_changes
    (type,id,fields,revision,removed) SELECT type,id,?,1,0 FROM portfolio_work WHERE id = ?`)
    .bind(JSON.stringify({summary,details}),id)]);
  if (!result.meta.changes) return error('This link already has a project in the gallery.',409);
  const project = {...data.fields,id,type,revision:1,removed:false,imageUrl:coverPath(type,id,1)};
  return json({path:'/work/' + type + '/',project:adminProject(project)},201);
}

function adminProject(project) {
  const {id,type,title,category,url,revision,removed} = project;
  return {id,type,title,category,url,revision,removed,path:projectPath(type,id),image:removed ? '' : imagePath(project),summary:project.summary || '',details:project.details || ''};
}

async function listProjects(db) {
  const catalog = await readCatalog(db);
  const projects = [...catalog.managed,...originalProjects.map(entry => catalog.original(entry.type,entry.id))];
  return json({projects:projects.map(adminProject)});
}

async function changeProject(request,db,action) {
  const {input,failure} = await readJson(request,action === 'edit' ? itemLimit : 4096);
  if (failure) return failure;
  const {id,type,revision} = input;
  if (!validType(type) || typeof id !== 'string' || !/^[\w-]{1,120}$/.test(id) || !Number.isSafeInteger(revision) || revision < 0) {
    return error('Choose an existing project.',400);
  }
  const current = await getProject(db,type,id);
  if (!current) return error('Project not found.',404);
  if (revision !== current.revision || current.removed !== (action === 'restore')) {
    return error('This project changed. Refresh the project list and try again.',409);
  }

  let fields = JSON.stringify({
    title:current.title,category:current.category,url:current.url,embedUrl:current.embedUrl,
    summary:current.summary,details:current.details,
  });
  let cover = null;
  if (action === 'edit') {
    const data = projectFields(input,type,current);
    if (data.failure) return data.failure;
    fields = JSON.stringify(data.fields);
    if (input.cover !== undefined && !validCover(input.cover)) return error('Choose a valid cover image.',400);
    cover = input.cover ?? null;
  }
  const removed = action === 'delete' ? 1 : 0;
  const result = revision === 0
    ? await db.prepare(`INSERT INTO portfolio_project_changes (type,id,fields,cover,revision,removed)
        VALUES (?,?,?,?,1,?) ON CONFLICT(type,id) DO NOTHING`).bind(type,id,fields,cover,removed).run()
    : await db.prepare(`UPDATE portfolio_project_changes SET fields = ?, cover = COALESCE(?,cover), revision = revision + 1, removed = ?
        WHERE type = ? AND id = ? AND revision = ?`).bind(fields,cover,removed,type,id,revision).run();
  if (!result.meta.changes) return error('This project changed. Refresh the project list and try again.',409);
  return json({project:adminProject(await getProject(db,type,id))});
}

async function coverImage(request, db, id, type) {
  if (!db) return error('Not found.',404);
  const found = await projectQuery(db,() => db.prepare(`WITH target(id,type) AS (VALUES (?,?))
    SELECT COALESCE(c.cover,w.cover) AS cover, c.removed, COALESCE(c.revision,0) AS revision
    FROM target t LEFT JOIN portfolio_work w ON w.id = t.id AND (t.type IS NULL OR t.type = w.type)
    LEFT JOIN portfolio_project_changes c ON c.id = t.id AND c.type = COALESCE(t.type,w.type)`).bind(id,type || null).first());
  if (!found?.cover || found.removed) return error('Not found.',404);
  const etag = '"' + (type || 'work') + '-' + id + '-' + found.revision + '"';
  const headers = {
    ...commonSecurity,
    'Content-Type':'image/webp',
    'Cache-Control':'public, no-cache',
    ETag:etag,
  };
  if (request.headers.get('If-None-Match') === etag) return new Response(null,{status:304,headers});
  return new Response(request.method === 'HEAD' ? null : fromBase64(found.cover), {headers});
}

async function reelVideo(request, assets) {
  const asset = await assets.fetch(request);
  if (asset.status !== 200) return asset;
  const headers = new Headers(asset.headers);
  for (const [name,value] of Object.entries(commonSecurity)) headers.set(name,value);
  headers.delete('Access-Control-Allow-Origin');
  headers.set('Accept-Ranges', 'bytes');
  const range = request.method === 'GET' && request.headers.get('Range')?.match(/^bytes=(\d*)-(\d*)$/i);
  const validator = request.headers.get('If-Range');
  const changed = validator && (validator.startsWith('W/') ||
    (validator !== headers.get('ETag') && validator !== headers.get('Last-Modified')));
  if (!range || changed) return new Response(asset.body, {headers});

  // Pages serves the full MP4 for a range request, so slice this small, local asset.
  const bytes = await asset.arrayBuffer();
  const size = bytes.byteLength;
  const [, begin, end] = range;
  const first = begin ? Number(begin) : Math.max(0, size - Number(end));
  const last = begin && end ? Math.min(Number(end), size - 1) : size - 1;
  headers.delete('Content-Encoding');
  if (first >= size || last < first) {
    headers.set('Content-Range', 'bytes */' + size);
    headers.set('Content-Length', '0');
    return new Response(null, {status:416, headers});
  }
  headers.set('Content-Range', `bytes ${first}-${last}/${size}`);
  headers.set('Content-Length', String(last - first + 1));
  return new Response(bytes.slice(first, last + 1), {status:206, headers});
}

const publicHeaders = {
  ...commonSecurity,
  'Content-Type':'text/html; charset=utf-8',
  'Cache-Control':'no-store',
  'Referrer-Policy':'strict-origin-when-cross-origin',
  'Content-Security-Policy':"default-src 'self'; base-uri 'none'; object-src 'none'; frame-ancestors 'none'; frame-src https://drive.google.com https://www.youtube-nocookie.com; img-src 'self'; form-action 'self'; upgrade-insecure-requests;",
};

const renderOptions = url => ({origin:url.origin,preview:url.hostname !== productionHost});

function portfolioWork(catalog,types) {
  const work = {design:[], films:[], recentDesign:[], recentFilm:[]};
  for (const type of types) {
    const recent = catalog.managed.filter(project => project.type === type && !project.removed);
    const builtIn = originalProjects.filter(project => project.type === type)
      .map(entry => catalog.original(type,entry.id)).filter(project => !project.removed);
    if (type === 'design') {
      work.design = [...recent,...builtIn];
      work.recentDesign = recent;
    } else {
      work.films = [...recent,...builtIn];
      work.recentFilm = recent;
    }
  }
  return work;
}

async function publicPage(request,env,url,route) {
  if (!env.WORK_DB) return env.ASSETS.fetch(request);
  const path = route === '/' ? '/' : route + '/';
  if (url.pathname !== path) return Response.redirect(new URL(path + url.search,url),308);
  const db = env.WORK_DB;
  const types = workRoutes.get(route);
  const [current,catalog] = await Promise.all([
    readSite(db),
    types ? projectQuery(db,() => readCatalog(db,{types})) : null,
  ]);
  if (!types && !current.revision) return env.ASSETS.fetch(request);
  const work = types ? portfolioWork(catalog,types) : undefined;
  const html = request.method === 'HEAD' ? null : renderPortfolio(current.site,work,renderOptions(url)).render(path);
  return new Response(html,{headers:publicHeaders});
}

async function publicProject(request, env, url, type, id) {
  if (!env.WORK_DB) return env.ASSETS.fetch(request);
  const db = env.WORK_DB;
  const original = originals.get(projectKey(type,id));
  if (!original && !/^[a-f0-9-]{36}$/.test(id)) return env.ASSETS.fetch(request);
  const [current,project] = await Promise.all([
    readSite(db),
    projectQuery(db,() => original ? readCatalog(db,{homepage:true}) : getProject(db,type,id)),
  ]);
  const entry = original ? project.original(type,id) : project;
  if (!entry) return env.ASSETS.fetch(request);
  const route = projectPath(type,id);
  const head = request.method === 'HEAD';
  const renderer = renderPortfolio(current.site,undefined,renderOptions(url));
  if (entry.removed) return new Response(head ? null : renderer.unavailable(),{status:404,headers:publicHeaders});
  if (url.pathname !== route) return Response.redirect(new URL(route + url.search,url),308);
  const neighbors = original ? original.related.map(neighbor => project.original(type,neighbor)).filter(item => item && !item.removed) : [];
  return new Response(head ? null : renderer.project(route,entry,type,neighbors),{headers:publicHeaders});
}

async function liveSitemap(request,env,url) {
  if (!env.WORK_DB || url.hostname !== productionHost) return env.ASSETS.fetch(request);
  const catalog = await projectQuery(env.WORK_DB,() => readCatalog(env.WORK_DB));
  const paths = ['/', '/work/', '/work/design/', '/work/film/', '/services/', '/contact/'];
  for (const entry of [...originalProjects,...catalog.managed]) {
    if (!catalog.changes.get(projectKey(entry.type,entry.id))?.removed) paths.push(projectPath(entry.type,entry.id));
  }
  const entries = paths.map(path => '<url><loc>' + esc(url.origin + path) + '</loc></url>').join('');
  return new Response(request.method === 'HEAD' ? null : '<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' + entries + '</urlset>\n',
    {headers:{...commonSecurity,'Content-Type':'application/xml; charset=utf-8','Cache-Control':'no-store','Referrer-Policy':'no-referrer'}});
}

const loginForm = auth => `<h1>Work admin</h1>
  <form id="admin-login" method="post" action="/admin/api/login" data-salt="${auth.salt}">
    <label for="password">Password</label>
    <input id="password" type="password" required minlength="16" maxlength="200" autocomplete="current-password">
    <button class="pill primary" type="submit" disabled>Sign in</button>
  </form>
  <noscript><p>Enable JavaScript to sign in.</p></noscript>`;

const adminNav = active => `<nav class="admin-nav" aria-label="Admin navigation">
  <a class="pill" href="/admin/"${active === 'work' ? ' aria-current="page"' : ''}>Projects</a>
  <a class="pill" href="/admin/site/"${active === 'site' ? ' aria-current="page"' : ''}>Customize site</a>
</nav>`;

const editor = `<div class="admin-title"><h1>Manage work</h1><div class="admin-actions"><button class="pill primary" type="button" id="admin-new">Add project</button><button class="pill" type="button" id="admin-logout">Sign out</button></div></div>
  ${adminNav('work')}
  <noscript><p>Enable JavaScript to manage projects.</p></noscript>
  <div class="admin-layout">
  <section class="admin-library" aria-labelledby="admin-library-title">
    <h2 id="admin-library-title">Projects</h2>
    <div class="admin-list-tools">
      <div><label for="admin-search">Search projects</label><input id="admin-search" type="search" placeholder="Title or category" autocomplete="off"></div>
      <div><label for="admin-filter">Show</label><select id="admin-filter"><option value="all">All published</option><option value="design">Design</option><option value="film">Video</option><option value="removed">Deleted</option></select></div>
    </div>
    <p class="admin-help" id="admin-count" role="status">Loading projects…</p>
    <ul id="admin-projects" class="admin-projects"></ul>
    <div class="admin-actions"><button class="pill" type="button" id="admin-more" hidden>Load more</button><button class="pill" type="button" id="admin-refresh">Refresh list</button></div>
  </section>
  <section class="admin-editor" aria-labelledby="admin-editor-title">
    <h2 id="admin-editor-title">Add project</h2>
    <form id="admin-work" method="post" action="/admin/api/work">
    <fieldset>
    <div class="admin-fields">
      <div><label for="type">Project type</label>
      <select name="type" id="type"><option value="design">Design project</option><option value="film">Video</option></select></div>
      <div><label for="category">Category</label>
      <input id="category" name="category" required maxlength="45" list="categories">
      <datalist id="categories"></datalist></div>
    </div>
    <label for="title">Project title</label>
    <input id="title" name="title" required maxlength="110">
    <label for="url" id="source-label">Project link</label>
    <input id="url" name="url" type="url" required maxlength="1800" aria-describedby="source-help">
    <p class="admin-help" id="source-help">Use a public HTTPS link, such as a Behance project.</p>
    <label for="summary">Short summary</label>
    <textarea id="summary" name="summary" maxlength="300" rows="2" aria-describedby="summary-help"></textarea>
    <p class="admin-help" id="summary-help">Optional. Shown under the title on the project page.</p>
    <label for="details">Case study details</label>
    <textarea id="details" name="details" maxlength="4000" rows="6" placeholder="Describe the brief, your role, the process, and the outcome."></textarea>
    <label for="cover">Cover image</label>
    <input id="cover" name="cover" type="file" accept="image/jpeg,image/png,image/webp" required aria-describedby="cover-help">
    <p class="admin-help" id="cover-help">Choose a JPEG, PNG or WebP. The editor compresses it for the site.</p>
    <img class="admin-preview" alt="Cover image preview" id="cover-preview" hidden>
    <div class="admin-actions admin-submit"><button class="pill primary" type="submit">Publish to Work</button><button class="pill admin-delete" type="button" id="admin-delete" hidden>Delete project</button></div>
    </fieldset>
    </form>
    <p id="admin-status" role="status" aria-live="polite"></p>
    <a id="view-published" class="subtle-link" href="/work/" hidden>View project</a>
  </section>
  </div>
  <dialog id="admin-delete-dialog" class="glass admin-delete-dialog" aria-labelledby="admin-delete-title">
    <h2 id="admin-delete-title">Delete project?</h2>
    <p id="admin-delete-body"></p>
    <form method="dialog" class="admin-actions"><button class="pill" value="cancel" autofocus>Cancel</button><button class="pill admin-delete" value="delete">Delete project</button></form>
  </dialog>`;

const siteEditor = `<div class="admin-title"><h1>Customize site</h1><div class="admin-actions"><a class="pill" href="/" target="_blank" rel="noopener">View live site</a><button class="pill" type="button" id="admin-logout">Sign out</button></div></div>
  ${adminNav('site')}
  <p class="admin-help">Update site content and images, then publish them together.</p>
  <noscript><p>Enable JavaScript to customize the site.</p></noscript>
  <form id="site-edit-form" hidden>
    <fieldset id="site-editor-fields">
      <legend class="visually-hidden">Site content</legend>
      <div id="site-editor-sections"></div>
    </fieldset>
    <div class="site-publish-bar"><p id="site-edit-state" class="admin-help">All changes saved</p><button class="pill primary" type="submit">Publish site updates</button></div>
  </form>
  <p id="admin-status" role="status" aria-live="polite">Loading the site editor…</p>`;

function adminPage(body, status = 200) {
  return new Response(`<!doctype html><html lang="en" data-theme="dark"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow"><title>Work admin | Rahmanicfolio</title>
<link rel="icon" href="/assets/favicon.png"><link rel="stylesheet" href="/site.css"><link rel="stylesheet" href="/admin.css">
<script src="/theme.js"></script><script src="/${body === siteEditor ? 'site-admin.js' : 'admin.js'}" type="module"></script></head>
<body><main class="shell admin-shell${body === editor || body === siteEditor ? ' admin-workspace' : ''}"><a class="subtle-link" href="/work/">View Work</a>
<section class="glass admin-panel">${body}${body === editor || body === siteEditor ? '' : '<p id="admin-status" role="status" aria-live="polite"></p>'}</section>
</main></body></html>`,{status,headers:{...security,'Content-Type':'text/html; charset=utf-8','Content-Security-Policy':adminCsp}});
}

const adminMethods = new Map([
  ['/admin','GET'],['/admin/site','GET'],['/admin/api/projects','GET'],
  ['/admin/api/site','GET, POST'],['/admin/api/login','POST'],['/admin/api/logout','POST'],
  ['/admin/api/work','POST'],['/admin/api/work/edit','POST'],
  ['/admin/api/work/delete','POST'],['/admin/api/work/restore','POST'],
]);

function allowedOrigin(request,url) {
  const origin = request.headers.get('Origin');
  const fetchSite = request.headers.get('Sec-Fetch-Site');
  return (origin ? origin === url.origin : request.method !== 'POST') &&
    (!fetchSite || fetchSite === 'same-origin' || fetchSite === 'none');
}

async function handleAdmin(request, env, url, route) {
  if (url.hostname !== productionHost || url.protocol !== 'https:') return error('Not found.',404);
  const methods = adminMethods.get(route);
  if (!methods) return error('Not found.',404);
  const customizing = route === '/admin/site';
  const home = route === '/admin' || customizing;
  const listing = route === '/admin/api/projects';
  const siteSettings = route === '/admin/api/site';
  if (!home && !allowedOrigin(request,url)) return error('Request origin is not allowed.',403);
  if (!methods.split(', ').includes(request.method)) return json({error:'Method not allowed.'},405,{Allow:methods});
  if (!env.WORK_DB) {
    return home ? adminPage('<h1>Work storage unavailable</h1><p>Connect the Work database in Cloudflare to continue.</p>',503) : error('Work storage unavailable.',503);
  }
  const auth = authConfig(env);
  if (!auth) {
    return home ? adminPage('<h1>Admin setup required</h1><p>Configure the admin credential in Cloudflare to enable sign-in.</p>',503) : error('Admin setup required.',503);
  }
  const token = cookieValue(request);
  const signingIn = route === '/admin/api/login';
  let session;
  if (signingIn || token) {
    await ensureSchema(env.WORK_DB);
    const key = await signingKey(auth.key);
    if (signingIn) return login(request,env.WORK_DB,auth,key,url.origin,token);
    session = await getSession(token,env.WORK_DB,key,url.origin);
  }
  if (route === '/admin/api/logout') {
    if (session) await env.WORK_DB.prepare('DELETE FROM admin_sessions WHERE token = ?').bind(session.token).run();
    return json({ok:true},200,{'Set-Cookie':sessionCookie('',0)});
  }
  if (home) return adminPage(session ? (customizing ? siteEditor : editor) : loginForm(auth));
  if (!session) return error('Sign in to publish.',401);
  const writing = request.method === 'POST';
  if (!await quota(env.WORK_DB,(writing ? 'write:' : 'read:') + session.token,quotaSlot(),writing ? 32 : 180).first()) return throttled();
  if (listing) return listProjects(env.WORK_DB);
  if (siteSettings) return request.method === 'GET' ? getSiteEditor(env.WORK_DB) : saveSite(request,env.WORK_DB);
  if (route === '/admin/api/work') return publish(request,env.WORK_DB);
  const action = route.match(/^\/admin\/api\/work\/(edit|delete|restore)$/);
  return action ? changeProject(request,env.WORK_DB,action[1]) : error('Not found.',404);
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const route = url.pathname.replace(/\/index\.html$/,'/').replace(/\/$/,'') || '/';
    try {
      if (url.pathname === '/admin' || url.pathname.startsWith('/admin/')) {
        return await handleAdmin(request,env,url,url.pathname.replace(/\/$/,''));
      }
      if (url.pathname === '/assets/hero.mp4' && ['GET','HEAD'].includes(request.method)) return await reelVideo(request, env.ASSETS);
      const read = request.method === 'GET' || request.method === 'HEAD';
      if (read && route === '/sitemap.xml') return await liveSitemap(request,env,url);
      const cover = url.pathname.match(/^\/api\/work\/covers\/(?:(design|film)\/)?([\w-]{1,120})\.webp$/);
      if (cover) return read ? await coverImage(request,env.WORK_DB,cover[2],cover[1]) : json({error:'Method not allowed.'},405,{Allow:'GET, HEAD'});
      const project = route.match(/^\/work\/(design|film)\/([\w-]{1,120})$/);
      if (read && project) return await publicProject(request,env,url,project[1],project[2]);
      const media = route.match(/^\/api\/site\/media\/([a-z]+)\.webp$/);
      if (media) return read ? await siteMedia(request,env.WORK_DB,media[1]) : json({error:'Method not allowed.'},405,{Allow:'GET, HEAD'});
      if (route === '/api' || route.startsWith('/api/') || route === '/work/project-shell') return error('Not found.',404);
      if (read && editableRoutes.has(route)) return await publicPage(request,env,url,route);
      return env.ASSETS.fetch(request);
    } catch {
      console.error('Portfolio request failed.');
      return route === '/admin' || route === '/admin/site'
        ? adminPage('<h1>Work admin unavailable</h1><p>Try again shortly.</p>',503)
        : error('Work storage is temporarily unavailable.',503);
    }
  },
};
