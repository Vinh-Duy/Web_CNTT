import { initAlbum } from './album.js';
import { initPortal } from './portal.js';
import { initVoices } from './voices.js';

const criteria = [
  { id: 'A1', number: '04', unit: 'minh chứng', title: 'Kỹ năng bổ trợ', detail: 'Khóa học, hội thảo hoặc tọa đàm giúp mở rộng kỹ năng ngoài chương trình học.', short: 'Khóa học & hội thảo', target: 4 },
  { id: 'A2', number: '04', unit: 'minh chứng', title: 'Hoạt động ngoại khóa', detail: 'Hoạt động câu lạc bộ, phong trào, văn hóa, thể thao và mỹ thuật.', short: 'Ngoại khóa & CLB', target: 4 },
  { id: 'A3', number: '02', unit: 'minh chứng', title: 'Nghiên cứu & sáng tạo', detail: 'Nghiên cứu khoa học, sáng tạo khởi nghiệp hoặc cuộc thi chuyên môn.', short: 'Nghiên cứu & cuộc thi', target: 2 },
  { id: 'A4', number: '30', unit: 'ngày làm việc', title: 'Thực hành, thực tập', detail: 'Thực hành hoặc thực tập thực tế tại đơn vị, doanh nghiệp. Đây là điều kiện tiên quyết trong tài liệu dự án.', short: 'Thực tập thực tế', target: 30 }
];

const bonuses = [
  ['B1', '05 điểm', 'Chủ trì, sáng lập hoặc tham gia ban tổ chức hoạt động.'],
  ['B2', '05 điểm', 'Có minh chứng vượt số lượng yêu cầu ở A1, A2 hoặc A3.'],
  ['B3', '10 điểm', 'Đạt giải trong nghiên cứu, cuộc thi chuyên môn hoặc văn thể mỹ.'],
  ['B4', '10 điểm', 'Được đơn vị thực tập khen thưởng bằng văn bản hoặc tự khởi nghiệp.']
];

const navLinks = [
  ['gioi-thieu', 'Giới thiệu'], ['loi-ich', 'Lợi ích'], ['ve-chung-toi', 'Về chúng tôi'],
  ['trai-nghiem', 'Hồ sơ'], ['tieu-chi', 'Tiêu chí'], ['tinh-nang', 'Tính năng'], ['hoi-dap', 'Hỏi đáp']
].map(([id, label]) => `<a href="#${id}">${label}</a>`).join('');

const teamLeader = { name: 'Phạm Việt Trinh', photo: 'pink-bow', role: 'Leader' };
const teamMembers = [
  { name: 'Trần Nguyễn Bảo Trâm', photo: 'blossom' },
  { name: 'Triệu Bảo Trâm', photo: 'mirror' },
  { name: 'Phạm Ngọc Trâm', photo: 'red-bow' },
  { name: 'Nguyễn Hữu Trí', photo: 'garden' },
  { name: 'Lành Phúc Trọng', photo: 'cafe' },
  { name: 'Nguyễn Thảo Trâm', photo: 'closeup' }
];
const teamAlbum = [...teamMembers.slice(0, 3), teamLeader, ...teamMembers.slice(3)];

const studentStories = [
  { name: 'Vũ Huy Long', photo: 'vu-huy-long', quote: 'Trước đây mỗi lần cần tổng hợp hoạt động, mình phải tìm lại ảnh trong điện thoại rồi dò xem giấy chứng nhận nằm ở thư mục nào. Nếu ghi ngay sau khi tham gia, đến cuối kỳ chỉ cần mở hồ sơ ra kiểm tra phần còn thiếu. Cảm giác chủ động hơn nhiều.' },
  { name: 'Phạm Huyền Trang', photo: 'pham-huyen-trang', quote: 'Mình hay nhầm hoạt động này thuộc A1 hay A2, nên nhìn bốn nhóm tiêu chí đặt cạnh nhau khá dễ hiểu. Phần tiến độ không thay mình quyết định hồ sơ đã đạt hay chưa, nhưng giúp mình biết tuần này nên bổ sung nhóm nào trước.' },
  { name: 'Nguyễn Khánh Hà', photo: 'nguyen-khanh-ha', quote: 'Thứ mình cần nhất là một chỗ để ghi lại tên hoạt động, ngày tham gia và hạn nộp. Có những việc rất nhỏ, để vài tuần là quên. Nhìn danh sách theo thứ tự khiến việc chuẩn bị hồ sơ bớt rối hơn hẳn.' },
  { name: 'Khúc Phương Linh', photo: 'khuc-phuong-linh', quote: 'Mình thích việc có thể thử ghi vài minh chứng trước khi tạo tài khoản. Khi thấy cách sắp xếp hợp với mình rồi mới đăng ký để lưu lại. Cách đó thoải mái hơn, nhất là với người mới nghe tới A1–A4 lần đầu.' },
  { name: 'Đỗ Thu An', photo: 'do-thu-an', quote: 'Phần thực tập thường là điều mình để sát hạn mới nghĩ tới. Thấy A4 đứng cùng các nhóm còn lại như một mốc riêng giúp mình nhớ rằng phải chuẩn bị số ngày làm việc từ sớm, thay vì chỉ chăm chăm gom giấy chứng nhận.' }
];

