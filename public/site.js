const root = document.documentElement;
const themeToggle = document.querySelector('.theme-toggle');
const themeColor = document.querySelector('meta[name="theme-color"]');
function syncTheme() {
  const light = root.dataset.theme === 'light';
  const label = light ? 'Switch to dark mode' : 'Switch to light mode';
  themeToggle.setAttribute('aria-label', label);
  themeToggle.title = label;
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
  nav.toggleAttribute('data-open', open);
  menu.setAttribute('aria-expanded', String(open));
  menu.textContent = open ? 'Close' : 'Menu';
}
menu.hidden = false;
mobile.addEventListener('change', () => setMenu(false));
menu.addEventListener('click', () => setMenu(!nav.hasAttribute('data-open')));
nav.addEventListener('click', (event) => {
  if (mobile.matches && event.target.closest('a')) setMenu(false);
});
const sentinel = document.querySelector('.scroll-sentinel');
if (sentinel && 'IntersectionObserver' in window) {
  new IntersectionObserver(([entry]) => {
    root.toggleAttribute('data-scrolled', !entry.isIntersecting);
  }).observe(sentinel);
}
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
  const cards = [...document.querySelectorAll('.work-card')].map(element => ({
    element, category: element.dataset.category, text: element.dataset.search.toLowerCase(),
  }));
  const presentCategories = new Set(cards.map(card => card.category));
  for (const button of filters.querySelectorAll('button[data-filter]')) {
    if (button.dataset.filter && !presentCategories.has(button.dataset.filter)) button.remove();
  }
  for (const {category} of cards) {
    if (knownCategories.has(category)) continue;
    const button = document.createElement('button');
    button.type = 'button';
    button.dataset.filter = category;
    button.setAttribute('aria-pressed','false');
    button.textContent = category;
    filters.append(button);
    knownCategories.add(category);
  }
  let activeFilter = filters.querySelector('[aria-pressed="true"]');
  const search = catalogTools.querySelector('input');
  const status = document.querySelector('[data-filter-status]');
  const empty = document.querySelector('.empty-projects');
  let searchFrame = 0;
  function updateProjects() {
    cancelAnimationFrame(searchFrame);
    searchFrame = 0;
    const category = activeFilter.dataset.filter;
    const terms = search.value.trim().toLowerCase().split(/\s+/);
    let visible = 0;
    for (const card of cards) {
      const hidden = Boolean(category && card.category !== category) || !terms.every(term => card.text.includes(term));
      if (card.element.hidden !== hidden) card.element.hidden = hidden;
      if (!hidden) visible++;
    }
    const count = visible === 1 ? '1 project' : visible + ' projects';
    if (status.textContent !== count) status.textContent = count;
    empty.hidden = visible !== 0;
  }
  function selectFilter(button) {
    activeFilter.setAttribute('aria-pressed', 'false');
    activeFilter = button;
    activeFilter.setAttribute('aria-pressed', 'true');
    updateProjects();
  }
  catalogTools.hidden = false;
  filters.addEventListener('click', (event) => {
    const button = event.target.closest('button[data-filter]');
    if (button && button !== activeFilter) selectFilter(button);
  });
  search.addEventListener('input', () => {
    if (!searchFrame) searchFrame = requestAnimationFrame(updateProjects);
  });
  empty.querySelector('button').addEventListener('click', () => {
    search.value = '';
    selectFilter(filters.querySelector('[data-filter=""]'));
    search.focus();
  });
  updateProjects();
}

const dialog = document.querySelector('.media-dialog');
const dialogTitle = dialog.querySelector('h2');
const dialogBody = dialog.querySelector('.dialog-body');
const dialogFooter = dialog.querySelector('.dialog-footer');
const closeDialog = dialog.querySelector('.close-dialog');
const expand = dialog.querySelector('.media-expand');
let opener;
let activeMedia;

function relatedDesigns(link) {
  const grid = link.closest('.work-grid, .spotlight-grid, .project-related-grid');
  return grid ? [...grid.querySelectorAll('.work-card:not([hidden]) a[data-media="design"][data-image]:not([data-image=""])')] : [];
}

