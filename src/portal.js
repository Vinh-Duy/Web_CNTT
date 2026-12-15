import { initReviews } from './reviews.js';

const $ = selector => document.querySelector(selector);
const escapeHtml = value => String(value ?? '').replace(/[&<>"']/g, c => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' })[c]);
const displayDate = value => value ? String(value).split('-').reverse().join('/') : '';
const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`; };
const daysUntil = date => Math.round((Date.parse(`${date}T00:00:00`) - Date.parse(`${today()}T00:00:00`)) / 86400000);

export function progressCounts(criteria, items) {
  const counts = Object.fromEntries(criteria.map(({ id }) => [id, 0]));
  for (const item of items) {
    if (!item.completed || !Object.hasOwn(counts, item.criterion)) continue;
    // Earlier guest profiles may contain the internship duration as a string.
    counts[item.criterion] += item.criterion === 'A4' ? Number(item.days) || 0 : 1;
  }
  return counts;
}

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
  const authAnchors = [$('#dang-ky'), $('#dang-nhap')];
  const sessionCopy = [
    [$('.features-link').firstChild, 'Mở hồ sơ của tôi '],
    [$('.closing-primary').firstChild, 'Mở hồ sơ của tôi '],
    [$('.features .section-intro > p'), 'Chọn một tính năng để xem cách sử dụng trong hồ sơ của bạn.'],
    [$('.experience-intro > p'), 'Cập nhật hoạt động, gắn tệp minh chứng và theo dõi từng mốc A1–A4.']
  ].map(([node, signedIn]) => ({ node, signedIn, signedOut: node.textContent }));
  const reviewUi = initReviews(api);
  let config, user = null, items = [], authMode, filter;
  let busy = false, noticeTimer;
  const legacyKey = 'ufoligo-evidence-v1';
  const guestKey = 'ufoligo-guest-v2';
  function guestItems() {
    try {
      const data = JSON.parse(localStorage.getItem(guestKey) || '[]');
      return Array.isArray(data) ? data : [];
    } catch { return []; }
  }

  function replaceItems(next) {
    if (!user) localStorage.setItem(guestKey, JSON.stringify(next));
    items = next;
  }

  const legacyEntries = () => { try { const list = JSON.parse(localStorage.getItem(legacyKey) || '[]'); return Array.isArray(list) ? list.filter(x => x && ['A1','A2','A3','A4'].includes(x.group) && String(x.title || '').trim()) : []; } catch { return []; } };

  portal.innerHTML = '<p class="portal-loading">Đang mở không gian hồ sơ…</p>';
  try {
    const [settings, session] = await Promise.all([api('/api/config'), api('/api/me')]);
    config = settings;
    authMode = location.hash === '#dang-nhap' ? 'login' : 'register';
    user = session.user;
    items = user ? (await api('/api/evidence')).items : guestItems();
    portal.innerHTML = `
      <div id="dashboard"></div>
      <div class="guest-auth" id="account-form" hidden></div>
      <div id="portal-notice" class="portal-notice" hidden>
        <span role="status"></span>
        <button type="button" data-action="dismiss" aria-label="Đóng thông báo">×</button>
      </div>`;
    renderSession();
    if (isAuthHash()) {
      if (user) history.replaceState(null, '', '#trai-nghiem');
      requestAnimationFrame(() => (user ? $('#trai-nghiem') : $('#account-form')).scrollIntoView());
    }
  } catch {
    portal.innerHTML = '<div class="portal-unavailable"><h3>Chưa kết nối được máy chủ hồ sơ.</h3><p>Hãy kiểm tra kết nối và tải lại trang để mở hồ sơ.</p></div>';
    void reviewUi.setUser(null);
    return;
  }

  function notice(message, kind = 'info') {
    const el = $('#portal-notice');
    clearTimeout(noticeTimer);
    el.querySelector('span').textContent = message;
    el.dataset.kind = kind;
    el.hidden = !message;
    if (message && kind !== 'error') noticeTimer = setTimeout(() => { el.hidden = true; }, 4500);
  }

  function renderSession() {
    filter = { query: '', criterion: 'all', status: 'all' };
    notice('');
    syncHeader();
    renderDashboard();
    const account = $('#account-form');
    account.hidden = !!user;
    if (user) account.replaceChildren();
    else renderAuth();
    void reviewUi.setUser(user);
  }

  function syncHeader() {
    if (document.body.classList.contains('signed-in') === !!user) return;
    document.body.classList.toggle('signed-in', !!user);
    document.querySelectorAll('#mobile-nav a[href="#dang-ky"], #mobile-nav a[href="#dang-nhap"], .closing-secondary')
      .forEach(link => { link.hidden = !!user; });
    sessionCopy.forEach(({ node, signedIn, signedOut }) => { node.textContent = user ? signedIn : signedOut; });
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
      authMode = 'login';
      renderSession();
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
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && headerAccount.querySelector('[aria-expanded="true"]')) {
      closeProfile();
      headerAccount.querySelector('[data-profile-toggle]').focus();
    }
  });

  function isAuthHash() {
    return location.hash === '#dang-ky' || location.hash === '#dang-nhap';
  }

  window.addEventListener('hashchange', () => {
    if (!user && isAuthHash()) selectAuth(location.hash === '#dang-nhap' ? 'login' : 'register');
  });

  function selectAuth(mode, fromTabs = false) {
    if (mode !== authMode) {
      authMode = mode;
      renderAuth();
    }
    if (fromTabs) {
      history.replaceState(null, '', mode === 'login' ? '#dang-nhap' : '#dang-ky');
      portal.querySelector('[data-auth][aria-selected="true"]').focus({ preventScroll: true });
    }
  }

  function passwordField(name, label, placeholder) {
    const register = authMode === 'register';
    return `<div class="password-field">
      <label for="auth-${name}">${label}</label>
      <div>
        <input id="auth-${name}" name="${name}" type="password" autocomplete="${register ? 'new-password' : 'current-password'}" ${register ? 'minlength="10" maxlength="128"' : ''} required placeholder="${placeholder}">
        <button type="button" data-action="password" aria-label="${name === 'password' ? 'Hiện mật khẩu' : 'Hiện mật khẩu xác nhận'}" aria-pressed="false" aria-controls="auth-${name}">
          <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true">
            <path d="M2 12Q12-4 22 12Q12 28 2 12Z"/><circle cx="12" cy="12" r="3"/><path class="eye-slash" d="M3 3L21 21"/>
          </svg>
        </button>
      </div>
    </div>`;
  }

  function renderAuth() {
    const register = authMode === 'register';
    const account = $('#account-form');
    const email = account.querySelector('[name="email"]')?.value || '';
    // Keep the tab controls mounted so keyboard focus stays on the active tab.
    if (!account.querySelector('#auth-panel')) {
      account.innerHTML = `
      <div class="auth-layout">
        <div class="auth-story">
          <span class="workspace-kicker">HỒ SƠ CÁ NHÂN</span>
          <h3>Mỗi hoạt động,<br><em>một dấu ấn.</em></h3>
          <p>Giữ ảnh, giấy chứng nhận và tiến độ A1–A4 cùng một chỗ. Bạn có thể mở lại hồ sơ từ bất kỳ thiết bị nào.</p>
          <div class="auth-files" aria-hidden="true">
            ${criteria.map(c => `<div><strong>${c.id}</strong><span>${c.title}</span></div>`).join('')}
          </div>
        </div>
        <div class="auth-form-wrap">
          <div class="auth-tabs" role="tablist" aria-label="Tài khoản">
            <button type="button" id="auth-register" data-auth="register" role="tab" aria-controls="auth-panel">Tạo tài khoản</button>
            <button type="button" id="auth-login" data-auth="login" role="tab" aria-controls="auth-panel">Đăng nhập</button>
          </div>
          <div id="auth-panel" role="tabpanel"></div>
        </div>
      </div>`;
      account.prepend(...authAnchors);
    }
    for (const tab of account.querySelectorAll('[data-auth]')) {
      const active = tab.dataset.auth === authMode;
      tab.setAttribute('aria-selected', active);
      tab.tabIndex = active ? 0 : -1;
    }
    const panel = account.querySelector('#auth-panel');
    panel.setAttribute('aria-labelledby', `auth-${authMode}`);
    panel.innerHTML = `
            <form id="auth-form" class="auth-form">
              <h3>${register ? 'Bắt đầu hồ sơ' : 'Chào mừng trở lại'}</h3>
              <p>${register ? 'Sau khi đăng ký, bạn có thể chuyển các mục dùng thử vào tài khoản.' : 'Đăng nhập bằng email và mật khẩu đã đăng ký.'}</p>
              ${register ? `<div class="auth-field-row">
                <label>Họ và tên<input name="name" autocomplete="name" maxlength="100" required placeholder="Nguyễn Văn A"></label>
                <label>Mã số sinh viên<input name="studentId" inputmode="numeric" pattern="[0-9]{8}" maxlength="8" required placeholder="8 chữ số" title="Mã số sinh viên gồm 8 chữ số"></label>
              </div>
              <label>Khoa<select name="faculty" required><option value="">Chọn khoa của bạn</option>${config.faculties.map(f => `<option value="${escapeHtml(f)}">${escapeHtml(f)}</option>`).join('')}</select></label>` : ''}
              <label>Email<input name="email" type="email" autocomplete="email" maxlength="254" required value="${escapeHtml(email)}" placeholder="tenban@email.com"></label>
              <div class="${register ? 'auth-field-row auth-passwords' : ''}">
                ${passwordField('password', 'Mật khẩu', register ? 'Ít nhất 10 ký tự' : 'Nhập mật khẩu')}
                ${register ? passwordField('confirmPassword', 'Xác nhận mật khẩu', 'Nhập lại mật khẩu') : ''}
              </div>
              <p id="auth-notice" class="portal-notice" data-kind="error" role="alert" hidden></p>
              <button class="button button-dark auth-submit" type="submit">${register ? 'Tạo tài khoản' : 'Đăng nhập'}</button>
            </form>`;
  }

  portal.addEventListener('keydown', event => {
    if (!event.target.matches('[data-auth]') || busy) return;
    const otherTab = authMode === 'register' ? 'login' : 'register';
    const mode = { ArrowLeft: otherTab, ArrowRight: otherTab, Home: 'register', End: 'login' }[event.key];
    if (mode) {
      event.preventDefault();
      selectAuth(mode, true);
    }
  });

  function progressMarkup() {
    return criteria.map(c => `
      <div class="progress-item" id="progress-${c.id}" data-criterion="${c.id}">
        <div class="progress-meta">
          <span class="progress-label"><span class="group-code">${c.id}</span><small>${c.short}</small></span>
          <strong><b></b><span> / ${c.target}${c.id === 'A4' ? ' ngày' : ''}</span></strong>
        </div>
        <div class="progress-track" role="progressbar" aria-label="Tiến độ ${c.id}, ${c.short}" aria-valuemin="0" aria-valuemax="${c.target}"><span></span></div>
      </div>`).join('');
  }

  function reminderMarkup() {
    const soon = items.filter(item => !item.completed && item.dueOn && daysUntil(item.dueOn) <= 7).sort((a,b) => a.dueOn.localeCompare(b.dueOn)).slice(0, 4);
    if (!soon.length) return '<p class="aside-empty">Chưa có hạn cần xử lý trong 7 ngày tới.</p>';
    return soon.map(item => { const n = daysUntil(item.dueOn); return `<div class="reminder-row"><span class="reminder-dot"></span><div><strong>${escapeHtml(item.title)}</strong><small>${n < 0 ? `Quá hạn ${-n} ngày` : n === 0 ? 'Hôm nay đến hạn' : `Còn ${n} ngày`} · ${displayDate(item.dueOn)}</small></div></div>`; }).join('');
  }

  function renderDashboard() {
    const oldCount = user ? legacyEntries().length + guestItems().length : 0;
    $('#dashboard').innerHTML = `
      ${oldCount ? `<div class="legacy-banner"><p>Có ${oldCount} mục dùng thử trên trình duyệt này.</p><button type="button" data-action="import-legacy">Nhập vào tài khoản</button></div>` : ''}
      <div class="workspace">
        <div class="workspace-head">
          <div>
            <span class="workspace-kicker">${user ? 'TIẾN ĐỘ A1–A4' : 'HỒ SƠ DÙNG THỬ'}</span>
            <h3>${user ? escapeHtml(user.name) : 'Tiến độ A1–A4'}</h3>
            <p>${user ? `${escapeHtml(user.studentId)} · ${escapeHtml(user.faculty)}` : 'Bản dùng thử chỉ lưu trên trình duyệt này. <a href="#dang-nhap">Đăng nhập để lưu vào tài khoản</a>'}</p>
          </div>
          <div class="progress-summary" role="status">
            <svg viewBox="0 0 76 76" aria-hidden="true" fill="none" stroke-width="6">
              <circle cx="38" cy="38" r="34" stroke="#e8e9f4"/>
              <circle cx="38" cy="38" r="34" pathLength="${criteria.length}" stroke="currentColor" stroke-dasharray="${criteria.length}" stroke-dashoffset="${criteria.length}" transform="rotate(-90 38 38)"/>
            </svg>
            <span class="sr-only">Đủ số lượng ở </span>
            <strong></strong><small>nhóm</small>
          </div>
        </div>
        <div class="progress-grid">${progressMarkup()}</div>
        <div class="workspace-bottom">
          <p></p>
          <button class="small-button" type="button" data-action="add" aria-haspopup="dialog"><span aria-hidden="true">+</span>Thêm minh chứng</button>
        </div>
      </div>
      <div class="portal-content">
        <div class="records-area">
          <div class="records-title">
            <h3>Tủ minh chứng <small aria-live="polite"></small></h3>
            <a href="${user ? '/api/evidence/export.csv' : '#dang-nhap'}" class="export-link">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path d="M12 3v12m-5-5 5 5 5-5M3 15v4a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-4"/>
              </svg>
              ${user ? 'Xuất CSV' : 'Đăng nhập để xuất CSV'}
            </a>
          </div>
          <div class="record-controls">
            <label class="search-label">
              <span class="sr-only">Tìm minh chứng</span>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true">
                <circle cx="10.5" cy="10.5" r="7.5"/><path d="m16 16 5 5"/>
              </svg>
              <input id="record-search" type="search" placeholder="Tên hoặc đơn vị">
            </label>
            <label><span class="sr-only">Lọc tiêu chí</span><select id="criterion-filter"><option value="all">Tất cả A1–A4</option>${criteria.map(c => `<option value="${c.id}">${c.id} · ${c.short}</option>`).join('')}</select></label>
            <label><span class="sr-only">Lọc trạng thái</span><select id="status-filter">
              <option value="all">Mọi trạng thái</option>
              <option value="todo">Cần hoàn thành</option>
              <option value="done">Đã hoàn thành</option>
              <option value="soon">Sắp đến hạn</option>
              <option value="late">Đã quá hạn</option>
            </select></label>
          </div>
          <div id="records-list" class="records-list"></div>
        </div>
        <aside class="portal-aside">
          <div class="aside-block">
            <h3>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path d="M3 6l1.7 1.7L8 4.3M3 13l1.7 1.7L8 11.3M4 20h3M12 6h9m-9 7h9m-9 7h9"/>
              </svg>
              Bước tiếp theo
            </h3>
            <div class="missing-list"></div>
          </div>
          <div class="aside-block">
            <h3>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path d="M5 5h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2Zm2-3v6m10-6v6M3 11h18m-14 5h3"/>
              </svg>
              Hạn gần nhất
            </h3>
            <div class="reminder-list"></div>
          </div>
        </aside>
      </div>
      <p class="portal-footnote">Tiến độ tính theo các mục bạn đánh dấu hoàn thành. Nhà trường xác nhận kết quả xét duyệt chính thức.</p>`;
    updateDashboard();
  }

  function updateDashboard() {
    const counts = progressCounts(criteria, items);
    const missing = criteria.filter(c => counts[c.id] < c.target);
    for (const c of criteria) {
      const value = counts[c.id];
      const row = $(`#progress-${c.id}`);
      row.classList.toggle('complete', value >= c.target);
      row.querySelector('b').textContent = value;
      const track = row.querySelector('.progress-track');
      track.setAttribute('aria-valuenow', Math.min(value, c.target));
      track.setAttribute('aria-valuetext', `${value} trên ${c.target} ${c.unit}`);
      track.style.setProperty('--fill', Math.min(1, value / c.target));
    }
    $('.progress-summary strong').textContent = `${criteria.length - missing.length}/${criteria.length}`;
    $('.progress-summary circle:last-child').setAttribute('stroke-dashoffset', missing.length);
    $('.workspace-bottom p').textContent = !counts.A4 ? 'A4 là điều kiện tiên quyết. Hãy lên kế hoạch thực tập từ sớm.' :
      missing.length ? `Còn cần bổ sung ${missing.map(c => c.id).join(', ')}.` : 'Bạn đã đủ số lượng cơ bản của cả bốn nhóm.';
    $('.missing-list').innerHTML = missing.length ? missing.map(c => `
      <button type="button" class="missing-row" data-action="add" data-criterion="${c.id}" aria-haspopup="dialog">
        <span class="sr-only">Thêm minh chứng </span>
        <strong class="group-code">${c.id}</strong><span>Còn ${c.target - counts[c.id]} ${c.id === 'A4' ? 'ngày thực tập' : 'minh chứng'}</span><i aria-hidden="true">+</i>
      </button>`).join('') : '<p class="aside-empty">Đối chiếu hồ sơ với quy định của trường trước khi nộp.</p>';
    $('.reminder-list').innerHTML = reminderMarkup();
    renderRecords();
  }

  function recordStatus(item) {
    if (item.completed) return '<span class="record-state done">Đã hoàn thành</span>';
    if (item.dueOn) {
      const n = daysUntil(item.dueOn);
      if (n < 0) return `<span class="record-state overdue">Quá hạn ${-n} ngày</span>`;
      if (n === 0) return '<span class="record-state soon">Đến hạn hôm nay</span>';
      if (n <= 7) return `<span class="record-state soon">Còn ${n} ngày</span>`;
    }
    return '<span class="record-state">Đang tích lũy</span>';
  }

  function matchesStatus(item) {
    if (filter.status === 'all') return true;
    if (filter.status === 'done') return item.completed;
    if (item.completed) return false;
    if (filter.status === 'todo') return true;
    if (!item.dueOn) return false;
    const remaining = daysUntil(item.dueOn);
    return filter.status === 'late' ? remaining < 0 : remaining >= 0 && remaining <= 7;
  }

  function resetFilters() {
    filter = { query: '', criterion: 'all', status: 'all' };
    $('#record-search').value = '';
    $('#criterion-filter').value = 'all';
    $('#status-filter').value = 'all';
  }

  function renderRecords() {
    const target = portal.querySelector('#records-list');
    if (!target) return;
    if (!items.length) resetFilters();
    $('.record-controls').hidden = !items.length;
    const query = filter.query.trim().toLocaleLowerCase('vi');
    const visible = items.filter(item =>
      (filter.criterion === 'all' || item.criterion === filter.criterion) &&
      matchesStatus(item) &&
      (!query || `${item.title} ${item.organization}`.toLocaleLowerCase('vi').includes(query))
    );
    $('.records-title small').textContent = visible.length === items.length ? items.length : `${visible.length}/${items.length}`;
    target.innerHTML = visible.length ? visible.map(item => `
      <article class="record-row"><label class="record-check"><input type="checkbox" data-action="toggle" data-id="${item.id}" ${item.completed ? 'checked' : ''} aria-label="Đánh dấu hoàn thành: ${escapeHtml(item.title)}"><span></span></label><div class="record-main"><div class="record-title-line"><span class="group-code" data-criterion="${escapeHtml(item.criterion)}">${escapeHtml(item.criterion)}</span><h4>${escapeHtml(item.title)}</h4>${recordStatus(item)}</div><p>${item.organization ? `${escapeHtml(item.organization)} · ` : ''}${item.occurredOn ? `Tham gia ${displayDate(item.occurredOn)}` : 'Chưa ghi ngày tham gia'}${item.criterion === 'A4' ? ` · ${item.days} ngày` : ''}${item.dueOn ? ` · Hạn ${displayDate(item.dueOn)}` : ''}</p><div class="record-actions">${user && item.fileName ? `<a href="/api/evidence/${item.id}/file">${escapeHtml(item.fileName)}</a>` : ''}${user ? `<button type="button" data-action="attach" data-id="${item.id}">${item.fileName ? 'Thay tệp' : 'Gắn tệp'}</button>` : ''}<button type="button" data-action="edit" data-id="${item.id}">Sửa</button><button type="button" data-action="delete" data-id="${item.id}">Xóa</button></div></div></article>`).join('') : items.length ? `
        <div class="records-empty"><p>Không có minh chứng khớp bộ lọc.</p><button type="button" data-action="clear-filters">Xóa bộ lọc</button></div>` : `
        <div class="records-empty">
          <svg viewBox="0 0 140 98" width="140" height="98" fill="none" aria-hidden="true">
            <ellipse cx="69" cy="88" rx="44" ry="5" fill="#e5e1fa"/>
            <path d="M22 80 17 30Q16 24 22 24H51L61 33H107Q113 33 113 39L110 82Z" fill="#5652ac"/>
            <g transform="rotate(-11 53 46)">
              <rect x="33" y="13" width="54" height="59" rx="4" fill="#afe4de"/>
              <path d="M42 22h29m-29 6h21" stroke="#418384" stroke-width="2" stroke-linecap="round"/>
            </g>
            <g transform="rotate(8 82 44)">
              <rect x="52" y="15" width="54" height="61" rx="4" fill="#fffdf5" stroke="#d3d2eb" stroke-width="1.5"/>
              <path d="M62 26h18m-18 7h33m-33 7h24" stroke="#a09dd8" stroke-width="3" stroke-linecap="round"/>
              <circle cx="94" cy="26" r="5" fill="#ffd473"/>
            </g>
            <path d="M22 80 28 49Q29 44 34 44H117Q123 44 121 50L113 80Q112 85 106 85H28Q21 85 22 80Z" fill="#948ce3"/>
            <path d="m70 54 3 7 8 1-6 6 1 8-7-4-8 3 2-8-5-6 8-1Z" fill="#fff1be"/>
            <path d="m12 12 4 6m-13 2 7 3m111 6h12m-6-6v12" stroke="#766cbe" stroke-width="3" stroke-linecap="round"/>
          </svg>
          <p>Chưa có hoạt động nào trong tủ.</p>
          <button type="button" data-action="add" aria-haspopup="dialog">Thêm minh chứng đầu tiên</button>
        </div>`;
  }

  function openEvidence(item = null, criterion = item?.criterion || filter.criterion) {
    const internship = criterion === 'A4';
    dialog.innerHTML = `
      <form id="evidence-form" class="evidence-form">
        <div class="dialog-content">
          <div class="dialog-head">
            <div>
              <span class="workspace-kicker">TỦ MINH CHỨNG</span>
              <h2 id="dialog-heading">${item ? 'Chỉnh sửa minh chứng' : 'Thêm minh chứng'}</h2>
            </div>
            <button type="button" class="close-button" data-action="close-dialog" aria-label="Đóng">×</button>
          </div>
          <label>Tên hoạt động hoặc minh chứng
            <input name="title" autofocus type="text" maxlength="120" required value="${escapeHtml(item?.title || '')}" placeholder="Ví dụ: Hội thảo kỹ năng giao tiếp">
          </label>
          <div class="form-row">
            <label>Nhóm tiêu chí<select name="criterion" required>${criteria.map(c => `<option value="${c.id}" ${criterion === c.id ? 'selected' : ''}>${c.id} · ${c.short}</option>`).join('')}</select></label>
            <label>Đơn vị tổ chức<input name="organization" type="text" maxlength="120" value="${escapeHtml(item?.organization || '')}" placeholder="Không bắt buộc"></label>
          </div>
          <div class="form-row">
            <label>Ngày tham gia<input name="occurredOn" type="date" value="${item?.occurredOn || ''}"></label>
            <label>Hạn cần hoàn thành<input name="dueOn" type="date" value="${item?.dueOn || ''}"></label>
          </div>
          <label class="days-field" ${internship ? '' : 'hidden'}>Số ngày làm việc thực tập<input name="days" type="number" min="1" max="365" value="${item?.days || 1}" ${internship ? 'required' : 'disabled'}></label>
          ${user ? `<label>Tệp minh chứng
            <span class="field-hint">PDF, JPG, PNG hoặc WebP · tối đa 10 MB</span>
            <input name="file" type="file" accept=".pdf,.jpg,.jpeg,.png,.webp,application/pdf,image/jpeg,image/png,image/webp">
            ${item?.fileName ? `<span class="field-hint">Nếu không chọn tệp mới, bạn sẽ giữ lại ${escapeHtml(item.fileName)}.</span>` : ''}
          </label>` : '<p class="form-note">Bạn đang dùng thử. Đăng nhập để lưu hồ sơ và gắn tệp.</p>'}
          <label class="completion-label">
            <input name="completed" type="checkbox" ${item?.completed ? 'checked' : ''}>
            <span>Đã hoàn thành và tính vào tiến độ
              <small>Chỉ đánh dấu khi minh chứng đã sẵn sàng. Trường sẽ xét duyệt theo quy định.</small>
            </span>
          </label>
        </div>
        <div class="dialog-footer">
          <p id="dialog-notice" class="portal-notice" role="alert" tabindex="-1" hidden></p>
          <div class="dialog-actions">
            <button type="button" class="cancel-button" data-action="close-dialog">Hủy</button>
            <button class="button button-dark submit-button" type="submit" aria-live="polite">${item ? 'Lưu thay đổi' : 'Lưu minh chứng'}</button>
          </div>
        </div>
      </form>`;
    dialog.dataset.editId = item?.id || '';
    dialog.showModal();
    dialog.querySelector('.dialog-content').scrollTop = 0;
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
    if (button.dataset.auth) { selectAuth(button.dataset.auth, true); return; }
    const action = button.dataset.action;
    const item = items.find(x => x.id === button.dataset.id);
    if (action === 'dismiss') { notice(''); return; }
    if (action === 'password') {
      const field = document.getElementById(button.getAttribute('aria-controls'));
      field.type = field.type === 'password' ? 'text' : 'password';
      button.setAttribute('aria-pressed', String(field.type === 'text'));
      return;
    }
    if (action === 'clear-filters') {
      resetFilters();
      renderRecords();
      $('#record-search').focus();
      return;
    }
    if (action === 'add') { openEvidence(null, button.dataset.criterion); return; }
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
        button.closest('.legacy-banner').remove();
        updateDashboard();
        notice('Đã chuyển các mục cũ vào tài khoản.', 'success');
      } catch (error) {
        notice(`Chưa nhập hết dữ liệu cũ: ${error.message}`, 'error');
      } finally {
        busy = false;
      }
      return;
    }
    if (action === 'attach' && item) { const input = document.createElement('input'); input.type='file'; input.accept='.pdf,.jpg,.jpeg,.png,.webp'; input.addEventListener('change', async () => { if (!input.files[0]) return; try { busy=true; await uploadFile(item.id, input.files[0]); items=(await api('/api/evidence')).items; updateDashboard(); notice('Tệp minh chứng đã được lưu.','success'); } catch(error) { notice(error.message,'error'); } finally { busy=false; } }); input.click(); return; }
    if (action === 'logout') { await logout(); return; }
    if (action === 'delete' && item) { if (!confirm(`Xóa “${item.title}” khỏi hồ sơ?`)) return; try { busy=true; if (user) await api(`/api/evidence/${item.id}`,{method:'DELETE'}); replaceItems(items.filter(x => x.id !== item.id)); updateDashboard(); notice('Đã xóa minh chứng.','success'); } catch(error) { notice(error.message,'error'); } finally { busy=false; } }
  });

  portal.addEventListener('submit', async event => {
    if (event.target.id !== 'auth-form') return;
    event.preventDefault();
    if (busy) return;
    const form = event.target, data = Object.fromEntries(new FormData(form));
    const warning = $('#auth-notice');
    warning.hidden = true;
    if (authMode === 'register' && data.password !== data.confirmPassword) {
      warning.textContent = 'Hai mật khẩu chưa khớp.';
      warning.hidden = false;
      form.elements.confirmPassword.focus();
      return;
    }
    delete data.confirmPassword;
    try {
      busy = true;
      form.querySelector('[type="submit"]').disabled = true;
      const result = await api(`/api/auth/${authMode}`, { method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify(data) });
      user = result.user;
      history.replaceState(null, '', '#trai-nghiem');
      try {
        items = (await api('/api/evidence')).items;
      } catch {
        // A session has been created. Keep the guest records separate and don't resubmit the form.
        syncHeader();
        void reviewUi.setUser(user);
        $('#account-form').hidden = true;
        $('#account-form').replaceChildren();
        $('#dashboard').innerHTML = `<div class="portal-unavailable" role="alert">
          <h3>Đã đăng nhập, nhưng chưa tải được hồ sơ.</h3>
          <button type="button" class="small-button">Tải lại hồ sơ</button>
        </div>`;
        $('#dashboard button').addEventListener('click', () => location.reload());
        $('#trai-nghiem').scrollIntoView();
        return;
      }
      renderSession();
      $('#trai-nghiem').scrollIntoView();
      notice(authMode === 'register' ? 'Tài khoản đã được tạo. Hồ sơ của bạn đã sẵn sàng.' : 'Đăng nhập thành công.','success');
    } catch(error) {
      warning.textContent = error.message;
      warning.hidden = false;
      form.querySelector('[type="submit"]').disabled = false;
    }
    finally { busy = false; }
  });

  portal.addEventListener('input', event => {
    if (event.target.form?.id === 'auth-form') $('#auth-notice').hidden = true;
    if (event.target.id === 'record-search') { filter.query = event.target.value; renderRecords(); }
  });
  portal.addEventListener('change', async event => {
    if (event.target.id === 'criterion-filter') { filter.criterion = event.target.value; renderRecords(); return; }
    if (event.target.id === 'status-filter') { filter.status = event.target.value; renderRecords(); return; }
    if (event.target.dataset.action !== 'toggle') return;
    const item = items.find(x => x.id === event.target.dataset.id);
    if (!item) return;
    if (busy) { event.target.checked = item.completed; return; }
    try {
      busy = true;
      const completed = event.target.checked;
      const updated = user ? (await api(`/api/evidence/${item.id}`, {
        method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ completed })
      })).item : { ...item, completed };
      replaceItems(items.map(x => x.id === item.id ? updated : x));
      const focused = document.activeElement === event.target;
      updateDashboard();
      if (focused) {
        const check = [...portal.querySelectorAll('[data-action="toggle"]')].find(input => input.dataset.id === item.id);
        (check || $('#status-filter')).focus({ preventScroll: true });
      }
    }
    catch(error) { event.target.checked = item.completed; notice(error.message,'error'); }
    finally { busy=false; }
  });

  dialog.addEventListener('click', event => {
    if (!busy && (event.target === dialog || event.target.closest('[data-action="close-dialog"]'))) dialog.close();
  });
  dialog.addEventListener('cancel', event => { if (busy) event.preventDefault(); });
  dialog.addEventListener('input', () => { dialog.querySelector('#dialog-notice').hidden = true; });
  dialog.addEventListener('change', event => {
    if (event.target.name === 'criterion') { const days = dialog.querySelector('.days-field'); const active = event.target.value === 'A4'; days.hidden = !active; days.querySelector('input').required = active; days.querySelector('input').disabled = !active; }
  });
  dialog.addEventListener('submit', async event => {
    if (event.target.id !== 'evidence-form') return;
    event.preventDefault();
    if (busy) return;
    const form = event.target, data = new FormData(form), id = dialog.dataset.editId;
    const title = String(data.get('title') || '').trim();
    if (!title) { form.elements.title.value=''; form.elements.title.reportValidity(); return; }
    const payload = { title, criterion:data.get('criterion'), organization:data.get('organization'), occurredOn:data.get('occurredOn'), dueOn:data.get('dueOn'), days:Number(data.get('days') || 1), completed:data.has('completed') };
    const file = data.get('file');
    const warning = dialog.querySelector('#dialog-notice');
    const submit = form.querySelector('[type="submit"]');
    const label = submit.textContent;
    const content = form.querySelector('.dialog-content');
    const cancel = form.querySelector('.cancel-button');
    try {
      busy = true;
      warning.hidden = true;
      content.inert = true;
      cancel.disabled = submit.disabled = true;
      submit.textContent = 'Đang lưu…';
      const result = user ? await api(id ? `/api/evidence/${id}` : '/api/evidence', { method:id ? 'PATCH' : 'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify(payload) }) : { item: { ...payload, id: id || crypto.randomUUID(), createdAt: new Date().toISOString() } };
      let item = result.item;
      let uploadError = '';
      if (user && file?.size) {
        submit.textContent = 'Đang tải tệp…';
        try { item = await uploadFile(item.id, file); }
        catch (error) { uploadError = error.message; }
      }
      replaceItems(user ? (await api('/api/evidence')).items : id ? items.map(x => x.id === id ? item : x) : [item, ...items]);
      dialog.close();
      if (!id) resetFilters();
      updateDashboard();
      // Rendering the list may have replaced the button that opened this dialog.
      if (document.activeElement === document.body) {
        const edit = [...portal.querySelectorAll('[data-action="edit"]')].find(button => button.dataset.id === item.id);
        (edit || portal.querySelector('[data-action="add"]'))?.focus({ preventScroll: true });
      }
      notice(uploadError ? `Thông tin đã lưu, nhưng tệp chưa tải lên: ${uploadError}` : user ? 'Minh chứng đã được lưu vào tài khoản.' : 'Đã lưu minh chứng vào bản dùng thử.', uploadError ? 'error' : 'success');
    } catch (error) {
      warning.textContent = error.message;
      warning.dataset.kind = 'error';
      warning.hidden = false;
      warning.focus();
    } finally {
      busy = false;
      content.inert = false;
      cancel.disabled = submit.disabled = false;
      submit.textContent = label;
    }
  });
}