const featureItems = [
  {
    code: '01', label: 'Gắn tệp', title: 'Gắn tệp minh chứng',
    icon: 'M20 11 11 20a5.7 5.7 0 0 1-8-8l9-9a4 4 0 0 1 5.7 5.7l-9 9a2.2 2.2 0 0 1-3.1-3.1L14 6.2',
    description: 'Lưu PDF hoặc ảnh cùng hoạt động sau khi đăng nhập.',
    previewTitle: 'Mỗi hoạt động có tệp đi kèm.',
    previewText: 'Mở lại giấy chứng nhận hay ảnh ngay trong tủ minh chứng.',
    mock: `<div class="mock-files"><div><span class="mock-file-icon">PDF</span><span><strong>Chứng nhận hội thảo</strong><small>A1 · Kỹ năng bổ trợ</small></span><i>✓</i></div><div><img class="mock-file-icon" src="/assets/club-day.jpg" alt="" width="48" height="48" loading="lazy"><span><strong>Ảnh tham gia câu lạc bộ</strong><small>A2 · Hoạt động ngoại khóa</small></span><i>✓</i></div></div>`
  },
  {
    code: '02', label: 'Tiến độ', title: 'Theo dõi A1–A4',
    icon: 'M4 20V10m8 10V4m8 16v-7',
    description: 'Cập nhật tiến độ khi đánh dấu hoàn thành.',
    previewTitle: 'Tiến độ của bốn nhóm.',
    previewText: 'A1–A3 tính theo số minh chứng. A4 tính theo số ngày thực tập.',
    mock: `<div class="mock-progress"><div data-criterion="A1"><span>A1 <small>Kỹ năng</small></span><strong>03 / 04</strong><i><b style="width:75%"></b></i></div><div data-criterion="A2"><span>A2 <small>Ngoại khóa</small></span><strong>02 / 04</strong><i><b style="width:50%"></b></i></div><div data-criterion="A3"><span>A3 <small>Nghiên cứu</small></span><strong>01 / 02</strong><i><b style="width:50%"></b></i></div><div data-criterion="A4"><span>A4 <small>Thực tập</small></span><strong>12 / 30</strong><i><b style="width:40%"></b></i></div></div>`
  },
  {
    code: '03', label: 'Thời hạn', title: 'Xem hạn sắp tới',
    icon: 'M5 5h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2Zm2-3v6m10-6v6M3 11h18m-14 5h3',
    description: 'Ưu tiên những việc cần làm trong bảy ngày tới.',
    previewTitle: 'Việc gần hạn lên trước.',
    previewText: 'Những mục chưa hoàn thành được xếp theo hạn gần nhất.',
    mock: `<div class="mock-deadlines"><div><time><strong>18</strong><small>THÁNG 9</small></time><span><strong>Bổ sung giấy chứng nhận</strong><small>A1 · Còn 5 ngày</small></span><em>GẦN HẠN</em></div><div><time><strong>20</strong><small>THÁNG 9</small></time><span><strong>Ảnh hoạt động câu lạc bộ</strong><small>A2 · Còn 7 ngày</small></span></div></div>`
  },
  {
    code: '04', label: 'Tra cứu', title: 'Tìm và lọc minh chứng',
    icon: 'M18 10.5A7.5 7.5 0 1 1 3 10.5a7.5 7.5 0 1 1 15 0Zm-2.2 5.3L21 21',
    description: 'Tra theo tên hoạt động, đơn vị, tiêu chí hoặc trạng thái.',
    previewTitle: 'Tìm lại một hoạt động.',
    previewText: 'Ví dụ, tìm “hội thảo” và lọc riêng nhóm A1.',
    mock: `<div class="mock-search"><div class="mock-search-field"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M18 10.5A7.5 7.5 0 1 1 3 10.5a7.5 7.5 0 1 1 15 0Zm-2.2 5.3L21 21"/></svg> hội thảo</div><div class="mock-search-filter">A1 <span>⌄</span></div></div><div class="mock-results"><div><span>01</span><strong>Hội thảo kỹ năng học thuật</strong><small>A1</small></div><div><span>02</span><strong>Hội thảo phương pháp nghiên cứu</strong><small>A1</small></div></div>`
  },
  {
    code: '05', label: 'Còn thiếu', title: 'Xem phần cần bổ sung',
    icon: 'M3 6l1.7 1.7L8 4.3M3 13l1.7 1.7L8 11.3M4 20h3M12 6h9m-9 7h9m-9 7h9',
    description: 'Biết còn thiếu bao nhiêu mục hoặc ngày thực tập.',
    previewTitle: 'Bước tiếp theo của bạn.',
    previewText: 'Chọn một nhóm trong hồ sơ để thêm minh chứng cho nhóm đó.',
    mock: `<div class="mock-gaps"><div data-criterion="A1"><span class="group-code">A1</span><strong>Còn 1 minh chứng</strong><i aria-hidden="true">+</i></div><div data-criterion="A2"><span class="group-code">A2</span><strong>Còn 2 minh chứng</strong><i aria-hidden="true">+</i></div><div data-criterion="A3"><span class="group-code">A3</span><strong>Còn 1 minh chứng</strong><i aria-hidden="true">+</i></div><div data-criterion="A4"><span class="group-code">A4</span><strong>Còn 18 ngày làm việc</strong><i aria-hidden="true">+</i></div></div>`
  },
  {
    code: '06', label: 'Xuất CSV', title: 'Xuất danh sách CSV',
    icon: 'M12 3v12m-5-5 5 5 5-5M3 15v4a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-4',
    description: 'Tải bảng hoạt động từ tài khoản để rà soát trước khi nộp.',
    previewTitle: 'Danh sách để đối chiếu.',
    previewText: 'Mở tệp CSV trong Excel hoặc Google Sheets để rà soát từng mục.',
    mock: `<div class="mock-export"><div class="mock-export-head"><span>TIÊU CHÍ</span><span>HOẠT ĐỘNG</span><span>TRẠNG THÁI</span></div><div><span>A1</span><strong>Hội thảo kỹ năng học thuật</strong><small>Đã ghi</small></div><div><span>A2</span><strong>Hoạt động câu lạc bộ</strong><small>Đã ghi</small></div><div><span>A4</span><strong>Thực tập tại đơn vị</strong><small>Đang theo dõi</small></div></div>`
  }
];

