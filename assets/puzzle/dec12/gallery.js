document.querySelectorAll('[data-puzzle-carousel]').forEach((gallery) => {
  const track = gallery.querySelector('.ge-puzzle-carousel');
  const controls = gallery.querySelector('.ge-puzzle-nav');
  const back = gallery.querySelector('[data-puzzle-prev]');
  const forward = gallery.querySelector('[data-puzzle-next]');
  const counter = gallery.querySelector('[data-puzzle-count]');
  const total = track.children.length;
  const index = () => Math.min(total - 1, Math.max(0, Math.round(track.scrollLeft / (track.clientWidth || 1))));
  const update = () => {
    const current = index();
    const label = (current + 1) + ' / ' + total;
    if (counter.textContent !== label) counter.textContent = label;
    back.disabled = current === 0;
    forward.disabled = current === total - 1;
  };
  const navigate = (delta) => track.scrollTo({
    left: Math.max(0, Math.min(total - 1, index() + delta)) * track.clientWidth,
    behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'
  });
  back.addEventListener('click', () => navigate(-1));
  forward.addEventListener('click', () => navigate(1));
  track.addEventListener('scroll', update, { passive: true });
  controls.hidden = false;
  update();
});
