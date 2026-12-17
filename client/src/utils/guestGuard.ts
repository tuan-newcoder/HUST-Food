import { toast } from '@/components/feedback/Toast';
import { useAuthStore } from '@/stores/useAuthStore';

export const GUEST_ACTION_BLOCKED_MSG =
  'Bạn cần đăng nhập để thực hiện chức năng này';

let redirectToLoginHandler: (() => void) | null = null;

export const registerLoginRedirect = (handler: (() => void) | null) => {
  redirectToLoginHandler = handler;
};

export const navigateToLoginFromGuest = () => {
  useAuthStore.getState().exitGuestMode();
  if (redirectToLoginHandler) {
    redirectToLoginHandler();
  } else {
    window.location.assign('/');
  }
};

export const requireLoginToast = () => {
  toast.warning(GUEST_ACTION_BLOCKED_MSG, 'Yêu cầu đăng nhập', 6000, {
    label: 'Đăng nhập',
    onClick: navigateToLoginFromGuest,
  });
};

/**
 * Kiểm tra tài khoản đã đăng nhập hay chưa; nếu là Khách -> hiện thông báo kèm nút Đăng nhập.
 */
export const assertAuthenticated = (): boolean => {
  const { isAuthenticated } = useAuthStore.getState();
  if (!isAuthenticated) {
    requireLoginToast();
    return false;
  }
  return true;
};
