const escapeHtml = value => String(value ?? '').replace(/[&<>"']/g, char => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' })[char]);

export function initReviews(api) {
  const panel = document.querySelector('#review-app');
  const list = document.querySelector('#review-list');
  let user = null;
  let mine = null;
  let reviews = [];
  let requestVersion = 0;
  let busy = false;

  function renderList() {
    if (!reviews.length) {
      list.innerHTML = '<p class="review-empty">Chưa có nhận xét công khai.</p>';
      return;
    }
    list.innerHTML = reviews.map(review => {
      const date = new Date(review.updatedAt).toLocaleDateString('vi-VN');
      return `
        <article class="review-entry">
          <div class="review-entry-head">
            <div><strong>${review.isMine ? 'Đánh giá của bạn' : 'Thành viên UfoliGo'}</strong><small>${escapeHtml(date)}</small></div>
            <span class="review-entry-stars" role="img" aria-label="${review.rating} trên 5 sao">${'★'.repeat(review.rating)}</span>
          </div>
          <p>${escapeHtml(review.comment)}</p>
        </article>`;
    }).join('');
  }

  function renderForm() {
    if (!user) {
      panel.innerHTML = `
        <div class="review-locked">
          <svg class="review-letter" viewBox="0 0 80 60" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round">
            <g transform="rotate(-9 36 34)">
              <rect x="6" y="16" width="56" height="37" rx="4" fill="#e7e3ff"/>
              <path d="M8 51 28 33M60 51 40 33M8 18l23 18q3 2 6 0l23-18"/>
              <path d="M34 32c-8-8-18 3 0 12 18-9 8-20 0-12Z" fill="#ffda84"/>
            </g>
            <path d="M64 3v5M71 13l5-3M71 22l5 2"/>
          </svg>
          <h3>Gửi nhóm một lời nhắn</h3>
          <p>Chọn từ 1 đến 5 sao và viết vài dòng. Nhận xét sẽ được đăng công khai, ẩn tên và email của bạn.</p>
          <a href="#dang-nhap" class="review-action">Đăng nhập để góp ý <span aria-hidden="true">↗</span></a>
        </div>`;
      return;
    }
    const selected = mine?.rating || 0;
    panel.innerHTML = `<form id="review-form" class="review-form"><div class="review-form-top"><span class="review-panel-kicker">TÀI KHOẢN CỦA BẠN</span><strong>${escapeHtml(user.name)}</strong></div><fieldset><legend>Chọn số sao</legend><div class="review-stars">${[1,2,3,4,5].map(value => `<label class="${value <= selected ? 'is-active' : ''}"><input type="radio" name="rating" value="${value}" aria-label="${value} sao" ${value === selected ? 'checked' : ''} required><span aria-hidden="true">★</span></label>`).join('')}</div></fieldset><label for="review-comment">Nhận xét của bạn</label><textarea id="review-comment" name="comment" minlength="10" maxlength="600" required placeholder="Điều gì đang hữu ích? Bạn muốn nhóm cải thiện phần nào?">${escapeHtml(mine?.comment || '')}</textarea><div class="review-form-bottom"><small>Nhận xét sẽ hiển thị công khai, không kèm tên và email của bạn.</small><button class="review-action" type="submit">${mine ? 'Cập nhật đánh giá' : 'Gửi đánh giá'} <span aria-hidden="true">↗</span></button></div><p id="review-notice" class="review-notice" role="status" hidden></p></form>`;
  }

  function notice(message, kind = 'info') {
    const target = panel.querySelector('#review-notice');
    if (!target) return;
    target.textContent = message;
    target.dataset.kind = kind;
    target.hidden = !message;
  }

  async function refresh() {
    const version = ++requestVersion;
    const result = await api('/api/reviews');
    if (version !== requestVersion) return;
    mine = result.mine;
    reviews = result.items;
    renderForm();
    renderList();
  }

  async function setUser(nextUser) {
    requestVersion += 1;
    const expectedVersion = requestVersion + 1;
    user = nextUser;
    mine = null;
    if (user) panel.innerHTML = '<p class="review-loading">Đang tải đánh giá của bạn…</p>';
    else renderForm();
    try { await refresh(); }
    catch {
      if (requestVersion !== expectedVersion) return;
      renderForm();
      list.innerHTML = '<p class="review-error">Chưa tải được đánh giá. Vui lòng thử lại sau.</p>';
    }
  }

  panel.addEventListener('change', event => {
    if (event.target.name !== 'rating') return;
    const selected = Number(event.target.value);
    panel.querySelectorAll('.review-stars label').forEach(label => {
      label.classList.toggle('is-active', Number(label.querySelector('input').value) <= selected);
    });
  });

  panel.addEventListener('submit', async event => {
    if (event.target.id !== 'review-form') return;
    event.preventDefault();
    if (!user || busy) return;
    const form = event.target;
    const rating = Number(new FormData(form).get('rating'));
    const comment = form.elements.comment.value.trim();
    if (!Number.isInteger(rating) || rating < 1 || rating > 5) { notice('Vui lòng chọn số sao.', 'error'); return; }
    if (comment.length < 10 || comment.length > 600) { notice('Nhận xét cần từ 10 đến 600 ký tự.', 'error'); return; }
    const button = form.querySelector('[type="submit"]');
    try {
      busy = true;
      button.disabled = true;
      await api('/api/reviews', { method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify({ rating, comment }) });
      await refresh();
      notice('Đánh giá đã được lưu. Cảm ơn bạn đã chia sẻ.', 'success');
    } catch (error) {
      notice(error.message, 'error');
      button.disabled = false;
    } finally {
      busy = false;
    }
  });

  return { setUser };
}
