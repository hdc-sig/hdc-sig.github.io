const $ = id => document.getElementById(id);

// ----- Light/dark theme -----
// Follows the system setting until the visitor picks a theme; the choice is saved and applied by the
// small script in <head> before the page is drawn.
const themeBtn = $('theme'), root = document.documentElement;
const systemLight = window.matchMedia('(prefers-color-scheme: light)');
const currentTheme = () => root.dataset.theme || (systemLight.matches ? 'light' : 'dark');
function paintThemeBtn() {
  const dark = currentTheme() === 'dark';
  themeBtn.textContent = dark ? '\u2600\uFE0E' : '\u263E';
  themeBtn.setAttribute('aria-label', dark ? 'Switch to light theme' : 'Switch to dark theme');
}
themeBtn.addEventListener('click', () => {
  const next = currentTheme() === 'dark' ? 'light' : 'dark';
  root.dataset.theme = next;
  try { localStorage.setItem('theme', next); } catch (e) {}
  paintThemeBtn();
});
systemLight.addEventListener('change', paintThemeBtn);
paintThemeBtn();
themeBtn.hidden = false;

// ----- Program day tabs -----
const tabs = [...document.querySelectorAll('[role="tab"]')];
function showDay(n, focus) {
  tabs.forEach((t, i) => {
    const on = i === n;
    t.setAttribute('aria-selected', on);
    t.tabIndex = on ? 0 : -1;
    $(t.getAttribute('aria-controls')).hidden = !on;
  });
  if (focus) tabs[n].focus();
}
tabs.forEach((t, i) => {
  t.addEventListener('click', () => showDay(i));
  t.addEventListener('keydown', e => {
    const to = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    showDay((to + tabs.length) % tabs.length, true);
  });
});
showDay(0);
