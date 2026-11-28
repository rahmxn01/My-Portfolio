document.documentElement.classList.add('has-js');
try {
  const theme = localStorage.getItem('rahman-theme');
  if (theme === 'light' || theme === 'dark') document.documentElement.dataset.theme = theme;
} catch {
  // Storage can be disabled in a private or embedded browser.
}
