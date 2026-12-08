import React, { useEffect, useState } from 'react';
import {
  Navigate,
  Route,
  Routes,
  useLocation,
  useNavigate,
  useParams,
  useSearchParams,
} from 'react-router-dom';
import { Sidebar } from './components/layout/Sidebar';
import { Header } from './components/layout/Header';
import { BottomNavigation } from './components/layout/BottomNavigation';
import { HomePage } from './features/posts/pages/HomePage';
import { PostDetailPage } from './features/posts/pages/PostDetailPage';
import { FoodMapView } from './features/maps/pages/FoodMapView';
import { ProfilePage } from './features/profiles/pages/ProfilePage';
import { BookmarksPage } from './features/profiles/pages/BookmarksPage';
import { LoginPage } from './features/auth/pages/LoginPage';
import { RegisterPage } from './features/auth/pages/RegisterPage';
import { ForgotPasswordPage } from './features/auth/pages/ForgotPasswordPage';
import { AuthModal } from './features/auth/components/AuthModal';
import { CreatePostModal } from './features/posts/components/CreatePostModal';
import { PlacesPage } from './features/places/pages/PlacesPage';
import { PlaceDetailPage } from './features/places/pages/PlaceDetailPage';
import { AddPlacePage } from './features/places/pages/AddPlacePage';
import { NotificationsPage } from './features/notifications/pages/NotificationsPage';
import { AdminPage } from './features/admin/pages/AdminPage';
import { ToastContainer, toast } from './components/feedback/Toast';
import { useAuthStore } from './stores/useAuthStore';
import { useThemeStore } from './stores/useThemeStore';
import { AppNotification } from './types/notification.types';
import { Post } from './types/post.types';

const TAB_ROUTES: Record<string, string> = {
  home: '/',
  map: '/map',
  places: '/places',
  'add-place': '/places/new',
  notifications: '/notifications',
  bookmarks: '/bookmarks',
  profile: '/profile',
  admin: '/admin',
  login: '/login',
  register: '/register',
  forgot: '/forgot-password',
};

