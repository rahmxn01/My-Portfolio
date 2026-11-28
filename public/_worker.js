export const esc = (value) => String(value).replace(/[&<>"']/g, (char) =>
  ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));

export const projectPath = (type, id) => `/work/${type}/${encodeURIComponent(id)}/`;
const coverPath = id => '/api/work/covers/' + id + '.webp';
const imagePath = entry => entry.imageUrl || (entry.image ? '/assets/' + entry.image : '');
const videoFrame = entry => entry.embedUrl || 'https://drive.google.com/file/d/' + encodeURIComponent(entry.id) + '/preview';

export function card(entry, type, summary = '', sizes = '(max-width: 44rem) 44vw, (max-width: 116rem) 30vw, 35rem') {
  const image = imagePath(entry);
  const responsive = entry.thumbnail && entry.imageWidth
    ? ' srcset="/assets/' + esc(entry.thumbnail) + ' 420w, ' + esc(image) + ' ' + esc(entry.imageWidth) + 'w" sizes="' + esc(sizes) + '"'
    : '';
  const details = projectPath(type, entry.id);
  return `<article class="work-card" data-category="${esc(entry.category)}" data-search="${esc(entry.title + ' ' + entry.category)}">
    <div class="card-link glass" data-tilt="card">
      <a class="card-art" href="${details}" aria-label="Preview ${esc(entry.title)}" data-project="${details}" data-source="${esc(entry.url)}" data-media="${type}" data-title="${esc(entry.title)}" data-image="${esc(image)}"${type === 'film' ? ' data-frame="' + esc(videoFrame(entry)) + '"' : ''}>
        ${image ? '<img src="' + esc(image) + '"' + responsive + ' alt="" loading="lazy" decoding="async">' : ''}${type === 'film' ? '<span class="play" aria-hidden="true"></span>' : '<span class="card-preview" aria-hidden="true">+</span>'}
      </a>
      <div class="card-text"><div><p class="card-category">${esc(entry.category)}</p><h3><a href="${details}">${esc(entry.title)}</a></h3>${summary ? '<p class="card-summary">' + esc(summary) + '</p>' : ''}</div></div>
    </div></article>`;
}

export function projectDescription(entry, type) {
  return `${entry.title}, ${entry.category.toLowerCase()} in Shaquib Rahman’s ${type === 'film' ? 'video and motion' : 'graphic design'} portfolio.`;
}

export function projectContent(entry, type, summary = '', neighbors = []) {
  const film = type === 'film';
  const archive = film ? 'Video & motion' : 'Graphic design';
  const image = imagePath(entry);
  const title = esc(entry.title);
  const source = esc(entry.url);
  const sourceHost = new URL(entry.url).hostname.replace(/^www\./,'');
  const sourceLabel = film ? (sourceHost === 'drive.google.com' ? 'Open on Google Drive' : 'Open on YouTube')
    : (sourceHost === 'behance.net' ? 'View full case study on Behance' : 'View original project');
  const previewText = film ? 'Watch video' : 'Enlarge artwork';
  const preview = film || image ? `<a class="pill primary" href="${source}" data-media="${type}" data-title="${title}" data-image="${esc(image)}"${film ? ' data-frame="' + esc(videoFrame(entry)) + '"' : ''}>${previewText}</a>` : '';
  const more = neighbors.length ? `<section class="shell project-related" aria-labelledby="related-heading">
    <div class="section-head"><h2 id="related-heading">More in ${esc(archive.toLowerCase())}</h2><a class="pill" href="/work/${type}/">View all</a></div>
    <div class="project-related-grid ${type}-grid">${neighbors.map(item => card(item,type,'','(max-width: 44rem) 44vw, (max-width: 116rem) 50vw, 58rem')).join('')}</div>
  </section>` : '';
  return `<article class="shell project-page">
    <nav class="project-trail" aria-label="Breadcrumb"><a class="subtle-link" href="/work/">Work</a><span aria-hidden="true">/</span><a class="subtle-link" href="/work/${type}/">${esc(archive)}</a></nav>
    <header class="project-heading glass"><div>
      <p class="eyebrow"><span></span>${esc(entry.category)}</p>
      <h1>${title}</h1>
      ${summary ? '<p class="intro-copy">' + esc(summary) + '</p>' : ''}
      </div><div class="project-actions">${preview}<a class="pill" href="${source}" target="_blank" rel="noopener">${sourceLabel}</a></div>
    </header>
    ${image ? `<figure class="project-art glass"><img src="${esc(image)}" alt="${film ? 'Video cover for ' : 'Artwork for '}${title}" fetchpriority="high" decoding="async"></figure>` : ''}
  </article>${more}`;
}

