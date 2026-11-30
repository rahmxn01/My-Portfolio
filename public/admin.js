const status = document.querySelector('#admin-status');
const login = document.querySelector('#admin-login');
const editor = document.querySelector('#admin-work');
const coverLimit = 384 * 1024;

export function setStatus(message, isError = false) {
  status.textContent = message;
  status.toggleAttribute('data-error', isError);
}

export async function requestJson(path, body) {
  const response = await fetch(path, body === undefined ? {} : {
    method:'POST',
    headers:{'Content-Type':'application/json'},
    body:JSON.stringify(body),
  });
  const result = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(result.error || 'The request could not be completed. Please try again.');
  return result;
}

function handleSubmit(form, onSubmit) {
  const button = form.querySelector('button[type="submit"]');
  form.addEventListener('submit', async event => {
    event.preventDefault();
    button.disabled = true;
    setStatus('');
    try { await onSubmit(new FormData(form)); }
    catch (error) { setStatus(error.message,true); }
    finally { button.disabled = false; }
  });
}

if (login) {
  handleSubmit(login, async () => {
    setStatus('Signing in…');
    const password = login.querySelector('#password').value;
    const passwordKey = await crypto.subtle.importKey('raw',new TextEncoder().encode(password),'PBKDF2',false,['deriveBits']);
    const salt = Uint8Array.from(login.dataset.salt.match(/../g),byte => Number.parseInt(byte,16));
    const bits = await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt,iterations:600000},passwordKey,256);
    const proof = Array.from(new Uint8Array(bits),byte => byte.toString(16).padStart(2,'0')).join('');
    await requestJson('/admin/api/login', {proof});
    location.reload();
  });
  login.querySelector('button[type="submit"]').disabled = false;
}

function readBase64(blob) {
  return new Promise((resolve,reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result).split(',')[1]);
    reader.onerror = () => reject(new Error('The cover could not be read.'));
    reader.readAsDataURL(blob);
  });
}

export async function prepareCover(file) {
  if (!file || !['image/jpeg','image/png','image/webp'].includes(file.type) || file.size > 25 * 1024 * 1024) {
    throw new Error('Choose a JPEG, PNG or WebP cover under 25 MB.');
  }
  const bitmap = await createImageBitmap(file).catch(() => null);
  if (!bitmap) throw new Error('That image could not be opened.');
  try {
    const canvas = document.createElement('canvas');
    const context = canvas.getContext('2d');
    if (!context) throw new Error('This browser could not prepare the cover.');
    for (const dimension of [1280,960,720]) {
      const scale = Math.min(1, dimension / Math.max(bitmap.width,bitmap.height));
      canvas.width = Math.max(1,Math.round(bitmap.width * scale));
      canvas.height = Math.max(1,Math.round(bitmap.height * scale));
      context.drawImage(bitmap,0,0,canvas.width,canvas.height);
      const blob = await new Promise(resolve => canvas.toBlob(resolve,'image/webp',.82));
      if (blob?.type === 'image/webp' && blob.size <= coverLimit) return readBase64(blob);
    }
    throw new Error('Try a smaller cover image.');
  } finally { bitmap.close(); }
}