document.querySelector('#app').innerHTML = `
  <header class="site-header">
    <div class="shell nav-wrap">
      <a class="brand" href="#top" aria-label="UfoliGo, về đầu trang"><img src="/assets/ufoligo-logo.png" alt="UfoliGo" width="1280" height="427"></a>
      <nav class="desktop-nav" aria-label="Điều hướng chính">${navLinks}</nav>
      <div class="header-account"><a class="header-login" href="#dang-nhap">Đăng nhập</a><a class="header-cta" href="#dang-ky">Đăng ký</a></div>
      <button class="menu-toggle" type="button" aria-expanded="false" aria-controls="mobile-nav" aria-label="Mở menu"><span></span><span></span></button>
    </div>
    <nav id="mobile-nav" class="mobile-nav" aria-label="Điều hướng di động" hidden>
      ${navLinks}<a href="#khao-sat">Khảo sát</a><a href="#thanh-vien">Nhóm thực hiện</a>
      <a href="#dang-ky">Đăng ký</a><a href="#dang-nhap">Đăng nhập</a>
    </nav>
  </header>
  <main id="main">
    <section class="hero shell" id="gioi-thieu" aria-labelledby="hero-heading">
      <div class="hero-copy">
        <p class="eyebrow">
          <svg viewBox="0 0 26 26" fill="currentColor" aria-hidden="true"><path d="M10 2Q11 12 20 13Q11 14 10 24Q9 14 0 13Q9 12 10 2ZM21 0Q21 5 26 5Q21 6 21 11Q20 6 16 5Q20 5 21 0Z"/></svg>
          Hồ sơ năng lực sinh viên ULIS
        </p>
        <h1 id="hero-heading">Đi học, đi xa.<br><em>Giữ lại <span>dấu ấn.<svg viewBox="0 0 246 24" preserveAspectRatio="none" aria-hidden="true"><path d="M4 19Q94 -4 239 12Q175 6 65 20" fill="none" stroke="currentColor" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/></svg></span></em></h1>
        <p class="hero-lead">Từ buổi hội thảo đầu tiên đến kỳ thực tập cuối khóa, UfoliGo giúp bạn lưu minh chứng hoạt động và theo dõi tiến độ hồ sơ <span class="nowrap">A1–A4.</span></p>
        <div class="hero-actions"><a class="button button-dark" href="#trai-nghiem">Dùng thử ngay</a><a class="text-link" href="#tieu-chi">Xem tiêu chí A1–A4</a></div>
      </div>
      <div class="hero-album" role="group" aria-label="Album hoạt động và tiến độ mẫu A1–A4"></div>
    </section>

    <section class="benefits" id="loi-ich" aria-labelledby="benefits-heading">
      <div class="shell">
        <h2 id="benefits-heading" class="sr-only">UfoliGo mang lại những gì?</h2>
        <ul class="benefits-list">
          <li>
            <svg viewBox="0 0 56 56" aria-hidden="true">
              <path d="M5 43V13q0-4 4-4h12l6 6h19q4 0 4 4v22" fill="#998ce2"/>
              <path d="m11 32 4-18 27 5-2 14" fill="#fff"/>
              <path d="m5 43 4-19q.5-3 4-3h37q4 0 3 5l-4 18q-.5 3-4 3H9q-4 0-4-4Z" fill="#c8baff"/>
              <path d="M23 33h14m-15 5h9"/>
            </svg>
            <div><h3>Lưu gọn minh chứng</h3><p>Giữ ảnh, chứng nhận và thông tin hoạt động cùng một nơi.</p></div>
          </li>
          <li>
            <svg viewBox="0 0 56 56" aria-hidden="true">
              <circle cx="27" cy="29" r="22" fill="#ace6de"/><circle cx="27" cy="29" r="13" fill="#33366e"/>
              <path d="M30 4a22 22 0 0 1 22 22h-9a13 13 0 0 0-13-13Z" fill="#fff"/>
              <path d="m21 29 4 4 8-8" stroke="#ace6de" stroke-width="3"/>
            </svg>
            <div><h3>Theo dõi tiến độ</h3><p>Biết từng nhóm A1–A4 còn thiếu gì và việc nào sắp đến hạn.</p></div>
          </li>
          <li>
            <svg viewBox="0 0 56 56" aria-hidden="true">
              <rect x="9" y="8" width="37" height="43" rx="5" fill="#ffda81"/><rect x="14" y="13" width="27" height="33" rx="2" fill="#fffdf8"/>
              <path d="M20 15v-5q0-3 4-3a4 4 0 0 1 8 0q4 0 4 3v5Z" fill="#ffda81"/>
              <path d="m18 23 2 2 4-4m4 2h8m-18 9 2 2 4-4m4 2h8m-18 8h13"/>
            </svg>
            <div><h3>Rà soát trước khi nộp</h3><p>Lọc hoạt động và xuất danh sách để đối chiếu với yêu cầu của trường.</p></div>
          </li>
        </ul>
      </div>
    </section>

    <section class="about section-pad" id="ve-chung-toi" aria-labelledby="about-heading">
      <div class="shell about-grid">
        <div class="about-intro">
          <p class="eyebrow"><span class="eyebrow-line"></span> Nhóm 127 · ULIS</p>
          <h2 id="about-heading">Về <em>chúng tôi.</em></h2>
          <p class="about-lead">Bảy thành viên Nhóm 127 cùng xây dựng UfoliGo trong học phần Công nghệ thông tin và truyền thông. Tụi mình muốn giúp sinh viên ULIS theo dõi hồ sơ năng lực ngay từ năm nhất.</p>
        </div>
        <div class="about-video">
          <video id="about-film" muted playsinline preload="none" width="1920" height="1080"
                 aria-label="Giới thiệu dự án UfoliGo của Nhóm 127" poster="/assets/ufoligo-poster.jpg" src="/assets/ufoligo.mp4">
            <a href="/assets/ufoligo.mp4">Xem video giới thiệu UfoliGo</a>
          </video>
          <button class="about-play" type="button" aria-controls="about-film" aria-label="Phát video giới thiệu UfoliGo, 30 giây">
            <span>
              <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 4.5a1 1 0 0 1 1.5-.87l13 7.5a1 1 0 0 1 0 1.74l-13 7.5A1 1 0 0 1 7 19.5Z"/></svg>
              Phát video <small>0:30</small>
            </span>
          </button>
          <a class="about-fallback" href="/assets/ufoligo.mp4" hidden>Mở video UfoliGo trực tiếp</a>
        </div>
        <div class="about-points">
          <article><span aria-hidden="true">01</span><div><h3>Sứ mệnh</h3><p>Giúp bạn lưu giữ từng dấu mốc thời sinh viên, từ tấm ảnh đầu tiên ở câu lạc bộ đến giấy xác nhận thực tập.</p></div></article>
          <article><span aria-hidden="true">02</span><div><h3>Mục tiêu</h3><p>Với mỗi tiêu chí A1–A4, bạn biết mình đã có minh chứng nào, còn thiếu gì và khi nào cần bổ sung.</p></div></article>
          <a class="about-team" href="#thanh-vien">
            <span class="about-faces" aria-hidden="true">
              ${[teamLeader, ...teamMembers].map(({ photo }) => `<span><img class="portrait-${photo}" src="/assets/team/${photo}.webp" alt="" loading="lazy" decoding="async"></span>`).join('')}
            </span>
            Gặp gỡ Nhóm 127 <span aria-hidden="true">↓</span>
          </a>
        </div>
      </div>
    </section>

    <section class="experience section-pad" id="trai-nghiem" aria-labelledby="experience-heading">
      <div class="shell"><div class="section-intro experience-intro"><div><h2 id="experience-heading">Hồ sơ <em>của bạn.</em></h2></div><p>Thêm hoạt động và đánh dấu hoàn thành để xem tiến độ. Bạn có thể thử ngay mà chưa cần tài khoản.</p></div><span id="dang-ky" class="auth-anchor" aria-hidden="true"></span><span id="dang-nhap" class="auth-anchor" aria-hidden="true"></span><div id="portal"></div></div>
    </section>

    <section class="signal" id="van-de" aria-labelledby="problem-heading">
      <div class="shell signal-grid">
        <div><p class="eyebrow light"><span class="eyebrow-line"></span> Điểm khởi đầu</p><h2 id="problem-heading">Nỗ lực có thật.<br><em>Minh chứng ở đâu?</em></h2></div>
        <div class="signal-right"><p>Giấy chứng nhận nằm trong thư mục cũ. Ảnh hoạt động trôi trong tin nhắn. Đến hạn nộp, nhiều sinh viên phải dựng lại cả một hành trình từ những mảnh rời.</p><p class="signal-source">Khảo sát của nhóm dự án với 81 sinh viên ULIS, 2026.</p></div>
      </div>
    </section>

    <section class="survey section-pad" id="khao-sat" aria-labelledby="survey-heading">
      <div class="section-photo" aria-hidden="true">
        <div class="section-photo-frame">
          <img src="/assets/study-desk-background.webp" width="1536" height="1024" alt="" loading="lazy" decoding="async">
        </div>
      </div>
      <div class="shell"><div class="section-intro survey-intro"><div><p class="eyebrow"><span class="eyebrow-line"></span> Khảo sát sinh viên ULIS</p><h2 id="survey-heading">81 bạn đã nói gì?</h2></div><p>Tìm lại và phân loại minh chứng là hai khó khăn nhiều sinh viên ULIS gặp phải.</p></div>
        <div class="survey-facts" aria-label="Ba khó khăn nổi bật"><div><strong>58<span>%</span></strong><p>Khó xác định hoạt động thuộc nhóm A1–A4 nào</p></div><div><strong>49,4<span>%</span></strong><p>Lưu trên Drive hoặc OneDrive nhưng chưa phân loại rõ</p></div><div><strong>44,4<span>%</span></strong><p>Từng mất hoặc không tìm thấy minh chứng khi cần</p></div></div>
        <div class="survey-demand"><div><span class="workspace-kicker">NHU CẦU ĐƯỢC CHỌN NHIỀU</span><h3>Sinh viên muốn một công cụ giúp mình đi tiếp.</h3><p>Các tỷ lệ dưới đây là lựa chọn trong khảo sát, không phải mức hoàn thành của sản phẩm hiện tại.</p></div><div class="survey-bars"><div><span>Tổng hợp thông tin hoạt động, khóa học và hội thảo</span><strong>76,5%</strong><i style="--bar:76.5%"></i></div><div><span>Theo dõi tiến độ hồ sơ thực tập</span><strong>65,4%</strong><i style="--bar:65.4%"></i></div><div><span>Quản lý và phân loại minh chứng</span><strong>61,7%</strong><i style="--bar:61.7%"></i></div></div></div>
      </div>
    </section>

    <section class="framework section-pad" id="tieu-chi" aria-labelledby="criteria-heading">
      <div class="shell">
        <div class="section-intro"><div><p class="eyebrow"><span class="eyebrow-line"></span> Khung hồ sơ</p><h2 id="criteria-heading">Bốn nhóm <em>tiêu chí.</em></h2></div><p>Xem hoạt động của bạn thuộc nhóm nào và mỗi nhóm cần tối thiểu bao nhiêu minh chứng hoặc ngày thực tập.</p></div>
        <div class="criteria-list">${criteria.map(c => `<article class="criterion" data-criterion="${c.id}"><div class="criterion-code">${c.id}</div><div class="criterion-main"><h3>${c.title}</h3><p>${c.detail}</p></div><div class="criterion-target"><strong>${c.number}</strong><span>${c.unit}</span></div></article>`).join('')}</div>
        <div class="criteria-note"><span class="note-symbol">!</span><p><strong>A4 là điều kiện tiên quyết.</strong> Theo tài liệu khảo sát của dự án, nếu A4 bằng 0, điểm tích lũy A1–A3 không được tính. Hãy đối chiếu quy định chính thức khi chuẩn bị nộp hồ sơ.</p></div>
        <div class="bonus"><div><p class="eyebrow"><span class="eyebrow-line"></span> Điểm B</p><h3>Đi xa hơn<br>mức yêu cầu.</h3><p>Nhóm điểm thưởng B1–B4 có tổng tối đa 30 điểm theo tài liệu dự án.</p></div><div class="bonus-list">${bonuses.map(([id,score,detail]) => `<div><span>${id}</span><p>${detail}</p><strong>${score}</strong></div>`).join('')}</div></div>
      </div>
    </section>

    <section class="features section-pad" id="tinh-nang" aria-labelledby="features-heading">
      <div class="shell">
        <div class="section-intro">
          <div><p class="eyebrow"><span class="eyebrow-line"></span> Tính năng</p><h2 id="features-heading">Khám phá <em>UfoliGo.</em></h2></div>
          <p>Chọn một tính năng để xem ví dụ. Bạn có thể dùng thử trước khi đăng nhập.</p>
        </div>
        <div class="feature-showcase">
          <div class="features-list" role="tablist" aria-label="Chọn tính năng xem trước">
            ${featureItems.map((item, index) => `
              <button class="feature-tab" type="button" id="feature-tab-${item.code}" role="tab"
                aria-controls="feature-panel-${item.code}" aria-selected="${index === 0}" tabindex="${index === 0 ? '0' : '-1'}">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${item.icon}"/></svg>
                <span class="feature-tab-copy">
                  <strong>${item.title}</strong><small>${item.label}</small>
                  <span>${item.description}</span>
                </span>
                <span class="feature-tab-arrow" aria-hidden="true">→</span>
              </button>`).join('')}
          </div>
          <div class="feature-stage">
            <div class="feature-stage-top">
              <span>Dữ liệu mẫu</span>
              <span class="feature-stage-count" aria-hidden="true">01 / ${String(featureItems.length).padStart(2, '0')}</span>
            </div>
            ${featureItems.map((item, index) => `
              <div class="feature-scene" id="feature-panel-${item.code}" role="tabpanel"
                aria-labelledby="feature-tab-${item.code}" tabindex="0" ${index === 0 ? '' : 'hidden'}>
                <h3>${item.previewTitle}</h3>
                <p>${item.previewText}</p>
                ${item.mock}
              </div>`).join('')}
            <a class="features-link" href="#trai-nghiem">Dùng thử hồ sơ <span aria-hidden="true">↗</span></a>
          </div>
        </div>
      </div>
    </section>

    <section class="faq-section section-pad" id="hoi-dap" aria-labelledby="faq-heading">
      <div class="faq shell"><div class="faq-heading"><p class="eyebrow"><span class="eyebrow-line"></span> Hỏi đáp</p><h2 id="faq-heading">Câu hỏi<br><em>thường gặp.</em></h2></div><div class="faq-list"><details><summary>Tiến độ A1–A4 được tính như thế nào?</summary><p>Trang đếm các minh chứng bạn đã tự đánh dấu hoàn thành. A1 và A2 cần tối thiểu 4 minh chứng mỗi nhóm, A3 cần 2 minh chứng và A4 cần 30 ngày làm việc theo tài liệu dự án. Đây là công cụ tự theo dõi, không phải kết quả xét duyệt.</p></details><details><summary>Tệp minh chứng nào được hỗ trợ?</summary><p>Bạn có thể gắn PDF, JPG, PNG hoặc WebP, tối đa 10 MB mỗi tệp. Tệp chỉ mở được khi đăng nhập đúng tài khoản sở hữu.</p></details><details><summary>Thoát ra rồi đăng nhập lại có mất hồ sơ không?</summary><p>Không, nếu máy chủ và thư mục dữ liệu của dự án còn hoạt động. Hồ sơ và tệp được lưu theo tài khoản trên máy chủ, không phụ thuộc vào bộ nhớ trình duyệt.</p></details><details><summary>Đây có phải hồ sơ đã được ULIS duyệt?</summary><p>Chưa. UfoliGo giúp bạn tự hệ thống hóa và rà soát. Bạn vẫn cần đối chiếu quy định, phiếu chấm và yêu cầu nộp hồ sơ chính thức của nhà trường.</p></details></div></div>
    </section>

    <section class="voices section-pad" id="phan-hoi" aria-labelledby="voices-heading">
      <div class="shell">
        <div class="section-intro">
          <div><p class="eyebrow"><span class="eyebrow-line"></span> Góc sinh viên</p><h2 id="voices-heading">Nhẹ đầu hơn<br><em>mỗi kỳ nộp hồ sơ.</em></h2></div>
          <p>Cùng nghe năm sinh viên ULIS chia sẻ cách lưu minh chứng và theo dõi tiến độ. <a href="#danh-gia">Xem thêm đánh giá</a></p>
        </div>
        <div class="voice-carousel" role="group" aria-label="Lời chia sẻ của sinh viên">
          <div class="voice-controls">
            <span class="voice-position" aria-hidden="true"><b>01</b> / ${String(studentStories.length).padStart(2, '0')}</span>
            <div class="voice-progress" aria-hidden="true">
              ${studentStories.map(() => '<span></span>').join('')}
            </div>
            <button class="voice-toggle" type="button" aria-controls="voice-track" aria-label="Tạm dừng tự chuyển">
              <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path class="voice-pause" d="M5 4h5v16H5zm9 0h5v16h-5z"/>
                <path class="voice-play" d="M6 3l15 9-15 9z"/>
              </svg>
            </button>
            <span class="sr-only" role="status"></span>
          </div>
          <button class="voice-step" type="button" data-voice-step="-1" aria-controls="voice-track" aria-label="Lời chia sẻ trước">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 12H4m7-7-7 7 7 7"/></svg>
          </button>
          <button class="voice-step" type="button" data-voice-step="1" aria-controls="voice-track" aria-label="Lời chia sẻ tiếp theo">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h16m-7-7 7 7-7 7"/></svg>
          </button>
          <div class="voice-grid" id="voice-track" role="region" tabindex="0" aria-label="Dùng phím mũi tên trái hoặc phải để chuyển lời chia sẻ">
            ${studentStories.map(({ name, photo, quote }) => `
              <article class="voice-card">
                <span class="voice-mark" aria-hidden="true">“</span>
                <blockquote>${quote}</blockquote>
                <div class="voice-stamp" aria-hidden="true">
                  <img src="/assets/campus-evening.jpg" alt="" width="1774" height="887" loading="lazy">
                  <svg viewBox="0 0 100 58" fill="none" stroke="currentColor" stroke-width="1.6">
                    <circle cx="72" cy="29" r="25"/><circle cx="72" cy="29" r="20"/>
                    <path d="M72 17q1 11 11 12-10 1-11 12-1-11-11-12 10-1 11-12Z" fill="currentColor"/>
                    <path d="M1 21c16-13 27 13 47 0M1 29c16-13 27 13 46 0M1 37c16-13 27 13 47 0"/>
                  </svg>
                </div>
                <div class="voice-person">
                  <span class="voice-avatar">
                    <img class="portrait-${photo}" src="/assets/students/${photo}.jpg" alt="" loading="lazy" decoding="async">
                  </span>
                  <strong>${name} <span>Sinh viên ULIS</span></strong>
                </div>
              </article>`).join('')}
          </div>
        </div>
      </div>
    </section>
    <section class="review-section section-pad" id="danh-gia" aria-labelledby="review-heading">
      <div class="section-photo" aria-hidden="true">
        <div class="section-photo-frame">
          <img src="/assets/review-noticeboard.webp" width="1536" height="1024" alt="" loading="lazy" decoding="async">
        </div>
      </div>
      <div class="shell review-grid">
        <div class="review-intro"><p class="eyebrow"><span class="eyebrow-line"></span> Đánh giá của bạn</p><h2 id="review-heading">Bạn thấy UfoliGo<br><em>thế nào?</em></h2><p>Một nhận xét ngắn giúp nhóm biết phần nào hữu ích và phần nào cần sửa.</p></div>
        <div id="review-app" class="review-panel"><p class="review-loading">Đang mở phần đánh giá…</p></div>
      </div>
      <div class="shell review-public"><div class="review-public-head"><span>NHẬN XÉT ĐÃ GỬI</span><p>Đánh giá từ các tài khoản UfoliGo.</p></div><div id="review-list" class="review-list" aria-live="polite"></div></div>
    </section>
    <section class="team" id="thanh-vien" aria-labelledby="team-heading">
      <div class="shell">
        <div class="team-top">
          <p class="eyebrow"><span class="eyebrow-line"></span> Nhóm 127 <span class="eyebrow-line"></span></p>
          <h2 id="team-heading">Những người <em>đứng sau UfoliGo.</em></h2>
        </div>
        <ul class="team-album" role="list">
          ${teamAlbum.map(({ name, photo, role }, i) => `
            <li class="team-card${role ? ' team-leader' : ''}" style="--index:${i}">
              <button type="button" class="team-print" aria-haspopup="dialog" aria-label="Xem ảnh ${name}${role ? ' · ' + role : ''}">
                <span class="team-photo"><img class="portrait-${photo}" src="/assets/team/${photo}.webp" alt="" loading="lazy" decoding="async"></span>
                ${role ? `
                  <span class="leader-badge">
                    <svg viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">
                      <path d="m3 6 5 5 4-8 4 8 5-5-2 11H5L3 6Zm3 15h12"/>
                    </svg>
                    ${role}
                  </span>
                  <svg class="leader-stars" viewBox="0 0 74 80" aria-hidden="true">
                    <path d="M31 15Q33 40 55 44Q33 47 31 73Q28 47 6 44Q28 40 31 15Z" fill="#ffdc72" stroke="#544092" stroke-width="3" stroke-linejoin="round"/>
                    <path d="M59 1Q60 15 73 17Q60 19 59 34Q57 19 45 17Q57 15 59 1Z" fill="#7967c3"/>
                  </svg>` : ''}
                <span class="team-name">${name}</span>
              </button>
            </li>`).join('')}
        </ul>
      </div>
    </section>
    <section class="closing" aria-labelledby="closing-heading">
      <img class="campus-panorama" src="/assets/campus-evening.jpg" width="1774" height="887" alt="" loading="lazy" decoding="async">
      <div class="shell closing-grid">
        <div class="closing-copy">
          <p class="closing-kicker">UFOLIGO / BẮT ĐẦU TỪ HÔM NAY</p>
          <h2 id="closing-heading">Để ngày cuối kỳ<br><em>nhẹ hơn một chút.</em></h2>
          <p>Ghi lại một hoạt động nhỏ hôm nay. Khi cần nhìn lại, mọi dấu ấn đã ở đúng chỗ.</p>
          <div class="closing-actions">
            <a class="closing-primary" href="#trai-nghiem">Dùng thử hồ sơ <span aria-hidden="true">↗</span></a>
            <a class="closing-secondary" href="#dang-ky">Tạo tài khoản để lưu</a>
          </div>
        </div>
        <div class="closing-art" aria-hidden="true">
          <div class="closing-orbit closing-orbit-outer"></div>
          <div class="closing-orbit closing-orbit-inner"></div>
          <div class="closing-core"><span>U</span><small>MỘT HỒ SƠ<br>BỐN CỘT MỐC</small></div>
          <div class="closing-satellites">
            <span class="orbit-node node-a1">A1</span>
            <span class="orbit-node node-a2">A2</span>
            <span class="orbit-node node-a3">A3</span>
            <span class="orbit-node node-a4">A4</span>
          </div>
          <span class="orbit-spark spark-one">✦</span>
          <span class="orbit-spark spark-two">✦</span>
        </div>
      </div>
    </section>
  </main>
  <footer class="footer" id="lien-he"><div class="shell footer-top"><div class="footer-identity"><img class="footer-logo" src="/assets/ufoligo-logo.png" alt="UfoliGo"><p>Một nơi gọn gàng cho hành trình của bạn.</p></div><div class="footer-contact"><span>LIÊN HỆ NHÓM</span>
    <a href="mailto:callmevtruynh@gmail.com"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m4 7 8 6 8-6"/></svg>callmevtruynh@gmail.com</a>
    <a href="tel:+84335902966"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M21.5 16.7v3a2 2 0 0 1-2.2 2A19.8 19.8 0 0 1 2.3 4.7a2 2 0 0 1 2-2.2h3a2 2 0 0 1 2 1.7c.1.9.4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8.3 10a16 16 0 0 0 5.7 5.7l1.2-1.2a2 2 0 0 1 2.1-.5c.9.3 1.9.6 2.8.7a2 2 0 0 1 1.4 2Z"/></svg>0335 902 966</a>
    <a href="https://www.facebook.com/share/1EGnkZcdJr/" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false"><path d="M13.5 21v-7.4H16l.4-3h-2.9V8.7c0-.9.3-1.5 1.5-1.5h1.5V4.5c-.3 0-1.2-.1-2.3-.1-2.4 0-4 1.5-4 4.2v2H7.5v3h2.7V21z"/></svg>Facebook</a></div><div class="footer-nav"><span>KHÁM PHÁ</span><a href="#tieu-chi">Tiêu chí A1–A4</a><a href="#phan-hoi">Góc sinh viên</a><a href="#thanh-vien">Nhóm thực hiện</a></div></div><div class="shell footer-bottom"><span>© 2026 UfoliGo · Nhóm 127 · ULIS</span><a href="#top">Lên đầu trang ↑</a></div></footer>
  <dialog class="photo-viewer" aria-labelledby="photo-viewer-name">
    <button type="button" data-close aria-label="Đóng ảnh" autofocus>×</button>
    <img alt="">
    <div class="viewer-controls">
      <button type="button" data-step="-1" aria-label="Ảnh trước">←</button>
      <p id="photo-viewer-name" aria-live="polite"></p>
      <button type="button" data-step="1" aria-label="Ảnh tiếp theo">→</button>
    </div>
  </dialog>
  <dialog id="evidence-dialog" class="evidence-dialog" aria-labelledby="dialog-heading"></dialog>
`;

