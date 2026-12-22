// Videos load and play only while visible. With script, a play button and a slider below the video replace the native
// controls, which would cover the clock inside the pictures. Tabs switch between videos.
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const play = v => v.play().catch(() => {});
document.querySelectorAll('video').forEach(v => {
  v.dataset.held = still ? '1' : '';
  const toggle = () => { if (v.paused) { v.dataset.held = ''; play(v); } else { v.dataset.held = '1'; v.pause(); } };
  v.addEventListener('click', toggle);
  if (!v.controls) return;
  v.controls = false;
  const bar = document.createElement('div'); bar.className = 'ctl';
  const b = document.createElement('button'); b.type = 'button'; b.textContent = 'Play';
  const s = document.createElement('input'); s.type = 'range'; s.min = 0; s.max = 1000; s.value = 0; s.setAttribute('aria-label', 'Position in the video');
  bar.append(b, s); v.after(bar);
  b.addEventListener('click', toggle);
  v.addEventListener('play', () => b.textContent = 'Pause'); v.addEventListener('pause', () => b.textContent = 'Play');
  v.addEventListener('timeupdate', () => { if (v.duration) s.value = 1000 * v.currentTime / v.duration; });
  s.addEventListener('input', () => { if (v.duration) v.currentTime = v.duration * s.value / 1000; else v.preload = 'auto'; });
});
const io = new IntersectionObserver(es => es.forEach(({ target: v, isIntersecting }) => {
  if (isIntersecting) { if (!v.dataset.held) { v.preload = 'auto'; play(v); } } else v.pause();
}), { threshold: 0.25 });
document.querySelectorAll('video').forEach(v => io.observe(v));
document.querySelectorAll('[role=tablist]').forEach(list => {
  const tabs = [...list.querySelectorAll('[role=tab]')];
  const pick = t => tabs.forEach(x => {
    const on = x === t; x.setAttribute('aria-selected', on); x.tabIndex = on ? 0 : -1;
    const p = document.getElementById(x.getAttribute('aria-controls')); p.hidden = !on;
    const v = p.querySelector('video'); if (v && on) v.currentTime = 0;
  });
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => pick(t));
    t.addEventListener('keydown', e => {
      const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!d) return;
      const n = tabs[(i + d + tabs.length) % tabs.length]; pick(n); n.focus();
    });
  });
});
