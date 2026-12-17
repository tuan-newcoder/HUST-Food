import React, { useEffect, useState } from 'react';
import { Send, CornerDownRight, Trash2, MessageSquare, Loader2, ChevronDown } from 'lucide-react';
import { Avatar } from '@/components/common/Avatar';
import { Button } from '@/components/common/Button';
import { Comment } from '@/types/comment.types';
import { commentService } from '@/services/commentService';
import { getApiErrorMessage, isNetworkError } from '@/services/axiosClient';
import { useAuthStore } from '@/stores/useAuthStore';
import { toast } from '@/components/feedback/Toast';
import { formatDate } from '@/utils/formatDate';
import { isObjectId } from '@/utils/isObjectId';
import { assertAuthenticated, requireLoginToast } from '@/utils/guestGuard';

interface CommentSectionProps {
  postId: string;
  initialComments?: Comment[];
  totalCount?: number;
  onCommentCountChange?: (newCount: number) => void;
  onSelectAuthor?: (username: string) => void;
}

const MOCK_COMMENTS: Comment[] = [
  {
    _id: 'c1',
    postId: 'post-1',
    content: 'Quán này ăn từ hồi K64 đến giờ, bún cá cay vẫn chuẩn vị nhất quanh khu Bách Khoa!',
    author: {
      _id: 'usr_mock_1',
      username: 'hoang_nam',
      fullName: 'Hoàng Nam',
      avatarUrl: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100&h=100&fit=crop',
    },
    repliesCount: 1,
    createdAt: '2026-11-08T10:00:00Z',
    replies: [
      {
        _id: 'c1_1',
        postId: 'post-1',
        parentId: 'c1',
        content: 'Chuẩn luôn anh ơi, nhớ xin thêm ớt chưng của cô chủ quán cay xé lưỡi mà cuốn dã man 🤤',
        author: {
          _id: 'usr_hust_01',
          username: 'tuan_le',
          fullName: 'Lê Anh Tuấn',
          avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&h=100&fit=crop',
        },
        repliesCount: 0,
        createdAt: '2026-11-08T10:30:00Z',
      },
    ],
  },
  {
    _id: 'c2',
    postId: 'post-1',
    content: 'Trưa tầm 11h30 - 12h có đông lắm không bạn ơi? Có chỗ để xe máy không nhỉ?',
    author: {
      _id: 'usr_mock_2',
      username: 'thao_linh',
      fullName: 'Trần Thảo Linh',
      avatarUrl: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&h=100&fit=crop',
    },
    repliesCount: 0,
    createdAt: '2026-11-08T11:15:00Z',
  },
];

