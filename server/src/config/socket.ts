import { Server as SocketIOServer, Socket } from 'socket.io';

let ioInstance: SocketIOServer | null = null;

export const initSocket = (io: SocketIOServer): void => {
  ioInstance = io;

  io.on('connection', (socket: Socket) => {
    socket.on('register_user', (data: { userId?: string }) => {
      if (data?.userId) {
        const roomName = `user_${data.userId}`;
        socket.join(roomName);
        if (process.env.NODE_ENV !== 'test') {
          console.log(`[Socket] User ${data.userId} joined room ${roomName}`);
        }
      }
    });

    socket.on('disconnect', () => {
      // Clean up if needed
    });
  });
};

export const getIO = (): SocketIOServer | null => ioInstance;

export const sendNotificationToUser = (
  recipientId: string,
  notificationData: unknown
): void => {
  if (ioInstance) {
    ioInstance.to(`user_${recipientId}`).emit('new_notification', notificationData);
  }
};
