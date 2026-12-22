# 🚀 HƯỚNG DẪN TRIỂN KHAI HỆ THỐNG (DEPLOYMENT GUIDE)

> **Mã tài liệu:** `DEVOPS-DEPLOY-01`  
> **Dự án:** HUST-Food  
> **Kiến trúc triển khai khuyến nghị:** MongoDB Atlas (Database) + Render/Railway (Backend) + Vercel (Frontend)

---

## 1. Chuẩn bị Cơ sở dữ liệu (MongoDB Atlas)
1. Tạo Cluster miễn phí (M0 Sandbox) trên [MongoDB Atlas](https://www.mongodb.com/cloud/atlas).
2. Tạo Database User và lấy chuỗi kết nối dạng `mongodb+srv://<user>:<password>@<cluster>.mongodb.net/hust-food?authSource=admin`.
3. Vào mục **Network Access**, thêm IP `0.0.0.0/0` để server cloud (Render/Railway) có thể kết nối tới Cluster.
4. *(Tùy chọn)* Chạy lệnh seed dữ liệu ban đầu từ máy local trỏ vào URI Atlas:
   ```bash
   cd server
   npm run seed
   ```

---

## 2. Triển khai Backend (`server/` trên Render / Railway)
* **Root Directory:** `server`
* **Build Command:** `npm install && npm run build`
* **Start Command:** `npm start` (chạy `node dist/server.js`)
* **Health Check Path:** `/health`
* **Biến môi trường bắt buộc (Environment Variables):**
  * `PORT=5000` (hoặc theo cổng nền tảng cấp)
  * `NODE_ENV=production`
  * `MONGODB_URI=<MongoDB Atlas Connection String>`
  * `JWT_ACCESS_SECRET=<Chuỗi bí mật ngẫu nhiên tối thiểu 32 ký tự>`
  * `JWT_REFRESH_SECRET=<Chuỗi bí mật ngẫu nhiên khác>`
  * `CLIENT_URL=https://<your-vercel-domain>.vercel.app`
  * `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` *(để lưu ảnh bền vững thay cho thư mục cục bộ `/uploads`)*
  * `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS` *(cho chức năng gửi OTP quên mật khẩu)*

> **Lưu ý Proxy:** `server/src/app.ts` đã bật `app.set('trust proxy', 1)` để `rateLimit.middleware.ts` đọc đúng IP thật của người dùng sau reverse proxy.

---

## 3. Triển khai Frontend (`client/` trên Vercel)
* **Root Directory:** `client`
* **Framework Preset:** `Vite`
* **Build Command:** `npm run build`
* **Output Directory:** `dist`
* **Biến môi trường (Environment Variables):**
  * `VITE_API_BASE_URL=https://<your-backend-domain>/api/v1`
  * `VITE_SOCKET_URL=https://<your-backend-domain>`
  * `VITE_DEFAULT_LAT=21.0055`
  * `VITE_DEFAULT_LNG=105.8431`
  * `VITE_DEFAULT_ZOOM=16`
  * `VITE_MAPBOX_API_KEY=<Mapbox Public Token nếu dùng Mapbox tiles>`

---

## 4. Kiểm tra sau khi Deploy
1. Truy cập `https://<your-backend-domain>/health` -> phải trả về `{ "status": "UP" }`.
2. Mở trang Frontend Vercel -> kiểm tra tải bản tin (`/`), bản đồ (`/map`) và thử đăng nhập / nhắn tin realtime để xác nhận CORS và WebSocket hoạt động thông suốt.
