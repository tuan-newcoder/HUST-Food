/// <reference types="node" />
/**
 * Kiểm thử thủ công Socket.io (F21) – KHÔNG nằm trong bộ test tự động.
 * Cách chạy (server phải đang chạy ở cổng 5000):
 *   npm i socket.io-client --no-save
 *   npx tsx tests/socket.manual.ts
 */
import { io } from "socket.io-client";

const BASE = "http://localhost:5000";
const API = `${BASE}/api/v1`;

// Đăng nhập, trả về { token, userId }
const login = async (emailOrUsername: string) => {
  const res = await fetch(`${API}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ emailOrUsername, password: "password123" }),
  });
  const body = await res.json();
  if (!body.success)
    throw new Error(
      `Đăng nhập ${emailOrUsername} thất bại: ${JSON.stringify(body)}`,
    );
  return {
    token: body.data.accessToken as string,
    userId: String(body.data.user._id),
  };
};

// Admin bấm Follow user (bấm lại nếu lần đầu là bỏ theo dõi) để server phát thông báo FOLLOW
const adminFollowUser = async (adminToken: string, userId: string) => {
  for (let i = 0; i < 2; i++) {
    const res = await fetch(`${API}/users/${userId}/follow`, {
      method: "POST",
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    const body = await res.json();
    if (body.data?.isFollowing === true) return;
  }
};

const main = async () => {
  const user = await login("be2_user");
  const admin = await login("be2_admin");

  // TEST 1: kết nối KHÔNG có token -> phải bị từ chối
  await new Promise<void>((resolve) => {
    const s = io(BASE, { transports: ["websocket"], reconnection: false });
    s.on("connect", () => {
      console.log("❌ TEST 1 SAI: kết nối không token mà vẫn vào được");
      s.close();
      resolve();
    });
    s.on("connect_error", (err) => {
      console.log(`✅ TEST 1 ĐẠT: không có token bị từ chối (${err.message})`);
      resolve();
    });
  });

  // TEST 2: kết nối có token + nhận thông báo realtime khi admin follow
  const s = io(BASE, {
    transports: ["websocket"],
    reconnection: false,
    auth: { token: user.token },
  });

  const timer = setTimeout(() => {
    console.log("❌ TEST 2 SAI: sau 10 giây không nhận được new_notification");
    s.close();
    process.exit(1);
  }, 10000);

  s.on("connect_error", (err) => {
    console.log(
      `❌ TEST 2 SAI: có token nhưng không kết nối được (${err.message})`,
    );
    process.exit(1);
  });

  s.on("connect", async () => {
    console.log(
      "✅ Đã kết nối socket bằng token của be2_user, đang chờ thông báo...",
    );
    await adminFollowUser(admin.token, user.userId);
  });

  s.on("new_notification", (data) => {
    clearTimeout(timer);
    console.log("✅ TEST 2 ĐẠT: nhận được new_notification:");
    console.log(JSON.stringify(data, null, 2));
    s.close();
    process.exit(0);
  });
};

main().catch((err) => {
  console.error("Lỗi:", err.message);
  process.exit(1);
});
