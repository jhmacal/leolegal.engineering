(() => {
  const video = document.getElementById('page-film');
  if (!video) return;

  const control = document.querySelector('.film-label button');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let paused = motion.matches;
  let inView = false;
  let failed = false;

  function label() {
    const action = video.paused ? 'Play' : 'Pause';
    control.textContent = action;
    control.setAttribute('aria-label', action + ' header film');
  }

  function play() {
    if (failed) return;
    if (!video.hasAttribute('src')) {
      const small = matchMedia('(max-width: 640px)').matches;
      video.src = video.dataset.file + (small ? '-small.mp4' : '.mp4');
    }
    video.play().catch(error => {
      if (error.name !== 'AbortError') paused = true;
      label();
    });
  }

  function sync() {
    if (paused || document.hidden || !inView) video.pause();
    else play();
  }

  function toggle() {
    paused = !video.paused;
    if (paused) video.pause();
    else play();
  }

  video.muted = true;
  video.addEventListener('playing', () => {
    video.hidden = false;
    label();
  });
  video.addEventListener('pause', label);
  video.addEventListener('error', () => {
    failed = true;
    video.hidden = true;
    control.hidden = true;
  });
  control.addEventListener('click', toggle);
  video.addEventListener('click', toggle);
  document.addEventListener('visibilitychange', sync);
  motion.addEventListener('change', () => {
    if (motion.matches) {
      paused = true;
      video.hidden = true;
      sync();
    }
  });

  control.hidden = false;
  label();
  new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting;
    sync();
  }).observe(video.parentElement);
})();
