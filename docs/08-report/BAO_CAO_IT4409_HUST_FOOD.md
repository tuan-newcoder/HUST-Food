# ĐẠI HỌC BÁCH KHOA HÀ NỘI
# TRƯỜNG CÔNG NGHỆ THÔNG TIN VÀ TRUYỀN THÔNG
———— * ————

## BÁO CÁO KẾT QUẢ THỰC HIỆN PROJECT
### Học phần: IT4409 - Công nghệ Web và dịch vụ trực tuyến

# HUST-FOOD: MẠNG XÃ HỘI ẨM THỰC, BẢN ĐỒ TƯƠNG TÁC VÀ ĐÁNH GIÁ QUÁN ĂN

- **Nhóm:** 19
- **Mã lớp học:** 172920
- **Giảng viên hướng dẫn:** Nguyễn Mạnh Tuấn

### Danh sách sinh viên thực hiện

| STT | Họ và tên | MSSV | Email | Tài khoản GitHub |
| :---: | :--- | :---: | :--- | :--- |
| 1 | Trịnh Minh Tuấn (Trưởng nhóm, FE 1) | 20235453 | tuan.tm235453@sis.hust.edu.vn (trinhtuan0512@gmail.com) | tuanit2hust (remote: tuan-newcoder) |
| 2 | Cao Tiến Dũng (BE 2) | 20239754 | dung.ct239754@sis.hust.edu.vn (tiendung16102004@gmail.com) | Dung16102004 |
| 3 | Nguyễn Duy Vương (BE 1) | 20235463 | vuong.nd235463@sis.hust.edu.vn (vtt0103@gmail.com) | abnoka134 (git author: Vuong) |
| 4 | Phan Hoàng Vũ (FE 2) | 20235462 | vu.ph235462@sis.hust.edu.vn (hoangvu180225@gmail.com) | Hoang Vu (hoangvu180225-cell) |

Hà Nội, tháng 12 năm 2026

---

## THÔNG TIN SẢN PHẨM NỘP

| STT | Sản phẩm | Link hoặc vị trí | Ghi chú |
| :---: | :--- | :--- | :--- |
| 1 | Repository mã nguồn và tài liệu | https://github.com/tuan-newcoder/HUST-Food | Công khai (Public) |
| 2 | Phiên bản nộp | Tag v1.1.1 (sản phẩm 08a09b3; Dark Mode 0cb310f; vá bảo mật BUG-009 89bd2ea) | Ngày chốt mã nguồn: 27/12/2026 (HEAD 89bd2ea) |
| 3 | Bản demo online | Backend: https://hust-food.onrender.com/api/v1<br>Frontend: https://hust-food-web.onrender.com | Render Web Service & Static Site (gói miễn phí; Backend 200 OK ngày 24/12/2026: 124 quán, 5 nhóm, 30 bài viết) |
| 4 | Tài liệu Web API | `docs/HUST-Food.postman_collection.json`, `docs/04-api-spec/openapi.json` và `docs/04-api-spec/*.md` | Postman Collection v2.1 (66 requests / 10 nhóm) & đặc tả OpenAPI 3.0.3 (`55 paths / 66 operations`) |
| 5 | Video demo | `[CẦN ĐIỀN: Chưa quay — bổ sung link video trước khi nộp]` | Thời lượng: `[CẦN ĐIỀN: phút]` |
| 6 | Slide trình bày | docs/08-report/IT4409_Nhom_19_Slide_HUST_Food.pptx | 24 slide (17 chính + 1 phân tách + 6 dự phòng) |
| 7 | Checklist sản phẩm | docs/08-report/IT4409_Nhom_19_Checklist.xlsx | Bản tổng hợp ở Phụ lục G |
| 8 | Bảng quản lý công việc | Không sử dụng công cụ quản lý riêng | Quản lý qua họp Google Meet hàng tuần (~40 phút/buổi) & GitHub |
| 9 | Thư mục nhật ký sử dụng AI | Chưa có | Đối chiếu với Phụ lục A |

### Tài khoản dùng thử

> *Lưu ý bảo mật: Các tài khoản bên dưới chỉ là tài khoản dữ liệu mẫu được tạo bởi `server/src/utils/seedData.ts`. Nếu công khai báo cáo ra ngoài học phần, để trống cột mật khẩu và gửi riêng cho giảng viên.*

| Vai trò | Tên đăng nhập | Mật khẩu thử | Chức năng nên xem |
| :--- | :--- | :--- | :--- |
| Quản trị viên (`ADMIN`) | `admin@hustfood.vn` (hoặc `admin_hust`) | Admin@123 | Thống kê tổng quan `/admin`, duyệt báo cáo vi phạm, ẩn review, khóa/mở khóa người dùng, xóa mềm quán ăn |
| Người dùng thường (`USER`) | `tuan.le@hustfood.vn` (hoặc `tuan_le`) | 123456 | Bảng tin, đăng bài trải nghiệm/công thức, bản đồ ẩm thực + chỉ đường, đánh giá 4 tiêu chí, kết bạn, nhắn tin 1-1, thông báo thời gian thực, lưu bookmark |
| Khách vãng lai (Guest) | Chọn nút "Đăng nhập với tư cách Khách" | Không cần mật khẩu | Duyệt công khai bảng tin, danh sách quán, bản đồ; thử bấm tương tác để kiểm chứng thông báo yêu cầu đăng nhập |

### Môi trường đã kiểm tra

- **Trình duyệt máy tính:** Google Chrome, Cốc Cốc (trên Windows)
- **Thiết bị di động:** Redmi Note 11T Pro (Android, Google Chrome) — hoạt động ổn định; kết hợp giả lập Chrome DevTools (390×844)
- **Lưu ý khi sử dụng:**
  - Nếu triển khai trên gói miễn phí Render, lần truy cập đầu tiên sau thời gian nghỉ có thể mất khoảng 30–60 giây để máy chủ khởi động lại (`client/src/services/axiosClient.ts` đã cấu hình `timeout: 60000` ms).
  - Chức năng định vị GPS trên bản đồ (`/map`) yêu cầu người dùng cấp quyền vị trí trình duyệt; nếu từ chối, bản đồ mặc định lấy tâm tại Đại học Bách Khoa Hà Nội (`[21.005527, 105.843593]`).
  - Dữ liệu seed mới nhất (124 quán thật, 5 nhóm mẫu, 30 bài viết) đã được nạp và xác nhận hoạt động trực tuyến trên Render.

---

## CAM KẾT CỦA NHÓM

Chúng tôi, các thành viên nhóm 19, cam kết:

1. Báo cáo và sản phẩm là kết quả thực hiện project của nhóm. Mã nguồn, thư viện, mẫu giao diện, hình ảnh, tài liệu và dịch vụ của bên thứ ba đều được ghi rõ nguồn và tuân thủ giấy phép sử dụng.
2. Việc sử dụng AI được khai báo đầy đủ, đúng mức độ trong nhật ký sử dụng AI ở Phụ lục A, các bảng cuối chương và Chương 9.
3. Số liệu, ảnh chụp, kết quả kiểm thử và đánh giá phản ánh đúng phiên bản nộp. Phần chưa hoàn thành hoặc chưa đạt được ghi rõ.
4. Mỗi thành viên hiểu và có thể giải thích phần mình phụ trách, kể cả phần có AI hỗ trợ.
5. Mỗi thành viên commit mã nguồn bằng tài khoản GitHub của chính mình; không commit hộ hoặc dùng chung tài khoản.
6. Nội dung về đóng góp của từng thành viên ở Chương 10 đã được cả nhóm xem xét. Ý kiến chưa thống nhất, nếu có, được ghi lại trong mục đánh giá chéo.
7. Báo cáo, bản demo và repository không chứa dữ liệu cá nhân của người thật, mật khẩu đang sử dụng hay khóa truy cập dịch vụ.

Tình trạng sử dụng AI trong dự án: ☑ Có sử dụng &nbsp;&nbsp; ☐ Không sử dụng

| STT | Họ và tên | MSSV | Nội dung phụ trách chính | Chữ ký |
| :---: | :--- | :--- | :--- | :--- |
| 1 | Trịnh Minh Tuấn (Trưởng nhóm, FE 1) | 20235453 | Kiến trúc FE, Auth/Profile/Posts UI, tích hợp FE–BE, Guest Mode, Lightbox, mở rộng dữ liệu thật | Trịnh Minh Tuấn |
| 2 | Cao Tiến Dũng (BE 2) | 20239754 | Places, Reviews 4 tiêu chí, $geoNear, Socket.IO Notifications, Reports, Admin, Rate Limit | Cao Tiến Dũng |
| 3 | Nguyễn Duy Vương (BE 1) | 20235463 | Khởi tạo repo, Models/DB, Auth JWT, Mailer OTP, Users/Follow/Bookmarks, Posts/Comments/Upload, Postman | Nguyễn Duy Vương |
| 4 | Phan Hoàng Vũ (FE 2) | 20235462 | Tài liệu thiết kế UI/UX, Leaflet Map (Dark Mode, Mobile), Places/Reviews/Notif UI, Hội nhóm /groups, Vitest, React.lazy | Phan Hoàng Vũ |

Hà Nội, ngày `[..]` tháng `12` năm `2026`

---

## LỜI NÓI ĐẦU

Việc tìm kiếm quán ăn ngon, giá hợp lý và đáng tin cậy quanh khu vực đông sinh viên như cụm Bách – Kinh – Xây (Đại học Bách Khoa Hà Nội, Đại học Kinh tế Quốc dân, Đại học Xây dựng Hà Nội) thường bị phân mảnh giữa nhiều mạng xã hội tổng hợp, bài đăng trôi nhanh, quảng cáo lẫn lộn với review thật và thiếu công cụ lọc trực quan theo bán kính địa lý. Nhóm lựa chọn xây dựng HUST-Food — một nền tảng mạng xã hội ẩm thực kết hợp bản đồ tương tác và hệ thống đánh giá 4 tiêu chí minh bạch, giúp người dùng vừa đọc trải nghiệm thực tế và công thức nấu ăn, vừa tìm quán theo vị trí ngay trên trình duyệt.

Để giải quyết bài toán này, nhóm tiếp cận theo kiến trúc monorepo Client–Server gồm ứng dụng web một trang (SPA) viết bằng React 18, TypeScript, Vite, Tailwind CSS, React Leaflet và máy chủ REST API + Socket.IO viết bằng Node.js, Express, TypeScript, MongoDB/Mongoose, tích hợp Cloudinary (lưu ảnh), Nodemailer (SMTP OTP quên mật khẩu), OpenStreetMap (bản đồ nền) và OSRM (tìm đường). Hệ thống sử dụng JWT kèm xoay vòng refresh token để xác thực, kiểm tra dữ liệu bằng Zod và bảo vệ API bằng bộ giới hạn tần suất (rate limiting).

Tại phiên bản mã nguồn `08a09b3` (PR `#14`–`#15` ngày `22–23/12/2026`), sản phẩm đã triển khai 65 REST API (`22` công khai/`optionalAuth`, `43` yêu cầu xác thực trong đó `6` cho quản trị viên), 13 mô hình dữ liệu Mongoose (bổ sung `Group` — Hội nhóm theo chủ đề) với 24 chỉ mục tường minh (bao gồm `2dsphere`, `text` và `unique`), 4 sự kiện Socket.IO đang hoạt động (kèm helper `new_group_message`), 17 tệp màn hình `.tsx` (bổ sung `GroupsPage` `/groups`), tách mã `React.lazy` + `Suspense` (giảm bundle JS chính từ `886,28 kB` xuống `682,31 kB`, `-23,0%`), cùng dữ liệu thật 124 địa điểm ẩm thực (387 món), 5 hội nhóm chủ đề, 25+ tài khoản mẫu (mở rộng thêm 21 sinh viên), đánh giá, bình luận (`≥ 4` bình luận/bài) và 30 bài viết trên bản live. Toàn bộ `44/44` ca kiểm thử tự động (`29` ca tích hợp BE + `15` ca Vitest unit test FE) đều đạt, build cả `client` và `server` thành công, và `impeccable detect` trả về `0` cảnh báo.

Tại ngày `22/12/2026`, dịch vụ backend Render tại `https://hust-food.onrender.com` đã hoạt động trở lại (`200 OK`, phục vụ đủ 124 quán thật và tuyến `/api/v1/friends`); các kiểm thử hiệu năng cục bộ (`50 VU`, `p95` `291,85–365,62 ms`), độ trễ Socket.IO (trung vị `11,55 ms`), `EXPLAIN` MongoDB (`IXSCAN` toàn bộ), và Lighthouse 13.9.1 sau tách mã `React.lazy` (`/` desktop: `Perf 92, A11y 96, BP 100`, `/map` mobile A11y `96`) đều đã được đo trực tiếp. Sản phẩm vẫn còn một số hạn chế cần hoàn thiện: chưa thiết lập CI/CD GitHub Actions/E2E, hiệu năng mobile Lighthouse còn thấp (Perf 62); hệ thống đã triển khai trực tuyến cả backend (https://hust-food.onrender.com) và frontend (https://hust-food-web.onrender.com), đã sửa và commit lỗi nền bản đồ Dark Mode (BUG-010, commit 0cb310f) bằng OpenStreetMap + CSS filter `.hust-dark-tiles` không cần API key, và một số mục bảo mật cần gia cố (đã đẩy và triển khai live bản vá BUG-009 (commit 89bd2ea ngày 27/12/2026): jwt.ts fail-fast và helmet ^9.0.0 trên Render; còn lại cần nâng cấp các gói cảnh báo `npm audit` và chuyển token sang cookie HttpOnly). Báo cáo gồm 10 chương, phần Kết luận và hướng phát triển, Tài liệu tham khảo cùng 7 phụ lục (A–G).

---

## MỤC LỤC

> *Khi chuyển sang Microsoft Word (`.docx`), chèn mục lục tự động bằng References → Table of Contents và nhấn `Ctrl+A` → `F9` để cập nhật số trang.*

- THÔNG TIN SẢN PHẨM NỘP
- CAM KẾT CỦA NHÓM
- LỜI NÓI ĐẦU
- DANH MỤC HÌNH
- DANH MỤC BẢNG
- DANH MỤC THUẬT NGỮ VÀ TỪ VIẾT TẮT
- CHƯƠNG 1. MÔ TẢ BÀI TOÁN VÀ YÊU CẦU NGHIỆP VỤ
- CHƯƠNG 2. KIẾN TRÚC TỔNG THỂ CỦA GIẢI PHÁP
- CHƯƠNG 3. CÔNG NGHỆ WEB FRONTEND
- CHƯƠNG 4. THIẾT KẾ WEB API VÀ GIAO TIẾP DỮ LIỆU
- CHƯƠNG 5. WEB BACKEND, CƠ SỞ DỮ LIỆU VÀ CÁC DỊCH VỤ TÍCH HỢP
- CHƯƠNG 6. AN TOÀN VÀ BẢO MẬT WEB
- CHƯƠNG 7. TRIỂN KHAI ỨNG DỤNG WEB
- CHƯƠNG 8. KIỂM THỬ VÀ ĐÁNH GIÁ GIẢI PHÁP
- CHƯƠNG 9. SỬ DỤNG AI TRONG DỰ ÁN
- CHƯƠNG 10. TỔ CHỨC NHÓM VÀ ĐÓNG GÓP CỦA THÀNH VIÊN
- KẾT LUẬN VÀ HƯỚNG PHÁT TRIỂN
- TÀI LIỆU THAM KHẢO
- PHỤ LỤC (A – G)

---

## DANH MỤC HÌNH

- Hình 1.1. Sơ đồ Use Case tổng quan hệ thống HUST-Food
- Hình 1.2. Biểu đồ hoạt động quy trình gửi đánh giá 4 tiêu chí
- Hình 1.3. Biểu đồ hoạt động quy trình báo cáo vi phạm và kiểm duyệt
- Hình 2.1. Sơ đồ kiến trúc thành phần tổng thể của hệ thống
- Hình 2.2. Biểu đồ tuần tự gửi và đọc tin nhắn thời gian thực
- Hình 2.3. Cấu trúc thư mục của repository HUST-Food
- Hình 3.1. Sơ đồ chuyển màn hình theo quyền truy cập
- Hình 3.2. Cây component của màn hình Bản đồ ẩm thực (FoodMapView)
- Hình 3.3. Màn hình Đăng nhập (/login)
- Hình 3.4. Màn hình Bảng tin cộng đồng (/)
- Hình 3.5. Màn hình Bản đồ ẩm thực (/map, chế độ sáng)
- Hình 3.6. Màn hình Chi tiết quán ăn (/places/:id)
- Hình 3.7. Màn hình Hội nhóm theo kiểu quán (/groups)
- Hình 3.8. Màn hình Bản đồ ẩm thực (/map, chế độ tối sau khi sửa BUG-010)
- Hình 3.9. So sánh màn hình Bảng tin (/) trên máy tính và điện thoại
- Hình 3.10. So sánh màn hình Bản đồ ẩm thực (/map) trên máy tính và điện thoại
- Hình 4.1. Biểu đồ tuần tự xác thực, sự kiện và mất/kết nối lại Socket.IO
- Hình 4.2. Tổng quan 66 operations trong Postman Collection v2.1 và OpenAPI 3.0.3
- Hình 5.1. Biểu đồ hoạt động chuỗi xử lý yêu cầu (Pipeline) Express
- Hình 5.2. Sơ đồ thực thể liên kết ERD Crow's Foot (13 collections MongoDB)
- Hình 6.1. Biểu đồ tuần tự đăng nhập, xoay vòng JWT và đăng xuất
- Hình 6.2. Header HTTP thực tế của https://hust-food.onrender.com/health
- Hình 7.1. Sơ đồ triển khai (UML Deployment Diagram) hệ thống HUST-Food
- Hình 7.2. Lịch sử triển khai trên Render Dashboard
- Hình 7.3. Nhật ký khởi động Backend và kết nối MongoDB Atlas trên Render Dashboard
- Hình 7.4. Giao diện HUST-Food chạy trực tuyến trên Render Static Site
- Hình 8.1. Thời gian phản hồi (p50, p95, p99) kiểm thử tải cục bộ trên 124 quán thật
- Hình 10.2. Biểu đồ lịch sử nhánh Git thực tế (tới 08a09b3, PR #1–#15)

---

## DANH MỤC BẢNG

- Bảng 1.1 – Bảng 1.9 (Chương 1)
- Bảng 2.1 – Bảng 2.8 (Chương 2)
- Bảng 3.1 – Bảng 3.10 (Chương 3)
- Bảng 4.1 – Bảng 4.11 (Chương 4)
- Bảng 5.1 – Bảng 5.9 (Chương 5)
- Bảng 6.1 – Bảng 6.8 (Chương 6)
- Bảng 7.1 – Bảng 7.8 (Chương 7)
- Bảng 8.1 – Bảng 8.13 (Chương 8)
- Bảng 9.1 – Bảng 9.9 (Chương 9)
- Bảng 10.1 – Bảng 10.11 (Chương 10)
- Bảng A.1 – A.2, B.1 – B.2, C.1, E.1, F.1 – F.2, G.1 (Phụ lục)

> *Ghi chú: Khi dán sang Word, sử dụng Insert Caption cho từng bảng/hình rồi cập nhật lại danh mục tự động bằng `Ctrl+A` → `F9`.*

---

## DANH MỤC THUẬT NGỮ VÀ TỪ VIẾT TẮT

| Thuật ngữ, từ viết tắt | Tên đầy đủ | Giải thích |
| :--- | :--- | :--- |
| API | Application Programming Interface | Giao diện lập trình ứng dụng giúp frontend và backend trao đổi dữ liệu |
| CI/CD | Continuous Integration / Continuous Delivery | Tích hợp liên tục và chuyển giao liên tục (tự động kiểm tra, build và triển khai) |
| CORS | Cross-Origin Resource Sharing | Cơ chế của trình duyệt kiểm soát yêu cầu giữa các nguồn (origin) khác nhau |
| CSR | Client-Side Rendering | Kết xuất giao diện tại trình duyệt người dùng (phổ biến với ứng dụng SPA) |
| GeoJSON | Geographic JSON | Định dạng JSON chuẩn hóa dữ liệu không gian (dùng `{ type: 'Point', coordinates: [lng, lat] }`) |
| GPS | Global Positioning System | Hệ thống định vị toàn cầu để xác định vị trí hiện tại của người dùng |
| IDOR | Insecure Direct Object Reference | Lỗ hổng truy cập trái phép đối tượng dữ liệu của người khác khi thiếu kiểm tra quyền sở hữu |
| JWT | JSON Web Token | Mã thông báo có chữ ký số dùng để xác thực phiên làm việc giữa client và server |
| ODM | Object Document Mapping | Kỹ thuật ánh xạ đối tượng trong mã nguồn với tài liệu (document) trong cơ sở dữ liệu NoSQL (như Mongoose) |
| OSM | OpenStreetMap | Nền tảng bản đồ mở cộng đồng, nguồn xác minh tọa độ và tên địa điểm thực tế |
| OSRM | Open Source Routing Machine | Dịch vụ tìm đường đi trên dữ liệu OpenStreetMap |
| OTP | One-Time Password | Mã xác thực dùng một lần gửi qua email khi khôi phục mật khẩu |
| OWASP | Open Worldwide Application Security Project | Tổ chức công bố hướng dẫn và danh sách rủi ro bảo mật web phổ biến (OWASP Top 10) |
| RBAC | Role-Based Access Control | Mô hình phân quyền theo vai trò (`USER`, `ADMIN`) |
| REST | Representational State Transfer | Kiến trúc thiết kế Web API dựa trên tài nguyên và phương thức HTTP |
| SPA | Single-Page Application | Ứng dụng web tải một trang HTML duy nhất và cập nhật giao diện động ở phía client |
| WCAG | Web Content Accessibility Guidelines | Bộ tiêu chuẩn khả năng truy cập nội dung web (hướng tới mức tương phản AA) |
| XSS | Cross-Site Scripting | Lỗ hổng chèn mã kịch bản độc hại vào trang web do trình duyệt hiển thị |

---

# CHƯƠNG 1. MÔ TẢ BÀI TOÁN VÀ YÊU CẦU NGHIỆP VỤ

Chương này xác định bối cảnh bài toán, các tác nhân tham gia, mục tiêu đo được, phạm vi sản phẩm, danh sách yêu cầu chức năng và phi chức năng cùng các quy tắc nghiệp vụ cốt lõi của HUST-Food. Các mã định danh được định nghĩa ở đây (`MT-xx`, `TN-xx`, `FR-xx`, `QT-xx`, `NFR-xx`, `GĐ-xx`) là căn cứ cho thiết kế kiến trúc, cài đặt ở Chương 2–7 và đánh giá ở Chương 8.

## 1.1. Bối cảnh và bài toán

### Bối cảnh và hiện trạng

Khu vực quanh cụm trường Bách – Kinh – Xây (quận Hai Bà Trưng và giáp ranh Đống Đa, Hoàng Mai, Thanh Xuân — Hà Nội) có mật độ sinh viên, giảng viên, nhân viên văn phòng và cư dân rất cao cùng hàng trăm quán ăn bình dân, tiệm bánh, quán cà phê, quán ăn vặt trải rộng khắp các tuyến phố Trần Đại Nghĩa, Lê Thanh Nghị, Tạ Quang Bửu, Bạch Mai, Giải Phóng, Mai Hắc Đế, Triệu Việt Vương, Phạm Ngọc Thạch, Đặng Văn Ngữ, Kim Ngưu, Lạc Trung, Minh Khai, Trường Chinh và Định Công. Hoạt động tìm quán hiện diễn ra hằng ngày theo nhiều cách rời rạc: hỏi bạn bè, lướt nhóm Facebook/TikTok, hoặc xem điểm trên Google Maps và các ứng dụng giao đồ ăn.

### Khó khăn của hiện trạng

1. Thông tin phân mảnh, khó lọc đồng thời theo vị trí và ngân sách: Bài review trên mạng xã hội tổng hợp (nhóm Facebook, TikTok) bị trôi nhanh và không gắn tọa độ GPS nên khó lọc theo bán kính gần người dùng hay theo khoảng giá sinh viên (`< 40.000đ` / `< 50.000đ`). *(Căn cứ: nhận định thực tế của nhóm; `(Khảo sát nhanh 7 sinh viên ngày 05–07/11/2026: 5/7 người thấy hứng thú và cần thiết.)`.)*
2. **Thiếu tiêu chí chấm điểm minh bạch:** Thang điểm sao đơn lẻ trên các nền tảng bản đồ không tách rõ *Hương vị*, *Giá cả*, *Vệ sinh* và *Phục vụ*, khiến người dùng khó phân biệt quán ngon nhưng đắt với quán sạch sẽ, phục vụ nhanh và hợp túi tiền. *(Căn cứ: phân tích đối chiếu các hệ thống tham khảo tại Bảng 1.3.)*
3. **Trộn lẫn quảng cáo và nội dung trải nghiệm:** Trên mạng xã hội tổng hợp thường xuất hiện bài spam hoặc một tài khoản đánh giá lặp lại nhiều lần để nâng điểm quán.
4. Tách rời giữa chia sẻ cộng đồng và công cụ khám phá quán: Người dùng phải chuyển qua lại giữa ứng dụng đọc review, ứng dụng bản đồ để tìm đường và ứng dụng nhắn tin để rủ bạn đi ăn.

### Nhu cầu và lý do lựa chọn giải pháp web

Người dùng cần một nền tảng tập trung kết hợp ba trụ cột: (1) Bảng tin mạng xã hội (review trải nghiệm gắn quán & công thức nấu ăn), (2) Bản đồ ẩm thực tương tác (quét quán theo bán kính và chỉ đường ngay trong ứng dụng), và (3) Đánh giá 4 tiêu chí minh bạch (chặn đánh giá trùng lặp). Một ứng dụng web responsive phù hợp hơn ứng dụng cài đặt riêng vì sinh viên và thực khách cần tra cứu nhanh trên cả điện thoại (khi đang di chuyển tìm quán) lẫn máy tính xách tay (khi học nhóm, lên kế hoạch ăn uống), không muốn tốn dung lượng cài đặt, và cần cập nhật tức thời các tương tác xã hội (thông báo, nhắn tin, lời mời kết bạn).

### Phát biểu bài toán

Sinh viên và cộng đồng yêu ẩm thực quanh khu vực Bách – Kinh – Xây (Hà Nội) gặp khó khăn khi tìm kiếm địa điểm ăn uống đáng tin cậy do bài review phân tán trên mạng xã hội, thiếu điểm đánh giá chi tiết theo nhiều tiêu chí và khó lọc nhanh theo bán kính hay khoảng giá. Sản phẩm HUST-Food giúp người dùng khám phá quán ăn thật trên bản đồ tương tác kèm chỉ đường trực tiếp, đọc và chia sẻ bài review hoặc công thức nấu ăn, đánh giá quán theo 4 tiêu chí minh bạch, kết bạn/nhắn tin rủ nhau đi ăn ngay trên trình duyệt, đồng thời cung cấp công cụ báo cáo và kiểm duyệt nội dung cho quản trị viên.

## 1.2. Người dùng và các bên liên quan

**Bảng 1.1. Các tác nhân của hệ thống**

| Mã | Tác nhân | Mô tả | Nhu cầu chính | Thiết bị, bối cảnh sử dụng |
| :---: | :--- | :--- | :--- | :--- |
| `TN-01` | Khách vãng lai (Guest) | Người chưa đăng nhập, chọn "Đăng nhập với tư cách Khách" | Xem nhanh bảng tin, tìm/lọc danh bạ quán, xem bản đồ & chi tiết quán mà chưa cần tạo tài khoản | Điện thoại (4G/Wi-Fi khi đi ngoài phố) hoặc máy tính xách tay |
| `TN-02` | Thành viên đã đăng ký (`USER`) | Thực khách, reviewer, tác giả bài viết, người đóng góp quán ăn | Đăng bài trải nghiệm/công thức, viết/sửa/xóa review 4 tiêu chí, thêm quán mới, lưu bookmark, theo dõi, kết bạn, nhắn tin 1-1, báo cáo vi phạm | Điện thoại (thao tác một tay khi tìm quán/chụp ảnh) và máy tính (viết bài, quản lý hồ sơ) |
| `TN-03` | Quản trị viên (`ADMIN`) | Ban điều hành cộng đồng HUST-Food | Xem thống kê, kiểm duyệt báo cáo (giữ nguyên/ẩn bài hoặc review), khóa/mở khóa tài khoản vi phạm, xóa mềm quán ăn | Chủ yếu máy tính xách tay, mạng ổn định |
| `TN-04` | Cloudinary (hệ thống ngoài) | Dịch vụ lưu trữ và phân phối hình ảnh | Nhận ảnh upload qua stream từ backend và trả URL HTTPS an toàn | API Server ↔ Cloud |
| `TN-05` | Máy chủ SMTP / Nodemailer (hệ thống ngoài) | Dịch vụ gửi email giao dịch | Gửi mã OTP và liên kết đặt lại mật khẩu cho người dùng | API Server ↔ SMTP |
| `TN-06` | OpenStreetMap (hệ thống ngoài) | Nguồn dữ liệu bản đồ nền và tọa độ thực tế | Cung cấp tile bản đồ cho Leaflet mà không đòi hỏi khóa API trả phí | Trình duyệt ↔ Tile Server |
| `TN-07` | OSRM Routing Server (hệ thống ngoài) | Dịch vụ tìm đường công cộng | Tính toán tuyến đường đi bộ/lái xe và hướng dẫn từng chặng bằng tiếng Việt trên bản đồ | Trình duyệt ↔ `router.project-osrm.org` |

Cách thu thập thông tin về người dùng: Khảo sát trực tiếp 7 sinh viên trong khoảng ngày 05–07/11/2026 (5/7 người phản hồi hứng thú và thấy sản phẩm cần thiết), kết hợp đóng vai trong nhóm 4 thành viên và ghi nhận góp ý qua HUST_Food_fix.docx.

*Nhận xét:* `TN-02` (Thành viên đã đăng ký) là tác nhân chính tạo nội dung và tương tác cốt lõi; nhu cầu xem nhanh không rào cản của `TN-01` có thể xung đột với nhu cầu chống spam và trách nhiệm nội dung của `TN-03`, vì vậy hệ thống cho phép `TN-01` chỉ đọc dữ liệu công khai và yêu cầu đăng nhập khi thực hiện mọi thao tác ghi hoặc xem trang riêng tư.

## 1.3. Mục tiêu sản phẩm

**Bảng 1.2. Mục tiêu sản phẩm**

| Mã | Mục tiêu | Chỉ số đo | Ngưỡng đạt | Cách đo |
| :---: | :--- | :--- | :--- | :--- |
| `MT-01` | Tập hợp dữ liệu địa điểm ẩm thực thật phân bố đều quanh khu vực Bách – Kinh – Xây | Số quán thật có tọa độ OSM hợp lệ trong bán kính 3 km phủ đủ 8 hướng (N, NE, E, SE, S, SW, W, NW) | ≥ 100 quán thật, không có hướng nào 0 quán, `maxDistKm ≤ 3,05 km` | Chạy script kiểm toán không gian trên `server/src/utils/realPlacesData.ts` |
| `MT-02` | Minh bạch hóa đánh giá quán ăn và ngăn chặn trùng lặp spam | Tỉ lệ review vượt qua quy tắc 1 review/người/quán và tự động cập nhật `averageRatings` | 100% ca kiểm thử trùng lặp bị chặn; sai số điểm trung bình = 0 | Bộ kiểm thử tự động `server/tests/be2.test.ts` |
| `MT-03` | Cung cấp trải nghiệm duyệt bản đồ, bảng tin và chi tiết quán ổn định trên cả máy tính và điện thoại | Lỗi vỡ giao diện từ công cụ `impeccable detect`; kiểm tra responsive từ chiều rộng di động `360–430 px` | `0` cảnh báo `impeccable detect`; không cuộn ngang trên mobile `(Lighthouse 13.9.1: Accessibility 96, Desktop / Perf 92, Mobile Perf 62)` | Chạy `impeccable detect client/src/` và kiểm tra trực tiếp trên trình duyệt |
| `MT-04` | Hoàn thiện chu trình cộng đồng đầy đủ (tìm quán → đánh giá → chia sẻ → kết nối → kiểm duyệt) trên web triển khai online | Tỉ lệ yêu cầu mức `Must` hoàn thành + số test tự động đạt + bản demo online truy cập được qua HTTPS | 100% test tự động đạt; ≥ 90% yêu cầu `Must` hoàn thành; demo online hoạt động | Ma trận truy vết Bảng 8.8, `npm --prefix server test`, kiểm tra URL deploy |

## 1.4. Khảo sát hệ thống tham khảo

**Bảng 1.3. So sánh các hệ thống tham khảo**

| Tiêu chí | Google Maps | Foody / ShopeeFood | HUST-Food (dự kiến ở GĐ phân tích) |
| :--- | :--- | :--- | :--- |
| Đối tượng người dùng | Đại chúng toàn cầu tìm địa điểm và chỉ đường | Người dùng Việt Nam tìm quán và đặt giao đồ ăn | Cộng đồng yêu ẩm thực, sinh viên quanh Bách – Kinh – Xây |
| Chức năng chính | Bản đồ, chỉ đường, đánh giá 1–5 sao, ảnh địa điểm | Danh bạ quán, thực đơn, đánh giá, đặt giao hàng | Bảng tin review + công thức nấu ăn, bản đồ quét bán kính + chỉ đường, đánh giá 4 tiêu chí, kết bạn & nhắn tin |
| Điểm mạnh nổi bật | Dữ liệu địa điểm rất lớn, chỉ đường chính xác cao | Thực đơn & giá chi tiết, gắn liền dịch vụ giao hàng | Tập trung review thực tế địa phương, chấm điểm 4 tiêu chí tách bạch, giao diện gọn không bị quảng cáo bán hàng lấn át |
| Hạn chế | Điểm sao chung (không tách Hương vị/Giá/Vệ sinh/Phục vụ); không có bảng tin công thức & nhắn tin cộng đồng | Thiên về thương mại/khuyến mãi đặt món; khó kết nối kết bạn/chia sẻ công thức | Dữ liệu ban đầu nhỏ hơn nhiều (tập trung bán kính 3 km quanh Bách – Kinh – Xây); phụ thuộc OSRM/OSM miễn phí |
| Công nghệ web đáng chú ý | Bản đồ vector WebGL, dữ liệu không gian quy mô lớn | Web + Mobile App, tìm kiếm lọc đa tiêu chí | React 18 SPA, React Leaflet + OpenStreetMap, MongoDB `2dsphere` `$geoNear`, Socket.IO |
| Chi phí sử dụng cho sinh viên | Miễn phí | Miễn phí tra cứu (có phí giao hàng) | Miễn phí hoàn toàn, không thương mại hóa |

*Nhận xét:* HUST-Food kế thừa trải nghiệm bản đồ + bán kính của Google Maps và cấu trúc thực đơn/khoảng giá của Foody, đồng thời chọn làm khác bằng cách kết hợp bảng tin bài viết + công thức nấu ăn + chấm điểm 4 tiêu chí + kết nối bạn bè/nhắn tin trong cùng một ứng dụng web nhẹ.

## 1.5. Phạm vi, giả định và ràng buộc

**Bảng 1.4. Phạm vi sản phẩm**

| Nhóm chức năng | Trong phạm vi | Ngoài phạm vi | Lý do |
| :--- | :--- | :--- | :--- |
| Tài khoản & xác thực | Đăng ký, đăng nhập JWT, refresh token xoay vòng, đăng xuất, quên/đặt lại MK qua OTP, đổi MK, chế độ Khách | Đăng nhập OAuth 2.0 (Google/Facebook), xác thực 2 yếu tố (2FA) | Ưu tiên hoàn thiện luồng xác thực chuẩn và chế độ Khách trong thời gian học phần |
| Hồ sơ & xã hội | Hồ sơ cá nhân, theo dõi (Follow), lưu Bookmark bài/quán, kết bạn (gửi/chấp nhận/hủy), nhắn tin 1-1 thời gian thực | Nhắn tin nhóm, gọi thoại/video (WebRTC), chia sẻ ảnh/file trong chat | Chức năng chat 1-1 đã đủ đáp ứng nhu cầu rủ đi ăn; WebRTC vượt phạm vi học phần |
| Bảng tin & nội dung | Bài viết `EXPERIENCE` gắn quán và `RECIPE` có nguyên liệu/bước làm, tìm kiếm full-text, trending tags, thả Yummy, bình luận 2 cấp, xem ảnh phóng to (Lightbox) | Đăng video ngắn (Reels), biên tập văn bản giàu định dạng (WYSIWYG), gợi ý bằng AI/ML | Tránh phát sinh chi phí lưu trữ/xử lý video và giữ hệ thống gọn nhẹ |
| Quán ăn & đánh giá | Danh bạ quán, lọc/sắp xếp, đóng góp/sửa quán, thực đơn & giờ mở cửa, đánh giá 4 tiêu chí (1 review/người/quán), tự động tính `averageRatings` | Đặt bàn trực tuyến, thanh toán hóa đơn, giao đồ ăn | Không phải ứng dụng thương mại điện tử hay giao hàng |
| Bản đồ tương tác | Leaflet + OpenStreetMap, `$geoNear` bán kính 500 m–5 km, GPS, tìm đường OSRM đi bộ/lái xe | Dẫn đường giọng nói thời gian thực, bản đồ mật độ giao thông | OSRM miễn phí chỉ hỗ trợ tính tuyến đường cơ bản |
| Kiểm duyệt & quản trị | Báo cáo vi phạm bài viết/review, Dashboard thống kê, xử lý báo cáo (ẩn nội dung), khóa/mở khóa tài khoản, xóa mềm quán | Duyệt bài tự động bằng AI, nhật ký kiểm toán (audit log) riêng biệt | Đủ cho quy mô cộng đồng thử nghiệm của học phần |

### Giả định

- `GĐ-01`: Quy mô thử nghiệm trong học phần tối đa khoảng 50–200 người dùng đồng thời trên hạ tầng gói miễn phí.
- `GĐ-02`: Thực đơn và giá tham khảo của 124 địa điểm mẫu trong `realPlacesData.ts` được thu thập tại thời điểm 12/2026 từ nguồn công khai, có thể thay đổi theo thời gian thực tế tại quán.
- `GĐ-03`: Hình ảnh minh họa món ăn/không gian của dữ liệu seed sử dụng URL công khai Unsplash (không hotlink ảnh fanpage quán); ảnh người dùng tự tải lên đi qua Cloudinary (hoặc thư mục `uploads/` cục bộ khi chưa cấu hình khóa Cloudinary).
- `GĐ-04`: Người dùng có kết nối Internet để tải tile bản đồ OpenStreetMap và gọi dịch vụ chỉ đường OSRM.

### Ràng buộc

- **Thời gian & nhân lực:** Nhóm 4 sinh viên thực hiện song song với các học phần khác trong học kỳ 2026.1 (kế hoạch ban đầu 4 tuần, lịch sử commit thực tế từ `21/10/2026` đến `21/12/2026`).
- **Chi phí hạ tầng:** Chỉ sử dụng gói miễn phí (Render Free Web Service, MongoDB Atlas Free M0, Cloudinary Free, OpenStreetMap/OSRM công cộng).
- **Dữ liệu & bản quyền:** Không lưu dữ liệu cá nhân thật ngoài tài khoản kiểm thử của nhóm; không lưu khóa API/mật khẩu/tệp `.env` lên Git.
- **Yêu cầu học phần:** Báo cáo theo mẫu IT4409, giao diện tiếng Việt (`lang="vi"`), có triển khai online qua HTTPS và minh chứng đóng góp commit của từng thành viên.

## 1.6. Yêu cầu chức năng

### 1.6.1. Tổng quan chức năng

![Hình 1.1 - Use Case HUST-Food](../images/diagrams/fig-1-1.png)

**Hình 1.1. Sơ đồ Use Case tổng quan hệ thống HUST-Food**

*Giải thích:* Hệ thống tổ chức thành 4 nhóm chức năng phục vụ 3 vai trò người dùng. Khách vãng lai (`TN-01`) chỉ tiếp cận các chức năng đọc công khai (bảng tin, danh bạ quán, bản đồ), mọi thao tác tương tác sẽ bật thông báo yêu cầu đăng nhập. Thành viên (`TN-02`) sử dụng trọn vẹn luồng khám phá, đóng góp và kết nối xã hội. Quản trị viên (`TN-03`) thừa hưởng quyền thành viên và có thêm phân hệ kiểm duyệt, thống kê và quản lý người dùng.

### 1.6.2. Danh sách yêu cầu chức năng

**Bảng 1.5. Danh sách yêu cầu chức năng**

| Mã | Tên chức năng | Tác nhân | Mô tả | Ưu tiên | Đặc thù web | Tiêu chí chấp nhận |
| :---: | :--- | :---: | :--- | :---: | :--- | :--- |
| `FR-01` | Đăng ký tài khoản | `TN-01` | Tạo tài khoản mới với username, email, mật khẩu, họ tên | Must | — | (1) Chặn trùng email/username (400); (2) Mật khẩu ≥ 6 ký tự được băm bcrypt; (3) Trả access & refresh token |
| `FR-02` | Đăng nhập, làm mới & đăng xuất phiên | `TN-01`, `TN-02` | Đăng nhập bằng email hoặc username; tự gia hạn phiên khi 401; thu hồi khi logout | Must | JWT rotation | (1) Tài khoản `BANNED` bị chặn (403); (2) Refresh token cũ không dùng lại được sau khi xoay vòng; (3) Logout xóa refresh token trong DB |
| `FR-03` | Quên, đặt lại & đổi mật khẩu | `TN-01`, `TN-02` | Gửi OTP 6 ký tự qua email (hiệu lực 15 phút) để đặt lại MK; đổi MK khi đã đăng nhập | Should | Email SMTP | (1) Token OTP được băm SHA-256 trong DB; (2) Hết hạn sau 15 phút; (3) Đổi MK yêu cầu khớp MK hiện tại |
| `FR-04` | Chế độ Khách vãng lai | `TN-01` | Cho phép xem nội dung công khai không cần đăng nhập | Must | Client guard + Backend public API | (1) Xem được feed, danh bạ quán, bản đồ; (2) Mọi nút tương tác/tuyến bảo vệ hiển thị Toast kèm nút "Đăng nhập" |
| `FR-05` | Xem & cập nhật hồ sơ cá nhân | `TN-02` | Xem hồ sơ công khai theo username, bài đã đăng/quán đã đóng góp; sửa họ tên, bio, avatar | Must | Upload ảnh | (1) Bio tối đa 250 ký tự; (2) Không cho gửi trường `role`/`status` |
| `FR-06` | Theo dõi người dùng (Follow) | `TN-02` | Bật/tắt theo dõi người khác, xem danh sách followers/following & Top Reviewers | Should | Realtime notif | (1) Unique index chặn follow trùng; (2) Không cho tự follow; (3) Cập nhật bộ đếm followers/following |
| `FR-07` | Lưu Bookmark (Quán/Bài) | `TN-02` | Lưu và quản lý danh sách quán ăn, bài viết yêu thích | Must | — | (1) Toggle lưu/bỏ lưu cập nhật `bookmarksCount`/`savesCount`; (2) Lọc riêng tab Quán & Bài |
| `FR-08` | Danh bạ & lọc quán ăn | `TN-01`, `TN-02` | Liệt kê quán có tìm kiếm text, lọc danh mục/giá/điểm/đang mở cửa, sắp xếp & phân trang cursor | Must | Cursor pagination | (1) Tìm khớp tên, địa chỉ, tên món trong menu; (2) Không lặp bản ghi khi tải thêm trang; (3) Giới hạn `limit ≤ 50` |
| `FR-09` | Xem chi tiết quán ăn | `TN-01`, `TN-02` | Hiển thị ảnh, giờ mở cửa, khoảng giá, thực đơn, điểm 4 tiêu chí, danh sách review & bài viết gắn quán | Must | — | (1) Trả thêm cờ `isBookmarked` & `myReview` nếu đã đăng nhập; (2) Chuyển thẳng tới `/map?placeId=...` |
| `FR-10` | Đóng góp, sửa & xóa mềm quán ăn | `TN-02`, `TN-03` | Thêm quán mới kèm tọa độ; người tạo sửa quán của mình; Admin xóa mềm (`HIDDEN`) | Must | GeoJSON | (1) Chặn user khác sửa quán (403); (2) Chỉ `ADMIN` được `DELETE`; (3) Quán xóa mềm ẩn khỏi danh sách & bản đồ |
| `FR-11` | Đánh giá 4 tiêu chí & tính điểm | `TN-02` | Chấm điểm Hương vị, Giá cả, Vệ sinh, Phục vụ (1–5), nội dung & ảnh; tự tính lại `averageRatings` | Must | Aggregation DB | (1) Mỗi user tối đa 1 review/quán (`unique index`); (2) `overall` tự làm tròn 1 chữ số thập phân; (3) Sửa một phần điểm giữ nguyên các tiêu chí khác |
| `FR-12` | Lọc, sửa & xóa đánh giá | `TN-01`, `TN-02`, `TN-03` | Lọc review theo số sao, có ảnh; tác giả sửa/xóa, Admin xóa | Must | — | (1) Chặn người không phải tác giả sửa (403); (2) Sau khi sửa/xóa, điểm quán tự tính lại về đúng giá trị (hoặc 0 nếu hết review) |
| `FR-13` | Bản đồ ẩm thực tương tác & `$geoNear` | `TN-01`, `TN-02` | Hiển thị ghim quán trên Leaflet theo bán kính 500 m–5 km quanh GPS hoặc tâm HUST | Must | Geolocation, `2dsphere` | (1) Lọc đồng thời theo bán kính, danh mục, giá `< 50k`, điểm sao; (2) Trả kèm `distanceMeters` làm tròn mét |
| `FR-14` | Chỉ đường ngay trên bản đồ | `TN-01`, `TN-02` | Vẽ tuyến đường đi bộ / lái xe tới quán kèm các bước hướng dẫn tiếng Việt | Should | OSRM API | (1) Đổi giữa `walking`/`driving` cập nhật tuyến; (2) Fallback đường thẳng nếu OSRM lỗi |
| `FR-15` | Tải ảnh lên | `TN-02` | Tải tối đa 5 ảnh (`.jpg`, `.png`, `.webp`, ≤ 5 MB/ảnh) lên Cloudinary (hoặc `uploads/` cục bộ) | Must | Multipart stream | (1) Chặn sai MIME hoặc vượt 5 MB/5 ảnh (400); (2) Trả danh sách URL HTTPS |
| `FR-16` | Đăng, sửa, xóa bài viết (`EXPERIENCE` / `RECIPE`) | `TN-02` | Đăng bài review gắn quán hoặc công thức có độ khó, thời gian, chi phí, nguyên liệu, các bước | Must | — | (1) Chỉ tác giả/Admin xóa; (2) Hiển thị ảnh đúng tỉ lệ gốc (`object-contain`), bấm mở Lightbox phóng to/thu nhỏ |
| `FR-17` | Bảng tin, tìm kiếm & trending tags | `TN-01`, `TN-02` | Duyệt bảng tin theo tab (Tất cả / Trải nghiệm / Công thức / Đang theo dõi), tìm full-text, xem `#tag` nổi bật | Must | Cursor pagination | (1) Tải thêm bằng `nextCursor` không trùng; (2) Tìm khớp tiêu đề, nội dung và tên nguyên liệu |
| `FR-18` | Thả Yummy & Bình luận đa cấp | `TN-02` | Thả/bỏ thả Yummy; xem và gửi bình luận gốc + trả lời (2 cấp), xóa bình luận của mình | Must | — | (1) Unique index chặn Yummy trùng; (2) Cập nhật `yummyCount`, `commentsCount`, `repliesCount` |
| `FR-19` | Kết bạn | `TN-02` | Xem gợi ý, gửi/chấp nhận lời mời, hủy kết bạn, xem trạng thái kết bạn trên hồ sơ | Should | Socket.IO | (1) Khóa `pairKey` chuẩn hóa đảm bảo 1 quan hệ/cặp user; (2) Emit `friend_update` realtime |
| `FR-20` | Nhắn tin 1-1 thời gian thực | `TN-02` | Danh sách hội thoại đã tồn tại (kiểu Messenger), gửi/nhận tin tức thời, đếm tin chưa đọc & đánh dấu đã đọc | Should | Socket.IO | (1) Nội dung 1–2000 ký tự; (2) Đọc hội thoại tự đánh dấu `isRead` và emit `messages_read` |
| `FR-21` | Thông báo thời gian thực | `TN-02` | Chuông thông báo cho `YUMMY`, `COMMENT`, `FOLLOW`, `FRIEND_REQUEST`, `FRIEND_ACCEPT` | Must | Socket.IO | (1) Chống spam thông báo chưa đọc trùng; (2) Hỗ trợ đánh dấu đọc từng mục / tất cả |
| `FR-22` | Báo cáo vi phạm | `TN-02` | Gửi báo cáo bài viết hoặc review kèm lý do và mô tả | Must | Rate limit | (1) Giới hạn 10 báo cáo/giờ/IP; (2) Chặn báo cáo trùng |
| `FR-23` | Quản trị Admin (Thống kê, duyệt báo cáo, khóa user) | `TN-03` | Dashboard thống kê số lượng user/quán/bài/report; duyệt báo cáo (giữ/ẩn); khóa/mở khóa tài khoản | Must | RBAC `ADMIN` | (1) Chặn `USER` thường với 403; (2) Ẩn review qua báo cáo tự gọi `recalculatePlaceRatings`; (3) User `BANNED` bị chặn cả API lẫn Socket |
| `FR-24` | Giao diện Sáng/Tối (Light/Dark Mode) | `TN-01`, `TN-02`, `TN-03` | Chuyển đổi theme và lưu tùy chọn trong `localStorage` | Could | CSS Variables / Tailwind | Giữ đồng bộ tương phản đạt WCAG AA ở cả hai chế độ |
| `FR-25` | Xem ảnh phóng to (Image Lightbox) | `TN-01`, `TN-02` | Nền đen đặc toàn màn hình, phóng to/thu nhỏ 4 nấc (`1x → 1.4x → 1.85x → 2.4x`), toàn màn hình, điều hướng phím tắt | Could | Fullscreen API | Hỗ trợ phím `Esc`, `←`, `→`, `+`, `-`; hoạt động cả với ảnh nhỏ |
| `FR-26` | Trang thông tin công khai | `TN-01`, `TN-02` | Giới thiệu (`/about`), Điều khoản (`/terms`), Quy chuẩn cộng đồng (`/guidelines`), Liên hệ (`/contact`) | Could | — | Truy cập được ngay cả trước khi đăng nhập |
| `FR-27` | Dữ liệu dự phòng ngoại tuyến (offline/demo fallback) | `TN-01`, `TN-02` | Khi mất kết nối mạng tới backend, hiển thị dữ liệu mẫu thật 24 quán & 6 bài viết | Could | Axios network detect | Không vỡ trang trắng khi backend tạm ngừng phản hồi |
| `FR-28` | Hội nhóm theo kiểu quán *(mở rộng PR `#15`)* | `TN-01`, `TN-02` | Xem/tìm nhóm công khai & của tôi, tạo nhóm (công khai/riêng tư), tham gia/rời nhóm, đăng bài trong nhóm | Should | `Group` model + `/groups` | (1) Chỉ thành viên xem nhóm riêng tư; (2) Cập nhật `membersCount`, `postsCount` |

*Nhận xét:* Trong 28 yêu cầu chức năng (chuẩn hóa từ danh sách `F01–F25` ban đầu cộng thêm các tính năng hoàn thiện như Chế độ Khách, Kết bạn, Nhắn tin 1-1, Image Lightbox và Hội nhóm theo kiểu quán `FR-28`), có 18 yêu cầu mức `Must`, 6 yêu cầu `Should` và 4 yêu cầu `Could`. Các yêu cầu đặc thù web quan trọng nhất định hướng kiến trúc Chương 2 là: `FR-13` (truy vấn không gian `2dsphere` `$geoNear`), `FR-19`/`FR-20`/`FR-21` (giao tiếp hai chiều thời gian thực Socket.IO), `FR-15` (tải tệp đa phần lên Cloudinary), `FR-02` (JWT refresh rotation) và `FR-08`/`FR-17` (cursor pagination).

## 1.7. Quy trình nghiệp vụ chính

### 1.7.1. Quy trình gửi đánh giá 4 tiêu chí và cập nhật điểm quán

*Mục đích:* Cho phép thành viên (`TN-02`) chấm điểm một quán ăn theo 4 tiêu chí, đảm bảo không gửi trùng và điểm trung bình quán được cập nhật chính xác ngay sau khi lưu. *Điều kiện bắt đầu:* Người dùng đã đăng nhập và mở trang chi tiết quán (`/places/:id`). *Điều kiện kết thúc:* Điểm quán mới hiển thị trên UI hoặc báo lỗi rõ ràng.

![Hình 1.2 - Activity Đánh giá 4 tiêu chí](../images/diagrams/fig-1-2.png)

**Hình 1.2. Biểu đồ hoạt động (Activity Diagram) quy trình gửi đánh giá 4 tiêu chí**

**Bảng 1.6. Các bước của quy trình gửi đánh giá 4 tiêu chí**

| Bước | Tác nhân | Hành động | Dữ liệu vào, ra | Quy tắc, ngoại lệ |
| :---: | :--- | :--- | :--- | :--- |
| 1 | `TN-02` | Mở chi tiết quán, chọn điểm 4 tiêu chí (1–5), viết nội dung, chọn tối đa 5 ảnh | Input: `ratings`, `content`, `files` | `QT-01`, `QT-04`; nếu là Khách thì hiện Toast đăng nhập (`FR-04`) |
| 2 | Frontend | Upload ảnh (nếu có) qua `/upload/images` | Ra: `images: string[]` | Sai MIME hoặc > 5 MB bị chặn 400 |
| 3 | Backend | Kiểm tra JWT, validate Zod, kiểm tra `Place.exists({ status: 'ACTIVE' })` và kiểm tra trùng | Ra: lỗi 401/404/400 nếu sai | `QT-02` |
| 4 | MongoDB | Lưu review mới; hook `pre('save')` tự tính `overall`; `unique index (placeId, authorId)` chặn ghi đè đồng thời | Lỗi `11000` chuyển thành `400 DUPLICATE_REVIEW` | `QT-02` |
| 5 | Backend | Chạy Aggregation tính lại trung bình 4 tiêu chí từ toàn bộ review `PUBLISHED` và cập nhật `Place` | Ra: `201 Created` kèm `updatedPlaceStats` | `QT-03` |

### 1.7.2. Quy trình báo cáo vi phạm và kiểm duyệt nội dung

*Mục đích:* Xử lý nội dung spam/sai lệch từ cộng đồng do `TN-02` báo cáo và `TN-03` kiểm duyệt. *Điều kiện bắt đầu:* Thành viên bấm "Báo cáo" trên một bài viết hoặc review. *Điều kiện kết thúc:* Báo cáo chuyển sang `RESOLVED` (đã ẩn nội dung) hoặc `REJECTED` (giữ nguyên).

![Hình 1.3 - Activity Báo cáo & Kiểm duyệt](../images/diagrams/fig-1-3.png)

**Hình 1.3. Biểu đồ hoạt động (Activity Diagram) quy trình báo cáo vi phạm và kiểm duyệt**

| Bước | Tác nhân | Hành động | Dữ liệu vào, ra | Quy tắc, ngoại lệ |
| :---: | :--- | :--- | :--- | :--- |
| 1 | `TN-02` | Gửi báo cáo cho `POST` hoặc `REVIEW` kèm lý do | `targetType`, `targetId`, `reason`, `description` | `QT-08`: tối đa 10 báo cáo/giờ/IP |
| 2 | Backend | Kiểm tra đối tượng tồn tại, lưu bản ghi `Report` (`PENDING`) | `201 Created` | Chặn báo cáo trùng nếu còn `PENDING` |
| 3 | `TN-03` | Đăng nhập quyền `ADMIN`, duyệt danh sách báo cáo tại `/admin` | `GET /api/v1/admin/reports` | `QT-06`: user thường nhận 403 |
| 4 | `TN-03` | Chọn giữ nguyên (`REJECTED`) hoặc ẩn nội dung (`RESOLVED` + `HIDE`) | `PATCH /api/v1/admin/reports/:id` | Nếu ẩn `REVIEW`, backend bắt buộc tính lại điểm quán (`QT-03`) |

## 1.8. Quy tắc nghiệp vụ

**Bảng 1.7. Các quy tắc nghiệp vụ**

| Mã | Nội dung quy tắc | Yêu cầu liên quan | Nơi kiểm soát |
| :---: | :--- | :---: | :--- |
| `QT-01` | Mỗi tiêu chí đánh giá (`taste`, `price`, `hygiene`, `service`) là số nguyên từ 1 đến 5; điểm `overall` = trung bình cộng 4 tiêu chí, làm tròn 1 chữ số thập phân | `FR-11`, `FR-12` | Máy chủ (Zod + hook `pre('save')` + Aggregation) |
| `QT-02` | Mỗi tài khoản chỉ được tạo tối đa 1 đánh giá cho mỗi quán ăn | `FR-11` | Máy chủ (`Review.exists`) + Cơ sở dữ liệu (`unique index { placeId, authorId }`) |
| `QT-03` | Điểm `averageRatings` và `totalReviews` của quán chỉ tính trên các đánh giá `status = 'PUBLISHED'`, phải tính lại sau mọi thao tác tạo/sửa/xóa/ẩn review | `FR-11`, `FR-12`, `FR-23` | Máy chủ (`recalculatePlaceRatings`) |
| `QT-04` | Mỗi lần tải ảnh chỉ chấp nhận `.jpg`, `.jpeg`, `.png`, `.webp`, tối đa 5 MB/ảnh và tối đa 5 ảnh/lần | `FR-15` | Trình duyệt (UX) + Máy chủ (Multer filter/limits) |
| `QT-05` | Tài khoản có `status = 'BANNED'` bị từ chối đăng nhập, làm mới token, gọi API cần xác thực và kết nối Socket.IO | `FR-02`, `FR-23` | Máy chủ (`auth.service`, `auth.middleware`, `socket.ts`) |
| `QT-06` | Chỉ chủ sở hữu được sửa/xóa bài viết, review, quán ăn do mình tạo; chỉ `ADMIN` được gọi `/admin/*`, xóa mềm quán hoặc ẩn nội dung của người khác | `FR-10`, `FR-12`, `FR-16`, `FR-23` | Máy chủ (`requireRole` + kiểm tra `authorId`/`createdBy`) |
| `QT-07` | Hai người dùng chỉ có tối đa 1 quan hệ kết bạn chuẩn hóa theo `pairKey = [idA, idB].sort().join(':')`; hội thoại nhắn tin dùng chung `conversationKey` tương tự | `FR-19`, `FR-20` | Máy chủ + Cơ sở dữ liệu (`unique` trên `pairKey`) |
| `QT-08` | Chống spam: giới hạn tần suất theo IP (500 req/15p toàn API; 20 POST/15p auth; 30 ghi/1p; 10 báo cáo/1h) và chống tạo thông báo chưa đọc trùng cho `FOLLOW`/`YUMMY`/`FRIEND_REQUEST`/`FRIEND_ACCEPT` | `FR-02`, `FR-21`, `FR-22` | Máy chủ (`rateLimit.middleware.ts`, `hasUnreadNotification`) |

## 1.9. Yêu cầu phi chức năng

**Bảng 1.8. Các yêu cầu phi chức năng**

| Mã | Nhóm yêu cầu | Yêu cầu | Ngưỡng đạt | Cách kiểm chứng |
| :---: | :--- | :--- | :--- | :--- |
| `NFR-01` | Hiệu năng | Thời gian phản hồi các API truy vấn danh sách & `$geoNear` | Phân vị 95 (p95) < 500 ms ở tải thử nghiệm 50 người dùng ảo *(giảm so với 10.000 do ràng buộc gói miễn phí `GĐ-01`)* | Đạt cục bộ: `p95 = 291,85 ms` (`API-31`), `365,62 ms` (`API-32`), `0%` lỗi ở `50 VU` (`mongodb-memory-server`, mục 8.3) |
| `NFR-02` | Hiệu năng | Tốc độ tải và hiển thị trang chính (Bảng tin / Khám phá quán) | LCP < 2,5 s trên desktop, điểm Performance Lighthouse ≥ 80 | Desktop / đạt (Perf 92, LCP 1,6 s); Desktop /map: Perf 76, LCP 3,8 s; Mobile: Perf 62, LCP 6,7–9,4 s — mục 8.4 |
| `NFR-03` | Thời gian thực | Độ trễ đẩy thông báo/tin nhắn qua Socket.IO | < 1 giây trong điều kiện mạng ổn định | Kịch bản kiểm tra thủ công `server/tests/socket.manual.ts` |
| `NFR-04` | Tương thích, di động | Hiển thị và thao tác trọn vẹn trên điện thoại | Không vỡ bố cục, không cuộn ngang từ chiều rộng 360–390 px; vùng chạm nút chính ≥ 44 px | Kiểm tra thủ công đa thiết bị + `impeccable detect` |
| `NFR-05` | Bảo mật | Bảo vệ mật khẩu, phiên đăng nhập và đường truyền | HTTPS cho môi trường online; mật khẩu băm `bcryptjs` (salt 10); phân quyền RBAC + kiểm tra quyền sở hữu; `npm audit` không còn lỗi nghiêm trọng chưa biết | Rà soát mã nguồn, `npm audit`, test phân quyền (mục 6.8) |
| `NFR-06` | Khả năng truy cập | Hỗ trợ điều hướng bàn phím, nhãn ARIA và tương phản WCAG AA | Điểm Accessibility Lighthouse ≥ 90; 0 lỗi tương phản trên token chính (`#B45309` cho chữ vàng trên nền sáng) | Lighthouse & kiểm tra thủ công bàn phím (mục 3.6, 8.4) |
| `NFR-07` | Độ tin cậy dữ liệu | Không mất tính toàn vẹn khi thao tác đồng thời | 100% ca review trùng/follow trùng/reaction trùng bị chặn bởi `unique index` | Kiểm thử tích hợp `be1.test.ts`, `be2.test.ts` |

## 1.10. Đóng góp và sử dụng AI trong chương

**Bảng 1.9. Đóng góp và sử dụng AI trong Chương 1**

| Sản phẩm | Người thực hiện | Người rà soát | Mức AI | Mã nhật ký | Minh chứng |
| :--- | :--- | :--- | :---: | :--- | :--- |
| Phân tích bối cảnh và bài toán (1.1) | Nguyễn Duy Vương | Phan Hoàng Vũ | 1 | A.2 (Vương) | PRODUCT.md, Chương 1 |
| Phân tích người dùng và các bên liên quan (1.2) | Trịnh Minh Tuấn | Cao Tiến Dũng | 2 | AI-001 | PRODUCT.md, Bảng 1.1 |
| Mục tiêu sản phẩm (1.3) | Nguyễn Duy Vương | Phan Hoàng Vũ | 1 | A.2 (Vương) | Bảng 1.2 |
| Khảo sát hệ thống tham khảo (1.4) | Trịnh Minh Tuấn | Nguyễn Duy Vương | 2 | AI-009 | Bảng 1.3 |
| Phạm vi, giả định, ràng buộc (1.5) | Phan Hoàng Vũ, Trịnh Minh Tuấn | Nguyễn Duy Vương | 2 | AI-001 | PRODUCT.md, Bảng 1.4 |
| Yêu cầu chức năng (1.6) | Phan Hoàng Vũ, Trịnh Minh Tuấn | Nguyễn Duy Vương | 2 | AI-001, AI-009 | docs/01-requirements/functional-requirements.md, Bảng 1.5 |
| Quy trình nghiệp vụ (1.7) | Phan Hoàng Vũ, Trịnh Minh Tuấn | Nguyễn Duy Vương | 2 | AI-009 | Hình 1.2–1.3 |
| Quy tắc nghiệp vụ (1.8) | Phan Hoàng Vũ, Cao Tiến Dũng | Nguyễn Duy Vương | 1 | A.2 (Vũ) | Bảng 1.7 |
| Yêu cầu phi chức năng (1.9) | Phan Hoàng Vũ, Trịnh Minh Tuấn | Nguyễn Duy Vương | 2 | AI-009 | docs/01-requirements/non-functional-requirements.md, Bảng 1.8 |

*Nhận xét:* Trong quá trình xác định yêu cầu, nhóm quyết định chuyển nút "Đăng nhập nhanh Demo K66" sang chế độ Khách chỉ đọc (Guest Mode, AI-001) để bám sát trải nghiệm mạng xã hội thực tế; khi biên tập Chương 1 (AI-009), nhóm cũng giữ nguyên tắc không bịa số liệu khảo sát sinh viên và đặt ngưỡng tải NFR-01 ở mức 50 VU phù hợp gói miễn phí GĐ-01.

---

# CHƯƠNG 2. KIẾN TRÚC TỔNG THỂ CỦA GIẢI PHÁP

Chương này mô tả bức tranh kiến trúc tổng thể của HUST-Food: lý do chọn mô hình SPA kết hợp Backend nguyên khối phân mô-đun (Modular Monolith), sơ đồ các thành phần mức container, quyết định lựa chọn công nghệ (`QĐ-01` đến `QĐ-10`), luồng dữ liệu đầu-cuối và tổ chức repository monorepo.

## 2.1. Tổng quan giải pháp

Người dùng truy cập HUST-Food qua trình duyệt trên máy tính hoặc điện thoại di động. Toàn bộ giao diện (bảng tin, bản đồ Leaflet, đánh giá, nhắn tin, quản trị) chạy tại trình duyệt dưới dạng ứng dụng React SPA. Khi cần đọc hoặc ghi dữ liệu nghiệp vụ, trình duyệt gọi tới máy chủ Express REST API qua HTTPS/JSON; song song đó, sau khi đăng nhập, trình duyệt duy trì một kết nối Socket.IO tới cùng tiến trình máy chủ để nhận ngay thông báo (`new_notification`), tin nhắn mới (`new_message`), trạng thái đã đọc (`messages_read`) và cập nhật kết bạn (`friend_update`) (`FR-19`–`FR-21`, `NFR-03`). Dữ liệu có cấu trúc và chỉ mục không gian `2dsphere` được lưu trữ trên MongoDB Atlas (`FR-13`); hình ảnh được tải lên Cloudinary qua stream từ máy chủ (`FR-15`); email OTP đi qua SMTP/Nodemailer (`FR-03`); còn bản đồ nền và định tuyến do OpenStreetMap và OSRM cung cấp trực tiếp cho trình duyệt (`FR-14`).

## 2.2. Các yêu cầu định hướng kiến trúc

**Bảng 2.1. Các yêu cầu định hướng kiến trúc**

| Yêu cầu | Đòi hỏi đối với kiến trúc | Quyết định liên quan |
| :--- | :--- | :---: |
| `FR-13` (Quét quán quanh GPS), `FR-14` (Chỉ đường) | Cơ sở dữ liệu phải hỗ trợ chỉ mục không gian hình cầu (`2dsphere`, `$geoNear`) và frontend tích hợp thư viện bản đồ nhẹ không khóa API | `QĐ-01`, `QĐ-05`, `QĐ-08` |
| `FR-19`, `FR-20`, `FR-21`, `NFR-03` (Độ trễ < 1 s) | Cần kênh giao tiếp hai chiều giữ kết nối, tự kết nối lại khi rớt mạng và xác thực JWT ngay lúc bắt tay | `QĐ-03` |
| `FR-15` (Upload ảnh ≤ 5 MB × 5 ảnh) | Tránh lưu ảnh bền vững trên ổ đĩa tạm của nền tảng PaaS (mất dữ liệu khi restart container); ưu tiên kho lưu trữ ảnh đám mây có CDN | `QĐ-08` |
| `FR-02`, `QT-05`, `QT-06` (Bảo mật phiên & RBAC) | Tách access token ngắn hạn và refresh token xoay vòng lưu DB; kiểm soát quyền ở backend | `QĐ-07` |
| `FR-08`, `FR-17`, `FR-11` (Schema linh hoạt: thực đơn, công thức, rating 4 tiêu chí) | Mô hình tài liệu phù hợp để nhúng `menu[]`, `ingredients[]`, `steps[]`, `averageRatings` và truy vấn nhanh mà không phải join nhiều bảng | `QĐ-05` |
| Ràng buộc chi phí miễn phí (`GĐ-01`) | Hạn chế số tiến trình chạy nền trả phí → gộp REST API và Socket.IO vào cùng một tiến trình Node.js | `QĐ-04`, `QĐ-09` |

## 2.3. Lựa chọn kiểu kiến trúc

**Bảng 2.2. So sánh các phương án kiến trúc**

| Tiêu chí | SPA + Modular Monolith API (ĐÃ CHỌN) | Server-rendered Monolith (EJS/MVC) | Microservices + API Gateway |
| :--- | :--- | :--- | :--- |
| Trải nghiệm tương tác (bản đồ, lightbox, chat realtime) | Rất tốt, không tải lại trang khi quét bán kính/nhắn tin | Kém hơn, phải reload hoặc viết thêm JS rời rạc | Rất tốt ở frontend |
| Hỗ trợ cập nhật thời gian thực | Gộp chung tiến trình Express + Socket.IO đơn giản | Có thể tích hợp nhưng tách rời logic giao diện | Phức tạp, cần message broker (Redis/Kafka) giữa các service |
| Tốc độ tải trang đầu & SEO | Kém hơn SSR/SSG (trình duyệt phải tải bundle JS ~886 KB) | Tốt, HTML sinh sẵn từ server | Phụ thuộc frontend |
| Độ phức tạp triển khai & chi phí miễn phí | Thấp — chỉ cần 1 hosting tĩnh + 1 Web Service + 1 DB | Rất thấp (1 Web Service + 1 DB) | Cao — vượt giới hạn miễn phí Render & thời gian nhóm 4 người |
| Phù hợp quy mô `GĐ-01` (50–200 user) | Rất phù hợp, dễ chia việc FE/BE song song | Phù hợp nhưng khó chia tách FE/BE độc lập | Quá phức tạp (over-engineering) |
| Kết luận | Chọn | Không chọn | Không chọn |

Kiểu kiến trúc được chọn: SPA (Client-Side Rendering) kết hợp Backend nguyên khối phân mô-đun (Modular Monolith) và WebSocket cùng tiến trình.

*Đánh đổi:* Nhóm chấp nhận điểm yếu SEO kém hơn và bundle JS ban đầu lớn của CSR/SPA để đổi lấy trải nghiệm tương tác mượt trên bản đồ Leaflet, hộp thoại tạo bài viết, phóng to ảnh và chat thời gian thực; đồng thời gộp API + Socket.IO trong một dịch vụ Node.js để vận hành gọn trên gói miễn phí.

## 2.4. Sơ đồ kiến trúc tổng thể

![Hình 2.1 - Kiến trúc tổng thể](../images/diagrams/fig-2-1.png)

**Hình 2.1. Sơ đồ kiến trúc thành phần tổng thể của hệ thống**

**Bảng 2.3. Các thành phần của hệ thống**

| Thành phần | Trách nhiệm chính | Công nghệ | Giao tiếp với | Trình bày chi tiết |
| :--- | :--- | :--- | :--- | :---: |
| Ứng dụng frontend | Hiển thị giao diện responsive, quản lý state cục bộ/toàn cục, bản đồ Leaflet, kết nối Socket.IO | React 18, TypeScript, Vite, Tailwind CSS, Zustand | Backend API (HTTPS/REST), Socket.IO (WSS), OSM, OSRM | Chương 3 |
| Máy chủ API & thời gian thực | Xác thực JWT, kiểm tra Zod, rate limiting, xử lý nghiệp vụ 13 mô-đun, phát sự kiện Socket.IO | Node.js, Express 4.21, Socket.IO 4.8 | Frontend, MongoDB Atlas, Cloudinary, SMTP | Chương 4, 5, 6 |
| Cơ sở dữ liệu | Lưu trữ 13 collection người dùng, quán ăn, đánh giá, bài viết, hội nhóm, tương tác, kết bạn, tin nhắn, thông báo, báo cáo | MongoDB Atlas (Mongoose 8.8) | Máy chủ API | Chương 5 |
| Kho lưu trữ ảnh | Lưu trữ và phân phối ảnh bài viết/review/quán qua CDN HTTPS (có fallback `uploads/` cục bộ) | Cloudinary SDK 2.5 | Máy chủ API | Chương 5, 7 |
| Dịch vụ gửi email | Gửi mã OTP đặt lại mật khẩu | Nodemailer 10.6 (SMTP) | Máy chủ API | Chương 5 |
| Bản đồ nền & chỉ đường | Tải tile bản đồ và tính tuyến đường đi bộ/lái xe | OpenStreetMap, OSRM | Trình duyệt frontend | Chương 3, 5 |

*Ranh giới tin cậy & điểm lỗi đơn lẻ:* Mọi thành phần chạy trên trình duyệt người dùng nằm ngoài ranh giới tin cậy (người dùng có thể sửa DOM, `localStorage`, tham số request hoặc đồng hồ máy); máy chủ API và MongoDB Atlas là vùng tin cậy do nhóm kiểm soát. Điểm lỗi đơn lẻ hiện tại là 1 tiến trình Node.js trên Render (vừa phục vụ REST vừa giữ kết nối Socket.IO và `Map` rate limit trong bộ nhớ) cùng dịch vụ OSRM công cộng miễn phí.

## 2.5. Lựa chọn công nghệ

### 2.5.1. Tổng hợp quyết định công nghệ

**Bảng 2.4. Tổng hợp các quyết định công nghệ**

| Mã | Hạng mục | Công nghệ được chọn (phiên bản trong `package.json`) | Phương án đã cân nhắc | Lý do chính, yêu cầu liên quan | Đánh đổi |
| :---: | :--- | :--- | :--- | :--- | :--- |
| `QĐ-01` | Framework frontend | React `^18.3.1`, TypeScript `~5.6.3`, Vite `^5.4.10` | Next.js (SSR), Vue 3 | Hệ sinh thái thư viện bản đồ (`react-leaflet`) phong phú, build nhanh với Vite, cả nhóm quen React (`FR-13`) | CSR tải trang đầu nặng hơn, SEO kém hơn Next.js |
| `QĐ-02` | Kiểu giao tiếp API | REST API (JSON) | GraphQL, tRPC | Dễ kiểm thử bằng Postman, dễ chia nhỏ theo tài nguyên cho 2 BE, hỗ trợ HTTP status chuẩn | Có thể dư trường hoặc cần nhiều request hơn GraphQL ở vài trang tổng hợp |
| `QĐ-03` | Giao tiếp thời gian thực | Socket.IO `^4.8.1` (server) / `^4.8.4` (client) | Short polling, SSE | Cần kênh hai chiều, tự động reconnect, phòng riêng `user_<id>`, fallback HTTP long-polling (`FR-19`–`FR-21`, `NFR-03`) | Khó mở rộng ngang nhiều server nếu chưa gắn Redis Adapter |
| `QĐ-04` | Ngôn ngữ, framework backend | Node.js, Express `^4.21.2`, TypeScript `^7.0.2` | NestJS, FastAPI (Python) | Đồng bộ ngôn ngữ TypeScript với frontend, cấu trúc middleware linh hoạt dễ nắm bắt, khởi động nhanh (`GĐ-01`) | Thiếu cấu trúc ép buộc/DI sẵn như NestJS → cần quy ước phân tầng thủ công |
| `QĐ-05` | Cơ sở dữ liệu | MongoDB Atlas + Mongoose `^8.8.4` | PostgreSQL + PostGIS | Tích hợp sẵn GeoJSON `2dsphere` + `$geoNear` (`FR-13`), mô hình linh hoạt cho `menu[]` & `recipeInfo` (`FR-09`, `FR-16`) | Không có join quan hệ chuẩn hóa mạnh như SQL; cần tính toán lại bộ đếm & `averageRatings` cẩn thận |
| `QĐ-06` | Bộ nhớ đệm, hàng đợi | Không sử dụng Redis / BullMQ (dùng `Map` trong RAM cho rate limit) | Redis Upstash | Giới hạn gói miễn phí & quy mô `GĐ-01` chưa bắt buộc hàng đợi ngoài | Mất bộ đếm rate limit khi restart; không chia sẻ trạng thái giữa nhiều instance |
| `QĐ-07` | Xác thực, phân quyền | JWT (`jsonwebtoken ^9.0.2`) + `bcryptjs ^2.4.3` + RBAC | Session cookie phía server, Firebase Auth | Hoạt động thuận lợi giữa FE và BE khác tên miền, kiểm soát hoàn toàn tài khoản `BANNED` và refresh rotation (`FR-02`, `QT-05`) | Lưu token ở `localStorage` nhạy cảm hơn cookie `HttpOnly` trước XSS |
| `QĐ-08` | Dịch vụ tích hợp | Cloudinary `^2.5.1`, Nodemailer `^10.6.2`, Leaflet `^1.9.4` + OSM + OSRM | Mapbox (cần API key/billing), lưu ảnh ổ đĩa server | Miễn phí, không khóa thẻ tín dụng; bản đồ không lỗi thiếu API key khi deploy | OSRM công cộng có thể chậm/lỗi (đã có fallback đường thẳng) |
| `QĐ-09` | Nền tảng triển khai | Render Web Service (backend), Render Static Site (frontend), MongoDB Atlas M0 | AWS EC2/ECS, Docker Compose tự quản trên VPS | Thiết lập nhanh từ GitHub, có HTTPS sẵn, không tốn phí quản trị VPS | Gói miễn phí Render tự ngủ khi không có truy cập; cần nạp seed thủ công |
| `QĐ-10` | Styling & Kiểm thử | Tailwind CSS `^3.4.17`, `lucide-react ^0.473.0`; Node Test Runner + `supertest ^7.0.0` + `mongodb-memory-server ^10.1.3` | CSS Modules, Jest | Tiện hỗ trợ Light/Dark và responsive mobile-first; `mongodb-memory-server` test DB thật cô lập không chạm Atlas | Chưa cài sẵn Playwright E2E hay code splitting |

### 2.5.2. Phân tích các quyết định quan trọng

**Bảng 2.5. Phân tích quyết định `QĐ-05`: Chọn MongoDB Atlas + Mongoose thay vì PostgreSQL + PostGIS**

| Nội dung | Mô tả |
| :--- | :--- |
| Bối cảnh | Ứng dụng vừa lưu bài viết công thức cấu trúc động (`ingredients[]`, `steps[]`), thực đơn quán ăn (`menu[]`), điểm trung bình 4 tiêu chí, vừa truy vấn không gian theo bán kính GPS (`FR-13`). |
| Các phương án | (1) MongoDB Atlas + Mongoose (`2dsphere`); (2) PostgreSQL + PostGIS. |
| Tiêu chí đánh giá | Dễ cài đặt miễn phí trên cloud; hỗ trợ tìm theo bán kính & full-text; phù hợp dữ liệu lồng nhau (`menu`, `recipeInfo`). |
| So sánh | PostgreSQL mạnh về giao dịch và ràng buộc quan hệ chặt nhưng thiết lập PostGIS & schema tách nhiều bảng (thực đơn, nguyên liệu, bước làm) mất nhiều thời gian hơn. MongoDB Atlas có sẵn gói M0 miễn phí, `$geoNear` tích hợp sẵn trên GeoJSON `2dsphere` và lưu `menu[]`/`recipeInfo` gọn trong cùng tài liệu. |
| Quyết định | Chọn MongoDB Atlas + Mongoose (nhóm thống nhất từ Tuần 1, khởi tạo bởi BE 1 & BE 2). |
| Hệ quả thực tế | Đáp ứng tốt truy vấn `$geoNear` (mục 5.3) và mở rộng 124 quán thật nhanh chóng. Vấn đề phát sinh: phải tự quản lý đồng bộ các trường phi chuẩn hóa (`averageRatings`, `totalReviews`, `followersCount`, `commentsCount`, `postsCount`) và kiểm tra cẩn thận `ObjectId.isValid`. |

**Bảng 2.6. Phân tích quyết định `QĐ-08`: Chuyển từ Mapbox sang Leaflet + OpenStreetMap + OSRM**

| Nội dung | Mô tả |
| :--- | :--- |
| Bối cảnh | Ban đầu `README.md` và `.env.example` dự trù dùng Mapbox API token cho bản đồ ẩm thực. |
| Các phương án | (1) Mapbox GL; (2) React Leaflet + OpenStreetMap + OSRM công cộng. |
| Tiêu chí đánh giá | Không đòi hỏi thẻ tín dụng hay cấu hình khóa API bắt buộc khi deploy nhóm; hỗ trợ vẽ ghim, bán kính và tuyến đường tiếng Việt. |
| So sánh | Mapbox cho đồ họa đẹp nhưng khi thiếu API key trên bản deploy sẽ hiện cảnh báo yêu cầu key; Leaflet + OSM hoạt động ngay cả khi `VITE_MAPBOX_API_KEY` để trống và vẫn tùy biến marker/popup đẹp. |
| Quyết định | Chọn Leaflet + OpenStreetMap + OSRM (`client/src/features/maps/`). |
| Hệ quả thực tế | Chấm dứt hoàn toàn lỗi yêu cầu API key trên bản đồ. Hạn chế: OSRM công cộng không cam kết SLA, nên `routingService.ts` phải bổ sung nhánh fallback đường thẳng kèm khoảng cách Haversine. |

## 2.6. Luồng dữ liệu đầu-cuối

Minh họa cho quy trình Gửi tin nhắn 1-1 thời gian thực & cập nhật thông báo (`FR-20`, `FR-21`):

![Hình 2.2 - Sequence Nhắn tin realtime](../images/diagrams/fig-2-2.png)

**Hình 2.2. Biểu đồ tuần tự (Sequence Diagram) gửi và đọc tin nhắn thời gian thực**

*Giải thích theo 4 ý:*
1. **Giao thức & định dạng:** Gửi/đọc tin dùng HTTPS REST với JSON; đẩy sự kiện dùng WebSocket (Socket.IO, fallback polling) với payload JSON.
2. **Đồng bộ & bất đồng bộ:** Việc lưu tin nhắn vào MongoDB và trả `201 Created` cho người gửi là đồng bộ; việc phát `new_message`/`messages_read` qua Socket.IO là bất đồng bộ (người gửi không phải chờ người nhận đang online hay không).
3. **Kiểm tra hợp lệ & xác thực:** Mọi request đi qua `rateLimit` → `authenticate` (giải mã JWT, chặn `BANNED`) → `validate(sendMessageSchema)` (trim, 1–2000 ký tự). Với Socket.IO, danh tính được lấy từ JWT lúc handshake (`socket.ts`), không tin `senderId` từ client.
4. **Xử lý khi lỗi:** Nếu mạng mất khi gửi tin, client nhận lỗi và giữ nội dung để người dùng thử lại; nếu người nhận đang ngoại tuyến, tin vẫn đã nằm trong MongoDB và sẽ được tải qua `GET /api/v1/messages/conversations` khi họ online lại.

## 2.7. Tổ chức mã nguồn

Dự án sử dụng mô hình monorepo gồm một repository GitHub duy nhất chứa cả frontend, backend và tài liệu thiết kế.

![Hình 2.3 - Cấu trúc repository HUST-Food](../images/diagrams/fig-2-3.png)

**Hình 2.3. Cấu trúc thư mục của repository `HUST-Food`**

**Bảng 2.7. Tổ chức mã nguồn**

| Thư mục | Nội dung | Công nghệ | Người phụ trách chính |
| :--- | :--- | :--- | :--- |
| `client/src/features/auth`, `profiles`, `posts`, `friends`, `messages` | Giao diện xác thực, khách, hồ sơ, bảng tin, lightBox, kết bạn, nhắn tin | React 18, TypeScript, Tailwind CSS, Zustand | Trịnh Minh Tuấn *(phối hợp mở rộng dữ liệu)* |
| `client/src/features/places`, `reviews`, `maps`, `notifications`, `groups`, `admin` | Khám phá/chi tiết quán, đánh giá 4 tiêu chí, bản đồ Leaflet/OSRM, thông báo, hội nhóm, quản trị | React 18, React Leaflet, Lucide, Vitest | Phan Hoàng Vũ & Trịnh Minh Tuấn (FE 1 ghép nối) |
| `server/src/` (Cụm 1: `auth`, `users`, `bookmarks`, `posts`, `comments`, `upload`) | Nền tảng server, 6 mô-đun backend đầu, upload ảnh, SMTP OTP | Express, Mongoose, Zod, Cloudinary, Nodemailer | Nguyễn Duy Vương |
| `server/src/` (Cụm 2: `places`, `reviews`, `notifications`, `reports`, `admin`, `rateLimit`) | Tìm kiếm không gian `$geoNear`, tính điểm 4 tiêu chí, Socket.IO, báo cáo, quản trị | Express, Mongoose, Socket.IO | Cao Tiến Dũng |
| `server/src/utils/realPlacesData.ts`, `seedData.ts` | 124 quán ăn thật 3 km, 184 review, 22 bài viết | TypeScript, OpenStreetMap data | Cao Tiến Dũng khởi tạo, Trịnh Minh Tuấn mở rộng dữ liệu thật |
| `docs/` | Tài liệu thiết kế, 13 sơ đồ `.drawio`, Postman & OpenAPI 3.0.3, báo cáo, checklist | Markdown, Draw.io XML, OpenAPI JSON | Cả nhóm |

## 2.8. Đóng góp và sử dụng AI trong chương

**Bảng 2.8. Đóng góp và sử dụng AI trong Chương 2**

| Sản phẩm | Người thực hiện | Người rà soát | Mức AI | Mã nhật ký | Minh chứng |
| :--- | :--- | :--- | :---: | :--- | :--- |
| Phân tích yêu cầu định hướng kiến trúc (2.2) | Phan Hoàng Vũ | Cao Tiến Dũng | 1 | A.2 (Vũ) | Bảng 2.1 |
| Lựa chọn kiểu kiến trúc (2.3) | Phan Hoàng Vũ, Nguyễn Duy Vương | Trịnh Minh Tuấn | 1 | A.2 (Vũ, Vương) | Bảng 2.2 |
| Sơ đồ kiến trúc tổng thể (2.4) | Phan Hoàng Vũ, Trịnh Minh Tuấn | Nguyễn Duy Vương | 2 | AI-009 | docs/02-architecture/system-architecture.md, Hình 2.1 |
| Lựa chọn công nghệ (2.5) | Phan Hoàng Vũ, Nguyễn Duy Vương, Trịnh Minh Tuấn | Cao Tiến Dũng | 1 | A.2 (Vũ, Vương) | client/package.json, server/package.json |
| Luồng dữ liệu đầu-cuối (2.6) | Cao Tiến Dũng, Trịnh Minh Tuấn | Nguyễn Duy Vương | 2 | AI-004, AI-009 | Hình 2.2 |
| Tổ chức mã nguồn (2.7) | Nguyễn Duy Vương, Phan Hoàng Vũ | Trịnh Minh Tuấn | 1 | A.2 (Vũ, Vương) | Hình 2.3 |

*Nhận xét:* Nhóm điều chỉnh thiết kế theo ràng buộc chi phí và quy mô 4 thành viên: giữ kiến trúc Modular Monolith cùng bộ đếm rate limit và Socket.IO trong RAM thay vì tách microservices hay dựng Redis; đồng thời loại bỏ phụ thuộc Mapbox trả phí để chuyển hẳn sang Leaflet + OpenStreetMap + OSRM (QĐ-08).

---

# CHƯƠNG 3. CÔNG NGHỆ WEB FRONTEND

Chương này trình bày phần ứng dụng chạy phía trình duyệt của HUST-Food: nền tảng kỹ thuật, danh sách màn hình và điều hướng, cách tổ chức component và quản lý trạng thái, hệ thống thiết kế giao diện (`DESIGN.md`), thiết kế responsive trên di động, khả năng truy cập, hiệu năng phía client và các tính năng web nâng cao (bản đồ Leaflet + định tuyến OSRM + phóng to ảnh Lightbox).

## 3.1. Tổng quan ứng dụng frontend

**Bảng 3.1. Các công nghệ và thư viện chính của frontend**

| Hạng mục | Công nghệ, thư viện (phiên bản) | Vai trò trong sản phẩm |
| :--- | :--- | :--- |
| Framework | React `^18.3.1`, React DOM `^18.3.1` | Xây dựng giao diện theo component |
| Ngôn ngữ | TypeScript `~5.6.3` | Kiểm tra kiểu dữ liệu tĩnh toàn bộ `client/src` |
| Công cụ build | Vite `^5.4.10`, `@vitejs/plugin-react ^4.3.4` | Dev server HMR cổng `3000`, đóng gói production `dist/` |
| Định tuyến | `react-router-dom ^6.28.1` | Điều hướng SPA, tham số URL (`/places/:id`, `/profile/:username`), query params (`?q=`, `?placeId=`) |
| Quản lý trạng thái | `zustand ^5.0.3` | State toàn cục nhẹ (`useAuthStore`, `useThemeStore`, `usePlaceStore`, `useFriendStore`, `useMessageStore`) |
| Gọi API | `axios ^1.7.9` | HTTP client tập trung với interceptor tự gắn JWT và làm mới phiên |
| Giao diện, CSS, icon | Tailwind CSS `^3.4.17`, `clsx ^2.1.1`, `tailwind-merge ^2.6.0`, `lucide-react ^0.473.0` | Styling utility-first, hỗ trợ Light/Dark Mode (`dark:`), icon SVG đồng bộ |
| Biểu mẫu, kiểm tra nhập | `react-hook-form ^7.54.2`, `zod ^3.24.1`, `@hookform/resolvers ^3.9.1` | Quản lý và validate form phía client |
| Thời gian thực | `socket.io-client ^4.8.4` | Nhận sự kiện `new_notification`, `new_message`, `messages_read`, `friend_update` |
| Bản đồ tương tác | `leaflet ^1.9.4`, `react-leaflet ^4.2.1` | Bản đồ OpenStreetMap, custom pin, vòng tròn bán kính, polyline chỉ đường |

### Chiến lược kết xuất giao diện

Toàn bộ ứng dụng frontend sử dụng chiến lược Client-Side Rendering (CSR) đóng gói bởi Vite (`client/dist/index.html` + bundle JS/CSS). Lý do lựa chọn: phần lớn luồng người dùng (bảng tin cá nhân hóa, bản đồ Leaflet tương tác GPS, nhắn tin 1-1 thời gian thực, quản trị Admin) đều phụ thuộc trạng thái trình duyệt và API động, không đòi hỏi SEO từng trang bài viết trong phạm vi đồ án. *Đánh đổi:* lần tải đầu phải chờ trình duyệt tải và phân tích bundle JS trước khi hiển thị nội dung (xem số liệu tại mục 3.7).

**Bảng 3.2. Chiến lược kết xuất theo nhóm trang**

| Nhóm trang | Tuyến đường (route) | Chiến lược kết xuất | Cách tải mã (bundle) | Lý do lựa chọn |
| :--- | :--- | :--- | :--- | :--- |
| Trang công khai / Khách | /, /places, /places/:id, /map, /groups, /posts/:id, /info | CSR (SPA) | React.lazy + Suspense (trừ HomePage tải ngay) | Tương tác bản đồ Leaflet, bộ lọc và cập nhật realtime phía trình duyệt; tách chunk giúp giảm JS khởi đầu xuống 682,31 kB |
| Xác thực | /login, /register, /forgot-password | CSR (SPA) | React.lazy | Luồng nhẹ, không cần SSR, chuyển trang mượt mà sang bảng tin hoặc chế độ Khách |
| Nghiệp vụ thành viên | /profile/:id, /bookmarks, /notifications, /friends, /messages, /places/new | CSR (SPA) | React.lazy + ProtectedRoute | Yêu cầu xác thực JWT phía client, đồng bộ Socket.IO trực tiếp không phù hợp cache tĩnh |
| Quản trị | /admin | CSR (SPA) | React.lazy + AdminRoute | Ít người dùng truy cập (chỉ vai trò ADMIN), tách riêng chunk 30,8 kB để người dùng thường không phải tải |

## 3.2. Màn hình và điều hướng

![Hình 3.1 - Sơ đồ chuyển màn hình](../images/diagrams/fig-3-1.png)

**Hình 3.1. Sơ đồ chuyển màn hình (Screen Flow) theo quyền truy cập**

**Bảng 3.3. Danh sách màn hình**

| Mã | Tên màn hình | Đường dẫn (route) | Tác nhân, quyền truy cập | Yêu cầu đáp ứng | Người thực hiện |
| :---: | :--- | :--- | :--- | :---: | :--- |
| `MH-01` | Đăng nhập | `/`, `/login` (khi chưa auth & chưa Guest) | Công khai | `FR-02`, `FR-04` | Trịnh Minh Tuấn |
| `MH-02` | Đăng ký | `/register` | Công khai | `FR-01` | Trịnh Minh Tuấn |
| `MH-03` | Quên / đặt lại mật khẩu | `/forgot-password`, `/reset-password?token=` | Công khai | `FR-03` | Trịnh Minh Tuấn |
| `MH-04` | Bảng tin cộng đồng | `/` (sau khi auth hoặc Guest) | Công khai (`TN-01`, `TN-02`) | `FR-17`, `FR-18`, `FR-25` | Trịnh Minh Tuấn |
| `MH-05` | Chi tiết bài viết | `/posts/:id` | Công khai (`TN-01`, `TN-02`) | `FR-16`, `FR-18`, `FR-25` | Trịnh Minh Tuấn |
| `MH-06` | Bản đồ ẩm thực | `/map` (`?placeId=&directions=1`) | Công khai (`TN-01`, `TN-02`) | `FR-13`, `FR-14` | Phan Hoàng Vũ, Tuấn ghép OSRM |
| `MH-07` | Khám phá quán ăn | `/places` | Công khai (`TN-01`, `TN-02`) | `FR-08` | Phan Hoàng Vũ |
| `MH-08` | Chi tiết quán ăn & đánh giá | `/places/:id` | Công khai (`TN-01`, `TN-02`) | `FR-09`, `FR-11`, `FR-12`, `FR-25` | Phan Hoàng Vũ |
| `MH-09` | Đóng góp / Sửa quán ăn | `/places/new`, `/places/:id/edit` | `GuestProtectedRoute` (`TN-02`) | `FR-10` | Phan Hoàng Vũ |
| `MH-10` | Bạn bè & Lời mời | `/friends` | `GuestProtectedRoute` (`TN-02`) | `FR-19` | Trịnh Minh Tuấn |
| `MH-11` | Tin nhắn 1-1 | `/messages` (`?userId=`) | `GuestProtectedRoute` (`TN-02`) | `FR-20` | Trịnh Minh Tuấn |
| `MH-12` | Thông báo | `/notifications` | `GuestProtectedRoute` (`TN-02`) | `FR-21` | Phan Hoàng Vũ |
| `MH-13` | Mục đã lưu (Bookmarks) | `/bookmarks` | `GuestProtectedRoute` (`TN-02`) | `FR-07` | Trịnh Minh Tuấn |
| `MH-14` | Hồ sơ cá nhân / người khác | `/profile`, `/profile/:username` | `/profile` yêu cầu auth; `/:username` công khai | `FR-05`, `FR-06` | Trịnh Minh Tuấn |
| `MH-15` | Quản trị hệ thống | `/admin` | `GuestProtectedRoute` + check `ADMIN` | `FR-23` | Phan Hoàng Vũ, Tuấn ghép nối |
| `MH-16` | Các trang thông tin công khai | `/about`, `/terms`, `/guidelines`, `/contact` | Công khai | `FR-26` | Trịnh Minh Tuấn |
| `MH-17` | Modal tạo bài / Lightbox ảnh | Lớp phủ toàn cục (`CreatePostModal`, `ImageLightbox`) | Tạo bài yêu cầu auth; Lightbox công khai | `FR-15`, `FR-16`, `FR-25` | Trịnh Minh Tuấn |
| `MH-18` | Hội nhóm theo kiểu quán | `/groups` (`?groupId=`) | Công khai xem nhóm mở; tạo/tham gia yêu cầu auth | `FR-28` | Phan Hoàng Vũ |

*Lưu ý:* `GuestProtectedRoute` và `handleTabChange` trong `client/src/App.tsx` chỉ đóng vai trò dẫn hướng trải nghiệm (chuyển về `/` kèm Toast `"Bạn cần đăng nhập để thực hiện chức năng này"` và nút "Đăng nhập"); quyền truy cập dữ liệu thực tế luôn được kiểm tra ở backend (Chương 6).

## 3.3. Tổ chức component, quản lý trạng thái và giao tiếp với máy chủ

### 3.3.1. Tổ chức component

Mã nguồn giao diện chia theo kiến trúc feature-based kết hợp thư mục dùng chung:
- `client/src/components/common/`: thành phần nguyên tử (`Button`, `Input`, `Modal`, `BrandLogoMark`, `ImageLightbox`, `ThemeToggle`, `Avatar`).
- `client/src/components/feedback/`: trạng thái phản hồi (`Toast`, `Skeleton`, `EmptyState`, `ErrorState`, `StarRating`).
- `client/src/components/layout/`: khung ứng dụng (`Sidebar`, `Header`, `Footer`, `BottomNavigation`).
- `client/src/features/<tên-nghiệp-vụ>/`: gom `pages/`, `components/`, `services/`/`store` riêng của 12 phân hệ (`auth`, `posts`, `places`, `reviews`, `maps`, `profiles`, `notifications`, `friends`, `messages`, `groups`, `admin`, `info`).

![Hình 3.2 - Cây component FoodMapView](../images/diagrams/fig-3-2.png)

**Hình 3.2. Cây component của màn hình Bản đồ ẩm thực (`FoodMapView`)**

### 3.3.2. Quản lý trạng thái

**Bảng 3.4. Các loại trạng thái và cách quản lý**

| Loại trạng thái | Ví dụ trong sản phẩm | Cách quản lý | Lý do |
| :--- | :--- | :--- | :--- |
| Trạng thái giao diện cục bộ | Mở/đóng `CreatePostModal`, `ImageLightbox` (chỉ số ảnh, mức zoom), Drawer mobile | `useState` trong component | Cô lập, không gây re-render toàn ứng dụng |
| Dữ liệu từ máy chủ | Danh sách quán (`apiPlaces`), bảng tin, reviews, `nextCursor`, `hasMore` | State cục bộ + `useEffect` (có cờ `cancelled`) trong từng Page | Gọn nhẹ, không phải thêm TanStack Query ở quy mô hiện tại |
| Trạng thái toàn cục phía client | `user`, `accessToken`, `isGuest`, `theme`, `unreadCount` tin nhắn, số lời mời kết bạn | Zustand stores (`useAuthStore`, `useThemeStore`, `useFriendStore`, `useMessageStore`) | Truy cập nhất quán từ `Header`, `Sidebar`, `App.tsx`, `axiosClient.ts` |
| Trạng thái trên URL | Từ khóa tìm kiếm `/?q=...`, định vị quán & tự chỉ đường `/map?placeId=...&directions=1`, token đặt lại MK `/reset-password?token=...` | `useSearchParams`, `useParams` (`react-router-dom`) | Có thể chia sẻ liên kết, giữ nguyên khi tải lại trang |
| Dữ liệu lưu bền trình duyệt | `hust_food_user`, `hust_food_access_token`, `hust_food_refresh_token`, `hust_food_guest`, theme | `localStorage` | Duy trì phiên đăng nhập & chế độ Khách/Dark Mode sau khi tải lại |

*Tình huống khó và cách xử lý:* Khi `accessToken` (15 phút) hết hạn trong lúc trang gửi nhiều request đồng thời (vd: tải bảng tin, số tin chưa đọc, số lời mời kết bạn), nếu mọi request cùng gọi `/auth/refresh` sẽ làm refresh token bị xoay vòng lệch nhau và văng phiên. Nhóm giải quyết bằng cờ `isRefreshing` kết hợp hàng đợi `failedQueue` trong `client/src/services/axiosClient.ts`: chỉ 1 request đầu gọi `/auth/refresh`, các request 401 còn lại xếp hàng chờ token mới rồi tự thực hiện lại.

```ts
// client/src/services/axiosClient.ts (trích đoạn xử lý hàng đợi refresh token)
if (error.response.status === 401 && !originalRequest._retry && !isAuthEndpoint) {
  if (isRefreshing) {
    return new Promise((resolve, reject) => {
      failedQueue.push({ resolve, reject });
    }).then((token) => {
      originalRequest.headers.Authorization = `Bearer ${token}`;
      return axiosClient(originalRequest);
    });
  }
  originalRequest._retry = true;
  isRefreshing = true;
  // Gọi POST /auth/refresh -> cập nhật store -> processQueue(null, accessToken)
}
```

### 3.3.3. Giao tiếp với máy chủ ở phía client

- Toàn bộ cuộc gọi REST tập trung trong `client/src/services/` (`axiosClient.ts` và các service theo mô-đun như `placeService.ts`, `messageService.ts`, `bookmarkService.ts`, ...).
- `Request Interceptor` tự gắn `Authorization: Bearer <accessToken>` (bỏ qua nếu là token demo).
- Mọi màn hình dữ liệu động đều xử lý đủ 4 trạng thái: `Loading` (`Skeleton`), `Empty` (`EmptyState`), `Error` (`ErrorState` kèm nút thử lại) và `Success`; khi gặp lỗi mạng (`isNetworkError(error)`), các trang chính như `PlacesPage` và `FoodMapView` tự chuyển sang dữ liệu dự phòng (`MOCK_MAP_PLACES` 24 quán thật) để không hiện màn hình trắng.
- Kết nối Socket.IO (`client/src/services/socketClient.ts`) chỉ khởi tạo khi `isAuthenticated === true`, truyền `auth: { token: accessToken }`, cấu hình `reconnection: true`, `reconnectionAttempts: 5`, `reconnectionDelay: 2000` ms, và tự `disconnectSocket()` khi đăng xuất.

## 3.4. Thiết kế giao diện người dùng

Hệ thống thiết kế "The Clean Culinary Table" được tài liệu hóa đầy đủ trong `DESIGN.md` và đồng bộ qua Tailwind CSS: tinh giản, nền sạch trung tính để tôn ảnh món ăn thực tế và bản đồ vị trí. Biểu tượng thương hiệu (`BrandLogoMark.tsx` & `client/public/favicon.svg`) là hình chảo và xẻng 3 rãnh bắt chéo đặc trưng ẩm thực.

**Bảng 3.5. Hệ thống thiết kế giao diện**

| Thành phần | Quy ước | Ghi chú |
| :--- | :--- | :--- |
| Màu chủ đạo | Culinary Rose `#E11D48` (`brand-600`), hover `#BE123C`, focus `#F43F5E`, tint `#FFF1F2` | Chỉ dùng cho CTA chính, trạng thái active, tương tác Yummy và điểm nhấn logo |
| Màu phụ (sao đánh giá) | Review Amber `#F59E0B`; chữ số điểm & nhãn trên nền sáng bắt buộc dùng `#B45309` | Bảo đảm độ tương phản chữ/nền đạt WCAG AA |
| Màu trạng thái | Lỗi `#DC2626`, Mở cửa `#ECFDF5` / `#047857`, GPS Beacon `#2563EB` | Nhất quán trên thẻ quán, thông báo và bản đồ |
| Kiểu chữ | `Be Vietnam Pro` (nội dung, `400–800`) kết hợp `Plus Jakarta Sans` (tiêu đề/brand, `500–800`) — cập nhật ở `7fa04e8` | Tối ưu dấu tiếng Việt sắc nét & dễ đọc |
| Bo góc & khoảng cách | Bội số 4 px; `rounded-lg` (8 px) tag/nút nhỏ, `rounded-xl` (12 px) nút/input, `rounded-2xl` (16 px) PlaceCard, `rounded-3xl` (24 px) PostCard/Modal | Phẳng mặc định với viền `1px`, bóng nổi chỉ khi hover/overlay |
| Icon & vùng chạm | `lucide-react` (`16–20 px`), nút chính/input/nav `min-h-[44px]` | Không dùng emoji thay icon UI |
| Chế độ Sáng / Tối | Light: nền `#F8FAFC`, thẻ `#FFFFFF`, chữ `#0F172A`/`#64748B`; Dark: nền `#0B0F19`, thẻ `#151D2C`, chữ `#F8FAFC`/`#94A3B8` | Đồng bộ biến thể `dark:` toàn bộ component |

- **Bản mẫu thiết kế:** Không có bản mẫu Figma (chỉ sử dụng tài liệu prompt thiết kế docs/05-ui-ux/figma-prompts.md).
![Màn hình Đăng nhập HUST-Food](../images/01-login-desktop.png)
**Hình 3.3. Màn hình Đăng nhập (`/login`) với tùy chọn `Đăng nhập với tư cách Khách` (1440×900)**
![Màn hình Bảng tin cộng đồng](../images/02-home-desktop.png)
**Hình 3.4. Màn hình Bảng tin cộng đồng (`/` — chế độ Khách, bài viết thật `Quán Ăn Ngon 18 Phan Bội Châu`, cột Trending & Top Reviewers, 1440×900)**
![Màn hình Bản đồ ẩm thực](../images/04-map-desktop.png)
**Hình 3.5. Màn hình Bản đồ ẩm thực (`/map` — ghim 4 danh mục trên nền OpenStreetMap quanh ĐHBK Hà Nội & thẻ xem nhanh, 1440×900)**
![Màn hình Danh bạ và Chi tiết quán ăn](../images/07-place-detail-desktop.png)
- Hình 3.6. Màn hình Chi tiết quán ăn (`/places/:id` — `Kem Tràng Tiền - 44 Tràng Tiền`, 3 bài đánh giá 4 tiêu chí, bài viết liên quan & bản đồ OSM, 1440×900) *(xem thêm danh bạ `/places` tại `docs/images/06-places-desktop.png`)*

![Màn hình Hội nhóm theo kiểu quán](../images/14-groups-desktop.png)
**Hình 3.7. Màn hình Hội nhóm theo kiểu quán (`/groups` — 5 nhóm mẫu kèm số bài viết, thành viên, tìm kiếm & tham gia/rời nhóm, 1440×900)**
![Bản đồ ẩm thực chế độ tối đã sửa](../images/15-map-dark-desktop.png)
**Hình 3.8. Bản đồ ẩm thực chế độ tối (`/map` Dark Mode, sau khi sửa `BUG-010`) — nền OpenStreetMap kèm `.hust-dark-tiles`, giữ nguyên màu ghim & thẻ Dark Mode, không đòi API key**
## 3.5. Thiết kế responsive và hỗ trợ thiết bị di động

Ứng dụng theo hướng mobile-first với Tailwind CSS: mặc định xếp 1 cột cho điện thoại, sau đó mở rộng dần theo điểm ngắt.

**Bảng 3.6. Các điểm ngắt và thay đổi bố cục**

| Điểm ngắt | Khoảng chiều rộng | Thiết bị điển hình | Thay đổi bố cục chính |
| :---: | :---: | :--- | :--- |
| Mặc định | `< 640 px` | Điện thoại | 1 cột danh sách quán & bài viết; Sidebar ẩn thành Drawer trượt; xuất hiện `BottomNavigation` cố định đáy (`min-h-[48px]`, 5 tab); nội dung thêm `pb-20` tránh bị che |
| `sm:` | `640–1023 px` | Điện thoại lớn / máy tính bảng dọc | Lưới quán ăn 2 cột; padding ngang tăng `16px → 24px`; tăng kích thước chữ tiêu đề |
| `lg:` | `1024–1279 px` | Laptop | Hiện Sidebar trái cố định `280px`, ẩn `BottomNavigation`; khung nội dung `max-w-6xl` (`1152px`); `PlacesPage` lưới 2–3 cột |
| `xl:` / `2xl:` | `≥ 1280 px` / `≥ 1536 px` | Màn hình rộng | Sidebar mở rộng `308px`; `PlacesPage` lưới 3 cột (`xl:`) / 4 cột (`2xl:`); trang chủ hiện cột phải `RightWidgets` |

*Điều chỉnh cảm ứng:* Mọi nút bấm chính, ô nhập liệu và mục điều hướng đạt `min-h-[44px]`; bản đồ `/map` đặt `h-[calc(100vh-82px)] overflow-hidden`; không giấu thao tác thiết yếu sau hover.

![So sánh Bảng tin Desktop và Mobile](../images/08-compare-home-desktop-mobile.png)
**Hình 3.9. Màn hình Bảng tin (`/`) trên máy tính (1440×900) và trên điện thoại (390×844), đặt cạnh nhau**
![So sánh Bản đồ Desktop và Mobile](../images/09-compare-map-desktop-mobile.png)
**Hình 3.10. Màn hình Bản đồ ẩm thực (`/map`) trên máy tính (1440×900) và trên điện thoại (390×844), đặt cạnh nhau**
*Tự đánh giá (kiểm chứng lại trên `08a09b3`, Chrome 159 headless `390×844`, `scrollWidth = clientWidth = 390`):* (1) Đã khắc phục lỗi `/map` mobile chính ở commit `913e4e3`: `MapFloatingTopBar` xếp dọc gọn (`flex-col sm:flex-row`), không còn bị nút la bàn `N` đè lên bán kính `2km/5km`, chú giải đáy không còn bị `BottomNavigation` che cắt, và điểm Lighthouse `target-size` trên `/map` mobile đã đạt (`A11y 92 → 96`); (2) Còn tồn tại nhỏ: nút `Đăng nhập` trên Header `390 px` bị xuống 2 dòng, thanh chip lọc còn hiện thanh cuộn ngang mảnh; (3) Đã sửa lỗi Dark Mode `/map` (`BUG-010`): bỏ CartoDB Dark Matter, dùng OpenStreetMap + filter CSS `.hust-dark-tiles` (commit 0cb310f, xem Hình 3.8).

## 3.6. Khả năng truy cập

**Bảng 3.7. Các biện pháp bảo đảm khả năng truy cập**

| Biện pháp | Tình trạng | Cách thực hiện, phạm vi áp dụng |
| :--- | :---: | :--- |
| Dùng thẻ HTML đúng ngữ nghĩa (`button`, `nav`, `main`, `fieldset`, `legend`, heading) | Đầy đủ | Áp dụng trên layout (`App.tsx`), bộ lọc `PlacesPage`, modal và form |
| Văn bản thay thế cho hình ảnh | Một phần | Đã quét 29 thẻ `<img>` trong `client/src/`: 0/29 thiếu thuộc tính `alt`; `Avatar.tsx` có `alt={name}` (fallback chữ viết tắt chưa gắn `aria-label`); ảnh bìa trang trí ở `ProfilePage.tsx` dùng `alt=""` + `aria-hidden="true"`; còn 2 ảnh gallery/thumbnail trong `PlaceDetailPage.tsx` để `alt=""` |
| Nhãn cho mọi ô nhập liệu, thông báo lỗi gắn với ô | Đầy đủ | Dùng `<label>` hoặc `aria-label` (ví dụ input giá tối thiểu/tối đa ở `PlacesPage`) |
| Thao tác bằng bàn phím, thấy rõ focus | Một phần | Vòng focus `focus:ring-2` trên button/input; cả 7 modal nghiệp vụ đều dùng chung `Modal.tsx` (`role="dialog"`, `aria-modal="true"`, đóng bằng `Esc`); `ImageLightbox` hỗ trợ `Esc`, `←`, `→`, `+`, `-`; **chưa cài `Tab` focus trap** trong `Modal.tsx` và `ImageLightbox.tsx` |
| Độ tương phản màu chữ và nền | Đầy đủ trên token | Quy ước `#B45309` cho chữ vàng ở Light Mode, `#64748B` trở lên cho chữ phụ (`DESIGN.md`) |
| Không truyền đạt thông tin chỉ bằng màu sắc | Đầy đủ | Huy hiệu trạng thái "Đang mở cửa", nhãn danh mục, thông báo lỗi luôn kèm chữ/icon |
| Thuộc tính ARIA cho component tùy biến | Một phần | Dùng `aria-pressed` trên chip lọc nhanh, `aria-label` cho nút chỉ icon; Lighthouse 13.9.1 đạt Accessibility = 96 trên cả 4 phép đo (/ và /map, Desktop và Mobile — Bảng 8.9) |

*Hỗ trợ đa ngôn ngữ:* Không thực hiện (giao diện thuần Tiếng Việt `lang="vi"` theo phạm vi sản phẩm).

## 3.7. Hiệu năng phía client

**Bảng 3.8. Các kỹ thuật tối ưu hiệu năng phía client**

| Kỹ thuật | Áp dụng ở đâu | Kết quả trước | Kết quả sau | Công cụ, điều kiện đo |
| :--- | :--- | :---: | :---: | :--- |
| Debounce tìm kiếm (`useDebounce` 350 ms) | `PlacesPage.tsx` (ô tìm quán) | Chưa đo | Chưa đo (tránh gọi API liên tục mỗi phím gõ) | Rà soát mã nguồn |
| Phân trang Cursor & "Tải thêm" (`PAGE_SIZE = 12`) | `PlacesPage`, `HomePage`, `PlaceDetailPage` | Chưa đo | Chỉ tải 12 quán/lần thay vì toàn bộ 124 quán | `PlacesPage.tsx` |
| Giữ tỉ lệ ảnh gốc & nền nhẹ (`object-contain`, thumbnail) | `PostCard`, `PostDetailPage`, `PlaceCard` (`aspect-video`) | Ảnh bị cắt mất phần đầu/chân (`40be217`) | Hiển thị đủ tỉ lệ ảnh, xem phóng to qua `ImageLightbox` | Kiểm tra thủ công |
| Tách mã (code splitting / React.lazy) | Đã áp dụng (7389205) | Chưa tối ưu: Vite cảnh báo chunk đơn > 500 kB (chunk JS chính 886,28 kB, gzip 252,92 kB) | React.lazy + Suspense cho 12 page chunks (FoodMapView 42,1 kB, ProfilePage 39,3 kB, PlaceDetailPage 31,0 kB, AdminPage 30,8 kB, GroupsPage 12,4 kB...); chunk JS chính giảm còn 682,31 kB (-23,0%), gzip 204,81 kB; CSS 90,63 kB (gzip 19,10 kB). Cảnh báo Vite còn lại: PostDetailPage vừa lazy-import ở App.tsx vừa static-import ở HomePage.tsx. | npm --prefix client run build (vite v5.4.21, commit 08a09b3) |

## 3.8. Các tính năng web nâng cao

**Bảng 3.9. Các tính năng web nâng cao**

| Tính năng | Yêu cầu liên quan | API trình duyệt, thư viện | Giới hạn, cách xử lý |
| :--- | :---: | :--- | :--- |
| Định vị & bản đồ tương tác | `FR-13` | `navigator.geolocation`, `leaflet ^1.9.4`, `react-leaflet ^4.2.1` | Nếu người dùng từ chối cấp GPS hoặc hết timeout (5–6 s), giữ mặc định tâm Đại học Bách Khoa Hà Nội `[21.005527, 105.843593]` kèm Toast |
| Chỉ đường trong ứng dụng | `FR-14` | Fetch OSRM Routing API (`walking` / `driving`), dịch hướng dẫn `formatVietnameseStep` | OSRM công cộng không cam kết tốc độ/uptime → tự tính đường thẳng + khoảng cách Haversine làm fallback (`isFallback`) |
| Trình xem ảnh kiểu Facebook (`ImageLightbox`) | `FR-25` | Fullscreen API, đo kích thước gốc (`baseSize`), zoom 4 nấc `1x → 1.4x → 1.85x → 2.4x`, keyboard shortcuts | Sửa lỗi nền trong suốt (`bg-black`) và lỗi ảnh nhỏ không phóng to được quá kích thước gốc (commit `4e4d051`) |
| Đồng bộ thời gian thực phía client | `FR-19`–`FR-21` | `socket.io-client ^4.8.4` | Tự kết nối lại tối đa 5 lần (giãn 2 s); đóng kết nối khi đăng xuất hoặc đổi tài khoản |

## 3.9. Đóng góp và sử dụng AI trong chương

**Bảng 3.10. Đóng góp và sử dụng AI trong Chương 3**

| Sản phẩm | Người thực hiện | Người rà soát | Mức AI | Mã nhật ký | Minh chứng |
| :--- | :--- | :--- | :---: | :--- | :--- |
| Thiết lập nền tảng frontend, chiến lược kết xuất (3.1) | Trịnh Minh Tuấn | Nguyễn Duy Vương | 1 | AI-001 | Commit b1f341a, 851a08c |
| Màn hình và điều hướng (3.2) | Trịnh Minh Tuấn, Phan Hoàng Vũ | Nguyễn Duy Vương | 1 | AI-022 | client/src/App.tsx |
| Tổ chức component, state, Axios interceptor (3.3) | Trịnh Minh Tuấn | Nguyễn Duy Vương | 2 | AI-002 | axiosClient.ts, useAuthStore.ts |
| Hệ thống thiết kế & màn hình Auth/Posts/Profile/Friends/Messages (3.4) | Trịnh Minh Tuấn | Nguyễn Duy Vương | 2 | AI-001, AI-002 | DESIGN.md, commit 62c3c8a, c9ee37b |
| Màn hình Places/Reviews/Map/Notifications/Admin (3.4) | Phan Hoàng Vũ, Trịnh Minh Tuấn | Nguyễn Duy Vương | 2 | AI-020, AI-023 | Commit 329f4fe, 1ebbf84, c5ca13e |
| Responsive và hỗ trợ di động (3.5) | Trịnh Minh Tuấn, Phan Hoàng Vũ | Nguyễn Duy Vương | 2 | AI-021 | Bảng 3.6, BottomNavigation, 913e4e3 |
| Khả năng truy cập (3.6) | Phan Hoàng Vũ, Trịnh Minh Tuấn | Nguyễn Duy Vương | 1 | A.2 (Vũ) | Bảng 3.7, Lighthouse A11y 96 |
| Tối ưu hiệu năng phía client (3.7) | Phan Hoàng Vũ, Trịnh Minh Tuấn | Nguyễn Duy Vương | 2 | AI-022 | React.lazy (7389205), object-contain (40be217) |
| Tính năng nâng cao: Map/OSRM, Lightbox (3.8) | Phan Hoàng Vũ, Trịnh Minh Tuấn | Nguyễn Duy Vương | 2 | AI-020, AI-003 | routingService.ts, ImageLightbox.tsx |

*Nhận xét:* Khi xây dựng `ImageLightbox.tsx` với sự hỗ trợ của tác tử lập trình, nhóm phát hiện hai lỗi giao diện thực tế sau khi tự kiểm tra: lớp nền `bg-slate-950/92` không tồn tại trong Tailwind CSS v3 (khiến nền bị trong suốt) và `max-height`/`w-auto` khiến ảnh nhỏ không phóng to được quá kích thước gốc. Cả hai đã được sửa bằng nền `bg-black` và tính toán kích thước theo `baseSize` tại commit `4e4d051`.

---

# CHƯƠNG 4. THIẾT KẾ WEB API VÀ GIAO TIẾP DỮ LIỆU

Chương này trình bày thiết kế giao diện trao đổi dữ liệu của HUST-Food: các kênh giao tiếp, quy ước REST API, danh sách đầy đủ 65 REST API endpoint (cùng `GET /health`), đặc tả chi tiết 3 API tiêu biểu, cơ chế kiểm tra dữ liệu bằng Zod và cấu trúc phản hồi lỗi chuẩn hóa, các tình huống đặc biệt và thiết kế sự kiện thời gian thực Socket.IO.

## 4.1. Tổng quan các kênh giao tiếp

**Bảng 4.1. Các kênh giao tiếp trong hệ thống**

| Kênh | Giữa các thành phần | Giao thức, định dạng dữ liệu | Mục đích | Quyết định liên quan |
| :--- | :--- | :--- | :--- | :---: |
| Web API chính | React SPA ↔ Express Server | HTTPS, REST, JSON (riêng upload ảnh dùng `multipart/form-data`) | Truy vấn và cập nhật toàn bộ dữ liệu nghiệp vụ | `QĐ-02` |
| Kênh thời gian thực | React SPA ↔ Socket.IO Server | WebSocket/WSS (fallback HTTP polling), JSON | Đẩy thông báo, tin nhắn 1-1, trạng thái đã đọc, cập nhật kết bạn | `QĐ-03` |
| Upload & CDN ảnh | Express Server ↔ Cloudinary | HTTPS stream (`upload_stream`), trả URL HTTPS | Lưu trữ và phân phối ảnh bài viết, review, avatar | `QĐ-08` |
| Gửi email OTP | Express Server ↔ SMTP Server | SMTP/TLS (Nodemailer) | Gửi mã OTP và liên kết đặt lại mật khẩu | `QĐ-08` |
| Bản đồ & định tuyến | React SPA ↔ OSM, OSRM | HTTPS GET, ảnh PNG tile & JSON route | Hiển thị nền bản đồ và tính đường đi bộ/lái xe | `QĐ-08` |

## 4.2. Nguyên tắc và quy ước thiết kế API

**Bảng 4.2. Quy ước thiết kế API**

| Nội dung | Quy ước của nhóm | Ví dụ |
| :--- | :--- | :--- |
| Địa chỉ gốc, phiên bản | Tiền tố `/api/v1` cho toàn bộ API nghiệp vụ; `/health` không gắn version | `https://hust-food.onrender.com/api/v1/places` |
| Đặt tên tài nguyên | Danh từ số nhiều, chữ thường, lồng tối đa 1 cấp tài nguyên con | `/api/v1/places/:id/reviews`, `/api/v1/posts/:id/comments` |
| Sử dụng phương thức HTTP | `GET` đọc; `POST` tạo hoặc hành động; `PUT` cập nhật đối tượng; `PATCH` cập nhật một phần trạng thái; `DELETE` xóa/hủy | `PUT /api/v1/reviews/:id`, `PATCH /api/v1/notifications/:id/read` |
| Thao tác không phải CRUD | Tài nguyên con dạng động từ | `POST /api/v1/posts/:id/yummy`, `POST /api/v1/bookmarks/toggle`, `POST /api/v1/users/:id/follow` |
| Mã trạng thái HTTP | `200`, `201`, `400`, `401`, `403`, `404`, `429`, `500` *(chưa dùng `204`, `409`, `422`)* | `400 DUPLICATE_REVIEW`, `429 TOO_MANY_REQUESTS` |
| Định dạng dữ liệu | JSON; trường `camelCase`; thời gian ISO 8601 UTC; tiền tệ là số nguyên VNĐ (`min: 0`) | `"priceRange": { "min": 70000, "max": 110000 }` |
| Phân trang, lọc, sắp xếp | Phân trang cursor-based (`cursor`, `limit <= 50`); lọc qua query params (`category`, `maxPrice`, `minRating`, `sortBy`, `q`) | `GET /api/v1/places?category=CAFE&sortBy=rating&limit=12` |
| Phản hồi thành công | Bọc trong `{ success: true, message, data?, meta? }` (`successResponse`) | `{ "success": true, "message": "...", "data": [...], "meta": { "nextCursor": null, "hasMore": false } }` |
| Phản hồi lỗi | Bọc trong `{ success: false, error: { code, message, details? } }` (`errorResponse`) | Xem mục 4.5 |
| Xác thực | Header `Authorization: Bearer <accessToken>` | `optionalAuthenticate` cho API đọc công khai có cờ cá nhân hóa |

## 4.3. Danh sách API

Tổng số API nghiệp vụ (đếm từ 14 tệp route nghiệp vụ trong server/src/routes/): 65 REST endpoint, trong đó 22 API công khai hoặc optionalAuth (PUBLIC) và 43 API yêu cầu xác thực (AUTH, bao gồm 6 API chỉ dành cho ADMIN). Ngoài ra có 1 endpoint kiểm tra sức khỏe GET /health (tổng 66 operations).

**Bảng 4.3. Danh sách API đầy đủ**

| Mã | Phương thức | Đường dẫn | Mô tả | Quyền | Yêu cầu | Người thực hiện |
| :---: | :---: | :--- | :--- | :---: | :---: | :--- |
| — | `GET` | `/health` | Kiểm tra trạng thái máy chủ (`{ status: 'UP', timestamp }`) | `PUBLIC` | `NFR-01` | Nguyễn Duy Vương |
| Nhóm Auth | | `/api/v1/auth` (7) | | | | Nguyễn Duy Vương |
| `API-01` | `POST` | `/api/v1/auth/register` | Đăng ký tài khoản mới | `PUBLIC` | `FR-01` | Nguyễn Duy Vương |
| `API-02` | `POST` | `/api/v1/auth/login` | Đăng nhập, cấp cặp JWT | `PUBLIC` | `FR-02` | Nguyễn Duy Vương |
| `API-03` | `POST` | `/api/v1/auth/refresh` | Làm mới token xoay vòng | `PUBLIC` | `FR-02` | Nguyễn Duy Vương |
| `API-04` | `POST` | `/api/v1/auth/logout` | Thu hồi refresh token trong DB | `AUTH` | `FR-02` | Nguyễn Duy Vương |
| `API-05` | `POST` | `/api/v1/auth/forgot-password` | Tạo OTP và gửi email SMTP | `PUBLIC` | `FR-03` | Nguyễn Duy Vương |
| `API-06` | `POST` | `/api/v1/auth/reset-password` | Đặt lại mật khẩu bằng OTP | `PUBLIC` | `FR-03` | Nguyễn Duy Vương |
| `API-07` | `POST` | `/api/v1/auth/change-password` | Đổi mật khẩu khi đang đăng nhập | `AUTH` | `FR-03` | Nguyễn Duy Vương |
| Nhóm Users | | `/api/v1/users` (9) | | | | Nguyễn Duy Vương |
| `API-08` | `GET` | `/api/v1/users/me` | Lấy thông tin người dùng hiện tại | `AUTH` | `FR-05` | Nguyễn Duy Vương |
| `API-09` | `PUT` | `/api/v1/users/me` | Cập nhật `fullName`, `avatarUrl`, `bio` | `AUTH` | `FR-05` | Nguyễn Duy Vương |
| `API-10` | `GET` | `/api/v1/users/top-reviewers` | Danh sách reviewer nổi bật | `PUBLIC`* | `FR-06` | Nguyễn Duy Vương |
| `API-11` | `GET` | `/api/v1/users/:id/followers` | Danh sách người theo dõi | `PUBLIC` | `FR-06` | Nguyễn Duy Vương |
| `API-12` | `GET` | `/api/v1/users/:id/following` | Danh sách đang theo dõi | `PUBLIC` | `FR-06` | Nguyễn Duy Vương |
| `API-13` | `POST` | `/api/v1/users/:id/follow` | Bật/tắt theo dõi + gửi thông báo | `AUTH` | `FR-06`, `FR-21` | Nguyễn Duy Vương |
| `API-14` | `GET` | `/api/v1/users/:username/posts` | Bài viết của một người dùng | `PUBLIC`* | `FR-05` | Nguyễn Duy Vương |
| `API-15` | `GET` | `/api/v1/users/:username/places` | Quán ăn do người dùng đóng góp | `PUBLIC`* | `FR-05` | Nguyễn Duy Vương |
| `API-16` | `GET` | `/api/v1/users/:username` | Xem hồ sơ công khai | `PUBLIC`* | `FR-05` | Nguyễn Duy Vương |
| Nhóm Bookmarks | | `/api/v1/bookmarks` (2) | | | | Nguyễn Duy Vương |
| `API-17` | `POST` | `/api/v1/bookmarks/toggle` | Lưu / bỏ lưu quán hoặc bài viết | `AUTH` | `FR-07` | Nguyễn Duy Vương |
| `API-18` | `GET` | `/api/v1/bookmarks` | Danh sách mục đã lưu | `AUTH` | `FR-07` | Nguyễn Duy Vương |
| Nhóm Upload | | `/api/v1/upload` (1) | | | | Nguyễn Duy Vương |
| `API-19` | `POST` | `/api/v1/upload/images` | Upload tối đa 5 ảnh (`multipart`) | `AUTH` | `FR-15` | Nguyễn Duy Vương |
| Nhóm Posts | | `/api/v1/posts` (10) | | | | Nguyễn Duy Vương |
| `API-20` | `GET` | `/api/v1/posts/feed` | Bảng tin phân trang cursor | `PUBLIC`* | `FR-17` | Nguyễn Duy Vương |
| `API-21` | `GET` | `/api/v1/posts/search` | Tìm kiếm bài viết full-text | `PUBLIC`* | `FR-17` | Nguyễn Duy Vương |
| `API-22` | `GET` | `/api/v1/posts/tags/trending` | Lấy `#tag` thịnh hành | `PUBLIC` | `FR-17` | Nguyễn Duy Vương |
| `API-23` | `POST` | `/api/v1/posts` | Tạo bài `EXPERIENCE` / `RECIPE` | `AUTH` | `FR-16` | Nguyễn Duy Vương |
| `API-24` | `GET` | `/api/v1/posts/:id` | Chi tiết bài viết | `PUBLIC`* | `FR-16` | Nguyễn Duy Vương |
| `API-25` | `PUT` | `/api/v1/posts/:id` | Sửa bài viết (chủ sở hữu) | `AUTH` | `FR-16` | Nguyễn Duy Vương |
| `API-26` | `DELETE` | `/api/v1/posts/:id` | Xóa bài viết (chủ sở hữu/Admin) | `AUTH` | `FR-16` | Nguyễn Duy Vương |
| `API-27` | `POST` | `/api/v1/posts/:id/yummy` | Thả/bỏ Yummy + thông báo | `AUTH` | `FR-18`, `FR-21` | Nguyễn Duy Vương |
| `API-28` | `GET` | `/api/v1/posts/:id/comments` | Lấy bình luận 2 cấp | `PUBLIC` | `FR-18` | Nguyễn Duy Vương |
| `API-29` | `POST` | `/api/v1/posts/:id/comments` | Gửi bình luận gốc / trả lời | `AUTH` | `FR-18`, `FR-21` | Nguyễn Duy Vương |
| Nhóm Comments | | `/api/v1/comments` (1) | | | | Nguyễn Duy Vương |
| `API-30` | `DELETE` | `/api/v1/comments/:id` | Xóa bình luận (chủ sở hữu/Admin) | `AUTH` | `FR-18` | Nguyễn Duy Vương |
| Nhóm Places | | `/api/v1/places` (8) | | | | Cao Tiến Dũng |
| `API-31` | `GET` | `/api/v1/places` | Danh bạ quán, lọc & cursor | `PUBLIC`* | `FR-08` | Cao Tiến Dũng |
| `API-32` | `GET` | `/api/v1/places/nearby` | Tìm quán bằng `$geoNear` | `PUBLIC` | `FR-13` | Cao Tiến Dũng |
| `API-33` | `GET` | `/api/v1/places/:id` | Chi tiết quán + `myReview` | `PUBLIC`* | `FR-09` | Cao Tiến Dũng |
| `API-34` | `POST` | `/api/v1/places` | Đóng góp quán ăn mới | `AUTH` | `FR-10` | Cao Tiến Dũng |
| `API-35` | `PUT` | `/api/v1/places/:id` | Cập nhật quán (người tạo/Admin) | `AUTH` | `FR-10` | Cao Tiến Dũng |
| `API-36` | `DELETE` | `/api/v1/places/:id` | Xóa mềm quán (`HIDDEN`) | `ADMIN` | `FR-10`, `FR-23` | Cao Tiến Dũng |
| `API-37` | `GET` | `/api/v1/places/:id/reviews` | Danh sách đánh giá của quán | `PUBLIC` | `FR-12` | Cao Tiến Dũng |
| `API-38` | `POST` | `/api/v1/places/:id/reviews` | Gửi đánh giá 4 tiêu chí | `AUTH` | `FR-11` | Cao Tiến Dũng |
| Nhóm Reviews | | `/api/v1/reviews` (2) | | | | Cao Tiến Dũng |
| `API-39` | `PUT` | `/api/v1/reviews/:id` | Sửa đánh giá (hỗ trợ sửa 1 phần điểm) | `AUTH` | `FR-12` | Cao Tiến Dũng |
| `API-40` | `DELETE` | `/api/v1/reviews/:id` | Xóa đánh giá & tính lại điểm | `AUTH` | `FR-12` | Cao Tiến Dũng |
| Nhóm Notifications | | `/api/v1/notifications` (3) | | | | Cao Tiến Dũng |
| `API-41` | `GET` | `/api/v1/notifications` | Danh sách thông báo + `unreadCount` | `AUTH` | `FR-21` | Cao Tiến Dũng |
| `API-42` | `PATCH` | `/api/v1/notifications/read-all` | Đánh dấu đọc tất cả | `AUTH` | `FR-21` | Cao Tiến Dũng |
| `API-43` | `PATCH` | `/api/v1/notifications/:id/read` | Đánh dấu đọc 1 thông báo | `AUTH` | `FR-21` | Cao Tiến Dũng |
| Nhóm Reports | | `/api/v1/reports` (1) | | | | Cao Tiến Dũng |
| `API-44` | `POST` | `/api/v1/reports` | Gửi báo cáo vi phạm | `AUTH` | `FR-22` | Cao Tiến Dũng |
| Nhóm Admin | | `/api/v1/admin` (5) | | | | Cao Tiến Dũng |
| `API-45` | `GET` | `/api/v1/admin/stats` | Thống kê tổng quan hệ thống | `ADMIN` | `FR-23` | Cao Tiến Dũng |
| `API-46` | `GET` | `/api/v1/admin/reports` | Danh sách báo cáo cần duyệt | `ADMIN` | `FR-23` | Cao Tiến Dũng |
| `API-47` | `PATCH` | `/api/v1/admin/reports/:id` | Xử lý báo cáo (`RESOLVED`/`REJECTED`) | `ADMIN` | `FR-23` | Cao Tiến Dũng |
| `API-48` | `GET` | `/api/v1/admin/users` | Danh sách người dùng | `ADMIN` | `FR-23` | Cao Tiến Dũng |
| `API-49` | `PATCH` | `/api/v1/admin/users/:id/status` | Khóa (`BANNED`) / mở khóa (`ACTIVE`) | `ADMIN` | `FR-23` | Cao Tiến Dũng |
| Nhóm Friends | | `/api/v1/friends` (7) | | | | Trịnh Minh Tuấn mở rộng |
| `API-50` | `GET` | `/api/v1/friends` | Danh sách bạn bè (`ACCEPTED`) | `AUTH` | `FR-19` | Trịnh Minh Tuấn |
| `API-51` | `GET` | `/api/v1/friends/requests` | Lời mời kết bạn đến | `AUTH` | `FR-19` | Trịnh Minh Tuấn |
| `API-52` | `GET` | `/api/v1/friends/suggestions` | Gợi ý kết bạn | `AUTH` | `FR-19` | Trịnh Minh Tuấn |
| `API-53` | `GET` | `/api/v1/friends/status/:userId` | Trạng thái kết bạn với user | `AUTH` | `FR-19` | Trịnh Minh Tuấn |
| `API-54` | `POST` | `/api/v1/friends/request/:userId` | Gửi lời mời kết bạn | `AUTH` | `FR-19`, `FR-21` | Trịnh Minh Tuấn |
| `API-55` | `POST` | `/api/v1/friends/accept/:userId` | Chấp nhận lời mời kết bạn | `AUTH` | `FR-19`, `FR-21` | Trịnh Minh Tuấn |
| `API-56` | `DELETE` | `/api/v1/friends/:userId` | Hủy lời mời / xóa bạn | `AUTH` | `FR-19` | Trịnh Minh Tuấn |
| Nhóm Messages | | `/api/v1/messages` (4) | | | | Trịnh Minh Tuấn mở rộng |
| `API-57` | `GET` | `/api/v1/messages/conversations` | Danh sách hội thoại đã tồn tại | `AUTH` | `FR-20` | Trịnh Minh Tuấn |
| `API-58` | `GET` | `/api/v1/messages/unread-count` | Tổng số tin chưa đọc | `AUTH` | `FR-20` | Trịnh Minh Tuấn |
| `API-59` | `GET` | `/api/v1/messages/:peerId` | Lấy tin nhắn & tự đánh dấu đã đọc | `AUTH` | `FR-20` | Trịnh Minh Tuấn |
| `API-60` | `POST` | `/api/v1/messages/:peerId` | Gửi tin nhắn mới + emit Socket | `AUTH` | `FR-20` | Trịnh Minh Tuấn |
| Nhóm Groups | | `/api/v1/groups` (5) | | | | Phan Hoàng Vũ mở rộng (`PR #15`) |
| `API-61` | `GET` | `/api/v1/groups` | Danh sách nhóm công khai / của tôi (`q`, `category`, `scope`) | `PUBLIC*` | `FR-28` | Phan Hoàng Vũ |
| `API-62` | `GET` | `/api/v1/groups/:groupId` | Xem chi tiết nhóm (kiểm tra quyền nhóm riêng tư) | `PUBLIC*` | `FR-28` | Phan Hoàng Vũ |
| `API-63` | `POST` | `/api/v1/groups` | Tạo hội nhóm chủ đề mới | `AUTH` | `FR-28` | Phan Hoàng Vũ |
| `API-64` | `POST` | `/api/v1/groups/:groupId/join` | Tham gia hội nhóm | `AUTH` | `FR-28` | Phan Hoàng Vũ |
| `API-65` | `POST` | `/api/v1/groups/:groupId/leave` | Rời hội nhóm | `AUTH` | `FR-28` | Phan Hoàng Vũ |

> *Chú thích: `PUBLIC*` nghĩa là endpoint không bắt buộc đăng nhập, nhưng sử dụng middleware `optionalAuthenticate` để trả thêm trạng thái cá nhân (`isYummied`, `isBookmarked`, `myReview`) khi có JWT hợp lệ.*

## 4.4. Đặc tả một số API tiêu biểu

**Bảng 4.4. Đặc tả `API-38`: Gửi đánh giá quán ăn 4 tiêu chí**

| Nội dung | Mô tả |
| :--- | :--- |
| Mục đích, yêu cầu | Tạo đánh giá mới cho quán ăn và tính lại điểm trung bình quán (`FR-11`) |
| Phương thức, đường dẫn | `POST /api/v1/places/:id/reviews` |
| Xác thực, quyền | Bắt buộc JWT Bearer (`authenticate`), tài khoản `ACTIVE` |
| Tham số đường dẫn | `id`: ObjectId của quán ăn (`ACTIVE`) |
| Dữ liệu gửi lên | `ratings: { taste, price, hygiene, service }` (số nguyên 1–5), `content` (chuỗi), `images?` (mảng URL) |
| Phản hồi thành công | `201 Created`: `{ success, message, data: { review, updatedPlaceStats } }` |
| Trường hợp lỗi | `400 VALIDATION_ERROR`, `400 DUPLICATE_REVIEW`, `401 UNAUTHORIZED`, `404 NOT_FOUND`, `429 TOO_MANY_REQUESTS` |
| Quy tắc áp dụng | `QT-01`, `QT-02`, `QT-03`, `QT-08` |
| Ghi chú | Có kiểm tra kép bằng `Review.exists` và bắt mã lỗi trùng `11000` từ MongoDB unique index |

```http
POST /api/v1/places/675f.../reviews HTTP/1.1
Authorization: Bearer <accessToken>
Content-Type: application/json

{
  "ratings": { "taste": 5, "price": 4, "hygiene": 5, "service": 5 },
  "content": "Cơm cháy giòn đều 2 mặt đúng chất Kombo.",
  "images": ["https://images.unsplash.com/photo-1512058564366-18510be2db19?w=800&auto=format&fit=crop&q=80"]
}
```

**Bảng 4.5. Đặc tả `API-32`: Quét quán ăn quanh vị trí GPS (`$geoNear`)**

| Nội dung | Mô tả |
| :--- | :--- |
| Mục đích, yêu cầu | Tìm các quán ăn đang hoạt động trong bán kính quanh `[lat, lng]`, sắp tăng dần theo khoảng cách (`FR-13`) |
| Phương thức, đường dẫn | `GET /api/v1/places/nearby?lat=&lng=&radius=&category=&maxPrice=&minRating=&limit=` |
| Xác thực, quyền | Công khai (`PUBLIC`) |
| Tham số truy vấn | `lat`, `lng` (tọa độ số thực), `radius` (mét, mặc định 1500), `category`, `maxPrice`, `minRating`, `limit` (`≤ 50`) |
| Phản hồi thành công | `200 OK`: mảng quán kèm `distanceMeters` đã làm tròn đến mét |
| Trường hợp lỗi | `400 VALIDATION_ERROR` (thiếu/sai kiểu tọa độ hoặc `limit > 50`) |

**Bảng 4.6. Đặc tả `API-03`: Làm mới token xoay vòng**

| Nội dung | Mô tả |
| :--- | :--- |
| Mục đích, yêu cầu | Cấp lại `accessToken` và `refreshToken` mới, vô hiệu hóa `refreshToken` cũ (`FR-02`) |
| Phương thức, đường dẫn | `POST /api/v1/auth/refresh` |
| Dữ liệu gửi lên | `{ "refreshToken": "<token>" }` |
| Phản hồi thành công | `200 OK`: `{ accessToken, refreshToken }` mới (`user.refreshToken` được ghi đè trong DB) |
| Trường hợp lỗi | `401 INVALID_TOKEN` (sai chữ ký, hết hạn hoặc token không khớp bản đang lưu trong DB), `403 FORBIDDEN_BANNED` |

## 4.5. Kiểm tra dữ liệu và xử lý lỗi

- **Kiểm tra đầu vào bằng Zod:** Middleware `validate(schema, part)` tại `server/src/middlewares/validate.middleware.ts` chạy `schema.parse(req[part])`. Với `part = 'body'`, mã gán đè `req.body = parsed` nên tự loại bỏ mọi trường ngoài schema (như `role`, `status`, `postsCount`), chống gán giá trị hàng loạt (mass assignment).
- **Tránh lộ trường nhạy cảm:** Các trường nhạy cảm (`passwordHash`, `refreshToken`, `resetPasswordToken`) trong `User` đều đặt `select: false` và các API trả về dùng projection tường minh (ví dụ `AUTHOR_FIELDS = "username fullName avatarUrl"`).
- Cấu trúc phản hồi lỗi thống nhất (`errorResponse` trong `server/src/utils/apiResponse.ts`):

```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "limit: Too big: expected number to be <=50",
    "details": ["limit: Too big: expected number to be <=50"]
  }
}
```
*(Ví dụ thực tế trích từ phản hồi live của `https://hust-food.onrender.com/api/v1/places?limit=100` ngày 21/12/2026.)*

**Bảng 4.7. Các mã lỗi chính**

| HTTP | Mã lỗi nghiệp vụ | Tình huống | Cách frontend xử lý |
| :---: | :--- | :--- | :--- |
| `400` | `VALIDATION_ERROR`, `BAD_REQUEST` | Thiếu trường, sai định dạng, vượt 5 MB/5 ảnh, `limit > 50`, sai ObjectId | Hiển thị thông báo lỗi tại form / Toast |
| `400` | `DUPLICATE_EMAIL`, `DUPLICATE_USERNAME`, `DUPLICATE_REVIEW` | Trùng email, username hoặc đã review quán này | Toast nhắc dùng dữ liệu khác / sửa review cũ |
| `401` | `UNAUTHORIZED`, `INVALID_CREDENTIALS`, `TOKEN_EXPIRED`, `INVALID_TOKEN` | Chưa đăng nhập, sai MK, hết hạn token | Interceptor tự gọi `/auth/refresh`; nếu vẫn lỗi → đăng xuất |
| `403` | `FORBIDDEN`, `FORBIDDEN_BANNED` | Không đủ quyền (không phải chủ sở hữu/Admin) hoặc bị khóa | Toast báo từ chối quyền |
| `404` | `NOT_FOUND` | Không tìm thấy tài nguyên hoặc route sai | Hiển thị `ErrorState` / điều hướng lại |
| `429` | `TOO_MANY_REQUESTS` | Vượt rate limit (`Retry-After` header) | Toast nhắc thử lại sau |
| `500` | `UPLOAD_ERROR`, `INTERNAL_SERVER_ERROR` | Lỗi upload Cloudinary hoặc lỗi không lường trước | Toast lỗi chung + nút thử lại |

## 4.6. Các tình huống đặc biệt trong giao tiếp dữ liệu

**Bảng 4.8. Xử lý các tình huống đặc biệt**

| Tình huống | Rủi ro nếu không xử lý | Giải pháp của nhóm | API áp dụng | Minh chứng |
| :--- | :--- | :--- | :--- | :--- |
| Gửi trùng review / follow / Yummy đồng thời | Tạo 2 bản ghi trùng khi bấm đúp hoặc 2 request đến cùng lúc | Ràng buộc `unique index` ở MongoDB + bắt lỗi `11000` chuyển sang `400` | `API-13`, `API-27`, `API-38` | `review.service.ts` L164–173, `be2.test.ts` |
| Phân trang danh sách biến động theo điểm sao | Bỏ sót hoặc lặp bản ghi khi dùng `skip/offset` | Cursor kép mã hóa `base64url({ v, id })`, sắp xếp `{ [sortField]: -1, _id: -1 }` | `API-20`, `API-31` | `place.service.ts` L82–139 |
| Nhiều request gặp 401 cùng lúc | Gọi `/auth/refresh` song song làm hỏng token xoay vòng | Hàng đợi `isRefreshing` + `failedQueue` trong Axios interceptor | `API-03` | `axiosClient.ts` L39–131 |
| Spam thông báo Follow/Yummy lặp lại | Nhấn bật/tắt liên tục sinh hàng chục thông báo rác | Kiểm tra `hasUnreadNotification(...)` trước khi tạo thông báo mới | `API-13`, `API-27`, `API-54` | Commit `3618107`, `be2.test.ts` |
| Tải nhiều ảnh dung lượng lớn | Nghẽn bộ nhớ server hoặc nhận file nguy hại | Multer `memoryStorage` + whitelist MIME + max 5 MB × 5 ảnh → stream thẳng Cloudinary | `API-19` | `upload.middleware.ts`, `upload.service.ts` |

## 4.7. Giao tiếp thời gian thực

- **Mô hình kênh:** Mỗi người dùng sau khi xác thực JWT tại bước handshake (`socket.handshake.auth.token`) được server tự động đưa vào phòng riêng `user_${userId}` (`server/src/config/socket.ts`).
- **Xác thực & phân quyền:** Server tự trích `userId` từ JWT đã ký và kiểm tra `user.status === 'ACTIVE'` trong MongoDB; không tin `userId` client gửi lên (sự kiện cũ `register_user` được giữ lại nhưng bỏ qua tham số).
- **Độ tin cậy & mở rộng:** Client bật tự kết nối lại (`reconnectionAttempts: 5`, delay 2 s) và đồng bộ lại số tin chưa đọc/lời mời qua REST khi load app. Giới hạn: Socket.IO hiện chạy trên 1 tiến trình duy nhất (chưa tích hợp Redis Adapter nên chưa mở rộng ngang nhiều instance server).

**Bảng 4.9. Các sự kiện thời gian thực**

| Sự kiện | Chiều | Dữ liệu kèm theo | Đối tượng nhận | Mô tả |
| :--- | :---: | :--- | :--- | :--- |
| `new_notification` | Server → Client | Đối tượng thông báo (`type`, `sender`, `post`, `isRead`) | Phòng `user_<recipientId>` | Bật badge chuông và toast tức thì (`YUMMY`, `COMMENT`, `FOLLOW`, `FRIEND_*`) |
| `new_message` | Server → Client | `ChatMessageItem` (`senderId`, `recipientId`, `content`, `createdAt`, ...) | Phòng `user_<recipientId>` | Cập nhật khung chat 1-1 và badge tin chưa đọc |
| `messages_read` | Server → Client | `{ byUserId, ... }` | Phòng `user_<senderId>` | Báo cho người gửi biết hội thoại đã được đọc |
| `friend_update` | Server → Client | Payload cập nhật lời mời/bạn bè | Phòng `user_<recipientId>` | Làm mới số lời mời kết bạn và danh sách trên `/friends` |
| `new_group_message` *(chuẩn bị sẵn)* | Server → Client | Payload tin nhắn nhóm | Phòng `user_<memberId>` | Helper `sendGroupMessageToMembers` đã thêm ở `socket.ts` (`5c7e727`), chưa gắn vào client/service |
| `register_user` | Client → Server | (Bỏ qua tham số) | Server | Giữ tương thích ngược, chỉ join lại chính phòng `user_${socket.data.userId}` |

![Hình 4.1 - Sequence Socket.IO](../images/diagrams/fig-4-1.png)

**Hình 4.1. Biểu đồ tuần tự (Sequence Diagram) xác thực, sự kiện và mất/kết nối lại Socket.IO**

## 4.8. Giao tiếp với hệ thống bên ngoài và giữa các dịch vụ

**Bảng 4.10. Giao tiếp với hệ thống bên ngoài**

| Đối tác giao tiếp | Hình thức | Dữ liệu trao đổi | Xác thực, xác minh | Xử lý khi lỗi / không phản hồi |
| :--- | :--- | :--- | :--- | :--- |
| Cloudinary | Backend stream upload (đồng bộ theo request) | Buffer ảnh → `{ secure_url }` | `CLOUDINARY_CLOUD_NAME`, `API_KEY`, `API_SECRET` (chỉ ở server) | Nếu chưa cấu hình khóa → fallback lưu cục bộ `/uploads`; nếu upload lỗi → trả `500 UPLOAD_ERROR` |
| SMTP (Nodemailer) | Backend gửi email (`forgot-password`) | Mã OTP 6 ký tự + URL `/reset-password?token=` | `SMTP_HOST`, `PORT`, `USER`, `PASS` | Nếu chưa cấu hình SMTP → ghi fallback log console khi dev (không crash server) |
| OSM | Client tải ảnh tile bản đồ | PNG/JPG tiles theo tọa độ `z/x/y` | Công khai miễn phí (có hỗ trợ attribution) | Đổi sang lớp nền tile khác qua nút chọn lớp bản đồ |
| OSRM Routing API | Client gọi `GET` tính tuyến | `[lng,lat];[lng,lat]` → polyline & các bước | Công khai miễn phí (`router.project-osrm.org`) | Fallback vẽ đường thẳng nối 2 điểm + tính khoảng cách Haversine |

## 4.9. Tài liệu hóa và kiểm thử API

Tài liệu hóa API hiện được duy trì song song dưới ba dạng: Markdown theo phân hệ (docs/04-api-spec/*.api.md), Postman Collection v2.1 (docs/HUST-Food.postman_collection.json — 10 thư mục, 66 requests bao gồm friends, messages và groups) và đặc tả OpenAPI 3.0.3 (docs/04-api-spec/openapi.json — 55 paths, 66 operations). Hệ thống chưa phục vụ giao diện Swagger UI trực tiếp trên Express.

![Tổng quan API Postman và OpenAPI](../images/13-openapi-summary.png)
**Hình 4.2. Tổng quan 66 operations (65 API /api/v1/* và /health) trong Postman Collection v2.1 và OpenAPI 3.0.3**

Kiểm thử API trong quá trình phát triển kết hợp file `.http`, 2 script thủ công (`server/tests/socket.manual.ts`, `ratelimit.manual.ts`) và bộ kiểm thử tích hợp tự động bằng `supertest` + `mongodb-memory-server` (kết quả 29/29 đạt tại Chương 8).

## 4.10. Đóng góp và sử dụng AI trong chương

**Bảng 4.11. Đóng góp và sử dụng AI trong Chương 4**

| Sản phẩm | Người thực hiện | Người rà soát | Mức AI | Mã nhật ký | Minh chứng |
| :--- | :--- | :--- | :---: | :--- | :--- |
| Quy ước thiết kế API (4.2) | Nguyễn Duy Vương | Trịnh Minh Tuấn | 1 | AI-024 | `apiResponse.ts`, `docs/04-api-spec/api-overview.md` |
| Nhóm API Auth/Users/Bookmarks/Posts/Upload (4.3) | Nguyễn Duy Vương | Trịnh Minh Tuấn | 2 | AI-025 | Commit `19b3468`–`04d16ca` |
| Nhóm API Places/Reviews/Notifications/Reports/Admin (4.3, 4.4) | Cao Tiến Dũng | Phan Hoàng Vũ | 3 | AI-011–AI-014 | PR #7–#10 |
| Nhóm API Friends/Messages (4.3) | Trịnh Minh Tuấn | Nguyễn Duy Vương | 2 | AI-004 | Commit 62c3c8a, c9ee37b |
| Kiểm tra dữ liệu & xử lý lỗi (4.5) | Nguyễn Duy Vương, Cao Tiến Dũng | Trịnh Minh Tuấn | 2 | AI-024, AI-027 | `validate.middleware.ts`, `error.middleware.ts` |
| Xử lý tình huống đặc biệt & Realtime (4.6, 4.7) | Cao Tiến Dũng, Trịnh Minh Tuấn | Nguyễn Duy Vương | 2–3 | AI-013, AI-017, AI-004 | place.service.ts, socket.ts, PR #13 |
| Tài liệu API Postman (4.9) | Nguyễn Duy Vương | Trịnh Minh Tuấn | 2 | AI-026 | `docs/HUST-Food.postman_collection.json` |

*Nhận xét:* Khi bổ sung API `messages` và `friends` với sự hỗ trợ của AI, nhóm đã rà soát và phát hiện một số lỗi hợp đồng API trước khi bàn giao: `message.controller.ts` ban đầu bọc `meta` vào bên trong `data` thay vì truyền làm đối số thứ 5 của `successResponse`, thiếu bọc `asyncHandler`, và `req.user!.userId` không khớp kiểu `IUser._id`. Cả hai controller đã được sửa và kiểm chứng lại qua `npm --prefix server test`.

---

# CHƯƠNG 5. WEB BACKEND, CƠ SỞ DỮ LIỆU VÀ CÁC DỊCH VỤ TÍCH HỢP

Chương này đi sâu vào phía máy chủ: các thư viện backend, kiến trúc phân tầng Express, 2 nghiệp vụ phức tạp cốt lõi (`recalculatePlaceRatings` và `$geoNear` + cursor kép), thiết kế 13 collection MongoDB kèm 24 chỉ mục tường minh, cơ chế quản lý dữ liệu thật 124 quán ăn quanh Bách – Kinh – Xây, tích hợp dịch vụ ngoài và ghi nhật ký/xử lý lỗi.

## 5.1. Tổng quan backend

**Bảng 5.1. Các công nghệ và thư viện chính của backend**

| Hạng mục | Công nghệ, thư viện (phiên bản) | Vai trò trong sản phẩm |
| :--- | :--- | :--- |
| Nền tảng, ngôn ngữ | Node.js, TypeScript `^7.0.2`, `tsx ^4.23.15` | Phát triển với `tsx watch`, build `dist/` bằng `tsc`, chạy production `node dist/server.js` |
| Framework web | Express `^4.21.2`, `cors ^2.8.5`, `dotenv ^16.4.7` | REST API, middleware CORS, đọc biến môi trường |
| Truy cập dữ liệu | Mongoose `^8.8.4` | ODM ánh xạ 13 collection, indexes (`2dsphere`, `text`, `unique`), aggregation |
| Kiểm tra dữ liệu đầu vào | `zod ^4.6.7` | Validate body/query/params, loại bỏ trường ngoài schema |
| Xác thực, băm mật khẩu | `jsonwebtoken ^9.0.2`, `bcryptjs ^2.4.3` | Ký/kiểm tra Access & Refresh JWT; băm mật khẩu (salt 10) |
| Upload tệp & ảnh | `multer ^1.4.5-lts.1`, `cloudinary ^2.5.1` | Nhận `multipart/form-data` vào bộ nhớ RAM và stream lên Cloudinary |
| Email SMTP | `nodemailer ^10.6.2` | Gửi OTP khôi phục mật khẩu |
| Thời gian thực | `socket.io ^4.8.1` | Phát thông báo, tin nhắn, sự kiện kết bạn tới phòng `user_<id>` |
| Ghi nhật ký | `console.log` / `console.error` tích hợp | Chưa cài Winston/Pino |
| Kiểm thử | Node Test Runner (`tsx --test`), `supertest ^7.0.0`, `mongodb-memory-server ^10.1.3` | 29 ca kiểm thử tích hợp API trên MongoDB RAM cô lập |

## 5.2. Kiến trúc và tổ chức mã nguồn backend

Backend theo kiến trúc phân tầng (Layered Modular Monolith): `Routes → Middlewares → Controllers → Services → Models`. Tầng `services/` chứa toàn bộ nghiệp vụ và truy vấn Mongoose (không phụ thuộc `req`/`res` Express); tầng `controllers/` chỉ đọc input, gọi service và trả `successResponse`/`errorResponse`; tầng `middlewares/` xử lý xuyên suốt.

![Hình 5.1 - Pipeline Express](../images/diagrams/fig-5-1.png)

**Hình 5.1. Biểu đồ hoạt động chuỗi xử lý yêu cầu (Pipeline) Express**

**Bảng 5.2. Các mô-đun nghiệp vụ của backend (14 mô-đun)**

| Mô-đun | Trách nhiệm | API phục vụ | Collection sử dụng | Người thực hiện |
| :--- | :--- | :--- | :--- | :--- |
| `auth` | Đăng ký, đăng nhập, refresh rotation, logout, OTP quên MK, đổi MK | `API-01`–`07` | `User` | Nguyễn Duy Vương |
| `users` | Hồ sơ, Top Reviewers, Follow toggle | `API-08`–`16` | `User`, `Follow`, `Post`, `Place`, `Notification` | Nguyễn Duy Vương |
| `bookmarks` | Toggle & danh sách bài/quán đã lưu | `API-17`–`18` | `Bookmark`, `Place`, `Post` | Nguyễn Duy Vương |
| `upload` | Kiểm tra ảnh & upload Cloudinary / local | `API-19` | — | Nguyễn Duy Vương |
| `posts` | Bảng tin, tìm full-text, tags, CRUD bài, Yummy | `API-20`–`27` | `Post`, `Reaction`, `Bookmark`, `Notification` | Nguyễn Duy Vương |
| `comments` | Bình luận 2 cấp & xóa bình luận | `API-28`–`30` | `Comment`, `Post`, `Notification` | Nguyễn Duy Vương |
| `places` | Danh bạ, `$geoNear`, chi tiết, CRUD/xóa mềm quán | `API-31`–`36` | `Place`, `Bookmark`, `Review` | Cao Tiến Dũng |
| `reviews` | Review 4 tiêu chí, tự tính `averageRatings` | `API-37`–`40` | `Review`, `Place` | Cao Tiến Dũng |
| `notifications` | Danh sách, đếm chưa đọc, đánh dấu đọc, dedupe | `API-41`–`43` | `Notification` | Cao Tiến Dũng |
| `reports` | Tạo báo cáo vi phạm | `API-44` | `Report`, `Post`, `Review` | Cao Tiến Dũng |
| `admin` | Thống kê, duyệt báo cáo, ẩn nội dung, khóa user | `API-45`–`49` | `User`, `Place`, `Post`, `Review`, `Report` | Cao Tiến Dũng |
| `friends` | Gợi ý, gửi/chấp nhận/hủy kết bạn, emit socket | `API-50`–`56` | `Friendship`, `User`, `Notification` | Trịnh Minh Tuấn |
| messages | Danh sách hội thoại, chưa đọc, gửi/đọc tin 1-1 | API-57–60 | Message, User | Trịnh Minh Tuấn |
| groups | Hội nhóm theo kiểu quán, tham gia/rời nhóm, lọc bài theo nhóm | API-61–65 | Group, Post | Phan Hoàng Vũ |

## 5.3. Xử lý các nghiệp vụ chính

### 5.3.1. Nghiệp vụ gửi/sửa/xóa/ẩn đánh giá 4 tiêu chí và tính lại điểm quán (`QT-01`, `QT-02`, `QT-03`)

- **Mô tả:** Mỗi tài khoản chỉ gửi 1 review/quán; sau mọi thao tác tạo, sửa, xóa hoặc Admin ẩn review vi phạm, điểm trung bình 4 tiêu chí (`taste`, `price`, `hygiene`, `service`) và `overall` của quán phải luôn khớp chính xác với tập review `PUBLISHED`.
- **Bảo đảm đúng đắn:** (1) Kết hợp kiểm tra trước `Review.exists` + `unique index { placeId: 1, authorId: 1 }` bắt mã `11000` khi 2 request gửi đồng thời; (2) khi sửa review, dùng `review.save()` (thay vì `findByIdAndUpdate`) để kích hoạt hook `pre('save')` tính lại `ratings.overall`; (3) chạy `Review.aggregate` tính `$avg` trên các bản ghi `PUBLISHED` rồi cập nhật `Place`. Nếu hết review, đưa điểm về `0`.

```ts
// server/src/services/review.service.ts (trích đoạn hàm recalculatePlaceRatings)
const [stats] = await Review.aggregate([
  { $match: { placeId: placeObjectId, status: "PUBLISHED" } },
  {
    $group: {
      _id: "$placeId",
      totalReviews: { $sum: 1 },
      taste: { $avg: "$ratings.taste" },
      price: { $avg: "$ratings.price" },
      hygiene: { $avg: "$ratings.hygiene" },
      service: { $avg: "$ratings.service" },
    },
  },
]);
const overall = stats
  ? round1((stats.taste + stats.price + stats.hygiene + stats.service) / 4)
  : 0;
```

- **Minh chứng:** Kiểm thử tự động trong `server/tests/be2.test.ts` (chặn review trùng, sửa 1 phần điểm giữ nguyên các tiêu chí khác, ẩn review qua Admin tự cập nhật lại điểm quán).

### 5.3.2. Nghiệp vụ quét quán theo bán kính `$geoNear` & phân trang cursor kép (`FR-08`, `FR-13`)

- **Mô tả:** Bản đồ ẩm thực cần tìm các quán `ACTIVE` nằm trong bán kính `radius` (500 m–5 km) quanh `[lng, lat]` sắp theo khoảng cách thực tế, lọc đồng thời danh mục/giá/điểm sao; danh bạ quán cần phân trang ổn định khi sắp theo `rating`/`reviews` giảm dần.
- **Xử lý:** Sử dụng aggregation pipeline `$geoNear` (`spherical: true`, `maxDistance` theo mét trên GeoJSON `2dsphere` index) bắt buộc đặt ở stage đầu tiên với `query: buildBaseFilter(query)`. Danh sách `/places` dùng cursor `base64url({ v, id })` và batch-query `getBookmarkedPlaceIds` (1 truy vấn `distinct` cho cả trang thay vì N+1 truy vấn theo từng quán).

```ts
// server/src/services/place.service.ts (trích đoạn getNearbyPlaces)
return Place.aggregate([
  {
    $geoNear: {
      near: { type: "Point", coordinates: [query.lng, query.lat] },
      distanceField: "distanceMeters",
      maxDistance: query.radius,
      spherical: true,
      key: "location",
      query: buildBaseFilter(query),
    },
  },
  { $limit: query.limit },
]);
```

- **Minh chứng:** Bộ test `be2.test.ts` xác nhận `$geoNear` trả đúng khoảng cách tăng dần quanh tọa độ HUST; truy vấn `GET /api/v1/places` phân trang không lặp bản ghi.

### 5.3.3. Kiểm soát quy tắc nghiệp vụ

**Bảng 5.3. Cơ chế kiểm soát quy tắc nghiệp vụ ở backend**

| Quy tắc | Cơ chế kiểm soát | Vị trí trong mã nguồn | Kiểm thử liên quan |
| :---: | :--- | :--- | :--- |
| `QT-01` | Zod enum/int 1–5 + hook `pre('save')` + `round1` | `review.validation.ts`, `Review.ts`, `review.service.ts` | `be2.test.ts` (F09–F10) |
| `QT-02` | `Review.exists` + `unique index { placeId, authorId }` (bắt lỗi `11000`) | `Review.ts`, `review.service.ts` | `be2.test.ts` (F09) |
| `QT-03` | Hàm `recalculatePlaceRatings` gọi sau create/update/delete/admin-hide | `review.service.ts`, `admin.service.ts` | `be2.test.ts` (F09, F10, F24) |
| `QT-04` | Multer `ALLOWED_MIME_TYPES`, `fileSize ≤ 5MB`, `files ≤ 5` | `upload.middleware.ts` | `be1.test.ts` (F14) |
| `QT-05` | Chặn `status === 'BANNED'` tại login, refresh, `authenticate`, `initSocket` | `auth.service.ts`, `auth.middleware.ts`, `socket.ts` | `be1.test.ts` (F01–F02) |
| `QT-06` | `requireRole('ADMIN')` + so khớp `authorId`/`createdBy` với `req.user._id` | `role.middleware.ts`, `place/review/post.service.ts` | `be2.test.ts` (F08 403) |
| `QT-07` | Khóa `pairKey` (`unique`) & `conversationKey` sắp theo thứ tự ID | `Friendship.ts`, `Message.ts` | `be2.test.ts` (Friends/Messages) |
| `QT-08` | Rate limiter cố định theo IP + `hasUnreadNotification` | `rateLimit.middleware.ts`, `notification.service.ts` | `be2.test.ts` (dedupe), `ratelimit.manual.ts` |

## 5.4. Thiết kế cơ sở dữ liệu

### 5.4.1. Mô hình dữ liệu

Hệ thống dùng MongoDB (cơ sở dữ liệu tài liệu) với ODM Mongoose. Nguyên tắc chọn nhúng (embed) hay tham chiếu (reference):
- **Nhúng (embed):** dữ liệu con có vòng đời gắn chặt và luôn đọc cùng tài liệu cha — `priceRange`, `openingHours`, `menu[]`, `location` (GeoJSON), `averageRatings` trong `Place`; `recipeInfo` (`ingredients[]`, `steps[]`) và `metrics` trong `Post`; `ratings` trong `Review`.
- **Tham chiếu (`ObjectId`):** thực thể độc lập hoặc tăng trưởng không giới hạn — `authorId`, `placeId`, `recipientId`, `senderId`, tách riêng `Comment`, `Review`, `Reaction`, `Bookmark`, `Follow`, `Friendship`, `Message`, `Notification`, `Report`.

### 5.4.2. Lược đồ dữ liệu

![Hình 5.2 - ERD 13 collections MongoDB](../images/diagrams/fig-5-2.png)

**Hình 5.2. Sơ đồ thực thể liên kết ERD Crow's Foot (13 collections MongoDB)**

**Bảng 5.4. Danh sách collection dữ liệu**

| Collection (Model) | Mô tả | Số trường chính* | Quan hệ chính | Người thiết kế |
| :--- | :--- | :---: | :--- | :--- |
| `users` (`User`) | Tài khoản, hồ sơ, vai trò, trạng thái, bộ đếm | 16 | Trung tâm tham chiếu toàn hệ thống | Nguyễn Duy Vương |
| `places` (`Place`) | Quán ăn, thực đơn nhúng, tọa độ GeoJSON, điểm 4 tiêu chí | 16 | `N-1` với `users`, `1-N` với `reviews`/`posts` | Cao Tiến Dũng |
| `reviews` (`Review`) | Đánh giá 4 tiêu chí của user cho quán | 8 | `N-1` với `places`, `N-1` với `users` | Cao Tiến Dũng |
| posts (Post) | Bài viết EXPERIENCE / RECIPE, metrics và tham chiếu groupId | 13 | N-1 với users, 0..1 với places, 0..1 với groups | Nguyễn Duy Vương |
| `comments` (`Comment`) | Bình luận gốc và trả lời (`parentId`) | 7 | `N-1` với `posts`/`users`, tự tham chiếu | Nguyễn Duy Vương |
| `reactions` (`Reaction`) | Lượt thả Yummy | 4 | `N-1` với `posts`/`users` | Nguyễn Duy Vương |
| `bookmarks` (`Bookmark`) | Mục lưu quán ăn hoặc bài viết | 6 | `N-1` với `users`, `0..1` `places`/`posts` | Nguyễn Duy Vương |
| `follows` (`Follow`) | Quan hệ theo dõi một chiều | 4 | `N-1` với `users` (2 phía) | Nguyễn Duy Vương |
| `friendships` (`Friendship`) | Quan hệ kết bạn hai chiều (`PENDING`/`ACCEPTED`) | 6 | `N-1` với `users` (2 phía), `unique pairKey` | Trịnh Minh Tuấn |
| `messages` (`Message`) | Tin nhắn 1-1 (`conversationKey`, `isRead`) | 7 | `N-1` với `users` (2 phía) | Trịnh Minh Tuấn |
| `notifications` (`Notification`) | Thông báo tương tác | 7 | `N-1` với `users`, `0..1` `posts` | Cao Tiến Dũng |
| `reports` (`Report`) | Báo cáo vi phạm bài viết/review | 10 | `N-1` với `users`, `posts`/`reviews` | Cao Tiến Dũng |
| `groups` (`Group`) | Hội nhóm review theo kiểu quán (`category`, `area`, `members[]`) | 12 | `N-1` `users` (`ownerId`), `N-M` `members`, `1-N` `posts.groupId` | Phan Hoàng Vũ |

*\*Bao gồm `createdAt`, `updatedAt` do `{ timestamps: true }` sinh tự động (chưa tính `_id`, `__v`).*

### 5.4.3. Toàn vẹn dữ liệu, chỉ mục và hiệu năng truy vấn

- **Hành vi khi xóa:** Quán ăn (`Place`), bài viết (`Post`) và đánh giá (`Review`) vi phạm ưu tiên xóa mềm (`status: 'HIDDEN'`, riêng `Place` ẩn khỏi `/places` & `/places/nearby`); tài khoản vi phạm chuyển `status: 'BANNED'` để giữ nguyên lịch sử bài/bình luận. Khi xóa bài viết/review chủ động, backend cập nhật lại bộ đếm `postsCount` hoặc gọi `recalculatePlaceRatings`.
- **Chỉ mục đã khai báo:** Tổng 24 chỉ mục tường minh (`.index(...)` — bao gồm +2 chỉ mục ở Group.ts và +1 chỉ mục Post.ts(groupId, _id:-1) bổ sung tại PR #15) cùng các chỉ mục `unique`/`index: true` đơn trường:

**Bảng 5.5. Các chỉ mục chính trong cơ sở dữ liệu**

| Chỉ mục | Collection & trường | Truy vấn / API phục vụ | Kết quả đo (`EXPLAIN`, Atlas `server/.env`: 64 quán, 96 review, 17 post) |
| :--- | :--- | :--- | :--- |
| Không gian `2dsphere` | `places(location)` | `$geoNear` (`API-32`) | `GEO_NEAR_2DSPHERE(location_2dsphere)` · `64` docs · `81` keys · `128` docs examined · `1 ms` |
| Full-text search | `places(name, address, menu.name)` | Tìm quán (`API-31`) | `TEXT_MATCH` / `IXSCAN(name_text_address_text_menu.name_text)` · `20` docs · `20` keys · `40` docs · `3 ms` |
| Compound sort | `places(category, averageRatings.overall: -1)` | Lọc quán theo danh mục & điểm (`API-31`) | `IXSCAN(category_1_averageRatings.overall_-1)` · `20` docs · `20` keys · `20` docs · `7 ms` |
| Unique Review | `reviews(placeId, authorId)` (unique) | Chặn đánh giá trùng (`QT-02`, `API-38`) | Đảm bảo ở DB level |
| Compound Review | `reviews(placeId, createdAt: -1)` | Danh sách review theo quán (`API-37`) | `IXSCAN(placeId_1_createdAt_-1)` · `2` docs · `2` keys · `2` docs · `9 ms` |
| Feed & Text Post | `posts(status, postType, createdAt: -1, _id: -1)`, `posts(placeId, createdAt: -1)`, text `(title, content, recipeInfo.ingredients.name)` | Feed cursor & tìm kiếm (`API-20`, `API-21`) | Feed (`PUBLISHED`): `IXSCAN(status_1_postType_1_createdAt_-1__id_-1)` (`13/13/13`, `0 ms`); Text: `TEXT_MATCH` (`3/3/6`, `0 ms`) |
| Unique Reaction/Follow | `reactions(postId, userId)`, `follows(followerId, followingId)`, `friendships(pairKey)` | Chặn thả Yummy/Follow/Kết bạn trùng | Đảm bảo ở DB level |
| Hội thoại & Chưa đọc | `messages(conversationKey, _id: -1)`, `messages(recipientId, isRead)`, `notifications(recipientId, isRead, createdAt: -1)` | Chat & chuông thông báo (`API-41`, `API-59`) | `messages`: `IXSCAN(conversationKey_1__id_-1)` (`1/1/1`, `3 ms`); `notifications`: `IXSCAN(recipientId_1_isRead_1_createdAt_-1)` (`1/1/1`, `3 ms`) |
| Kiểm duyệt & lọc user | `reports(status, createdAt: -1)`, `reports(reporterId, targetType, targetPostId, targetReviewId)`, `users(status, role)` | Admin Dashboard (`API-45`–`49`) | `reports`: `IXSCAN(status_1_createdAt_-1)` (`2/2/2`, `3 ms`); `users`: `IXSCAN(status_1_role_1)` (`4/4/4`, `6 ms`) |

### 5.4.4. Quản lý thay đổi lược đồ và dữ liệu mẫu

- **Quản lý lược đồ:** MongoDB không dùng tệp migration SQL (số tệp migration: 0). Nhóm đồng bộ chỉ mục tự động qua `Model.syncIndexes()` trong script `server/src/utils/seedData.ts`. Khi đổi schema, thành viên thông báo qua Git/PR để đồng bộ type.
- **Dữ liệu mẫu thật (`seedData.ts` + `realPlacesData.ts`):** Ban đầu nhóm có 20 quán tượng trưng; từ commit eeba7fb (duy trì tại 08a09b3), nhóm đã thay toàn bộ bằng 124 địa điểm ẩm thực thật (tên, địa chỉ, tọa độ `[lng, lat]` lấy từ OpenStreetMap Overpass/Nominatim) phân bố đều 8 hướng trong bán kính ≤ 3,00 km quanh cụm Bách – Kinh – Xây (`[21.0028, 105.8432]`): `0–1 km`: 22, `1–2 km`: 63, `2–3 km`: 39 (`RESTAURANT`: 56, `CAFE`: 43, `STREET_FOOD`: 17, `BAKERY`: 8; 387 món ăn kèm giá tham khảo), kèm 184 đánh giá 4 tiêu chí và 22 bài viết mẫu (19 `EXPERIENCE`, 3 `RECIPE`). Bổ sung ở `08a09b3` (`5c7e727`): thêm 5 hội nhóm chủ đề (`Hội Quán Ăn Vỉa Hè`, `Hội Cafe Học Bài`, `Cơm Sinh Viên Dưới 40k`, `Đầu Bếp KTX`, `Hội Ăn Đêm`) kèm 3 bài đăng nhóm, thêm 21 tài khoản sinh viên (`minhanh_k66` → `nhuquynh_bk`), tự động tạo thêm 10 đánh giá/user mới (rải đều 124 quán + tính lại điểm trung bình) và bảo đảm ≥ 4 bình luận/bài viết. Script `seedData.ts` chạy lũy đẳng (upsert theo `slug`, bỏ qua review/post đã tồn tại) và tự dọn bản ghi giả lập cũ (`seed-demo-*`, `hust-place-*`, `be2_*`) mà không xóa dữ liệu do người dùng thật tạo.

## 5.5. Bộ nhớ đệm và xử lý bất đồng bộ

Không áp dụng Redis / hàng đợi thông điệp (BullMQ/RabbitMQ) trong phạm vi học phần vì ràng buộc gói miễn phí (`QĐ-06`) và quy mô thử nghiệm (`GĐ-01`) chưa yêu cầu tác vụ nền nặng hay bộ nhớ đệm phân tán. Các cơ chế gọn nhẹ đang sử dụng được tổng hợp tại Bảng 5.6 và Bảng 5.7.

**Bảng 5.6. Sử dụng bộ nhớ đệm**

| Dữ liệu / Đối tượng | Nơi lưu | Thời gian sống (TTL) | Cơ chế làm mới / xóa | Lý do |
| :--- | :--- | :--- | :--- | :--- |
| Bộ đếm giới hạn tốc độ (`api`, `auth`, `write`, `report`) | Bộ nhớ RAM tiến trình Node.js (`Map`) | `1 phút` (`write`), `15 phút` (`api`/`auth`), `1 giờ` (`report`) | `setInterval(...).unref()` định kỳ xóa khóa hết hạn; đặt lại khi restart | Chặn spam O(1), không tốn chi phí Redis |
| Bản đồ ảnh tile & font Google | HTTP Cache trình duyệt / CDN (`Cloudinary`, `OSM`) | Theo header `Cache-Control` của nhà cung cấp | Tự động xác thực lại theo ETag / max-age | Giảm băng thông và thời gian tải lặp lại |
| Dữ liệu fallback ngoại tuyến (`MOCK_MAP_PLACES`, `mockPosts`) | Bundle tĩnh phía client | Theo phiên build frontend | Cập nhật khi build/deploy phiên bản mới | Bảo đảm giao diện không trắng trang khi mất mạng |
| Kết quả truy vấn API (`places`, `posts`, `groups`) | Không dùng Redis server-side | — | Truy vấn trực tiếp MongoDB với chỉ mục `IXSCAN` (`0–9 ms`) | Dữ liệu nhỏ gọn, ưu tiên độ mới tuyệt đối |

**Bảng 5.7. Các tác vụ bất đồng bộ và tác vụ theo lịch**

| Tác vụ | Loại | Cơ chế thực hiện | Xử lý lỗi / Thử lại |
| :--- | :--- | :--- | :--- |
| Dọn khóa rate limit hết hạn | Định kỳ (`setInterval`) | `cleaner.unref()` trong `rateLimit.middleware.ts` | An toàn bộ nhớ, không chặn tiến trình Node thoát |
| Đẩy thông báo, tin nhắn, cập nhật bạn bè | Bất đồng bộ thời gian thực | `Socket.IO` phát theo phòng `user_<id>` sau khi ghi DB | Ghi DB trước khi emit; client đồng bộ lại qua REST khi reconnect |
| Tải tối đa 5 ảnh lên Cloudinary | Bất đồng bộ song song | `Promise.all` gọi `upload_stream` | Thất bại trả `500 UPLOAD_ERROR`; thiếu khóa chuyển fallback `/uploads` |
| Truy vấn danh sách + đếm chưa đọc | Bất đồng bộ song song | `Promise.all` trong `getMyNotifications` / `seedData.ts` | Chuyển lỗi tới `errorHandler` tập trung |
| Gửi email OTP quên mật khẩu | Bất đồng bộ I/O | `nodemailer` gửi qua SMTP/TLS | Thiếu cấu hình SMTP fallback ghi OTP ra console (dev) |

## 5.6. Các dịch vụ tích hợp

**Bảng 5.8. Các dịch vụ tích hợp**

| Dịch vụ | Mục đích | Hình thức tích hợp | Môi trường | Giới hạn | Xử lý khi dịch vụ lỗi |
| :--- | :--- | :--- | :--- | :--- | :--- |
| MongoDB Atlas | Cơ sở dữ liệu chính | Mongoose driver (`MONGODB_URI`) | Atlas M0 miễn phí | 512 MB dung lượng, giới hạn kết nối đồng thời | Log lỗi và dừng tiến trình khi khởi động fail; `be1/be2.test.ts` dùng `mongodb-memory-server` |
| Cloudinary | Lưu trữ & phân phối ảnh | SDK `cloudinary ^2.5.1` (`upload_stream`) | Gói miễn phí | Giới hạn credit/băng thông theo gói | Khi chưa cấu hình khóa → fallback lưu cục bộ `/uploads`; khi lỗi → `500 UPLOAD_ERROR` |
| Nodemailer (SMTP) | Gửi OTP quên mật khẩu | SMTP TLS (smtp.gmail.com:587) | Gmail SMTP (biến môi trường SMTP_HOST/PORT/USER/PASS) | Giới hạn số mail/ngày của nhà cung cấp | Khi chưa cấu hình SMTP → fallback ghi OTP ra console (dev) |
| OpenStreetMap (tile thường & HOT) | Nền bản đồ sáng/tối (filter CSS `.hust-dark-tiles`) & tọa độ seed | Tile HTTPS trên Leaflet; Overpass/Nominatim tạo dữ liệu | Công cộng miễn phí | Có rate limit (đã gặp HTTP 429/502 khi thu thập hàng loạt) | Đổi lớp bản đồ trên `MapControls`; dùng `MOCK_MAP_PLACES` khi offline |
| OSRM Public API | Chỉ đường đi bộ / lái xe | HTTPS GET `router.project-osrm.org` | Công cộng miễn phí | Không có SLA, đôi lúc chậm | Fallback vẽ đường thẳng + khoảng cách Haversine |

*Chi tiết tích hợp Cloudinary (`server/src/services/upload.service.ts`):* Frontend gửi `multipart/form-data` trường `images` (≤ 5 ảnh, ≤ 5 MB/ảnh) kèm JWT → `uploadImagesMiddleware` kiểm tra MIME và lưu tạm trong `multer.memoryStorage()` (không ghi rác ổ đĩa) → hàm `isCloudinaryConfigured()` phát hiện khóa thật hay giá trị placeholder → nếu hợp lệ thì stream buffer trực tiếp vào thư mục `hust-food` trên Cloudinary (`secure: true`) và trả mảng `secure_url`. Khi chạy `NODE_ENV=test`, hàm trả URL mô phỏng để test chạy nhanh và không tốn quota.

## 5.7. Ghi nhật ký và xử lý lỗi phía máy chủ

- **Ghi nhật ký:** Hiện dùng `console.log` / `console.error` (ghi kết nối DB, socket join room, mailer fallback khi dev và lỗi server tại `errorHandler` khi `NODE_ENV !== 'test'`). Chưa có logging có cấu trúc JSON (Winston/Pino) hay `requestId` để truy vết chéo.
- **Xử lý lỗi tập trung:** Mọi lỗi được bắt và chuyển về `server/src/middlewares/error.middleware.ts`, phân loại rõ: `AppError` (lỗi nghiệp vụ), `multer.MulterError` (vượt kích thước/số ảnh), Mongoose `ValidationError`, `CastError` (sai ObjectId), mã `11000` (trùng unique key) và lỗi nội bộ khác.

## 5.8. Đóng góp và sử dụng AI trong chương

**Bảng 5.9. Đóng góp và sử dụng AI trong Chương 5**

| Sản phẩm | Người thực hiện | Người rà soát | Mức AI | Mã nhật ký | Minh chứng |
| :--- | :--- | :--- | :---: | :--- | :--- |
| Kiến trúc, cấu hình nền tảng backend (5.1, 5.2) | Nguyễn Duy Vương | Trịnh Minh Tuấn | 2 | AI-024 | `server/src/app.ts`, `server.ts` |
| Mô-đun Auth/Users/Bookmarks/Posts/Comments/Upload (5.2) | Nguyễn Duy Vương | Trịnh Minh Tuấn | 2 | AI-025, AI-027 | PR `#4`, `#5`, `#6` |
| Mô-đun Places/Reviews/Notifications/Reports/Admin (5.2, 5.3) | Cao Tiến Dũng | Phan Hoàng Vũ | 3 | AI-011–AI-014 | PR #7–#10 |
| Mô-đun Friends/Messages (5.2) | Trịnh Minh Tuấn | Nguyễn Duy Vương | 2 | AI-004 | Commit 62c3c8a, c9ee37b |
| Thiết kế CSDL & 24 chỉ mục (5.4.1–5.4.3) | Nguyễn Duy Vương, Cao Tiến Dũng, Trịnh Minh Tuấn | Phan Hoàng Vũ | 2 | AI-024 | `server/src/models/*.ts` |
| Dữ liệu thật 124 quán 3 km & seedData.ts (5.4.4) | Cao Tiến Dũng, Trịnh Minh Tuấn | Nguyễn Duy Vương | 3 | AI-005 | Commit 51a3ba1, eeba7fb |
| Tích hợp Cloudinary / Mailer / OSRM (5.6) | Nguyễn Duy Vương, Trịnh Minh Tuấn | Cao Tiến Dũng, Phan Hoàng Vũ | 2 | AI-025 | `upload.service.ts`, `mailer.ts` |
| Ghi nhật ký, xử lý lỗi (5.7) | Nguyễn Duy Vương | Trịnh Minh Tuấn | 1 | AI-024 | `error.middleware.ts` |

*Nhận xét:* Quá trình tạo dữ liệu thật 124 địa điểm có AI hỗ trợ thu thập từ Overpass/Nominatim đã được kiểm chứng độc lập bằng script kiểm tra không gian và đối chiếu thủ công: phát hiện và loại bỏ `Wabi Sabi` (OSM ghi nhầm `Mai Hắc Đế` thay vì `15 Tô Hiến Thành`), cập nhật `Kem Tràng Tiền` sang cơ sở `44 Tràng Tiền` (do số 35 đã đóng), loại bỏ kết quả Nominatim sai trung điểm đường (`207 Giải Phóng`) và node cũ `18 ngõ 134 Lê Trọng Tấn`.

---

# CHƯƠNG 6. AN TOÀN VÀ BẢO MẬT WEB

Chương này trình bày tài sản cần bảo vệ, cơ chế xác thực/phân quyền (`BM-xx`), đối chiếu OWASP Top 10:2021, cấu hình đường truyền, bảo vệ bí mật, chống lạm dụng, kết quả `npm audit` thực tế ngày 22/12/2026 và các rủi ro còn tồn tại được báo cáo trung thực.

## 6.1. Tài sản cần bảo vệ và mối đe dọa

**Bảng 6.1. Tài sản cần bảo vệ và các mối đe dọa chính**

| Tài sản | Mức độ nhạy cảm | Mối đe dọa chính | Biện pháp |
| :--- | :---: | :--- | :--- |
| Tài khoản & mật khẩu người dùng | Cao | Dò mật khẩu (brute-force), lộ mật khẩu gốc khi rò rỉ DB | `BM-02`, `BM-06`, `BM-10` |
| Phiên đăng nhập (Access/Refresh JWT) | Cao | Đánh cắp token qua XSS, tái sử dụng refresh token đã lộ, user bị khóa tiếp tục gọi API | `BM-03`, `BM-04`, `BM-05` |
| Quyền quản trị & dữ liệu người khác | Cao | Leo thang đặc quyền (mass assignment gửi `role: 'ADMIN'`), IDOR sửa/xóa bài/review/tin nhắn của người khác | `BM-07`, `BM-08`, `BM-09` |
| Tính toàn vẹn điểm đánh giá quán | Trung bình | Một người spam nhiều review, spam thông báo Follow/Yummy, spam báo cáo | `BM-10`, `BM-11` |
| Khóa truy cập (`MONGODB_URI`, JWT secret, Cloudinary, SMTP) | Cao | Đẩy nhầm `.env` lên GitHub hoặc lộ trong mã frontend | `BM-12` |
| Máy chủ & kho ảnh | Trung bình | Upload tệp thực thi độc hại, quá tải request làm sập dịch vụ gói miễn phí | `BM-10`, `BM-13` |

## 6.2. Xác thực và quản lý phiên

**Bảng 6.2. Các cơ chế xác thực và quản lý phiên**

| Mã | Nội dung | Cách thực hiện | Vị trí cài đặt |
| :---: | :--- | :--- | :--- |
| `BM-01` | Phương thức xác thực | Email hoặc username + mật khẩu (hoặc chế độ Khách chỉ đọc) | `auth.service.ts`, `auth.route.ts` |
| `BM-02` | Lưu trữ mật khẩu | Băm bằng `bcryptjs` (`genSalt(10)`); mật khẩu ≥ 6 ký tự; `passwordHash` đặt `select: false` | `passwordHash.ts`, `User.ts` |
| `BM-03` | Lưu trữ phiên phía client | `localStorage` (`hust_food_access_token`, `hust_food_refresh_token`); chấp nhận đánh đổi nhạy cảm hơn cookie `HttpOnly` để tương thích dễ giữa FE/BE khác tên miền | `useAuthStore.ts` |
| `BM-04` | Thời hạn & làm mới phiên | Access token `15m`, Refresh token `7d`; xoay vòng (rotation) mỗi lần gọi `/auth/refresh` và đối chiếu khớp bản lưu `User.refreshToken` (`select: false`) | `jwt.ts`, `auth.service.ts` L148–180 |
| `BM-05` | Thu hồi phiên & chặn khóa | Logout xóa `refreshToken` trong DB; `authenticate` & `initSocket` luôn truy vấn lại `User` để chặn tức thời tài khoản `BANNED` | `auth.middleware.ts`, `socket.ts` |
| `BM-06` | Quên mật khẩu an toàn & chống dò | Mã OTP băm SHA-256 trước khi lưu DB, hết hạn 15 phút; `authLimiter` chặn quá 20 POST/15 phút/IP | `auth.service.ts` L26, `rateLimit.middleware.ts` |

![Hình 6.1 - Sequence JWT Rotation](../images/diagrams/fig-6-1.png)

**Hình 6.1. Biểu đồ tuần tự (Sequence Diagram) đăng nhập, xoay vòng JWT và đăng xuất**

## 6.3. Phân quyền

Hệ thống áp dụng mô hình kết hợp RBAC (`USER`, `ADMIN`) và kiểm tra quyền sở hữu tài nguyên (resource ownership) ngay tại tầng middleware/service.

**Bảng 6.3. Ma trận phân quyền**

| Chức năng / Nhóm API | Khách (`TN-01`) | Thành viên (`USER`) | Quản trị (`ADMIN`) | Điều kiện bổ sung |
| :--- | :---: | :---: | :---: | :--- |
| Xem bảng tin, tìm kiếm, chi tiết bài/quán, bản đồ (`API-20`–`22`, `24`, `28`, `31`–`33`, `37`) | Có | Có | Có | Chỉ trả bản ghi `ACTIVE`/`PUBLISHED` |
| Đăng bài, tạo quán, review, bình luận, Yummy, bookmark, kết bạn, chat, báo cáo | Không | Có | Có | Kiểm tra JWT + `ACTIVE` (`BM-05`) |
| Sửa quán ăn (`API-35`) | Không | Chỉ quán mình tạo | Có | `createdBy === req.user._id` hoặc `ADMIN` |
| Sửa bài viết / review (`API-25`, `API-39`) | Không | Chỉ của mình | Theo service (`[xem ghi chú]`) | Kiểm tra `authorId === userId` (`BM-07`) |
| Xóa bài / review / bình luận (`API-26`, `30`, `40`) | Không | Chỉ của mình | Có | Nếu xóa review → tính lại điểm quán |
| Xóa mềm quán ăn (`API-36`) | Không | Không | Có | `requireRole('ADMIN')` (`BM-08`) |
| Thống kê, duyệt báo cáo, khóa user (`/api/v1/admin/*`, `API-45`–`49`) | Không | Không | Có | `router.use(authenticate, requireRole('ADMIN'))` |

- `BM-07` (Chống IDOR): Mọi thao tác sửa/xóa tài nguyên (`place`, `review`, `post`, `comment`, `notification.markAsRead`) đều kiểm tra chủ sở hữu (`authorId === userId`, `recipientId === userId`) ở server.
- `BM-08` (RBAC Admin): Toàn bộ `/api/v1/admin/*` và `DELETE /api/v1/places/:id` gắn `requireRole('ADMIN')`.

## 6.4. Phòng chống các lỗ hổng phổ biến (OWASP Top 10:2021)

**Bảng 6.4. Phòng chống các lỗ hổng phổ biến**

| Lỗ hổng | Nhóm OWASP 2021 | Vị trí có thể xuất hiện | Biện pháp (mã BM) | Cách kiểm chứng |
| :--- | :---: | :--- | :--- | :--- |
| Truy cập sai quyền / IDOR | A01 | Sửa/xóa quán, review, đánh dấu đọc thông báo của người khác | `BM-07`, `BM-08` | `be2.test.ts` (403 khi user khác sửa quán) |
| Gán hàng loạt (Mass assignment) | A01 / A04 | `POST /auth/register`, `PUT /users/me` gửi kèm `role: 'ADMIN'` | `BM-09`: `validate(schema)` gán lại `req.body = parsed` | Rà soát `validate.middleware.ts` & Zod schema |
| NoSQL Injection | A03 | Tìm kiếm, lọc quán, ObjectId tham số | Dùng Mongoose query object + `Types.ObjectId.isValid` + Zod validate kiểu (chưa dùng `express-mongo-sanitize` riêng cho body lồng) | Rà soát `place/review/notification.service.ts` |
| XSS (Cross-Site Scripting) | A03 | Nội dung bài viết, bình luận, bio, tin nhắn | React tự escape JSX theo mặc định; không dùng `dangerouslySetInnerHTML`. Còn thiếu header CSP | Rà soát mã nguồn client |
| Lỗi mật mã & quản lý phiên | A02 | Mật khẩu, OTP, JWT | `BM-02` (bcrypt salt 10), `BM-04` (refresh rotation), `BM-06` (OTP SHA-256). Đã sửa và triển khai live trên Render (89bd2ea, 27/12/2026): jwt.ts đã bỏ fallback secret cứng và ném lỗi fail-fast khi thiếu env| Rà soát `jwt.ts` (mục 6.8) |
| CSRF | A01 | Request sửa đổi dữ liệu | Xác thực qua header `Authorization: Bearer` (không dùng cookie tự động gửi kèm) nên miễn nhiễm CSRF cổ điển | Rà soát `axiosClient.ts` |
| Tải lên tệp độc hại | A04 / A05 | `POST /api/v1/upload/images` | `BM-13`: whitelist MIME `.jpg/.png/.webp`, max 5 MB × 5 ảnh, `memoryStorage`, đẩy lên Cloudinary thay vì chạy từ domain chính | `upload.middleware.ts`, `be1.test.ts` |
| SSRF | A10 | URL ảnh do người dùng nhập | Backend không fetch URL do client truyền lên | Rà soát mã nguồn server |
| Lộ thông tin qua lỗi / phản hồi | A05 | Phản hồi user, stack trace | `select: false` trên trường nhạy cảm. Lưu ý: `errorHandler` trả `err.message` mặc định cho lỗi 500 chưa phân loại | Rà soát `error.middleware.ts` |
| Thành phần có lỗ hổng | A06 | Phụ thuộc npm | Quét `npm audit --omit=dev` (mục 6.8) | Phát hiện 5 lỗ hổng server, 5 client |
| Cấu hình bảo mật sai | A05 | CORS, headers | `BM-14`: whitelist origin trong `corsOptions.ts`. Đã cài helmet ^9.0.0 (CSP, HSTS, X-Frame-Options: SAMEORIGIN, X-Content-Type-Options: nosniff, CORP: cross-origin) | Xem mục 6.5 |

## 6.5. Bảo mật đường truyền và cấu hình trình duyệt

**Bảng 6.5. Cấu hình bảo mật đường truyền và trình duyệt**

| Mã | Cấu hình | Giá trị áp dụng | Mục đích |
| :---: | :--- | :--- | :--- |
| `BM-14` | CORS (`server/src/config/corsOptions.ts`) | Whitelist từ `CLIENT_URL` + `localhost/127.0.0.1` cổng `3000`, `5173`; `credentials: true`; methods giới hạn | Chặn domain lạ gọi API từ trình duyệt |
| `BM-15` | `trust proxy` (`app.ts`) | `app.set('trust proxy', 1)` | Đọc đúng `req.ip` thật sau reverse proxy Render/Cloudflare cho rate limiter |
| — | HTTPS / WSS | Do nền tảng Render (Cloudflare) và hosting FE cấp tự động | Mã hóa đường truyền (không cấu hình TLS thủ công trong Node.js) |
| BM-16 | Header Content-Security-Policy, X-Content-Type-Options, X-Frame-Options, Referrer-Policy, HSTS, CORP | Đã cấu hình qua helmet ^9.0.0 (crossOriginResourcePolicy: cross-origin) trong server/src/app.ts và triển khai live trên Render (89bd2ea, 27/12/2026 — xác minh GET /health trả đủ CSP, HSTS, nosniff, SAMEORIGIN, CORP: cross-origin, ẩn x-powered-by) |

![Header bảo mật phản hồi thực tế từ Render](../images/10-render-security-headers.png)
- Hình 6.2. Header HTTP của `https://hust-food.onrender.com/health` (`200 OK`, chụp ngày `22/12/2026` trước bản vá; sau khi triển khai `89bd2ea` ngày `27/12/2026`, Render đã trả đủ `CSP`, `HSTS`, `X-Content-Type-Options: nosniff`, `X-Frame-Options: SAMEORIGIN`, `CORP: cross-origin` và ẩn `x-powered-by: Express`).

## 6.6. Bảo vệ dữ liệu và quản lý bí mật

- **Bảo vệ dữ liệu cá nhân:** Chỉ thu thập trường tối thiểu (`username`, `email`, `fullName`, `avatarUrl`, `bio`); người dùng có thể cập nhật hồ sơ, đổi mật khẩu và xóa bài viết/review của mình. Chưa có chức năng tự xóa vĩnh viễn tài khoản (GD/Right to Erasure).
- **Quản lý bí mật (`BM-12`):** Toàn bộ chuỗi kết nối (`MONGODB_URI`), khóa ký (`JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET`), thông tin Cloudinary và SMTP được đọc qua biến môi trường; `.gitignore` đã loại trừ `.env`, `.env.local`, `.env.*.local` và `server/uploads/`. Không nhúng bí mật vào biến `VITE_*` của frontend. Đã khắc phục (commit 89bd2ea, ngày 27/12/2026): `server/src/config/jwt.ts` đã loại bỏ hoàn toàn chuỗi khóa dự phòng mặc định và ném lỗi fail-fast khi thiếu biến môi trường.

## 6.7. Chống lạm dụng và các biện pháp đặc thù

**Bảng 6.6. Các biện pháp chống lạm dụng**

| Mã | Hình thức lạm dụng | Biện pháp | Vị trí cài đặt | Cách kiểm chứng |
| :---: | :--- | :--- | :--- | :--- |
| `BM-10` | Flood request, dò mật khẩu, spam ghi/báo cáo | Fixed-window IP Rate Limiting: `apiLimiter` (500/15 phút), `authLimiter` (20 POST/15 phút), `writeLimiter` (30 ghi/phút), `reportLimiter` (10 POST/giờ); trả `429` + header `RateLimit-*` & `Retry-After` | `rateLimit.middleware.ts`, `routes/index.ts` | `server/tests/ratelimit.manual.ts` |
| `BM-11` | Spam nhiều review nâng điểm / spam thông báo Follow/Yummy | `unique index { placeId, authorId }` + kiểm tra `hasUnreadNotification` | `Review.ts`, `notification.service.ts` | `be2.test.ts` (PR `#13`) |
| `BM-13` | Tải tệp giả mạo / vượt kích thước | `express.json({ limit: '10mb' })`, Multer whitelist MIME ảnh + `5 MB` × `5 ảnh` | `app.ts`, `upload.middleware.ts` | `be1.test.ts` |

## 6.8. Kiểm thử bảo mật và rủi ro còn tồn tại

**Bảng 6.7. Kết quả kiểm thử bảo mật**

| Hoạt động, kịch bản | Công cụ | Kết quả (ngày 22/12/2026) | Vấn đề phát hiện, mức độ | Xử lý |
| :--- | :--- | :--- | :--- | :--- |
| Quét lỗ hổng phụ thuộc backend (`--omit=dev`) | `npm --prefix server audit` | 5 lỗ hổng (`3` high, `2` critical): `engine.io`, `socket.io-adapter`, `ws` (high — vá được), `mongodb`/`mongoose` (critical — đòi nâng `mongoose` v9 major) | Cao / Nghiêm trọng | Không chạy `--force` trước khi nộp để tránh vỡ API `mongoose` v8; lập kế hoạch nâng cấp sau |
| Quét lỗ hổng phụ thuộc frontend (`--omit=dev`) | `npm --prefix client audit` | 6 lỗ hổng (`2` mod, `4` high): `axios` (mod), `engine.io-client`, `ws` (high — vá được), `react-router`/`react-router-dom` (đòi v7 major), `zod` (đòi v4 major) | Trung bình / Cao | Không nâng major tự động trước bảo vệ; ghi nhận lộ trình vá |
| User thường sửa quán của người khác / gọi Admin | Tự động (`be2.test.ts`) | Bị từ chối `403 FORBIDDEN` | Đạt | Đã kiểm chứng |
| User `BANNED` đăng nhập / gọi API | Tự động (`be1.test.ts`, `be2.test.ts`) | Bị chặn `403 FORBIDDEN_BANNED` | Đạt | Đã kiểm chứng |
| Rà soát mã nguồn bảo mật (`jwt.ts`, `app.ts`, `socket.ts`) | Rà soát thủ công | Phát hiện 3 điểm cần gia cố (bên dưới) | Trung bình – Cao | Ghi nhận trung thực |
| Quét động tự động (OWASP ZAP) | Chưa thực hiện | `[CHƯA THỰC HIỆN]` | — | Đưa vào hướng phát triển |

Các rủi ro còn tồn tại:
1. Fallback JWT secret hardcode trong server/src/config/jwt.ts (Đã khắc phục — 89bd2ea, live Render 27/12/2026): đã bỏ hoàn toàn khóa dự phòng cứng, hệ thống ném lỗi fail-fast nếu thiếu JWT_ACCESS_SECRET hoặc JWT_REFRESH_SECRET.
2. Cấu hình helmet / CSP / X-Frame-Options (Đã khắc phục — 89bd2ea, live Render 27/12/2026): đã cài helmet ^9.0.0 trong server/src/app.ts với crossOriginResourcePolicy: cross-origin (tránh chặn tải ảnh /uploads từ origin Frontend); đã xác minh trực tiếp trên Render live GET /health trả đủ CSP, HSTS, X-Content-Type-Options: nosniff, X-Frame-Options: SAMEORIGIN, CORP: cross-origin và không còn lộ x-powered-by.
3. **Token lưu ở `localStorage` (Trung bình):** dễ bị đánh cắp nếu phát sinh lỗ hổng XSS. *Hướng khắc phục:* chuyển `refreshToken` sang cookie `HttpOnly; Secure; SameSite=None`.
4. Lỗ hổng thư viện từ `npm audit` (Cao / Nghiêm trọng): 5 gói backend + 5 gói frontend cần chạy kiểm tra chi tiết (`npm audit`) và cập nhật phiên bản tương thích.
5. Rate limiter lưu trong bộ nhớ RAM (Thấp ở 1 instance): mất bộ đếm khi restart và không chia sẻ giữa nhiều instance; ngoài ra chưa có khóa riêng theo tài khoản (account lockout) nếu kẻ tấn công đổi IP.
6. `errorHandler` trả `err.message` mặc định cho lỗi 500 (Thấp–Trung bình): có thể lộ thông điệp lỗi driver nếu chưa ẩn ở `NODE_ENV=production`.

## 6.9. Đóng góp và sử dụng AI trong chương

**Bảng 6.8. Đóng góp và sử dụng AI trong Chương 6**

| Sản phẩm | Người thực hiện | Người rà soát | Mức AI | Mã nhật ký | Minh chứng |
| :--- | :--- | :--- | :---: | :--- | :--- |
| Phân tích tài sản và mối đe dọa (6.1) | Trịnh Minh Tuấn | Nguyễn Duy Vương | 2 | AI-009 | Bảng 6.1 |
| Xác thực và quản lý phiên (6.2) | Nguyễn Duy Vương | Trịnh Minh Tuấn | 2 | AI-025 | auth.service.ts, auth.middleware.ts |
| Phân quyền RBAC & Ownership (6.3) | Nguyễn Duy Vương, Cao Tiến Dũng | Trịnh Minh Tuấn | 1 | AI-024 | role.middleware.ts, admin.route.ts |
| Phòng chống lỗ hổng phổ biến (6.4) | Nguyễn Duy Vương, Cao Tiến Dũng, Trịnh Minh Tuấn | Phan Hoàng Vũ | 1 | AI-006 | Bảng 6.4 |
| Cấu hình đường truyền & CORS (6.5) | Nguyễn Duy Vương, Cao Tiến Dũng | Trịnh Minh Tuấn | 2 (trust proxy) | AI-015 | corsOptions.ts, commit 878463a |
| Bảo vệ dữ liệu, quản lý bí mật (6.6) | Cao Tiến Dũng, Trịnh Minh Tuấn | Nguyễn Duy Vương | 1–2 | AI-006, AI-016, AI-019 | .gitignore, mục 6.6 |
| Rate limiting & chống spam thông báo (6.7) | Cao Tiến Dũng | Phan Hoàng Vũ | 2 | AI-015, AI-017 | PR #11, PR #13 |
| Kiểm thử bảo mật & npm audit (6.8) | Trịnh Minh Tuấn | Nguyễn Duy Vương | 1 | AI-006 | Bảng 6.7, Hình 6.2 |

*Nhận xét:* Khi rà soát bảo mật độc lập (thay vì tin tưởng mặc định vào việc AI/code chạy thông suốt), nhóm đã phát hiện `trust proxy` cần bật khi chạy sau proxy Render (`878463a`) để tránh rate limit gom toàn bộ người dùng vào cùng một IP proxy, đồng thời phát hiện khóa fallback hardcode trong `jwt.ts` và 10 cảnh báo `npm audit` chưa xử lý.

---

# CHƯƠNG 7. TRIỂN KHAI ỨNG DỤNG WEB

Chương này trình bày mô hình triển khai trên nền tảng đám mây, đóng gói mã nguồn, hiện trạng CI/CD, cấu hình biến môi trường, giám sát/sao lưu, hướng dẫn chạy cục bộ và các sự cố thực tế nhóm gặp phải khi triển khai HUST-Food.

## 7.1. Mô hình và các môi trường triển khai

Nhóm lựa chọn mô hình PaaS + DBaaS (không tự quản VPS) phù hợp với ràng buộc chi phí miễn phí (QĐ-09, GĐ-01): Backend triển khai trên Render Web Service, frontend build tĩnh bằng Vite (dist/) triển khai trên Render Static Site, cơ sở dữ liệu trên MongoDB Atlas (M0) và ảnh người dùng trên Cloudinary.

**Bảng 7.1. Các môi trường triển khai**

| Môi trường | Mục đích | Hạ tầng | Địa chỉ truy cập | Dữ liệu |
| :--- | :--- | :--- | :--- | :--- |
| Phát triển (Local) | Lập trình, kiểm thử thủ công & tích hợp | Máy cá nhân (Node.js + Vite) | FE: `http://localhost:3000`<br>BE: `http://localhost:5000` | Atlas dev (`server/.env`, đã có 124 quán thật) hoặc `mongodb-memory-server` khi test |
| Thử nghiệm (Staging) | Không thiết lập riêng | — | — | Do quy mô 4 thành viên và gói miễn phí |
| Triển khai (Production/Demo) | Demo trực tuyến cho giảng viên | Render Free (BE & FE Static) + Atlas M0 + Cloudinary | BE: https://hust-food.onrender.com<br>FE: https://hust-food-web.onrender.com | MongoDB Atlas production (đã nạp 124 quán thật, 5 nhóm mẫu, 30 bài viết) |

## 7.2. Kiến trúc triển khai

![Hình 7.1 - Deployment Diagram](../images/diagrams/fig-7-1.png)

**Hình 7.1. Sơ đồ triển khai (UML Deployment Diagram) hệ thống HUST-Food**

**Bảng 7.2. Các thành phần hạ tầng**

| Thành phần | Nhà cung cấp, gói dịch vụ | Cấu hình tài nguyên | Chi phí | Giới hạn ảnh hưởng tới sản phẩm |
| :--- | :--- | :--- | :---: | :--- |
| Frontend tĩnh | Render Static Site (Free) | Build từ thư mục client/ bằng Vite, xuất bản thư mục dist/ | Miễn phí | Phải build lại khi đổi biến VITE_*; phụ thuộc khả năng phản hồi của backend |
| Backend API & Socket.IO | Render Web Service (Free) | Vùng Singapore, 0,1 CPU, 512 MB RAM | Miễn phí | Ngủ sau ~15 phút không truy cập; lần gọi đầu chậm ~30–60 s; ổ đĩa tạm (mất ảnh trong uploads/ khi restart) |
| Cơ sở dữ liệu | MongoDB Atlas (M0 Shared) | 512 MB storage | Miễn phí | Giới hạn dung lượng & connection pool |
| Kho lưu trữ ảnh | Cloudinary (Free) | Theo hạn mức credit miễn phí | Miễn phí | Cần cấu hình đủ 3 biến môi trường trên Render để không rơi về `uploads/` tạm |
| Tên miền | Tên miền phụ miễn phí (`onrender.com`, ...) | Tự cấp HTTPS qua Cloudflare/Let's Encrypt | Miễn phí | Không có tên miền riêng |

Tổng chi phí hạ tầng: Không phát sinh chi phí (`0 VNĐ`).

## 7.3. Đóng gói ứng dụng

Repository hiện không sử dụng Docker (không có `Dockerfile` hoặc `docker-compose.yml`). Ứng dụng được build trực tiếp trên nền tảng PaaS theo các lệnh NPM chuẩn:
- **Backend (`server/package.json`):** build bằng `npm run build` (`tsc` biên dịch `src/` → `dist/`), chạy production bằng `npm start` (`node dist/server.js`). Lưu ý: công cụ `tsx` nằm trong `devDependencies`, nên trên Render Shell khi cần nạp dữ liệu mẫu phải chạy `node dist/utils/seedData.js`.
- **Frontend (`client/package.json`):** build bằng `npm run build` (`tsc && vite build` sinh thư mục tĩnh `client/dist/`). Toàn bộ biến môi trường tiền tố `VITE_*` được nhúng trực tiếp vào bundle JS lúc build nên tuyệt đối không chứa bí mật.

## 7.4. Tích hợp và triển khai liên tục (CI/CD)

Repository chưa có tệp GitHub Actions (`.github/workflows/`) để tự động chạy lint/typecheck/test khi mở Pull Request. Việc triển khai hiện dựa vào tính năng Auto-Deploy từ nhánh main trên nền tảng Render (xem Hình 7.2).

**Bảng 7.3. Các bước kiểm tra và triển khai hiện tại**

| Bước | Kích hoạt khi | Công việc | Công cụ | Thất bại thì |
| :--- | :--- | :--- | :--- | :--- |
| Kiểm tra kiểu & build BE | Thủ công trên máy dev trước khi push | `npm --prefix server run typecheck && build` | TypeScript (`tsc`) | Sửa lỗi rồi mới push |
| Kiểm thử tích hợp BE | Thủ công trên máy dev | `npm --prefix server test` (29 test) | `tsx --test` + `mongodb-memory-server` | Không push nếu fail |
| Build FE | Thủ công trên máy dev | `npm --prefix client run build` | `tsc && vite build` | Sửa lỗi rồi mới push |
| Triển khai BE | Push lên nhánh main hoặc triển khai thủ công trên Render | Cài đặt thư viện, chạy npm run build và npm start (node dist/server.js) | Render Web Service | Kiểm tra Build Log, sửa lỗi và triển khai lại hoặc Rollback |
| Triển khai FE | Push lên nhánh main hoặc triển khai thủ công trên Render | Cài đặt thư viện, chạy npm run build và xuất bản dist/ | Render Static Site | Kiểm tra Build Log, biến môi trường VITE_* và định tuyến SPA |

![Lịch sử triển khai trên Render Dashboard](../images/16-render-deploys.png)
**Hình 7.2. Lịch sử triển khai trên Render Dashboard**

Tại thời điểm ghi nhận, hệ thống đã thực hiện 17 lần triển khai trên Render (Service ID srv-dcao61flk1mc73avs68g, gói miễn phí, nhánh main). Phiên bản được chụp tương ứng với commit 08a09b3 sau khi hợp nhất Pull Request #15, triển khai tự động thành công trong 38,8 giây. Render cho phép theo dõi lịch sử triển khai và khôi phục phiên bản trước khi cần thiết.

## 7.5. Cấu hình môi trường triển khai

**Bảng 7.4. Các biến môi trường của hệ thống (không ghi giá trị thật)**

| Biến môi trường | Thành phần | Ý nghĩa | Bí mật |
| :--- | :--- | :--- | :---: |
| `MONGODB_URI` (hoặc `DATABASE_URL`) | Backend | Chuỗi kết nối MongoDB Atlas | Có |
| `PORT` | Backend | Cổng lắng nghe (mặc định `5000`, Render tự cấp) | Không |
| `NODE_ENV` | Backend | `development` / `production` / `test` | Không |
| `CLIENT_URL` | Backend | Danh sách origin CORS cho phép (ngăn cách dấu phẩy) & tạo link đặt lại MK | Không |
| `JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET` | Backend | Khóa ký Access & Refresh JWT | Có |
| `JWT_EXPIRES_IN`, `REFRESH_TOKEN_EXPIRES_IN` | Backend | Thời hạn token (`15m`, `7d`) | Không |
| `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` | Backend | Kết nối Cloudinary upload ảnh | Có |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS` | Backend | Cấu hình gửi email OTP qua Nodemailer | Có |
| `SERVER_URL` | Backend | URL gốc dùng khi fallback lưu ảnh `/uploads` cục bộ | Không |
| `VITE_API_BASE_URL` | Frontend (build-time) | Địa chỉ gốc REST API (`.../api/v1`) | Không |
| `VITE_SOCKET_URL` | Frontend (build-time) | Địa chỉ kết nối Socket.IO | Không |
| `VITE_DEFAULT_LAT`, `VITE_DEFAULT_LNG`, `VITE_DEFAULT_ZOOM` | Frontend (build-time) | Tâm & mức zoom mặc định (HUST: `21.0055, 105.8431, 16`) | Không |
| `VITE_MAPBOX_API_KEY` | Frontend (build-time) | Tùy chọn (để trống vẫn chạy OSM miễn phí) | Không |

Cấu hình reverse proxy: Do backend hoạt động phía sau reverse proxy của Render, nhóm bổ sung cấu hình app.set('trust proxy', 1) trong Express nhằm xác định đúng địa chỉ IP người dùng cho Rate Limiting, hạn chế tình trạng nhiều người dùng bị tính chung một bộ đếm.

*Lưu ý nạp dữ liệu mẫu:* Lệnh npm start không tự chạy seed để tránh ghi đè dữ liệu production mỗi lần restart. Sau khi triển khai lần đầu hoặc cập nhật `realPlacesData.ts`, cần chạy `node dist/utils/seedData.js` (trên Render Shell) hoặc `$env:MONGODB_URI="..."; npm --prefix server run seed` (từ máy cá nhân có IP được Atlas cho phép).

## 7.6. Giám sát, nhật ký và sao lưu

**Bảng 7.5. Giám sát, nhật ký và sao lưu**

| Nội dung | Công cụ, cách thực hiện | Tình trạng | Minh chứng |
| :--- | :--- | :---: | :--- |
| Kiểm tra sức khỏe dịch vụ | Endpoint `GET /health` trả `{ status: 'UP', timestamp }` *(chưa ping `mongoose.connection.readyState`)* | Đã thực hiện cơ bản | `server/src/app.ts` L25–27 |
| Theo dõi uptime & cảnh báo | Chưa cấu hình UptimeRobot/cảnh báo tự động | Chưa thực hiện | — |
| Thu thập, tra cứu nhật ký | Xem log runtime trên Render Dashboard (console.log/console.error) | Cơ bản | Render Dashboard – Logs (Hình 7.3) |
| Theo dõi chỉ số, lỗi (APM/Sentry) | Chưa cấu hình Prometheus/Grafana/Sentry | Chưa thực hiện | — |
| Sao lưu, khôi phục CSDL | Chưa thiết lập lịch backup tự động (Atlas M0 không gồm snapshot tự động đầy đủ) | Chưa thực hiện | — |

![Nhật ký khởi động Backend trên Render](../images/17-render-logs.png)
**Hình 7.3. Nhật ký khởi động Backend và kết nối MongoDB Atlas trên Render Dashboard**

## 7.7. Hướng dẫn cài đặt và chạy hệ thống

**Bảng 7.6. Yêu cầu môi trường để chạy hệ thống**

| Phần mềm | Phiên bản | Ghi chú |
| :--- | :--- | :--- |
| Node.js & npm | Khuyến nghị Node 20+ (môi trường kiểm thử thực tế: `v24.11.1`) | Chạy cả `client/` và `server/` |
| Git | Bất kỳ phiên bản mới | Clone mã nguồn |
| MongoDB Atlas URI hoặc MongoDB local | 6.x / 7.x+ | Nếu chưa cấu hình `MONGODB_URI`, mặc định trỏ `mongodb://127.0.0.1:27017/hust-food` |

```powershell
git clone https://github.com/tuan-newcoder/HUST-Food.git
cd HUST-Food
npm --prefix server install
npm --prefix client install
# Tạo server/.env và client/.env theo mẫu (xem Phụ lục D)
npm --prefix server run seed        # Nạp 124 quán thật, 184 review, 22 bài viết
npm --prefix server run dev         # Terminal 1: http://localhost:5000
npm --prefix client run dev         # Terminal 2: http://localhost:3000
```

Hướng dẫn chi tiết hơn về chạy test, ghi đè biến tạm bằng PowerShell và vận hành Render đặt tại Phụ lục D và `GETTING_STARTED.md`.

## 7.8. Bản demo online và đánh giá việc triển khai

- **Địa chỉ Backend Render:** https://hust-food.onrender.com (kiểm tra 24/12/2026: 200 OK, bản 08a09b3 — /api/v1/places trả 124 quán, /api/v1/groups trả 5 nhóm, /api/v1/posts/feed trả 30 bài viết, /api/v1/users/top-reviewers trả 20+ người dùng).
- **Địa chỉ Frontend online:** https://hust-food-web.onrender.com

![Giao diện HUST-Food trên Render Static Site](../images/18-render-fe-live.png)
**Hình 7.4. Giao diện hệ thống HUST-Food sau khi triển khai Frontend trên Render Static Site và kết nối Backend Render Web Service**

**Bảng 7.7. Các sự cố khi triển khai và cách khắc phục**

| Sự cố | Nguyên nhân | Cách khắc phục | Bài học |
| :--- | :--- | :--- | :--- |
| Bản đồ yêu cầu API key khi deploy | Cấu hình ban đầu hướng tới Mapbox nhưng môi trường deploy không có token | Chuyển hẳn sang Leaflet + OpenStreetMap + OSRM không đòi API key | Ưu tiên dịch vụ bản đồ mở cho đồ án không có ngân sách |
| Rate limit chặn nhầm tất cả người dùng sau khi deploy | Sau reverse proxy Render, `req.ip` là IP của proxy thay vì IP người dùng thật | Thêm `app.set('trust proxy', 1)` trong `server/src/app.ts` (`878463a`) | Luôn kiểm tra cấu hình proxy khi tự viết rate limiter |
| Push code thêm 64–124 quán nhưng web online vẫn hiện 22 quán cũ | Render trỏ tới DB MongoDB Atlas riêng khác `server/.env` máy dev và `npm start` không tự chạy seed | Xác nhận chênh lệch qua API live; chạy `node dist/utils/seedData.js` hoặc `$env:MONGODB_URI=...` để nạp đúng DB production | Tách bạch rõ khái niệm cập nhật code Git và cập nhật dữ liệu DB |
| Rủi ro mất ảnh tải lên trên Render | Render dùng filesystem tạm, restart sẽ xóa thư mục uploads/ cục bộ | Tích hợp Cloudinary làm kho ảnh chính, giữ uploads/ làm fallback chỉ cho môi trường dev | Không lưu tệp người dùng trên đĩa cục bộ của PaaS |
| Backend triển khai lần đầu trên Render không thành công | Chưa thiết lập Root Directory trong khi mã nguồn backend nằm trong thư mục server/ của repository | Thiết lập Root Directory thành server, kiểm tra lại lệnh build/khởi động và triển khai lại | Kiểm tra cấu trúc thư mục và biến môi trường trước khi deploy lên cloud |

*Tự đánh giá việc triển khai:* Mức độ tự động hóa còn hạn chế (chưa có Dockerfile và GitHub Actions CI/CD). Độ ổn định chịu ảnh hưởng từ giới hạn gói miễn phí Render (ngủ máy sau thời gian không có truy cập; từng xuất hiện cửa sổ `502 no-deploy` ngắn khi triển khai lại). Dữ liệu 124 quán thật đã sẵn sàng trên Render online tại kiểm tra cuối ngày `22/12/2026`.

## 7.9. Đóng góp và sử dụng AI trong chương

**Bảng 7.8. Đóng góp và sử dụng AI trong Chương 7**

| Sản phẩm | Người thực hiện | Người rà soát | Mức AI | Mã nhật ký | Minh chứng |
| :--- | :--- | :--- | :---: | :--- | :--- |
| Thiết lập Render & MongoDB Atlas (7.1, 7.2) | Cao Tiến Dũng | Phan Hoàng Vũ | 2 | AI-016 | client/.env, docs/06-devops-deployment/ |
| Đóng gói build TS/Vite (7.3) | Nguyễn Duy Vương, Trịnh Minh Tuấn | Cao Tiến Dũng, Phan Hoàng Vũ | 2 | AI-027 | `package.json` |
| Cấu hình môi trường & trust proxy (7.5) | Cao Tiến Dũng, Trịnh Minh Tuấn | Nguyễn Duy Vương | 2 | AI-015 | Commit 878463a, server/src/app.ts |
| Hướng dẫn cài đặt & chẩn đoán lệch DB (7.7, 7.8) | Trịnh Minh Tuấn | Nguyễn Duy Vương | 1 | AI-007 | Phụ lục D, Bảng 7.7 |
| Kiểm thử Socket.IO và giám sát nhật ký Backend (7.6, 7.8) | Cao Tiến Dũng | Phan Hoàng Vũ | 2 | AI-018 | PR #12, Hình 7.3 |

*Nhận xét:* Khi triển khai lên Render, nhóm tự xử lý và kiểm chứng bốn điểm thực tế mà không phụ thuộc mặc định vào hướng dẫn AI: (1) đặt Root Directory là server sau lần triển khai backend lỗi đầu tiên (AI-016); (2) thêm app.set('trust proxy', 1) sau khi phát hiện rate limit gộp chung IP proxy Render (AI-015); (3) tách bạch cập nhật mã Git với cập nhật DB production khi phát hiện bản live chỉ có 22 quán cũ so với 64/124 quán local và giữ npm start không tự chạy seed (AI-007); (4) kiểm chứng Cloudinary lưu ảnh online và Socket.IO JWT timeout 90 giây trên gói miễn phí (AI-018, AI-019).

---

# CHƯƠNG 8. KIỂM THỬ VÀ ĐÁNH GIÁ GIẢI PHÁP

Chương này tổng hợp toàn bộ bằng chứng kiểm thử tại phiên bản `08a09b3`, liệt kê các lỗi đã phát hiện từ lịch sử Git, đối chiếu ma trận truy vết `FR`/`NFR`/`MT` và tự đánh giá khách quan giải pháp.

## 8.1. Chiến lược kiểm thử

- **Phiên bản được kiểm thử:** Commit `08a09b3` (ngày kiểm thử cuối: `24/12/2026`).
- **Tài liệu nguồn ca kiểm thử:** Bộ test tự động `server/tests/be1.test.ts` (15 ca) và `server/tests/be2.test.ts` (14 ca) chạy trên MongoDB thật cô lập trong RAM (`mongodb-memory-server`) với `supertest` — đảm bảo kiểm tra cả index `unique`, `2dsphere`, hook `pre('save')` và Aggregation pipeline.

**Bảng 8.1. Chiến lược kiểm thử**

| Loại kiểm thử | Phạm vi, đối tượng | Công cụ | Số lượng | Tự động trong CI | Người thực hiện |
| :--- | :--- | :--- | :---: | :---: | :--- |
| Kiểm thử đơn vị frontend | Hàm tiện ích, guard khách, store/component phía client | Vitest | 3 tệp / 15 ca | Không (chạy local) | Phan Hoàng Vũ |
| Kiểm thử API, tích hợp | F01–F25, $geoNear, dedupe, Friends, Messages | tsx --test + supertest + mongodb-memory-server | 2 tệp / 29 ca | Không (chạy local) | Nguyễn Duy Vương, Cao Tiến Dũng, Trịnh Minh Tuấn |
| Kiểm thử thủ công có script | Rate limit & Socket.IO JWT realtime | `ratelimit.manual.ts`, `socket.manual.ts` | 2 script | Không | Cao Tiến Dũng |
| Kiểm tra tĩnh & build | TypeScript server/client, Vite build, giao diện `impeccable` | `tsc`, `vite build`, `impeccable detect` | 3 bộ kiểm tra | Không | Trịnh Minh Tuấn |
| Kiểm thử đầu-cuối (E2E) | Chưa triển khai Playwright / Cypress | — | 0 | Không | — |
| Kiểm thử hiệu năng (Load test) | Chưa chạy k6 / JMeter | — | 0 | Không | — |
| Kiểm thử bảo mật | npm audit, rà soát mã nguồn & test 403 | npm audit | Xem mục 6.8 | Không | Trịnh Minh Tuấn, Cao Tiến Dũng, Nguyễn Duy Vương |
| Kiểm thử giao diện, thiết bị | 2 trình duyệt desktop (Chrome 159, Cốc Cốc) + Redmi Note 11T Pro (Android, Chrome) + giả lập DevTools 390×844 | Trình duyệt desktop / DevTools | 4 cấu hình | Không | Trịnh Minh Tuấn, Cao Tiến Dũng, Phan Hoàng Vũ |

## 8.2. Kiểm thử chức năng

Các ca kiểm thử tập trung vào luồng nghiệp vụ, giá trị biên, quyền sở hữu (`403`), tài khoản bị khóa (`BANNED`) và chống trùng lặp/chống spam (`unique index`, `dedupe`).

**Bảng 8.2. Một số test case tiêu biểu**

| Mã | Yêu cầu, quy tắc | Mô tả, điều kiện | Kết quả mong đợi | Kết quả thực tế |
| :---: | :---: | :--- | :--- | :---: |
| `TC-01` | `FR-01` | Đăng ký thành công & ca trùng `username` | `201` khi hợp lệ; `400 DUPLICATE_USERNAME` khi trùng | Đạt |
| `TC-02` | `FR-02`, `QT-05` | Đăng nhập thành công & chặn tài khoản `BANNED` | `200` trả token; user `BANNED` nhận `403` | Đạt |
| `TC-03` | `FR-02` | `POST /auth/refresh` xoay vòng & `POST /auth/logout` | Token mới hoạt động; logout thu hồi token cũ | Đạt |
| `TC-04` | `FR-10`, `QT-06` | User không tạo quán gửi `PUT /places/:id`; người tạo sửa | `403` với user lạ; `200` với người tạo | Đạt |
| `TC-05` | `FR-13` | `GET /places/nearby` truy vấn `$geoNear` quanh HUST | Trả danh sách kèm `distanceMeters` tăng dần | Đạt |
| `TC-06` | `FR-11`, `QT-02`, `QT-03` | Tạo review, tự tính điểm trung bình & chặn review trùng | `201` cập nhật `averageRatings`; lần 2 trả `400 DUPLICATE_REVIEW` | Đạt |
| `TC-07` | `FR-12`, `QT-01` | `PUT /reviews/:id` sửa 1 phần điểm | Giữ nguyên tiêu chí không gửi, tính lại `overall` | Đạt |
| `TC-08` | `FR-21`, `QT-08` | Follow → bỏ → Follow lại liên tiếp | Chỉ tồn tại 1 thông báo chưa đọc (`dedupe`) | Đạt |
| `TC-09` | `FR-22`, `FR-23` | Tạo báo cáo, Admin xem thống kê, ẩn review & khóa user | Ẩn review tự tính lại điểm quán; user khóa bị chặn | Đạt |
| `TC-10` | `FR-19`, `FR-20` | Gửi/chấp nhận kết bạn, hủy bạn; gửi/đọc tin nhắn 1-1 | Cập nhật trạng thái kết bạn, đếm tin chưa đọc & tự đánh dấu đã đọc | Đạt |

**Bảng 8.3. Tổng hợp kết quả kiểm thử chức năng & đơn vị**

Kết quả chạy thực tế ngày 24/12/2026 trên commit 08a09b3: Backend 29/29 (41.226 ms) và Frontend Vitest 15/15 (1,02–4,35 s), tổng 44/44 đạt.

| Loại kiểm thử | Tổng số ca | Đạt | Không đạt | Bị chặn | Chưa chạy |
| :--- | :---: | :---: | :---: | :---: | :---: |
| Kiểm thử đơn vị frontend (3 tệp Vitest) | 15 | 15 | 0 | 0 | 0 |
| Kiểm thử API, tích hợp (be1.test.ts + be2.test.ts) | 29 | 29 | 0 | 0 | 0 |
| Kiểm thử đầu-cuối (E2E) | 0 | 0 | 0 | 0 | 0 |
| Kiểm thử thủ công có script (ratelimit: 1 ca; socket: 2 ca) | 3 | 3 | 0 | 0 | 0 |
| **Tổng tự động** | **44** | **44** | **0** | **0** | **0** |

*Độ phủ mã nguồn (coverage):* Chưa đo.

## 8.3. Kiểm thử hiệu năng và khả năng chịu tải

Thực hiện kiểm thử tải cục bộ bằng script Node.js ngày `22/12/2026` trên môi trường Node `v24.11.1` + Express + Socket.IO + `mongodb-memory-server` (seed đủ 124 quán thật từ `realPlacesData.ts`, `NODE_ENV=test` để không bị rate limit chặn tải tổng hợp), nhằm tránh tạo tải giả lên Render gói miễn phí. *Đối chiếu cloud đơn lẻ (3 lượt `curl` trên Render live):* `/health` `193 ms`, `GET /places?limit=20` `221–402 ms`, `GET /places/nearby` `253–390 ms` (`0%` lỗi).

**Bảng 8.4. Kết quả kiểm thử hiệu năng cục bộ (22/12/2026)**

| Kịch bản | Cấu hình tải | Trung vị | Phân vị 95 | Phân vị 99 | RPS | Tỉ lệ lỗi | Yêu cầu |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| Xem danh sách quán (`API-31`) | `50 VU`, `500 req` (`2,34 s`) | `227,55 ms` | `291,85 ms` | `397,24 ms` | `213,9` | `0%` | `NFR-01` (Đạt) |
| Quét quán `$geoNear` (`API-32`, 3 km) | `50 VU`, `500 req` (`2,92 s`) | `281,93 ms` | `365,62 ms` | `450,97 ms` | `171,0` | `0%` | `NFR-01` (Đạt) |
| Độ trễ sự kiện Socket.IO (`POST` → `new_message`) | `30` lượt nối tiếp | `11,55 ms` | `22,66 ms` | `362,53 ms` | — | `0%` | `NFR-03` (Đạt) |

![Biểu đồ kiểm thử tải cục bộ](../images/11-perf-benchmark-chart.png)
**Hình 8.1. Thời gian phản hồi (p50, p95, p99) theo kịch bản kiểm thử tải cục bộ trên 124 quán thật (`mongodb-memory-server`)**
## 8.4. Đánh giá giao diện, thiết bị di động và khả năng truy cập

**Bảng 8.5. Kết quả đo Lighthouse `13.9.1` trên `08a09b3` (ngày 24/12/2026)**

| Trang | Chế độ | Performance | Accessibility | Best Practices | SEO | LCP | TBT | CLS |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| Bảng tin (`/`) | Máy tính | `92` *(+4)* | `96` | `100` | `83` | `1,6 s` | `0 ms` | `0,076` |
| Bảng tin (`/`) | Di động | `62` *(+1)* | `96` | `100` | `83` | `6,7 s` | `170 ms` | `0,031` |
| Bản đồ (`/map`) | Máy tính | `76` | `96` | `96` | `83` | `3,8 s` | `0 ms` | `0,001` |
| Bản đồ (`/map`) | Di động | `62` *(+2)* | `96` *(+4)* | `92` | `83` | `9,4 s` | `30 ms` | `0,002` |

*Phân tích sau tối ưu `React.lazy`:* Toàn bộ 4 phép đo đạt `Accessibility = 96` (vượt ngưỡng `NFR-06 ≥ 90`, đã hết lỗi `target-size` trên `/map` mobile!). Trang `/` Desktop tăng `88 → 92` (`LCP 1,8 → 1,6 s`, đạt `NFR-02`). Còn 2 nhóm cảnh báo nhỏ (`color-contrast` ở `/`, `aria-command-name` trên marker Leaflet ở `/map`) và `LCP` di động còn chậm (`6,7–9,4 s`) do tải ảnh Unsplash & tile OSM qua mạng mô phỏng Slow 4G.

*Kết quả quét tĩnh UI:* Lệnh `.\.agent\skills\impeccable\scripts\impeccable.cmd detect client/src/ --json` ngày 21/12/2026 trả về `[]` (0 lỗi giao diện / anti-pattern theo bộ quy tắc thiết kế).

**Bảng 8.6. Kiểm thử trên các trình duyệt và thiết bị**

| Trình duyệt, thiết bị | Hệ điều hành | Kích thước màn hình | Kết quả | Vấn đề phát hiện |
| :--- | :--- | :---: | :---: | :--- |
| Chrome 159.0.8154.108 trên máy tính (headless CDP) | Windows 11 Home | 1440×900 | Đạt | overflow = false trên /login, /, /map, /places, /places/:id, /groups |
| Cốc Cốc trên máy tính | Windows | Máy tính | Đạt | Hoạt động ổn định (chưa ghi số phiên bản cụ thể) |
| Safari trên iPhone | iOS | Điện thoại thực tế | Đạt | Hoạt động ổn định (chưa ghi đời máy/phiên bản iOS cụ thể) |
| Chrome trên Android (Redmi Note 11T Pro) | Android | Điện thoại thực tế | Đạt | Hoạt động ổn định |
| Chrome `159` *(mô phỏng di động, `08a09b3`)* | DevTools emulation | `390×844` | Đạt (lỗi nhỏ) | `/map` đã sửa chồng lấn `MapFloatingTopBar` & chú giải (`913e4e3`), đã sửa tile Dark Mode (BUG-010, commit 0cb310f); chỉ còn nút `Đăng nhập` header 2 dòng |

*Thử nghiệm với người dùng:* Đã thử nghiệm ngoài nhóm với khoảng 12 người dùng; phản hồi chung hệ thống hoạt động ổn định (không ghi nhận lỗi nghiêm trọng).

## 8.5. Tổng hợp kiểm thử bảo mật

Tổng hợp từ mục 6.8: nhóm đã chạy 2 ca kiểm tra phân quyền & tài khoản `BANNED` tự động (đều đạt), rà soát mã nguồn bảo mật và quét `npm audit --omit=dev` ngày 22/12/2026 ghi nhận 5 lỗ hổng backend (3 high, 2 critical) và 5 lỗ hổng frontend (1 moderate, 4 high), cộng thêm 3 điểm cần gia cố trong mã nguồn (`jwt.ts` fallback secret, thiếu `helmet`, token lưu `localStorage`). Chưa thực hiện quét động OWASP ZAP.

## 8.6. Lỗi phát hiện và xử lý

**Bảng 8.7. Các lỗi phát hiện và tình trạng xử lý**

| Mã | Mô tả lỗi | Mức độ | Phát hiện bởi / cách phát hiện | Trạng thái | Sửa tại |
| :---: | :--- | :---: | :--- | :---: | :--- |
| `BUG-001` | `PUT /reviews/:id` không cho sửa một phần điểm 4 tiêu chí | Trung bình | Kiểm thử API (`be2`) | Đã sửa | `43dda3d` |
| `BUG-002` | Rate limiter lấy IP của proxy Render thay vì IP người dùng thật | Cao | Kiểm thử triển khai | Đã sửa | `878463a` |
| `BUG-003` | Bấm Follow/Yummy nhiều lần sinh nhiều thông báo chưa đọc trùng lặp | Trung bình | Kiểm thử thủ công & test tự động | Đã sửa | `3618107` (PR `#13`) |
| `BUG-004` | Ảnh bài viết bị cắt sai tỉ lệ & không bấm xem phóng to được | Trung bình | Kiểm thử UI thực tế | Đã sửa | `40be217` |
| `BUG-005` | `ImageLightbox` nền bị trong suốt (`bg-slate-950/92`) và nút phóng to/thu nhỏ không tăng kích thước ảnh nhỏ | Trung bình | Kiểm thử UI thực tế | Đã sửa | `6d336bc`, `4e4d051` |
| `BUG-006` | `message.controller.ts` bọc `meta` vào trong `data` & thiếu `asyncHandler` khi mới viết | Cao | Rà soát & `npm run typecheck`/`test` | Đã sửa | `c9ee37b` |
| `BUG-007` | Danh sách `MessagesPage` hiện cả người chưa từng nhắn tin | Thấp | Phản hồi người dùng thử | Đã sửa | `c9ee37b` |
| `BUG-008` | Render `https://hust-food.onrender.com/health` từng trả `502` (`x-render-routing: no-deploy`) lúc 17:16 ngày 22/12/2026 | Nghiêm trọng | Kiểm tra `curl` trực tiếp | Đã hoạt động lại *(17:58 +07:00)* | `200 OK`, đủ 124 quán & route `/friends` |
| BUG-009 | Fallback secret hardcode trong jwt.ts, thiếu helmet và cảnh báo npm audit (5 BE + 6 FE) | Cao | Rà soát bảo mật mục 6.8 | Đã sửa một phần (live 89bd2ea) | jwt.ts fail-fast + helmet ^9.0.0 đã đẩy & chạy live Render (27/12/2026); còn 5 BE + 6 FE npm audit (major) & token localStorage |
| BUG-010 | Chế độ tối (/map Dark Mode, 913e4e3) dùng CartoDB Dark Matter bị đóng dấu API KEY REQUIRED | Cao | Kiểm tra ảnh chụp 15-map-dark-desktop.png (24/12/2026) | Đã sửa | 0cb310f (MapCanvas.tsx + .hust-dark-tiles trong index.css), Hình 3.8 |

*Nhận xét:* Các lỗi logic nghiệp vụ backend (`BUG-001`, `BUG-003`, `BUG-006`) được phát hiện rất sớm nhờ test tự động và TypeScript strict check; các lỗi giao diện/trải nghiệm (`BUG-004`, `BUG-005`, `BUG-007`) chỉ lộ ra khi kiểm thử thủ công trên trình duyệt thật.

## 8.7. Đánh giá mức độ đáp ứng yêu cầu và mục tiêu

### 8.7.1. Yêu cầu chức năng

**Bảng 8.8. Mức độ hoàn thành yêu cầu chức năng (Ma trận truy vết)**

| Yêu cầu | Ưu tiên | Màn hình | API | Test case / Kiểm chứng | Trạng thái |
| :---: | :---: | :--- | :--- | :--- | :---: |
| `FR-01` | Must | `MH-02` | `API-01` | `be1.test.ts` (`TC-01`) | Hoàn thành |
| `FR-02` | Must | `MH-01` | `API-02`–`04` | `be1.test.ts` (`TC-02`, `TC-03`) | Hoàn thành |
| `FR-03` | Should | `MH-03`, `MH-14` | `API-05`–`07` | `be1.test.ts` *(chưa test SMTP thật nếu thiếu env)* | Hoàn thành |
| `FR-04` | Must | `MH-01`, `MH-04`–`08` | Public APIs | Kiểm thử thủ công + `guestGuard.ts` | Hoàn thành |
| `FR-05` | Must | `MH-14` | `API-08`, `09`, `14`–`16` | `be1.test.ts` | Hoàn thành |
| `FR-06` | Should | `MH-14`, `MH-04` | `API-10`–`13` | `be1.test.ts`, `be2.test.ts` | Hoàn thành |
| `FR-07` | Must | `MH-13`, `MH-07`, `MH-08` | `API-17`, `18` | `be1.test.ts` | Hoàn thành |
| `FR-08` | Must | `MH-07` | `API-31` | `be2.test.ts` | Hoàn thành |
| `FR-09` | Must | `MH-08` | `API-33` | `be2.test.ts` | Hoàn thành |
| `FR-10` | Must | `MH-09`, `MH-15` | `API-34`–`36` | `be2.test.ts` (`TC-04`) | Hoàn thành |
| `FR-11` | Must | `MH-08` | `API-38` | `be2.test.ts` (`TC-06`) | Hoàn thành |
| `FR-12` | Must | `MH-08` | `API-37`, `39`, `40` | `be2.test.ts` (`TC-07`) | Hoàn thành |
| `FR-13` | Must | `MH-06` | `API-32` | `be2.test.ts` (`TC-05`) | Hoàn thành |
| `FR-14` | Should | `MH-06` | OSRM (client) | Kiểm thử thủ công (`routingService.ts`) | Hoàn thành |
| `FR-15` | Must | `MH-17`, `MH-08`, `MH-09` | `API-19` | `be1.test.ts` | Hoàn thành |
| `FR-16` | Must | `MH-05`, `MH-17` | `API-23`–`26` | `be1.test.ts` | Hoàn thành |
| `FR-17` | Must | `MH-04` | `API-20`–`22` | `be1.test.ts` | Hoàn thành |
| `FR-18` | Must | `MH-04`, `MH-05` | `API-27`–`30` | `be1.test.ts` | Hoàn thành |
| `FR-19` | Should | `MH-10`, `MH-14` | `API-50`–`56` | `be2.test.ts` (`TC-10`) | Hoàn thành |
| `FR-20` | Should | `MH-11` | `API-57`–`60` | `be2.test.ts` (`TC-10`) | Hoàn thành |
| `FR-21` | Must | `MH-12`, Header | `API-41`–`43` | `be2.test.ts` (`TC-08`), `socket.manual.ts` | Hoàn thành |
| `FR-22` | Must | `MH-05`, `MH-08` | `API-44` | `be2.test.ts` (`TC-09`) | Hoàn thành |
| `FR-23` | Must | `MH-15` | `API-45`–`49` | `be2.test.ts` (`TC-09`) | Hoàn thành |
| `FR-24` | Could | Toàn ứng dụng | — | Kiểm thử thủ công Light/Dark | Hoàn thành |
| `FR-25` | Could | `MH-17` | — | Kiểm thử thủ công (`4e4d051`) | Hoàn thành |
| `FR-26` | Could | `MH-16` | — | Kiểm tra route `App.tsx` | Hoàn thành |
| FR-27 | Could | MH-04, MH-06, MH-07 | — | mockPlaces.ts (24 quán thật) | Hoàn thành |
| FR-28 | Could | /groups (GroupsPage) | API-61–65 | Kiểm tra API live (/api/v1/groups trả 5 nhóm), build FE pass | Hoàn thành |

Tổng hợp theo mức ưu tiên: Must: 18/18 hoàn thành | Should: 5/5 hoàn thành | Could: 5/5 hoàn thành (tổng 28/28 đã cài đặt trong mã nguồn tại commit 08a09b3; bản sửa Dark Mode tại 0cb310f).

### 8.7.2. Yêu cầu phi chức năng

**Bảng 8.9. Mức độ đáp ứng yêu cầu phi chức năng**

| Yêu cầu | Ngưỡng đạt | Kết quả thực tế | Kết luận | Căn cứ |
| :---: | :--- | :--- | :---: | :--- |
| NFR-01 | p95 < 500 ms (50 VU) | Kiểm thử cục bộ 50 VU đạt p95 từ 291,85 ms đến 365,62 ms, tỉ lệ lỗi 0% | Đạt (cục bộ) | Mục 8.3, Bảng 8.4 |
| NFR-02 | LCP < 2,5 s; Lighthouse ≥ 80 | Desktop /: Perf 92, LCP 1,6 s (đạt); Desktop /map: Perf 76, LCP 3,8 s; Mobile: Perf 62, LCP 6,7–9,4 s (đã tách mã React.lazy còn 682,31 kB) | Đạt một phần | Mục 3.7, 8.4, Bảng 8.5 |
| NFR-03 | Độ trễ realtime < 1 s | Đo 30 lượt POST -> new_message cục bộ: p50 = 11,55 ms, p95 = 22,66 ms, lỗi 0% | Đạt (cục bộ) | Mục 8.3, Bảng 8.4 |
| NFR-04 | Không vỡ bố cục từ 360–390 px | impeccable detect = []; headless 390×844 (overflow = false) và đã kiểm thử ổn định trên Redmi Note 11T Pro (Android, Chrome) | Đạt | Mục 3.5, 8.4 |
| NFR-05 | HTTPS, bcrypt, RBAC, không lỗi audit nghiêm trọng | Có HTTPS Render, bcrypt, JWT rotation, RBAC; đã bỏ fallback jwt.ts và triển khai live helmet ^9.0.0 trên Render (89bd2ea, 27/12/2026); còn token localStorage và 5 BE + 6 FE lỗi npm audit (nâng cấp major) | Chưa đạt hoàn toàn | Mục 6.8 |
| NFR-06 | Accessibility ≥ 90; token tương phản AA | Lighthouse 13.9.1 đạt Accessibility = 96 trên cả 4 phép đo (/ và /map, Desktop và Mobile) | Đạt | Mục 3.6, 8.4, Bảng 8.5 |
| NFR-07 | 100% ca trùng bị chặn bởi DB | 44/44 test tự động đạt (29 BE tích hợp chặn trùng review/follow/username + 15 FE Vitest) | Đạt | Mục 8.2 |

### 8.7.3. Mục tiêu sản phẩm

**Bảng 8.10. Mức độ đạt mục tiêu sản phẩm**

| Mục tiêu | Chỉ số, ngưỡng đạt | Kết quả | Kết luận | Căn cứ |
| :---: | :--- | :--- | :---: | :--- |
| `MT-01` | ≥ 100 quán thật đủ 8 hướng, `maxDistKm ≤ 3,05` | 124 quán thật (387 món), đủ 8 hướng (`N:9, NE:40, E:13, SE:13, S:11, SW:10, W:9, NW:19`), `maxDistKm = 3,00` | Đạt | Kiểm toán `realPlacesData.ts` |
| `MT-02` | 100% chặn trùng review & sai số điểm = 0 | Toàn bộ ca test `be2.test.ts` đạt | Đạt | Mục 8.2 |
| MT-03 | 0 lỗi impeccable detect + mobile ổn | impeccable detect = [], Lighthouse A11y 96, Desktop / Perf 92 (đã sửa Dark Mode BUG-010); đã kiểm thử ổn định trên Redmi Note 11T Pro (Android, Chrome); còn Perf mobile Lighthouse 62 | Đạt một phần | Mục 3.5, 8.4 |
| MT-04 | 100% test đạt, ≥ 90% Must, demo online hoạt động | 44/44 test đạt, 18/18 Must hoàn thành; cả Backend (hust-food.onrender.com) và Frontend (hust-food-web.onrender.com) hoạt động trực tuyến | Đạt | Mục 7.8, 8.2, 8.7.1 |

## 8.8. Đánh giá tổng thể giải pháp

**Bảng 8.11. So sánh sản phẩm thực tế với các hệ thống tham khảo**

| Tiêu chí | Google Maps | Foody / ShopeeFood | HUST-Food (08a09b3 / 0cb310f) |
| :--- | :--- | :--- | :--- |
| Quy mô dữ liệu | Rất lớn (toàn cầu) | Rất lớn (cả nước) | 124 quán thật quanh Bách – Kinh – Xây (3 km) |
| Chấm điểm 4 tiêu chí tách bạch | Không | Một phần | Có (Hương vị, Giá, Vệ sinh, Phục vụ) + chặn trùng |
| Bảng tin công thức & Review | Không | Không | Có (`EXPERIENCE` / `RECIPE`, bình luận 2 cấp) |
| Kết bạn & Nhắn tin 1-1 | Không | Không | Có (Socket.IO realtime) |
| Bản đồ & Chỉ đường | Rất mạnh | Không chuyên sâu | Có (Leaflet + OSM + OSRM fallback) |
| Độ hoàn thiện vận hành/bảo mật | Rất cao | Rất cao | Mức đồ án học phần (chưa CI/CD, còn lỗi audit) |

**Bảng 8.12. Tự đánh giá theo tiêu chí chất lượng sản phẩm**

| Tiêu chí | Tự đánh giá | Minh chứng chính | Điểm cần cải thiện |
| :--- | :---: | :--- | :--- |
| Giao diện đẹp, nhất quán | Tốt | `DESIGN.md`, `impeccable detect` = `[]`, Light/Dark Mode | Bổ sung ảnh chụp thực tế vào báo cáo |
| Giao diện phù hợp di động | Đạt | Bảng 3.6, `BottomNavigation`, `min-h-[44px]` | Kiểm tra kỹ `MapFloatingTopBar` trên 360–390 px, bổ sung ảnh so sánh |
| Chức năng đa dạng, đáp ứng bài toán | Tốt | 28/28 FR, 65 API, 13 models, 124 quán thật 3 km, 5 nhóm | Bổ sung E2E test tự động |
| Công nghệ có độ phức tạp, phù hợp | Tốt | $geoNear, Cursor kép, JWT rotation, Socket.IO, OSRM, React.lazy | Push bản vá helmet/jwt.ts lên Render, thêm Redis nếu mở rộng |
| Triển khai online | Tốt | Cả Backend (hust-food.onrender.com) và Frontend (hust-food-web.onrender.com) hoạt động trên Render | Thêm GitHub Actions CI/CD, Docker và giám sát tự động |

## 8.9. Đóng góp và sử dụng AI trong chương

**Bảng 8.13. Đóng góp và sử dụng AI trong Chương 8**

| Sản phẩm | Người thực hiện | Người rà soát | Mức AI | Mã nhật ký | Minh chứng |
| :--- | :--- | :--- | :---: | :--- | :--- |
| Chiến lược kiểm thử (8.1) | Trịnh Minh Tuấn | Nguyễn Duy Vương | 2 | AI-008, AI-009 | Bảng 8.1 |
| Test tự động BE1 (be1.test.ts, 15 ca) | Nguyễn Duy Vương, Trịnh Minh Tuấn | Cao Tiến Dũng, Phan Hoàng Vũ | 2 | AI-026 | server/tests/be1.test.ts |
| Test tự động BE2 (be2.test.ts, 14 ca) | Cao Tiến Dũng, Trịnh Minh Tuấn | Nguyễn Duy Vương | 2 (ca Follow) | AI-017 (phần Dũng) | server/tests/be2.test.ts |
| Quản lý lỗi & ma trận truy vết (8.6, 8.7) | Trịnh Minh Tuấn | Nguyễn Duy Vương | 2 | AI-009 | Bảng 8.7–8.10 |
| Kiểm thử hiệu năng, Lighthouse, thiết bị (8.3, 8.4) | Trịnh Minh Tuấn | Nguyễn Duy Vương | 2 | AI-008 | Bảng 8.4–8.6, Hình 8.1 |
| Kiểm thử thủ công Socket.IO trên Render | Cao Tiến Dũng | Phan Hoàng Vũ | 2 | AI-018 | server/tests/socket.manual.ts, PR #12 |

*Nhận xét:* Các bộ test tích hợp chạy trên MongoDB thật trong RAM (`mongodb-memory-server`) thay vì mock repository, nên tránh được rủi ro kiểm thử "luôn đạt" do AI mock sai hành vi truy vấn (đặc biệt với `$geoNear`, `unique index` mã `11000` và Aggregation tính điểm).

---

# CHƯƠNG 9. SỬ DỤNG AI TRONG DỰ ÁN

Chương này tổng hợp minh bạch cách nhóm sử dụng công cụ AI hỗ trợ phát triển trong HUST-Food (phân biệt hoàn toàn với tính năng sản phẩm — ứng dụng hiện không tích hợp API LLM vào runtime ở mục 5.6).

> *Lưu ý quan trọng: Các mã `AI-xxx` dưới đây chỉ liệt kê phần có bằng chứng trực tiếp từ cấu hình repository và phiên làm việc hiện tại. Các thành viên Vương (BE 1), Dũng (BE 2), Vũ (FE 2) cần tự bổ sung đầy đủ nhật ký cá nhân vào Phụ lục A và cập nhật lại số liệu Bảng 9.3, 9.4 trước khi nộp.*

## 9.1. Quy ước sử dụng AI của nhóm

Thời điểm thống nhất quy ước: Thống nhất trong buổi họp khởi động trực tuyến Google Meet ngày 21/10/2026 (Thứ Tư).

**Bảng 9.1. Quy ước sử dụng AI của nhóm**

| Quy ước | Thực hiện | Giải thích, điều chỉnh |
| :--- | :---: | :--- |
| Thiết lập tệp hướng dẫn `AGENTS.md` (ràng buộc `PRODUCT.md`, `DESIGN.md`, quy trình kiểm tra `impeccable`) | Đầy đủ | File `AGENTS.md` đặt ở root (đã thêm vào `.gitignore` cục bộ) |
| Không đưa bí mật (`.env`, `MONGODB_URI`, API key) vào nội dung commit/báo cáo hay prompt | Đầy đủ | Chỉ tham chiếu tên biến môi trường |
| Mọi kết quả mã nguồn do AI sinh phải chạy `typecheck`, `build` và `test` trước khi chốt | Đầy đủ | Chạy bộ lệnh `server typecheck/build/test`, `client build`, `impeccable detect` |
| Ghi nhật ký đầy đủ trong ngày & rà soát chéo qua Pull Request | Một phần | Tuấn & Dũng đã ghi đủ (AI-001–AI-019); Vương & Vũ đang bổ sung. Thực tế 0 PR rà soát chéo trên GitHub |

## 9.2. Công cụ AI đã sử dụng

**Bảng 9.2. Các công cụ AI đã sử dụng**

| Công cụ | Mô hình, phiên bản | Hình thức sử dụng | Thành viên sử dụng | Mục đích chính |
| :--- | :--- | :--- | :--- | :--- |
| Antigravity (Google DeepMind) | Tác tử IDE Antigravity (phiên bản tích hợp hiện hành) | Tác tử lập trình (coding agent) có quyền đọc/sửa tệp & chạy lệnh sau kiểm soát | Trịnh Minh Tuấn | Hoàn thiện tích hợp FE–BE, Guest Mode, Friends/Messages, Lightbox, thu thập OSM & kiểm toán dữ liệu, soạn nháp báo cáo |
| Skill cục bộ `impeccable` (`v4.13.2`) & `ui-ux-pro-max` (`v2.15.0`) | Bộ quy tắc & script detector cục bộ | Kiểm tra thiết kế tự động (`impeccable detect`) | Trịnh Minh Tuấn | Kiểm soát tuân thủ `DESIGN.md`, độ tương phản và responsive |
| Claude (Anthropic), qua claude.ai | Claude, dòng Opus | Trợ lý hội thoại: giải thích, gợi ý, hỗ trợ viết mã | Cao Tiến Dũng | Hỗ trợ phát triển API BE2, rà soát thiết kế, triển khai Render (AI-010–AI-019) |
| Gemini (Google) | Gemini 4 Hydrogen (`gemini-4-hydrogen`) | Trợ lý hội thoại & lập trình: gợi ý code React/TS, Vitest, tài liệu | Phan Hoàng Vũ | Hỗ trợ Leaflet/OSRM, giao diện /map, `React.lazy`, Vitest (15 ca) & Hội nhóm `/groups` (AI-020–AI-023) |
| ChatGPT / OpenAI API | GPT-6 Luna | Trợ lý hội thoại & lập trình: gợi ý Express/Mongoose, JWT/OTP, TypeScript | Nguyễn Duy Vương | Hỗ trợ 10 models gốc, cụm BE1 (`API-01–30`), Postman Collection & chuyển đổi TypeScript (AI-024–AI-027) |

*Kiểm soát tác tử lập trình:* Nhóm yêu cầu AI không tự ý chạy lệnh ghi dữ liệu lên MongoDB Atlas production (`server/.env`) khi chưa có xác nhận và không tự ý push code lên Git.

## 9.3. Tổng hợp sử dụng AI theo khía cạnh của giải pháp

**Bảng 9.3. Phân chia công việc giữa thành viên và AI**

| Khía cạnh | Việc AI đã làm | Việc thành viên đã làm và quyết định | Mức AI phổ biến | Mã nhật ký |
| :--- | :--- | :--- | :---: | :--- |
| Phân tích bài toán, yêu cầu (Ch. 1) | Đồng bộ PRODUCT.md, chuẩn hóa mã FR/NFR trong nháp báo cáo | Quyết định định vị 3 trụ cột, bỏ tài khoản Demo K66 chuyển sang Guest Mode | 2 | AI-001, AI-009 |
| Kiến trúc, lựa chọn công nghệ (Ch. 2) | Rà thiết kế BE2, gợi ý sơ đồ kiến trúc & đối chiếu đánh đổi | Quyết định giữ Modular Monolith + dùng Leaflet/OSM thay Mapbox | 2 | AI-009, AI-010 |
| Frontend (Ch. 3) | Sinh/chỉnh `ImageLightbox`, `BrandLogoMark`, Guest guard, `MessagesPage` Messenger-style, `mockPlaces` | Gửi ảnh tham khảo logo chảo-xẻng & FB Lightbox; kiểm tra trực quan phát hiện lỗi zoom/nền | 2–3 | `AI-002`, `AI-003` |
| Web API, giao tiếp dữ liệu (Ch. 4) | Hỗ trợ triển khai nhóm `friends`, `messages` và kiểm kê 65 API | Xác định yêu cầu nghiệp vụ; sửa lỗi hợp đồng `meta`/`asyncHandler` | 2 | `AI-004` |
| Backend, CSDL, dữ liệu mẫu (Ch. 5) | Viết script Overpass/Nominatim thu thập và sinh `realPlacesData.ts` (124 quán 3 km) & `seedData.ts` | Đặt yêu cầu phủ đều 3 km quanh Bách – Kinh – Xây; kiểm tra trên web local | 3 | `AI-005` |
| Bảo mật (Ch. 6) | Rà soát `npm audit`, phát hiện fallback `jwt.ts` & thiếu `helmet` | Quyết định ghi nhận trung thực rủi ro còn tồn tại | 1 | `AI-006` |
| Triển khai (Ch. 7) | Hướng dẫn chạy local/ghi đè `$env:`, kiểm tra Render API live | Chạy deploy Render, push Git, quản lý MongoDB Atlas | 1 | `AI-007` |
| Kiểm thử, đánh giá (Ch. 8) | Chạy `be1.test.ts`, `be2.test.ts`, `impeccable detect`, kiểm toán phân bố không gian | Kiểm thử thủ công trên trình duyệt, phát hiện lỗi UI thực tế | 2 | `AI-008` |
| Viết báo cáo, tài liệu (Ch. 1–10) | Tổng hợp bản nháp theo template IT4409 từ mã nguồn thật & để trống phần chưa rõ | Điền thông tin cá nhân, ảnh chụp, đo Lighthouse & rà soát toàn văn | 2 | `AI-009` |

**Bảng 9.4. Tổng hợp số lần sử dụng AI theo mức**

Tổng hợp toàn bộ nhật ký của 4 thành viên: 27 mục chính trong Bảng A.1 (Tuấn: AI-001–009; Dũng: AI-010–019; Vũ: AI-020–023; Vương: AI-024–027) cùng 5 dòng tổng hợp tuần mức 1 trong Bảng A.2 (Dũng: 1; Vũ: 2; Vương: 2), tổng cộng 32 lượt.

| Mức AI | Số lần trong nhật ký | Tỉ lệ | Sản phẩm tiêu biểu |
| :--- | :---: | :---: | :--- |
| 1. AI hỗ trợ | 8 | 25,0% | AI-006, AI-007, AI-019 + 5 dòng Bảng A.2 (Dũng, Vũ, Vương) |
| 2. Cùng thực hiện | 19 | 59,4% | AI-001–004, AI-008–010, AI-015–018, AI-020–027 |
| 3. AI thực hiện chính | 5 | 15,6% | AI-005, AI-011–014 |
| **Tổng** | **32** | **100%** | — |

## 9.4. Tình huống điển hình

**Bảng 9.5. Phân tích tình huống 1: Lớp CSS sai & lỗi zoom của `ImageLightbox.tsx`**

| Nội dung | Mô tả |
| :--- | :--- |
| Mã nhật ký, người sử dụng | `AI-003`, Trịnh Minh Tuấn |
| Bối cảnh, mục đích | Người dùng phản hồi muốn bấm xem ảnh giống Facebook (nền đen, phóng to/thu nhỏ được cả ảnh nhỏ) |
| Prompt chính | *"Lúc bấm vào xem ảnh nó phải kiểu như này của fb này, sửa lại đi"* và *"Nút phóng to, thu nhỏ khi xem ảnh đang k hoạt động, fix đi"* |
| Kết quả AI đưa ra | Bản đầu dùng class `bg-slate-950/92` và `w-auto h-auto max-h-[...]` |
| Vấn đề phát hiện | Tailwind CSS v3 không hỗ trợ opacity `/92` tùy ý (khiến nền bị trong suốt); ràng buộc `w-auto`/`max-h` khiến ảnh nhỏ không phóng to vượt kích thước gốc |
| Cách phát hiện, kiểm chứng | Kiểm thử trực quan trên trình duyệt thực tế và chụp ảnh màn hình |
| Cách xử lý | Đổi sang nền đặc `bg-black`; đo `baseSize` tại mức `1x` và gán tường minh `width`/`height` cho 4 nấc `[1, 1.4, 1.85, 2.4]` (commit `4e4d051`) |
| Bài học | Luôn mở trình duyệt kiểm tra hiệu ứng thực tế đối với CSS/DOM do AI sinh, không chỉ tin vào `vite build` pass |

**Bảng 9.6. Phân tích tình huống 2: Dữ liệu địa lý & địa chỉ lệch từ OpenStreetMap / Nominatim**

| Nội dung | Mô tả |
| :--- | :--- |
| Mã nhật ký, người sử dụng | `AI-005`, Trịnh Minh Tuấn |
| Bối cảnh, mục đích | Mở rộng dữ liệu thật từ 24 → 64 → 124 quán trải đều 8 hướng bán kính 3 km quanh cụm Bách – Kinh – Xây |
| Prompt chính | *"Kiếm thêm nhiều data nữa đi, phải trải quanh khu vực bách-kinh-xây 3km, ko cần quá nhiều nhưng phải phân bố đều các khu vực"* |
| Kết quả AI đưa ra | Script Overpass/Nominatim trả về hàng trăm điểm ứng viên kèm tọa độ |
| Vấn đề phát hiện | Một số bản ghi sai hoặc lỗi thời: `Wabi Sabi` ghi sai tên phố trên OSM; `Kem Tràng Tiền 35` đã đóng cửa; `207 Giải Phóng` Nominatim trả sai tọa độ lên phía Bắc; `18 ngõ 134 Lê Trọng Tấn` thực chất là địa chỉ doanh nghiệp |
| Cách phát hiện, kiểm chứng | Đối chiếu chéo bằng `search_web` công khai và kiểm tra hướng/khoảng cách từng điểm bằng script Node |
| Cách xử lý | Loại bỏ `Wabi Sabi` & `18 ngõ 134 Lê Trọng Tấn`, cập nhật `Kem Tràng Tiền` về `44 Tràng Tiền`, loại bỏ kết quả Nominatim sai trung điểm; chốt đúng 124 quán hợp lệ (`maxDistKm = 3.00`) |
| Bài học | Không tin tưởng mù quáng dữ liệu API công cộng hay bản nháp của AI; phải kiểm tra chéo và kiểm toán định lượng |

## 9.5. Kiểm chứng kết quả của AI

**Bảng 9.7. Biện pháp kiểm chứng theo loại sản phẩm**

| Loại sản phẩm | Rủi ro chính khi dùng AI | Biện pháp kiểm chứng độc lập | Người thực hiện | Vấn đề phát hiện |
| :--- | :--- | :--- | :--- | :--- |
| Mã frontend | Class Tailwind sai, vỡ responsive | `vite build` + `impeccable detect` + test tay trình duyệt | Trịnh Minh Tuấn | `AI-003` (`bg-slate-950/92`, zoom) |
| Mã backend / API | Sai kiểu TS, sai cấu trúc response | `tsc --noEmit` + `npm --prefix server test` (29 ca DB thật) | Trịnh Minh Tuấn | `AI-004` (`message.controller.ts`) |
| Dữ liệu seed 124 quán | Sai tọa độ, địa chỉ đóng cửa, ảnh không khớp | Script kiểm toán 8 hướng/trùng slug + `search_web` + xem trực quan ảnh thumb | Trịnh Minh Tuấn | `AI-005` (`Wabi Sabi`, `Kem Tràng Tiền`, `207 Giải Phóng`) |
| Bảo mật | Hardcode secret, bỏ sót header | Đọc trực tiếp jwt.ts, app.ts + chạy npm audit | Trịnh Minh Tuấn | AI-006 (fallback secret, 5 BE + 6 FE lỗi npm audit) |
| Triển khai | Nhầm DB local và DB Render | `curl` thẳng Render live API + đọc count Atlas local | Trịnh Minh Tuấn | `AI-007` (lệch 22 vs 64 vs 124 quán; `502` tạm thời đã hết) |
| Tài liệu báo cáo | Bịa số liệu khảo sát / MSSV / đánh giá chéo | Đánh dấu chỗ chưa có; đo trực tiếp explain, benchmark, Lighthouse 13.9.1 | Trịnh Minh Tuấn (rà soát: Nguyễn Duy Vương) | AI-009 |

## 9.6. Đánh giá và bài học

- **Lợi ích:** Tăng tốc vượt trội việc đồng bộ lại giao diện theo góp ý (`AI-002`, `AI-003`), phát hiện nhanh các bất nhất giữa tài liệu và mã nguồn (`AI-004`, `AI-007`), và hỗ trợ viết script kiểm toán phân bố không gian 124 quán thật (`AI-005`).
- **Hạn chế:** AI dễ sinh CSS không hợp lệ với phiên bản Tailwind hiện hành (`AI-003`), dễ dùng dữ liệu cũ từ bản đồ mở nếu thiếu đối chiếu chéo (`AI-005`), và không tự nhận biết được trạng thái deploy thực tế trên Render nếu không kiểm tra mạng (`AI-007`).

**Bảng 9.8. Việc nên và không nên giao cho AI theo kinh nghiệm của nhóm**

| Nên giao cho AI | Không nên giao hoàn toàn cho AI | Căn cứ từ project |
| :--- | :--- | :---: |
| Viết script thu thập/kiểm toán dữ liệu, tổng hợp khung tài liệu, rà lỗi kiểu TypeScript | Tự chạy lệnh ghi lên MongoDB Atlas production; tự bịa số liệu khảo sát/đo đạc; quyết định chính sách bảo mật & phân quyền cuối cùng | `AI-005`, `AI-006`, `AI-007`, `AI-009` |

- Ảnh hưởng tới việc học & kế hoạch khắc phục:
  - Trịnh Minh Tuấn: Đã nắm vững (nhóm dễ–cơ bản) gồm bố cục responsive Tailwind Light/Dark Mode, tuân thủ DESIGN.md, điều hướng React Router, ImageLightbox/BrandLogoMark và kiểm tra UI bằng impeccable detect. Cần ôn kỹ trước vấn đáp (nhóm trung bình–khó) gồm hàng đợi xoay vòng JWT refresh token trong axiosClient.ts khi nhiều lỗi 401 xảy ra đồng thời, xác thực Socket.IO handshake JWT cho nhắn tin 1-1, truy vấn $geoNear + cursor kép base64url và cấu hình bảo mật helmet/fail-fast biến môi trường trên Render.
  - Nguyễn Duy Vương: Đã nắm vững kiến trúc phân tầng Express + TypeScript, chuẩn hóa phản hồi/lỗi tập trung, xác thực JWT xoay vòng/OTP SMTP, thiết kế 10 schema Mongoose kèm unique index, Multer + Cloudinary và kiểm thử API bằng Postman/supertest (15/15 ca pass). Cần ôn kỹ trước vấn đáp gồm truy vấn không gian $geoNear + cursor kép (cụm BE 2), handshake Socket.IO (socket.ts) và cấu hình trust proxy/rate limit trên Render.
  - Phan Hoàng Vũ: Đã nắm vững tích hợp bản đồ Leaflet/OSRM trên /map (sáng/tối, mobile, làm mới GPS), tách mã React.lazy + Suspense trong App.tsx (-23,0% bundle chính), đồng bộ bộ lọc qua URL query, xây dựng Hội nhóm (/groups, Group.ts, API-61–65) và viết 3 tệp unit test Vitest (15/15 ca pass). Cần ôn kỹ trước vấn đáp gồm hàng đợi xoay vòng JWT trong axiosClient.ts, truy vấn $geoNear/hook pre('save') và xác thực handshake Socket.IO.
  - Cao Tiến Dũng: Đã nắm vững (nhóm dễ–cơ bản) gồm xây dựng CRUD REST API Express/Mongoose cho `places`, `reviews`, `reports`, `admin`, kiểm tra Zod cơ bản, middleware `requireRole('ADMIN')`, cấu hình biến môi trường triển khai Render cơ bản và chạy kịch bản test thủ công (`ratelimit.manual.ts`, `socket.manual.ts`). Cần ôn kỹ trước vấn đáp (nhóm trung bình–khó) gồm truy vấn không gian `$geoNear` với chỉ mục `2dsphere` và phân trang cursor kép `base64url`, Aggregation `recalculatePlaceRatings()` khi xử lý review đồng thời, xác thực handshake JWT Socket.IO và cơ chế chống trùng thông báo (`hasUnreadNotification`), cấu hình `trust proxy` và giới hạn tần suất IP sau reverse proxy Render.
- **Nếu làm lại project:** (1) Thống nhất ghi nhật ký AI ngay từ tuần 1 cho cả 4 thành viên; (2) Thiết lập GitHub Actions CI chạy test + `npm audit` tự động từ sớm; (3) Khóa quy tắc đặt commit Conventional Commits & branch protection trên `main`.

## 9.7. Đóng góp và sử dụng AI trong chương

**Bảng 9.9. Đóng góp và sử dụng AI trong Chương 9**

| Sản phẩm | Người thực hiện | Người rà soát | Mức AI | Mã nhật ký | Minh chứng |
| :--- | :--- | :--- | :---: | :--- | :--- |
| Quy ước sử dụng AI (9.1) | Trịnh Minh Tuấn | Nguyễn Duy Vương | 2 | AI-009 | AGENTS.md (root repo) |
| Tổng hợp nhật ký, công cụ (9.2, 9.3) | Trịnh Minh Tuấn, Cao Tiến Dũng | Nguyễn Duy Vương | 2 | AI-009, AI-010–AI-019 | Phụ lục A |
| Phân tích tình huống điển hình (9.4) | Trịnh Minh Tuấn | Nguyễn Duy Vương | 2 | AI-003, AI-005 | Bảng 9.5–9.6 |
| Kiểm chứng, đánh giá & bài học (9.5, 9.6) | Trịnh Minh Tuấn | Nguyễn Duy Vương | 2 | AI-009 | Bảng 9.7–9.8 |

*Nhận xét:* Cả 4 thành viên đã hoàn tất nhật ký AI (27 mục chính AI-001–AI-027 trong Bảng A.1 và 5 dòng tổng hợp tuần Mức 1 trong Bảng A.2, tổng cộng 32 lượt: Mức 1 = 8, Mức 2 = 19, Mức 3 = 5).

---

# CHƯƠNG 10. TỔ CHỨC NHÓM VÀ ĐÓNG GÓP CỦA THÀNH VIÊN

Chương này trình bày cơ cấu phân công 4 thành viên, tiến độ thực tế so với kế hoạch 4 tuần, quy trình làm việc với Git/GitHub (kèm thống kê 46 commit tại 08a09b3 / 50 commit tại HEAD 89bd2ea và 15 PR #1–#15) và phiếu đóng góp cá nhân của cả 4 thành viên.

## 10.1. Tổ chức nhóm và phân công công việc

Nhóm gồm 4 thành viên, chia theo hai cặp song song BE 1 – FE 1 (Tài khoản, Hồ sơ, Bảng tin, Tương tác xã hội) và BE 2 – FE 2 (Quán ăn, Đánh giá 4 tiêu chí, Bản đồ `$geoNear`, Thông báo & Admin) theo `docs/07-project-management/team-assignments.md`.

**Bảng 10.1. Phân công vai trò và phạm vi phụ trách**

| Thành viên | Vai trò trong nhóm | Khía cạnh kỹ thuật phụ trách chính | Chức năng, mô-đun phụ trách | Người dự phòng |
| :--- | :--- | :--- | :--- | :--- |
| Trịnh Minh Tuấn *(Trưởng nhóm, FE 1)* `[tuanit2hust]` | Frontend Lead & UI Architect | React/TS/Tailwind, Axios/Zustand, tích hợp FE–BE, mở rộng dữ liệu & tính năng xã hội | `FR-01`–`07`, `FR-15`–`20`, `FR-24`–`27`; `MH-01`–`05`, `10`, `11`, `13`, `14`, `16`, `17`; `API-50`–`60` | Vũ (FE 2) |
| Cao Tiến Dũng *(BE 2)* `[Dung16102004]` | Backend Dev & DevOps | MongoDB Atlas, `$geoNear`, Reviews, Socket.IO, Rate Limit, Admin | `FR-08`–`13`, `FR-21`–`23`; `API-31`–`49`; `places`, `reviews`, `notifications`, `reports`, `admin` | Vương (BE 1) |
| Nguyễn Duy Vương *(BE 1)* `[Vuong]` | Backend Lead & Git Master | Khởi tạo repo, Express, 8 models gốc, JWT/OTP, Cloudinary, Postman | `FR-01`–`07`, `FR-15`–`18`; `API-01`–`30`; `docs/HUST-Food.postman_collection.json` | Dũng (BE 2) |
| Phan Hoàng Vũ *(FE 2)* `[Hoang Vu]` | Frontend Dev & Map/UI | Thiết kế, Map (sáng/tối, mobile), Places/Reviews/Notif UI, Hội nhóm (`/groups`), Vitest 15 tests, `React.lazy` | `FR-08`–`13`, `FR-21`, `FR-28`; `MH-06`–`09`, `12`, `15`, `18`; `docs/05-ui-ux/` | Tuấn (FE 1) |

## 10.2. Quản lý tiến độ

- **Mô hình làm việc:** Chia 4 tuần (Sprints) theo docs/07-project-management/sprint-plan.md, kết hợp họp nhóm định kỳ trực tuyến 1 lần/tuần qua Google Meet (~40 phút/buổi: kiểm tra tiến độ, giải đáp vướng mắc kỹ thuật và giao deadline).
- **Công cụ quản lý công việc:** Nhóm không sử dụng công cụ quản lý riêng (Trello/Jira/GitHub Projects); theo dõi trực tiếp qua buổi họp Google Meet hàng tuần, tin nhắn nhóm và lịch sử commit/PR trên GitHub.

**Bảng 10.2. Kế hoạch ban đầu và kết quả thực tế theo các mốc**

| Mốc | Thời gian dự kiến | Nội dung kế hoạch | Kết quả thực tế (theo `git log`) | Chênh lệch, nguyên nhân & điều chỉnh |
| :--- | :---: | :--- | :--- | :--- |
| Mốc 1: Khởi tạo & Khung | `01/11–07/11/2026` | Monorepo, 8 models, React + Tailwind + Leaflet | Commit đầu `21/10/2026` (`b544084`), khung client `30/10–08/11`, tài liệu thiết kế `06/11` | Bắt đầu sớm hơn kế hoạch ~10 ngày |
| Mốc 2: Core (Auth, Places, Profiles) | `08/11–14/11/2026` | Auth JWT, `$geoNear`, UI Auth/Places/Map | Leaflet Map `21–22/11`; BE1 init + Postman `22/11`; PR `#3–#4` `22/11` | Trễ ~1 tuần do ghép nối monorepo và thống nhất đặc tả |
| Mốc 3: Social, Realtime & Admin | `15/11–21/11/2026` | Posts, Review 4 tiêu chí, Socket.IO, Admin | PR `#5–#6` (`02/12`), PR `#7–#11` (`05–06/12`), tích hợp FE/BE `08/12`, PR `#12–#13` (`10–11/12`) | Kéo dài thêm ~3 tuần để hoàn thiện tích hợp, rate limit, dedupe |
| Mốc 4: Hoàn thiện, mở rộng & nộp | `22/11–29/11/2026` | Tối ưu, Postman, test responsive, demo | `17/12`: Guest Mode, Friends/Messages, Logo, Lightbox; `21/12`: 124 quán thật (`eeba7fb`); `22–23/12`: PR `#14–#15` (`08a09b3`) thêm Hội nhóm, Vitest, lazy loading, Dark Mode & fix mobile `/map`, seed 21 user | Lùi sang cuối tháng 12/2026 do liên tục mở rộng & tinh chỉnh tính năng thực tế |

*(Nhóm không sử dụng công cụ bảng Kanban riêng như Trello/Jira nên không có ảnh chụp Hình 10.1; tiến độ được theo dõi qua các buổi họp Google Meet hàng tuần và nhánh/PR GitHub tại Hình 10.2.)*

*Thay đổi về phạm vi so với Bảng 1.4 ban đầu:* (1) Bổ sung Kết bạn & Nhắn tin 1-1 realtime (`62c3c8a`, `c9ee37b`); (2) Đổi đăng nhập Demo K66 sang Chế độ Khách chỉ đọc; (3) Đổi nền bản đồ từ Mapbox sang OpenStreetMap + OSRM; (4) Nâng dữ liệu mẫu từ 20 quán tượng trưng lên 124 quán thật 3 km.

## 10.3. Quy trình làm việc với mã nguồn

**Bảng 10.3. Quy ước làm việc với mã nguồn**

| Nội dung | Quy ước ban đầu | Mức độ tuân thủ thực tế |
| :--- | :--- | :---: |
| Mô hình nhánh | `main` ← `develop` ← `feat/*`, `fix/*` | Một phần (các PR #1–#15 gộp thẳng vào `main`; `develop` dừng tại `97be60c`) |
| Đặt tên nhánh, thông điệp commit | `<loại>: <mô tả tiếng Việt>` (Conventional Commits) | Một phần (nhóm Dũng & PR sau tuân thủ tốt; vài commit đầu/giữa ghi `edit`, `fix`, `commit`, `more data`) |
| Pull Request và rà soát mã | Tạo PR có review trước khi merge | Một phần (15 PR #1–#15 gộp qua GitHub, 0 PR rà soát chéo; các commit ngày `08/12`, `17/12`, `21/12` push thẳng `main`) |
| Bảo vệ nhánh chính | Cấm push trực tiếp `main` | Chưa tuân thủ đầy đủ |

Thống kê tại phiên bản nộp `08a09b3`: `46` commit (không tính merge), `13` Pull Request đã hợp nhất (`#3`–`#15`) cùng `2` merge khác (`ee66894`, `b68858d`).

![Biểu đồ Git thực tế 28 commits gần nhất](../images/12-git-graph.png)
- Hình 10.2. Biểu đồ lịch sử nhánh Git thực tế (`git log --graph --oneline --decorate -n 32` tới `08a09b3`, PR #1–#15)

## 10.4. Đóng góp của từng thành viên

**Bảng 10.4. Phiếu đóng góp cá nhân — Trịnh Minh Tuấn (Trưởng nhóm, FE 1)**

| Nội dung | Thành viên tự điền |
| :--- | :--- |
| Họ tên, MSSV, vai trò | Trịnh Minh Tuấn, MSSV: 20235453 — Trưởng nhóm, Frontend Lead & UI Architect (tuanit2hust) |
| Khía cạnh & chức năng phụ trách | `auth`, `profiles`, `posts`, `friends`, `messages`, tích hợp FE–BE, Guest Mode, Lightbox, mở rộng dữ liệu thật (`FR-01`–`07`, `15`–`20`, `24`–`27`, `API-50`–`60`) |
| Phần tự thực hiện | Chốt yêu cầu trải nghiệm (đổi Demo K66 sang chế độ Khách chỉ đọc, logo chảo-xẻng, Lightbox kiểu Facebook, phủ đều 3 km Bách–Kinh–Xây); tích hợp FE–BE (c5ca13e); kiểm thử trực quan trên trình duyệt, điều tra lỗi lệch DB Render và biên tập hoàn thiện báo cáo từ mã nguồn thực tế |
| Phần có AI hỗ trợ | Antigravity hỗ trợ viết/chỉnh Guest Mode, BrandLogoMark, MessagesPage, ImageLightbox, module friends/messages, thu thập dữ liệu 124 quán thật OSM/Nominatim, quét npm audit, hướng dẫn chẩn đoán Render và soạn nháp báo cáo. Chi tiết: AI-001–AI-009 (Mức 1: 2, Mức 2: 6, Mức 3: 1) |
| Cách kiểm chứng phần có AI | Chạy `server typecheck/build/test` (29/29), `client build`, `impeccable detect`, kiểm tra UI trực quan và script kiểm toán 124 quán |
| Vấn đề kỹ thuật khó nhất đã giải quyết | Hàng đợi refresh token tránh văng phiên khi 401 đồng thời; `ImageLightbox` zoom ảnh nhỏ; điều tra lệch dữ liệu DB local vs Render |
| Đóng góp cho người khác | Ghép nối FE–BE với BE2 (`c5ca13e`), thêm định tuyến OSRM tiếng Việt cho bản đồ |
| Minh chứng | 16 commit mã nguồn tại 08a09b3 (b544084 → eeba7fb); tính thêm 0cb310f (Dark Mode), 47af2c6 (báo cáo) và 89bd2ea (vá BUG-009) là 19 commit tại HEAD |
| Điểm chưa làm tốt | Push thẳng nhánh main ở giai đoạn tích hợp cuối với một số commit ngắn; chưa thiết lập CI/CD GitHub Actions, Docker và kiểm thử E2E Playwright; chưa ghi nhận quy trình rà soát chéo PR trên GitHub |
| Phần sẵn sàng trình bày khi vấn đáp | (1) Axios refresh queue; (2) Guest Mode guard; (3) Kết bạn/Nhắn tin Socket.IO; (4) `ImageLightbox`; (5) Quy trình chuẩn hóa 124 quán thật |

**Bảng 10.5. Phiếu đóng góp cá nhân — Cao Tiến Dũng (BE 2)**

| Nội dung | Thành viên tự điền |
| :--- | :--- |
| Họ tên, MSSV, vai trò | Cao Tiến Dũng, MSSV: 20239754 — Backend Dev & DevOps (Dung16102004) |
| Khía cạnh & chức năng phụ trách | places, reviews, notifications, reports, admin, rateLimit (FR-08–13, 21–23, API-31–49) |
| Phần tự thực hiện | Phân tích phần BE2 trong tài liệu thiết kế, chia việc thành 7 PR; chạy, kiểm thử và sửa lỗi các API BE2; triển khai backend và frontend lên Render, cấu hình biến môi trường, CORS, Atlas, Cloudinary; test trên web thật và phát hiện lỗi thông báo bị trùng |
| Phần có AI hỗ trợ | AI hỗ trợ viết mã các API BE2 (quán ăn, đánh giá, thông báo, quản trị); góp ý rà soát thiết kế, chống spam, kiểm thử socket. Chi tiết: AI-010–AI-019 (Phụ lục A) |
| Cách kiểm chứng phần có AI | Chạy typecheck sau mỗi PR; test hơn 70 request bằng file .http (gồm cả ca lỗi 400/401/403/404/409); test socket và rate limit trên Render; npm test đạt 27/27 (tại PR #13; bản nộp hiện đạt 44/44 gồm 29 BE + 15 FE Vitest) |
| Vấn đề kỹ thuật khó nhất đã giải quyết | Truy vấn $geoNear + cursor kép; recalculatePlaceRatings; trust proxy cho rate limit; chống spam thông báo trùng |
| Đóng góp cho người khác | Triển khai frontend online cho cả nhóm; cấu hình Cloudinary để chức năng upload ảnh của BE1 chạy online; sửa lỗi thông báo trùng ở phần BE1 (PR #13); cung cấp tài khoản test |
| Minh chứng | 10 commit, PR #7–#13 (f3b7930 → 3618107) |
| Điểm chưa làm tốt | Chưa thiết lập CI/CD tự động; chưa viết test tự động cho admin và socket; rà soát chéo pull request giữa các thành viên chưa đầy đủ |
| Phần sẵn sàng trình bày khi vấn đáp | (1) Tìm quán gần theo bán kính trên bản đồ; (2) Chặn đánh giá trùng và tự tính lại điểm quán; (3) Thông báo realtime có xác thực người dùng; (4) Chống spam bằng giới hạn số request và triển khai hệ thống lên Render |

**Bảng 10.6. Phiếu đóng góp cá nhân — Nguyễn Duy Vương (BE 1)**

| Nội dung | Thành viên tự điền |
| :--- | :--- |
| Họ tên, MSSV, vai trò | Nguyễn Duy Vương, MSSV: 20235463 — Backend Lead & Git Master (abnoka134 / Vuong) |
| Khía cạnh & chức năng phụ trách | Khởi tạo repo, Models gốc, Auth JWT/OTP, Users/Follow/Bookmarks, Posts/Comments/Upload, Postman (`FR-01`–`07`, `15`–`18`, `API-01`–`30`) |
| Phần tự thực hiện | Khởi tạo repository ban đầu và cấu trúc monorepo (`server/` & `client/`); thiết kế và triển khai 10 model Mongoose gốc cùng các chỉ mục; xây dựng cụm 6 mô-đun BE 1 (`auth`, `users`, `bookmarks`, `upload`, `posts`, `comments` với `API-01–30` và `/health`); cấu hình CORS, error handler, validation middleware và lập tài liệu kiểm thử `HUST-Food.postman_collection.json` + `server/requests.http`. |
| Phần có AI hỗ trợ | Mức 1–2 (GPT-6 Luna, AI-024–027 + Bảng A.2): gợi ý cấu trúc phân tầng Express/Mongoose, logic JWT rotation & OTP SMTP, sinh khung Postman Collection + `be1.test.ts`, và hỗ trợ chuyển đổi backend sang TypeScript. |
| Cách kiểm chứng phần có AI | Chạy kiểm thử toàn bộ endpoint qua Postman Collection và `server/requests.http`; chạy `npm --prefix server run typecheck`, `build` và `server/tests/be1.test.ts` (15/15 ca pass trên `mongodb-memory-server`). |
| Vấn đề kỹ thuật khó nhất đã giải quyết | Thiết kế luồng xác thực JWT Access/Refresh Token xoay vòng (kèm thu hồi khi đăng xuất và OTP qua SMTP có fallback dev); kiểm soát quyền sở hữu tài nguyên (ownership) và bắt lỗi trùng `unique index` (`11000`); upload đa ảnh qua Multer `memoryStorage` stream lên Cloudinary; chuyển đổi đồng bộ backend BE 1 sang TypeScript (`994683f`) không làm gãy hợp đồng API với FE. |
| Đóng góp cho người khác | Dựng nền tảng server, middleware (`auth`, `role`, `validate`, `error`), `apiResponse.ts` và 10 model dùng chung giúp BE 2 (Dũng) triển khai nhanh cụm `places/reviews/notifications/admin`; cung cấp Postman Collection và 30 API cho FE 1 (Tuấn) và FE 2 (Vũ) ghép nối; hỗ trợ sửa tích hợp `CreatePostModal.tsx` và `ProfilePage.tsx` (`04d16ca`). |
| Minh chứng | 10 commit (`19b3468` → `04d16ca`), PR #4–#6, `docs/HUST-Food.postman_collection.json` |
| Điểm chưa làm tốt | Giai đoạn đầu còn một số commit gộp lớn hoặc thông điệp chưa chuẩn Conventional Commits (`sua loi`, `fix`, `edit`); chưa có rà soát chéo pull request; ban đầu còn fallback secret mặc định trong `jwt.ts` (đã được vá và đẩy lên Render ở commit `89bd2ea` ngày 27/12/2026). |
| Phần sẵn sàng trình bày khi vấn đáp | (1) Kiến trúc phân tầng BE 1, `apiResponse.ts` và `error.middleware.ts`; (2) Luồng đăng ký/đăng nhập, xoay vòng JWT Refresh Token và OTP SMTP; (3) Middleware xác thực, phân quyền RBAC và Zod chống mass assignment; (4) Thiết kế 10 model gốc, `unique index` và upload ảnh Multer + Cloudinary; (5) Kiểm thử API với Postman Collection và `be1.test.ts` (15/15 ca pass). |

**Bảng 10.7. Phiếu đóng góp cá nhân — Phan Hoàng Vũ (FE 2)**

| Nội dung | Thành viên tự điền |
| :--- | :--- |
| Họ tên, MSSV, vai trò | Phan Hoàng Vũ, MSSV: 20235462 — Frontend Dev & Map/UI Tester (Hoang Vu / hoangvu180225-cell) |
| Khía cạnh & chức năng phụ trách | Tài liệu thiết kế `docs/05-ui-ux/`, khung cấu trúc dự án, React Leaflet Map, UI Places/Reviews/Notifications (`MH-06`–`09`, `12`, `15`) |
| Phần tự thực hiện | Thiết kế cấu trúc dự án ban đầu (`97be60c`) và bộ tài liệu `docs/05-ui-ux/` (`55b2438`); dựng giao diện Demo Homepage, Places, Reviews, Notifications (`MH-06–09`, `MH-12`, `MH-15`); cải tiến giao diện Dark Mode/di động `/map` và làm mới GPS (`913e4e3`), lọc khu vực/URL query và tách mã `React.lazy` (`7389205`); viết 3 tệp unit test Vitest FE (`9a09c07`) và xây dựng luồng Hội nhóm `/groups` (`5c7e727`, `Group.ts`, `API-61–65`). |
| Phần có AI hỗ trợ | Mức 1–2 (Gemini 4 Hydrogen, AI-020–023 + Bảng A.2): gợi ý tích hợp Leaflet/OSRM, giao diện sáng/tối & mobile `/map`, tách mã `React.lazy`, sinh khung 3 tệp unit test Vitest (15 ca) và khung Hội nhóm `/groups`. |
| Cách kiểm chứng phần có AI | Chạy bộ Vitest FE (15/15 ca pass ở `routingService.test.ts`, `placeUtils.test.ts`, `utils.test.ts`), chạy `npm --prefix client run build`, kiểm tra Lighthouse `/map` mobile (A11y 96) và kiểm thử trực quan Desktop/Mobile. |
| Vấn đề kỹ thuật khó nhất đã giải quyết | Xử lý giao diện Bản đồ ẩm thực (`/map`) sáng/tối, nút điều khiển, bố cục di động 390 px và làm mới GPS (sau đó Tuấn bổ sung bản vá `BUG-010` bỏ CartoDB và thêm `.hust-dark-tiles` ở `0cb310f`); đồng bộ bộ lọc khu vực qua URL query; tách mã `React.lazy` tối ưu bundle JS chính (-23,0%); xây dựng luồng Hội nhóm `/groups` kèm model `Group`. |
| Đóng góp cho người khác | Hoàn thiện bộ tài liệu thiết kế `docs/05-ui-ux/` và 3 tệp tài liệu kỹ thuật (`data-dictionary.md`, `wireframes-and-flows.md`, `deployment-guide.md`) hỗ trợ cả nhóm ghép nối FE–BE; bổ sung script seed 21 tài khoản, đánh giá, bình luận giúp kiểm thử đầy đủ; tách mã `React.lazy` góp phần nâng Lighthouse Desktop `/` lên 92. |
| Minh chứng | 10 commit mã nguồn tại `08a09b3` (`97be60c` → `5c7e727`), PR #3, #14, #15; tính thêm `54269d4` (sắp xếp báo cáo & checklist) là 11 commit tại HEAD |
| Điểm chưa làm tốt | Chưa viết kiểm thử E2E tự động (Playwright) cho luồng `/map` và `/groups`; hiệu năng Lighthouse mobile `/map` mới đạt 62; một số commit giai đoạn đầu/giữa còn gộp nhiều thay đổi lớn (`1ebbf84`, `329f4fe`). |
| Phần sẵn sàng trình bày khi vấn đáp | (1) Giao diện bản đồ tương tác Leaflet, nút điều khiển sáng/tối, bố cục di động và làm mới GPS (`/map`); (2) Tách mã `React.lazy` ở `App.tsx`, lọc khu vực & đồng bộ trạng thái qua URL query; (3) Tính năng Hội nhóm (`/groups`): model `Group.ts`, 5 API (`API-61–65`) và bài viết liên quan quán trên `PlaceDetail`; (4) Bộ 3 tệp unit test Vitest phía client (15/15 ca pass). |

## 10.5. Tổng hợp đóng góp

Cách tính số liệu commit: Chạy git shortlog -sne --no-merges tại mốc mã nguồn 08a09b3 (46 commit: Tuấn 16, Dũng 10, Vương 10, Vũ 10). Tính thêm 4 commit sau đó (0cb310f Dark Mode, 47af2c6 báo cáo, 89bd2ea vá BUG-009 của Tuấn; 54269d4 sắp xếp báo cáo của Vũ), tổng tại HEAD (89bd2ea) là 50 commit (19 / 10 / 10 / 11).

**Bảng 10.8. Tổng hợp đóng góp của nhóm**

| Nội dung | Trịnh Minh Tuấn | Cao Tiến Dũng | Nguyễn Duy Vương | Phan Hoàng Vũ |
| :--- | :---: | :---: | :---: | :---: |
| Phân tích yêu cầu, kiến trúc | Cập nhật `PRODUCT.md`, `DESIGN.md` | Thiết kế BE2 | Khởi tạo đặc tả BE1 | Bộ tài liệu `docs/` & UI/UX |
| Frontend | Auth, Profile, Posts, Friends, Messages, Lightbox, Guest Mode | — | — | Map Leaflet, Places, Reviews, Notif UI |
| Web API, Backend, CSDL | `friends`, `messages`, mở rộng `realPlacesData.ts` | `places`, `reviews`, `notifications`, `reports`, `admin`, `rateLimit` | `auth`, `users`, `bookmarks`, `posts`, `comments`, `upload` | — |
| Bảo mật, triển khai | Chẩn đoán Render/Atlas, kiểm toán audit | Rate limit, `trust proxy`, Socket JWT auth | JWT rotation, bcrypt, OTP, Multer | — |
| Kiểm thử, đánh giá | Chạy suite 44 test, benchmark, Lighthouse, impeccable detect | be2.test.ts, 2 script manual, kiểm thử hơn 70 request .http | be1.test.ts, Postman collection | Vitest 3 tệp / 15 ca (9a09c07) |
| Số commit (không tính merge) | 16 | 10 | 10 | 10 |
| Số PR tạo / rà soát | 2 PR (#1, #2); 0 PR rà soát chéo | 7 PR (#7–#13); 0 PR rà soát chéo | 3 PR (#4–#6); 0 PR rà soát chéo | 3 PR (#3, #14, #15); 0 PR rà soát chéo |
| Số API mới phụ trách | 11 | 19 | 30 | 5 |
| Số màn hình (tệp page `.tsx`) tạo mới | 10 | 0 | 0 | 7 |
| Số bảng dữ liệu (model `.ts`) tạo mới | 2 | 0 | 10 | 1 |
| Số tệp kiểm thử tự động / manual | 1 (`be2.test.ts`) | 0 (+2 manual) | 1 (`be1.test.ts`) | 3 (`vitest`) |
| Số lần dùng AI mức 1 / 2 / 3 (gồm A.2) | 2 / 6 / 1 | 2 / 5 / 4 | 2 / 4 / 0 | 2 / 4 / 0 |

Nhận xét: Số lượng commit không tính merge tại mốc mã nguồn 08a09b3 phân bổ khá đều giữa ba thành viên (Dũng 10, Vương 10, Vũ 10); Tuấn cao hơn (16 tại 08a09b3; 19 tại HEAD 89bd2ea) do thực hiện nhiều lượt sửa giao diện nhỏ, tích hợp FE–BE và vá lỗi cuối; Vũ là 11 tại HEAD (gồm 54269d4 sắp xếp báo cáo).

## 10.6. Đánh giá chéo

**Bảng 10.9. Đánh giá chéo trong nhóm**

| Thành viên được đánh giá | Hoàn thành | Chất lượng | Phối hợp | Hiểu sản phẩm | Nhận xét chính | Mức đóng góp (%) |
| :--- | :---: | :---: | :---: | :---: | :--- | :---: |
| Trịnh Minh Tuấn | Tốt | Tốt | Tốt | Tốt | Hoàn thành tốt phần FE 1, tích hợp FE–BE, dữ liệu thật 124 quán và điều phối hoàn thiện báo cáo | 25% |
| Cao Tiến Dũng | Tốt | Tốt | Tốt | Tốt | Hoàn thành tốt phần BE 2, xử lý $geoNear/rate limit và triển khai ổn định Backend/Frontend lên Render | 25% |
| Nguyễn Duy Vương | Tốt | Tốt | Tốt | Tốt | Hoàn thành tốt nền tảng BE 1, 10 models gốc, Auth JWT/OTP và tài liệu Postman ban đầu | 25% |
| Phan Hoàng Vũ | Tốt | Tốt | Tốt | Tốt | Hoàn thành tốt UI/UX docs, bản đồ Leaflet sáng/tối, phân hệ Hội nhóm /groups, Vitest và React.lazy | 25% |
| **Tổng** | | | | | | **100%** |

- **Cách thống nhất & ý kiến khác:** Cả 4 thành viên họp thống nhất đánh giá tốt lẫn nhau và chia đều mức đóng góp 25%/người; không có ý kiến bất đồng.

## 10.7. Bài học về làm việc nhóm

**Bảng 10.10. Bài học về làm việc nhóm**

| Nội dung | Sự việc, thời điểm | Hành động cải tiến | Kết quả |
| :--- | :--- | :--- | :--- |
| Điều làm tốt, nên giữ | Nhánh BE 2 (`PR #7`–`#13`, 05–11/12) chia PR nhỏ theo tính năng rõ ràng, thông điệp Conventional Commits chuẩn | Áp dụng cách tách PR nhỏ này cho cả nhóm ở các dự án sau | Dễ review và truy vết lỗi (`BUG-001`–`BUG-003`) |
| Điều chưa tốt, cần thay đổi | Giai đoạn đầu & cuối còn nhiều commit push thẳng `main` với tiêu đề mơ hồ (`edit`, `fix`, `commit`, `more data`); bỏ quên nhánh `develop` | Bật branch protection trên GitHub và thống nhất đặt tên commit rõ nghĩa | Đã ghi nhận bài học; chưa bật branch protection trên GitHub trong phạm vi đồ án này |
| Khó khăn, bất đồng và cách giải quyết | Lệch cấu hình DB giữa `server/.env` local và biến môi trường Render khiến push code xong web online vẫn hiện dữ liệu cũ | Quy ước tài liệu hóa rõ script seed (`node dist/utils/seedData.js`) và thông báo khi thay đổi dữ liệu mẫu | Tránh hiểu nhầm giữa code deploy và dữ liệu DB |

## 10.8. Đóng góp và sử dụng AI trong chương

**Bảng 10.11. Đóng góp và sử dụng AI trong Chương 10**

| Sản phẩm | Người thực hiện | Người rà soát | Mức AI | Mã nhật ký | Minh chứng |
| :--- | :--- | :--- | :---: | :--- | :--- |
| Tổ chức, phân công, tiến độ (10.1, 10.2) | Phan Hoàng Vũ | Cao Tiến Dũng | 1 | A.2 (Vũ) | docs/07-project-management/ (55b2438) |
| Quy trình mã nguồn & thống kê Git (10.3, 10.5) | Trịnh Minh Tuấn | Nguyễn Duy Vương | 1 | AI-009 | git shortlog, git log --merges |
| Tổng hợp đánh giá chéo, bài học (10.6, 10.7) | Trịnh Minh Tuấn | Nguyễn Duy Vương | 2 | AI-009 | Bảng 10.9–10.10 |

*Nhận xét:* Nhóm đã thống nhất đánh giá chéo (Tốt, chia đều 25%/người), lịch họp Google Meet 1 lần/tuần (~40 phút) và không dùng bảng quản lý riêng; còn thiếu nhật ký AI và phiếu cá nhân của Nguyễn Duy Vương, Phan Hoàng Vũ để chốt 100% số liệu AI.

---

# KẾT LUẬN VÀ HƯỚNG PHÁT TRIỂN

### Kết quả đạt được

Dự án HUST-Food giải quyết nhu cầu tìm kiếm, đánh giá minh bạch và chia sẻ trải nghiệm quán ăn quanh khu vực Bách – Kinh – Xây (Hà Nội) bằng một ứng dụng web hợp nhất 3 trụ cột: bảng tin cộng đồng (bài trải nghiệm gắn quán & công thức nấu ăn), bản đồ tương tác Leaflet không đòi khóa API trả phí kèm chỉ đường OSRM, và hệ thống chấm điểm 4 tiêu chí chống đánh giá trùng lặp. Trên phiên bản mã nguồn `08a09b3`, nhóm đã hoàn thiện toàn bộ yêu cầu ban đầu cùng phân hệ Hội nhóm theo chủ đề (`FR-28`), xây dựng 65 REST API (`22` công khai/`optionalAuth`, `43` yêu cầu xác thực trong đó `6` quản trị), 13 collection MongoDB với 24 chỉ mục tường minh (`2dsphere`, `text`, `unique`), 4 sự kiện Socket.IO hoạt động (kèm helper `new_group_message`), 17 tệp màn hình `.tsx` (có `React.lazy` giảm JS chính `-23,0%`), dữ liệu thật 124 quán ăn, 5 hội nhóm chủ đề, 25+ tài khoản mẫu và 30 bài viết live trên Render. Toàn bộ `44/44` ca kiểm thử tự động (`29` BE + `15` FE Vitest) đều đạt và `impeccable detect` ghi nhận `0` lỗi.

### Đối chiếu với mục tiêu sản phẩm

Đối chiếu với Bảng 8.10: trong 4 mục tiêu sản phẩm, có 3 mục tiêu Đạt (MT-01 về 124 quán thật phủ đều 8 hướng trong 3 km, MT-02 về độ chính xác/chống trùng đánh giá 4 tiêu chí, MT-04 về 44/44 test đạt, 18/18 Must hoàn thành và cả backend lẫn frontend chạy trực tuyến trên Render) và 1 mục tiêu Đạt một phần (MT-03 do hiệu năng di động Lighthouse còn 62, LCP 6,7–9,4 s ; đã kiểm thử thực tế ổn định trên Redmi Note 11T Pro (Android, Chrome)).

### Những điều nhóm học được

Qua dự án, nhóm nắm vững hơn cách thiết kế truy vấn không gian `$geoNear` với chỉ mục `2dsphere`, kỹ thuật phân trang cursor kép `base64url`, xử lý hàng đợi làm mới JWT xoay vòng khi gặp nhiều lỗi 401 đồng thời ở phía client, xác thực danh tính kết nối Socket.IO ngay ở bước handshake và phòng tránh lỗ hổng thực tế như thiếu `trust proxy` sau reverse proxy. Quá trình thay toàn bộ dữ liệu tượng trưng bằng dữ liệu OpenStreetMap thật cũng giúp nhóm rèn kỹ năng kiểm toán dữ liệu độc lập thay vì tin mặc định vào nguồn tự động hay AI.

### Hạn chế

Sản phẩm hiện còn bốn hạn chế chính: (1) vẫn còn một phần rủi ro bảo mật ở mục 6.8 (đã sửa và đẩy live lên Render commit 89bd2ea gồm jwt.ts fail-fast và helmet ^9.0.0; vẫn còn token lưu ở localStorage và 5 lỗ hổng backend + 6 lỗ hổng frontend từ npm audit đòi nâng phiên bản major); (2) chưa thiết lập CI/CD GitHub Actions, chưa có Dockerfile, kiểm thử E2E hay giám sát/sao lưu DB tự động; (3) hiệu năng di động trên Lighthouse còn hạn chế (Perf 62, LCP 6,7–9,4 s dù đã tách mã React.lazy giảm chunk JS chính từ 886,28 kB xuống 682,31 kB, do còn ảnh nền/bản đồ và độ trễ khởi động API gói miễn phí); và (4) Socket.IO cùng bộ đếm rate limit lưu trong RAM của 1 tiến trình nên chưa thể mở rộng ngang nhiều server.

### Hướng phát triển

Ưu tiên theo thứ tự giải quyết trực tiếp từng hạn chế trên:
1. Hoàn tất gia cố bảo mật còn lại (ưu tiên 1): bản vá jwt.ts fail-fast và helmet ^9.0.0 đã triển khai live trên Render (89bd2ea, 27/12/2026); bước tiếp theo là nâng cấp các gói có cảnh báo npm audit (5 BE + 6 FE) và chuyển refreshToken sang cookie HttpOnly; Secure; SameSite=None.
2. Tối ưu hiệu năng & kiểm thử (ưu tiên 2): xử lý cảnh báo Vite còn lại (PostDetailPage vừa lazy vừa static import) và tối ưu tải ảnh/tile để đưa LCP di động dưới 2,5 s; thiết lập GitHub Actions chạy typecheck, build, Vitest và tsx --test trên mỗi PR; bổ sung Playwright E2E và k6 load test trên môi trường staging.
3. Mở rộng kiến trúc & tính năng (ưu tiên 3): chuyển bộ đếm rate limit và Socket.IO adapter sang Redis để hỗ trợ nhiều instance server; bổ sung lưu đệm Redis cho `/posts/tags/trending` và `/places/nearby`; thêm tính năng gửi ảnh trong tin nhắn, xóa tài khoản theo yêu cầu bảo vệ dữ liệu cá nhân và Swagger/OpenAPI tự sinh.

---

# TÀI LIỆU THAM KHẢO

[1] React Team, "React Documentation," Meta Platforms. [Online]. Available: https://react.dev/. [Accessed: 22-Dec-2026].

[2] Vite Core Team, "Vite Guide," Vite. [Online]. Available: https://vite.dev/guide/. [Accessed: 22-Dec-2026].

[3] Express.js Foundation, "Express 4.x API Reference," Express. [Online]. Available: https://expressjs.com/en/4x/api.html. [Accessed: 22-Dec-2026].

[4] MongoDB, Inc., "$geoNear (aggregation) & 2dsphere Indexes," MongoDB Manual. [Online]. Available: https://www.mongodb.com/docs/manual/reference/operator/aggregation/geoNear/. [Accessed: 22-Dec-2026].

[5] Socket.IO Team, "Socket.IO v4 Documentation," Socket.IO. [Online]. Available: https://socket.io/docs/v4/. [Accessed: 22-Dec-2026].

[6] M. Jones, J. Bradley, and N. Sakimura, "JSON Web Token (JWT)," IETF, RFC 7519, May 2015. [Online]. Available: https://datatracker.ietf.org/doc/html/rfc7519. [Accessed: 22-Dec-2026].

[7] OWASP Foundation, "OWASP Top Ten 2021," OWASP. [Online]. Available: https://owasp.org/Top10/. [Accessed: 22-Dec-2026].

[8] W3C, "Web Content Accessibility Guidelines (WCAG) 2.1," World Wide Web Consortium. [Online]. Available: https://www.w3.org/TR/WCAG21/. [Accessed: 22-Dec-2026].

[9] Leaflet & OpenStreetMap Contributors, "Leaflet Documentation & Overpass/Nominatim Usage," Leaflet / OSM. [Online]. Available: https://leafletjs.com/reference.html. [Accessed: 22-Dec-2026].

[10] Project OSRM, "OSRM HTTP API Documentation," OSRM. [Online]. Available: https://project-osrm.org/docs/v5.24.0/api/. [Accessed: 22-Dec-2026].

[11] Cloudinary, "Node.js SDK Upload API Documentation," Cloudinary. [Online]. Available: https://cloudinary.com/documentation/node_image_and_video_upload. [Accessed: 22-Dec-2026].

[12] Tailwind Labs, "Tailwind CSS v3 Documentation," Tailwind CSS. [Online]. Available: https://v3.tailwindcss.com/docs. [Accessed: 22-Dec-2026].

---

# PHỤ LỤC

## Phụ lục A. Nhật ký sử dụng AI

*Thư mục nhật ký và hội thoại đầy đủ:* Chưa có

**Bảng A.1. Nhật ký sử dụng AI**

| Mã, ngày, thành viên | Khía cạnh, sản phẩm | Công cụ, mô hình | Mục đích | Prompt chính (tóm tắt) | Kết quả AI tạo ra | Giữ, sửa, bỏ và lý do | Cách kiểm chứng | Mức AI, minh chứng |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| AI-001 (17/12/2026, Tuấn) | Ch. 1 (`PRODUCT.md`, Guest Mode) | Antigravity | Chuyển đăng nhập Demo K66 sang chế độ Khách chỉ đọc | Đổi "Demo K66" thành Khách, chặn tương tác kèm nút Đăng nhập | `guestGuard.ts`, `isGuest` trong `useAuthStore` | Giữ; chỉnh điều hướng về trang chính đăng nhập | Kiểm thử tay luồng Khách | Mức 2 (`45802ad`, `c9ee37b`) |
| `AI-002` (`17/12/2026`, Tuấn) | Ch. 3 (`BrandLogoMark`, `MessagesPage`) | Antigravity | Thay logo chảo-xẻng; lọc hội thoại đã tồn tại kiểu Messenger | Thay logo & chỉ hiện hội thoại đã tồn tại | `BrandLogoMark.tsx`, `favicon.svg`, sửa `MessagesPage` | Giữ; đồng bộ trên Sidebar/Login/Footer | `client build`, `impeccable detect` | Mức 2 (`c9ee37b`) |
| `AI-003` (`17/12/2026`, Tuấn) | Ch. 3 (`ImageLightbox`) | Antigravity | Sửa cắt ảnh & xem ảnh phóng to kiểu Facebook | Sửa nền đen & nút phóng to/thu nhỏ hoạt động | `ImageLightbox.tsx`, `object-contain` | Sửa lỗi `bg-slate-950/92` và lỗi zoom ảnh nhỏ theo `baseSize` | Kiểm thử UI trình duyệt + build | Mức 2 (`40be217`, `6d336bc`, `4e4d051`) |
| `AI-004` (`17/12/2026`, Tuấn) | Ch. 4–5 (`friends`, `messages`) | Antigravity | Bổ sung tính năng kết bạn & nhắn tin 1-1 | Bổ sung kết bạn và nhắn tin, làm và test | 2 models, 2 controllers, 2 services, 2 routes + test | Sửa `meta`, `asyncHandler`, `req.user!.userId` | `tsc`, `npm test` (29/29) | Mức 2 (`62c3c8a`, `c9ee37b`) |
| `AI-005` (`21/12/2026`, Tuấn) | Ch. 5 (`realPlacesData.ts`, `seedData.ts`, `mockPlaces.ts`) | Antigravity | Thu thập 124 quán thật phủ đều 8 hướng bán kính 3 km quanh Bách–Kinh–Xây | Kiếm thêm data thật trải đều 3 km Bách-Kinh-Xây | 124 quán thật, 387 món, 184 review, 22 bài viết | Loại bỏ `Wabi Sabi`, `18 ngõ 134 Lê Trọng Tấn`, sửa `Kem Tràng Tiền 44`, bỏ tọa độ sai | Overpass/Nominatim, `search_web`, audit 8 hướng | Mức 3 (`51a3ba1`, `eeba7fb`) |
| `AI-006` (`22/12/2026`, Tuấn) | Ch. 6 (Kiểm tra bảo mật) | Antigravity | Quét `npm audit` & rà soát bảo mật cho báo cáo | Kiểm tra khi viết báo cáo Ch. 6 | Số liệu 5 BE + 6 FE lỗ hổng & phát hiện fallback `jwt.ts`, thiếu `helmet` | Giữ nguyên kết quả thực tế, ghi nhận rủi ro | `npm audit --omit=dev` & đọc code | Mức 1 (Bảng 6.7) |
| `AI-007` (`21–22/12/2026`, Tuấn) | Ch. 7 (Triển khai & seed) | Antigravity | Điều tra vì sao push xong web vẫn hiện quán cũ & hướng dẫn chạy local | Sao t push rồi mà ds quán vẫn như cũ; hướng dẫn chạy local | Phát hiện DB local 64 quán vs Render live 22 quán; lệnh `$env:` | Không tự chạy seed vào Atlas production | `curl` Render live API + read-only Atlas | Mức 1 (Bảng 7.7) |
| `AI-008` (`21/12/2026`, Tuấn) | Ch. 8 (Kiểm thử) | Antigravity | Chạy bộ test & build xác nhận bản cuối | Chạy verify sau cập nhật | 29/29 test pass, build FE/BE pass, `impeccable detect` = `[]` | Ghi đúng kết quả thực | Terminal output trực tiếp | Mức 2 (Bảng 8.3) |
| AI-009 (22/12/2026, Tuấn) | Báo cáo IT4409 | Antigravity | Soạn bản nháp báo cáo theo template, để trống chỗ chưa rõ | Viết báo cáo theo template đã gửi | docs/BAO_CAO_IT4409_HUST_FOOD.md | Không bịa khảo sát, MSSV, Lighthouse, PR review | Đối chiếu trực tiếp repository & git | Mức 2 (File này) |
| AI-010 (05/12/2026, Dũng) | Ch. 4–5 (rà thiết kế BE2) | Claude (Opus) | Đối chiếu đặc tả F06–F25 trước khi code | Kiểm tra phần BE2 trong tài liệu thiết kế | Danh sách 6 điểm thiết kế cần sửa | Giữ 6 đề xuất sau khi đối chiếu với mã nguồn | Đọc mã, thử lại bằng file .http | Mức 2 (PR #7–#10) |
| AI-011 (05/12/2026, Dũng) | Places F06–F08, F11–F13 | Claude (Opus) | Viết API quán ăn và bản đồ | Làm API quán ăn, tìm quán gần | place.validation, service, controller, route | Sửa lỗi ghép tệp khi dán mã | typecheck, 23/23 request | Mức 3 (f3b7930, PR #7) |
| AI-012 (06/12/2026, Dũng) | Reviews F09–F10 | Claude (Opus) | API đánh giá, tính lại điểm quán | Làm đánh giá 4 tiêu chí, tự tính điểm | review.* và recalculatePlaceRatings | Cho phép sửa một phần điểm theo F10 | 18/18 request, điểm quán đổi đúng | Mức 3 (7f76d9a, 43dda3d, PR #8) |
| AI-013 (06/12/2026, Dũng) | Socket.IO + Notifications F21–F22 | Claude (Opus) | Thông báo realtime có xác thực JWT | Làm thông báo realtime an toàn | config/socket.ts, notification.* | Giữ mã xác thực và xử lý thông báo | 8/8 request, socket.manual.ts | Mức 3 (319af73, PR #9) |
| AI-014 (06/12/2026, Dũng) | Reports + Admin F20, F23–F25 | Claude (Opus) | API báo cáo và quản trị | Làm báo cáo vi phạm, trang admin | Mã cho hai mô-đun report và admin | Sửa lỗi dán nhầm admin.route.ts khi /admin trả 404 | Test 403 với user thường, khóa/mở khóa | Mức 3 (acdddd1, PR #10) |
| AI-015 (06/12/2026, Dũng) | Ch. 6 — Giới hạn yêu cầu | Claude (Opus) | Chống spam, sửa IP sau proxy | Làm rate limit, kiểm tra IP trên Render | rateLimit.middleware.ts, trust proxy | Giữ middleware và cấu hình proxy | ratelimit.manual.ts trả HTTP 429 ở lần thứ 21 | Mức 2 (73afcb6, 878463a, PR #11) |
| AI-016 (08–11/12/2026, Dũng) | Ch. 7 — Triển khai trên Render | Claude (Opus) | Tạo Web Service, Static Site, biến môi trường | Hướng dẫn deploy lên Render | Các bước cấu hình | Bổ sung Root Directory sau lần triển khai lỗi | Mở 2 URL online, test 2 trình duyệt | Mức 2 (Bảng 7.7) |
| AI-017 (11/12/2026, Dũng) | Ch. 6 — Chống trùng FOLLOW và YUMMY | Claude (Opus) | Sửa lỗi phát hiện khi test web thật | Follow nhiều lần bị nhiều thông báo | hasUnreadNotification, sửa user.service, post.service | Giữ cách lọc và thêm ca thử Follow vào be2.test.ts | npm test 27/27 (tại PR #13) | Mức 2 (3618107, PR #13) |
| AI-018 (10/12/2026, Dũng) | Ch. 8 — Kiểm thử Socket.IO trên Render | Claude (Opus) | Chạy test socket với URL cloud | Test socket trên Render | Đọc API_BASE, timeout 90 s | Giữ cách đọc API_BASE và thời gian chờ 90 giây | Render từ chối kết nối thiếu token và gửi thông báo khi Follow | Mức 2 (2d5574e, PR #12) |
| AI-019 (17/12/2026, Dũng) | Ch. 7 — Cloudinary và SMTP | Claude (Opus) | Cấu hình biến Cloudinary và SMTP | Cloudinary là gì, thêm thế nào | Hướng dẫn | Giữ hướng dẫn, bỏ qua CLIENT_URL và NODE_ENV ở bản local | Đổi ảnh đại diện thành công trên web | Mức 1 |

| AI-020 (21/11/2026, Vũ) | Ch. 3 (`FoodMapPage`, `routingService.ts`) | Gemini 4 Hydrogen | Tích hợp bản đồ Leaflet + OSRM | Gợi ý tích hợp bản đồ tương tác Leaflet, OSRM và xử lý marker/popup | Khung bản đồ `FoodMapView`, `MapCanvas`, `routingService.ts` | Giữ; chỉnh bố cục & thông báo tiếng Việt | Chạy thử trực tiếp trên trình duyệt & build FE | Mức 2 (`329f4fe`) |
| AI-021 (22/12/2026, Vũ) | Ch. 3 (`/map` sáng/tối & di động) | Gemini 4 Hydrogen | Cải thiện Dark Mode/mobile & GPS | Gợi ý chỉnh nút điều khiển Dark Mode, mobile 390 px và làm mới GPS | Cập nhật `MapCanvas`, `MapControls`, `MapFloatingTopBar`, `MapLegend` | Giữ; sau đó Tuấn bổ sung bản vá `BUG-010` (`0cb310f`) | Kiểm tra Desktop/Mobile & Lighthouse A11y 96 | Mức 2 (`913e4e3`) |
| AI-022 (22/12/2026, Vũ) | Ch. 3 & Ch. 8 (`React.lazy`, Vitest, `docs/`) | Gemini 4 Hydrogen | Tối ưu tải trang & viết unit test FE | Gợi ý tách mã `React.lazy`, viết 3 tệp Vitest (15 ca) & rà tài liệu | `App.tsx` lazy chunks, 3 tệp test Vitest, cập nhật 3 tệp `docs/` | Giữ; đối chiếu schema & endpoint thực tế | Vitest 15/15 pass, `client build` (-23,0% JS) | Mức 2 (`7389205`, `9a09c07`) |
| AI-023 (23/12/2026, Vũ) | Ch. 3–5 (Hội nhóm `/groups`, `Group.ts`, seed) | Gemini 4 Hydrogen | Xây dựng phân hệ Hội nhóm | Gợi ý khung CRUD/feed `GroupsPage`, model `Group` & seed 21 user | `Group.ts`, `API-61–65`, `GroupsPage.tsx`, mở rộng `seedData.ts` | Giữ; điều chỉnh liên kết bài viết trên `PlaceDetail` | Chạy seed & test luồng `/groups` trên local | Mức 2 (`5c7e727`) |
| AI-024 (22/11/2026, Vương) | Ch. 4–5 (Kiến trúc BE1 & 10 models gốc) | GPT-6 Luna | Dựng khung Express/Mongoose phân tầng | Gợi ý cấu trúc `routes/controllers/services/models`, chuẩn `apiResponse.ts` | Khung server BE1, 10 model gốc, `error.middleware.ts` | Giữ; chỉnh `mongodb-memory-server` fallback dev | Chạy server local & kiểm tra fallback DB | Mức 2 (`19b3468`, `62eb2df`) |
| AI-025 (22/11/2026, Vương) | Ch. 4–6 (`auth`, `users`, `bookmarks`, `posts`, `upload`) | GPT-6 Luna | Triển khai cụm API BE1 (`API-01–30`) | Gợi ý luồng JWT rotation, OTP Nodemailer & Multer + Cloudinary stream | 6 mô-đun backend BE1 (`API-01–30`) | Giữ; đối chiếu quy tắc xác thực/ownership | Test từng endpoint bằng `requests.http` & `be1.test` | Mức 2 (`PR #4`) |
| AI-026 (22/11/2026, Vương) | Ch. 4 & Ch. 8 (Postman & `be1.test.ts`) | GPT-6 Luna | Tạo bộ kiểm thử & tài liệu API | Sinh khung Postman Collection v2.1 và ca kiểm thử tích hợp BE1 | `HUST-Food.postman_collection.json`, `be1.test.ts` | Giữ; sửa UUID collection (`62eb2df`) & rà response | Chạy thực tế Postman & `be1.test.ts` (15/15 pass) | Mức 2 (`e1a0a29`) |
| AI-027 (02/12/2026, Vương) | Ch. 5 & Ch. 7 (Chuyển Backend sang TS) | GPT-6 Luna | Chuẩn hóa TypeScript toàn BE1 | Gợi ý interface `IUser`/`IPost`, `tsconfig.json`, sửa lỗi kiểu Express/Multer | Toàn bộ `server/src/**/*.ts` & sửa tích hợp FE | Giữ; kiểm tra không gãy hợp đồng API FE | `tsc --noEmit`, `server build`, test tích hợp | Mức 2 (`994683f`, `04d16ca`) |

**Bảng A.2. Các lần sử dụng nhỏ, gộp theo tuần**

| Tuần | Thành viên | Loại sử dụng | Công cụ | Nhận xét |
| :---: | :--- | :--- | :--- | :--- |
| 1–8 | Trịnh Minh Tuấn | Không phát sinh thêm ngoài Bảng A.1 | — | Đã khai báo đủ tại AI-001–AI-009 |
| 2–3 | Phan Hoàng Vũ | Tra cứu cú pháp Markdown, Draw.io khi soạn `docs/05-ui-ux/` & `docs/07-project-management/` (`55b2438`) | Gemini 4 Hydrogen | Mức 1; nội dung nghiệp vụ tự viết |
| 6–8 | Phan Hoàng Vũ | Tra cứu lỗi CSS Tailwind dark mode, cấu hình Vitest & `React.lazy` | Gemini 4 Hydrogen | Mức 1; tự kiểm thử lại trên local |
| 4–5 | Nguyễn Duy Vương | Tra cứu cú pháp chỉ mục Mongoose (`unique`, `text`), `multer` `memoryStorage` & Nodemailer SMTP | GPT-6 Luna | Mức 1; tự kiểm tra và chạy thử local |
| 6 | Nguyễn Duy Vương | Tra cứu lỗi kiểu TypeScript (`Express.Request`, Zod schema) khi chuyển sang `.ts` | GPT-6 Luna | Mức 1; tự chạy `typecheck` và `build` |
| 1–8 | Cao Tiến Dũng | Tra cứu nhỏ cú pháp, cấu hình biến môi trường và các bước triển khai trên Render | Claude (Opus) | Mức 1; hỗ trợ bổ sung ngoài AI-010–AI-019 |

---

## Phụ lục B. Đặc tả bổ sung

**Bảng B.1. Danh mục đặc tả bổ sung**

| Nhóm nội dung | Bảng/mục gốc | Danh sách | Vị trí |
| :--- | :--- | :--- | :--- |
| Kết quả khảo sát người dùng | Mục 1.1, 1.2 | 7 sinh viên | Khảo sát ngày 05–07/11/2026: 5/7 người thấy hứng thú & cần thiết |
| Yêu cầu bổ sung (`Could`, `Won't`) | Bảng 1.5 | `FR-24`–`27` | Đã tích hợp trong Bảng 1.5; ngoài phạm vi ở Bảng 1.4 |
| Đặc tả 13 collection MongoDB | Bảng 5.4 | 13 collections | Ngay bên dưới (và `docs/03-database/data-dictionary.md`) |
| Đặc tả API đầy đủ | Bảng 4.3 | `API-01`–`65` | `docs/HUST-Food.postman_collection.json`, `docs/04-api-spec/openapi.json` |
| Ảnh chụp màn hình bổ sung | Mục 3.4, 3.5 | `MH-01`–`17` | docs/images/ (đã có 01–18; còn thiếu ảnh riêng cho một số màn hình phụ) |

**Bảng B.2. Tóm tắt đặc tả trường dữ liệu của 13 collection MongoDB**

| Collection | Các trường chính & kiểu dữ liệu | Ràng buộc / Chỉ mục nổi bật |
| :--- | :--- | :--- |
| `users` | `username`, `email`, `passwordHash`, `fullName`, `avatarUrl`, `bio`, `role`, `status`, `refreshToken?`, `resetPasswordToken?`, `resetPasswordExpires?`, `followersCount`, `followingCount`, `postsCount`, `createdAt`, `updatedAt` | `username`/`email` unique; `select: false` trên trường bí mật; index `(status, role)` |
| `places` | `name`, `slug?`, `category`, `address`, `coverImage`, `images[]`, `priceRange{min,max}`, `openingHours{open,close}`, `menu[{name,price,imageUrl?}]`, `location{type:'Point',coordinates:[lng,lat]}`, `averageRatings{taste,price,hygiene,service,overall}`, `totalReviews`, `bookmarksCount`, `createdBy`, `status`, `createdAt`, `updatedAt` | Index `2dsphere` trên `location`; compound `(category, averageRatings.overall:-1)`; text `(name, address, menu.name)` |
| `reviews` | `placeId`, `authorId`, `ratings{taste,price,hygiene,service,overall?}`, `content`, `images[]`, `status`, `createdAt`, `updatedAt` | Unique `(placeId, authorId)`; index `(placeId, createdAt:-1)`; hook `pre('save')` tính `overall` |
| `posts` | `authorId`, `postType`, `title`, `content`, `images[]`, `tags[]`, `placeId?`, `groupId?`, `recipeInfo{cookingTimeMinutes?,estimatedCost?,servings?,difficulty?,ingredients[],steps[]}`, `metrics{yummyCount,commentsCount,savesCount}`, `status`, `createdAt`, `updatedAt` | Index `(status, postType, createdAt:-1, _id:-1)`, `(placeId, createdAt:-1)`, text `(title, content, recipeInfo.ingredients.name)` |
| `comments` | `postId`, `authorId`, `parentId`, `content`, `repliesCount`, `createdAt`, `updatedAt` | Index `(postId, parentId, createdAt:-1)` |
| `reactions` | `postId`, `userId`, `createdAt`, `updatedAt` | Unique `(postId, userId)` |
| `bookmarks` | `userId`, `targetType`, `placeId?`, `postId?`, `createdAt`, `updatedAt` | Index `(userId, targetType, placeId, postId)` |
| `follows` | `followerId`, `followingId`, `createdAt`, `updatedAt` | Unique `(followerId, followingId)`; index `(followingId)` |
| `friendships` | `pairKey`, `requesterId`, `recipientId`, `status`, `createdAt`, `updatedAt` | Unique `pairKey`; index `(requesterId, status)`, `(recipientId, status)` |
| `messages` | `conversationKey`, `senderId`, `recipientId`, `content`, `isRead`, `createdAt`, `updatedAt` | Index `(conversationKey, _id:-1)`, `(recipientId, isRead)` |
| `notifications` | `recipientId`, `senderId`, `type`, `postId?`, `isRead`, `createdAt`, `updatedAt` | Index `(recipientId, isRead, createdAt:-1)` |
| `reports` | `reporterId`, `targetType`, `targetPostId?`, `targetReviewId?`, `reason`, `description?`, `status`, `resolvedBy?`, `createdAt`, `updatedAt` | Index `(status, createdAt:-1)`, `(reporterId, targetType, targetPostId, targetReviewId)` |
| `groups` | `name`, `description`, `category`, `area`, `coverImage`, `ownerId`, `members[]`, `membersCount`, `postsCount`, `isPrivate`, `createdAt`, `updatedAt` | Text `(name, description, area)`; compound `(members, updatedAt:-1)` |

---

## Phụ lục C. Bộ test case đầy đủ

*Phiên bản được kiểm thử:* Commit `08a09b3` (ngày `24/12/2026`). Gồm 5 tệp kiểm thử tự động: `server/tests/be1.test.ts` (15 ca), `server/tests/be2.test.ts` (14 ca), và 3 tệp Vitest frontend (`15` ca).

**Bảng C.1. Tổng hợp test case tự động theo cụm chức năng**

| Nhóm test / Yêu cầu | Số test case | Đạt | Không đạt | Vị trí |
| :--- | :---: | :---: | :---: | :--- |
| F01 & F02: Auth APIs (`FR-01`–`03`) | 6 | 6 | 0 | `server/tests/be1.test.ts` |
| F03–F05: Profile, Follow, Bookmarks (`FR-05`–`07`) | 3 | 3 | 0 | `server/tests/be1.test.ts` |
| F14–F19: Upload, Posts, Search, Tags, Yummy, Comments (`FR-15`–`18`) | 6 | 6 | 0 | `server/tests/be1.test.ts` |
| Top Reviewers (`FR-06`) | 1 | 1 | 0 | `server/tests/be2.test.ts` |
| F06–F08 & F11–F13: Places CRUD & `$geoNear` (`FR-08`–`10`, `13`) | 4 | 4 | 0 | `server/tests/be2.test.ts` |
| F09–F10: Reviews 4 tiêu chí & tính điểm (`FR-11`–`12`) | 2 | 2 | 0 | `server/tests/be2.test.ts` |
| F20–F25: Notifications, Dedupe, Reports, Admin (`FR-21`–`23`) | 5 | 5 | 0 | `server/tests/be2.test.ts` |
| Friends & Direct Messages (`FR-19`–`20`) | 2 | 2 | 0 | `server/tests/be2.test.ts` |
| Unit test FE: `computeHaversineMeters` | 2 | 2 | 0 | `client/src/features/maps/__tests__/routingService.test.ts` |
| Unit test FE: `isOpenNow`, `formatPriceRange`, `computeOverall` | 6 | 6 | 0 | `client/src/features/places/__tests__/placeUtils.test.ts` |
| Unit test FE: `formatCurrency`, `formatDate`, `isObjectId` | 7 | 7 | 0 | `client/src/utils/__tests__/utils.test.ts` |
| **Tổng** | **44** | **44** | **0** | **`server test` + `client test`** |

*(Ngoài ra có 2 script kiểm tra thủ công: `server/tests/ratelimit.manual.ts` và `server/tests/socket.manual.ts`.)*

---

## Phụ lục D. Hướng dẫn cài đặt và vận hành

Tham khảo thêm `GETTING_STARTED.md` và `docs/06-devops-deployment/deployment-guide.md`.

### Chạy trên máy cá nhân (PowerShell, tại thư mục gốc `HUST-Food`)

```powershell
# 1. Cài đặt gói phụ thuộc
npm --prefix server install
npm --prefix client install

# 2. Cấu hình server/.env (điền MONGODB_URI, JWT secrets, Cloudinary/SMTP nếu có)
#    và client/.env (VITE_API_BASE_URL, VITE_SOCKET_URL)

# 3. Nạp 124 quán thật, 184 đánh giá, 22 bài viết (tài khoản test: tuan_le/123456, admin_hust/Admin@123)
npm --prefix server run seed

# 4. Chạy Backend (Terminal 1 - cổng 5000)
npm --prefix server run dev

# 5. Chạy Frontend trỏ tạm về local mà không sửa client/.env (Terminal 2 - cổng 3000)
$env:VITE_API_BASE_URL="http://localhost:5000/api/v1"
$env:VITE_SOCKET_URL="http://localhost:5000"
npm --prefix client run dev
```

### Kiểm thử, Build & Nạp dữ liệu lên Render

```powershell
# Kiểm tra kiểu, build & chạy 29 test tự động
npm --prefix server run typecheck; if ($LASTEXITCODE -eq 0) { npm --prefix server run build }
npm --prefix server test
npm --prefix client run build

# Nạp dữ liệu thật 124 quán lên MongoDB của Render (không cần sửa server/.env):
$env:MONGODB_URI="mongodb+srv://<URI-của-Render>"
npm --prefix server run seed
# Hoặc chạy trực tiếp trên Render Shell:
# node dist/utils/seedData.js
```

---

## Phụ lục E. Nhật ký pull request

*Link lịch sử commit đầy đủ:* https://github.com/tuan-newcoder/HUST-Food/commits/main

**Bảng E.1. Danh sách pull request đã hợp nhất**

| PR | Ngày hợp nhất | Mã commit | Tiêu đề / Nhánh | Người tạo | Người rà soát | Công việc liên quan | Mức AI |
| :---: | :---: | :---: | :--- | :--- | :--- | :--- | :---: |
| #1 | 2026-11-21 | 064314a | feat/fe1 (0f2dd19) | Trịnh Minh Tuấn | Tự hợp nhất (0 rà soát chéo) | Khởi tạo giao diện FE1, cấu trúc client & tài liệu thiết kế | Mức 1 |
| #2 | 2026-11-21 | 697a264 | feat/fe1 (7965d73) | Trịnh Minh Tuấn | Tự hợp nhất (0 rà soát chéo) | FR-01–07, 15–18, UI Auth/Profile/Posts/Common | Mức 0 (tự thực hiện) |
| #3 | 2026-11-22 | 575a53a | feat/places-reviews-notifications | Phan Hoàng Vũ | Tự hợp nhất (0 rà soát chéo) | MH-06–08, 12 | Mức 1 |
| #4 | 2026-11-22 | c7f0b03 | be1 | Nguyễn Duy Vương | Tự hợp nhất (0 rà soát chéo) | API-01–30 | Mức 2 (AI-024–026) |
| #5 | 2026-12-02 | 71377cc | feat/be1 | Nguyễn Duy Vương | Tự hợp nhất (0 rà soát chéo) | Sửa lỗi BE1 | Mức 2 (AI-027) |
| #6 | 2026-12-02 | 2f22fd4 | feat/be1 | Nguyễn Duy Vương | Tự hợp nhất (0 rà soát chéo) | Sửa lỗi BE1 | Mức 1 (AI-027) |
| #7 | 2026-12-06 | d73c7dd | feat/be2-places | Cao Tiến Dũng | Tự hợp nhất (0 rà soát chéo) | API-31–36 | Mức 3 (AI-010, AI-011) |
| #8 | 2026-12-06 | ce52875 | feat/be2-reviews | Cao Tiến Dũng | Tự hợp nhất (0 rà soát chéo) | API-37–40, BUG-001 | Mức 3 (AI-012) |
| #9 | 2026-12-06 | f9765aa | feat/be2-notifications | Cao Tiến Dũng | Tự hợp nhất (0 rà soát chéo) | API-41–43, Socket JWT | Mức 3 (AI-013) |
| #10 | 2026-12-06 | 62e334f | feat/be2-admin | Cao Tiến Dũng | Tự hợp nhất (0 rà soát chéo) | API-44–49 | Mức 3 (AI-014) |
| #11 | 2026-12-06 | c5180d3 | feat/be2-ratelimit | Cao Tiến Dũng | Tự hợp nhất (0 rà soát chéo) | BM-10, BUG-002 | Mức 2 (AI-015) |
| #12 | 2026-12-10 | 774ac25 | chore/be2-socket-test | Cao Tiến Dũng | Tự hợp nhất (0 rà soát chéo) | socket.manual.ts | Mức 2 (AI-018) |
| #13 | 2026-12-11 | c5827bf | fix/be2-notification-dedupe | Cao Tiến Dũng | Tự hợp nhất (0 rà soát chéo) | BUG-003, BM-11 | Mức 2 (AI-017) |
| #14 | 2026-12-22 | 7425cb4 | feat/places-reviews-notifications (map dark/mobile, lazy loading, Vitest, docs) | Phan Hoàng Vũ | Tự hợp nhất (0 rà soát chéo) | 913e4e3, 7389205, 9a09c07 | Mức 2 (AI-021, AI-022) |
| #15 | 2026-12-23 | 08a09b3 | feat/places-reviews-notifications (Hội nhóm /groups, seed 21 user, bài liên quan quán) | Phan Hoàng Vũ | Tự hợp nhất (0 rà soát chéo) | 7fa04e8, 5c7e727, API-61–65 | Mức 2 (AI-023) |

---

## Phụ lục F. Biên bản họp nhóm

**Bảng F.1. Danh sách buổi họp**

| STT | Ngày, thời lượng | Hình thức | Nội dung chính | Người tham dự | Người ghi biên bản | Vị trí biên bản |
| :---: | :--- | :--- | :--- | :--- | :--- | :--- |
| 1 | 21/10/2026 (Thứ Tư, ~40 phút) | Trực tuyến (Google Meet) | Chốt đề tài, lựa chọn công nghệ & phân công công việc FE1/FE2/BE1/BE2 | Cả nhóm (4 thành viên) | Trịnh Minh Tuấn | Họp khởi động (mẫu biên bản ở Bảng F.2) |
| 2 | Thứ Tư hàng tuần (~40 phút/buổi): 28/10, 04/11, 11/11, 18/11, 25/11, 02/12, 09/12, 16/12/2026 | Trực tuyến (Google Meet) | Rà soát tiến độ các Sprint, giải đáp vướng mắc kỹ thuật (API/Socket/Map/Render) & giao deadline | Cả nhóm (4 thành viên) | Trịnh Minh Tuấn | Họp định kỳ hàng tuần (8 buổi) |
| 3 | 23/12/2026 (Thứ Tư, ~40 phút) | Trực tuyến (Google Meet) | Thống nhất đánh giá chéo (Tốt, chia đều 25%/người), rà soát báo cáo & chốt nộp tag v1.1.1 | Cả nhóm (4 thành viên) | Trịnh Minh Tuấn | Họp chốt nộp đồ án |

**Bảng F.2. Biên bản họp khởi động ngày 21/10/2026**

| Nội dung | Ghi chép |
| :--- | :--- |
| Thời gian, địa điểm, hình thức | 21/10/2026 (Thứ Tư), thời lượng khoảng 40 phút, trực tuyến qua Google Meet (người ghi biên bản: Trịnh Minh Tuấn) |
| Người tham dự, vắng mặt | Cả 4 thành viên nhóm 19 (Tuấn, Dũng, Vương, Vũ) |
| Mục tiêu buổi họp | Khởi động dự án IT4409: chốt đề tài, lựa chọn công nghệ, quy ước làm việc và phân công ban đầu |
| Kết quả công việc từ lần họp trước | Không có (buổi họp đầu tiên) |
| Vấn đề thảo luận | Phạm vi HUST-Food (Bảng tin + Bản đồ + Đánh giá 4 tiêu chí), chọn React/Express/MongoDB Atlas/Leaflet, phân cặp FE1–BE1 & FE2–BE2, thống nhất lịch họp Thứ Tư hàng tuần (~40 phút) |
| Quyết định và lý do | Thống nhất ưu tiên tính năng cốt lõi, bỏ công cụ quản lý riêng để gọn nhẹ và chốt deadline trên buổi họp |
| Công việc tiếp theo (việc, người phụ trách, hạn) | Từng thành viên hoàn thành mô-đun phụ trách (FE1/FE2/BE1/BE2) và cập nhật mã nguồn lên GitHub trước buổi họp tuần sau |

---

## Phụ lục G. Checklist sản phẩm nộp

**Bảng G.1. Checklist sản phẩm nộp**

| STT | Đầu mục | Mục báo cáo | Số lượng yêu cầu | Đã hoàn thành | Trịnh Minh Tuấn | Cao Tiến Dũng | Nguyễn Duy Vương | Phan Hoàng Vũ | Ghi chú | Link, vị trí |
| :---: | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :--- | :--- |
| 1 | Danh sách FR, NFR | 1.6, 1.9 | 35 | 35 | 1 | 0 | 0 | 1 | | docs/01-requirements/ |
| 2 | Sơ đồ quy trình nghiệp vụ | 1.7 | 2 | 2 | 1 | 0 | 0 | 0 | | Chương 1 (Hình 1.2, 1.3) |
| 3 | Sơ đồ kiến trúc, luồng dữ liệu | 2.4, 2.6 | 2 | 2 | 1 | 0 | 0 | 1 | | Chương 2 (Hình 2.1, 2.2) |
| 4 | Bản mẫu thiết kế giao diện | 3.4 | 0 | 0 | 0 | 0 | 0 | 0 | Chưa có link bản mẫu Figma (mới có tài liệu figma-prompts.md) | docs/05-ui-ux/figma-prompts.md |
| 5 | Màn hình giao diện | 3.2 | 17 | 17 | 10 | 0 | 0 | 7 | | client/src/features/ |
| 6 | Ảnh chụp Desktop & Mobile | 3.5 | 2 | 2 | 1 | 1 | 0 | 0 | | docs/images/ |
| 7 | API & tài liệu API | 4.3, 4.9 | 65 | 65 | 11 | 19 | 30 | 5 | | docs/04-api-spec/openapi.json |
| 8 | ERD & bảng dữ liệu | 5.4 | 13 | 13 | 2 | 0 | 10 | 1 | | server/src/models/ |
| 9 | Tệp migration CSDL | 5.4.4 | 0 | 0 | 0 | 0 | 0 | 0 | Dùng MongoDB/Mongoose (syncIndexes) nên không có tệp migration SQL | server/src/utils/seedData.ts |
| 10 | Dịch vụ tích hợp | 5.6 | 5 | 5 | 1 | 0 | 2 | 2 | | Bảng 5.8 |
| 11 | Biện pháp bảo mật | Ch. 6 | 16 | 15 | 4 | 4 | 8 | 0 | BM-16 (helmet) và jwt.ts fail-fast đã live Render (89bd2ea); còn BM-03 lưu token ở localStorage | Chương 6 |
| 12 | Kết quả kiểm thử bảo mật | 6.8 | 3 | 3 | 1 | 1 | 1 | 0 | | Bảng 6.7, Hình 6.2 |
| 13 | Dockerfile / Compose / CI/CD | 7.3, 7.4 | 0 | 0 | 0 | 0 | 0 | 0 | Triển khai qua Render Auto-Deploy, chưa thiết lập Docker và GitHub Actions | Mục 7.3, 7.4 |
| 14 | Demo online & tài khoản thử | 7.8 | 1 | 1 | 1 | 1 | 0 | 0 | | https://hust-food-web.onrender.com |
| 15 | Tệp kiểm thử tự động | 8.1, 8.2 | 5 | 5 | 1 | 0 | 1 | 3 | | server/tests/, client/src/ |
| 16 | Test case & báo cáo test | 8.2, PL C | 44 | 44 | 14 | 0 | 15 | 15 | | Mục 8.2, Phụ lục C |
| 17 | Hiệu năng & Lighthouse | 8.3, 8.4 | 7 | 7 | 7 | 0 | 0 | 0 | | Mục 8.3, 8.4 |
| 18 | Danh sách lỗi | 8.6 | 10 | 9 | 5 | 4 | 0 | 0 | | Bảng 8.7 |
| 19 | Nhật ký sử dụng AI | PL A | 32 | 32 | 9 | 11 | 6 | 6 | | Phụ lục A (27 mục A.1 + 5 dòng tuần A.2) |
| 20 | Bảng quản lý công việc | 10.2 | 0 | 0 | 0 | 0 | 0 | 0 | Nhóm không dùng công cụ quản lý riêng (theo dõi qua Google Meet & GitHub) | Mục 10.2 |
| 21 | Biên bản họp nhóm | PL F | 3 | 3 | 3 | 0 | 0 | 0 | Đã ghi đủ lịch 10 buổi Thứ Tư (21/10–23/12/2026) và biên bản buổi khởi động 21/10 (người ghi: Trịnh Minh Tuấn) | Phụ lục F |
| 22 | Phiếu đóng góp cá nhân | 10.4 | 4 | 4 | 1 | 1 | 1 | 1 | | Mục 10.4 |
| 23 | Slide trình bày | — | 1 | 1 | 1 | 0 | 0 | 0 | | docs/08-report/IT4409_Nhom_19_Slide_HUST_Food.pptx |
| 24 | Video demo | — | 1 | 0 | 0 | 0 | 0 | 0 | Chưa quay và gắn link video demo | Trang đầu |
