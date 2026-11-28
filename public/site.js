const root = document.documentElement;
const themeToggle = document.querySelector('.theme-toggle');
const themeColor = document.querySelector('meta[name="theme-color"]');
function syncTheme() {
  const light = root.dataset.theme === 'light';
  themeToggle.setAttribute('aria-label', light ? 'Switch to dark mode' : 'Switch to light mode');
  themeColor.content = light ? '#f7eff9' : '#170b10';
}
themeToggle.hidden = false;
syncTheme();
themeToggle.addEventListener('click', () => {
  root.dataset.theme = root.dataset.theme === 'light' ? 'dark' : 'light';
  try { localStorage.setItem('rahman-theme', root.dataset.theme); } catch { /* The theme still works on this page. */ }
  syncTheme();
});

const menu = document.querySelector('.mobile-menu');
const nav = document.querySelector('.primary-nav');
const mobile = matchMedia('(max-width: 44rem)');
function setMenu(open) {
  nav.hidden = mobile.matches && !open;
  menu.setAttribute('aria-expanded', String(mobile.matches && open));
  menu.textContent = mobile.matches && open ? 'Close' : 'Menu';
}
menu.hidden = false;
setMenu(false);
mobile.addEventListener('change', () => setMenu(false));
menu.addEventListener('click', () => setMenu(nav.hidden));
nav.addEventListener('click', (event) => {
  if (mobile.matches && event.target.closest('a')) setMenu(false);
});
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
    setMenu(false);
    menu.focus();
  }
});

const catalogTools = document.querySelector('.catalog-tools');
if (catalogTools) {
  const filters = catalogTools.querySelector('.filter-list');
  const knownCategories = new Set([...filters.querySelectorAll('button')].map(button => button.dataset.filter));
  const cards = [...document.querySelectorAll('.work-card')];
  for (const card of cards) {
    const category = card.dataset.category;
    if (knownCategories.has(category)) continue;
    const button = document.createElement('button');
    button.type = 'button';
    button.dataset.filter = category;
    button.setAttribute('aria-pressed','false');
    button.textContent = category;
    filters.append(button);
    knownCategories.add(category);
  }
  const buttons = [...filters.querySelectorAll('button')];
  const search = catalogTools.querySelector('input');
  const status = document.querySelector('[data-filter-status]');
  const empty = document.querySelector('.empty-projects');
  let category = '';
  function updateProjects() {
    const terms = search.value.trim().toLocaleLowerCase().split(/\s+/);
    let visible = 0;
    for (const card of cards) {
      const text = card.dataset.search.toLocaleLowerCase();
      card.hidden = Boolean(category && card.dataset.category !== category) || !terms.every(term => text.includes(term));
      if (!card.hidden) visible++;
    }
    buttons.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.filter === category)));
    status.textContent = visible === 1 ? '1 project' : visible + ' projects';
    empty.hidden = visible !== 0;
  }
  catalogTools.hidden = false;
  filters.addEventListener('click', (event) => {
    const button = event.target.closest('button[data-filter]');
    if (!button) return;
    category = button.dataset.filter;
    updateProjects();
  });
  search.addEventListener('input', updateProjects);
  empty.querySelector('button').addEventListener('click', () => {
    category = '';
    search.value = '';
    updateProjects();
    search.focus();
  });
  updateProjects();
}

const dialog = document.querySelector('.media-dialog');
const dialogTitle = dialog.querySelector('h2');
const dialogBody = dialog.querySelector('.dialog-body');
const dialogFooter = dialog.querySelector('.dialog-footer');
const closeDialog = dialog.querySelector('.close-dialog');
let opener;
let activeMedia;

function relatedDesigns(link) {
  const grid = link.closest('.work-grid, .spotlight-grid');
  return grid ? [...grid.querySelectorAll('.work-card:not([hidden]) a[data-media="design"][data-image]:not([data-image=""])')] : [];
}

function showMedia(link) {
  activeMedia = link;
  const {media, image, title, frame, video} = link.dataset;
  dialogTitle.textContent = title;
  dialogBody.replaceChildren();
  dialogFooter.replaceChildren();

  if (media === 'reel') {
    const player = document.createElement('video');
    player.controls = true;
    player.playsInline = true;
    player.preload = 'metadata';
    player.poster = image;
    player.src = video;
    dialogBody.append(player);
    return;
  }

  if (media === 'film') {
    const player = document.createElement('iframe');
    player.src = frame;
    player.title = title;
    player.allow = 'fullscreen';
    player.allowFullscreen = true;
    player.referrerPolicy = 'strict-origin-when-cross-origin';
    dialogBody.append(player);
  } else {
    const picture = document.createElement('img');
    picture.src = image;
    picture.alt = title;
    dialogBody.append(picture);
  }

  const source = document.createElement('a');
  source.className = 'subtle-link';
  source.href = link.href;
  source.target = '_blank';
  source.rel = 'noopener';
  const sourceHost = new URL(link.href).hostname.replace(/^www\./,'');
  source.textContent = media === 'design'
    ? (sourceHost === 'behance.net' ? 'View full project on Behance' : 'View full project')
    : (sourceHost === 'drive.google.com' ? 'Open video on Drive' : 'Open video on YouTube');
  dialogFooter.append(source);

  const related = relatedDesigns(link);
  if (related.length < 2) return;
  const controls = document.createElement('div');
  controls.className = 'dialog-actions';
  for (const [direction, label] of [[-1, 'Previous work'], [1, 'Next work']]) {
    const button = document.createElement('button');
    button.className = 'pill';
    button.type = 'button';
    button.dataset.direction = direction;
    button.textContent = label;
    button.addEventListener('click', () => {
      browseDesigns(direction);
      dialogFooter.querySelector('[data-direction="' + direction + '"]')?.focus();
    });
    controls.append(button);
  }
  dialogFooter.append(controls);
}

