import { User } from './user.types';

export type NotificationType =
  | 'YUMMY'
  | 'COMMENT'
  | 'REPLY'
  | 'FOLLOW'
  | 'FRIEND_REQUEST'
  | 'FRIEND_ACCEPT';

export interface AppNotification {
  _id: string;
  type: NotificationType;
  sender: Pick<User, '_id' | 'username' | 'fullName' | 'avatarUrl'>;
  post: { _id: string; title: string } | null;
  isRead: boolean;
  createdAt: string;
}
