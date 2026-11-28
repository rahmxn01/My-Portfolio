import { cp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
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

await rm(output,{recursive:true,force:true});
await cp(new URL('./public/',import.meta.url),output,{recursive:true});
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
for (const [route,html] of [...pages,['/work/project-shell/',renderer.unavailable()]]) {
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
