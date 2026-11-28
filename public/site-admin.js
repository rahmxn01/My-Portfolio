import {prepareCover,requestJson,setStatus} from './admin.js';

const form = document.querySelector('#site-edit-form');
const formFields = document.querySelector('#site-editor-fields');
const sections = document.querySelector('#site-editor-sections');
const state = document.querySelector('#site-edit-state');
const publish = form.querySelector('button[type="submit"]');
const logout = document.querySelector('#admin-logout');
const endpoint = '/admin/api/site';
const limit = 12;
let settings;
let projects;
let dirty = false;
let pending = false;
let fieldId = 0;
let fields;
let copy;
let rows;
let media;
let picks;
const previewUrls = new Set();

function element(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function editField(container,label,kind,max,value = '',required = false) {
  const id = 'site-field-' + ++fieldId;
  const multiline = kind === 'long' || kind === 'lines';
  const field = element(multiline ? 'textarea' : 'input');
  field.id = id;
  if (multiline) field.rows = kind === 'lines' ? 3 : 4;
  else field.type = kind;
  field.maxLength = max;
  field.required = required;
  field.value = value;
  const labelNode = element('label',null,label);
  labelNode.htmlFor = id;
  const group = element('div','site-field');
  group.append(labelNode,field);
  container.append(group);
  return field;
}

function section(title,open) {
  const details = element('details','site-section glass');
  details.dataset.section = title;
  details.open = open;
  const content = element('div','site-section-content');
  details.append(element('summary',null,title),content);
  sections.append(details);
  return content;
}

function grid(parent) {
  const block = element('div','site-field-grid');
  parent.append(block);
  return block;
}

function markDirty() {
  dirty = true;
  state.textContent = 'Unpublished changes';
}

function rowEditor(container,key,title,descriptors,items) {
  const block = element('section','site-row-editor');
  const list = element('div','site-row-list');
  const add = element('button','pill','Add entry');
  add.type = 'button';
  add.setAttribute('aria-label','Add entry to ' + title);
  const entries = new Map();
  function append(item) {
    const card = element('div','site-row');
    const heading = element('div','site-row-top');
    const name = element('strong',null,item.name || item.title || 'New entry');
    const remove = element('button','pill','Remove');
    remove.type = 'button';
    remove.setAttribute('aria-label','Remove entry from ' + title);
    remove.addEventListener('click',() => {
      entries.delete(card);
      card.remove();
      add.disabled = false;
      markDirty();
    });
    heading.append(name,remove);
    card.append(heading);
    const inputs = grid(card);
    const values = new Map();
    for (const [field,label,kind,max] of descriptors) {
      const initial = item[field];
      const control = editField(inputs,label,kind,max,Array.isArray(initial) ? initial.join('\n') : initial,values.size === 0);
      if (!values.size) control.addEventListener('input',() => { name.textContent = control.value.trim() || 'New entry'; });
      values.set(field,control);
    }
    entries.set(card,{id:item.id,values});
    list.append(card);
    add.disabled = entries.size >= limit;
    return values.values().next().value;
  }
  add.addEventListener('click',() => {
    if (entries.size >= limit) return;
    append({}).focus();
    markDirty();
  });
  for (const item of items) append(item);
  block.append(element('h3',null,title),list,add);
  container.append(block);
  rows.set(key,entries);
}

function imageEditor(container,key,label,url,current) {
  const card = element('div','site-image-card');
  const preview = element('img','site-image-preview');
  preview.alt = label + ' preview';
  preview.src = url;
  preview.loading = 'lazy';
  const file = editField(card,label,'file',0);
  file.accept = 'image/jpeg,image/png,image/webp';
  const resetLabel = element('label','site-reset');
  const reset = element('input');
  reset.type = 'checkbox';
  reset.disabled = !current;
  resetLabel.append(reset,document.createTextNode(' Restore original image'));
  let localUrl;
  file.addEventListener('change',() => {
    if (localUrl) {
      URL.revokeObjectURL(localUrl);
      previewUrls.delete(localUrl);
    }
    const chosen = file.files[0];
    if (chosen) {
      localUrl = URL.createObjectURL(chosen);
      previewUrls.add(localUrl);
      reset.checked = false;
    } else {
      localUrl = undefined;
    }
    preview.src = localUrl || url;
  });
  reset.addEventListener('change',() => {
    if (reset.checked && file.value) {
      file.value = '';
      file.dispatchEvent(new Event('change',{bubbles:true}));
    }
    preview.hidden = reset.checked;
  });
  card.prepend(preview);
  card.append(resetLabel);
  container.append(card);
  media.set(key,{file,reset});
}

const projectValue = project => project.type + '/' + project.id;

function projectSelectors(container,key,title,initial,type) {
  const group = element('section','site-picks');
  group.append(element('h3',null,title));
  const slots = grid(group);
  const controls = [];
  for (let index = 0; index < 3; index++) {
    const value = type && initial[index] ? type + '/' + initial[index] : initial[index] ? projectValue(initial[index]) : '';
    const select = element('select');
    select.id = 'site-field-' + ++fieldId;
    const label = element('label',null,key === 'spotlight' && index === 0 ? 'Lead project' : 'Project ' + (index + 1));
    label.htmlFor = select.id;
    const empty = element('option',null,'Leave empty');
    empty.value = '';
    select.append(empty);
    for (const kind of (type ? [type] : ['design','film'])) {
      const choices = element('optgroup');
      choices.label = kind === 'design' ? 'Design' : 'Video';
      const items = projects.filter(project => project.type === kind && (!project.removed || projectValue(project) === value));
      items.sort((left,right) => left.title.localeCompare(right.title));
      for (const project of items) {
        const option = element('option',null,project.title + (project.removed ? ' (deleted)' : ''));
        option.value = projectValue(project);
        choices.append(option);
      }
      select.append(choices);
    }
    select.value = value;
    const field = element('div','site-field');
    field.append(label,select);
    slots.append(field);
    controls.push(select);
  }
  picks.set(key,controls);
  container.append(group);
}

function render(openSections = new Set(['Images and showreel','Featured work'])) {
  for (const url of previewUrls) URL.revokeObjectURL(url);
  previewUrls.clear();
  fields = new Map();
  copy = new Map();
  rows = new Map();
  picks = new Map();
  media = new Map();
  sections.replaceChildren();
  const {site} = settings;
  const block = title => section(title,openSections.has(title));

  const images = block('Images and showreel');
  images.append(element('p','admin-help','Images are optimized automatically. Use JPEG, PNG, or WebP.'));
  const imageGrid = grid(images);
  for (const [key,label,url] of settings.media) imageEditor(imageGrid,key,label,url,Boolean(site.media[key]));
  fields.set('reelUrl',editField(images,'YouTube or Google Drive showreel link','url',1800,site.reelUrl));
  images.append(element('p','admin-help','Leave the link empty to use the original video.'));

  const showcase = block('Featured work');
  projectSelectors(showcase,'spotlight','Homepage showcase',site.spotlight);
  projectSelectors(showcase,'featuredDesign','Design projects on the Work page',site.featuredDesign,'design');
  projectSelectors(showcase,'featuredFilm','Videos on the Work page',site.featuredFilm,'film');

  const identity = grid(block('Profile and contact links'));
  for (const [key,label,kind,max] of settings.fields) {
    fields.set(key,editField(identity,label,kind,max,site[key],kind !== 'url'));
  }

  for (const [title,descriptors] of settings.groups) {
    const content = block(title);
    const inputGrid = grid(content);
    for (const [key,label,kind,max] of descriptors) copy.set(key,editField(inputGrid,label,kind,max,site.copy[key],kind !== 'long'));
    if (title === 'About and career') {
      fields.set('bio',editField(content,'Biography (leave a blank line between paragraphs)','long',12000,site.bio.join('\n\n')));
    }
    if (title === 'Search and link previews') {
      fields.set('description',editField(content,'Homepage search description','long',500,site.description,true));
    }
    for (const [key,label,properties] of settings.lists) {
      const isCareer = key === 'experience' || key === 'education';
      if ((isCareer && title === 'About and career') || (!isCareer && title === 'Services and process')) {
        rowEditor(content,key,label,properties,isCareer ? site.professionalDetails[key] : site[key]);
      }
    }
  }
  form.hidden = false;
}

const fieldValues = entries => Object.fromEntries([...entries].map(([key,input])=>[key,input.value]));
const selected = key => picks.get(key).map(input=>input.value).filter(Boolean);

form.addEventListener('input',markDirty);
form.addEventListener('change',markDirty);
form.addEventListener('submit',async event => {
  event.preventDefault();
  if (pending) return;
  pending = true;
  formFields.disabled = publish.disabled = logout.disabled = true;
  state.textContent = 'Publishing…';
  setStatus('Saving your site updates…');
  try {
    const content = {
      ...fieldValues(fields),
      copy:fieldValues(copy),
      rows:Object.fromEntries([...rows].map(([key,entries])=>[key,[...entries.values()].map(entry=>({id:entry.id,...fieldValues(entry.values)}))])),
      spotlight:selected('spotlight').map(value => {
        const [type,id] = value.split('/');
        return {type,id};
      }),
      featuredDesign:selected('featuredDesign').map(value=>value.split('/')[1]),
      featuredFilm:selected('featuredFilm').map(value=>value.split('/')[1]),
    };
    const images = {};
    for (const [key,{file,reset}] of media) {
      if (reset.checked) images[key] = null;
      else if (file.files[0]) images[key] = await prepareCover(file.files[0]);
    }
    settings = await requestJson(endpoint,{revision:settings.revision,content,images});
    render(new Set([...sections.querySelectorAll('details[open]')].map(item=>item.dataset.section)));
    dirty = false;
    state.textContent = 'All changes saved';
    setStatus('Your site updates are live.');
  } catch (error) {
    state.textContent = 'Unpublished changes';
    setStatus(error.message,true);
  } finally {
    pending = false;
    formFields.disabled = publish.disabled = logout.disabled = false;
  }
});

form.addEventListener('invalid',event => { const panel = event.target.closest('details'); if (panel) panel.open = true; },true);

logout.addEventListener('click',async () => {
  if (dirty && !window.confirm('Sign out and discard your unpublished changes?')) return;
  logout.disabled = true;
  try { await requestJson('/admin/api/logout',{}); location.reload(); }
  catch (error) { setStatus(error.message,true); logout.disabled = false; }
});

try {
  const [siteConfig,portfolio] = await Promise.all([requestJson(endpoint),requestJson('/admin/api/projects')]);
  settings = siteConfig;
  projects = portfolio.projects;
  render();
  setStatus('');
} catch (error) {
  setStatus(error.message,true);
}
