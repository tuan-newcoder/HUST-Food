import React from 'react';
import { Bookmark } from 'lucide-react';
import { BookmarksList } from '../components/BookmarksList';

interface BookmarksPageProps {
  onSelectPlace?: (placeId: string) => void;
  onSelectPost?: (postId: string) => void;
  onExploreMore?: () => void;
}

export const BookmarksPage: React.FC<BookmarksPageProps> = ({
  onSelectPlace,
  onSelectPost,
  onExploreMore,
}) => {
  return (
    <div className="space-y-6 max-w-5xl mx-auto pb-12 animate-in fade-in duration-200">
      {/* Page Header */}
      <div className="bg-white dark:bg-[#151D2C] rounded-3xl p-6 sm:p-8 border border-slate-100 dark:border-slate-800 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 relative overflow-hidden">
        <div className="absolute -right-8 -top-8 w-36 h-36 rounded-full bg-rose-500/5 dark:bg-rose-500/10 pointer-events-none" />
        <div className="relative">
          <div className="flex items-center gap-2 text-brand-600 dark:text-rose-400 font-bold text-xs uppercase tracking-wider mb-1">
            <Bookmark className="w-4 h-4" />
            <span>Mục đã lưu trữ</span>
          </div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
            Quán ăn &amp; Bài viết đã đánh dấu
          </h1>
        </div>
      </div>

      {/* Bookmarks List */}
      <BookmarksList
        onSelectPlace={onSelectPlace}
        onSelectPost={onSelectPost}
        onExploreMore={onExploreMore}
      />
    </div>
  );
};

