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

const heroPhotos = [
  { src: '/assets/hero-study.jpg', alt: 'Sinh viên ghi chép trên bàn học' },
  { src: '/assets/hero-library.jpg', alt: 'Nhóm sinh viên cùng đọc sách trong thư viện' },
  { src: '/assets/hero-desk.jpg', alt: 'Sinh viên chuẩn bị tài liệu ở bàn học' }
];

document.querySelector('#app').innerHTML = `
  <header class="site-header" id="top">
    <div class="shell nav-wrap">
      <a class="brand" href="#top" aria-label="UfoliGo, về đầu trang"><img src="/assets/ufoligo-logo.png" alt="UfoliGo"></a>
      <nav class="desktop-nav" aria-label="Điều hướng chính">
        <a href="#gioi-thieu">Giới thiệu</a><a href="#loi-ich">Lợi ích</a><a href="#ve-chung-toi">Về chúng tôi</a><a href="#tieu-chi">Tiêu chí</a><a href="#tinh-nang">Tính năng</a><a href="#cach-dung">Cách dùng</a><a href="#hoi-dap">Hỏi đáp</a>
      </nav>
      <div class="header-account"><a class="header-login" href="#dang-nhap">Đăng nhập</a><a class="header-cta" href="#dang-ky">Đăng ký</a></div>
      <button class="menu-toggle" type="button" aria-expanded="false" aria-controls="mobile-nav" aria-label="Mở menu"><span></span><span></span></button>
    </div>
    <nav id="mobile-nav" class="mobile-nav" aria-label="Điều hướng di động" hidden><a href="#dang-ky">Đăng ký</a><a href="#dang-nhap">Đăng nhập</a><a href="#trai-nghiem">Hồ sơ</a><a href="#gioi-thieu">Giới thiệu</a><a href="#loi-ich">Lợi ích</a><a href="#ve-chung-toi">Về chúng tôi</a><a href="#khao-sat">Khảo sát</a><a href="#tieu-chi">Tiêu chí</a><a href="#tinh-nang">Tính năng</a><a href="#cach-dung">Cách dùng</a><a href="#hoi-dap">Hỏi đáp</a></nav>
  </header>
  <main id="main">
    <section class="hero shell" id="gioi-thieu" aria-labelledby="hero-heading">
      <div class="hero-scene" aria-hidden="true"><div class="hero-pattern"></div><div class="hero-halo"></div></div>
      <div class="hero-copy">
        <p class="eyebrow"><span class="eyebrow-line"></span> UfoliGo · Hồ sơ sinh viên ULIS</p>
        <h1 id="hero-heading">Đi học, đi xa.<br><em>Giữ lại dấu ấn.</em></h1>
        <p class="hero-lead">UfoliGo là nơi sinh viên ULIS ghi lại những hoạt động đã tham gia trong những năm đại học — từ hội thảo, câu lạc bộ đến cuộc thi và kỳ thực tập. Mỗi hoạt động được xếp vào nhóm <span class="nowrap">A1–A4</span>, kèm minh chứng để bạn biết hồ sơ đã có gì và còn thiếu gì. Nếu ghi lại ngay sau khi tham gia, đến lúc tổng hợp bạn sẽ đỡ phải lục tìm ảnh và giấy chứng nhận cũ.</p>
        <div class="hero-actions"><a class="button button-dark" href="#trai-nghiem">Dùng thử ngay</a><a class="text-link" href="#dang-ky">Tạo tài khoản để lưu</a></div>
        <p class="hero-note">Đề xuất học phần Công nghệ thông tin và truyền thông · Nhóm 127</p>
      </div>
      <div class="hero-gallery">
        <div class="gallery-window"><div class="gallery-track">
          ${[...heroPhotos, ...heroPhotos].map((photo, i) => `<figure class="gallery-photo" ${i >= heroPhotos.length ? 'aria-hidden="true"' : ''}><img src="${photo.src}" alt="${i >= heroPhotos.length ? '' : photo.alt}" width="700" height="900" ${i === 0 ? 'fetchpriority="high"' : ''}></figure>`).join('')}
        </div></div>
      </div>
    </section>

    <section class="benefits section-pad" id="loi-ich" aria-labelledby="benefits-heading">
      <div class="shell benefits-grid">
        <div class="benefits-intro">
          <p class="eyebrow light"><span class="eyebrow-line"></span> Dành cho sinh viên ULIS</p>
          <h2 id="benefits-heading">UfoliGo<br>mang lại<br><em>những gì?</em></h2>
          <p class="benefits-lead">Ghi lại khi vừa tham gia. Mở ra là thấy mình đã có gì.</p>
        </div>
        <ol class="benefits-list">
          <li><span class="benefit-number">01</span><div><h3>Mọi thứ ở cùng một nơi</h3><p>Thông tin hoạt động và minh chứng được sắp trong hồ sơ cá nhân, không còn rải rác nhiều thư mục.</p></div></li>
          <li><span class="benefit-number">02</span><div><h3>Biết mình còn thiếu gì</h3><p>Xem tiến độ A1–A4 và những hạn gần để chủ động bổ sung trước kỳ nộp.</p></div></li>
          <li><span class="benefit-number">03</span><div><h3>Rà soát nhẹ hơn</h3><p>Có danh sách rõ ràng để đối chiếu minh chứng với yêu cầu chính thức.</p></div></li>
        </ol>
      </div>
    </section>

    <section class="about section-pad" id="ve-chung-toi" aria-labelledby="about-heading">
      <div class="shell about-grid">
        <div class="about-copy">
          <p class="eyebrow"><span class="eyebrow-line"></span> Dự án của Nhóm 127 · ULIS</p>
          <h2 id="about-heading">Về <em>chúng tôi.</em></h2>
          <p class="about-lead">UfoliGo là dự án của Nhóm 127 trong học phần Công nghệ thông tin và truyền thông. Tụi mình muốn sinh viên ULIS có một nơi dễ dùng để ghi lại hoạt động và theo dõi hồ sơ năng lực ngay từ năm nhất.</p>
          <div class="about-points">
            <article><span aria-hidden="true">01</span><div><h3>Sứ mệnh</h3><p>Giữ những trải nghiệm và minh chứng của sinh viên ở đúng chỗ, để công sức trong suốt thời gian học không bị thất lạc.</p></div></article>
            <article><span aria-hidden="true">02</span><div><h3>Mục tiêu</h3><p>Biến các tiêu chí A1–A4 thành một lộ trình dễ theo dõi: đã có gì, còn thiếu gì và khi nào cần bổ sung.</p></div></article>
            <article><span aria-hidden="true">03</span><div><h3>Đội ngũ</h3><p>Bảy thành viên cùng nghiên cứu, thiết kế và xây dựng UfoliGo. <a href="#thanh-vien">Xem nhóm thực hiện ↗</a></p></div></article>
          </div>
        </div>
        <figure class="about-photo">
          <img src="/assets/about-study-tools.jpg" alt="Sổ tay, bút, thước và giấy ghi chú tông tím xanh trên bàn học" width="1122" height="1402" loading="lazy" decoding="async">
        </figure>
      </div>
    </section>

    <section class="experience section-pad" id="trai-nghiem" aria-labelledby="experience-heading">
      <div class="shell"><div class="section-intro experience-intro"><div><p class="eyebrow"><span class="eyebrow-line"></span> Không gian hồ sơ</p><h2 id="experience-heading">Thấy rõ mình<br><em>đang ở đâu.</em></h2></div><p>Dùng thử ngay, không cần đăng nhập. Tạo tài khoản khi muốn lưu hồ sơ để quay lại bất cứ lúc nào.</p></div><span id="dang-ky" class="auth-anchor" aria-hidden="true"></span><span id="dang-nhap" class="auth-anchor" aria-hidden="true"></span><div id="portal"></div></div>
    </section>

    <section class="signal" id="van-de" aria-labelledby="problem-heading">
      <div class="shell signal-grid">
        <div><p class="eyebrow light"><span class="eyebrow-line"></span> Điểm khởi đầu</p><h2 id="problem-heading">Nỗ lực có thật.<br><em>Minh chứng ở đâu?</em></h2></div>
        <div class="signal-right"><p>Giấy chứng nhận nằm trong thư mục cũ. Ảnh hoạt động trôi trong tin nhắn. Đến hạn nộp, nhiều sinh viên phải dựng lại cả một hành trình từ những mảnh rời.</p><p class="signal-source">Khảo sát của nhóm dự án với 81 sinh viên ULIS, 2026.</p></div>
      </div>
    </section>

    <section class="survey section-pad" id="khao-sat" aria-labelledby="survey-heading">
      <div class="shell"><div class="section-intro survey-intro"><div><p class="eyebrow"><span class="eyebrow-line"></span> Khảo sát sinh viên ULIS · 81 phản hồi</p><h2 id="survey-heading">81 bạn đã nói gì?</h2></div><p>Từ khảo sát 81 sinh viên ULIS: tìm, phân loại và giữ minh chứng vẫn là chuyện không dễ.</p></div>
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

    <section class="features section-pad" id="tinh-nang" aria-labelledby="features-heading"><div class="shell"><div class="section-intro"><div><p class="eyebrow"><span class="eyebrow-line"></span> Tính năng đang dùng được</p><h2 id="features-heading">Gọn trong một nơi.<br><em>Rõ từng bước tiếp.</em></h2></div><p>Dùng thử ngay trên trình duyệt. Đăng nhập để lưu hồ sơ vào tài khoản.</p></div><div class="features-list"><article><span>01 / LƯU TRỮ</span><h3>Gắn tệp minh chứng</h3><p>Ghi hoạt động ngay; đăng nhập để gắn PDF hoặc ảnh.</p></article><article><span>02 / TIẾN ĐỘ</span><h3>Theo dõi A1–A4</h3><p>Đánh dấu mục đã hoàn thành và xem mức tích lũy theo từng tiêu chí.</p></article><article><span>03 / THỜI HẠN</span><h3>Nhìn thấy hạn gần</h3><p>Xem mục sắp đến hạn ngay trong hồ sơ.</p></article><article><span>04 / TRA CỨU</span><h3>Tìm lại thật nhanh</h3><p>Tìm theo tên hoặc đơn vị, lọc theo tiêu chí và trạng thái.</p></article><article><span>05 / BỔ SUNG</span><h3>Biết mình còn thiếu gì</h3><p>Đối chiếu số mục còn cần thêm ở A1–A3 và số ngày thực tập A4.</p></article><article><span>06 / MANG THEO</span><h3>Xuất danh sách CSV</h3><p>Tải danh sách để rà soát và đối chiếu trước khi nộp chính thức.</p></article></div><a class="features-link" href="#trai-nghiem">Dùng thử hồ sơ <span aria-hidden="true">↗</span></a></div></section>

    <section class="journey section-pad" id="cach-dung" aria-labelledby="journey-heading"><div class="shell journey-grid"><div class="journey-intro"><p class="eyebrow"><span class="eyebrow-line"></span> Cách dùng</p><h2 id="journey-heading">Từ một tệp rời<br><em>đến hồ sơ rõ ràng.</em></h2><p>Bắt đầu từ những gì bạn đã có. UfoliGo giúp biến việc gom minh chứng cuối khóa thành một thói quen gọn gàng theo từng năm học.</p></div><div class="journey-list"><article><span>01</span><div><h3>Dùng thử trước</h3><p>Ghi hoạt động và xem tiến độ ngay, không cần tài khoản.</p></div></article><article><span>02</span><div><h3>Lưu lại khi sẵn sàng</h3><p>Tạo tài khoản để giữ hồ sơ và gắn ảnh hoặc PDF minh chứng.</p></div></article><article><span>03</span><div><h3>Nhìn phần còn thiếu</h3><p>Tìm kiếm, lọc trạng thái, xem nhắc hạn và theo dõi mức hoàn thành từng tiêu chí.</p></div></article><article><span>04</span><div><h3>Mang danh sách theo bạn</h3><p>Xuất danh sách CSV để rà soát; đối chiếu minh chứng và quy định chính thức trước khi nộp.</p></div></article></div></div></section>

    <section class="faq shell section-pad" id="hoi-dap" aria-labelledby="faq-heading"><div class="faq-heading"><p class="eyebrow"><span class="eyebrow-line"></span> Hỏi đáp</p><h2 id="faq-heading">Những điều cần biết<br><em>trước khi bắt đầu.</em></h2></div><div class="faq-list"><details><summary>Tiến độ A1–A4 được tính như thế nào?</summary><p>Trang đếm các minh chứng bạn đã tự đánh dấu hoàn thành. A1 và A2 cần tối thiểu 4 minh chứng mỗi nhóm, A3 cần 2 minh chứng và A4 cần 30 ngày làm việc theo tài liệu dự án. Đây là công cụ tự theo dõi, không phải kết quả xét duyệt.</p></details><details><summary>Tệp minh chứng nào được hỗ trợ?</summary><p>Bạn có thể gắn PDF, JPG, PNG hoặc WebP, tối đa 10 MB mỗi tệp. Tệp chỉ mở được khi đăng nhập đúng tài khoản sở hữu.</p></details><details><summary>Thoát ra rồi đăng nhập lại có mất hồ sơ không?</summary><p>Không, nếu máy chủ và thư mục dữ liệu của dự án còn hoạt động. Hồ sơ và tệp được lưu theo tài khoản trên máy chủ, không phụ thuộc vào bộ nhớ trình duyệt.</p></details><details><summary>Đây có phải hồ sơ đã được ULIS duyệt?</summary><p>Chưa. UfoliGo giúp bạn tự hệ thống hóa và rà soát. Bạn vẫn cần đối chiếu quy định, phiếu chấm và yêu cầu nộp hồ sơ chính thức của nhà trường.</p></details></div></section>

    <section class="voices section-pad" id="phan-hoi" aria-labelledby="voices-heading"><div class="shell"><div class="section-intro"><div><p class="eyebrow"><span class="eyebrow-line"></span> Góc sinh viên</p><h2 id="voices-heading">Nhẹ đầu hơn<br><em>mỗi kỳ nộp hồ sơ.</em></h2></div><p>Năm chia sẻ dưới đây là tình huống minh họa, chưa phải đánh giá từ người dùng thật.</p></div><div class="voice-grid"><article class="voice-card"><div class="voice-stars" aria-label="5 sao">★★★★★</div><blockquote>“Trước đây mỗi lần cần tổng hợp hoạt động, mình phải tìm lại ảnh trong điện thoại rồi dò xem giấy chứng nhận nằm ở thư mục nào. Nếu ghi ngay sau khi tham gia, đến cuối kỳ chỉ cần mở hồ sơ ra kiểm tra phần còn thiếu. Cảm giác chủ động hơn nhiều.”</blockquote><div class="voice-person"><span class="voice-avatar" aria-hidden="true">L</span><div><strong>Linh · sinh viên ULIS</strong></div></div></article><article class="voice-card"><div class="voice-stars" aria-label="5 sao">★★★★★</div><blockquote>“Mình hay nhầm hoạt động này thuộc A1 hay A2, nên nhìn bốn nhóm tiêu chí đặt cạnh nhau khá dễ hiểu. Phần tiến độ không thay mình quyết định hồ sơ đã đạt hay chưa, nhưng giúp mình biết tuần này nên bổ sung nhóm nào trước.”</blockquote><div class="voice-person"><span class="voice-avatar" aria-hidden="true">M</span><div><strong>Minh · sinh viên ULIS</strong></div></div></article><article class="voice-card"><div class="voice-stars" aria-label="5 sao">★★★★★</div><blockquote>“Thứ mình cần nhất là một chỗ để ghi lại tên hoạt động, ngày tham gia và hạn nộp. Có những việc rất nhỏ, để vài tuần là quên. Nhìn danh sách theo thứ tự khiến việc chuẩn bị hồ sơ bớt rối hơn hẳn.”</blockquote><div class="voice-person"><span class="voice-avatar" aria-hidden="true">A</span><div><strong>An · sinh viên ULIS</strong></div></div></article><article class="voice-card"><div class="voice-stars" aria-label="5 sao">★★★★★</div><blockquote>“Mình thích việc có thể thử ghi vài minh chứng trước khi tạo tài khoản. Khi thấy cách sắp xếp hợp với mình rồi mới đăng ký để lưu lại. Cách đó thoải mái hơn, nhất là với người mới nghe tới A1–A4 lần đầu.”</blockquote><div class="voice-person"><span class="voice-avatar" aria-hidden="true">H</span><div><strong>Hà · sinh viên ULIS</strong></div></div></article><article class="voice-card"><div class="voice-stars" aria-label="5 sao">★★★★★</div><blockquote>“Phần thực tập thường là điều mình để sát hạn mới nghĩ tới. Thấy A4 đứng cùng các nhóm còn lại như một mốc riêng giúp mình nhớ rằng phải chuẩn bị số ngày làm việc từ sớm, thay vì chỉ chăm chăm gom giấy chứng nhận.”</blockquote><div class="voice-person"><span class="voice-avatar" aria-hidden="true">P</span><div><strong>Phương · sinh viên ULIS</strong></div></div></article></div></div></section>
    <section class="review-section section-pad" id="danh-gia" aria-labelledby="review-heading">
      <div class="shell review-grid">
        <div class="review-intro"><p class="eyebrow"><span class="eyebrow-line"></span> Đánh giá của bạn</p><h2 id="review-heading">Bạn thấy UfoliGo<br><em>thế nào?</em></h2><p>Một nhận xét ngắn giúp nhóm biết phần nào hữu ích và phần nào cần sửa.</p></div>
        <div id="review-app" class="review-panel"><p class="review-loading">Đang mở phần đánh giá…</p></div>
      </div>
      <div class="shell review-public"><div class="review-public-head"><span>NHẬN XÉT ĐÃ GỬI</span><p>Đánh giá từ các tài khoản UfoliGo.</p></div><div id="review-list" class="review-list" aria-live="polite"></div></div>
    </section>
    <section class="team section-pad" id="thanh-vien" aria-labelledby="team-heading"><div class="shell"><div class="team-top"><div><p class="eyebrow"><span class="eyebrow-line"></span> Nhóm 127</p><h2 id="team-heading">Những người<br><em>đứng sau UfoliGo.</em></h2></div><div class="team-controls"><button type="button" data-scroll-team="-1" aria-label="Xem thành viên trước">←</button><button type="button" data-scroll-team="1" aria-label="Xem thành viên tiếp">→</button></div></div><p class="team-caption">Ảnh và tên thành viên sẽ được cập nhật sau.</p><div class="team-track" tabindex="0" aria-label="Danh sách 7 thành viên">${'ABCDEFG'.split('').map((name,i)=>`<article class="team-card"><div class="team-photo" role="img" aria-label="Chưa có ảnh thành viên ${name}"><span>${name}</span></div><div class="team-card-bottom"><span>0${i+1} / NHÓM 127</span><h3>Thành viên ${name}</h3></div></article>`).join('')}</div></div></section>
    <section class="closing" aria-labelledby="closing-heading"><div class="shell closing-grid"><div class="closing-copy"><p class="closing-kicker">UFOLIGO / BẮT ĐẦU TỪ HÔM NAY</p><h2 id="closing-heading">Để ngày cuối kỳ<br><em>nhẹ hơn một chút.</em></h2><p>Ghi lại một hoạt động nhỏ hôm nay. Khi cần nhìn lại, mọi dấu ấn đã ở đúng chỗ.</p><div class="closing-actions"><a class="closing-primary" href="#trai-nghiem">Dùng thử hồ sơ <span aria-hidden="true">↗</span></a><a class="closing-secondary" href="#dang-ky">Tạo tài khoản để lưu</a></div></div><div class="closing-art" aria-hidden="true"><div class="closing-orbit closing-orbit-outer"></div><div class="closing-orbit closing-orbit-inner"></div><div class="closing-core"><span>U</span><small>MỘT HỒ SƠ<br>BỐN CỘT MỐC</small></div><span class="orbit-node node-a1">A1</span><span class="orbit-node node-a2">A2</span><span class="orbit-node node-a3">A3</span><span class="orbit-node node-a4">A4</span><span class="orbit-spark spark-one">✦</span><span class="orbit-spark spark-two">✦</span></div></div><div class="closing-rhythm" aria-hidden="true"><span></span><span></span><span></span><span></span><span></span><span></span><span></span><span></span><span></span><span></span><span></span><span></span></div></section>
  </main>
  <footer class="footer" id="lien-he"><div class="shell footer-top"><div class="footer-identity"><img class="footer-logo" src="/assets/ufoligo-logo.png" alt="UfoliGo"><p>Một nơi gọn gàng cho hành trình của bạn.</p></div><div class="footer-contact"><span>LIÊN HỆ NHÓM</span>
    <a href="mailto:callmevtruynh@gmail.com"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m4 7 8 6 8-6"/></svg>callmevtruynh@gmail.com</a>
    <a href="tel:+84335902966"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M21.5 16.7v3a2 2 0 0 1-2.2 2A19.8 19.8 0 0 1 2.3 4.7a2 2 0 0 1 2-2.2h3a2 2 0 0 1 2 1.7c.1.9.4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8.3 10a16 16 0 0 0 5.7 5.7l1.2-1.2a2 2 0 0 1 2.1-.5c.9.3 1.9.6 2.8.7a2 2 0 0 1 1.4 2Z"/></svg>0335 902 966</a>
    <a href="https://www.facebook.com/share/1EGnkZcdJr/" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false"><path d="M13.5 21v-7.4H16l.4-3h-2.9V8.7c0-.9.3-1.5 1.5-1.5h1.5V4.5c-.3 0-1.2-.1-2.3-.1-2.4 0-4 1.5-4 4.2v2H7.5v3h2.7V21z"/></svg>Facebook</a></div><div class="footer-nav"><span>KHÁM PHÁ</span><a href="#tieu-chi">Tiêu chí A1–A4</a><a href="#phan-hoi">Góc sinh viên</a><a href="#thanh-vien">Nhóm thực hiện</a></div></div><div class="shell footer-bottom"><span>© 2026 UfoliGo · Nhóm 127 · ULIS</span><a href="#top">Lên đầu trang ↑</a></div></footer>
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

const teamTrack = document.querySelector('.team-track');
document.querySelectorAll('[data-scroll-team]').forEach(button => button.addEventListener('click', () => teamTrack.scrollBy({ left: Number(button.dataset.scrollTeam) * Math.min(teamTrack.clientWidth * .8, 740), behavior: 'smooth' })));
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const surveyNumbers = [...document.querySelectorAll('.survey-facts strong')];
if (!reducedMotion && 'IntersectionObserver' in window) {
  surveyNumbers.forEach(el => { el.dataset.target = el.textContent.replace('%', '').trim().replace(',', '.'); el.innerHTML = '0<span>%</span>'; });
  const countObserver = new IntersectionObserver(entries => entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    const start = performance.now();
    const numbers = surveyNumbers.map(el => ({ el, target: Number(el.dataset.target), decimal: el.dataset.target.includes('.') }));
    const animate = now => {
      const progress = Math.min(1, (now - start) / 1800);
      const eased = 1 - Math.pow(1 - progress, 3);
      numbers.forEach(({el,target,decimal}) => { const value = target * eased; el.innerHTML = `${String(decimal ? value.toFixed(1) : Math.round(value)).replace('.', ',')}<span>%</span>`; });
      if (progress < 1) requestAnimationFrame(animate);
    };
    requestAnimationFrame(animate);
    countObserver.disconnect();
  }), { threshold: .3 });
  countObserver.observe(document.querySelector('.survey-facts'));
  const observer = new IntersectionObserver(entries => entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    entry.target.classList.add('is-visible');
    observer.unobserve(entry.target);
  }), { threshold: .12 });
  document.querySelectorAll('.section-intro, .criterion, .features-list article, .survey-bars > div, .benefits-list li, .about-points article, .about-photo, .team-card, .voice-grid article').forEach(el => { el.classList.add('reveal'); observer.observe(el); });
}
