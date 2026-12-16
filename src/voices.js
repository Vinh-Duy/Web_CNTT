const displayTime = 6000;

export function initVoices(carousel, motionPreference) {
  const track = carousel.querySelector('#voice-track');
  const cards = [...track.querySelectorAll('.voice-card')];
  const segments = carousel.querySelectorAll('.voice-progress span');
  const position = carousel.querySelector('.voice-position b');
  const status = carousel.querySelector('[role="status"]');
  const toggle = carousel.querySelector('.voice-toggle');
  let index = 0;
  let paused = motionPreference.matches;
  let visible = !('IntersectionObserver' in window);
  let hovering = false;
  let touching = false;
  let timer, settleTimer;

  carousel.style.setProperty('--voice-duration', displayTime + 'ms');

  function schedule() {
    const reading = hovering || touching || track.matches(':focus-visible');
    const running = visible && !paused && !reading && !document.hidden;
    if (running && timer) return;
    clearTimeout(timer);
    carousel.classList.toggle('is-running', running);
    timer = running ? setTimeout(() => step(1, true), displayTime) : null;
  }

  function updateToggle() {
    toggle.classList.toggle('is-paused', paused);
    toggle.title = paused ? 'Bật tự chuyển' : 'Tạm dừng tự chuyển';
    toggle.setAttribute('aria-label', toggle.title);
    schedule();
  }

  function select(next, automatic = false) {
    clearTimeout(timer);
    timer = null;
    index = next;
    position.textContent = String(index + 1).padStart(2, '0');
    cards.forEach((card, i) => {
      card.setAttribute('aria-hidden', String(i !== index));
      segments[i].className = i === index ? 'current' : i < index ? 'past' : '';
    });
    // Announce manual navigation only, so autoplay never interrupts a screen reader.
    status.textContent = automatic ? '' : `${index + 1} / ${cards.length} · ${cards[index].querySelector('strong').textContent}`;
    schedule();
  }

  function step(direction, automatic = false) {
    clearTimeout(settleTimer);
    const next = (index + direction + cards.length) % cards.length;
    const wrapping = Math.abs(index - next) > 1;
    track.scrollTo({
      left: cards[next].offsetLeft - cards[0].offsetLeft,
      behavior: motionPreference.matches || wrapping ? 'instant' : 'smooth',
    });
    // Fade across the seam instead of scrolling back through the other four cards.
    if (wrapping && !motionPreference.matches) {
      track.animate([{ opacity: .45 }, { opacity: 1 }], { duration: 320, easing: 'ease-out' });
    }
    select(next, automatic);
  }

  carousel.querySelectorAll('[data-voice-step]').forEach(button => {
    button.addEventListener('click', () => step(Number(button.dataset.voiceStep)));
  });
  toggle.addEventListener('click', () => {
    paused = !paused;
    updateToggle();
  });
  carousel.addEventListener('keydown', event => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    step(event.key === 'ArrowRight' ? 1 : -1);
  });
  track.addEventListener('scroll', () => {
    // Synchronize after a swipe, ignoring intermediate positions during smooth scrolling.
    clearTimeout(settleTimer);
    settleTimer = setTimeout(() => {
      const width = cards[1].offsetLeft - cards[0].offsetLeft;
      if (!width) return;
      const nearest = Math.min(cards.length - 1, Math.max(0, Math.round(track.scrollLeft / width)));
      if (nearest !== index) select(nearest);
    }, 120);
  }, { passive: true });

  track.addEventListener('pointerenter', event => {
    if (event.pointerType !== 'mouse') return;
    hovering = true;
    schedule();
  });
  track.addEventListener('pointerleave', event => {
    if (event.pointerType !== 'mouse') return;
    hovering = false;
    schedule();
  });
  for (const type of ['touchstart', 'touchend', 'touchcancel']) {
    track.addEventListener(type, event => {
      touching = event.touches.length > 0;
      schedule();
    }, { passive: true });
  }
  track.addEventListener('focus', schedule);
  track.addEventListener('blur', schedule);
  document.addEventListener('visibilitychange', schedule);
  motionPreference.addEventListener('change', () => {
    if (motionPreference.matches) {
      paused = true;
      updateToggle();
    }
  });
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.intersectionRatio >= .5;
      // Load the offscreen portraits before the first turn, not at page startup.
      if (visible) {
        track.querySelectorAll('img[loading="lazy"]').forEach(image => {
          image.loading = 'eager';
        });
      }
      schedule();
    }, { threshold: .5 });
    observer.observe(track);
  }
  select(0, true);
  updateToggle();
}
