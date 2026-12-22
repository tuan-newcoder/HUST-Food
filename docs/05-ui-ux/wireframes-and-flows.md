# 🔄 SƠ ĐỒ MÀN HÌNH & LUỒNG NGƯỜI DÙNG (WIREFRAMES & USER FLOWS)

> **Mã tài liệu:** `UI-FLOW-01`  
> **Dự án:** HUST-Food  
> **Phạm vi:** Toàn bộ các luồng điều hướng thực tế trên `client/src/App.tsx`

---

## 1. Sơ đồ Điều hướng Tổng thể (Navigation Flow)

```mermaid
flowchart TD
    Gate["Cổng Xác thực (/login, /register, /forgot-password)"] -->|Đăng nhập thành công| Home["SCR-01: Bảng tin Trang chủ (/)"]
    Gate -->|Chọn Chế độ Khách| Home
    Home --> Map["SCR-02: Bản đồ Ẩm thực (/map)"]
    Home --> Places["SCR-03: Danh bạ Quán ăn (/places)"]
    Home --> CreatePost["SCR-05: Modal Tạo bài viết"]
    Home --> PostDetail["SCR-06: Chi tiết Bài viết (/posts/:id)"]
    Home --> Friends["Bạn bè (/friends)"]
    Home --> Messages["Tin nhắn 1-1 (/messages)"]
    Home --> Notifications["Thông báo (/notifications)"]
    Home --> Profile["SCR-07: Hồ sơ & Bookmarks (/profile, /bookmarks)"]
    Home -->|Role = ADMIN| Admin["SCR-09: Quản trị Hệ thống (/admin)"]

    Map -->|Chọn quán -> Xem chi tiết| PlaceDetail["SCR-04: Chi tiết Quán ăn (/places/:id)"]
    Places -->|Chọn quán| PlaceDetail
    Places -->|+ Đóng góp quán mới| AddPlace["Thêm / Sửa Quán (/places/new, /places/:id/edit)"]
    PlaceDetail -->|Chỉ đường trên web| Map
```

---

## 2. Các Luồng Nghiệp vụ Chính

### 2.1. Luồng Khách (Guest) & Xác thực (Auth Gate)
1. Người dùng chưa đăng nhập mặc định gặp `AuthGateLayout` (`/login`, `/register`, `/forgot-password`) hoặc các trang thông tin công khai (`/about`, `/terms`, `/guidelines`, `/contact`).
2. Có thể bấm **Tiếp tục với tư cách Khách** để xem bảng tin (`/`), bản đồ (`/map`), danh bạ (`/places`) và chi tiết quán (`/places/:id`).
3. Khi Khách thực hiện hành động ghi dữ liệu (Thả Yummy, Bình luận, Lưu Bookmark, Đánh giá, Kết bạn, Nhắn tin, Tạo bài viết), `guestGuard` tự động chặn và nhắc đăng nhập.

### 2.2. Luồng Khám phá Quán ăn & Chỉ đường trên Bản đồ
1. Mở `/map` (`FoodMapView`): Trình duyệt xin quyền GPS; nếu từ chối thì dùng tâm Đại học Bách Khoa (`21.005527, 105.843593`).
2. Gọi API `GET /api/v1/places/nearby` theo bán kính (`500m` – `5km`), danh mục, mức giá và điểm sao.
3. Click vào marker quán -> hiện `MapPlaceCard` -> bấm **Chỉ đường** để vẽ tuyến đường OSRM (`walking` / `driving`) ngay trên bản đồ, hoặc bấm **Xem chi tiết & Menu** để tới `/places/:id`.

### 2.3. Luồng Xã hội & Realtime (Socket.IO)
1. Khi người dùng đăng nhập, client kết nối `socketClient.ts` với JWT `accessToken`.
2. Các sự kiện **Yummy**, **Comment**, **Follow**, **Friend Request** và **Direct Message** đẩy thông báo realtime về `NotificationBell` và cập nhật badge tin nhắn chưa đọc.
