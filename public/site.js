const root = document.documentElement;
const themeToggle = document.querySelector('.theme-toggle');
const themeColor = document.querySelector('meta[name="theme-color"]');
function syncTheme() {
  const isLight = root.dataset.theme === 'light';
  themeToggle.setAttribute('aria-label', isLight ? 'Switch to dark mode' : 'Switch to light mode');
  themeColor.content = isLight ? '#f6f4e9' : '#151513';
}
themeToggle.hidden = false;
syncTheme();
themeToggle.addEventListener('click', () => {
  root.dataset.theme = root.dataset.theme === 'light' ? 'dark' : 'light';
  try { localStorage.setItem('rahman-theme', root.dataset.theme); } catch { /* Theme still works for this page. */ }
  syncTheme();
});

const menu = document.querySelector('.mobile-menu');
const nav = document.querySelector('.primary-nav');
const mobile = matchMedia('(max-width: 46rem)');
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

const filters = document.querySelector('.filter-list');
if (filters) {
  const buttons = [...filters.querySelectorAll('button')];
  const cards = [...document.querySelectorAll('.work-card')];
  const status = document.querySelector('[data-filter-status]');
  filters.hidden = false;
  filters.addEventListener('click', (event) => {
    const button = event.target.closest('button');
    if (!button) return;
    const category = button.dataset.filter;
    buttons.forEach((item) => item.setAttribute('aria-pressed', String(item === button)));
    cards.forEach((card) => { card.hidden = Boolean(category && card.dataset.category !== category); });
    status.textContent = cards.filter(card => !card.hidden).length + ' projects shown';
  });
}

const dialog = document.querySelector('.media-dialog');
const dialogTitle = dialog.querySelector('h2');
const dialogBody = dialog.querySelector('.dialog-body');
const dialogFooter = dialog.querySelector('.dialog-footer');
let opener;
document.addEventListener('click', (event) => {
  const link = event.target.closest('a[data-media]');
  if (!link || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || !dialog.showModal) return;
  const {media, image, title, frame, video, original} = link.dataset;
  if (media === 'design' && !image) return;
  event.preventDefault();
  opener = link;
  dialogTitle.textContent = title;
  if (media === 'reel') {
    const player = document.createElement('video');
    player.controls = true;
    player.playsInline = true;
    player.preload = 'metadata';
    player.poster = image;
    player.src = video;
    dialogBody.append(player);
  } else if (media === 'film') {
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
  if (media !== 'reel') {
    const source = document.createElement('a');
    source.href = original || link.href;
    source.target = '_blank';
    source.rel = 'noopener';
    source.textContent = media === 'design' ? 'View full project on Behance' : media === 'still' ? 'View source film on Drive' : 'Open video on Drive';
    dialogFooter.append(source);
  }
  dialog.showModal();
  if (media === 'reel') dialogBody.querySelector('video').play().catch(() => {});
});
dialog.addEventListener('click', (event) => { if (event.target === dialog) dialog.close(); });
dialog.addEventListener('close', () => {
  dialogBody.replaceChildren();
  dialogFooter.replaceChildren();
  opener?.focus();
});

if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const observer = new IntersectionObserver((entries) => {
    entries.filter(entry => entry.isIntersecting).forEach((entry) => {
      entry.target.classList.add('is-visible');
      observer.unobserve(entry.target);
    });
  }, {threshold: .2});
  document.querySelectorAll('.reveal').forEach((element) => observer.observe(element));
}
