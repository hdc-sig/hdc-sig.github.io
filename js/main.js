// Findings shown in the hero, grouped by takeaway. Each one can cite several papers.
// (The first one is also written into index.html, so the page shows it without JavaScript.)
const FINDINGS = [
  { color: '#EF7B6C', q: 'Q1 · Human data?', big: 'Already in the data',
    text: 'Crowd workers already use LLMs to complete tasks, and many researchers have found LLM-written responses in their own crowdsourced data.',
    cites: [['Veselovsky, Horta Ribeiro & West (2023)', 'https://arxiv.org/abs/2306.07899'], ['Velutharambath et al. (2026)', 'https://arxiv.org/abs/2606.04924']] },
  { color: '#43B89A', q: 'Q1 · Human data?', big: 'Hard to keep out',
    text: 'Asking workers not to use LLMs and blocking copy-paste reduces LLM use but does not eliminate it, and many researchers are unsure which precautions to take.',
    cites: [['Veselovsky et al. (2025)', 'https://arxiv.org/abs/2310.15683'], ['Velutharambath et al. (2026)', 'https://arxiv.org/abs/2606.04924']] },
  { color: '#F0B44C', q: 'Q2 · Changing humans', big: 'Changing people, too',
    text: 'LLMs do more than write answers for participants: people change their behaviour when they expect bots, and everyday LLM use may make how we write and think more alike.',
    cites: [['Rilla et al. (2025)', 'https://arxiv.org/abs/2508.01390'], ['Sourati, Ziabari & Dehghani (2026)', 'https://arxiv.org/abs/2508.01491']] },
  { color: '#6C93E8', q: 'Q3 · AI stand-ins', big: 'Fragile stand-ins',
    text: 'How well LLM “silicon samples” match real human data depends heavily on researchers’ setup choices, from the model to the prompt format.',
    cites: [['Cummins (2025)', 'https://arxiv.org/abs/2509.13397']] },
  { color: '#43B89A', q: 'Q4 · What’s at stake', big: 'Losing the tails',
    text: 'Models trained on model-generated data lose the rare, human variation of the original data, a process known as model collapse.',
    cites: [['Shumailov et al., Nature (2024)', 'https://doi.org/10.1038/s41586-024-07566-y']] }
];

const $ = id => document.getElementById(id);

// ----- Findings carousel -----
const N = FINDINGS.length, pipsEl = $('pips'), card = $('finding'), playBtn = $('play'), carousel = $('carousel');
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
let cur = 0, timer = null, playing = !reduced, hovered = false, focused = false;

FINDINGS.forEach((f, i) => {
  const b = document.createElement('button');
  b.className = 'pip'; b.type = 'button'; b.setAttribute('aria-label', 'Finding ' + (i + 1));
  b.addEventListener('click', () => { show(i); setPlaying(false); });
  pipsEl.append(b);
});
function render(i) {
  const { color, q, big, text, cites } = FINDINGS[i];
  card.style.background = color;
  $('back1').style.background = FINDINGS[(i + 1) % N].color;
  $('back2').style.background = FINDINGS[(i + 2) % N].color;
  $('fpos').textContent = 'From the literature · ' + String(i + 1).padStart(2, '0') + ' / ' + String(N).padStart(2, '0');
  $('fq').textContent = q; $('fbig').textContent = big; $('ftext').textContent = text;
  $('fcites').replaceChildren(...cites.map(([label, url]) => {
    const a = document.createElement('a');
    a.className = 'fcite mono'; a.href = url; a.target = '_blank'; a.rel = 'noopener'; a.textContent = label + ' ↗';
    return a;
  }));
  [...pipsEl.children].forEach((p, k) => p.setAttribute('aria-current', k === i));
}
function show(i) {
  cur = (i + N) % N;
  if (reduced) return render(cur);
  card.classList.add('fade');
  setTimeout(() => { render(cur); card.classList.remove('fade'); }, 250);
}
// Auto-advance only while playing and not hovered/focused; announce changes only when not auto-advancing.
function sync() {
  clearInterval(timer);
  timer = playing && !hovered && !focused ? setInterval(() => show(cur + 1), 6500) : null;
  card.setAttribute('aria-live', playing ? 'off' : 'polite');
}
function setPlaying(p) {
  playing = p;
  playBtn.textContent = p ? '❚❚' : '▶';
  playBtn.setAttribute('aria-label', p ? 'Pause findings' : 'Play findings');
  sync();
}
playBtn.addEventListener('click', () => setPlaying(!playing));
$('prev').addEventListener('click', () => { show(cur - 1); setPlaying(false); });
$('next').addEventListener('click', () => { show(cur + 1); setPlaying(false); });
carousel.addEventListener('mouseenter', () => { hovered = true; sync(); });
carousel.addEventListener('mouseleave', () => { hovered = false; sync(); });
carousel.addEventListener('focusin', () => { focused = true; sync(); });
carousel.addEventListener('focusout', e => { if (!carousel.contains(e.relatedTarget)) { focused = false; sync(); } });
render(0);
setPlaying(playing);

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