const PlaceDetailRoute: React.FC<{
  onBack: () => void;
  onOpenMap: () => void;
  onEditPlace: (placeId: string) => void;
  onRequireAuth: () => void;
}> = ({ onBack, onOpenMap, onEditPlace, onRequireAuth }) => {
  const { id } = useParams<{ id: string }>();
  if (!id) return <Navigate to="/places" replace />;
  return (
    <PlaceDetailPage
      placeId={id}
      onBack={onBack}
      onOpenMap={onOpenMap}
      onEditPlace={onEditPlace}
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

export function App() {
  const location = useLocation();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const [latestCreatedPost, setLatestCreatedPost] = useState<Post | null>(null);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState<'login' | 'register' | 'forgot'>('login');

  const { user, isAuthenticated } = useAuthStore();
  const { initTheme } = useThemeStore();

  const searchQuery = location.pathname === '/' ? searchParams.get('q') || '' : '';

  useEffect(() => {
    initTheme();
  }, [initTheme]);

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

  const getActiveTab = (): string => {
    const path = location.pathname;
    if (path === '/' || path.startsWith('/posts')) return 'home';
    if (path.startsWith('/map')) return 'map';
    if (path.startsWith('/places')) return 'places';
    if (path.startsWith('/bookmarks')) return 'bookmarks';
    if (path.startsWith('/profile')) return 'profile';
    if (path.startsWith('/notifications')) return 'notifications';
    if (path.startsWith('/admin')) return 'admin';
    if (path.startsWith('/login')) return 'login';
    if (path.startsWith('/register')) return 'register';
    if (path.startsWith('/forgot-password') || path.startsWith('/reset-password')) return 'forgot';
    return 'home';
  };

  const activeTab = getActiveTab();
  const isMapView = activeTab === 'map';

  const handleOpenAuth = (mode: 'login' | 'register' | 'forgot' = 'login') => {
    setAuthModalMode(mode);
    setIsAuthModalOpen(true);
  };

  const handleTabChange = (tab: string) => {
    setIsMobileMenuOpen(false);
    const requiresAuthTabs = ['add-place', 'notifications', 'bookmarks', 'profile', 'admin'];
    if (requiresAuthTabs.includes(tab) && !isAuthenticated) {
      toast.warning('Vui lòng đăng nhập để truy cập tính năng này', 'Yêu cầu đăng nhập');
      handleOpenAuth('login');
      return;
    }

    if (tab === 'profile' && user?.username) {
      navigate(`/profile/${user.username}`);
      return;
    }

    navigate(TAB_ROUTES[tab] || '/');
  };

  const handleOpenNotification = (n: AppNotification) => {
    if (n.post) {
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
    if (!isAuthenticated) {
      toast.warning('Vui lòng đăng nhập để tạo bài viết mới', 'Yêu cầu đăng nhập');
      handleOpenAuth('login');
      return;
    }
    setIsCreateModalOpen(true);
  };

  const requireAuthElement = (element: React.ReactNode) => {
    if (!isAuthenticated) {
      return <AuthRedirect onRequireAuth={() => handleOpenAuth('login')} />;
    }
    return <>{element}</>;
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#0B0F19] text-slate-900 dark:text-white selection:bg-rose-500 selection:text-white transition-colors duration-200">
      <ToastContainer />

      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        defaultMode={authModalMode}
      />

      <CreatePostModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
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
        onOpenAuth={() => handleOpenAuth('login')}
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
          onOpenAdmin={() => handleTabChange('admin')}
          onOpenAuth={() => handleOpenAuth('login')}
          onToggleMobileMenu={() => setIsMobileMenuOpen(true)}
          onOpenNotification={handleOpenNotification}
          onViewAllNotifications={() => handleTabChange('notifications')}
        />

        {isMapView ? (
          <main className="flex-1 w-full h-[calc(100vh-82px)] overflow-hidden relative isolate z-0">
            <Routes>
              <Route
                path="/map"
                element={
                  <FoodMapView
                    onNavigatePlaceDetail={(id) => navigate(`/places/${id}`)}
                    onRequireAuth={() => handleOpenAuth('login')}
                  />
                }
              />
            </Routes>
          </main>
        ) : (
          <main className="flex-1 px-4 sm:px-6 lg:px-8 py-6 max-w-6xl mx-auto w-full">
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
                    onRequireAuth={() => handleOpenAuth('login')}
                  />
                }
              />

              <Route
                path="/places/new"
                element={requireAuthElement(
                  <AddPlacePage
                    onCancel={() => navigate('/places')}
                    onCreated={(id) => navigate(`/places/${id}`)}
                  />
                )}
              />

              <Route
                path="/places/:id/edit"
                element={requireAuthElement(
                  <EditPlaceRoute
                    onCancel={(id) => navigate(`/places/${id}`)}
                    onSaved={(id) => navigate(`/places/${id}`)}
                  />
                )}
              />

              <Route
                path="/places/:id"
                element={
                  <PlaceDetailRoute
                    onBack={() => navigate('/places')}
                    onOpenMap={() => navigate('/map')}
                    onEditPlace={(id) => navigate(`/places/${id}/edit`)}
                    onRequireAuth={() => handleOpenAuth('login')}
                  />
                }
              />

              <Route
                path="/admin"
                element={requireAuthElement(
                  <AdminPage
                    onNavigatePost={(id) => navigate(`/posts/${id}`)}
                    onNavigatePlace={(id) => navigate(`/places/${id}`)}
                    onNavigateProfile={(username) => navigate(`/profile/${username}`)}
                    onBackHome={() => navigate('/')}
                  />
                )}
              />

              <Route
                path="/notifications"
                element={requireAuthElement(
                  <NotificationsPage onOpenNotification={handleOpenNotification} />
                )}
              />

              <Route
                path="/bookmarks"
                element={requireAuthElement(
                  <BookmarksPage
                    onExploreMore={() => navigate('/places')}
                    onSelectPlace={(id) => navigate(`/places/${id}`)}
                    onSelectPost={(id) => navigate(`/posts/${id}`)}
                  />
                )}
              />

              <Route
                path="/profile"
                element={requireAuthElement(
                  user?.username ? (
                    <Navigate to={`/profile/${user.username}`} replace />
                  ) : (
                    <ProfilePage
                      onExploreMore={() => navigate('/')}
                      onSelectPost={(id) => navigate(`/posts/${id}`)}
                      onSelectPlace={(id) => navigate(`/places/${id}`)}
                      onSelectUser={(u) => navigate(`/profile/${u}`)}
                    />
                  )
                )}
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

              <Route
                path="/login"
                element={
                  <div className="py-6 sm:py-8">
                    <LoginPage
                      onSuccess={() => navigate('/')}
                      onNavigateToRegister={() => navigate('/register')}
                      onNavigateToForgotPassword={() => navigate('/forgot-password')}
                    />
                  </div>
                }
              />

              <Route
                path="/register"
                element={
                  <div className="py-6 sm:py-8">
                    <RegisterPage
                      onSuccess={() => navigate('/')}
                      onNavigateToLogin={() => navigate('/login')}
                    />
                  </div>
                }
              />

              <Route
                path="/forgot-password"
                element={
                  <div className="py-6 sm:py-8">
                    <ForgotPasswordPage
                      onSuccess={() => navigate('/login')}
                      onNavigateToLogin={() => navigate('/login')}
                    />
                  </div>
                }
              />

              <Route
                path="/reset-password"
                element={
                  <div className="py-6 sm:py-8">
                    <ResetPasswordRoute
                      onSuccess={() => navigate('/login')}
                      onNavigateToLogin={() => navigate('/login')}
                    />
                  </div>
                }
              />

              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>
        )}
      </div>

      <BottomNavigation
        activeTab={activeTab}
        onTabChange={handleTabChange}
        onOpenAuth={() => handleOpenAuth('login')}
      />
    </div>
  );
}

const AuthRedirect: React.FC<{ onRequireAuth: () => void }> = ({ onRequireAuth }) => {
  useEffect(() => {
    toast.warning('Vui lòng đăng nhập để truy cập trang này', 'Yêu cầu đăng nhập');
    onRequireAuth();
  }, [onRequireAuth]);
  return <Navigate to="/" replace />;
};

export default App;
