import { test, describe, before, after } from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import request from 'supertest';
import { MongoMemoryServer } from 'mongodb-memory-server';
import mongoose from 'mongoose';

process.env.JWT_ACCESS_SECRET = 'test_access_secret_123';
process.env.JWT_REFRESH_SECRET = 'test_refresh_secret_123';
process.env.NODE_ENV = 'test';

import app from '../src/app';
import User from '../src/models/User';
import Place from '../src/models/Place';
import { hashPassword } from '../src/utils/passwordHash';

describe('BE1 Test Suite - Full F01-F05 & F14-F19 Implementation', () => {
  let mongod: MongoMemoryServer;
  let user1Token = '';
  let user1RefreshToken = '';
  let user1Id = '';
  let user2Token = '';
  let user2Id = '';
  let samplePlaceId = '';
  let expPostId = '';
  let recipePostId = '';
  let rootCommentId = '';
  let replyCommentId = '';

  before(async () => {
    mongod = await MongoMemoryServer.create();
    const uri = mongod.getUri();
    await mongoose.connect(uri);
  });

  after(async () => {
    await mongoose.disconnect();
    await mongod.stop();
  });

  describe('F01 & F02: Auth APIs', () => {
    test('POST /api/v1/auth/register - Đăng ký tài khoản thành công', async () => {
      const res = await request(app).post('/api/v1/auth/register').send({
        username: 'vuong_lead',
        email: 'vuong@hustfood.vn',
        password: 'password123',
        fullName: 'Nguyễn Duy Vương',
      });

      assert.equal(res.status, 201);
      assert.equal(res.body.success, true);
      assert.equal(res.body.data.user.username, 'vuong_lead');
      assert.equal(res.body.data.user.role, 'USER');
      assert.ok(res.body.data.accessToken);
      assert.ok(res.body.data.refreshToken);

      user1Token = res.body.data.accessToken;
      user1RefreshToken = res.body.data.refreshToken;
      user1Id = res.body.data.user._id;
    });

    test('POST /api/v1/auth/register - Báo lỗi trùng username', async () => {
      const res = await request(app).post('/api/v1/auth/register').send({
        username: 'vuong_lead',
        email: 'other@hustfood.vn',
        password: 'password123',
        fullName: 'Other User',
      });

      assert.equal(res.status, 400);
      assert.equal(res.body.success, false);
      assert.equal(res.body.error.code, 'DUPLICATE_USERNAME');
    });

    test('POST /api/v1/auth/login - Đăng nhập thành công & chặn BANNED', async () => {
      const res = await request(app).post('/api/v1/auth/login').send({
        emailOrUsername: 'vuong@hustfood.vn',
        password: 'password123',
      });
      assert.equal(res.status, 200);
      assert.ok(res.body.data.accessToken);
      assert.ok(res.body.data.refreshToken);
      user1Token = res.body.data.accessToken;
      user1RefreshToken = res.body.data.refreshToken;

      const passwordHash = await hashPassword('password123');
      await User.create({
        username: 'banned_user',
        email: 'banned@hustfood.vn',
        passwordHash,
        fullName: 'Banned User',
        status: 'BANNED',
      });

      const bannedRes = await request(app).post('/api/v1/auth/login').send({
        emailOrUsername: 'banned_user',
        password: 'password123',
      });
      assert.equal(bannedRes.status, 403);
      assert.equal(bannedRes.body.error.code, 'FORBIDDEN_BANNED');
    });

    test('POST /api/v1/auth/refresh & logout', async () => {
      const refreshRes = await request(app).post('/api/v1/auth/refresh').send({
        refreshToken: user1RefreshToken,
      });
      assert.equal(refreshRes.status, 200);
      user1Token = refreshRes.body.data.accessToken;
      user1RefreshToken = refreshRes.body.data.refreshToken;

      const logoutRes = await request(app)
        .post('/api/v1/auth/logout')
        .set('Authorization', `Bearer ${user1Token}`);
      assert.equal(logoutRes.status, 200);
      assert.equal(logoutRes.body.data.loggedOut, true);

      // Re-login to continue authenticated tests
      const loginRes = await request(app).post('/api/v1/auth/login').send({
        emailOrUsername: 'vuong_lead',
        password: 'password123',
      });
      user1Token = loginRes.body.data.accessToken;
    });

    test('POST /api/v1/auth/forgot-password & reset-password', async () => {
      const forgotRes = await request(app)
        .post('/api/v1/auth/forgot-password')
        .send({ email: 'vuong@hustfood.vn' });
      assert.equal(forgotRes.status, 200);

      // Set known OTP hash directly to verify reset-password flow
      const rawOtp = '123456';
      const hashedOtp = crypto.createHash('sha256').update(rawOtp).digest('hex');
      await User.findByIdAndUpdate(user1Id, {
        resetPasswordToken: hashedOtp,
        resetPasswordExpires: new Date(Date.now() + 10 * 60 * 1000),
      });

      const resetRes = await request(app)
        .post('/api/v1/auth/reset-password')
        .send({ token: rawOtp, newPassword: 'newpassword123' });
      assert.equal(resetRes.status, 200);
      assert.equal(resetRes.body.data.resetSuccess, true);

      const loginRes = await request(app).post('/api/v1/auth/login').send({
        emailOrUsername: 'vuong_lead',
        password: 'newpassword123',
      });
      assert.equal(loginRes.status, 200);
      user1Token = loginRes.body.data.accessToken;
    });

    test('POST /api/v1/auth/change-password - Đổi mật khẩu khi đã đăng nhập', async () => {
      const wrongRes = await request(app)
        .post('/api/v1/auth/change-password')
        .set('Authorization', `Bearer ${user1Token}`)
        .send({ currentPassword: 'wrongpassword', newPassword: 'password456' });
      assert.equal(wrongRes.status, 400);

      const okRes = await request(app)
        .post('/api/v1/auth/change-password')
        .set('Authorization', `Bearer ${user1Token}`)
        .send({ currentPassword: 'newpassword123', newPassword: 'password456' });
      assert.equal(okRes.status, 200);
      assert.equal(okRes.body.data.changed, true);

      const loginNew = await request(app).post('/api/v1/auth/login').send({
        emailOrUsername: 'vuong_lead',
        password: 'password456',
      });
      assert.equal(loginNew.status, 200);
      user1Token = loginNew.body.data.accessToken;
    });
  });

  describe('F03, F04, F05: Profile, Follow & Bookmarks', () => {
    test('GET & PUT /api/v1/users/me, GET /users/:username', async () => {
      const meRes = await request(app)
        .get('/api/v1/users/me')
        .set('Authorization', `Bearer ${user1Token}`);
      assert.equal(meRes.status, 200);
      assert.equal(meRes.body.data.user.username, 'vuong_lead');

      const updateRes = await request(app)
        .put('/api/v1/users/me')
        .set('Authorization', `Bearer ${user1Token}`)
        .send({ bio: 'Tín đồ ẩm thực Bách Khoa' });
      assert.equal(updateRes.status, 200);
      assert.equal(updateRes.body.data.user.bio, 'Tín đồ ẩm thực Bách Khoa');

      const u2Res = await request(app).post('/api/v1/auth/register').send({
        username: 'tuan_fe',
        email: 'tuan@hustfood.vn',
        password: 'password123',
        fullName: 'Tuấn Frontend',
      });
      user2Token = u2Res.body.data.accessToken;
      user2Id = u2Res.body.data.user._id;

      const profileRes = await request(app)
        .get('/api/v1/users/tuan_fe')
        .set('Authorization', `Bearer ${user1Token}`);
      assert.equal(profileRes.status, 200);
      assert.equal(profileRes.body.data.user.isFollowing, false);
    });

    test('POST /api/v1/users/:id/follow & GET followers/following', async () => {
      const followRes = await request(app)
        .post(`/api/v1/users/${user2Id}/follow`)
        .set('Authorization', `Bearer ${user1Token}`);
      assert.equal(followRes.status, 200);
      assert.equal(followRes.body.data.isFollowing, true);
      assert.equal(followRes.body.data.followersCount, 1);

      const followersRes = await request(app).get(`/api/v1/users/${user2Id}/followers`);
      assert.equal(followersRes.status, 200);
      assert.equal(followersRes.body.data.length, 1);
      assert.equal(followersRes.body.data[0].username, 'vuong_lead');

      const followingRes = await request(app).get(`/api/v1/users/${user1Id}/following`);
      assert.equal(followingRes.status, 200);
      assert.equal(followingRes.body.data.length, 1);
      assert.equal(followingRes.body.data[0].username, 'tuan_fe');
    });

    test('POST /api/v1/bookmarks/toggle & GET /api/v1/bookmarks', async () => {
      const place = await Place.create({
        name: 'Bún Chả Tạ Quang Bửu',
        category: 'RESTAURANT',
        address: '15 Tạ Quang Bửu, Hai Bà Trưng, Hà Nội',
        coverImage: 'https://example.com/buncha.jpg',
        priceRange: { min: 30000, max: 50000 },
        location: { type: 'Point', coordinates: [105.847, 21.004] },
        createdBy: user1Id,
      });
      samplePlaceId = String(place._id);

      const toggleRes = await request(app)
        .post('/api/v1/bookmarks/toggle')
        .set('Authorization', `Bearer ${user1Token}`)
        .send({ targetType: 'PLACE', targetId: samplePlaceId });
      assert.equal(toggleRes.status, 200);
      assert.equal(toggleRes.body.data.isBookmarked, true);

      const listRes = await request(app)
        .get('/api/v1/bookmarks?type=PLACE')
        .set('Authorization', `Bearer ${user1Token}`);
      assert.equal(listRes.status, 200);
      assert.equal(listRes.body.data.length, 1);
      assert.equal(listRes.body.data[0].place.name, 'Bún Chả Tạ Quang Bửu');

      const userPlacesRes = await request(app)
        .get('/api/v1/users/vuong_lead/places')
        .set('Authorization', `Bearer ${user1Token}`);
      assert.equal(userPlacesRes.status, 200);
      assert.equal(userPlacesRes.body.data.length, 1);
      assert.equal(userPlacesRes.body.data[0].name, 'Bún Chả Tạ Quang Bửu');
      assert.equal(userPlacesRes.body.data[0].isBookmarked, true);
    });
  });

  describe('F14 - F19: Upload, Posts, Search, Trending Tags, Yummy & Comments', () => {
    test('POST /api/v1/upload/images', async () => {
      const res = await request(app)
        .post('/api/v1/upload/images')
        .set('Authorization', `Bearer ${user1Token}`)
        .attach('images', Buffer.from('fake-png-content'), 'food.png');
      assert.equal(res.status, 200);
      assert.equal(res.body.data.urls.length, 1);
    });

    test('POST /api/v1/posts - EXPERIENCE (with placeId) & RECIPE', async () => {
      const expRes = await request(app)
        .post('/api/v1/posts')
        .set('Authorization', `Bearer ${user1Token}`)
        .send({
          postType: 'EXPERIENCE',
          title: 'Trải nghiệm Bún Chả Tạ Quang Bửu',
          content: 'Nước chấm đậm đà, thịt nướng thơm phức',
          images: ['https://example.com/1.jpg'],
          tags: ['#an-trua', 'bach-khoa'],
          placeId: samplePlaceId,
        });
      assert.equal(expRes.status, 201);
      assert.equal(expRes.body.data.post.postType, 'EXPERIENCE');
      assert.equal(expRes.body.data.post.place.name, 'Bún Chả Tạ Quang Bửu');
      expPostId = expRes.body.data.post._id;

      const recRes = await request(app)
        .post('/api/v1/posts')
        .set('Authorization', `Bearer ${user1Token}`)
        .send({
          postType: 'RECIPE',
          title: 'Cách làm Bún Chả tại nhà',
          content: 'Công thức chuẩn vị Hà Nội',
          images: ['https://example.com/2.jpg'],
          tags: ['an-trua', 'cong-thuc'],
          recipeInfo: {
            cookingTimeMinutes: 45,
            estimatedCost: 80000,
            servings: 2,
            difficulty: 'MEDIUM',
            ingredients: [{ name: 'Thịt ba chỉ', amount: '500g' }],
            steps: [{ stepNumber: 1, instruction: 'Ướp thịt với nước mắm' }],
          },
        });
      assert.equal(recRes.status, 201);
      assert.equal(recRes.body.data.post.postType, 'RECIPE');
      recipePostId = recRes.body.data.post._id;
    });

    test('GET /api/v1/posts/feed, /search, /tags/trending & /users/:username/posts', async () => {
      const feedRes = await request(app).get('/api/v1/posts/feed?postType=ALL');
      assert.equal(feedRes.status, 200);
      assert.equal(feedRes.body.data.length, 2);

      const searchRes = await request(app).get('/api/v1/posts/search?q=Bún+Chả');
      assert.equal(searchRes.status, 200);
      assert.ok(searchRes.body.data.length >= 1);

      const tagRes = await request(app).get('/api/v1/posts/tags/trending');
      assert.equal(tagRes.status, 200);
      assert.equal(tagRes.body.data[0].tag, 'an-trua');
      assert.equal(tagRes.body.data[0].postsCount, 2);

      const userPostsRes = await request(app).get('/api/v1/users/vuong_lead/posts?postType=RECIPE');
      assert.equal(userPostsRes.status, 200);
      assert.equal(userPostsRes.body.data.length, 1);
    });

    test('POST /api/v1/posts/:id/yummy & PUT /api/v1/posts/:id', async () => {
      const yummyRes = await request(app)
        .post(`/api/v1/posts/${expPostId}/yummy`)
        .set('Authorization', `Bearer ${user2Token}`);
      assert.equal(yummyRes.status, 200);
      assert.equal(yummyRes.body.data.isYummied, true);
      assert.equal(yummyRes.body.data.yummyCount, 1);

      const forbiddenPut = await request(app)
        .put(`/api/v1/posts/${expPostId}`)
        .set('Authorization', `Bearer ${user2Token}`)
        .send({ title: 'Hack' });
      assert.equal(forbiddenPut.status, 403);

      const putRes = await request(app)
        .put(`/api/v1/posts/${expPostId}`)
        .set('Authorization', `Bearer ${user1Token}`)
        .send({ title: 'Trải nghiệm Bún Chả Tạ Quang Bửu (Updated)' });
      assert.equal(putRes.status, 200);
      assert.equal(
        putRes.body.data.post.title,
        'Trải nghiệm Bún Chả Tạ Quang Bửu (Updated)'
      );
    });

    test('GET, POST /api/v1/posts/:id/comments & DELETE /api/v1/comments/:id', async () => {
      const c1Res = await request(app)
        .post(`/api/v1/posts/${expPostId}/comments`)
        .set('Authorization', `Bearer ${user2Token}`)
        .send({ content: 'Quán này ngon thật!' });
      assert.equal(c1Res.status, 201);
      assert.equal(c1Res.body.data.postCommentsCount, 1);
      rootCommentId = c1Res.body.data.comment._id;

      const replyRes = await request(app)
        .post(`/api/v1/posts/${expPostId}/comments`)
        .set('Authorization', `Bearer ${user1Token}`)
        .send({ content: 'Chuẩn luôn bạn ơi!', parentId: rootCommentId });
      assert.equal(replyRes.status, 201);
      assert.equal(replyRes.body.data.postCommentsCount, 2);
      replyCommentId = replyRes.body.data.comment._id;

      const listRoot = await request(app).get(`/api/v1/posts/${expPostId}/comments`);
      assert.equal(listRoot.status, 200);
      assert.equal(listRoot.body.data.length, 1);
      assert.equal(listRoot.body.data[0].repliesCount, 1);

      const listReplies = await request(app).get(
        `/api/v1/posts/${expPostId}/comments?parentId=${rootCommentId}`
      );
      assert.equal(listReplies.status, 200);
      assert.equal(listReplies.body.data.length, 1);

      const delReply = await request(app)
        .delete(`/api/v1/comments/${replyCommentId}`)
        .set('Authorization', `Bearer ${user1Token}`);
      assert.equal(delReply.status, 200);
      assert.equal(delReply.body.data.postCommentsCount, 1);
    });

    test('DELETE /api/v1/posts/:id', async () => {
      const delRes = await request(app)
        .delete(`/api/v1/posts/${recipePostId}`)
        .set('Authorization', `Bearer ${user1Token}`);
      assert.equal(delRes.status, 200);
      assert.equal(delRes.body.data.deletedPostId, recipePostId);
    });
  });
});
