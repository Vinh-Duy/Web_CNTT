import { initReviews } from './reviews.js';

const $ = selector => document.querySelector(selector);
const escapeHtml = value => String(value ?? '').replace(/[&<>"']/g, c => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' })[c]);
const displayDate = value => value ? String(value).split('-').reverse().join('/') : '';
const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`; };
const daysUntil = date => Math.round((Date.parse(`${date}T00:00:00`) - Date.parse(`${today()}T00:00:00`)) / 86400000);

async function api(url, options = {}) {
  const response = await fetch(url, { credentials: 'same-origin', ...options });
  const body = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(body.error || 'Không thể hoàn tất yêu cầu. Vui lòng thử lại.');
  return body;
}

export async function initPortal(criteria) {
  const portal = $('#portal');
  const dialog = $('#evidence-dialog');
  const headerAccount = $('.header-account');
  const signedOutHeader = headerAccount.innerHTML;
  const heroActions = $('.hero-actions');
  const signedOutHero = heroActions.innerHTML;
  const reviewUi = initReviews(api);
  let config, user = null, items = [], authMode = location.hash === '#dang-nhap' ? 'login' : 'register';
  let filter = { query: '', criterion: 'all', status: 'all' };
  let busy = false;
  const legacyKey = 'ufoligo-evidence-v1';
  const guestKey = 'ufoligo-guest-v2';
  const guestItems = () => { try { return JSON.parse(localStorage.getItem(guestKey) || '[]'); } catch { return []; } };
  const saveGuest = () => localStorage.setItem(guestKey, JSON.stringify(items));
  const legacyEntries = () => { try { const list = JSON.parse(localStorage.getItem(legacyKey) || '[]'); return Array.isArray(list) ? list.filter(x => x && ['A1','A2','A3','A4'].includes(x.group) && String(x.title || '').trim()) : []; } catch { return []; } };

  portal.innerHTML = '<p class="portal-loading">Đang mở không gian hồ sơ…</p>';
  try {
    const [settings, session] = await Promise.all([api('/api/config'), api('/api/me')]);
    config = settings;
    user = session.user;
    items = user ? (await api('/api/evidence')).items : guestItems();
    render();
    void reviewUi.setUser(user);
  } catch {
    portal.innerHTML = '<div class="portal-unavailable"><h3>Chưa kết nối được máy chủ hồ sơ.</h3><p>Vui lòng chạy ứng dụng bằng <code>npm run dev</code> để đăng ký và lưu tiến trình.</p></div>';
    void reviewUi.setUser(null);
    return;
  }

  function notice(message, kind = 'info') {
    const el = portal.querySelector(user ? '#portal-notice' : '.guest-auth #portal-notice') || portal.querySelector('#portal-notice');
    if (!el) return;
    el.textContent = message;
    el.dataset.kind = kind;
    el.hidden = !message;
  }

  function render() { user ? renderDashboard() : renderAuth(); }

  function syncHeader() {
    if (!user) {
      headerAccount.innerHTML = signedOutHeader;
      heroActions.innerHTML = signedOutHero;
      return;
    }
    const parts = user.name.trim().split(/\s+/);
    const initials = `${parts[0]?.[0] || ''}${parts.length > 1 ? parts.at(-1)[0] : ''}`.toLocaleUpperCase('vi');
    headerAccount.innerHTML = `<div class="profile-menu"><button class="profile-trigger" type="button" data-profile-toggle aria-label="Tài khoản của ${escapeHtml(user.name)}" aria-expanded="false" aria-controls="profile-popover">${escapeHtml(initials)}</button><div class="profile-popover" id="profile-popover" hidden><span class="workspace-kicker">TÀI KHOẢN CỦA BẠN</span><strong>${escapeHtml(user.name)}</strong><small>${escapeHtml(user.email)}</small><div class="profile-actions"><a href="#trai-nghiem">Mở hồ sơ</a><button type="button" data-header-logout>Đăng xuất</button></div></div></div>`;
    heroActions.innerHTML = '<a class="button button-dark" href="#trai-nghiem">Mở hồ sơ của tôi</a><a class="text-link" href="#tieu-chi">Xem tiêu chí A1–A4</a>';
  }

  function closeProfile() {
    const panel = headerAccount.querySelector('#profile-popover');
    const trigger = headerAccount.querySelector('[data-profile-toggle]');
    if (panel) panel.hidden = true;
    if (trigger) trigger.setAttribute('aria-expanded', 'false');
  }

  async function logout() {
    if (busy) return;
    try {
      busy = true;
      await api('/api/auth/logout', { method: 'POST' });
      user = null;
      items = guestItems();
      filter = { query: '', criterion: 'all', status: 'all' };
      authMode = 'login';
      renderAuth();
      void reviewUi.setUser(null);
      location.hash = '#dang-nhap';
    } catch (error) {
      notice(error.message, 'error');
    } finally {
      busy = false;
    }
  }

  headerAccount.addEventListener('click', event => {
    const trigger = event.target.closest('[data-profile-toggle]');
    if (trigger) {
      const panel = headerAccount.querySelector('#profile-popover');
      panel.hidden = !panel.hidden;
      trigger.setAttribute('aria-expanded', String(!panel.hidden));
    } else if (event.target.closest('[data-header-logout]')) {
      logout();
    } else if (event.target.closest('a')) {
      closeProfile();
    }
  });
  document.addEventListener('click', event => { if (!headerAccount.contains(event.target)) closeProfile(); });
  document.addEventListener('keydown', event => { if (event.key === 'Escape') closeProfile(); });

  window.addEventListener('hashchange', () => {
    if (!user && (location.hash === '#dang-ky' || location.hash === '#dang-nhap')) {
      authMode = location.hash === '#dang-nhap' ? 'login' : 'register';
      renderAuth();
    }
  });

  function renderAuth() {
    syncHeader();
    const register = authMode === 'register';
    portal.innerHTML = `
      <div class="auth-layout">
        <div class="auth-story"><span class="workspace-kicker">HỒ SƠ BẮT ĐẦU TỪ ĐÂY</span><h3>Một nơi cho mọi dấu ấn của bạn.</h3><p>Ghi lại hoạt động, lưu tệp minh chứng, theo dõi A1–A4 và quay lại tiếp tục trên chính tài khoản của mình.</p><div class="auth-story-foot"><span>A1</span><span>A2</span><span>A3</span><span>A4</span></div></div>
        <div class="auth-form-wrap"><div class="auth-tabs" role="tablist" aria-label="Tài khoản"><button type="button" data-auth="register" role="tab" aria-selected="${register}">Tạo tài khoản</button><button type="button" data-auth="login" role="tab" aria-selected="${!register}">Đăng nhập</button></div>
          <form id="auth-form" class="auth-form"><h3>${register ? 'Bắt đầu hồ sơ' : 'Chào mừng trở lại'}</h3><p>${register ? 'Thông tin này chỉ dùng cho hồ sơ cá nhân của bạn.' : 'Đăng nhập bằng email và mật khẩu đã đăng ký.'}</p>
            ${register ? `<div class="auth-field-row"><label>Họ và tên<input name="name" autocomplete="name" maxlength="100" required placeholder="Nguyễn Văn A"></label><label>Mã số sinh viên<input name="studentId" inputmode="numeric" pattern="[0-9]{8}" maxlength="8" required placeholder="8 chữ số"></label></div><label>Khoa<select name="faculty" required><option value="">Chọn khoa của bạn</option>${config.faculties.map(f => `<option value="${escapeHtml(f)}">${escapeHtml(f)}</option>`).join('')}</select></label>` : ''}
            <label>Email<input name="email" type="email" autocomplete="email" maxlength="254" required placeholder="tenban@email.com"></label><label>Mật khẩu<input name="password" type="password" autocomplete="${register ? 'new-password' : 'current-password'}" ${register ? 'minlength="10"' : ''} required placeholder="${register ? 'Ít nhất 10 ký tự' : 'Nhập mật khẩu'}"></label>
            ${register ? '<label>Nhập lại mật khẩu<input name="confirmPassword" type="password" autocomplete="new-password" required placeholder="Nhập lại mật khẩu"></label>' : ''}
            <button class="button button-dark auth-submit" type="submit">${register ? 'Tạo tài khoản' : 'Đăng nhập'}</button>
          </form><p id="portal-notice" class="portal-notice" role="status" hidden></p>
        </div>
      </div>`;
    const authHtml = portal.innerHTML;
    renderDashboard();
    portal.insertAdjacentHTML('beforeend', `<div class="guest-auth" id="account-form"><div class="guest-auth-heading"><span class="workspace-kicker">LƯU LẠI ĐỂ TIẾP TỤC</span><h3>Hồ sơ này đi cùng bạn.</h3><p>Tạo tài khoản hoặc đăng nhập, rồi chuyển các mục dùng thử vào hồ sơ của bạn.</p></div>${authHtml}</div>`);
    if (location.hash === '#dang-ky' || location.hash === '#dang-nhap') requestAnimationFrame(() => portal.querySelector('#account-form')?.scrollIntoView({ block: 'start' }));
  }

  function progressCounts() {
    return Object.fromEntries(criteria.map(c => [c.id, items.filter(item => item.criterion === c.id && item.completed).reduce((sum, item) => sum + (c.id === 'A4' ? item.days : 1), 0)]));
  }

  function progressMarkup(counts) {
    return criteria.map(c => {
      const value = counts[c.id];
      const pct = Math.min(100, Math.round(value / c.target * 100));
      return `<div class="progress-item"><div class="progress-meta"><span>${c.id} <small>${c.short}</small></span><strong>${value}<span> / ${c.target}${c.id === 'A4' ? ' ngày' : ''}</span></strong></div><div class="progress-track" role="progressbar" aria-label="Tiến độ ${c.id}" aria-valuenow="${Math.min(value, c.target)}" aria-valuemin="0" aria-valuemax="${c.target}"><span style="width:${pct}%"></span></div></div>`;
    }).join('');
  }

  function reminderMarkup() {
    const soon = items.filter(item => !item.completed && item.dueOn && daysUntil(item.dueOn) <= 7).sort((a,b) => a.dueOn.localeCompare(b.dueOn)).slice(0, 4);
    if (!soon.length) return '<p class="aside-empty">Chưa có hạn cần xử lý trong 7 ngày tới.</p>';
    return soon.map(item => { const n = daysUntil(item.dueOn); return `<div class="reminder-row"><span class="reminder-dot"></span><div><strong>${escapeHtml(item.title)}</strong><small>${n < 0 ? `Quá hạn ${-n} ngày` : n === 0 ? 'Hôm nay đến hạn' : `Còn ${n} ngày`} · ${displayDate(item.dueOn)}</small></div></div>`; }).join('');
  }

  function renderDashboard() {
    syncHeader();
    const counts = progressCounts();
    const missing = criteria.filter(c => counts[c.id] < c.target);
    const oldCount = user ? legacyEntries().length + guestItems().length : 0;
    portal.innerHTML = `
      <div class="account-bar"><div><span class="workspace-kicker">${user ? 'HỒ SƠ CÁ NHÂN' : 'DÙNG THỬ KHÔNG CẦN ĐĂNG NHẬP'}</span><strong>${user ? escapeHtml(user.name) : 'Hồ sơ của bạn, bắt đầu từ đây'}</strong><small>${user ? `${escapeHtml(user.studentId)} · ${escapeHtml(user.faculty)}` : 'Các mục dùng thử chỉ nằm trong trình duyệt này. Đăng nhập để lưu vào tài khoản.'}</small></div></div>
      ${oldCount ? `<div class="legacy-banner"><p>Có ${oldCount} mục dùng thử trên trình duyệt này.</p><button type="button" data-action="import-legacy">Nhập vào tài khoản</button></div>` : ''}
      <div class="workspace"><div class="workspace-head"><div><span class="workspace-kicker">TIẾN ĐỘ A1–A4</span><h3>Hồ sơ của bạn</h3></div><span class="account-badge">${user ? 'Đã lưu theo tài khoản' : 'Bản dùng thử'}</span></div><div class="progress-grid">${progressMarkup(counts)}</div><div class="workspace-bottom"><p>${counts.A4 === 0 ? 'A4 là điều kiện tiên quyết. Hãy lên kế hoạch thực tập từ sớm.' : missing.length ? `Còn cần bổ sung ${missing.map(c => c.id).join(', ')}.` : 'Đã đạt số lượng cơ bản A1–A4 theo tài liệu dự án.'}</p><button class="small-button" type="button" data-action="add">Thêm minh chứng</button></div></div>
      <div class="portal-content"><div class="records-area"><div class="records-title"><div><span class="workspace-kicker">TỦ MINH CHỨNG</span><h3>Những gì bạn đã tích lũy <small>${items.length}</small></h3></div>${user ? '<a href="/api/evidence/export.csv" class="export-link">Xuất danh sách CSV</a>' : '<span class="export-link">Đăng nhập để xuất CSV</span>'}</div><div class="record-controls"><label class="search-label"><span class="sr-only">Tìm minh chứng</span><input id="record-search" type="search" placeholder="Tìm theo tên hoặc đơn vị" value="${escapeHtml(filter.query)}"></label><label><span class="sr-only">Lọc tiêu chí</span><select id="criterion-filter"><option value="all">Tất cả A1–A4</option>${criteria.map(c => `<option value="${c.id}" ${filter.criterion === c.id ? 'selected' : ''}>${c.id} · ${c.short}</option>`).join('')}</select></label><label><span class="sr-only">Lọc trạng thái</span><select id="status-filter"><option value="all">Mọi trạng thái</option><option value="todo" ${filter.status === 'todo' ? 'selected' : ''}>Cần hoàn thành</option><option value="done" ${filter.status === 'done' ? 'selected' : ''}>Đã hoàn thành</option><option value="soon" ${filter.status === 'soon' ? 'selected' : ''}>Sắp đến hạn</option></select></label></div><div id="records-list" class="records-list"></div></div>
        <aside class="portal-aside"><div class="aside-block"><span class="workspace-kicker">NHẮC VIỆC</span><h3>Hạn gần nhất</h3>${reminderMarkup()}</div><div class="aside-block"><span class="workspace-kicker">BỨC TRANH CÒN THIẾU</span><h3>Bước tiếp theo</h3>${missing.length ? missing.map(c => `<p class="missing-row"><strong>${c.id}</strong><span>Cần thêm ${c.target - counts[c.id]} ${c.id === 'A4' ? 'ngày thực tập' : 'minh chứng'}</span></p>`).join('') : '<p class="aside-empty">Bạn đã đạt mức cơ bản của cả bốn nhóm.</p>'}</div></aside></div>
      <p class="portal-footnote">Tiến độ tính từ các mục bạn tự đánh dấu đã hoàn thành; đây không phải kết quả xét duyệt chính thức. OCR và gợi ý cơ hội bằng AI vẫn thuộc kế hoạch dự án.</p><p id="portal-notice" class="portal-notice" role="status" hidden></p>`;
    renderRecords();
  }

  function recordStatus(item) {
    if (item.completed) return '<span class="record-state done">Đã hoàn thành</span>';
    if (item.dueOn) { const n = daysUntil(item.dueOn); if (n < 0) return `<span class="record-state overdue">Quá hạn ${-n} ngày</span>`; if (n <= 7) return `<span class="record-state soon">Còn ${n} ngày</span>`; }
    return '<span class="record-state">Đang tích lũy</span>';
  }

  function renderRecords() {
    const target = portal.querySelector('#records-list');
    if (!target) return;
    const query = filter.query.trim().toLocaleLowerCase('vi');
    const visible = items.filter(item =>
      (filter.criterion === 'all' || item.criterion === filter.criterion) &&
      (filter.status === 'all' || (filter.status === 'done' && item.completed) || (filter.status === 'todo' && !item.completed) || (filter.status === 'soon' && !item.completed && item.dueOn && daysUntil(item.dueOn) <= 7)) &&
      (!query || `${item.title} ${item.organization}`.toLocaleLowerCase('vi').includes(query))
    );
    target.innerHTML = visible.length ? visible.map(item => `
      <article class="record-row"><label class="record-check"><input type="checkbox" data-action="toggle" data-id="${item.id}" ${item.completed ? 'checked' : ''} aria-label="Đánh dấu hoàn thành: ${escapeHtml(item.title)}"><span></span></label><div class="record-main"><div class="record-title-line"><span class="record-code">${item.criterion}</span><h4>${escapeHtml(item.title)}</h4>${recordStatus(item)}</div><p>${item.organization ? `${escapeHtml(item.organization)} · ` : ''}${item.occurredOn ? `Tham gia ${displayDate(item.occurredOn)}` : 'Chưa ghi ngày tham gia'}${item.criterion === 'A4' ? ` · ${item.days} ngày` : ''}${item.dueOn ? ` · Hạn ${displayDate(item.dueOn)}` : ''}</p><div class="record-actions">${user && item.fileName ? `<a href="/api/evidence/${item.id}/file">${escapeHtml(item.fileName)}</a>` : ''}${user ? `<button type="button" data-action="attach" data-id="${item.id}">${item.fileName ? 'Thay tệp' : 'Gắn tệp'}</button>` : ''}<button type="button" data-action="edit" data-id="${item.id}">Sửa</button><button type="button" data-action="delete" data-id="${item.id}">Xóa</button></div></div></article>`).join('') : `<p class="records-empty">${items.length ? 'Không có minh chứng nào khớp bộ lọc.' : 'Hồ sơ còn trống. Hãy thêm hoạt động đầu tiên của bạn.'}</p>`;
  }

  function openEvidence(item = null) {
    dialog.innerHTML = `<form id="evidence-form" class="evidence-form"><div class="dialog-head"><div><span class="workspace-kicker">TỦ MINH CHỨNG</span><h2 id="dialog-heading">${item ? 'Chỉnh sửa minh chứng' : 'Thêm một dấu ấn'}</h2></div><button type="button" class="close-button" data-action="close-dialog" aria-label="Đóng">×</button></div>
      <label>Tên hoạt động hoặc minh chứng<input name="title" type="text" maxlength="120" required value="${escapeHtml(item?.title || '')}" placeholder="Ví dụ: Hội thảo kỹ năng giao tiếp"></label>
      <div class="form-row"><label>Nhóm tiêu chí<select name="criterion" required>${criteria.map(c => `<option value="${c.id}" ${item?.criterion === c.id ? 'selected' : ''}>${c.id} · ${c.short}</option>`).join('')}</select></label><label>Đơn vị tổ chức<input name="organization" type="text" maxlength="120" value="${escapeHtml(item?.organization || '')}" placeholder="Không bắt buộc"></label></div>
      <div class="form-row"><label>Ngày tham gia<input name="occurredOn" type="date" value="${item?.occurredOn || ''}"></label><label>Hạn cần hoàn thành<input name="dueOn" type="date" value="${item?.dueOn || ''}"></label></div>
      <label class="days-field" ${item?.criterion === 'A4' ? '' : 'hidden'}>Số ngày làm việc thực tập<input name="days" type="number" min="1" max="365" value="${item?.days || 1}" ${item?.criterion === 'A4' ? 'required' : ''}></label>
      ${user ? '<label>Tệp minh chứng <span class="field-hint">PDF, JPG, PNG hoặc WebP · tối đa 10 MB</span><input name="file" type="file" accept=".pdf,.jpg,.jpeg,.png,.webp,application/pdf,image/jpeg,image/png,image/webp"></label>' : '<p class="form-note">Đăng nhập để gắn tệp minh chứng và lưu trên máy chủ.</p>'}
      <label class="completion-label"><input name="completed" type="checkbox" ${item?.completed ? 'checked' : ''}><span>Đã hoàn thành và có thể tính vào tiến độ</span></label>
      <p class="form-note">Chỉ đánh dấu hoàn thành khi minh chứng đã sẵn sàng. Việc phân loại và xét duyệt cuối cùng vẫn theo quy định của trường.</p><button class="button button-dark submit-button" type="submit">${item ? 'Lưu thay đổi' : 'Lưu minh chứng'}</button><p id="dialog-notice" class="portal-notice" role="status" hidden></p></form>`;
    dialog.dataset.editId = item?.id || '';
    dialog.showModal();
  }

  async function uploadFile(id, file) {
    if (file.size > 10 * 1024 * 1024) throw new Error('Tệp vượt quá 10 MB.');
    const response = await fetch(`/api/evidence/${id}/file`, { method:'PUT', credentials:'same-origin', headers: { 'Content-Type':file.type || 'application/octet-stream', 'X-File-Name':encodeURIComponent(file.name) }, body:file });
    const body = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(body.error || 'Không thể tải tệp lên.');
    return body.item;
  }

  portal.addEventListener('click', async event => {
    const button = event.target.closest('[data-auth], [data-action]');
    if (!button || busy) return;
    if (button.dataset.auth) { authMode = button.dataset.auth; renderAuth(); return; }
    const action = button.dataset.action;
    const item = items.find(x => x.id === button.dataset.id);
    if (action === 'add') { openEvidence(); return; }
    if (action === 'edit' && item) { openEvidence(item); return; }
    if (action === 'import-legacy') {
      try {
        busy = true;
        const pending = [...legacyEntries(), ...guestItems().map(x => ({...x, group:x.criterion, date:x.occurredOn}))];
        for (let index = 0; index < pending.length; index += 1) {
          const old = pending[index];
          await api('/api/evidence', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              title: String(old.title).trim().slice(0, 120),
              criterion: old.group,
              organization: String(old.organization || '').slice(0, 120),
              occurredOn: /^\d{4}-\d{2}-\d{2}$/.test(old.date || '') ? old.date : '',
              dueOn: /^\d{4}-\d{2}-\d{2}$/.test(old.dueOn || '') ? old.dueOn : '',
              days: old.group === 'A4' ? Math.max(1, Math.min(365, Number(old.days) || 1)) : 1,
              completed: old.criterion ? !!old.completed : true
            })
          });
          const remaining = pending.slice(index + 1);
          localStorage.setItem(legacyKey, JSON.stringify(remaining.filter(x => !x.criterion)));
          localStorage.setItem(guestKey, JSON.stringify(remaining.filter(x => x.criterion).map(({group,date,...x}) => x)));
        }
        items = (await api('/api/evidence')).items;
        renderDashboard();
        notice('Đã chuyển các mục cũ vào tài khoản.', 'success');
      } catch (error) {
        notice(`Chưa nhập hết dữ liệu cũ: ${error.message}`, 'error');
      } finally {
        busy = false;
      }
      return;
    }
    if (action === 'attach' && item) { const input = document.createElement('input'); input.type='file'; input.accept='.pdf,.jpg,.jpeg,.png,.webp'; input.addEventListener('change', async () => { if (!input.files[0]) return; try { busy=true; await uploadFile(item.id, input.files[0]); items=(await api('/api/evidence')).items; renderDashboard(); notice('Tệp minh chứng đã được lưu.','success'); } catch(error) { notice(error.message,'error'); } finally { busy=false; } }); input.click(); return; }
    if (action === 'logout') { await logout(); return; }
    if (action === 'delete' && item) { if (!confirm(`Xóa “${item.title}” khỏi hồ sơ?`)) return; try { busy=true; if (user) await api(`/api/evidence/${item.id}`,{method:'DELETE'}); items=items.filter(x => x.id !== item.id); if (!user) saveGuest(); user ? renderDashboard() : renderAuth(); notice('Đã xóa minh chứng.','success'); } catch(error) { notice(error.message,'error'); } finally { busy=false; } }
  });

  portal.addEventListener('submit', async event => {
    if (event.target.id !== 'auth-form') return;
    event.preventDefault();
    if (busy) return;
    const form = event.target, data = Object.fromEntries(new FormData(form));
    if (authMode === 'register' && data.password !== data.confirmPassword) { notice('Hai mật khẩu chưa khớp.','error'); return; }
    delete data.confirmPassword;
    try {
      busy = true;
      form.querySelector('[type="submit"]').disabled = true;
      const result = await api(`/api/auth/${authMode}`, { method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify(data) });
      user = result.user;
      items = (await api('/api/evidence')).items;
      renderDashboard();
      void reviewUi.setUser(user);
      notice(authMode === 'register' ? 'Tài khoản đã được tạo. Hồ sơ của bạn đã sẵn sàng.' : 'Đăng nhập thành công.','success');
    } catch(error) { notice(error.message,'error'); form.querySelector('[type="submit"]').disabled = false; }
    finally { busy = false; }
  });

  portal.addEventListener('input', event => {
    if (event.target.id === 'record-search') { filter.query = event.target.value; renderRecords(); }
  });
  portal.addEventListener('change', async event => {
    if (event.target.id === 'criterion-filter') { filter.criterion = event.target.value; renderRecords(); return; }
    if (event.target.id === 'status-filter') { filter.status = event.target.value; renderRecords(); return; }
    if (event.target.dataset.action !== 'toggle' || busy) return;
    const item = items.find(x => x.id === event.target.dataset.id);
    if (!item) return;
    try { busy=true; if (user) { const result=await api(`/api/evidence/${item.id}`,{method:'PATCH',headers:{'Content-Type':'application/json'},body:JSON.stringify({completed:event.target.checked})}); items=items.map(x => x.id === item.id ? result.item : x); renderDashboard(); } else { items=items.map(x => x.id === item.id ? {...x, completed:event.target.checked} : x); saveGuest(); renderAuth(); } }
    catch(error) { event.target.checked = item.completed; notice(error.message,'error'); }
    finally { busy=false; }
  });

  dialog.addEventListener('click', event => { if (event.target === dialog || event.target.closest('[data-action="close-dialog"]')) dialog.close(); });
  dialog.addEventListener('change', event => {
    if (event.target.name === 'criterion') { const days = dialog.querySelector('.days-field'); const active = event.target.value === 'A4'; days.hidden = !active; days.querySelector('input').required = active; }
  });
  dialog.addEventListener('submit', async event => {
    if (event.target.id !== 'evidence-form') return;
    event.preventDefault();
    if (busy) return;
    const form = event.target, data = new FormData(form), id = dialog.dataset.editId;
    const title = String(data.get('title') || '').trim();
    if (!title) { form.elements.title.value=''; form.elements.title.reportValidity(); return; }
    const payload = { title, criterion:data.get('criterion'), organization:data.get('organization'), occurredOn:data.get('occurredOn'), dueOn:data.get('dueOn'), days:data.get('days'), completed:data.has('completed') };
    const file = data.get('file');
    const warning = dialog.querySelector('#dialog-notice');
    try {
      busy = true;
      form.querySelector('[type="submit"]').disabled = true;
      const result = user ? await api(id ? `/api/evidence/${id}` : '/api/evidence', { method:id ? 'PATCH' : 'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify(payload) }) : { item: { ...payload, id: id || crypto.randomUUID(), createdAt: new Date().toISOString() } };
      let item = result.item;
      let uploadError = '';
      if (user && file?.size) { try { item = await uploadFile(item.id, file); } catch(error) { uploadError = error.message; } }
      items = user ? (await api('/api/evidence')).items : id ? items.map(x => x.id === id ? item : x) : [item, ...items];
      if (!user) saveGuest();
      dialog.close();
      user ? renderDashboard() : renderAuth();
      notice(uploadError ? `Thông tin đã lưu, nhưng tệp chưa tải lên: ${uploadError}` : user ? 'Minh chứng đã được lưu vào tài khoản.' : 'Minh chứng đã được thêm vào bản dùng thử.', uploadError ? 'error' : 'success');
    } catch(error) { warning.textContent=error.message; warning.dataset.kind='error'; warning.hidden=false; form.querySelector('[type="submit"]').disabled=false; }
    finally { busy=false; }
  });
}