initAlbum(criteria);

const menuButton = document.querySelector('.menu-toggle');
const mobileNav = document.querySelector('#mobile-nav');
const smallScreen = matchMedia('(max-width: 1100px)');

function setMenu(open) {
  menuButton.setAttribute('aria-expanded', String(open));
  menuButton.setAttribute('aria-label', open ? 'Đóng menu' : 'Mở menu');
  mobileNav.hidden = !open;
  if (open) mobileNav.scrollTop = 0;
}

menuButton.addEventListener('click', () => setMenu(mobileNav.hidden));
smallScreen.addEventListener('change', () => setMenu(false));
document.addEventListener('click', event => {
  if (!mobileNav.hidden && !menuButton.contains(event.target)) setMenu(false);
});
document.addEventListener('focusin', event => {
  if (!mobileNav.hidden && !mobileNav.contains(event.target) && !menuButton.contains(event.target)) setMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && !mobileNav.hidden) {
    setMenu(false);
    menuButton.focus();
  }
});

// Mark the section just below the sticky header, even when it is much taller than the viewport.
if ('IntersectionObserver' in window) {
  const links = document.querySelectorAll('.site-header nav a');
  const sections = document.querySelectorAll('main > section');
  let sectionObserver;
  function observeSections() {
    sectionObserver?.disconnect();
    const line = Math.min(innerHeight - 1, document.querySelector('.site-header').offsetHeight + 54);
    sectionObserver = new IntersectionObserver(entries => {
      const active = entries.find(entry => entry.isIntersecting);
      if (!active) return;
      for (const link of links) {
        if (link.hash === '#' + active.target.id) link.setAttribute('aria-current', 'location');
        else link.removeAttribute('aria-current');
      }
    }, { rootMargin: `-${line}px 0px ${line + 1 - innerHeight}px 0px` });
    sections.forEach(section => sectionObserver.observe(section));
  }
  observeSections();
  window.addEventListener('resize', observeSections);
}

