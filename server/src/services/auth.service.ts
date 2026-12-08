import crypto from 'crypto';
import User from '../models/User';
import AppError from '../utils/appError';
import { hashPassword, comparePassword } from '../utils/passwordHash';
import {
  generateAccessToken,
  generateRefreshToken,
  verifyRefreshToken,
} from '../config/jwt';
import { sendResetPasswordEmail } from '../config/mailer';
import { HTTP_STATUS } from '../constants/httpStatus';
import { ERROR_CODES } from '../constants/errorCodes';

interface RegisterInput {
  username: string;
  email: string;
  password: string;
  fullName: string;
}

interface LoginInput {
  emailOrUsername: string;
  password: string;
}

const hashResetToken = (token: string): string =>
  crypto.createHash('sha256').update(token).digest('hex');

export const register = async (input: RegisterInput) => {
  const { username, email, password, fullName } = input;
  const normalizedUsername = username.toLowerCase().trim();
  const normalizedEmail = email.toLowerCase().trim();

  const existingEmail = await User.findOne({ email: normalizedEmail });
  if (existingEmail) {
    throw new AppError(
      HTTP_STATUS.BAD_REQUEST,
      ERROR_CODES.DUPLICATE_EMAIL,
      'Email này đã được sử dụng'
    );
  }

  const existingUsername = await User.findOne({ username: normalizedUsername });
  if (existingUsername) {
    throw new AppError(
      HTTP_STATUS.BAD_REQUEST,
      ERROR_CODES.DUPLICATE_USERNAME,
      'Tên đăng nhập này đã được sử dụng'
    );
  }

  const passwordHash = await hashPassword(password);

  const user = new User({
    username: normalizedUsername,
    email: normalizedEmail,
    passwordHash,
    fullName: fullName.trim(),
  });

  const payload = { userId: String(user._id), role: user.role };
  const accessToken = generateAccessToken(payload);
  const refreshToken = generateRefreshToken(payload);

  user.refreshToken = refreshToken;
  await user.save();

  return {
    user: {
      _id: user._id,
      username: user.username,
      email: user.email,
      fullName: user.fullName,
      avatarUrl: user.avatarUrl,
      bio: user.bio,
      role: user.role,
      status: user.status,
      followersCount: user.followersCount,
      followingCount: user.followingCount,
      postsCount: user.postsCount,
      createdAt: user.createdAt,
    },
    accessToken,
    refreshToken,
  };
};

export const login = async (input: LoginInput) => {
  const { emailOrUsername, password } = input;
  const identifier = emailOrUsername.toLowerCase().trim();

  const user = await User.findOne({
    $or: [{ email: identifier }, { username: identifier }],
  }).select('+passwordHash');

  if (!user) {
    throw new AppError(
      HTTP_STATUS.UNAUTHORIZED,
      ERROR_CODES.INVALID_CREDENTIALS,
      'Tài khoản hoặc mật khẩu không chính xác'
    );
  }

  const isMatch = await comparePassword(password, user.passwordHash);
  if (!isMatch) {
    throw new AppError(
      HTTP_STATUS.UNAUTHORIZED,
      ERROR_CODES.INVALID_CREDENTIALS,
      'Tài khoản hoặc mật khẩu không chính xác'
    );
  }

  if (user.status === 'BANNED') {
    throw new AppError(
      HTTP_STATUS.FORBIDDEN,
      ERROR_CODES.FORBIDDEN_BANNED,
      'Tài khoản của bạn đã bị khóa do vi phạm tiêu chuẩn cộng đồng'
    );
  }

  const payload = { userId: String(user._id), role: user.role };
  const accessToken = generateAccessToken(payload);
  const refreshToken = generateRefreshToken(payload);

  user.refreshToken = refreshToken;
  await user.save();

  return {
    user: {
      _id: user._id,
      username: user.username,
      email: user.email,
      fullName: user.fullName,
      avatarUrl: user.avatarUrl,
      bio: user.bio,
      role: user.role,
      status: user.status,
      followersCount: user.followersCount,
      followingCount: user.followingCount,
      postsCount: user.postsCount,
      createdAt: user.createdAt,
    },
    accessToken,
    refreshToken,
  };
};

export const refresh = async (token: string) => {
  let decoded;
  try {
    decoded = verifyRefreshToken(token);
  } catch {
    throw new AppError(
      HTTP_STATUS.UNAUTHORIZED,
      ERROR_CODES.INVALID_TOKEN,
      'Refresh token không hợp lệ hoặc đã hết hạn'
    );
  }

  const user = await User.findById(decoded.userId).select('+refreshToken');
  if (!user || user.refreshToken !== token) {
    throw new AppError(
      HTTP_STATUS.UNAUTHORIZED,
      ERROR_CODES.INVALID_TOKEN,
      'Phiên làm việc không hợp lệ hoặc đã bị thu hồi'
    );
  }

  if (user.status === 'BANNED') {
    throw new AppError(
      HTTP_STATUS.FORBIDDEN,
      ERROR_CODES.FORBIDDEN_BANNED,
      'Tài khoản đã bị khóa'
    );
  }

  const payload = { userId: String(user._id), role: user.role };
  const newAccessToken = generateAccessToken(payload);
  const newRefreshToken = generateRefreshToken(payload);

  user.refreshToken = newRefreshToken;
  await user.save();

  return {
    accessToken: newAccessToken,
    refreshToken: newRefreshToken,
  };
};

export const logout = async (userId: string) => {
  await User.findByIdAndUpdate(userId, { refreshToken: null });
  return { loggedOut: true };
};

export const forgotPassword = async (email: string) => {
  const normalizedEmail = email.toLowerCase().trim();
  const user = await User.findOne({ email: normalizedEmail });

  if (user) {
    const otp = crypto.randomInt(100000, 999999).toString();
    user.resetPasswordToken = hashResetToken(otp);
    user.resetPasswordExpires = new Date(Date.now() + 15 * 60 * 1000);
    await user.save();

    await sendResetPasswordEmail(user.email, user.fullName, otp);
  }

  return {
    message: 'Đã gửi mã khôi phục mật khẩu tới email',
  };
};

export const resetPassword = async (token: string, newPassword: string) => {
  const hashedToken = hashResetToken(token.trim());

  const user = await User.findOne({
    resetPasswordToken: hashedToken,
    resetPasswordExpires: { $gt: new Date() },
  }).select('+resetPasswordToken +resetPasswordExpires');

  if (!user) {
    throw new AppError(
      HTTP_STATUS.BAD_REQUEST,
      ERROR_CODES.INVALID_TOKEN,
      'Mã xác thực không hợp lệ hoặc đã hết hạn'
    );
  }

  user.passwordHash = await hashPassword(newPassword);
  user.resetPasswordToken = null;
  user.resetPasswordExpires = null;
  user.refreshToken = null;
  await user.save();

  return { resetSuccess: true };
};

export const changePassword = async (
  userId: string,
  currentPassword: string,
  newPassword: string
) => {
  const user = await User.findById(userId).select('+passwordHash');
  if (!user) {
    throw new AppError(
      HTTP_STATUS.NOT_FOUND,
      ERROR_CODES.NOT_FOUND,
      'Không tìm thấy người dùng'
    );
  }

  const isMatch = await comparePassword(currentPassword, user.passwordHash);
  if (!isMatch) {
    throw new AppError(
      HTTP_STATUS.BAD_REQUEST,
      ERROR_CODES.INVALID_CREDENTIALS,
      'Mật khẩu hiện tại không chính xác'
    );
  }

  user.passwordHash = await hashPassword(newPassword);
  await user.save();

  return { changed: true };
};
