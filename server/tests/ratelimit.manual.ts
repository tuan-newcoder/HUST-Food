/// <reference types="node" />
/**
 * Kiểm thử thủ công Rate Limiting – gửi 25 lần đăng nhập sai liên tiếp.
 * Mong đợi: 20 lần đầu trả 401, từ lần 21 trả 429.
 * Chạy (server đang chạy cổng 5000):  npx tsx tests/ratelimit.manual.ts
 * Sau khi test xong: KHỞI ĐỘNG LẠI server để xóa bộ đếm (nếu không sẽ bị chặn đăng nhập 15 phút).
 */
const LOGIN_URL = "http://localhost:5000/api/v1/auth/login";

const main = async () => {
  for (let i = 1; i <= 25; i++) {
    const res = await fetch(LOGIN_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        emailOrUsername: "be2_user",
        password: "sai_mat_khau",
      }),
    });
    const remaining = res.headers.get("ratelimit-remaining");
    console.log(
      `Lần ${String(i).padStart(2)}: HTTP ${res.status}  (còn lại: ${remaining})`,
    );
  }
};

main();
