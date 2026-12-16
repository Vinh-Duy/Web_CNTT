# UfoliGo

Website giới thiệu và tủ minh chứng cá nhân A1–A4 cho đề xuất dự án của Nhóm 127, Trường Đại học Ngoại ngữ – ĐHQGHN.

## Chạy ứng dụng

Cần Node.js 24 trở lên (dùng `node:sqlite` có sẵn, hiện được Node đánh dấu experimental). Không cần `npm install`.

Trên Mac, nhấp đúp `Chay-UfoliGo.command` trong thư mục dự án. Tệp này khởi động máy chủ rồi mở thẳng trang **Đăng ký** trong trình duyệt. Giữ cửa sổ Terminal vừa mở trong lúc dùng; nếu đóng cửa sổ, địa chỉ local sẽ ngừng hoạt động. Có thể chọn **Đăng nhập** ngay trên thanh đầu trang.

```bash
npm run dev
```

Mở `http://127.0.0.1:4173`. Máy chủ sẽ tạo thư mục `data/` để lưu tài khoản, phiên đăng nhập, minh chứng, tệp và đánh giá; thư mục này được loại khỏi Git. Dữ liệu vẫn còn sau khi khởi động lại ứng dụng nếu giữ nguyên `data/`.

```bash
npm test
npm run build
npm start
```

`npm start` phục vụ bản build từ `dist/`. Có thể đặt `PORT`, `HOST`, `UFOLIGO_DATA_DIR` và `PUBLIC_ORIGIN` bằng biến môi trường. Khi chạy production, máy chủ mặc định nghe trên `0.0.0.0` để Render chuyển tiếp yêu cầu; khi chạy local bằng `npm run dev`, máy chủ chỉ nghe trên `127.0.0.1`.

## Triển khai lên Render

1. Đẩy mã nguồn lên GitHub. Trong Render chọn **New → Web Service**, kết nối repo này và chọn nhánh `main`. Không chọn Static Site vì đăng ký, đăng nhập và tệp minh chứng cần API Node.
2. Chọn runtime **Node**, **Build Command** là `npm run build`, **Start Command** là `npm start`. Dự án yêu cầu Node 24; `package.json` đã cố định dải phiên bản này.
3. Để tài khoản, minh chứng và đánh giá tồn tại sau lần deploy hoặc khởi động lại, chọn gói web service trả phí có **persistent disk**. Gắn disk tại `/var/data` và đặt biến môi trường `UFOLIGO_DATA_DIR=/var/data`. Chỉ dữ liệu dưới đường dẫn được gắn disk mới được giữ lại.
4. Máy chủ dùng `RENDER_EXTERNAL_URL` làm địa chỉ mặc định và bật cookie `Secure` khi chạy trên Render. Nếu dùng tên miền riêng cho dịch vụ, đặt `PUBLIC_ORIGIN` thành URL đầy đủ, ví dụ `https://ten-service.onrender.com`. Máy chủ tự bỏ dấu `/` cuối khi so khớp nguồn yêu cầu.
5. Mở trang vừa deploy, thử đăng ký, đăng xuất, đăng nhập lại và kiểm tra hồ sơ còn nguyên. Sao lưu dữ liệu trên disk định kỳ.

