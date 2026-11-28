const status = document.querySelector('#admin-status');
const login = document.querySelector('#admin-login');
const editor = document.querySelector('#admin-work');
const coverLimit = 384 * 1024;

function setStatus(message, isError = false) {
  status.textContent = message;
  status.toggleAttribute('data-error', isError);
}

async function post(path, body) {
  const response = await fetch(path, {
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
  handleSubmit(login, async fields => {
    setStatus('Signing in…');
    await post('/admin/api/login', {password:fields.get('password')});
    location.reload();
  });
}

function readBase64(blob) {
  return new Promise((resolve,reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result).split(',')[1]);
    reader.onerror = () => reject(new Error('The cover could not be read.'));
    reader.readAsDataURL(blob);
  });
}

async function prepareCover(file) {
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
  const categories = document.querySelector('#categories');
  const suggestions = {
    design:['Poster & cover','Identity','Campaign','Illustration'],
    film:['Long-form','Cinematography','Motion graphics','Interiors'],
  };
  let previewUrl;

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
    if (previewUrl) preview.src = previewUrl;
    else preview.removeAttribute('src');
    preview.hidden = !previewUrl;
  }

  type.addEventListener('change',updateType);
  cover.addEventListener('change',() => updatePreview(cover.files[0]));
  updateType();
  handleSubmit(editor, async fields => {
    link.hidden = true;
    setStatus('Preparing the cover and publishing…');
    const result = await post('/admin/api/work', {
      type:fields.get('type'),
      title:fields.get('title'),
      category:fields.get('category'),
      url:fields.get('url'),
      cover:await prepareCover(fields.get('cover')),
    });
    editor.reset();
    updateType();
    updatePreview();
    setStatus('Published to Work.');
    link.href = result.path;
    link.hidden = false;
  });
  const logout = document.querySelector('#admin-logout');
  logout.addEventListener('click',async () => {
    logout.disabled = true;
    try {
      await post('/admin/api/logout', {});
      location.reload();
    } catch (error) {
      setStatus(error.message,true);
      logout.disabled = false;
    }
  });
}