export const CommentSection: React.FC<CommentSectionProps> = ({
  postId,
  initialComments,
  totalCount,
  onCommentCountChange,
  onSelectAuthor,
}) => {
  const { user, isAuthenticated, isDemoMode } = useAuthStore();
  const canUseApi = !isDemoMode && isObjectId(postId);

  const [comments, setComments] = useState<Comment[]>(() => {
    if (initialComments) return initialComments;
    if (!canUseApi && postId.startsWith('post-')) return MOCK_COMMENTS;
    return [];
  });
  const [repliesMap, setRepliesMap] = useState<Record<string, Comment[]>>({});
  const [expandedReplies, setExpandedReplies] = useState<Record<string, boolean>>({});
  const [loadingReplies, setLoadingReplies] = useState<Record<string, boolean>>({});
  const [nextCursor, setNextCursor] = useState<string | null>(null);
  const [hasMore, setHasMore] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingMore, setIsLoadingMore] = useState(false);

  const [newCommentText, setNewCommentText] = useState('');
  const [replyingTo, setReplyingTo] = useState<{ id: string; authorName: string } | null>(null);
  const [replyText, setReplyText] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmittingReply, setIsSubmittingReply] = useState(false);

  useEffect(() => {
    if (!canUseApi) {
      if (!initialComments) {
        setComments(postId.startsWith('post-') ? MOCK_COMMENTS : []);
      }
      return;
    }

    let cancelled = false;
    const loadComments = async () => {
      setIsLoading(true);
      try {
        const res = await commentService.getComments(postId, { limit: 10 });
        if (cancelled) return;
        setComments(res.data || []);
        setNextCursor(res.meta?.nextCursor || null);
        setHasMore(Boolean(res.meta?.hasMore));
      } catch (err) {
        if (cancelled) return;
        if (isNetworkError(err) && postId.startsWith('post-')) {
          setComments(MOCK_COMMENTS);
        } else {
          toast.error(getApiErrorMessage(err, 'Không thể tải danh sách bình luận'));
        }
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    };

    loadComments();
    return () => {
      cancelled = true;
    };
  }, [postId, canUseApi, initialComments]);

  const handleLoadMoreComments = async () => {
    if (!canUseApi || !nextCursor || isLoadingMore) return;
    setIsLoadingMore(true);
    try {
      const res = await commentService.getComments(postId, { cursor: nextCursor, limit: 10 });
      const incoming = res.data || [];
      setComments((prev) => {
        const seen = new Set(prev.map((c) => c._id));
        return [...prev, ...incoming.filter((c) => !seen.has(c._id))];
      });
      setNextCursor(res.meta?.nextCursor || null);
      setHasMore(Boolean(res.meta?.hasMore));
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Không thể tải thêm bình luận'));
    } finally {
      setIsLoadingMore(false);
    }
  };

  const handleToggleReplies = async (rootComment: Comment) => {
    const rootId = rootComment._id;
    const isCurrentlyOpen = Boolean(expandedReplies[rootId]);
    if (isCurrentlyOpen) {
      setExpandedReplies((prev) => ({ ...prev, [rootId]: false }));
      return;
    }

    setExpandedReplies((prev) => ({ ...prev, [rootId]: true }));

    if (!canUseApi || repliesMap[rootId]) return;

    setLoadingReplies((prev) => ({ ...prev, [rootId]: true }));
    try {
      const res = await commentService.getComments(postId, { parentId: rootId, limit: 30 });
      setRepliesMap((prev) => ({ ...prev, [rootId]: res.data || [] }));
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Không thể tải phản hồi'));
    } finally {
      setLoadingReplies((prev) => ({ ...prev, [rootId]: false }));
    }
  };

  const localTotal = comments.reduce((acc, curr) => {
    const replies = repliesMap[curr._id] ?? curr.replies;
    const replyLen = replies ? replies.length : curr.repliesCount || 0;
    return acc + 1 + replyLen;
  }, 0);

  const displayedTotal = totalCount !== undefined ? Math.max(totalCount, localTotal) : localTotal;

  const handleAddRootComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!assertAuthenticated() || !user) return;
    if (!newCommentText.trim()) return;

    if (!canUseApi) {
      setIsSubmitting(true);
      const newComment: Comment = {
        _id: 'c_' + Date.now(),
        postId,
        content: newCommentText.trim(),
        author: {
          _id: user._id,
          username: user.username,
          fullName: user.fullName,
          avatarUrl: user.avatarUrl,
        },
        repliesCount: 0,
        replies: [],
        createdAt: new Date().toISOString(),
      };
      setTimeout(() => {
        const updated = [newComment, ...comments];
        setComments(updated);
        setNewCommentText('');
        setIsSubmitting(false);
        toast.success('Bình luận của bạn đã được đăng!');
        onCommentCountChange?.(localTotal + 1);
      }, 200);
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await commentService.createComment(postId, {
        content: newCommentText.trim(),
        parentId: null,
      });
      if (res.data?.comment) {
        setComments((prev) => [res.data.comment, ...prev]);
        onCommentCountChange?.(res.data.postCommentsCount);
      }
      setNewCommentText('');
      toast.success('Bình luận của bạn đã được đăng!');
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Không thể gửi bình luận'));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleAddReply = async (parentId: string, e: React.FormEvent) => {
    e.preventDefault();
    if (!assertAuthenticated() || !user) return;
    if (!replyText.trim()) return;

    if (!canUseApi) {
      const newReply: Comment = {
        _id: 'reply_' + Date.now(),
        postId,
        parentId,
        content: replyText.trim(),
        author: {
          _id: user._id,
          username: user.username,
          fullName: user.fullName,
          avatarUrl: user.avatarUrl,
        },
        repliesCount: 0,
        createdAt: new Date().toISOString(),
      };

      setComments((prev) =>
        prev.map((c) =>
          c._id === parentId
            ? { ...c, repliesCount: c.repliesCount + 1, replies: [...(c.replies || []), newReply] }
            : c
        )
      );
      setReplyText('');
      setReplyingTo(null);
      onCommentCountChange?.(localTotal + 1);
      toast.success('Đã gửi phản hồi bình luận!');
      return;
    }

    setIsSubmittingReply(true);
    try {
      const res = await commentService.createComment(postId, {
        content: replyText.trim(),
        parentId,
      });

      if (res.data?.comment) {
        const created = res.data.comment;
        // Nếu trước đó chưa load replies cũ thì lấy kèm từ server hoặc thêm trực tiếp
        if (!repliesMap[parentId]) {
          try {
            const listRes = await commentService.getComments(postId, { parentId, limit: 30 });
            setRepliesMap((prev) => ({ ...prev, [parentId]: listRes.data || [created] }));
          } catch {
            setRepliesMap((prev) => ({ ...prev, [parentId]: [created] }));
          }
        } else {
          setRepliesMap((prev) => ({
            ...prev,
            [parentId]: [...(prev[parentId] || []), created],
          }));
        }

        setComments((prev) =>
          prev.map((c) =>
            c._id === parentId ? { ...c, repliesCount: c.repliesCount + 1 } : c
          )
        );
        setExpandedReplies((prev) => ({ ...prev, [parentId]: true }));
        onCommentCountChange?.(res.data.postCommentsCount);
      }
      setReplyText('');
      setReplyingTo(null);
      toast.success('Đã gửi phản hồi bình luận!');
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Không thể gửi phản hồi'));
    } finally {
      setIsSubmittingReply(false);
    }
  };

  const handleDeleteComment = async (commentId: string, parentId?: string | null) => {
    if (!canUseApi) {
      let removedCount = 1;
      if (parentId) {
        setComments((prev) =>
          prev.map((c) =>
            c._id === parentId
              ? {
                  ...c,
                  repliesCount: Math.max(0, c.repliesCount - 1),
                  replies: (c.replies || []).filter((r) => r._id !== commentId),
                }
              : c
          )
        );
      } else {
        const target = comments.find((c) => c._id === commentId);
        removedCount = 1 + (target?.replies?.length || 0);
        setComments((prev) => prev.filter((c) => c._id !== commentId));
      }
      onCommentCountChange?.(Math.max(0, localTotal - removedCount));
      toast.info('Đã xóa bình luận');
      return;
    }

    try {
      const res = await commentService.deleteComment(commentId);
      if (parentId) {
        setRepliesMap((prev) => ({
          ...prev,
          [parentId]: (prev[parentId] || []).filter((r) => r._id !== commentId),
        }));
        setComments((prev) =>
          prev.map((c) =>
            c._id === parentId
              ? { ...c, repliesCount: Math.max(0, c.repliesCount - 1) }
              : c
          )
        );
      } else {
        setComments((prev) => prev.filter((c) => c._id !== commentId));
        setRepliesMap((prev) => {
          const next = { ...prev };
          delete next[commentId];
          return next;
        });
      }
      if (res.data?.postCommentsCount !== undefined) {
        onCommentCountChange?.(res.data.postCommentsCount);
      }
      toast.info('Đã xóa bình luận');
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Không thể xóa bình luận'));
    }
  };

  return (
    <div className="pt-4 mt-4 border-t border-slate-100 dark:border-slate-800 transition-colors duration-150">
      <div className="flex items-center justify-between mb-4">
        <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
          <MessageSquare className="w-4 h-4 text-brand-600 dark:text-rose-400" />
          <span>Bình luận ({displayedTotal})</span>
        </h4>
      </div>

      <form onSubmit={handleAddRootComment} className="flex items-center gap-3 mb-6">
        <Avatar
          src={user?.avatarUrl}
          name={user?.fullName || 'User'}
          size="sm"
          className="shrink-0 ring-2 ring-slate-100 dark:ring-slate-700"
        />
        <div className="flex-1 relative">
          <input
            type="text"
            readOnly={!isAuthenticated}
            placeholder={
              isAuthenticated
                ? 'Viết bình luận hoặc chia sẻ cảm nghĩ của bạn...'
                : 'Khách chỉ được xem — nhấn để đăng nhập bình luận...'
            }
            value={newCommentText}
            onClick={() => {
              if (!isAuthenticated) requireLoginToast();
            }}
            onChange={(e) => setNewCommentText(e.target.value)}
            disabled={isSubmitting}
            className="w-full h-11 pl-4 pr-11 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs sm:text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:bg-white dark:focus:bg-slate-800 focus:border-brand-500 focus:ring-2 focus:ring-rose-500/10 transition"
          />
          <button
            type="submit"
            disabled={isAuthenticated ? !newCommentText.trim() || isSubmitting : isSubmitting}
            aria-label="Gửi bình luận"
            className="absolute right-1.5 top-1.5 min-w-[32px] min-h-[32px] rounded-lg bg-brand-600 text-white flex items-center justify-center disabled:opacity-40 hover:bg-rose-700 transition"
          >
            {isSubmitting ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Send className="w-3.5 h-3.5" />
            )}
          </button>
        </div>
      </form>

      {isLoading ? (
        <div className="flex items-center justify-center py-6 text-xs text-slate-400 gap-2">
          <Loader2 className="w-4 h-4 animate-spin text-brand-600" />
          <span>Đang tải bình luận...</span>
        </div>
      ) : comments.length === 0 ? (
        <p className="text-xs text-slate-400 dark:text-slate-500 text-center py-4">
          Chưa có bình luận nào. Hãy là người đầu tiên chia sẻ ý kiến!
        </p>
      ) : (
        <div className="space-y-4">
          {comments.map((rootComment) => {
            const isOwnRoot = user?._id === rootComment.author._id;
            const loadedReplies = repliesMap[rootComment._id] ?? rootComment.replies ?? [];
            const isRepliesVisible = canUseApi
              ? Boolean(expandedReplies[rootComment._id])
              : loadedReplies.length > 0;

            return (
              <div key={rootComment._id} className="space-y-3">
                {/* Level 1: Root Comment */}
                <div className="flex items-start gap-2.5 group">
                  <button
                    type="button"
                    onClick={() => onSelectAuthor?.(rootComment.author.username)}
                    className="rounded-full shrink-0 mt-0.5"
                  >
                    <Avatar
                      src={rootComment.author.avatarUrl}
                      name={rootComment.author.fullName}
                      size="sm"
                    />
                  </button>
                  <div className="flex-1">
                    <div className="bg-slate-50 dark:bg-slate-800/70 rounded-2xl px-3.5 py-2.5 border border-slate-100 dark:border-slate-700/60">
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <div className="flex items-center gap-1.5">
                          <span
                            onClick={() => onSelectAuthor?.(rootComment.author.username)}
                            className="text-xs font-bold text-slate-900 dark:text-slate-100 hover:text-brand-600 cursor-pointer"
                          >
                            {rootComment.author.fullName}
                          </span>
                          <span className="text-[10px] text-slate-400 dark:text-slate-500">
                            @{rootComment.author.username}
                          </span>
                        </div>
                        <span className="text-[10px] text-slate-400 dark:text-slate-500">
                          {formatDate(rootComment.createdAt)}
                        </span>
                      </div>
                      <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-wrap">
                        {rootComment.content}
                      </p>
                    </div>

                    <div className="flex items-center gap-3 ml-2 mt-1 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                      <button
                        type="button"
                        onClick={() => {
                          if (!assertAuthenticated()) return;
                          setReplyingTo({
                            id: rootComment._id,
                            authorName: rootComment.author.fullName,
                          });
                        }}
                        className="hover:text-brand-600 dark:hover:text-rose-400 transition flex items-center gap-1"
                      >
                        <CornerDownRight className="w-3 h-3" />
                        <span>Trả lời</span>
                      </button>

                      {canUseApi && rootComment.repliesCount > 0 && (
                        <button
                          type="button"
                          onClick={() => handleToggleReplies(rootComment)}
                          className="hover:text-brand-600 dark:hover:text-rose-400 transition flex items-center gap-1"
                        >
                          <ChevronDown
                            className={`w-3 h-3 transition-transform ${
                              isRepliesVisible ? 'rotate-180' : ''
                            }`}
                          />
                          <span>
                            {isRepliesVisible
                              ? 'Ẩn phản hồi'
                              : `Xem ${rootComment.repliesCount} phản hồi`}
                          </span>
                        </button>
                      )}

                      {isOwnRoot && (
                        <button
                          type="button"
                          onClick={() => handleDeleteComment(rootComment._id)}
                          className="hover:text-red-600 dark:hover:text-red-400 transition flex items-center gap-1 opacity-0 group-hover:opacity-100 focus:opacity-100"
                        >
                          <Trash2 className="w-3 h-3" />
                          <span>Xóa</span>
                        </button>
                      )}
                    </div>
                  </div>
                </div>

                {/* Level 2: Replies */}
                {isRepliesVisible && (
                  <div className="pl-9 space-y-2.5 border-l-2 border-slate-100 dark:border-slate-800 ml-4">
                    {loadingReplies[rootComment._id] ? (
                      <div className="flex items-center gap-1.5 text-[11px] text-slate-400 py-1">
                        <Loader2 className="w-3 h-3 animate-spin" />
                        <span>Đang tải phản hồi...</span>
                      </div>
                    ) : (
                      loadedReplies.map((reply) => {
                        const isOwnReply = user?._id === reply.author._id;
                        return (
                          <div key={reply._id} className="flex items-start gap-2 group">
                            <Avatar
                              src={reply.author.avatarUrl}
                              name={reply.author.fullName}
                              size="xs"
                              className="mt-0.5 shrink-0"
                            />
                            <div className="flex-1">
                              <div className="bg-slate-50/80 dark:bg-slate-800/50 rounded-2xl px-3 py-2 border border-slate-100 dark:border-slate-700/50">
                                <div className="flex items-center justify-between gap-2 mb-0.5">
                                  <span
                                    onClick={() => onSelectAuthor?.(reply.author.username)}
                                    className="text-[11px] font-bold text-slate-900 dark:text-slate-100 hover:text-brand-600 cursor-pointer"
                                  >
                                    {reply.author.fullName}
                                  </span>
                                  <span className="text-[10px] text-slate-400 dark:text-slate-500">
                                    {formatDate(reply.createdAt)}
                                  </span>
                                </div>
                                <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                                  {reply.content}
                                </p>
                              </div>

                              {isOwnReply && (
                                <div className="ml-2 mt-0.5 text-[10px] text-slate-400 dark:text-slate-500">
                                  <button
                                    type="button"
                                    onClick={() => handleDeleteComment(reply._id, rootComment._id)}
                                    className="hover:text-red-600 dark:hover:text-red-400 transition flex items-center gap-1 opacity-0 group-hover:opacity-100 focus:opacity-100"
                                  >
                                    <Trash2 className="w-2.5 h-2.5" />
                                    <span>Xóa</span>
                                  </button>
                                </div>
                              )}
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>
                )}

                {replyingTo?.id === rootComment._id && (
                  <form
                    onSubmit={(e) => handleAddReply(rootComment._id, e)}
                    className="pl-9 ml-4 flex items-center gap-2 pt-1 animate-in fade-in"
                  >
                    <input
                      type="text"
                      autoFocus
                      placeholder={`Trả lời ${replyingTo.authorName}...`}
                      value={replyText}
                      onChange={(e) => setReplyText(e.target.value)}
                      disabled={isSubmittingReply}
                      className="flex-1 h-9 pl-3 pr-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs text-slate-800 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-brand-500"
                    />
                    <Button
                      type="submit"
                      variant="primary"
                      size="sm"
                      isLoading={isSubmittingReply}
                      className="h-9 py-0 px-3 text-xs"
                    >
                      Gửi
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="h-9 py-0 px-2 text-xs"
                      onClick={() => {
                        setReplyingTo(null);
                        setReplyText('');
                      }}
                    >
                      Hủy
                    </Button>
                  </form>
                )}
              </div>
            );
          })}

          {hasMore && (
            <div className="pt-2 text-center">
              <Button
                type="button"
                variant="outline"
                size="sm"
                isLoading={isLoadingMore}
                onClick={handleLoadMoreComments}
                className="text-xs"
              >
                Xem thêm bình luận cũ hơn
              </Button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