Render Free dùng hệ tệp tạm; SQLite và tệp tải lên sẽ mất khi service ngủ, khởi động lại hoặc deploy lại. **Không dùng Free cho tài khoản thật cần lưu tiến trình.** Xem [Web Services](https://render.com/docs/web-services), [Persistent Disks](https://render.com/docs/disks) và [Free plan](https://render.com/docs/free) của Render.

### Giao diện Vercel và API Render

Trang `https://ufoligo.vercel.app` gọi API trên cùng tên miền. Vercel chuyển tiếp các đường dẫn `/api/*` đến dịch vụ Render và giữ nguyên đường dẫn. Cấu hình chuyển tiếp này nằm ngoài repo. Khi triển khai một bản khác, hãy cấu hình tương tự và kiểm tra `/api/config` trả về JSON có danh sách khoa.

Trên Render, máy chủ chấp nhận thêm đúng nguồn `https://ufoligo.vercel.app` để xử lý biểu mẫu từ giao diện này. Đặt `UFOLIGO_WEB_ORIGIN` thành URL của giao diện khác để thay thế, hoặc thành chuỗi rỗng để tắt nguồn bổ sung. Ngoài Render, chỉ bật nguồn bổ sung khi khai báo biến này. Địa chỉ phải khớp cả giao thức, tên miền và cổng.

## Tính năng hiện có

- Album đầu trang cho phép chọn A1–A4 bằng nút, phím mũi tên hoặc vuốt ảnh. Số liệu ở đây là ví dụ. Nút **Dùng thử ngay** mở phần hồ sơ để bạn ghi hoạt động của mình.
- Góc sinh viên tự chuyển lời chia sẻ sau 6 giây khi đang hiển thị. Bạn có thể tạm dừng, vuốt ngang hoặc dùng các nút mũi tên. Khi thiết bị bật chế độ giảm chuyển động, mục này chỉ tự chạy nếu bạn nhấn nút phát.
- Trang giới thiệu có các mục riêng cho vấn đề, kết quả khảo sát 81 sinh viên, tiêu chí A1–A4, tính năng, lợi ích, cách dùng, hỏi đáp, 5 lời chia sẻ trong Góc sinh viên, thành viên và liên hệ. Số liệu khảo sát trên trang lấy từ tài liệu dự án, không dùng các tỷ lệ minh họa trong HTML tham khảo.
- Có thể dùng thử thêm, sửa, xóa và theo dõi tiến độ ngay trên trình duyệt. Dữ liệu dùng thử nằm ở trình duyệt này; sau khi đăng nhập có thể nhập các mục vào tài khoản. Gắn tệp và xuất CSV cần tài khoản.
- Đăng ký bằng họ tên, mã số sinh viên 8 chữ số, khoa, email và mật khẩu; đăng nhập bằng email và mật khẩu.
- Chỉ tài khoản đã đăng nhập mới gửi được đánh giá 1–5 sao và nhận xét. Mỗi tài khoản có một đánh giá, có thể cập nhật; nhận xét công khai không kèm tên hoặc email.
- Mật khẩu được băm bằng scrypt. Phiên đăng nhập lưu ở cookie `HttpOnly`, dữ liệu minh chứng và tệp tách theo tài khoản.
- Thêm, sửa, xóa, đánh dấu hoàn thành và gắn PDF/JPG/PNG/WebP (tối đa 10 MB) cho minh chứng.
- Vòng tiến độ cho biết bao nhiêu nhóm đã đủ số lượng. Riêng A4 cộng số ngày thực tập đã hoàn thành. Phần **Bước tiếp theo** mở biểu mẫu với tiêu chí đã chọn. Có thể lọc riêng các mục sắp đến hạn và đã quá hạn.
- Tải danh sách hồ sơ dạng CSV. Tệp minh chứng chỉ tải xuống được bởi tài khoản sở hữu.

## Cấu trúc

- `src/main.js`: nội dung học thuật và các mục giới thiệu.
- `src/album.js` và `src/landing.css` điều khiển album mẫu và định dạng phần đầu trang.
- `src/voices.js` điều khiển thứ tự và thời gian hiển thị lời chia sẻ trong Góc sinh viên.
- `src/portal.js`: biểu mẫu tài khoản và giao diện hồ sơ.
- `src/reviews.js`: biểu mẫu đánh giá và danh sách nhận xét thật.
- `src/style.css`, `src/refine.css`, `src/portal.css`, `src/visual.css`: hệ thiết kế và responsive.
- `assets/ufoligo-logo.png`: logo người dùng cung cấp.
- Album giới thiệu mở ở A4 với ảnh chuyến tham quan LG Display. A1–A3 lần lượt là ảnh lớp học, buổi tập huấn và nhóm sinh viên. [Tài liệu hình minh họa](docs/artwork.md) ghi lại ảnh tạo bằng AI và hai nền đầu, cuối trang.
- Video trong mục Về chúng tôi tự phát không tiếng khi ít nhất một nửa khung hình hiện trên màn hình. Video tạm dừng khi cuộn qua hoặc chuyển sang thẻ khác và phát tiếp khi quay lại, trừ khi người xem đã bấm dừng. Nút phát vẫn hiện nếu trình duyệt chặn tự phát hoặc người xem bật chế độ giảm chuyển động. Ảnh bìa `assets/ufoligo-poster.jpg` lấy từ giây 4,4 của `assets/ufoligo.mp4`.
- `server/server.mjs`, `server/auth.mjs`, `server/db.mjs`: API, phiên đăng nhập và SQLite.
- `tests/server.test.mjs`: kiểm tra xác thực, lưu tiến trình, tải tệp, đánh giá và cách ly tài khoản.
- `tests/origin.test.mjs` kiểm tra đăng ký, đăng nhập và cookie qua máy chủ trung gian, cùng các trường hợp từ chối nguồn lạ.
- `tests/progress.test.mjs` kiểm tra cách đếm minh chứng và cộng ngày thực tập của các bản ghi cũ và mới.
- `scripts/build.mjs`: sao chép tài nguyên giao diện sang `dist/`.

## Nội dung và giới hạn

Ảnh A1–A4 và video giới thiệu do người dùng cung cấp. Ba ảnh cũ [ghi chép](https://www.pexels.com/photo/student-doing-her-homework-6929275/), [bàn học](https://www.pexels.com/photo/student-studying-on-a-wooden-table-5588404/), [học nhóm](https://www.pexels.com/photo/a-group-of-students-sitting-in-a-library-and-studying-16420457/) trong thư mục `assets/` lấy từ Pexels theo [giấy phép Pexels](https://www.pexels.com/license/). Tiến độ mẫu trong album chỉ dùng để minh họa.

Các ngưỡng A1–A4, điểm thưởng B1–B4 và số liệu khảo sát lấy từ [khảo sát và nội dung dự án](https://docs.google.com/document/d/1c_dfugwYdInRedher2qWnOspKT758nPCRJIq0XkZUfA/edit) và [đề xuất dự án](https://docs.google.com/document/d/1YH4l4Dmdha00_ucZOybG9P81FWchsQh7ZB1uHnjY6y8/edit). Nội dung của file HTML tham khảo không được dùng làm nguồn quy định vì cách gán A1–A4 trong đó khác tài liệu dự án. Tiến độ chỉ là tự theo dõi; cần đối chiếu quy định và xét duyệt chính thức của ULIS.

Google OAuth chưa hoạt động vì dự án chưa có Google OAuth client ID/secret và redirect URI đã xác minh. Trang cũng chưa có email xác minh, đặt lại mật khẩu, OCR hay gợi ý cơ hội AI. Không giới thiệu các tính năng đó như đã sẵn sàng.

Cấu hình Sites tĩnh cũ trong `.openai/` chỉ nằm trên máy và không được đưa vào repo; bản tài khoản phải triển khai dưới dạng Node Web Service có ổ đĩa bền vững.
