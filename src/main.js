import { initPortal } from './portal.js';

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

document.querySelector('#app').innerHTML = `
  <header class="site-header" id="top">
    <div class="shell nav-wrap">
      <a class="brand" href="#top" aria-label="UfoliGo, về đầu trang"><span class="brand-icon" aria-hidden="true"><span></span><span></span><span></span><span></span></span><span>ufoli<span>go</span></span></a>
      <nav class="desktop-nav" aria-label="Điều hướng chính">
        <a href="#van-de">Vấn đề</a><a href="#khao-sat">Khảo sát</a><a href="#tieu-chi">Tiêu chí</a><a href="#tinh-nang">Tính năng</a><a href="#cach-dung">Cách dùng</a><a href="#hoi-dap">Hỏi đáp</a>
      </nav>
      <div class="header-account"><a class="header-login" href="#dang-nhap">Đăng nhập</a><a class="header-cta" href="#dang-ky">Đăng ký</a></div>
      <button class="menu-toggle" type="button" aria-expanded="false" aria-controls="mobile-nav" aria-label="Mở menu"><span></span><span></span></button>
    </div>
    <nav id="mobile-nav" class="mobile-nav" aria-label="Điều hướng di động" hidden><a href="#dang-ky">Đăng ký</a><a href="#dang-nhap">Đăng nhập</a><a href="#trai-nghiem">Hồ sơ</a><a href="#van-de">Vấn đề</a><a href="#khao-sat">Khảo sát</a><a href="#tieu-chi">Tiêu chí</a><a href="#tinh-nang">Tính năng</a><a href="#cach-dung">Cách dùng</a><a href="#loi-ich">Lợi ích</a><a href="#hoi-dap">Hỏi đáp</a></nav>
  </header>
  <main id="main">
    <section class="hero shell" aria-labelledby="hero-heading">
      <div class="hero-copy">
        <p class="eyebrow"><span class="eyebrow-line"></span> Dự án số hóa hồ sơ năng lực · ULIS</p>
        <h1 id="hero-heading">Mỗi dấu ấn<br>đều <em>có chỗ đứng.</em></h1>
        <p class="hero-lead">Từ hoạt động đầu tiên đến kỳ thực tập cuối khóa, UfoliGo giúp sinh viên hình dung một hồ sơ A1–A4 rõ ràng, có hệ thống và luôn trong tầm kiểm soát.</p>
        <div class="hero-actions"><a class="button button-dark" href="#dang-ky">Tạo tài khoản miễn phí</a><a class="text-link" href="#dang-nhap">Đã có tài khoản? Đăng nhập</a></div>
        <p class="hero-note">Đề xuất học phần Công nghệ thông tin và truyền thông · Nhóm 127</p>
      </div>
      <div class="hero-art" aria-label="Minh họa bốn nhóm tiêu chí A1 đến A4 trong một hồ sơ năng lực" role="img">
        <div class="art-top"><span>HỒ SƠ / 01</span><span>ULIS · 2026</span></div>
        <div class="art-title">Một hành trình.<br><i>Bốn cột mốc.</i></div>
        <div class="art-axis"><span>KHỞI ĐẦU</span><span>TÍCH LŨY</span><span>HOÀN THIỆN</span></div>
        <div class="art-rows">${criteria.map((c, i) => `<div class="art-row"><span class="art-code">${c.id}</span><span class="art-track"><span style="width:${[72,48,63,22][i]}%"></span></span><span class="art-index">0${i+1}</span></div>`).join('')}</div>
        <div class="art-bottom"><span>ĐIỂM A / A1—A4</span><span>HỒ SƠ NĂNG LỰC</span></div>
        <span class="art-stamp" aria-hidden="true">u<br>g.</span>
      </div>
    </section>

    <section class="experience section-pad" id="trai-nghiem" aria-labelledby="experience-heading">
      <div class="shell"><div class="section-intro experience-intro"><div><p class="eyebrow"><span class="eyebrow-line"></span> Không gian hồ sơ</p><h2 id="experience-heading">Thấy rõ mình<br><em>đang ở đâu.</em></h2></div><p>Tạo tài khoản để lưu minh chứng và tiến độ theo hồ sơ riêng. Khi đăng nhập lại, những gì bạn đã ghi vẫn ở đó.</p></div><span id="dang-ky" class="auth-anchor" aria-hidden="true"></span><span id="dang-nhap" class="auth-anchor" aria-hidden="true"></span><div id="portal"></div></div>
    </section>

    <section class="signal" id="van-de" aria-labelledby="problem-heading">
      <div class="shell signal-grid">
        <div><p class="eyebrow light"><span class="eyebrow-line"></span> Điểm khởi đầu</p><h2 id="problem-heading">Nỗ lực có thật.<br><em>Minh chứng ở đâu?</em></h2></div>
        <div class="signal-right"><p>Giấy chứng nhận nằm trong thư mục cũ. Ảnh hoạt động trôi trong tin nhắn. Đến hạn nộp, nhiều sinh viên phải dựng lại cả một hành trình từ những mảnh rời.</p><p class="signal-source">Khảo sát của nhóm dự án với 81 sinh viên ULIS, 2026.</p></div>
      </div>
    </section>

    <section class="survey section-pad" id="khao-sat" aria-labelledby="survey-heading">
      <div class="shell"><div class="section-intro survey-intro"><div><p class="eyebrow"><span class="eyebrow-line"></span> Khảo sát sinh viên ULIS · 81 phản hồi</p><h2 id="survey-heading">Nhìn vào dữ liệu.<br><em>Hiểu đúng nhu cầu.</em></h2></div><p>Khảo sát của Nhóm 127 cho thấy khó khăn nằm ở cả việc tìm hoạt động, phân loại tiêu chí và giữ minh chứng để dùng khi cần.</p></div>
        <div class="survey-facts" aria-label="Ba khó khăn nổi bật"><div><strong>58<span>%</span></strong><p>Khó xác định hoạt động thuộc nhóm A1–A4 nào</p></div><div><strong>49,4<span>%</span></strong><p>Lưu trên Drive hoặc OneDrive nhưng chưa phân loại rõ</p></div><div><strong>44,4<span>%</span></strong><p>Từng mất hoặc không tìm thấy minh chứng khi cần</p></div></div>
        <div class="survey-demand"><div><span class="workspace-kicker">NHU CẦU ĐƯỢC CHỌN NHIỀU</span><h3>Sinh viên muốn một công cụ giúp mình đi tiếp.</h3><p>Các tỷ lệ dưới đây là lựa chọn trong khảo sát, không phải mức hoàn thành của sản phẩm hiện tại.</p></div><div class="survey-bars"><div><span>Tổng hợp thông tin hoạt động, khóa học và hội thảo</span><strong>76,5%</strong><i style="--bar:76.5%"></i></div><div><span>Theo dõi tiến độ hồ sơ thực tập</span><strong>65,4%</strong><i style="--bar:65.4%"></i></div><div><span>Quản lý và phân loại minh chứng</span><strong>61,7%</strong><i style="--bar:61.7%"></i></div></div></div>
        <p class="survey-source">Nguồn: <a href="https://docs.google.com/document/d/1c_dfugwYdInRedher2qWnOspKT758nPCRJIq0XkZUfA/edit" target="_blank" rel="noopener noreferrer">Khảo sát và phân tích của Nhóm 127</a>, 81 sinh viên ULIS. Một số câu hỏi cho phép chọn nhiều đáp án.</p>
      </div>
    </section>

    <section class="framework shell section-pad" id="tieu-chi" aria-labelledby="criteria-heading">
      <div class="section-intro"><div><p class="eyebrow"><span class="eyebrow-line"></span> Khung hồ sơ</p><h2 id="criteria-heading">Bốn tiêu chí.<br><em>Một bức tranh trọn vẹn.</em></h2></div><p>Mỗi nhóm minh chứng kể một phần câu chuyện năng lực. Hiểu đúng từ đầu giúp bạn tích lũy cân bằng trong suốt thời gian học.</p></div>
      <div class="criteria-list">${criteria.map(c => `<article class="criterion"><div class="criterion-code">${c.id}</div><div class="criterion-main"><h3>${c.title}</h3><p>${c.detail}</p></div><div class="criterion-target"><strong>${c.number}</strong><span>${c.unit}</span></div></article>`).join('')}</div>
      <div class="criteria-note"><span class="note-symbol">!</span><p><strong>A4 là điều kiện tiên quyết.</strong> Theo tài liệu khảo sát của dự án, nếu A4 bằng 0, điểm tích lũy A1–A3 không được tính. Hãy đối chiếu quy định chính thức khi chuẩn bị nộp hồ sơ.</p></div>
      <div class="bonus"><div><p class="eyebrow"><span class="eyebrow-line"></span> Điểm B</p><h3>Đi xa hơn<br>mức yêu cầu.</h3><p>Nhóm điểm thưởng B1–B4 có tổng tối đa 30 điểm theo tài liệu dự án.</p></div><div class="bonus-list">${bonuses.map(([id,score,detail]) => `<div><span>${id}</span><p>${detail}</p><strong>${score}</strong></div>`).join('')}</div></div>
    </section>

    <section class="features section-pad" id="tinh-nang" aria-labelledby="features-heading"><div class="shell"><div class="section-intro"><div><p class="eyebrow"><span class="eyebrow-line"></span> Tính năng đang dùng được</p><h2 id="features-heading">Gọn trong một nơi.<br><em>Rõ từng bước tiếp.</em></h2></div><p>Những công cụ dưới đây đã có trong hồ sơ cá nhân. Tạo tài khoản để bắt đầu với minh chứng của chính bạn.</p></div><div class="features-list"><article><span>01 / LƯU TRỮ</span><h3>Gắn tệp minh chứng</h3><p>Thêm hoạt động và lưu PDF hoặc ảnh theo đúng nhóm A1–A4.</p></article><article><span>02 / TIẾN ĐỘ</span><h3>Theo dõi A1–A4</h3><p>Đánh dấu mục đã hoàn thành và xem mức tích lũy theo từng tiêu chí.</p></article><article><span>03 / THỜI HẠN</span><h3>Nhìn thấy hạn gần</h3><p>Nhắc các mục sắp đến hạn ngay trong hồ sơ khi bạn đăng nhập.</p></article><article><span>04 / TRA CỨU</span><h3>Tìm lại thật nhanh</h3><p>Tìm theo tên hoặc đơn vị, lọc theo tiêu chí và trạng thái.</p></article><article><span>05 / BỔ SUNG</span><h3>Biết mình còn thiếu gì</h3><p>Đối chiếu số mục còn cần thêm ở A1–A3 và số ngày thực tập A4.</p></article><article><span>06 / MANG THEO</span><h3>Xuất danh sách CSV</h3><p>Tải danh sách để rà soát và đối chiếu trước khi nộp chính thức.</p></article></div><a class="features-link" href="#dang-ky">Mở hồ sơ của bạn <span aria-hidden="true">↗</span></a></div></section>

    <section class="benefits section-pad" id="loi-ich" aria-labelledby="benefits-heading"><div class="shell benefits-grid"><div><p class="eyebrow light"><span class="eyebrow-line"></span> Lợi ích cho sinh viên</p><h2 id="benefits-heading">Một thói quen nhỏ.<br><em>Bớt việc về sau.</em></h2></div><div class="benefits-list"><p><span>01</span><strong>Gom lại</strong><small>Minh chứng và thông tin hoạt động ở cùng một hồ sơ cá nhân.</small></p><p><span>02</span><strong>Chủ động</strong><small>Thấy hạn gần và phần còn thiếu trước khi đến kỳ nộp.</small></p><p><span>03</span><strong>Rà soát dễ hơn</strong><small>Có danh sách rõ ràng để đối chiếu với yêu cầu chính thức.</small></p></div></div></section>

    <section class="journey section-pad" id="cach-dung" aria-labelledby="journey-heading"><div class="shell journey-grid"><div class="journey-intro"><p class="eyebrow"><span class="eyebrow-line"></span> Cách dùng</p><h2 id="journey-heading">Từ một tệp rời<br><em>đến hồ sơ rõ ràng.</em></h2><p>Bắt đầu từ những gì bạn đã có. UfoliGo giúp biến việc gom minh chứng cuối khóa thành một thói quen gọn gàng theo từng năm học.</p></div><div class="journey-list"><article><span>01</span><div><h3>Tạo tài khoản riêng</h3><p>Nhập tên, mã số sinh viên, khoa và email để mở hồ sơ gắn với bạn.</p></div></article><article><span>02</span><div><h3>Ghi hoạt động, gắn tệp</h3><p>Lưu ảnh hoặc PDF của minh chứng, chọn đúng nhóm A1–A4 và thêm hạn cần hoàn thành nếu có.</p></div></article><article><span>03</span><div><h3>Nhìn phần còn thiếu</h3><p>Tìm kiếm, lọc trạng thái, xem nhắc hạn và theo dõi mức hoàn thành từng tiêu chí.</p></div></article><article><span>04</span><div><h3>Mang danh sách theo bạn</h3><p>Xuất danh sách CSV để rà soát; đối chiếu minh chứng và quy định chính thức trước khi nộp.</p></div></article></div></div></section>

    <section class="faq shell section-pad" id="hoi-dap" aria-labelledby="faq-heading"><div class="faq-heading"><p class="eyebrow"><span class="eyebrow-line"></span> Hỏi đáp</p><h2 id="faq-heading">Những điều cần biết<br><em>trước khi bắt đầu.</em></h2></div><div class="faq-list"><details><summary>Tiến độ A1–A4 được tính như thế nào?</summary><p>Trang đếm các minh chứng bạn đã tự đánh dấu hoàn thành. A1 và A2 cần tối thiểu 4 minh chứng mỗi nhóm, A3 cần 2 minh chứng và A4 cần 30 ngày làm việc theo tài liệu dự án. Đây là công cụ tự theo dõi, không phải kết quả xét duyệt.</p></details><details><summary>Tệp minh chứng nào được hỗ trợ?</summary><p>Bạn có thể gắn PDF, JPG, PNG hoặc WebP, tối đa 10 MB mỗi tệp. Tệp chỉ mở được khi đăng nhập đúng tài khoản sở hữu.</p></details><details><summary>Thoát ra rồi đăng nhập lại có mất hồ sơ không?</summary><p>Không, nếu máy chủ và thư mục dữ liệu của dự án còn hoạt động. Hồ sơ và tệp được lưu theo tài khoản trên máy chủ, không phụ thuộc vào bộ nhớ trình duyệt.</p></details><details><summary>Đây có phải hồ sơ đã được ULIS duyệt?</summary><p>Chưa. UfoliGo giúp bạn tự hệ thống hóa và rà soát. Bạn vẫn cần đối chiếu quy định, phiếu chấm và yêu cầu nộp hồ sơ chính thức của nhà trường.</p></details></div></section>

    <section class="project shell section-pad" id="du-an" aria-labelledby="project-heading">
      <div class="project-main"><p class="eyebrow"><span class="eyebrow-line"></span> Về dự án</p><h2 id="project-heading">Một công cụ nhỏ.<br><em>Một thói quen lớn.</em></h2><p>UfoliGo được Nhóm 127 đề xuất để sinh viên ULIS quản lý minh chứng tập trung, hiểu khung A1–A4 và chủ động theo dõi hồ sơ thực tập. Tầm nhìn của dự án bao gồm phân loại hỗ trợ bằng AI, cảnh báo phần còn thiếu và kết nối cơ hội phù hợp.</p><div class="project-links"><a href="https://docs.google.com/document/d/1YH4l4Dmdha00_ucZOybG9P81FWchsQh7ZB1uHnjY6y8/edit" target="_blank" rel="noopener noreferrer">Đọc đề xuất dự án</a><a href="https://docs.google.com/document/d/1c_dfugwYdInRedher2qWnOspKT758nPCRJIq0XkZUfA/edit" target="_blank" rel="noopener noreferrer">Xem khảo sát</a></div></div>
      <div class="project-aside"><div><span>ĐƠN VỊ THỰC HIỆN</span><p>Nhóm 127<br>Trường Đại học Ngoại ngữ<br>Đại học Quốc gia Hà Nội</p></div><div><span>LỘ TRÌNH ĐỀ XUẤT</span><p>Khảo sát và thiết kế · 2026<br>Thử nghiệm · 12/2026<br>Dự kiến vận hành · 01/2027</p></div><div><span>KINH PHÍ ĐỀ XUẤT</span><p>41.000.000 VNĐ</p></div></div>
    </section>
  </main>
  <footer class="footer"><div class="shell footer-top"><div><span class="footer-brand">ufoli<span>go</span></span><p>Để mọi nỗ lực đều được nhìn thấy.</p></div><a href="#top">Về đầu trang</a></div><div class="shell footer-bottom"><span>Đề xuất học phần CNTT & TT · Nhóm 127 · ULIS</span><span>Hà Nội, 2026</span></div></footer>
  <dialog id="evidence-dialog" class="evidence-dialog" aria-labelledby="dialog-heading"></dialog>
`;

const menuButton = document.querySelector('.menu-toggle');
const mobileNav = document.querySelector('#mobile-nav');
menuButton.addEventListener('click', () => {
  const expanded = menuButton.getAttribute('aria-expanded') === 'true';
  menuButton.setAttribute('aria-expanded', String(!expanded));
  menuButton.setAttribute('aria-label', expanded ? 'Mở menu' : 'Đóng menu');
  mobileNav.hidden = expanded;
});
mobileNav.addEventListener('click', event => {
  if (event.target.closest('a')) {
    mobileNav.hidden = true;
    menuButton.setAttribute('aria-expanded', 'false');
    menuButton.setAttribute('aria-label', 'Mở menu');
  }
});

initPortal(criteria);
