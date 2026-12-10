/// <reference types="node" />
/**
 * Kiểm thử thủ công Socket.io (F21) – KHÔNG nằm trong bộ test tự động.
 *
 * Cách chạy (trong thư mục server):
 *   npm i socket.io-client --no-save
 *
 *   - Test server trên máy:   npx tsx tests/socket.manual.ts
 *   - Test server trên cloud: set "API_BASE=https://hust-food.onrender.com"
 *                             npx tsx tests/socket.manual.ts
 *
 * Mong đợi:
 *   ✅ TEST 1 ĐẠT: kết nối không có token bị từ chối
 *   ✅ TEST 2 ĐẠT: be2_user nhận được new_notification khi be2_admin bấm Follow
 */
import { io } from "socket.io-client";

// Địa chỉ server: lấy từ biến môi trường API_BASE, mặc định là máy local
const BASE = (process.env.API_BASE || "http://localhost:5000").replace(
  /\/+$/,
  "",
);
const API = `${BASE}/api/v1`;

// Server Render miễn phí có thể đang ngủ (~50 giây mới thức) -> chờ lâu hơn
const TIMEOUT_MS = BASE.includes("localhost") ? 10_000 : 90_000;

// Tài khoản dùng để test (đổi qua biến môi trường nếu cần)
const USER_LOGIN = process.env.TEST_USER || "be2_user";
const ADMIN_LOGIN = process.env.TEST_ADMIN || "be2_admin";
const PASSWORD = process.env.TEST_PASSWORD || "password123";

// Đăng nhập, trả về { token, userId }
const login = async (emailOrUsername: string) => {
  const res = await fetch(`${API}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ emailOrUsername, password: PASSWORD }),
  });
  const body = await res.json();
  if (!body.success) {
    throw new Error(
      `Đăng nhập ${emailOrUsername} thất bại: ${JSON.stringify(body)}`,
    );
  }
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
  console.log(`Đang test socket tại: ${BASE}`);
  if (!BASE.includes("localhost")) {
    console.log("(Server cloud có thể đang ngủ, lần đầu chờ tới ~50 giây...)");
  }

  const user = await login(USER_LOGIN);
  const admin = await login(ADMIN_LOGIN);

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
    console.log(
      `❌ TEST 2 SAI: sau ${TIMEOUT_MS / 1000} giây không nhận được new_notification`,
    );
    s.close();
    process.exit(1);
  }, TIMEOUT_MS);

  s.on("connect_error", (err) => {
    console.log(
      `❌ TEST 2 SAI: có token nhưng không kết nối được (${err.message})`,
    );
    process.exit(1);
  });

  s.on("connect", async () => {
    console.log(
      `✅ Đã kết nối socket bằng token của ${USER_LOGIN}, đang chờ thông báo...`,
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