const featureTabs = [...document.querySelectorAll('.feature-tab')];
const stackedFeatures = matchMedia('(max-width: 960px)');
function setTabOrientation() {
  document.querySelector('.features-list').setAttribute('aria-orientation', stackedFeatures.matches ? 'horizontal' : 'vertical');
}
setTabOrientation();
stackedFeatures.addEventListener('change', setTabOrientation);
const featureScenes = [...document.querySelectorAll('.feature-scene')];
const featureCount = document.querySelector('.feature-stage-count');
function selectFeature(index, moveFocus = false) {
  featureTabs.forEach((tab, tabIndex) => {
    const selected = tabIndex === index;
    tab.setAttribute('aria-selected', String(selected));
    tab.tabIndex = selected ? 0 : -1;
    featureScenes[tabIndex].hidden = !selected;
  });
  featureCount.textContent = `${featureItems[index].code} / ${String(featureItems.length).padStart(2, '0')}`;
  if (moveFocus) featureTabs[index].focus();
}
featureTabs.forEach((tab, index) => {
  tab.addEventListener('click', () => selectFeature(index));
  tab.addEventListener('keydown', event => {
    // The index wraps to two rows of three on narrow screens.
    const rowStep = stackedFeatures.matches ? 3 : 1;
    const keys = { ArrowDown: rowStep, ArrowRight: 1, ArrowUp: -rowStep, ArrowLeft: -1 };
    let next = index;
    if (event.key in keys) next = (index + keys[event.key] + featureTabs.length) % featureTabs.length;
    else if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = featureTabs.length - 1;
    else return;
    event.preventDefault();
    selectFeature(next, true);
  });
});

