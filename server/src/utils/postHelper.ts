import { Types } from 'mongoose';
import Reaction from '../models/Reaction';
import Bookmark from '../models/Bookmark';

export interface LeanPostDoc {
  _id: Types.ObjectId | string;
  authorId: Record<string, unknown> | Types.ObjectId | string;
  placeId?: Record<string, unknown> | Types.ObjectId | string | null;
  [key: string]: unknown;
}

export const formatPostsWithUserContext = async (
  posts: LeanPostDoc[],
  currentUserId?: string | null
) => {
  if (posts.length === 0) return [];

  const postIds = posts.map((p) => p._id);
  let yummiedSet = new Set<string>();
  let bookmarkedSet = new Set<string>();

  if (currentUserId) {
    const [reactions, bookmarks] = await Promise.all([
      Reaction.find({
        userId: currentUserId,
        postId: { $in: postIds },
      })
        .select('postId')
        .lean(),
      Bookmark.find({
        userId: currentUserId,
        targetType: 'POST',
        postId: { $in: postIds },
      })
        .select('postId')
        .lean(),
    ]);

    yummiedSet = new Set(reactions.map((r) => String(r.postId)));
    bookmarkedSet = new Set(bookmarks.map((b) => String(b.postId)));
  }

  return posts.map((post) => {
    const idStr = String(post._id);
    const populatedAuthor =
      post.authorId && typeof post.authorId === 'object' && 'username' in post.authorId
        ? post.authorId
        : null;
    const populatedPlace =
      post.placeId && typeof post.placeId === 'object' && 'name' in post.placeId
        ? post.placeId
        : null;

    const rawAuthorId = populatedAuthor
      ? String((populatedAuthor as { _id: unknown })._id)
      : String(post.authorId);
    const rawPlaceId = populatedPlace
      ? String((populatedPlace as { _id: unknown })._id)
      : post.placeId
        ? String(post.placeId)
        : null;

    return {
      ...post,
      authorId: rawAuthorId,
      author: populatedAuthor,
      placeId: rawPlaceId,
      place: populatedPlace,
      isYummied: yummiedSet.has(idStr),
      isBookmarked: bookmarkedSet.has(idStr),
    };
  });
};
