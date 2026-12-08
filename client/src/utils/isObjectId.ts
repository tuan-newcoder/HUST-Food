/**
 * Kiểm tra chuỗi có đúng định dạng MongoDB ObjectId (24 ký tự hex) không
 */
export const isObjectId = (value?: string | null): value is string =>
  Boolean(value && /^[a-f\d]{24}$/i.test(value));