function showMedia(link) {
  activeMedia = link;
  const {media, image, title, frame, video, project, source: original} = link.dataset;
  dialogTitle.textContent = title;
  expand.hidden = false;
  dialogBody.replaceChildren();
  dialogFooter.replaceChildren();

  if (media === 'reel') {
    const player = document.createElement('video');
    player.controls = true;
    player.playsInline = true;
    player.preload = 'metadata';
    player.poster = link.querySelector('img')?.currentSrc || image;
    player.src = video;
    dialogBody.append(player);
    return;
  }

  if (media === 'film') {
    const player = document.createElement('iframe');
    const loading = document.createElement('p');
    loading.className = 'media-loading';
    loading.setAttribute('role', 'status');
    loading.textContent = 'Loading video…';
    player.addEventListener('load', () => loading.remove(), {once:true});
    player.src = frame;
    player.title = title;
    player.allow = 'fullscreen';
    player.allowFullscreen = true;
    player.referrerPolicy = 'strict-origin-when-cross-origin';
    dialogBody.append(player, loading);
  } else {
    const picture = document.createElement('img');
    picture.src = image;
    picture.alt = title;
    dialogBody.append(picture);
  }

  const source = document.createElement('a');
  source.className = 'subtle-link';
  source.href = original || link.href;
  source.target = '_blank';
  source.rel = 'noopener';
  const sourceHost = new URL(source.href).hostname.replace(/^www\./,'');
  source.textContent = media === 'design'
    ? (sourceHost === 'behance.net' ? 'View full project on Behance' : 'View full project')
    : (sourceHost === 'drive.google.com' ? 'Open video on Drive' : 'Open video on YouTube');
  dialogFooter.append(source);
  if (project) {
    const details = document.createElement('a');
    details.className = 'pill project-details';
    details.href = project;
    details.textContent = 'Project details';
    dialogFooter.prepend(details);
  }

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
expand.addEventListener('click', () => {
  expand.setAttribute('aria-pressed', String(dialog.classList.toggle('is-expanded')));
});
dialog.addEventListener('keydown', (event) => {
  if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
  if (activeMedia?.dataset.media !== 'design') return;
  const restoreFocus = document.activeElement?.dataset.direction;
  const restoreSource = document.activeElement?.closest('.dialog-footer a')?.className;
  event.preventDefault();
  browseDesigns(event.key === 'ArrowLeft' ? -1 : 1);
  if (restoreFocus) dialogFooter.querySelector('[data-direction="' + restoreFocus + '"]')?.focus();
  if (restoreSource) [...dialogFooter.querySelectorAll('a')].find(link => link.className === restoreSource)?.focus();
});
dialog.addEventListener('close', () => {
  if (dialog.open) return;
  dialogBody.replaceChildren();
  dialogFooter.replaceChildren();
  dialog.classList.remove('is-expanded');
  expand.setAttribute('aria-pressed','false');
  opener?.focus({preventScroll:true});
  opener = undefined;
  activeMedia = undefined;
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
    const brief = String(data.get('brief') ?? '').replace(/\r\n?/g,'\n')
      .replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g,'').slice(0,1300).trim();
    const subject = service ? 'Project inquiry · ' + service : 'Project inquiry';
    const greeting = 'Hi ' + form.dataset.contactName + ',\n\n';
    const body = greeting + brief;
    if (event.submitter?.value === 'whatsapp') {
      const destination = new URL(form.dataset.whatsapp);
      destination.searchParams.set('text', greeting + subject + (brief ? '\n\n' + brief : ''));
      window.open(destination, '_blank', 'noopener');
      status.textContent = 'Review and send your message in WhatsApp.';
      return;
    }
    status.textContent = 'If your email app doesn’t open, use the email address below the form.';
    location.href = form.dataset.email + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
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

const motionAllowed = matchMedia('(prefers-reduced-motion: no-preference)');
const clamp = (value) => Math.min(1, Math.max(-1, value));
if ('IntersectionObserver' in window && motionAllowed.matches) {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      const element = entry.target;
      if (element.classList.contains('orbit')) {
        element.classList.toggle('orbit-live', entry.isIntersecting);
      } else if (entry.isIntersecting) {
        element.classList.add('is-visible');
        observer.unobserve(element);
      }
    });
  }, {threshold: .05});
  document.querySelectorAll('[data-reveal], .spotlight-grid > .work-card, .orbit').forEach(element => observer.observe(element));
}

