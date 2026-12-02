import 'dotenv/config';
import http from 'http';
import { Server } from 'socket.io';
import app from './app';
import connectDB from './config/db';
import { initSocket } from './config/socket';
import corsOptions from './config/corsOptions';

const PORT = process.env.PORT || 5000;

export const startServer = async (): Promise<void> => {
  await connectDB();

  const server = http.createServer(app);

  const io = new Server(server, {
    cors: corsOptions,
  });
  initSocket(io);

  server.listen(PORT, () => {
    console.log('=========================================');
    console.log(`  HUST-Food API Server running on port ${PORT}`);
    console.log(`  Environment: ${process.env.NODE_ENV || 'development'}`);
    console.log(`  API Base URL: http://localhost:${PORT}/api/v1`);
    console.log('=========================================');
  });

  process.on('unhandledRejection', (err) => {
    console.error('UNHANDLED REJECTION! Shutting down...', err);
    server.close(() => {
      process.exit(1);
    });
  });
};

if (require.main === module) {
  startServer();
}