if (editor) {
  const type = document.querySelector('#type');
  const cover = document.querySelector('#cover');
  const preview = document.querySelector('#cover-preview');
  const link = document.querySelector('#view-published');
  const sourceLabel = document.querySelector('#source-label');
  const sourceHelp = document.querySelector('#source-help');
  const coverHelp = document.querySelector('#cover-help');
  const categories = document.querySelector('#categories');
  const heading = document.querySelector('#admin-editor-title');
  const fieldset = editor.querySelector('fieldset');
  const publish = editor.querySelector('[type="submit"]');
  const search = document.querySelector('#admin-search');
  const filter = document.querySelector('#admin-filter');
  const list = document.querySelector('#admin-projects');
  const count = document.querySelector('#admin-count');
  const more = document.querySelector('#admin-more');
  const refresh = document.querySelector('#admin-refresh');
  const add = document.querySelector('#admin-new');
  const remove = document.querySelector('#admin-delete');
  const confirmation = document.querySelector('#admin-delete-dialog');
  const suggestions = {
    design:['Poster & cover','Identity','Campaign','Illustration'],
    film:['Long-form','Cinematography','Motion graphics','Interiors'],
  };
  const pageSize = 12;
  let previewUrl;
  let selected;
  let projects = [];
  let visibleLimit = pageSize;
  let loaded = false;
  let busy = false;
  let updates = 0;

  function updateType() {
    const video = type.value === 'film';
    sourceLabel.textContent = video ? 'Video link' : 'Project link';
    sourceHelp.textContent = video ? 'Use a YouTube link or a Google Drive video shared with anyone who has the link.' : 'Use a public HTTPS link, such as a Behance project.';
    categories.replaceChildren(...suggestions[type.value].map(value => {
      const option = document.createElement('option');
      option.value = value;
      return option;
    }));
  }

  function updatePreview(file) {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    previewUrl = file ? URL.createObjectURL(file) : undefined;
    const image = previewUrl || selected?.image;
    if (image) preview.src = image;
    else preview.removeAttribute('src');
    preview.hidden = !image;
  }

  function select(project, focus = true) {
    selected = project;
    editor.reset();
    type.value = project?.type || 'design';
    type.disabled = Boolean(project);
    cover.required = !project;
    for (const name of ['title','category','url','summary','details']) {
      editor.elements.namedItem(name).value = project?.[name] || '';
    }
    heading.textContent = project ? 'Edit project' : 'Add project';
    coverHelp.textContent = project ? 'Choose a JPEG, PNG or WebP to replace the current cover.' : 'Choose a JPEG, PNG or WebP. The editor compresses it for the site.';
    publish.textContent = project ? 'Save changes' : 'Publish to Work';
    remove.hidden = !project;
    link.hidden = !project;
    if (project) link.href = project.path;
    updateType();
    updatePreview();
    if (focus) {
      heading.scrollIntoView({block:'start'});
      editor.elements.namedItem('title').focus({preventScroll:true});
    }
  }

  function renderList() {
    if (!loaded) return;
    const query = search.value.trim().toLowerCase();
    const mode = filter.value;
    const matches = projects.filter(project =>
      (mode === 'removed' ? project.removed : !project.removed && (mode === 'all' || mode === project.type)) &&
      (project.title + ' ' + project.category).toLowerCase().includes(query));
    const rows = matches.slice(0,visibleLimit).map(project => {
      const row = document.createElement('li');
      const copy = document.createElement('div');
      const title = document.createElement('strong');
      const meta = document.createElement('p');
      title.textContent = project.title;
      meta.textContent = (project.type === 'film' ? 'Video' : 'Design') + ' · ' + project.category;
      copy.append(title,meta);
      const action = document.createElement('button');
      action.className = 'pill';
      action.type = 'button';
      action.textContent = project.removed ? 'Restore' : 'Edit';
      action.setAttribute('aria-label', action.textContent + ' ' + project.title);
      action.addEventListener('click',() => {
        if (busy) return;
        if (project.removed) return change('restore',project);
        setStatus('');
        select(project);
      });
      row.append(copy,action);
      return row;
    });
    list.replaceChildren(...rows);
    count.textContent = !matches.length ? 'No matching projects.' : 'Showing ' + rows.length + ' of ' + matches.length + ' projects';
    more.hidden = matches.length <= visibleLimit;
  }

  async function loadProjects() {
    const startedAt = updates;
    refresh.disabled = true;
    count.textContent = 'Loading projects…';
    try {
      const result = await requestJson('/admin/api/projects');
      if (startedAt !== updates) return await loadProjects();
      projects = result.projects;
      loaded = true;
      renderList();
    } catch (error) { count.textContent = error.message; }
    finally { refresh.disabled = false; }
  }

  function updateProject(project) {
    updates++;
    const existing = projects.findIndex(item => item.type === project.type && item.id === project.id);
    if (existing === -1) projects.unshift(project);
    else projects[existing] = project;
    renderList();
  }

  async function perform(message, action) {
    if (busy) return;
    busy = true;
    fieldset.disabled = true;
    add.disabled = true;
    editor.setAttribute('aria-busy','true');
    setStatus(message);
    try { await action(); }
    catch (error) { setStatus(error.message,true); }
    finally {
      fieldset.disabled = false;
      add.disabled = false;
      editor.removeAttribute('aria-busy');
      busy = false;
    }
  }

  const identity = ({id,type,revision}) => ({id,type,revision});
  function change(action, project) {
    return perform(action === 'delete' ? 'Deleting project…' : 'Restoring project…',async () => {
      const result = await requestJson('/admin/api/work/' + action,identity(project));
      updateProject(result.project);
      if (action === 'delete') select(undefined,false);
      setStatus(action === 'delete' ? 'Project deleted from Work. You can restore it from Deleted.' : 'Project restored to Work.');
    });
  }

  type.addEventListener('change',updateType);
  cover.addEventListener('change',() => updatePreview(cover.files[0]));
  add.addEventListener('click',() => { setStatus(''); select(undefined); });
  search.addEventListener('input',() => { visibleLimit = pageSize; renderList(); });
  filter.addEventListener('change',() => { visibleLimit = pageSize; renderList(); });
  more.addEventListener('click',() => { visibleLimit += pageSize; renderList(); });
  refresh.addEventListener('click',() => { if (!busy) loadProjects(); });
  remove.addEventListener('click',() => {
    if (!selected || busy) return;
    confirmation.returnValue = 'cancel';
    document.querySelector('#admin-delete-body').textContent = '“' + selected.title + '” will disappear from the public site. You can restore it later from Deleted.';
    confirmation.showModal();
  });
  confirmation.addEventListener('close',() => {
    if (confirmation.returnValue === 'delete' && selected) change('delete',selected);
  });
  editor.addEventListener('submit',event => {
    event.preventDefault();
    const project = selected;
    const input = Object.fromEntries(new FormData(editor));
    const file = cover.files[0];
    perform(project ? 'Saving changes…' : 'Publishing project…',async () => {
      const payload = project ? {...input,...identity(project)} : input;
      delete payload.cover;
      if (file) payload.cover = await prepareCover(file);
      const result = await requestJson('/admin/api/work' + (project ? '/edit' : ''),payload);
      updateProject(result.project);
      if (project) select(result.project,false);
      else {
        select(undefined,false);
        link.href = result.project.path;
        link.hidden = false;
      }
      setStatus(project ? 'Changes saved.' : 'Published to Work.');
    });
  });
  const logout = document.querySelector('#admin-logout');
  logout.addEventListener('click',async () => {
    if (busy) return;
    logout.disabled = true;
    try {
      await requestJson('/admin/api/logout', {});
      location.reload();
    } catch (error) {
      setStatus(error.message,true);
      logout.disabled = false;
    }
  });
  select(undefined,false);
  loadProjects();
}