initPortal(criteria);

const motionPreference = matchMedia('(prefers-reduced-motion: reduce)');
initVoices(document.querySelector('.voice-carousel'), motionPreference);

function initAboutFilm() {
  const film = document.querySelector('#about-film');
  const button = document.querySelector('.about-play');
  let inView = false;
  let shouldAutoplay = true;

  function play(manual) {
    shouldAutoplay = false;
    button.hidden = true;
    film.controls = true;
    if (manual) {
      film.muted = false;
      film.focus({ preventScroll: true });
    }
    film.play().catch(error => {
      if (error.name === 'AbortError') return;
      if (!manual && error.name === 'NotAllowedError') {
        film.controls = false;
        button.hidden = false;
      } else {
        document.querySelector('.about-fallback').hidden = false;
      }
    });
  }

  button.addEventListener('click', () => play(true));
  if (!('IntersectionObserver' in window)) return;

  function syncPlayback() {
    if (!inView || document.hidden) {
      // Resume only when we paused the film, never after a manual pause or the end.
      if (!film.paused) {
        film.pause();
        shouldAutoplay = true;
      }
    } else if (shouldAutoplay && !motionPreference.matches) {
      play(false);
    }
  }

  const observer = new IntersectionObserver(entries => {
    for (const { intersectionRatio } of entries) {
      if (intersectionRatio >= .5) inView = true;
      else if (intersectionRatio < .1) inView = false;
      else if (film.preload === 'none' && !motionPreference.matches) film.preload = 'metadata';
    }
    syncPlayback();
  }, { threshold: [.1, .5] });
  observer.observe(film);
  document.addEventListener('visibilitychange', syncPlayback);
}
initAboutFilm();

