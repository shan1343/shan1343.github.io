const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
let pinned, active;

function stop() {
  if (!active) return;
  const row = active;
  active = pinned = null;
  row.classList.remove('hover-active');
  row.querySelector('button')?.setAttribute('aria-pressed', 'false');
  const video = row.querySelector('video');
  if (video) video.pause();
  const preview = row.querySelector('img[data-src]');
  if (preview) preview.removeAttribute('src');
}

function start(row) {
  if (active === row) return;
  stop();
  active = row;
  const reveal = () => {
    if (row === active) row.classList.add('hover-active');
  };
  const video = row.querySelector('video');
  if (video) {
    video.muted = true;
    video.play().then(reveal).catch(() => {
      if (active === row && video.error) stop();
    });
  } else {
    const preview = row.querySelector('img[data-src]');
    preview.onload = reveal;
    preview.src = preview.dataset.src;
  }
}

document.querySelectorAll('.paper, .bio-photo').forEach(row => {
  if (!row.querySelector('[data-src],video')) return;
  const thumb = row.querySelector('button');
  row.addEventListener('pointerenter', e => {
    if (e.pointerType === 'mouse' && !reduced.matches && !pinned) start(row);
  });
  row.addEventListener('pointerleave', e => {
    if (e.pointerType === 'mouse' && active === row && pinned !== row) stop();
  });
  thumb?.addEventListener('click', () => {
    if (pinned === row) return stop();
    start(row);
    pinned = row;
    thumb.setAttribute('aria-pressed', 'true');
  });
  row.addEventListener('error', e => {
    if (active === row && e.target.hasAttribute('src')) stop();
  }, true);
});
document.addEventListener('keydown', e => { if (e.key === 'Escape') stop(); });
document.addEventListener('click', e => { if (pinned && !pinned.contains(e.target)) stop(); });
document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); });
