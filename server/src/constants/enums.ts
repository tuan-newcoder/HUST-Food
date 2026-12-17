export const USER_ROLES = ['USER', 'ADMIN'] as const;
export const USER_STATUSES = ['ACTIVE', 'BANNED'] as const;

export const PLACE_CATEGORIES = [
  'RESTAURANT',
  'CAFE',
  'STREET_FOOD',
  'BAKERY',
  'OTHER',
] as const;
export const PLACE_STATUSES = ['ACTIVE', 'HIDDEN'] as const;

export const REVIEW_STATUSES = ['PUBLISHED', 'HIDDEN'] as const;

export const POST_TYPES = ['EXPERIENCE', 'RECIPE'] as const;
export const POST_STATUSES = ['PUBLISHED', 'HIDDEN'] as const;
export const RECIPE_DIFFICULTIES = ['EASY', 'MEDIUM', 'HARD'] as const;

export const BOOKMARK_TARGET_TYPES = ['PLACE', 'POST'] as const;

export const FRIENDSHIP_STATUSES = ['PENDING', 'ACCEPTED'] as const;

export const NOTIFICATION_TYPES = [
  'YUMMY',
  'COMMENT',
  'REPLY',
  'FOLLOW',
  'FRIEND_REQUEST',
  'FRIEND_ACCEPT',
] as const;

export const REPORT_TARGET_TYPES = ['POST', 'REVIEW'] as const;
export const REPORT_REASONS = ['SPAM', 'INAPPROPRIATE', 'WRONG_INFO', 'OTHER'] as const;
export const REPORT_STATUSES = ['PENDING', 'RESOLVED', 'REJECTED'] as const;

export const MAX_IMAGE_COUNT = 5;
export const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024; // 5MB
export const DEFAULT_PAGE_SIZE = 10;
