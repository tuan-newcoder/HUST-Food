# 📖 TỪ ĐIỂN DỮ LIỆU (DATA DICTIONARY)

> **Mã tài liệu:** `DB-DICT-01`  
> **Dự án:** HUST-Food  
> **Cơ sở dữ liệu:** MongoDB (Mongoose ODM) — Đồng bộ theo 12 Models thực tế trong `server/src/models/`

---

## 1. Collection `users` (`User.ts`)
| Trường | Kiểu | Bắt buộc | Mô tả |
| :--- | :--- | :--- | :--- |
| `_id` | `ObjectId` | Có | Khóa chính tự sinh |
| `username` | `String` | Có | Tên đăng nhập duy nhất, lowercase, trim |
| `email` | `String` | Có | Email đăng ký duy nhất |
| `passwordHash` | `String` | Có | Mật khẩu đã băm bằng `bcryptjs` |
| `fullName` | `String` | Có | Họ và tên hiển thị |
| `avatarUrl` | `String` | Không | Link ảnh đại diện (Cloudinary hoặc mặc định) |
| `bio` | `String` | Không | Tiểu sử ngắn của thành viên |
| `role` | `Enum` | Có | `'USER'` \| `'ADMIN'` (mặc định `'USER'`) |
| `status` | `Enum` | Có | `'ACTIVE'` \| `'BANNED'` (mặc định `'ACTIVE'`) |
| `resetPasswordToken` | `String` | Không | Mã OTP khôi phục mật khẩu |
| `resetPasswordExpires` | `Date` | Không | Thời điểm hết hạn OTP |
| `followersCount` / `followingCount` | `Number` | Có | Bộ đếm người theo dõi / đang theo dõi |
| `createdAt` / `updatedAt` | `Date` | Có | Timestamps tự động |

---

## 2. Collection `places` (`Place.ts`)
| Trường | Kiểu | Bắt buộc | Mô tả |
| :--- | :--- | :--- | :--- |
| `_id` | `ObjectId` | Có | Khóa chính |
| `name` | `String` | Có | Tên quán ăn / cà phê |
| `slug` | `String` | Có | Đường dẫn thân thiện duy nhất |
| `category` | `Enum` | Có | `'RESTAURANT'` \| `'CAFE'` \| `'STREET_FOOD'` \| `'BAKERY'` \| `'OTHER'` |
| `address` | `String` | Có | Địa chỉ chi tiết |
| `location` | `GeoJSON Point` | Có | `{ type: 'Point', coordinates: [lng, lat] }` (Index `2dsphere` cho `$geoNear`) |
| `priceRange` | `Object` | Có | `{ min: Number, max: Number }` (VNĐ) |
| `openingHours` | `Object` | Có | `{ open: 'HH:mm', close: 'HH:mm' }` |
| `menu` | `Array` | Không | Danh sách món `{ name, price, imageUrl? }` |
| `coverImage` | `String` | Có | Ảnh bìa đại diện |
| `images` | `String[]` | Không | Bộ sưu tập ảnh quán |
| `averageRatings` | `Object` | Có | `{ taste, price, hygiene, service, overall }` (thang 0–5) |
| `totalReviews` / `bookmarksCount` | `Number` | Có | Tổng đánh giá & lượt lưu |
| `createdBy` | `ObjectId` | Có | Ref -> `User` |
| `isDeleted` | `Boolean` | Có | Cờ xóa mềm (Soft Delete) |

---

## 3. Collection `posts` (`Post.ts`)
| Trường | Kiểu | Bắt buộc | Mô tả |
| :--- | :--- | :--- | :--- |
| `_id` | `ObjectId` | Có | Khóa chính |
| `authorId` | `ObjectId` | Có | Ref -> `User` |
| `type` | `Enum` | Có | `'EXPERIENCE'` (Review quán) \| `'RECIPE'` (Công thức nấu ăn) |
| `title` | `String` | Có | Tiêu đề bài viết |
| `content` | `String` | Có | Nội dung chi tiết |
| `images` | `String[]` | Không | Danh sách ảnh (tối đa 5 ảnh) |
| `tags` | `String[]` | Không | Thẻ gắn `#tag` phục vụ tìm kiếm & trending |
| `placeId` | `ObjectId` | Không | Ref -> `Place` (bắt buộc khi `type === 'EXPERIENCE'`) |
| `recipeInfo` | `Object` | Không | `{ difficulty, cookingTimeMinutes, estimatedCost, servings, ingredients[] }` |
| `likesCount` / `commentsCount` | `Number` | Có | Số lượt Yummy & bình luận |
| `status` | `Enum` | Có | `'PUBLISHED'` \| `'HIDDEN'` |

---

## 4. Collection `reviews` (`Review.ts`)
| Trường | Kiểu | Bắt buộc | Mô tả |
| :--- | :--- | :--- | :--- |
| `placeId` | `ObjectId` | Có | Ref -> `Place` (Unique index cặp `placeId + userId`) |
| `userId` | `ObjectId` | Có | Ref -> `User` |
| `ratings` | `Object` | Có | `{ taste, price, hygiene, service }` (1–5 sao) |
| `overallScore` | `Number` | Có | Trung bình cộng 4 tiêu chí |
| `comment` | `String` | Có | Nội dung nhận xét |
| `images` | `String[]` | Không | Ảnh đính kèm review |
| `status` | `Enum` | Có | `'VISIBLE'` \| `'HIDDEN'` |

---

## 5. Các Collection Tương tác & Xã hội
* **`comments` (`Comment.ts`):** `postId`, `authorId`, `content`, `parentId` (hỗ trợ trả lời bình luận đa cấp), `isDeleted`.
* **`reactions` (`Reaction.ts`):** `postId`, `userId`, `type` (`'YUMMY'`), unique index `postId + userId`.
* **`bookmarks` (`Bookmark.ts`):** `userId`, `targetType` (`'PLACE'` \| `'POST'`), `targetId`.
* **`follows` (`Follow.ts`):** `followerId`, `followingId` (unique index cặp).
* **`friendships` (`Friendship.ts`):** `requesterId`, `recipientId`, `pairKey` (chuẩn hóa cặp ID), `status` (`'PENDING'` \| `'ACCEPTED'`).
* **`messages` (`Message.ts`):** `conversationKey`, `senderId`, `recipientId`, `content`, `readAt`.
* **`notifications` (`Notification.ts`):** `recipientId`, `senderId`, `type` (`'FOLLOW'` \| `'YUMMY'` \| `'COMMENT'` \| `'REVIEW'` \| `'FRIEND_REQUEST'`), `targetId`, `isRead`.
* **`reports` (`Report.ts`):** `reporterId`, `targetType` (`'POST'` \| `'REVIEW'`), `targetId`, `reason` (`'SPAM'` \| `'INAPPROPRIATE'` \| `'WRONG_INFO'` \| `'OTHER'`), `description`, `status` (`'PENDING'` \| `'RESOLVED'` \| `'REJECTED'`).
