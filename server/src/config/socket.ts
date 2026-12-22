import { Server as SocketIOServer, Socket } from "socket.io";
import { verifyAccessToken } from "./jwt";
import User from "../models/User";

let ioInstance: SocketIOServer | null = null;

export const initSocket = (io: SocketIOServer): void => {
  ioInstance = io;

  // ==========================================================
  // Middleware xác thực: chạy 1 lần lúc client bắt tay (handshake)
  // Client kết nối: io(VITE_SOCKET_URL, { auth: { token: accessToken } })
  // -> Server tự lấy userId từ JWT, KHÔNG tin userId do client gửi lên
  // ==========================================================
  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth?.token;
      if (typeof token !== "string" || token.length === 0) {
        next(new Error("UNAUTHORIZED"));
        return;
      }

      const payload = verifyAccessToken(token);
      const user = await User.findById(payload.userId).select("status");

      // Tài khoản không tồn tại hoặc đã bị khóa thì không cho kết nối
      if (!user || user.status !== "ACTIVE") {
        next(new Error("UNAUTHORIZED"));
        return;
      }

      socket.data.userId = String(user._id);
      next();
    } catch {
      // Token sai chữ ký hoặc hết hạn
      next(new Error("UNAUTHORIZED"));
    }
  });

  io.on("connection", (socket: Socket) => {
    const userId: string = socket.data.userId;
    const roomName = `user_${userId}`;

    // Tự đưa socket vào phòng riêng của user đã xác thực
    socket.join(roomName);
    if (process.env.NODE_ENV !== "test") {
      console.log(`[Socket] User ${userId} joined room ${roomName}`);
    }

    // Giữ sự kiện cũ để client cũ không lỗi, nhưng BỎ QUA userId client gửi
    socket.on("register_user", () => {
      socket.join(roomName);
    });
  });
};

export const getIO = (): SocketIOServer | null => ioInstance;

// Giữ nguyên chữ ký hàm để các service của BE1 (follow, yummy, comment) vẫn gọi được
export const sendNotificationToUser = (
  recipientId: string,
  notificationData: unknown,
): void => {
  if (ioInstance) {
    ioInstance
      .to(`user_${recipientId}`)
      .emit("new_notification", notificationData);
  }
};

export const sendMessageToUser = (
  recipientId: string,
  messageData: unknown,
): void => {
  if (ioInstance) {
    ioInstance
      .to(`user_${recipientId}`)
      .emit("new_message", messageData);
  }
};

export const sendMessagesReadToUser = (
  senderId: string,
  payload: unknown,
): void => {
  if (ioInstance) {
    ioInstance
      .to(`user_${senderId}`)
      .emit("messages_read", payload);
  }
};

export const sendFriendEventToUser = (
  recipientId: string,
  payload: unknown,
): void => {
  if (ioInstance) {
    ioInstance
      .to(`user_${recipientId}`)
      .emit("friend_update", payload);
  }
};

export const sendGroupMessageToMembers = (
  memberIds: string[],
  payload: unknown,
): void => {
  if (!ioInstance) return;
  for (const id of memberIds) {
    ioInstance.to(`user_${id}`).emit("new_group_message", payload);
  }
};
