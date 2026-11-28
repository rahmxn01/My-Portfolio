export const esc = (value) => String(value).replace(/[&<>"']/g, (char) =>
  ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));

const originalProjects = []; // Filled by build.mjs.
const projectKey = (type,id) => type + '/' + id;
const originals = new Map(originalProjects.map(entry => [projectKey(entry.type,entry.id),entry]));
export const projectPath = (type, id) => `/work/${type}/${encodeURIComponent(id)}/`;
const coverPath = (type,id,revision) => `/api/work/covers/${type}/${encodeURIComponent(id)}.webp?v=${revision}`;
const imagePath = entry => entry.imageUrl || (entry.image ? '/assets/' + entry.image : '');
const videoFrame = entry => entry.embedUrl || 'https://drive.google.com/file/d/' + encodeURIComponent(entry.id) + '/preview';

export function card(entry, type, summary = '', sizes = '(max-width: 44rem) 44vw, (max-width: 82rem) 30vw, 25rem') {
  const image = imagePath(entry);
  const responsive = entry.thumbnail && entry.imageWidth
    ? ' srcset="/assets/' + esc(entry.thumbnail) + ' 420w, ' + esc(image) + ' ' + esc(entry.imageWidth) + 'w" sizes="' + esc(sizes) + '"'
    : '';
  const details = projectPath(type, entry.id);
  return `<article class="work-card" data-project-type="${type}" data-project-id="${esc(entry.id)}" data-image-sizes="${esc(sizes)}"${summary ? ' data-card-summary' : ''} data-category="${esc(entry.category)}" data-search="${esc(entry.title + ' ' + entry.category)}">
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
    <div class="project-related-grid ${type}-grid">${neighbors.map(item => card(item,type)).join('')}</div>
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
    ${entry.details ? `<section class="project-case glass" aria-labelledby="case-study-heading">
      <h2 id="case-study-heading">Case study</h2>
      <div>${entry.details.split(/\n\s*\n/).map(paragraph => '<p>' + esc(paragraph) + '</p>').join('')}</div>
    </section>` : ''}
  </article>${more}`;
}

