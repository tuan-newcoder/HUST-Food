# 🚀 HƯỚNG DẪN TRIỂN KHAI HỆ THỐNG (DEPLOYMENT GUIDE)

> **Mã tài liệu:** `OPS-DEP-01`  
> **Dự án:** HUST-Food  
> **Hạ tầng triển khai:** Render (Web Service + Static Site) · MongoDB Atlas · Cloudinary

---

## 1. Cơ sở dữ liệu MongoDB Atlas & Seed Data

1. **Network Access:** Trên [MongoDB Atlas](https://www.mongodb.com/atlas) → **Network Access**, thêm `0.0.0.0/0` để Render Web Service (IP động) có thể kết nối tới Cluster.
2. **Nạp dữ liệu mẫu & Indexes (`2dsphere`, `text`):**
   ```bash
   npm --prefix server run seed
   ```

---

## 2. Triển khai Backend lên Render (Web Service)

- **Root Directory:** `server`
- **Runtime:** `Node`
- **Build Command:**
  ```bash
  npm install --include=dev && npm run build
  ```
- **Start Command:**
  ```bash
  npm start
  ```
- **Health Check Path:** `/health`
- **Environment Variables:**
  - `NODE_ENV=production`
  - `MONGODB_URI`, `JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET`, `JWT_EXPIRES_IN=15m`, `REFRESH_TOKEN_EXPIRES_IN=7d`
  - `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` *(bắt buộc điền thật khi chạy trên Render vì ổ đĩa Render gói Free là ephemeral)*
  - `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS` *(tùy chọn nếu gửi email OTP thật)*
  - `CLIENT_URL` = URL Frontend production (VD: `https://hust-food-web.onrender.com`, không có `/` ở cuối; có thể ngăn cách nhiều origin bằng dấu phẩy).

---

## 3. Triển khai Frontend lên Render (Static Site)

- **Root Directory:** `client`
- **Build Command:**
  ```bash
  npm install --include=dev && npm run build
  ```
- **Publish Directory:** `dist`
- **Environment Variables (đặt trước khi build):**
  - `VITE_API_BASE_URL=https://hust-food.onrender.com/api/v1`
  - `VITE_SOCKET_URL=https://hust-food.onrender.com`
  - `VITE_DEFAULT_LAT=21.0055`
  - `VITE_DEFAULT_LNG=105.8431`
  - `VITE_DEFAULT_ZOOM=16`
- **Redirects / Rewrites:** Thêm rule `/*` → `/index.html` (**Action: Rewrite**) để React Router (`BrowserRouter`) không gặp 404 khi tải lại trang con.
