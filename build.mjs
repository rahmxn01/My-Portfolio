import { cp, lstat, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { esc, prepareSite, projectPath, renderPortfolio } from './public/_worker.js';

const readJson = (file) => readFile(new URL(file, import.meta.url), 'utf8').then(JSON.parse);
const [site, work] = await Promise.all([readJson('./content/site.json'), readJson('./content/work.json')]);
const output = new URL('./dist/', import.meta.url);
const origin = process.env.SITE_URL ? new URL(process.env.SITE_URL).origin : '';
const preview = process.env.CF_PAGES_BRANCH && process.env.CF_PAGES_BRANCH !== (process.env.PRODUCTION_BRANCH || 'main');
const renderer = renderPortfolio(prepareSite({...site,brand:site.brand.toLowerCase()}),work,{origin,preview});
const pages = renderer.paths.map(path => [path,renderer.render(path)]);
const ordered = (entries,ids) => [...new Set([...ids.map(id=>entries.find(entry=>entry.id===id)).filter(Boolean),...entries])];
const summaries = new Map(site.spotlight.map(project=>[projectPath(project.type,project.id),project.summary]));
const catalog = [];
for (const [type,entries] of [['design',ordered(work.design,site.featuredDesign)],['film',ordered(work.films,site.featuredFilm)]]) {
  entries.forEach((entry,index) => {
    const path = projectPath(type,entry.id);
    const related = [...new Set([entries[index + 1],entries[index - 1],entries[0]].filter(item=>item && item!==entry))].slice(0,2);
    const project = {...entry,type,summary:summaries.get(path) || '',related:related.map(item=>item.id)};
    catalog.push(project);
    pages.push([path,renderer.project(path,project,type,related)]);
  });
}

const publicDirectory = fileURLToPath(new URL('./public/',import.meta.url));
const allowedPaths = new Set(['','assets','assets/covers','_headers','_redirects','_routes.json','_worker.js',
  'admin.css','admin.js','site-admin.js','site.css','site.js','theme.js','google98375f5ed01e5fa9.html',
  'assets/dm-sans.woff2','assets/OFL-DM-Sans.txt']);
const mediaPath = /^(?:assets\/[\w-]+\.(?:webp|png|mp4)|assets\/covers\/[\w-]+\.webp)$/i;
const copiedFiles = new Set();
await rm(output,{recursive:true,force:true});
await cp(publicDirectory,output,{recursive:true,async filter(source) {
  const name = relative(publicDirectory,source).split(sep).join('/');
  if (!allowedPaths.has(name) && !mediaPath.test(name)) return false;
  const entry = await lstat(source);
  if (entry.isFile()) copiedFiles.add('/' + name);
  return entry.isFile() || entry.isDirectory();
}});
// Check rendered references and the covers applied by the Worker to managed projects.
const requiredMedia = new Set();
for (const [,html] of pages) {
  for (const [,attribute,value] of html.matchAll(/\b(src|srcset|href|content|data-image|data-video)="([^"]+)"/g)) {
    const urls = attribute === 'srcset' ? value.split(',').map(item => item.trim().split(/\s+/,1)[0]) : [value];
    for (const url of urls) {
      const path = origin && url.startsWith(origin + '/') ? url.slice(origin.length) : url;
      if (path.startsWith('/assets/')) requiredMedia.add(path.split(/[?#]/,1)[0]);
    }
  }
}
for (const {image,thumbnail} of Object.values(work.publishedCovers || {})) {
  for (const name of [image,thumbnail]) if (name) requiredMedia.add('/assets/' + name);
}
const missingMedia = [...requiredMedia].filter(name => !copiedFiles.has(name));
if (missingMedia.length) throw new Error('Missing media in the deployment: ' + missingMedia.join(', '));

const worker = new URL('_worker.js',output);
let source = await readFile(worker,'utf8');
for (const [marker, binding, value] of [
  ['const originalProjects = []; // Filled by build.mjs.','originalProjects',catalog],
  ['const originalSite = {}; // Filled by build.mjs.','originalSite',{...site,brand:site.brand.toLowerCase()}],
  ['const publishedProjectCovers = {}; // Filled by build.mjs.','publishedProjectCovers',work.publishedCovers || {}],
]) {
  if (!source.includes(marker)) throw new Error('Missing build marker: ' + binding);
  source = source.replace(marker,() => 'const ' + binding + ' = ' + JSON.stringify(value) + ';');
}
await writeFile(worker,source);
for (const [route,html] of pages) {
  const file = new URL('.' + route + (route.endsWith('/') ? 'index.html' : ''),output);
  await mkdir(new URL('./',file),{recursive:true});
  await writeFile(file,html);
}
if (origin && !preview) {
  const urls = pages.filter(([route]) => route.endsWith('/')).map(([route])=>'<url><loc>'+esc(origin+route)+'</loc></url>').join('');
  await writeFile(new URL('sitemap.xml',output),'<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+urls+'</urlset>\n');
}
await writeFile(new URL('robots.txt',output), preview ? 'User-agent: *\nDisallow: /\n' : 'User-agent: *\nAllow: /\n' + (origin ? 'Sitemap: ' + origin + '/sitemap.xml\n' : ''));
console.log('Built ' + pages.length + ' pages in dist/.');
