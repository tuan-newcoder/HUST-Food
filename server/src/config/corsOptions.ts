import { CorsOptions } from 'cors';

const normalizeOrigin = (origin: string): string =>
  origin.trim().replace(/\/+$/, '');

const envOrigins = (process.env.CLIENT_URL || '')
  .split(',')
  .map(normalizeOrigin)
  .filter(Boolean);

const allowedOrigins = Array.from(
  new Set([
    ...envOrigins,
    'http://localhost:5173',
    'http://127.0.0.1:5173',
    'http://localhost:3000',
    'http://127.0.0.1:3000',
  ])
);

export const corsOptions: CorsOptions = {
  origin: (origin, callback) => {
    const normalized = origin ? normalizeOrigin(origin) : '';
    if (!normalized || allowedOrigins.includes(normalized)) {
      callback(null, true);
    } else {
      callback(new Error('Không được phép truy cập bởi CORS'));
    }
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
};

export default corsOptions;
