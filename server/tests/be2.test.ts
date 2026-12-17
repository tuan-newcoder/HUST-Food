import { test, describe, before, after } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import request from 'supertest';
import { Server as SocketIOServer } from 'socket.io';
import { MongoMemoryServer } from 'mongodb-memory-server';
import mongoose from 'mongoose';

process.env.JWT_ACCESS_SECRET = 'test_be2_access_secret_123';
process.env.JWT_REFRESH_SECRET = 'test_be2_refresh_secret_123';
process.env.NODE_ENV = 'test';

import app from '../src/app';
import User from '../src/models/User';
import Place from '../src/models/Place';
import Post from '../src/models/Post';
import { Friendship } from '../src/models/Friendship';
import { Message } from '../src/models/Message';
import { initSocket } from '../src/config/socket';
import { hashPassword } from '../src/utils/passwordHash';

describe('BE2 & Integration Test Suite - Places, Reviews, $geoNear, Notifications, Reports & Admin', () => {
  let mongod: MongoMemoryServer;
  let adminToken = '';
  let adminId = '';
  let user1Token = '';
  let user1Id = '';
  let user2Token = '';
  let user2RefreshToken = '';
  let user2Id = '';
  let createdPlaceId = '';
  let createdReviewId = '';
  let notificationId = '';
  let reportId = '';

  before(async () => {
    mongod = await MongoMemoryServer.create();
    await mongoose.connect(mongod.getUri());
    await Place.syncIndexes();
    await Friendship.syncIndexes();
    await Message.syncIndexes();

    const passHash = await hashPassword('password123');
    const admin = await User.create({
      username: 'be2_admin',
      email: 'be2_admin@hustfood.vn',
      passwordHash: passHash,
      fullName: 'Admin BE2',
      role: 'ADMIN',
      status: 'ACTIVE',
    });
    adminId = String(admin._id);

    const adminLogin = await request(app).post('/api/v1/auth/login').send({
      emailOrUsername: 'be2_admin',
      password: 'password123',
    });
    adminToken = adminLogin.body.data.accessToken;

    const u1Res = await request(app).post('/api/v1/auth/register').send({
      username: 'be2_user1',
      email: 'be2_user1@hustfood.vn',
      password: 'password123',
      fullName: 'User One',
    });
    user1Token = u1Res.body.data.accessToken;
    user1Id = u1Res.body.data.user._id;

    const u2Res = await request(app).post('/api/v1/auth/register').send({
      username: 'be2_user2',
      email: 'be2_user2@hustfood.vn',
      password: 'password123',
      fullName: 'User Two',
    });
    user2Token = u2Res.body.data.accessToken;
    user2RefreshToken = u2Res.body.data.refreshToken;
    user2Id = u2Res.body.data.user._id;
  });

  after(async () => {
    await mongoose.disconnect();
    await mongod.stop();
  });

  describe('BE1 Top Reviewers Endpoint', () => {
    test('GET /api/v1/users/top-reviewers - Trả về danh sách reviewer hoạt động', async () => {
      await Post.create({
        authorId: user1Id,
        postType: 'EXPERIENCE',
        title: 'Review quán ngon HUST',
        content: 'Nội dung bài viết mẫu để xếp hạng reviewer.',
        tags: ['hust'],
      });
      await User.updateOne({ _id: user1Id }, { $set: { postsCount: 1 } });

      const res = await request(app)
        .get('/api/v1/users/top-reviewers?limit=5')
        .set('Authorization', `Bearer ${user2Token}`);

      assert.equal(res.status, 200);
      assert.equal(res.body.success, true);
      assert.ok(Array.isArray(res.body.data));
      assert.ok(res.body.data.some((u: { username: string }) => u.username === 'be2_user1'));
    });
  });

  describe('F06 - F08 & F11 - F13: Places CRUD & $geoNear', () => {
    test('POST /api/v1/places - Đóng góp quán ăn mới', async () => {
      const res = await request(app)
        .post('/api/v1/places')
        .set('Authorization', `Bearer ${user1Token}`)
        .send({
          name: 'Bún Cá Cay Test HUST',
          category: 'STREET_FOOD',
          address: '18 Ngõ Tự Do, Hai Bà Trưng, Hà Nội',
          coverImage: 'https://images.unsplash.com/photo-1569718212165-3a8278d5f624?w=600',
          priceRange: { min: 30000, max: 45000 },
          openingHours: { open: '07:00', close: '21:30' },
          menu: [{ name: 'Bún cá cay', price: 35000 }],
          location: {
            type: 'Point',
            coordinates: [105.8464, 21.0007],
          },
        });

      assert.equal(res.status, 201);
      assert.equal(res.body.success, true);
      assert.equal(res.body.data.place.name, 'Bún Cá Cay Test HUST');
      createdPlaceId = res.body.data.place._id;
    });

    test('GET /api/v1/places & GET /api/v1/places/:id - Lọc & xem chi tiết', async () => {
      const listRes = await request(app).get('/api/v1/places?category=STREET_FOOD&maxPrice=40000');
      assert.equal(listRes.status, 200);
      assert.ok(listRes.body.data.length >= 1);

      const detailRes = await request(app)
        .get(`/api/v1/places/${createdPlaceId}`)
        .set('Authorization', `Bearer ${user1Token}`);
      assert.equal(detailRes.status, 200);
      assert.equal(detailRes.body.data.place._id, createdPlaceId);
      assert.equal(detailRes.body.data.place.myReview, null);
    });

    test('GET /api/v1/places/nearby - Truy vấn không gian $geoNear quanh HUST', async () => {
      const res = await request(app).get(
        '/api/v1/places/nearby?lat=21.0055&lng=105.8431&radius=2000'
      );
      assert.equal(res.status, 200);
      assert.equal(res.body.success, true);
      assert.ok(res.body.data.length >= 1);
      assert.equal(typeof res.body.data[0].distanceMeters, 'number');
    });

    test('PUT /api/v1/places/:id - Chặn người không tạo quán (403) & cho phép người tạo sửa', async () => {
      const forbiddenRes = await request(app)
        .put(`/api/v1/places/${createdPlaceId}`)
        .set('Authorization', `Bearer ${user2Token}`)
        .send({ name: 'Hack tên quán' });
      assert.equal(forbiddenRes.status, 403);

      const okRes = await request(app)
        .put(`/api/v1/places/${createdPlaceId}`)
        .set('Authorization', `Bearer ${user1Token}`)
        .send({ name: 'Bún Cá Cay HUST (Đã cập nhật)' });
      assert.equal(okRes.status, 200);
      assert.equal(okRes.body.data.place.name, 'Bún Cá Cay HUST (Đã cập nhật)');
    });
  });

  describe('F09 & F10: Reviews 4 tiêu chí & tính lại điểm trung bình', () => {
    test('POST /api/v1/places/:id/reviews - Tạo review, tính điểm và chặn trùng lặp', async () => {
      const res = await request(app)
        .post(`/api/v1/places/${createdPlaceId}/reviews`)
        .set('Authorization', `Bearer ${user2Token}`)
        .send({
          ratings: { taste: 5, price: 4, hygiene: 4, service: 5 },
          content: 'Nước dùng đậm đà, giá hợp lý và phục vụ rất nhanh nhẹn.',
          images: ['https://images.unsplash.com/photo-1569718212165-3a8278d5f624?w=400'],
        });

      assert.equal(res.status, 201);
      assert.equal(res.body.data.updatedPlaceStats.totalReviews, 1);
      assert.equal(res.body.data.updatedPlaceStats.averageRatings.overall, 4.5);
      createdReviewId = res.body.data.review._id;

      // User2 không được viết review thứ 2 cho cùng 1 quán
      const dupRes = await request(app)
        .post(`/api/v1/places/${createdPlaceId}/reviews`)
        .set('Authorization', `Bearer ${user2Token}`)
        .send({
          ratings: { taste: 3, price: 3, hygiene: 3, service: 3 },
          content: 'Đánh giá lần 2 cho cùng một quán ăn.',
        });
      assert.equal(dupRes.status, 400);
    });

    test('GET /api/v1/places/:id/reviews & PUT /api/v1/reviews/:id - Lọc và sửa điểm', async () => {
      const listRes = await request(app).get(
        `/api/v1/places/${createdPlaceId}/reviews?hasImages=true`
      );
      assert.equal(listRes.status, 200);
      assert.equal(listRes.body.data.length, 1);

      const updateRes = await request(app)
        .put(`/api/v1/reviews/${createdReviewId}`)
        .set('Authorization', `Bearer ${user2Token}`)
        .send({
          ratings: { taste: 5, price: 5, hygiene: 5, service: 5 },
        });
      assert.equal(updateRes.status, 200);
      assert.equal(updateRes.body.data.updatedPlaceStats.averageRatings.overall, 5);
    });
  });

  describe('F20 - F25: Notifications, Socket.io, Reports & Admin Dashboard', () => {
    test('POST /api/v1/users/:id/follow - Tạo notification trong DB & emit Socket nếu có', async () => {
      const server = http.createServer(app);
      const io = new SocketIOServer(server);
      initSocket(io);

      const followRes = await request(app)
        .post(`/api/v1/users/${user1Id}/follow`)
        .set('Authorization', `Bearer ${user2Token}`);
      assert.equal(followRes.status, 200);

      const notifRes = await request(app)
        .get('/api/v1/notifications')
        .set('Authorization', `Bearer ${user1Token}`);
      assert.equal(notifRes.status, 200);
      assert.ok(notifRes.body.data.length >= 1);
      assert.ok(notifRes.body.meta.unreadCount >= 1);
      notificationId = notifRes.body.data[0]._id;

      const markOneRes = await request(app)
        .patch(`/api/v1/notifications/${notificationId}/read`)
        .set('Authorization', `Bearer ${user1Token}`);
      assert.equal(markOneRes.status, 200);
      assert.equal(markOneRes.body.data.isRead, true);

      const markAllRes = await request(app)
        .patch('/api/v1/notifications/read-all')
        .set('Authorization', `Bearer ${user1Token}`);
      assert.equal(markAllRes.status, 200);
      assert.equal(markAllRes.body.data.unreadCount, 0);

      io.close();
      server.close();
    });

    test('Chống spam: Follow → bỏ → Follow lại chỉ tạo 1 thông báo chưa đọc', async () => {
      // Lúc này user2 đang theo dõi user1 và mọi thông báo của user1 đã đọc (test trước)
      const toggle = () =>
        request(app)
          .post(`/api/v1/users/${user1Id}/follow`)
          .set('Authorization', `Bearer ${user2Token}`);

      await toggle(); // bỏ theo dõi
      await toggle(); // theo dõi lại -> tạo 1 thông báo mới (vì cái cũ đã đọc)
      await toggle(); // bỏ theo dõi
      const last = await toggle(); // theo dõi lại -> KHÔNG tạo thêm
      assert.equal(last.body.data.isFollowing, true);

      const notifRes = await request(app)
        .get('/api/v1/notifications')
        .set('Authorization', `Bearer ${user1Token}`);
      assert.equal(notifRes.body.meta.unreadCount, 1);
    });

    test('POST /api/v1/reports & Admin Stats/Reports/Hide Review', async () => {
      const repRes = await request(app)
        .post('/api/v1/reports')
        .set('Authorization', `Bearer ${user1Token}`)
        .send({
          targetType: 'REVIEW',
          targetReviewId: createdReviewId,
          reason: 'INAPPROPRIATE',
          description: 'Nội dung kiểm tra quy trình duyệt báo cáo Admin.',
        });
      assert.equal(repRes.status, 201);
      reportId = repRes.body.data.report._id;

      // User thường bị chặn vào /admin (403)
      const userBlocked = await request(app)
        .get('/api/v1/admin/stats')
        .set('Authorization', `Bearer ${user1Token}`);
      assert.equal(userBlocked.status, 403);

      // Admin lấy KPI stats
      const statsRes = await request(app)
        .get('/api/v1/admin/stats')
        .set('Authorization', `Bearer ${adminToken}`);
      assert.equal(statsRes.status, 200);
      assert.ok(statsRes.body.data.pendingReportsCount >= 1);

      // Admin duyệt ẩn review vi phạm -> place ratings tự tính lại về 0
      const resolveRes = await request(app)
        .patch(`/api/v1/admin/reports/${reportId}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ action: 'HIDE_TARGET' });
      assert.equal(resolveRes.status, 200);
      assert.equal(resolveRes.body.data.report.status, 'RESOLVED');

      const placeAfterHide = await request(app).get(`/api/v1/places/${createdPlaceId}`);
      assert.equal(placeAfterHide.body.data.place.totalReviews, 0);
      assert.equal(placeAfterHide.body.data.place.averageRatings.overall, 0);
    });

    test('GET /api/v1/admin/users & PATCH /api/v1/admin/users/:id/status - Khóa & mở khóa tài khoản', async () => {
      const usersRes = await request(app)
        .get('/api/v1/admin/users?q=be2_user2')
        .set('Authorization', `Bearer ${adminToken}`);
      assert.equal(usersRes.status, 200);
      assert.equal(usersRes.body.data.length, 1);

      // Khóa user2
      const banRes = await request(app)
        .patch(`/api/v1/admin/users/${user2Id}/status`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ status: 'BANNED' });
      assert.equal(banRes.status, 200);
      assert.equal(banRes.body.data.user.status, 'BANNED');

      // Token cũ của user2 bị chặn ngay ở middleware & refresh token bị thu hồi
      const blockedReq = await request(app)
        .post('/api/v1/places')
        .set('Authorization', `Bearer ${user2Token}`)
        .send({});
      assert.equal(blockedReq.status, 403);

      const refreshBlocked = await request(app)
        .post('/api/v1/auth/refresh')
        .send({ refreshToken: user2RefreshToken });
      assert.equal(refreshBlocked.status, 401);

      // Mở khóa user2
      const unbanRes = await request(app)
        .patch(`/api/v1/admin/users/${user2Id}/status`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ status: 'ACTIVE' });
      assert.equal(unbanRes.status, 200);
      assert.equal(unbanRes.body.data.user.status, 'ACTIVE');
    });

    test('DELETE /api/v1/places/:id - Admin xóa mềm quán ăn', async () => {
      const delRes = await request(app)
        .delete(`/api/v1/places/${createdPlaceId}`)
        .set('Authorization', `Bearer ${adminToken}`);
      assert.equal(delRes.status, 200);

      const afterDel = await request(app).get(`/api/v1/places/${createdPlaceId}`);
      assert.equal(afterDel.status, 404);
    });
  });

  describe('Friends & Direct Messages Integration Suite', () => {
    test('POST /api/v1/friends/request, accept, list, profile status & delete - Luồng kết bạn đầy đủ', async () => {
      // Guest / chưa đăng nhập bị chặn 401
      const unauthReq = await request(app).get('/api/v1/friends');
      assert.equal(unauthReq.status, 401);

      // User1 gửi lời mời kết bạn tới User2
      const reqRes = await request(app)
        .post(`/api/v1/friends/request/${user2Id}`)
        .set('Authorization', `Bearer ${user1Token}`);
      assert.equal(reqRes.status, 200);
      assert.equal(reqRes.body.data.friendshipStatus, 'PENDING_SENT');

      // Kiểm tra trạng thái bạn bè trên hồ sơ public khi User1 xem User2
      const profilePending = await request(app)
        .get('/api/v1/users/be2_user2')
        .set('Authorization', `Bearer ${user1Token}`);
      assert.equal(profilePending.status, 200);
      assert.equal(profilePending.body.data.user.friendshipStatus, 'PENDING_SENT');

      // User2 nhận được lời mời trong /friends/requests và thông báo FRIEND_REQUEST
      const requestsRes = await request(app)
        .get('/api/v1/friends/requests')
        .set('Authorization', `Bearer ${user2Token}`);
      assert.equal(requestsRes.status, 200);
      assert.ok(
        requestsRes.body.data.incoming.some(
          (item: { user: { _id: string } }) => item.user._id === user1Id
        )
      );

      const u2Notif = await request(app)
        .get('/api/v1/notifications')
        .set('Authorization', `Bearer ${user2Token}`);
      assert.equal(u2Notif.status, 200);
      assert.ok(
        u2Notif.body.data.some((n: { type: string }) => n.type === 'FRIEND_REQUEST')
      );

      // User2 chấp nhận kết bạn từ User1
      const acceptRes = await request(app)
        .post(`/api/v1/friends/accept/${user1Id}`)
        .set('Authorization', `Bearer ${user2Token}`);
      assert.equal(acceptRes.status, 200);
      assert.equal(acceptRes.body.data.friendshipStatus, 'ACCEPTED');

      // Cả 2 đều thấy nhau trong GET /api/v1/friends và profile trả về ACCEPTED
      const friendsRes = await request(app)
        .get('/api/v1/friends')
        .set('Authorization', `Bearer ${user1Token}`);
      assert.equal(friendsRes.status, 200);
      assert.ok(
        friendsRes.body.data.friends.some((f: { _id: string }) => f._id === user2Id)
      );

      const profileAccepted = await request(app)
        .get('/api/v1/users/be2_user2')
        .set('Authorization', `Bearer ${user1Token}`);
      assert.equal(profileAccepted.body.data.user.friendshipStatus, 'ACCEPTED');

      const u1Notif = await request(app)
        .get('/api/v1/notifications')
        .set('Authorization', `Bearer ${user1Token}`);
      assert.ok(
        u1Notif.body.data.some((n: { type: string }) => n.type === 'FRIEND_ACCEPT')
      );

      // User1 hủy kết bạn -> friendshipStatus về NONE và danh sách gợi ý xuất hiện lại User2
      const delRes = await request(app)
        .delete(`/api/v1/friends/${user2Id}`)
        .set('Authorization', `Bearer ${user1Token}`);
      assert.equal(delRes.status, 200);
      assert.equal(delRes.body.data.friendshipStatus, 'NONE');

      const friendsAfterDel = await request(app)
        .get('/api/v1/friends')
        .set('Authorization', `Bearer ${user1Token}`);
      assert.equal(
        friendsAfterDel.body.data.friends.some((f: { _id: string }) => f._id === user2Id),
        false
      );

      const sugRes = await request(app)
        .get('/api/v1/friends/suggestions?q=be2_user2')
        .set('Authorization', `Bearer ${user1Token}`);
      assert.equal(sugRes.status, 200);
      assert.ok(
        sugRes.body.data.users.some((u: { _id: string }) => u._id === user2Id)
      );
    });

    test('POST/GET /api/v1/messages - Nhắn tin 1-1, đếm tin chưa đọc và tự đánh dấu đã đọc', async () => {
      // Guest / chưa đăng nhập bị chặn 401
      const unauthMsg = await request(app).get('/api/v1/messages/conversations');
      assert.equal(unauthMsg.status, 401);

      // Tin nhắn rỗng bị validate từ chối
      const emptyMsgRes = await request(app)
        .post(`/api/v1/messages/${user2Id}`)
        .set('Authorization', `Bearer ${user1Token}`)
        .send({ content: '   ' });
      assert.equal(emptyMsgRes.status, 400);

      // User1 gửi tin nhắn cho User2
      const sendRes = await request(app)
        .post(`/api/v1/messages/${user2Id}`)
        .set('Authorization', `Bearer ${user1Token}`)
        .send({ content: 'Đi ăn bún chả Tạ Quang Bửu không?' });
      assert.equal(sendRes.status, 201);
      assert.equal(sendRes.body.data.message.content, 'Đi ăn bún chả Tạ Quang Bửu không?');
      assert.equal(sendRes.body.data.message.isRead, false);

      // User2 có 1 tin nhắn chưa đọc và thấy cuộc trò chuyện với User1
      const unreadBefore = await request(app)
        .get('/api/v1/messages/unread-count')
        .set('Authorization', `Bearer ${user2Token}`);
      assert.equal(unreadBefore.status, 200);
      assert.equal(unreadBefore.body.data.unreadCount, 1);

      const convRes = await request(app)
        .get('/api/v1/messages/conversations')
        .set('Authorization', `Bearer ${user2Token}`);
      assert.equal(convRes.status, 200);
      assert.equal(convRes.body.data.totalUnread, 1);
      assert.ok(
        convRes.body.data.conversations.some(
          (c: { peer: { _id: string }; unreadCount: number }) =>
            c.peer._id === user1Id && c.unreadCount === 1
        )
      );

      // User2 mở hội thoại với User1 -> nhận lịch sử + meta pagination và tự đánh dấu đã đọc
      const historyRes = await request(app)
        .get(`/api/v1/messages/${user1Id}`)
        .set('Authorization', `Bearer ${user2Token}`);
      assert.equal(historyRes.status, 200);
      assert.equal(historyRes.body.data.peer._id, user1Id);
      assert.equal(historyRes.body.data.messages.length, 1);
      assert.equal(historyRes.body.data.messages[0].content, 'Đi ăn bún chả Tạ Quang Bửu không?');
      assert.equal(historyRes.body.meta.hasMore, false);

      // Sau khi mở đọc, số tin nhắn chưa đọc của User2 về 0
      const unreadAfter = await request(app)
        .get('/api/v1/messages/unread-count')
        .set('Authorization', `Bearer ${user2Token}`);
      assert.equal(unreadAfter.status, 200);
      assert.equal(unreadAfter.body.data.unreadCount, 0);
    });
  });
});