const photoViewer = document.querySelector('.photo-viewer');
const portraits = [...document.querySelectorAll('.team-print')];
let portraitIndex = 0;

function showPortrait(index) {
  portraitIndex = (index + portraits.length) % portraits.length;
  const portrait = portraits[portraitIndex];
  const name = portrait.querySelector('.team-name').textContent;
  const role = portrait.querySelector('.leader-badge')?.textContent.trim();
  photoViewer.querySelector('img').src = portrait.querySelector('img').src;
  photoViewer.querySelector('p').textContent = role ? `${name} · ${role}` : name;
  if (!photoViewer.open) photoViewer.showModal();
}

portraits.forEach((button, index) => {
  button.addEventListener('click', () => showPortrait(index));
});
photoViewer.addEventListener('click', event => {
  const button = event.target.closest('button');
  if (event.target === photoViewer || button?.hasAttribute('data-close')) photoViewer.close();
  else if (button?.hasAttribute('data-step')) showPortrait(portraitIndex + Number(button.dataset.step));
});
photoViewer.addEventListener('keydown', event => {
  if (!['ArrowRight', 'ArrowLeft'].includes(event.key)) return;
  event.preventDefault();
  showPortrait(portraitIndex + (event.key === 'ArrowRight' ? 1 : -1));
});

