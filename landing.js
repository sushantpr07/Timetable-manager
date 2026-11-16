(() => {
  const track = document.querySelector('.story-track');
  const panels = [...document.querySelectorAll('.story-panel')];
  if (!track || !panels.length) return;

  let wheelLocked = false;
  let touchStartX = 0;
  let touchStartY = 0;

  function goTo(index) {
    const next = Math.max(0, Math.min(panels.length - 1, index));
    panels[next].scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
  }

  function activePanel() {
    return Math.max(0, panels.findIndex(panel => panel.getBoundingClientRect().bottom > innerHeight * .5));
  }

  track.addEventListener('wheel', event => {
    if (Math.abs(event.deltaY) < Math.abs(event.deltaX) || wheelLocked) return;
    event.preventDefault();
    wheelLocked = true;
    goTo(activePanel() + Math.sign(event.deltaY));
    setTimeout(() => { wheelLocked = false; }, 780);
  }, { passive: false });

  track.addEventListener('touchstart', event => {
    touchStartX = event.changedTouches[0].clientX;
    touchStartY = event.changedTouches[0].clientY;
  }, { passive: true });

  track.addEventListener('touchend', event => {
    const dx = event.changedTouches[0].clientX - touchStartX;
    const dy = event.changedTouches[0].clientY - touchStartY;
    if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.2) goTo(activePanel() + (dx < 0 ? 1 : -1));
  }, { passive: true });

  document.querySelectorAll('a[href^="#"]').forEach(link => {
    link.addEventListener('click', event => {
      const target = document.querySelector(link.getAttribute('href'));
      if (!target) return;
      const panel = target.closest('.story-panel');
      if (!panel) return;
      event.preventDefault();
      history.replaceState(null, '', link.getAttribute('href'));
      panel.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  });

  const preview = document.querySelector('.preview-window');
  track.addEventListener('scroll', () => {
    if (!preview || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const progress = Math.max(0, Math.min(1, track.scrollTop / Math.max(1, panels[0].offsetHeight)));
    preview.style.transform = `translateY(${progress * -34}px) rotateY(${-3 + progress * 2}deg)`;
    preview.style.opacity = String(1 - progress * .2);
  }, { passive: true });
})();