const cookieName = '__Host-rahman_admin';
const sessionSeconds = 6 * 60 * 60;
const coverLimit = 384 * 1024;
const itemLimit = Math.ceil(coverLimit / 3) * 4 + 16384;
const encoder = new TextEncoder();
const workRoutes = new Map([
  ['/work', ['design', 'film']],
  ['/work/design', ['design']],
  ['/work/film', ['film']],
]);
const security = {
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'Referrer-Policy': 'no-referrer',
  'Cache-Control': 'no-store',
  'X-Robots-Tag': 'noindex, nofollow',
};
const adminCsp = "default-src 'self'; base-uri 'none'; object-src 'none'; frame-ancestors 'none'; img-src 'self' blob:; form-action 'self'; connect-src 'self';";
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
const validPassword = (value) => typeof value === 'string' && value.length >= 16 && value.length <= 200;

function signingKey(secret) {
  return crypto.subtle.importKey('raw', encoder.encode(secret), {name:'HMAC', hash:'SHA-256'}, false, ['sign','verify']);
}

async function matchesPassword(key, candidate, secret) {
  const expected = await crypto.subtle.sign('HMAC', key, encoder.encode('password:' + secret));
  return crypto.subtle.verify('HMAC', key, expected, encoder.encode('password:' + candidate));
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

async function issueCookie(db, key, origin) {
  const token = toSafeBase64(crypto.getRandomValues(new Uint8Array(32)));
  const fingerprint = await sessionFingerprint(key, origin, token);
  const now = Math.floor(Date.now() / 1000);
  await db.batch([
    db.prepare('DELETE FROM admin_sessions WHERE expires <= ?').bind(now),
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
  const decoder = new TextDecoder();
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

async function login(request, env, key, origin) {
  const {input,failure} = await readJson(request, 4096);
  if (failure) return failure;
  if (!validPassword(input.password)) return error('The password is incorrect.',401);
  const ip = request.headers.get('CF-Connecting-IP') || 'local';
  const fingerprint = toSafeBase64(await crypto.subtle.sign('HMAC', key, encoder.encode('rate:' + ip)));
  const slot = Math.floor(Date.now() / 900000);
  const allowed = await env.WORK_DB.prepare(`INSERT INTO admin_login_limit (fingerprint,time_slot,attempts)
    VALUES (?, ?, 1) ON CONFLICT(fingerprint) DO UPDATE SET
    attempts = CASE WHEN time_slot = excluded.time_slot THEN attempts + 1 ELSE 1 END,
    time_slot = excluded.time_slot
    WHERE time_slot <> excluded.time_slot OR attempts < 8
    RETURNING attempts`).bind(fingerprint,slot).first();
  if (!allowed) return json({error:'Too many attempts. Try again in 15 minutes.'},429,{'Retry-After':'900'});
  if (!await matchesPassword(key, input.password, env.ADMIN_PASSWORD)) return error('The password is incorrect.',401);
  await env.WORK_DB.prepare('DELETE FROM admin_login_limit WHERE fingerprint = ? OR time_slot < ?')
    .bind(fingerprint,slot - 96).run();
  return json({ok:true},200,{'Set-Cookie':await issueCookie(env.WORK_DB,key,origin)});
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

async function publish(request, db) {
  const {input,failure} = await readJson(request, itemLimit);
  if (failure) return failure;
  const {type, cover} = input;
  const title = typeof input.title === 'string' ? input.title.trim() : '';
  const category = typeof input.category === 'string' ? input.category.trim() : '';
  if (!['design','film'].includes(type)) return error('Choose a project type.',400);
  if (!title || title.length > 110 || !category || category.length > 45) return error('Enter a title and category.',400);
  const source = projectSource(type,input.url);
  if (!source) return error(type === 'film' ? 'Enter a public Google Drive or YouTube video link.' : 'Enter an HTTPS project link.',400);
  if (!validCover(cover)) return error('Choose a valid cover image.',400);
  const result = await db.prepare(`INSERT INTO portfolio_work
    (id,type,title,category,url,embed_url,cover,created_at)
    VALUES (?,?,?,?,?,?,?,?) ON CONFLICT(type,url) DO NOTHING`)
    .bind(crypto.randomUUID(),type,title,category,source.url,source.embed,cover,Date.now()).run();
  if (!result.meta.changes) return error('This link already has a project in the gallery.',409);
  return json({path:type === 'design' ? '/work/design/' : '/work/film/'},201);
}

async function coverImage(request, db, id) {
  if (!db) return new Response(null,{status:404});
  const found = await db.prepare('SELECT cover FROM portfolio_work WHERE id = ?').bind(id).first();
  if (!found) return new Response(null,{status:404});
  return new Response(request.method === 'HEAD' ? null : fromBase64(found.cover), {headers:{
    'Content-Type':'image/webp',
    'X-Content-Type-Options':'nosniff',
    'Cache-Control':'public, max-age=604800',
  }});
}

async function reelVideo(request, assets) {
  const asset = await assets.fetch(request);
  if (asset.status !== 200) return asset;
  const headers = new Headers(asset.headers);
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

async function workPage(request, env, types) {
  if (!env.WORK_DB) return env.ASSETS.fetch(request);
  const headers = new Headers(request.headers);
  headers.delete('If-None-Match');
  headers.delete('If-Modified-Since');
  const responsePromise = env.ASSETS.fetch(new Request(request,{headers}));
  const groupsPromise = request.method === 'HEAD' ? null : env.WORK_DB.batch(types.map(type => {
    const query = `SELECT id,title,category,url,embed_url FROM portfolio_work WHERE type = ?
      ORDER BY created_at DESC, id DESC${types.length > 1 ? ' LIMIT 3' : ''}`;
    return env.WORK_DB.prepare(query).bind(type);
  })).catch(error => {
    console.error('Work gallery database read failed:', error.message);
    return [];
  });
  const asset = await responsePromise;
  if (!asset.ok || !asset.headers.get('Content-Type')?.includes('text/html')) return asset;
  const fresh = new Headers(asset.headers);
  fresh.set('Cache-Control','no-store');
  fresh.delete('ETag');
  fresh.delete('Content-Length');
  fresh.delete('Last-Modified');
  const response = new Response(asset.body,{status:asset.status,headers:fresh});
  if (!groupsPromise) return response;
  const rewriter = new HTMLRewriter();
  types.forEach((type,index) => {
    rewriter.on('div[data-managed-work="' + type + '"]', {async element(element) {
      const groups = await groupsPromise;
      const cards = groups[index]?.results.map(entry => card({
        ...entry, embedUrl:entry.embed_url, imageUrl:coverPath(entry.id),
      },type)).join('');
      if (cards) element.prepend(cards,{html:true});
    }});
  });
  return rewriter.transform(response);
}

async function managedProject(request, env, url, type, id) {
  if (!env.WORK_DB) return env.ASSETS.fetch(request);
  const route = projectPath(type,id);
  if (url.pathname !== route) return Response.redirect(new URL(route,url), 308);
  const project = await env.WORK_DB.prepare(
    'SELECT id,title,category,url,embed_url FROM portfolio_work WHERE id = ? AND type = ?',
  ).bind(id,type).first();
  if (!project) return env.ASSETS.fetch(request);

  const template = await env.ASSETS.fetch(new Request(new URL('/work/project-shell/',url)));
  if (!template.ok) return new Response('Project unavailable.',{status:503});
  const headers = new Headers(template.headers);
  for (const header of ['ETag','Last-Modified','Content-Length']) headers.delete(header);
  headers.set('Cache-Control','no-store');
  const response = new Response(request.method === 'HEAD' ? null : template.body,{headers});
  if (request.method === 'HEAD') return response;

  const entry = {...project, embedUrl:project.embed_url, imageUrl:coverPath(id)};
  const description = projectDescription(entry,type);
  const title = entry.title + ' | Shaquib Rahman';
  return new HTMLRewriter()
    .on('title',{element(el) { el.setInnerContent(title); }})
    .on('meta[property="og:title"]',{element(el) { el.setAttribute('content',title); }})
    .on('meta[name="description"], meta[property="og:description"]',{element(el) { el.setAttribute('content',description); }})
    .on('meta[name="robots"]',{element(el) {
      if (url.hostname === 'rahmanicfolio.pages.dev') el.remove();
    }})
    .on('head',{element(el) {
      el.append(`<link rel="canonical" href="${esc(url.origin + route)}"><meta property="og:url" content="${esc(url.origin + route)}"><meta property="og:image" content="${esc(url.origin + entry.imageUrl)}">`, {html:true});
    }})
    .on('main',{element(el) { el.setInnerContent(projectContent(entry,type),{html:true}); }})
    .transform(response);
}

const loginForm = `<h1>Work admin</h1>
  <form id="admin-login" method="post" action="/admin/api/login">
    <label for="password">Password</label>
    <input id="password" name="password" type="password" required minlength="16" maxlength="200" autocomplete="current-password">
    <button class="pill primary" type="submit">Sign in</button>
  </form>
  <noscript><p>Enable JavaScript to sign in.</p></noscript>`;

const editor = `<div class="admin-title"><h1>Add work</h1><button class="pill" type="button" id="admin-logout">Sign out</button></div>
  <form id="admin-work" method="post" action="/admin/api/work">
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
    <label for="cover">Cover image</label>
    <input id="cover" name="cover" type="file" accept="image/jpeg,image/png,image/webp" required aria-describedby="cover-help">
    <p class="admin-help" id="cover-help">Choose a JPEG, PNG or WebP. The editor compresses it for the site.</p>
    <img class="admin-preview" alt="Cover image preview" id="cover-preview" hidden>
    <button class="pill primary" type="submit">Publish to Work</button>
  </form>`;

function adminPage(body, status = 200) {
  return new Response(`<!doctype html><html lang="en" data-theme="dark"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow"><title>Work admin | Rahmanicfolio</title>
<link rel="icon" href="/assets/favicon.png"><link rel="stylesheet" href="/site.css"><link rel="stylesheet" href="/admin.css">
<script src="/theme.js"></script><script src="/admin.js" defer></script></head>
<body><main class="shell admin-shell"><a class="subtle-link" href="/work/">View Work</a>
<section class="glass admin-panel">${body}<p id="admin-status" role="status" aria-live="polite"></p><a id="view-published" class="subtle-link" href="/work/" hidden>View the published gallery</a></section>
</main></body></html>`,{status,headers:{...security,'Content-Type':'text/html; charset=utf-8','Content-Security-Policy':adminCsp}});
}

async function handleAdmin(request, env, url, route) {
  const home = route === '/admin';
  if (home && request.method !== 'GET') return error('Method not allowed.',405);
  if (!home && request.method !== 'POST') return error('Method not allowed.',405);
  if (!home && request.headers.get('Origin') !== url.origin) return error('Request origin is not allowed.',403);
  if (!env.WORK_DB) {
    return home ? adminPage('<h1>Work storage unavailable</h1><p>Connect the Work database in Cloudflare to continue.</p>',503) : error('Work storage unavailable.',503);
  }
  if (!validPassword(env.ADMIN_PASSWORD)) {
    return home ? adminPage('<h1>Admin setup required</h1><p>Set the admin password in Cloudflare to enable sign-in.</p>',503) : error('Admin setup required.',503);
  }
  const token = cookieValue(request);
  const signingIn = route === '/admin/api/login';
  let session;
  if (signingIn || token) {
    await ensureSchema(env.WORK_DB);
    const key = await signingKey(env.ADMIN_PASSWORD);
    if (signingIn) return login(request,env,key,url.origin);
    session = await getSession(token,env.WORK_DB,key,url.origin);
  }
  if (route === '/admin/api/logout') {
    if (session) await env.WORK_DB.prepare('DELETE FROM admin_sessions WHERE token = ?').bind(session.token).run();
    return json({ok:true},200,{'Set-Cookie':sessionCookie('',0)});
  }
  if (home) return adminPage(session ? editor : loginForm);
  if (!session) return error('Sign in to publish.',401);
  return route === '/admin/api/work' ? publish(request,env.WORK_DB) : error('Not found.',404);
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const route = url.pathname.replace(/\/$/,'');
    try {
      if (route === '/admin' || route.startsWith('/admin/api/')) return await handleAdmin(request,env,url,route);
      if (url.pathname === '/assets/hero.mp4' && ['GET','HEAD'].includes(request.method)) return await reelVideo(request, env.ASSETS);
      const cover = url.pathname.match(/^\/api\/work\/covers\/([a-f0-9-]{36})\.webp$/);
      if (cover && ['GET','HEAD'].includes(request.method)) return await coverImage(request,env.WORK_DB,cover[1]);
      const project = route.match(/^\/work\/(design|film)\/([a-f0-9-]{36})$/);
      if (project && ['GET','HEAD'].includes(request.method)) return await managedProject(request,env,url,project[1],project[2]);
      const types = workRoutes.get(route);
      if (types && ['GET','HEAD'].includes(request.method)) return await workPage(request,env,types);
      return env.ASSETS.fetch(request);
    } catch (exception) {
      console.error('Work editor request failed:', exception.message);
      return route === '/admin'
        ? adminPage('<h1>Work admin unavailable</h1><p>Try again shortly.</p>',503)
        : error('Work storage is temporarily unavailable.',503);
    }
  },
};
