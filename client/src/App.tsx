import React, { Suspense, lazy, useEffect, useState } from 'react';
import {
  Link,
  Navigate,
  Route,
  Routes,
  useLocation,
  useNavigate,
  useParams,
  useSearchParams,
} from 'react-router-dom';
import { Loader2, LogIn } from 'lucide-react';
import { BrandLogoMark } from './components/common/BrandLogoMark';
import { Sidebar } from './components/layout/Sidebar';
import { Header } from './components/layout/Header';
import { Footer } from './components/layout/Footer';
import { BottomNavigation } from './components/layout/BottomNavigation';
import { Button } from './components/common/Button';
import { ThemeToggle } from './components/common/ThemeToggle';
import { HomePage } from './features/posts/pages/HomePage';
import { LoginPage } from './features/auth/pages/LoginPage';
import { RegisterPage } from './features/auth/pages/RegisterPage';
import { ForgotPasswordPage } from './features/auth/pages/ForgotPasswordPage';
import { AuthGateLayout } from './features/auth/components/AuthGateLayout';
import { CreatePostModal } from './features/posts/components/CreatePostModal';
import { InfoSection } from './features/info/pages/InfoPage';

const PostDetailPage = lazy(() =>
  import('./features/posts/pages/PostDetailPage').then((m) => ({ default: m.PostDetailPage }))
);
const FoodMapView = lazy(() =>
  import('./features/maps/pages/FoodMapView').then((m) => ({ default: m.FoodMapView }))
);
const ProfilePage = lazy(() =>
  import('./features/profiles/pages/ProfilePage').then((m) => ({ default: m.ProfilePage }))
);
const BookmarksPage = lazy(() =>
  import('./features/profiles/pages/BookmarksPage').then((m) => ({ default: m.BookmarksPage }))
);
const PlacesPage = lazy(() =>
  import('./features/places/pages/PlacesPage').then((m) => ({ default: m.PlacesPage }))
);
const PlaceDetailPage = lazy(() =>
  import('./features/places/pages/PlaceDetailPage').then((m) => ({ default: m.PlaceDetailPage }))
);
const AddPlacePage = lazy(() =>
  import('./features/places/pages/AddPlacePage').then((m) => ({ default: m.AddPlacePage }))
);
const NotificationsPage = lazy(() =>
  import('./features/notifications/pages/NotificationsPage').then((m) => ({
    default: m.NotificationsPage,
  }))
);
const FriendsPage = lazy(() =>
  import('./features/friends/pages/FriendsPage').then((m) => ({ default: m.FriendsPage }))
);
const GroupsPage = lazy(() =>
  import('./features/groups/pages/GroupsPage').then((m) => ({ default: m.GroupsPage }))
);
const MessagesPage = lazy(() =>
  import('./features/messages/pages/MessagesPage').then((m) => ({ default: m.MessagesPage }))
);
const AdminPage = lazy(() =>
  import('./features/admin/pages/AdminPage').then((m) => ({ default: m.AdminPage }))
);
const InfoPage = lazy(() =>
  import('./features/info/pages/InfoPage').then((m) => ({ default: m.InfoPage }))
);

const RouteFallback: React.FC = () => (
  <div className="flex items-center justify-center min-h-[320px] text-slate-500 dark:text-slate-400">
    <div className="flex items-center gap-2.5 text-sm font-medium">
      <Loader2 className="w-5 h-5 animate-spin text-brand-600" />
      <span>Đang tải trang...</span>
    </div>
  </div>
);
import { useFriendStore } from './features/friends/useFriendStore';
import { useMessageStore } from './features/messages/useMessageStore';
import { ToastContainer, toast } from './components/feedback/Toast';
import { useAuthStore } from './stores/useAuthStore';
import { useThemeStore } from './stores/useThemeStore';
import { connectSocket, disconnectSocket } from './services/socketClient';
import { ChatMessageItem } from './services/messageService';
import {
  assertAuthenticated,
  navigateToLoginFromGuest,
  registerLoginRedirect,
  requireLoginToast,
} from './utils/guestGuard';
import { AppNotification } from './types/notification.types';
import { Post } from './types/post.types';

const TAB_ROUTES: Record<string, string> = {
  home: '/',
  map: '/map',
  places: '/places',
  friends: '/friends',
  groups: '/groups',
  messages: '/messages',
  'add-place': '/places/new',
  notifications: '/notifications',
  bookmarks: '/bookmarks',
  profile: '/profile',
  admin: '/admin',
  login: '/login',
  register: '/register',
  forgot: '/forgot-password',
};