function browseDesigns(direction) {
  if (activeMedia?.dataset.media !== 'design') return;
  const links = relatedDesigns(activeMedia);
  const current = links.indexOf(activeMedia);
  if (links.length < 2 || current === -1) return;
  showMedia(links[(current + direction + links.length) % links.length]);
}

document.addEventListener('click', (event) => {
  const link = event.target.closest('a[data-media]');
  if (!link || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || !dialog.showModal) return;
  if (link.dataset.media === 'design' && !link.dataset.image) return;
  event.preventDefault();
  opener = link;
  showMedia(link);
  dialog.showModal();
  closeDialog.focus();
  dialogBody.querySelector('video')?.play().catch(() => {});
});
dialog.addEventListener('click', (event) => { if (event.target === dialog) dialog.close(); });
dialog.addEventListener('keydown', (event) => {
  if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
  if (activeMedia?.dataset.media !== 'design') return;
  const restoreFocus = document.activeElement?.dataset.direction;
  const restoreSource = document.activeElement?.matches('.dialog-footer a');
  event.preventDefault();
  browseDesigns(event.key === 'ArrowLeft' ? -1 : 1);
  if (restoreFocus) dialogFooter.querySelector('[data-direction="' + restoreFocus + '"]')?.focus();
  if (restoreSource) dialogFooter.querySelector('a')?.focus();
});
dialog.addEventListener('close', () => {
  dialogBody.replaceChildren();
  dialogFooter.replaceChildren();
  opener?.focus();
});

const form = document.querySelector('.inquiry-form');
if (form) {
  const status = document.querySelector('[data-contact-status]');
  const copy = document.querySelector('[data-copy-email]');
  const requested = new URLSearchParams(location.search).get('service');
  for (const radio of form.querySelectorAll('input[type="radio"]')) radio.checked = radio.value === requested;
  form.hidden = false;
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const data = new FormData(form);
    const service = data.get('service');
    const brief = data.get('brief').trim();
    const subject = service ? 'Project inquiry · ' + service : 'Project inquiry';
    const body = 'Hi Rahman,\n\n' + brief;
    status.textContent = 'If your email app doesn’t open, use the email address below the form.';
    location.href = 'mailto:' + form.dataset.email + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
  });
  if (navigator.clipboard?.writeText) {
    copy.hidden = false;
    copy.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(copy.dataset.copyEmail);
        status.textContent = 'Email address copied.';
      } catch {
        status.textContent = 'Select the email address above to copy it.';
      }
    });
  }
}

const reduced = matchMedia('(prefers-reduced-motion: reduce)');
if ('IntersectionObserver' in window && !reduced.matches) {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-visible');
      observer.unobserve(entry.target);
    });
  }, {threshold: .09});
  root.classList.add('motion-ready');
  document.querySelectorAll('[data-reveal]').forEach(element => observer.observe(element));
}

const tiltAllowed = matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)');
const tiltProfiles = {
  portrait: {angle: 17, shift: 12, lift: 8},
  card: {angle: 13, shift: 7, lift: 6},
  career: {angle: 3, shift: 0, lift: 2},
  reel: {angle: 6, shift: 0, lift: 3},
};
const tiltVariables = ['--tilt-x','--tilt-y','--tilt-lift','--shift-x','--shift-y','--light-x','--light-y'];
const tiltResets = [];
const clamp = (value) => Math.min(1, Math.max(-1, value));

for (const element of document.querySelectorAll('[data-tilt]')) {
  const profile = tiltProfiles[element.dataset.tilt] ?? tiltProfiles.card;
  let bounds;
  let pointer;
  let frame = 0;

  function reset() {
    cancelAnimationFrame(frame);
    frame = 0;
    bounds = undefined;
    pointer = undefined;
    element.classList.remove('tilt-active');
    for (const property of tiltVariables) element.style.removeProperty(property);
  }

  function applyTilt() {
    frame = 0;
    bounds ||= element.getBoundingClientRect();
    const x = clamp(2 * (pointer.clientX - bounds.left) / bounds.width - 1);
    const y = clamp(2 * (pointer.clientY - bounds.top) / bounds.height - 1);
    const styles = [
      (-y * profile.angle).toFixed(2) + 'deg',
      (x * profile.angle).toFixed(2) + 'deg',
      -profile.lift + 'px',
      (-x * profile.shift).toFixed(2) + 'px',
      (-y * profile.shift).toFixed(2) + 'px',
      ((x + 1) * 50).toFixed(1) + '%',
      ((y + 1) * 50).toFixed(1) + '%',
    ];
    element.classList.add('tilt-active');
    tiltVariables.forEach((property, index) => element.style.setProperty(property, styles[index]));
  }

  element.addEventListener('pointermove', (event) => {
    if (!tiltAllowed.matches || event.pointerType === 'touch') return;
    pointer = event;
    if (!frame) frame = requestAnimationFrame(applyTilt);
  }, {passive:true});
  element.addEventListener('pointerleave', reset);
  element.addEventListener('pointercancel', reset);
  tiltResets.push(reset);
}

function resetTilt() {
  tiltResets.forEach(reset => reset());
}
tiltAllowed.addEventListener('change', resetTilt);
window.addEventListener('resize', resetTilt);
window.addEventListener('pagehide', resetTilt);