const portraitFrame = document.querySelector('.portrait-image');
if (portraitFrame) {
  const photo = portraitFrame.querySelector('img');
  let portraitVisible = !('IntersectionObserver' in window);
  let portraitFrameRequest = 0;

  function movePortrait() {
    portraitFrameRequest = 0;
    if (!portraitVisible || !motionAllowed.matches) return;
    const {top, height} = portraitFrame.getBoundingClientRect();
    const viewportHeight = window.innerHeight;
    const midpoint = (viewportHeight - height) / 2;
    const progress = clamp((midpoint - top) / ((viewportHeight + height) / 2));
    const travel = Math.min(12, height * .018);
    photo.style.setProperty('--portrait-parallax', `${(progress * travel).toFixed(2)}px`);
  }

  function schedulePortrait() {
    if (portraitVisible && motionAllowed.matches && !portraitFrameRequest) {
      portraitFrameRequest = requestAnimationFrame(movePortrait);
    }
  }

  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      portraitVisible = entry.isIntersecting;
      schedulePortrait();
    }).observe(portraitFrame);
  }
  window.addEventListener('scroll', schedulePortrait, {passive:true});
  window.addEventListener('resize', schedulePortrait);
  motionAllowed.addEventListener('change', () => {
    if (motionAllowed.matches) schedulePortrait();
    else photo.style.removeProperty('--portrait-parallax');
  });
  schedulePortrait();
}

const tiltAllowed = matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)');
const tiltProfiles = {
  portrait: {angle: 17, shift: 12, lift: 8},
  card: {angle: 13, shift: 7, lift: 6},
  career: {angle: 3, shift: 0, lift: 2},
  reel: {angle: 6, shift: 0, lift: 3},
};
const tiltVariables = ['--tilt-x','--tilt-y','--tilt-lift','--shift-x','--shift-y'];
let tilted;
let bounds;
let pointer;
let tiltFrame = 0;

function resetTilt() {
  if (!tilted) return;
  cancelAnimationFrame(tiltFrame);
  tiltFrame = 0;
  tilted.classList.remove('tilt-active');
  for (const property of tiltVariables) tilted.style.removeProperty(property);
  tilted = bounds = pointer = undefined;
}

function applyTilt() {
  tiltFrame = 0;
  bounds ??= (tilted.closest('.work-card, .portrait-stage') || tilted).getBoundingClientRect();
  if (!bounds.width || !bounds.height) return resetTilt();
  const {angle, shift, lift} = tiltProfiles[tilted.dataset.tilt] ?? tiltProfiles.card;
  const x = clamp(2 * (pointer.clientX - bounds.left) / bounds.width - 1);
  const y = clamp(2 * (pointer.clientY - bounds.top) / bounds.height - 1);
  const styles = [
    (-y * angle).toFixed(2) + 'deg',
    (x * angle).toFixed(2) + 'deg',
    -lift + 'px',
    (-x * shift).toFixed(2) + 'px',
    (-y * shift).toFixed(2) + 'px',
  ];
  tilted.classList.add('tilt-active');
  tiltVariables.forEach((property, index) => {
    if (tilted.style.getPropertyValue(property) !== styles[index]) tilted.style.setProperty(property, styles[index]);
  });
}

document.addEventListener('pointermove', (event) => {
  if (!tiltAllowed.matches || event.pointerType === 'touch') return;
  const target = event.target.closest('[data-tilt]');
  if (target !== tilted) resetTilt();
  if (!target) return;
  tilted = target;
  pointer = event;
  if (!tiltFrame) tiltFrame = requestAnimationFrame(applyTilt);
}, {passive:true});
document.addEventListener('pointerout', (event) => {
  if (tilted && !tilted.contains(event.relatedTarget)) resetTilt();
});
document.addEventListener('pointercancel', resetTilt);
tiltAllowed.addEventListener('change', resetTilt);
window.addEventListener('scroll', resetTilt, {passive:true});
window.addEventListener('resize', resetTilt);
window.addEventListener('blur', resetTilt);
window.addEventListener('pagehide', resetTilt);