// Keep the real percentage in the accessibility tree while the visual number counts up.
function countPercentage(el) {
  const original = el.firstChild;
  const label = original.textContent;
  const value = Number(label.replace(',', '.'));
  const count = document.createElement('b');
  count.setAttribute('aria-hidden', 'true');
  const readable = document.createElement('span');
  readable.className = 'sr-only';
  readable.textContent = label;
  original.replaceWith(readable, count);
  const start = performance.now();
  function tick(now) {
    const time = Math.min(1, Math.max(0, now - start) / 1050);
    if (time === 1 || motionPreference.matches) {
      readable.replaceWith(original);
      count.remove();
      return;
    }
    const current = value * (1 - (1 - time) ** 3);
    count.textContent = current.toFixed(label.includes(',') ? 1 : 0).replace('.', ',');
    requestAnimationFrame(tick);
  }
  tick(start);
}

if (!motionPreference.matches && 'IntersectionObserver' in window) {
  const observer = new IntersectionObserver(entries => {
    for (const { target, isIntersecting } of entries) {
      if (!isIntersecting) continue;
      if (target.matches('.survey-facts strong')) countPercentage(target);
      else target.classList.add('is-visible');
      observer.unobserve(target);
    }
  }, { threshold: .08 });
  const revealTargets = [
    '.section-intro', '.criterion', '.survey-bars > div', '.benefits-list li',
    '.about-points article', '.about-video', '.team-card',
    '.faq-heading', '.review-intro', '.team-top', '.closing-copy',
  ];
  document.querySelectorAll(revealTargets.join(', ')).forEach(el => {
    el.classList.add('reveal');
    observer.observe(el);
  });
  document.querySelectorAll('.survey-facts strong').forEach(el => observer.observe(el));
  motionPreference.addEventListener('change', () => {
    observer.disconnect();
    document.querySelectorAll('.reveal').forEach(el => el.classList.add('is-visible'));
  }, { once: true });
}