const GUARDED_TABS = new Set([
  'friends',
  'messages',
  'add-place',
  'notifications',
  'bookmarks',
  'profile',
  'admin',
]);

const GuestProtectedRoute: React.FC<{ children: React.ReactElement }> = ({
  children,
}) => {
  const { isAuthenticated } = useAuthStore();

  useEffect(() => {
    if (!isAuthenticated) {
      requireLoginToast();
    }
  }, [isAuthenticated]);

  if (!isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  return children;
};

const AuthRouteOrExitGuest: React.FC = () => {
  const { isAuthenticated, isGuest, exitGuestMode } = useAuthStore();

  useEffect(() => {
    if (!isAuthenticated && isGuest) {
      exitGuestMode();
    }
  }, [isAuthenticated, isGuest, exitGuestMode]);

  return <Navigate to="/" replace />;
};

const PlaceDetailRoute: React.FC<{
  onBack: () => void;
  onOpenMap: (placeId: string, withDirections?: boolean) => void;
  onEditPlace: (placeId: string) => void;
  onSelectPost: (postId: string) => void;
  onRequireAuth: () => void;
}> = ({ onBack, onOpenMap, onEditPlace, onSelectPost, onRequireAuth }) => {
  const { id } = useParams<{ id: string }>();
  if (!id) return <Navigate to="/places" replace />;
  return (
    <PlaceDetailPage
      placeId={id}
      onBack={onBack}
      onOpenMap={(withDirections) => onOpenMap(id, withDirections)}
      onEditPlace={onEditPlace}
      onSelectPost={onSelectPost}
      onRequireAuth={onRequireAuth}
    />
  );
};

const EditPlaceRoute: React.FC<{
  onCancel: (placeId: string) => void;
  onSaved: (placeId: string) => void;
}> = ({ onCancel, onSaved }) => {
  const { id } = useParams<{ id: string }>();
  if (!id) return <Navigate to="/places" replace />;
  return (
    <AddPlacePage
      placeId={id}
      onCancel={() => onCancel(id)}
      onCreated={onSaved}
    />
  );
};

const PostDetailRoute: React.FC<{
  onBack: () => void;
  onSelectAuthor: (username: string) => void;
  onSelectPlace: (placeId: string) => void;
}> = ({ onBack, onSelectAuthor, onSelectPlace }) => {
  const { id } = useParams<{ id: string }>();
  if (!id) return <Navigate to="/" replace />;
  return (
    <PostDetailPage
      postId={id}
      onBack={onBack}
      onSelectAuthor={onSelectAuthor}
      onSelectPlace={onSelectPlace}
    />
  );
};

const ProfileRoute: React.FC<{
  onSelectPost: (postId: string) => void;
  onSelectPlace: (placeId: string) => void;
  onSelectUser: (username: string) => void;
  onExploreMore: () => void;
}> = ({ onSelectPost, onSelectPlace, onSelectUser, onExploreMore }) => {
  const { username } = useParams<{ username: string }>();
  return (
    <ProfilePage
      username={username}
      onSelectPost={onSelectPost}
      onSelectPlace={onSelectPlace}
      onSelectUser={onSelectUser}
      onExploreMore={onExploreMore}
    />
  );
};

const ResetPasswordRoute: React.FC<{
  onSuccess: () => void;
  onNavigateToLogin: () => void;
}> = ({ onSuccess, onNavigateToLogin }) => {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token') || '';
  return (
    <ForgotPasswordPage
      initialToken={token}
      onSuccess={onSuccess}
      onNavigateToLogin={onNavigateToLogin}
    />
  );
};

const PublicInfoLayout: React.FC<{ section: InfoSection }> = ({ section }) => {
  const navigate = useNavigate();
  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-[#0B0F19] text-slate-900 dark:text-white transition-colors duration-150">
      <header className="sticky top-0 z-20 bg-slate-50/90 dark:bg-[#0B0F19]/90 backdrop-blur-md py-3.5 px-4 sm:px-6 lg:px-8 border-b border-slate-200/80 dark:border-slate-800">
        <div className="max-w-5xl mx-auto flex items-center justify-between gap-4">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-brand-600 flex items-center justify-center shadow-sm shadow-rose-500/20">
              <BrandLogoMark className="w-6 h-6 text-white" />
            </div>
            <span className="text-lg font-extrabold tracking-tight text-slate-900 dark:text-white">
              HUST<span className="text-brand-600">-FOOD</span>
            </span>
          </Link>
          <div className="flex items-center gap-2.5">
            <ThemeToggle />
            <Button
              variant="primary"
              size="sm"
              onClick={() => navigate('/login')}
              leftIcon={<LogIn className="w-4 h-4" />}
            >
              Đăng nhập
            </Button>
          </div>
        </div>
      </header>
      <main className="flex-1 px-4 sm:px-6 lg:px-8 py-6 w-full">
        <Suspense fallback={<RouteFallback />}>
          <InfoPage section={section} onBack={() => navigate('/')} />
        </Suspense>
      </main>
      <Footer />
    </div>
  );
};

export function App() {
  const location = useLocation();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const [latestCreatedPost, setLatestCreatedPost] = useState<Post | null>(null);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const { user, accessToken, isAuthenticated, isGuest, isDemoMode } = useAuthStore();
  const { initTheme } = useThemeStore();

  const searchQuery = location.pathname === '/' ? searchParams.get('q') || '' : '';

  useEffect(() => {
    initTheme();
  }, [initTheme]);

  useEffect(() => {
    registerLoginRedirect(() => navigate('/', { replace: true }));
    return () => registerLoginRedirect(null);
  }, [navigate]);

  useEffect(() => {
    if (!isAuthenticated || !user?._id) {
      useMessageStore.getState().reset();
      useFriendStore.getState().reset();
      disconnectSocket();
      return;
    }

    useMessageStore.getState().loadUnreadCount();
    useFriendStore.getState().refreshRequestsCount();

    if (isDemoMode || !accessToken || accessToken === 'demo_access_token') {
      return;
    }

    const socket = connectSocket(accessToken);

    const onNewMessage = (msg: ChatMessageItem) => {
      useMessageStore.getState().handleIncomingMessage(msg, user._id);
      const isViewingPeerInChat =
        window.location.pathname === '/messages' &&
        useMessageStore.getState().activePeerId === msg.senderId;
      if (msg.recipientId === user._id && !isViewingPeerInChat) {
        toast.info(
          msg.content.length > 70 ? `${msg.content.slice(0, 70)}...` : msg.content,
          msg.sender?.fullName ? `Tin nhắn từ ${msg.sender.fullName}` : 'Tin nhắn mới',
          4500,
          {
            label: 'Xem ngay',
            onClick: () => navigate(`/messages?userId=${encodeURIComponent(msg.senderId)}`),
          }
        );
      }
    };

    const onMessagesRead = (payload: { byUserId?: string }) => {
      if (payload?.byUserId) {
        useMessageStore.getState().handleMessagesRead(payload.byUserId);
      }
    };

    const onFriendUpdate = () => {
      useFriendStore.getState().refreshRequestsCount();
      if (window.location.pathname === '/friends') {
        useFriendStore.getState().loadAll();
      }
    };

    socket.on('new_message', onNewMessage);
    socket.on('messages_read', onMessagesRead);
    socket.on('friend_update', onFriendUpdate);

    return () => {
      socket.off('new_message', onNewMessage);
      socket.off('messages_read', onMessagesRead);
      socket.off('friend_update', onFriendUpdate);
    };
  }, [isAuthenticated, isDemoMode, accessToken, user?._id, navigate]);

  // Hỗ trợ chuyển hướng các đường dẫn dạng hash cũ (ví dụ #map, #places/place_01) sang URL chuẩn
  useEffect(() => {
    if (!location.hash) return;
    const raw = location.hash.replace(/^#/, '');
    if (!raw) return;
    const [tab, id] = raw.split('/');
    if (tab === 'places' && id) {
      navigate(`/places/${id}`, { replace: true });
    } else if (tab === 'profile' && id) {
      navigate(`/profile/${id}`, { replace: true });
    } else if (TAB_ROUTES[tab]) {
      navigate(TAB_ROUTES[tab], { replace: true });
    }
  }, [location.hash, navigate]);

  // Cuộn lên đầu mỗi khi đổi tuyến đường
  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [location.pathname]);

  const intendedDestination =
    (location.state as { from?: string } | null)?.from || '/';

  // Chưa đăng nhập và chưa chọn chế độ Khách -> đưa về giao diện Đăng nhập/Đăng ký (kiểu Facebook)
  if (!isAuthenticated && !isGuest) {
    const handleAuthSuccess = () => {
      const target =
        intendedDestination &&
        !['/login', '/register', '/forgot-password', '/reset-password'].includes(intendedDestination)
          ? intendedDestination
          : '/';
      navigate(target, { replace: true });
    };

    return (
      <>
        <ToastContainer />
        <Routes>
          <Route
            path="/"
            element={
              <AuthGateLayout>
                <LoginPage
                  onSuccess={handleAuthSuccess}
                  onNavigateToRegister={() => navigate('/register')}
                  onNavigateToForgotPassword={() => navigate('/forgot-password')}
                />
              </AuthGateLayout>
            }
          />
          <Route
            path="/login"
            element={
              <AuthGateLayout>
                <LoginPage
                  onSuccess={handleAuthSuccess}
                  onNavigateToRegister={() => navigate('/register')}
                  onNavigateToForgotPassword={() => navigate('/forgot-password')}
                />
              </AuthGateLayout>
            }
          />
          <Route
            path="/register"
            element={
              <AuthGateLayout>
                <RegisterPage
                  onSuccess={handleAuthSuccess}
                  onNavigateToLogin={() => navigate('/login')}
                />
              </AuthGateLayout>
            }
          />
          <Route
            path="/forgot-password"
            element={
              <AuthGateLayout>
                <ForgotPasswordPage
                  onSuccess={() => navigate('/login')}
                  onNavigateToLogin={() => navigate('/login')}
                />
              </AuthGateLayout>
            }
          />
          <Route
            path="/reset-password"
            element={
              <AuthGateLayout>
                <ResetPasswordRoute
                  onSuccess={() => navigate('/login')}
                  onNavigateToLogin={() => navigate('/login')}
                />
              </AuthGateLayout>
            }
          />
          <Route path="/about" element={<PublicInfoLayout section="about" />} />
          <Route path="/terms" element={<PublicInfoLayout section="terms" />} />
          <Route path="/guidelines" element={<PublicInfoLayout section="guidelines" />} />
          <Route path="/contact" element={<PublicInfoLayout section="contact" />} />
          <Route
            path="*"
            element={
              <Navigate
                to="/"
                state={{ from: `${location.pathname}${location.search}` }}
                replace
              />
            }
          />
        </Routes>
      </>
    );
  }

  const getActiveTab = (): string => {
    const path = location.pathname;
    if (path === '/' || path.startsWith('/posts')) return 'home';
    if (path.startsWith('/map')) return 'map';
    if (path.startsWith('/places')) return 'places';
    if (path.startsWith('/friends')) return 'friends';
    if (path.startsWith('/groups')) return 'groups';
    if (path.startsWith('/messages')) return 'messages';
    if (path.startsWith('/bookmarks')) return 'bookmarks';
    if (path.startsWith('/profile')) return 'profile';
    if (path.startsWith('/notifications')) return 'notifications';
    if (path.startsWith('/admin')) return 'admin';
    return 'home';
  };

  const activeTab = getActiveTab();
  const isMapView = activeTab === 'map';

  const handleTabChange = (tab: string) => {
    setIsMobileMenuOpen(false);
    if (GUARDED_TABS.has(tab) && !isAuthenticated) {
      requireLoginToast();
      return;
    }
    if (tab === 'profile' && user?.username) {
      navigate(`/profile/${user.username}`);
      return;
    }
    navigate(TAB_ROUTES[tab] || '/');
  };

  const handleOpenNotification = (n: AppNotification) => {
    if (n.type === 'FRIEND_REQUEST') {
      navigate('/friends');
    } else if (n.type === 'FRIEND_ACCEPT' && n.sender?.username) {
      navigate(`/profile/${n.sender.username}`);
    } else if (n.post) {
      navigate(`/posts/${n.post._id}`);
    } else if (n.sender?.username) {
      navigate(`/profile/${n.sender.username}`);
    } else {
      handleTabChange('profile');
    }
  };

  const handleSearch = (query: string) => {
    const trimmed = query.trim();
    if (trimmed) {
      navigate(`/?q=${encodeURIComponent(trimmed)}`);
      toast.info(`Đang tìm kiếm bài viết: "${trimmed}"`, 'Tìm kiếm');
    } else if (location.pathname === '/') {
      const next = new URLSearchParams(searchParams);
      next.delete('q');
      setSearchParams(next);
    } else {
      navigate('/');
    }
  };

  const handleClearSearch = () => {
    const next = new URLSearchParams(searchParams);
    next.delete('q');
    setSearchParams(next);
  };

  const handleOpenCreatePost = () => {
    if (!assertAuthenticated()) return;
    setIsCreateModalOpen(true);
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#0B0F19] text-slate-900 dark:text-white selection:bg-rose-500 selection:text-white transition-colors duration-200">
      <ToastContainer />

      <CreatePostModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        initialMode="EXPERIENCE"
        onPostCreated={(newPost) => {
          setLatestCreatedPost(newPost);
          if (location.pathname !== '/') {
            navigate('/');
          }
        }}
      />

      {/* 1. Left Navigation Sidebar */}
      <Sidebar
        activeTab={activeTab}
        onTabChange={handleTabChange}
        onOpenCreatePost={handleOpenCreatePost}
        onOpenAuth={navigateToLoginFromGuest}
        isMobileOpen={isMobileMenuOpen}
        onCloseMobile={() => setIsMobileMenuOpen(false)}
      />

      {/* 2. Main Workspace */}
      <div
        className={`ml-0 lg:ml-[280px] xl:ml-[308px] flex flex-col min-h-screen ${
          isMapView ? 'h-screen overflow-hidden pb-0' : 'pb-20 lg:pb-8'
        } transition-all`}
      >
        <Header
          searchQuery={searchQuery}
          onSearch={handleSearch}
          onOpenProfile={() => handleTabChange('profile')}
          onOpenBookmarks={() => handleTabChange('bookmarks')}
          onOpenMessages={() => handleTabChange('messages')}
          onOpenAdmin={() => handleTabChange('admin')}
          onOpenAuth={navigateToLoginFromGuest}
          onToggleMobileMenu={() => setIsMobileMenuOpen(true)}
          onOpenNotification={handleOpenNotification}
          onViewAllNotifications={() => handleTabChange('notifications')}
        />

        {isMapView ? (
          <main className="flex-1 w-full h-[calc(100vh-82px)] overflow-hidden relative isolate z-0">
            <Suspense fallback={<RouteFallback />}>
              <Routes>
                <Route
                  path="/map"
                  element={
                    <FoodMapView
                      onNavigatePlaceDetail={(id) => navigate(`/places/${id}`)}
                      onRequireAuth={() => requireLoginToast()}
                    />
                  }
                />
              </Routes>
            </Suspense>
          </main>
        ) : (
          <main className="flex-1 px-4 sm:px-6 lg:px-8 py-6 max-w-6xl mx-auto w-full">
            <Suspense fallback={<RouteFallback />}>
              <Routes>
              <Route
                path="/"
                element={
                  <HomePage
                    searchQuery={searchQuery}
                    onClearSearch={handleClearSearch}
                    latestCreatedPost={latestCreatedPost}
                    onSelectPost={(id) => navigate(`/posts/${id}`)}
                    onSelectAuthor={(username) => navigate(`/profile/${username}`)}
                    onSelectPlace={(placeId) => navigate(`/places/${placeId}`)}
                  />
                }
              />

              <Route
                path="/posts/:id"
                element={
                  <PostDetailRoute
                    onBack={() => navigate('/')}
                    onSelectAuthor={(username) => navigate(`/profile/${username}`)}
                    onSelectPlace={(placeId) => navigate(`/places/${placeId}`)}
                  />
                }
              />

              <Route
                path="/places"
                element={
                  <PlacesPage
                    onSelectPlace={(id) => navigate(`/places/${id}`)}
                    onAddPlace={() => handleTabChange('add-place')}
                    onRequireAuth={() => requireLoginToast()}
                  />
                }
              />

              <Route
                path="/places/new"
                element={
                  <GuestProtectedRoute>
                    <AddPlacePage
                      onCancel={() => navigate('/places')}
                      onCreated={(id) => navigate(`/places/${id}`)}
                    />
                  </GuestProtectedRoute>
                }
              />

              <Route
                path="/places/:id/edit"
                element={
                  <GuestProtectedRoute>
                    <EditPlaceRoute
                      onCancel={(id) => navigate(`/places/${id}`)}
                      onSaved={(id) => navigate(`/places/${id}`)}
                    />
                  </GuestProtectedRoute>
                }
              />

              <Route
                path="/places/:id"
                element={
                  <PlaceDetailRoute
                    onBack={() => navigate('/places')}
                    onOpenMap={(placeId, withDirections) =>
                      navigate(
                        withDirections
                          ? `/map?placeId=${encodeURIComponent(placeId)}&directions=1`
                          : `/map?placeId=${encodeURIComponent(placeId)}`
                      )
                    }
                    onEditPlace={(id) => navigate(`/places/${id}/edit`)}
                    onSelectPost={(postId) => navigate(`/posts/${postId}`)}
                    onRequireAuth={() => requireLoginToast()}
                  />
                }
              />

              <Route
                path="/friends"
                element={
                  <GuestProtectedRoute>
                    <FriendsPage
                      onSelectUser={(u) => navigate(`/profile/${u}`)}
                      onStartChat={(uid) =>
                        navigate(`/messages?userId=${encodeURIComponent(uid)}`)
                      }
                    />
                  </GuestProtectedRoute>
                }
              />

              <Route
                path="/groups"
                element={
                  <GroupsPage
                    onSelectPost={(id) => navigate(`/posts/${id}`)}
                    onSelectAuthor={(username) => navigate(`/profile/${username}`)}
                    onSelectPlace={(placeId) => navigate(`/places/${placeId}`)}
                  />
                }
              />

              <Route
                path="/messages"
                element={
                  <GuestProtectedRoute>
                    <MessagesPage
                      onSelectUser={(u) => navigate(`/profile/${u}`)}
                      onOpenFriends={() => navigate('/friends')}
                    />
                  </GuestProtectedRoute>
                }
              />

              <Route
                path="/admin"
                element={
                  <GuestProtectedRoute>
                    <AdminPage
                      onNavigatePost={(id) => navigate(`/posts/${id}`)}
                      onNavigatePlace={(id) => navigate(`/places/${id}`)}
                      onNavigateProfile={(username) => navigate(`/profile/${username}`)}
                      onBackHome={() => navigate('/')}
                    />
                  </GuestProtectedRoute>
                }
              />

              <Route
                path="/notifications"
                element={
                  <GuestProtectedRoute>
                    <NotificationsPage onOpenNotification={handleOpenNotification} />
                  </GuestProtectedRoute>
                }
              />

              <Route
                path="/bookmarks"
                element={
                  <GuestProtectedRoute>
                    <BookmarksPage
                      onExploreMore={() => navigate('/places')}
                      onSelectPlace={(id) => navigate(`/places/${id}`)}
                      onSelectPost={(id) => navigate(`/posts/${id}`)}
                    />
                  </GuestProtectedRoute>
                }
              />

              <Route
                path="/profile"
                element={
                  <GuestProtectedRoute>
                    {user?.username ? (
                      <Navigate to={`/profile/${user.username}`} replace />
                    ) : (
                      <ProfilePage
                        onExploreMore={() => navigate('/')}
                        onSelectPost={(id) => navigate(`/posts/${id}`)}
                        onSelectPlace={(id) => navigate(`/places/${id}`)}
                        onSelectUser={(u) => navigate(`/profile/${u}`)}
                      />
                    )}
                  </GuestProtectedRoute>
                }
              />

              <Route
                path="/profile/:username"
                element={
                  <ProfileRoute
                    onExploreMore={() => navigate('/')}
                    onSelectPost={(id) => navigate(`/posts/${id}`)}
                    onSelectPlace={(id) => navigate(`/places/${id}`)}
                    onSelectUser={(u) => navigate(`/profile/${u}`)}
                  />
                }
              />

              <Route path="/about" element={<InfoPage section="about" />} />
              <Route path="/terms" element={<InfoPage section="terms" />} />
              <Route path="/guidelines" element={<InfoPage section="guidelines" />} />
              <Route path="/contact" element={<InfoPage section="contact" />} />

              {/* Đã đăng nhập hoặc ở chế độ Khách mà vào /login, /register, /forgot-password */}
              <Route path="/login" element={<AuthRouteOrExitGuest />} />
              <Route path="/register" element={<AuthRouteOrExitGuest />} />
              <Route path="/forgot-password" element={<AuthRouteOrExitGuest />} />
              <Route path="/reset-password" element={<AuthRouteOrExitGuest />} />

              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
            </Suspense>
          </main>
        )}
      </div>

      <BottomNavigation
        activeTab={activeTab}
        onTabChange={handleTabChange}
        onOpenAuth={navigateToLoginFromGuest}
      />
    </div>
  );
}

export default App;
