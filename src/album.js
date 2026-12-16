// These examples match the figures in the feature preview, independently of a user's portfolio.
const examples = {
  A1: { image: 'ulis-classroom.jpg', count: 3, alt: 'Sinh viên ULIS đang làm bài trong lớp' },
  A2: { image: 'ulis-training.jpg', count: 2, alt: 'Thầy cô và sinh viên ULIS tại chương trình tập huấn, trải nghiệm dành cho sinh viên tiêu biểu' },
  A3: { image: 'ulis-students.jpg', count: 1, alt: 'Bốn sinh viên mặc áo xanh ULIS chụp ảnh trước tường gạch đỏ' },
  A4: { image: 'ulis-lg-display.jpg', count: 12, alt: 'Thầy cô và sinh viên ULIS trong chuyến tham quan LG Display tại Hải Phòng' }
};

export function initAlbum(criteria) {
  const album = document.querySelector('.hero-album');
  let current = criteria.findIndex(({ id }) => id === 'A4');
  album.innerHTML = `
    <div class="prints">
      <div class="album-page" aria-hidden="true"></div>
      ${criteria.map(({ id }, index) => `
        <div class="print">
          <img src="/assets/${examples[id].image}" alt="${examples[id].alt}" fetchpriority="${index === current ? 'high' : 'low'}" draggable="false">
        </div>
      `).join('')}
      <svg class="flight" viewBox="0 0 190 130" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M3 126C65 119 99 63 65 60C28 57 66 126 133 44" stroke-width="2.5" stroke-dasharray="6 8"/>
        <g stroke-width="3">
          <path d="M106 26 181 5 158 70 141 46 124 58 126 37Z" fill="#ebe9ff"/>
          <path d="M126 37 181 5 141 46 124 58Z" fill="#ada5f7"/>
          <path d="m135 52 5 8 2-12" fill="currentColor"/>
        </g>
      </svg>
      <svg class="star-sticker" viewBox="0 0 108 105" aria-hidden="true">
        <path d="M48 9Q54-1 60 9L73 32 99 36Q109 38 102 46L82 65 86 92Q87 103 77 98L54 85 30 98Q20 103 22 92L26 65 6 46Q-2 37 10 35L35 32Z" fill="#ffdb69" stroke="#fff" stroke-width="5" stroke-linejoin="round"/>
        <g fill="none" stroke="#362f59" stroke-width="4.4" stroke-linecap="round">
          <path d="M43 45v7m21-7v7M41 62q13 17 26 0"/>
        </g>
      </svg>
      <svg class="ink-marks" viewBox="0 0 68 69" fill="none" stroke="currentColor" stroke-width="6" stroke-linecap="round" aria-hidden="true">
        <path d="M5 28 19 6M20 41 57 21M28 55 55 59"/>
      </svg>
      <svg class="album-heart" viewBox="0 0 94 70" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M3 58C20 63 75 43 88 20C100-2 64 3 52 26C52-8 15 2 32 34Q42 52 63 65"/>
      </svg>
    </div>
    <div class="sample-progress">
      <div class="sample-tabs" role="group" aria-label="Xem tiến độ mẫu theo tiêu chí">
        ${criteria.map(({ id, title }) => `<button type="button" aria-label="${id} · ${title}" aria-controls="sample-detail">${id}</button>`).join('')}
      </div>
      <div id="sample-detail" aria-live="polite" aria-atomic="true">
        <strong></strong>
        <div class="sample-meter" aria-hidden="true"><span></span></div>
        <div class="sample-caption"><span>Tiến độ mẫu</span><b></b></div>
      </div>
    </div>`;

  const photos = album.querySelectorAll('.print');
  const tabs = album.querySelectorAll('.sample-tabs button');
  const detail = album.querySelector('#sample-detail');

  function show(index) {
    current = (index + criteria.length) % criteria.length;
    const { id, title, target, unit } = criteria[current];
    const { count } = examples[id];
    tabs.forEach((tab, i) => {
      tab.setAttribute('aria-pressed', i === current);
      photos[i].dataset.position = (current - i + criteria.length) % criteria.length;
      photos[i].setAttribute('aria-hidden', i !== current);
    });
    detail.querySelector('strong').textContent = title;
    detail.querySelector('b').textContent = `${count}/${target} ${unit}`;
    detail.style.setProperty('--portion', count / target);
  }

  show(current);
  tabs.forEach((tab, index) => {
    tab.addEventListener('click', () => show(index));
    tab.addEventListener('keydown', event => {
      if (!['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
      event.preventDefault();
      show(index + (event.key === 'ArrowRight' ? 1 : -1));
      tabs[current].focus();
    });
  });

  const stack = album.querySelector('.prints');
  let touchStart;
  stack.addEventListener('touchstart', event => {
    touchStart = event.touches.length === 1 ? event.touches[0] : null;
  }, { passive: true });
  stack.addEventListener('touchend', event => {
    if (!touchStart) return;
    const { clientX, clientY } = event.changedTouches[0];
    const dx = clientX - touchStart.clientX;
    if (Math.abs(dx) > 42 && Math.abs(dx) > Math.abs(clientY - touchStart.clientY) * 1.5) {
      show(current + (dx < 0 ? 1 : -1));
    }
    touchStart = null;
  });
}