const cookieName = '__Host-rahman_admin';
const sessionSeconds = 6 * 60 * 60;
const coverLimit = 384 * 1024;
const itemLimit = Math.ceil(coverLimit / 3) * 4 + 32768;
const encoder = new TextEncoder();
const workRoutes = new Map([
  ['/', []],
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
  `CREATE TABLE IF NOT EXISTS portfolio_project_changes (
    type TEXT NOT NULL CHECK (type IN ('design','film')),
    id TEXT NOT NULL,
    fields TEXT NOT NULL,
    cover TEXT,
    revision INTEGER NOT NULL,
    removed INTEGER NOT NULL,
    PRIMARY KEY (type, id)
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
  if (!db) return new Response(null,{status:404});
  const found = await projectQuery(db,() => db.prepare(`WITH target(id,type) AS (VALUES (?,?))
    SELECT COALESCE(c.cover,w.cover) AS cover, c.removed, COALESCE(c.revision,0) AS revision
    FROM target t LEFT JOIN portfolio_work w ON w.id = t.id AND (t.type IS NULL OR t.type = w.type)
    LEFT JOIN portfolio_project_changes c ON c.id = t.id AND c.type = COALESCE(t.type,w.type)`).bind(id,type || null).first());
  if (!found?.cover || found.removed) return new Response(null,{status:404,headers:{'Cache-Control':'no-store'}});
  const etag = '"' + (type || 'work') + '-' + id + '-' + found.revision + '"';
  const headers = {
    'Content-Type':'image/webp',
    'X-Content-Type-Options':'nosniff',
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
  const homepage = types.length === 0;
  const catalogPromise = request.method === 'HEAD' ? null : projectQuery(env.WORK_DB,() => readCatalog(env.WORK_DB,{types,homepage})).catch(error => {
    console.error('Work gallery database read failed:', error.message);
    return null;
  });
  const asset = await responsePromise;
  if (!asset.ok || !asset.headers.get('Content-Type')?.includes('text/html')) return asset;
  const fresh = new Headers(asset.headers);
  fresh.set('Cache-Control','no-store');
  fresh.delete('ETag');
  fresh.delete('Content-Length');
  fresh.delete('Last-Modified');
  const response = new Response(asset.body,{status:asset.status,headers:fresh});
  if (!catalogPromise) return response;
  const rewriter = new HTMLRewriter();
  rewriter.on('article[data-project-id]',{async element(el) {
    const type = el.getAttribute('data-project-type');
    const id = el.getAttribute('data-project-id');
    const catalog = await catalogPromise;
    if (!catalog) { el.remove(); return; }
    if (!catalog.changes.has(projectKey(type,id))) return;
    const project = catalog.original(type,id);
    if (!project || project.removed) { el.remove(); return; }
    el.replace(card(project,type,el.hasAttribute('data-card-summary') ? project.summary : '',el.getAttribute('data-image-sizes')),{html:true});
  }});
  for (const type of types) {
    rewriter.on('div[data-managed-work="' + type + '"]', {async element(element) {
      const catalog = await catalogPromise;
      if (!catalog) return;
      const active = catalog.managed.filter(entry => entry.type === type && !entry.removed);
      const visible = types.length > 1 ? active.slice(0,3) : active;
      const cards = visible.map(entry => card(entry,type)).join('');
      if (cards) element.prepend(cards,{html:true});
    }});
  }
  return rewriter.transform(response);
}

async function publicProject(request, env, url, type, id) {
  if (!env.WORK_DB) return env.ASSETS.fetch(request);
  const db = env.WORK_DB;
  const original = originals.get(projectKey(type,id));
  if (!original && !/^[a-f0-9-]{36}$/.test(id)) return env.ASSETS.fetch(request);
  let neighbors = [];
  let entry;
  if (original) {
    const catalog = await projectQuery(db,() => readCatalog(db,{homepage:true}));
    entry = catalog.original(type,id);
    neighbors = original.related.map(neighbor => catalog.original(type,neighbor)).filter(project => project && !project.removed);
  } else {
    entry = await projectQuery(db,() => getProject(db,type,id));
  }
  if (!entry) return env.ASSETS.fetch(request);
  if (entry.removed) {
    const notFound = await env.ASSETS.fetch(new Request(new URL('/work/project-shell/',url)));
    const headers = new Headers(notFound.headers);
    headers.set('Cache-Control','no-store');
    return new Response(request.method === 'HEAD' ? null : notFound.body,{status:404,headers});
  }
  const route = projectPath(type,id);
  if (url.pathname !== route) return Response.redirect(new URL(route,url), 308);

  const template = await env.ASSETS.fetch(new Request(new URL('/work/project-shell/',url)));
  if (!template.ok) return new Response('Project unavailable.',{status:503});
  const headers = new Headers(template.headers);
  for (const header of ['ETag','Last-Modified','Content-Length']) headers.delete(header);
  headers.set('Cache-Control','no-store');
  const response = new Response(request.method === 'HEAD' ? null : template.body,{headers});
  if (request.method === 'HEAD') return response;

  const description = entry.summary || projectDescription(entry,type);
  const title = entry.title + ' | Shaquib Rahman';
  const shareImage = imagePath(entry) || '/assets/share.webp';
  return new HTMLRewriter()
    .on('title',{element(el) { el.setInnerContent(title); }})
    .on('meta[property="og:title"]',{element(el) { el.setAttribute('content',title); }})
    .on('meta[name="description"], meta[property="og:description"]',{element(el) { el.setAttribute('content',description); }})
    .on('meta[name="robots"]',{element(el) {
      if (url.hostname === 'rahmanicfolio.pages.dev') el.remove();
    }})
    .on('head',{element(el) {
      el.append(`<link rel="canonical" href="${esc(url.origin + route)}"><meta property="og:url" content="${esc(url.origin + route)}"><meta property="og:image" content="${esc(url.origin + shareImage)}"><meta property="og:image:alt" content="${esc(entry.title)}">`, {html:true});
    }})
    .on('main',{element(el) { el.setInnerContent(projectContent(entry,type,entry.summary,neighbors),{html:true}); }})
    .transform(response);
}

async function liveSitemap(request,env,url) {
  if (!env.WORK_DB || url.hostname !== 'rahmanicfolio.pages.dev') return env.ASSETS.fetch(request);
  const catalog = await projectQuery(env.WORK_DB,() => readCatalog(env.WORK_DB));
  const paths = ['/', '/work/', '/work/design/', '/work/film/', '/services/', '/contact/'];
  for (const entry of [...originalProjects,...catalog.managed]) {
    if (!catalog.changes.get(projectKey(entry.type,entry.id))?.removed) paths.push(projectPath(entry.type,entry.id));
  }
  const entries = paths.map(path => '<url><loc>' + esc(url.origin + path) + '</loc></url>').join('');
  return new Response(request.method === 'HEAD' ? null : '<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' + entries + '</urlset>\n',
    {headers:{'Content-Type':'application/xml; charset=utf-8','Cache-Control':'no-store'}});
}

const loginForm = `<h1>Work admin</h1>
  <form id="admin-login" method="post" action="/admin/api/login">
    <label for="password">Password</label>
    <input id="password" name="password" type="password" required minlength="16" maxlength="200" autocomplete="current-password">
    <button class="pill primary" type="submit">Sign in</button>
  </form>
  <noscript><p>Enable JavaScript to sign in.</p></noscript>`;

const editor = `<div class="admin-title"><h1>Manage work</h1><div class="admin-actions"><button class="pill primary" type="button" id="admin-new">Add project</button><button class="pill" type="button" id="admin-logout">Sign out</button></div></div>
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

function adminPage(body, status = 200) {
  return new Response(`<!doctype html><html lang="en" data-theme="dark"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow"><title>Work admin | Rahmanicfolio</title>
<link rel="icon" href="/assets/favicon.png"><link rel="stylesheet" href="/site.css"><link rel="stylesheet" href="/admin.css">
<script src="/theme.js"></script><script src="/admin.js" defer></script></head>
<body><main class="shell admin-shell${body === editor ? ' admin-workspace' : ''}"><a class="subtle-link" href="/work/">View Work</a>
<section class="glass admin-panel">${body}${body === editor ? '' : '<p id="admin-status" role="status" aria-live="polite"></p>'}</section>
</main></body></html>`,{status,headers:{...security,'Content-Type':'text/html; charset=utf-8','Content-Security-Policy':adminCsp}});
}

async function handleAdmin(request, env, url, route) {
  const home = route === '/admin';
  const listing = route === '/admin/api/projects';
  const method = home || listing ? 'GET' : 'POST';
  if (request.method !== method) return error('Method not allowed.',405);
  if (method === 'POST' && request.headers.get('Origin') !== url.origin) return error('Request origin is not allowed.',403);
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
  if (listing) return listProjects(env.WORK_DB);
  if (route === '/admin/api/work') return publish(request,env.WORK_DB);
  const action = route.match(/^\/admin\/api\/work\/(edit|delete|restore)$/);
  return action ? changeProject(request,env.WORK_DB,action[1]) : error('Not found.',404);
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const route = url.pathname.replace(/\/index\.html$/,'/').replace(/\/$/,'') || '/';
    try {
      if (route === '/admin' || route.startsWith('/admin/api/')) return await handleAdmin(request,env,url,route);
      if (url.pathname === '/assets/hero.mp4' && ['GET','HEAD'].includes(request.method)) return await reelVideo(request, env.ASSETS);
      const read = request.method === 'GET' || request.method === 'HEAD';
      if (read && route === '/sitemap.xml') return await liveSitemap(request,env,url);
      const cover = url.pathname.match(/^\/api\/work\/covers\/(?:(design|film)\/)?([\w-]{1,120})\.webp$/);
      if (read && cover) return await coverImage(request,env.WORK_DB,cover[2],cover[1]);
      const project = route.match(/^\/work\/(design|film)\/([\w-]{1,120})$/);
      if (read && project) return await publicProject(request,env,url,project[1],project[2]);
      const types = workRoutes.get(route);
      if (types && read) return await workPage(request,env,types);
      return env.ASSETS.fetch(request);
    } catch (exception) {
      console.error('Work editor request failed:', exception.message);
      return route === '/admin'
        ? adminPage('<h1>Work admin unavailable</h1><p>Try again shortly.</p>',503)
        : error('Work storage is temporarily unavailable.',503);
    }
  },
};
