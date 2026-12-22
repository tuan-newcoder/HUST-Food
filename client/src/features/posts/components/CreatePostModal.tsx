import React, { useEffect, useMemo, useRef, useState } from 'react';
import { BookOpen, Camera, ImagePlus, MapPin, Utensils, X } from 'lucide-react';
import { Modal } from '@/components/common/Modal';
import { Button } from '@/components/common/Button';
import { Input } from '@/components/common/Input';
import { Avatar } from '@/components/common/Avatar';
import { Post, PostType, RecipeInfo } from '@/types/post.types';
import { Place } from '@/types/place.types';
import { postService } from '@/services/postService';
import { placeService } from '@/services/placeService';
import { getApiErrorMessage } from '@/services/axiosClient';
import { useAuthStore } from '@/stores/useAuthStore';
import { toast } from '@/components/feedback/Toast';
import { usePlaceStore } from '@/features/places/usePlaceStore';
import { HUST_COORDINATES } from '@/features/maps/mockPlaces';
import { PlaceMapPicker } from '@/features/maps/components/PlaceMapPicker';
import { cn } from '@/utils/cn';

export type ComposerMode = 'EXPERIENCE' | 'RECIPE' | 'TAG_PLACE';

interface CreatePostModalProps {
  isOpen: boolean;
  onClose: () => void;
  onPostCreated?: (newPost: Post) => void;
  initialMode?: ComposerMode;
  defaultGroupId?: string | null;
  defaultGroupName?: string;
}

const MAX_IMAGES = 5;
const MAX_TITLE = 150;

export function parseComposerText(raw: string) {
  const text = raw.trim();
  const [firstLine, ...rest] = text.split('\n');
  const title = firstLine.replace(/#[\p{L}\p{N}_-]+/gu, '').trim().slice(0, MAX_TITLE);
  const body = rest.join('\n').trim();
  const tags = Array.from(
    new Set(
      (text.match(/#[\p{L}\p{N}_-]+/gu) ?? []).map((t) =>
        t.slice(1).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd')
      )
    )
  );
  return { title, content: body || text, tags };
}

const extractTags = (raw: string): string[] =>
  Array.from(
    new Set(
      (raw.match(/#[\p{L}\p{N}_-]+/gu) ?? []).map((t) =>
        t.slice(1).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd')
      )
    )
  );

const MODE_META: Record<
  ComposerMode,
  { modalTitle: string; tabLabel: string; postType: PostType }
> = {
  EXPERIENCE: {
    modalTitle: 'Đăng ảnh trải nghiệm',
    tabLabel: 'Ảnh trải nghiệm',
    postType: 'EXPERIENCE',
  },
  RECIPE: {
    modalTitle: 'Chia sẻ công thức nấu ăn',
    tabLabel: 'Công thức',
    postType: 'RECIPE',
  },
  TAG_PLACE: {
    modalTitle: 'Gắn thẻ Quán ăn',
    tabLabel: 'Gắn thẻ quán',
    postType: 'EXPERIENCE',
  },
};

export const CreatePostModal: React.FC<CreatePostModalProps> = ({
  isOpen,
  onClose,
  onPostCreated,
  initialMode = 'EXPERIENCE',
  defaultGroupId,
  defaultGroupName,
}) => {
  const { user, isDemoMode, updateUser } = useAuthStore();
  const mockPlaces = usePlaceStore((s) => s.places);
  const [apiPlaces, setApiPlaces] = useState<Place[]>([]);

  const [mode, setMode] = useState<ComposerMode>(initialMode);

  // State riêng cho từng form để khi đổi tab không bị lẫn lộn nội dung
  const [expTitle, setExpTitle] = useState('');
  const [expContent, setExpContent] = useState('');

  const [recipeTitle, setRecipeTitle] = useState('');
  const [ingredientsText, setIngredientsText] = useState('');
  const [recipeStepsText, setRecipeStepsText] = useState('');

  const [placeId, setPlaceId] = useState<string>('');
  const [placeTitle, setPlaceTitle] = useState('');
  const [placeContent, setPlaceContent] = useState('');

  const [images, setImages] = useState<string[]>([]);
  const [imageFiles, setImageFiles] = useState<File[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      setMode(initialMode);
    }
  }, [isOpen, initialMode]);

  useEffect(() => {
    if (!isOpen || isDemoMode) return;
    let cancelled = false;
    // Dùng /places/nearby với bán kính rộng để lấy đủ tọa độ location cho bản đồ chọn quán
    placeService
      .getNearbyPlaces({
        lat: HUST_COORDINATES[0],
        lng: HUST_COORDINATES[1],
        radius: 15000,
        limit: 50,
      })
      .then((res) => {
        if (!cancelled && Array.isArray(res.data)) {
          setApiPlaces(res.data);
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [isOpen, isDemoMode]);

  const places = !isDemoMode && apiPlaces.length > 0 ? apiPlaces : mockPlaces;
  const selectedPlace = places.find((p) => p._id === placeId);

  const detectedTags = useMemo(() => {
    if (mode === 'EXPERIENCE') return extractTags(`${expTitle}\n${expContent}`);
    if (mode === 'RECIPE') return extractTags(`${recipeTitle}\n${recipeStepsText}`);
    return extractTags(`${placeTitle}\n${placeContent}`);
  }, [mode, expTitle, expContent, recipeTitle, recipeStepsText, placeTitle, placeContent]);

  const canSubmit = useMemo(() => {
    if (mode === 'EXPERIENCE') {
      return expTitle.trim().length > 0 || expContent.trim().length > 0 || images.length > 0;
    }
    if (mode === 'RECIPE') {
      return recipeTitle.trim().length > 0 && recipeStepsText.trim().length > 0;
    }
    return Boolean(placeId) && (placeTitle.trim().length > 0 || placeContent.trim().length > 0);
  }, [mode, expTitle, expContent, images.length, recipeTitle, recipeStepsText, placeId, placeTitle, placeContent]);

  const reset = () => {
    setExpTitle('');
    setExpContent('');
    setRecipeTitle('');
    setIngredientsText('');
    setRecipeStepsText('');
    setPlaceId('');
    setPlaceTitle('');
    setPlaceContent('');
    setImages([]);
    setImageFiles([]);
  };

  const handleFiles = (files: FileList | null) => {
    if (!files) return;
    const room = MAX_IMAGES - images.length;
    if (room <= 0) {
      toast.warning(`Tối đa ${MAX_IMAGES} ảnh cho mỗi bài viết`);
      return;
    }
    if (files.length > room) toast.warning(`Tối đa ${MAX_IMAGES} ảnh cho mỗi bài viết`);
    const picked = Array.from(files).slice(0, room);
    setImageFiles((prev) => [...prev, ...picked]);
    setImages((prev) => [...prev, ...picked.map((f) => URL.createObjectURL(f))]);
  };

  const buildRecipeInfo = (): RecipeInfo | undefined => {
    if (mode !== 'RECIPE') return undefined;
    const ingredients = ingredientsText
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean)
      .map((line) => {
        const [name, ...amount] = line.split(/\s+-\s+|:\s*/);
        return { name: name.trim(), amount: amount.join(' ').trim() };
      });
    return {
      cookingTimeMinutes: 0,
      estimatedCost: 0,
      servings: 1,
      difficulty: 'EASY',
      ingredients,
      steps: [],
    };
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canSubmit) {
      if (mode === 'RECIPE') {
        toast.warning('Vui lòng nhập tên món ăn và cách nấu');
      } else if (mode === 'TAG_PLACE' && !placeId) {
        toast.warning('Vui lòng chọn một quán ăn trên bản đồ');
      } else {
        toast.warning('Hãy nhập nội dung chia sẻ trước khi đăng');
      }
      return;
    }

    let finalTitle = '';
    let finalContent = '';

    if (mode === 'EXPERIENCE') {
      const rawContent = expContent.trim();
      finalTitle = (expTitle.trim() || rawContent.split('\n')[0] || 'Khoảnh khắc ẩm thực').slice(0, MAX_TITLE);
      finalContent = rawContent || finalTitle;
    } else if (mode === 'RECIPE') {
      finalTitle = recipeTitle.trim().slice(0, MAX_TITLE);
      finalContent = recipeStepsText.trim();
    } else {
      const rawContent = placeContent.trim();
      finalTitle = (
        placeTitle.trim() ||
        (selectedPlace ? `Trải nghiệm tại ${selectedPlace.name}` : rawContent.split('\n')[0])
      ).slice(0, MAX_TITLE);
      finalContent = rawContent || finalTitle;
    }

    setIsLoading(true);

    const validPlaceId =
      mode === 'TAG_PLACE' && placeId && /^[a-f\d]{24}$/i.test(placeId) ? placeId : null;

    let uploadedImages: string[] = [];
    if (!isDemoMode && imageFiles.length > 0) {
      try {
        const uploadRes = await postService.uploadImages(imageFiles);
        uploadedImages = uploadRes.data?.urls || [];
      } catch {
        toast.error('Không thể tải ảnh lên, vui lòng thử lại');
        setIsLoading(false);
        return;
      }
    }

    const finalImages = !isDemoMode ? uploadedImages : images;
    const postType = MODE_META[mode].postType;

    const payload = {
      postType,
      title: finalTitle,
      content: finalContent,
      images: finalImages,
      tags: detectedTags,
      placeId: validPlaceId,
      groupId: defaultGroupId || null,
      recipeInfo: buildRecipeInfo(),
    };

    if (isDemoMode) {
      const mockPost: Post = {
        _id: 'post_' + Date.now(),
        authorId: user?._id || 'usr_hust_01',
        author: {
          _id: user?._id || 'usr_hust_01',
          username: user?.username || 'tuan_le',
          fullName: user?.fullName || 'Lê Anh Tuấn',
          avatarUrl: user?.avatarUrl || '',
        },
        ...payload,
        place:
          mode === 'TAG_PLACE' && placeId && selectedPlace
            ? {
                _id: selectedPlace._id,
                name: selectedPlace.name,
                address: selectedPlace.address,
                coverImage: selectedPlace.coverImage,
                averageRatings: selectedPlace.averageRatings,
              }
            : null,
        metrics: { yummyCount: 0, commentsCount: 0, savesCount: 0 },
        status: 'PUBLISHED',
        isYummied: false,
        createdAt: new Date().toISOString(),
      };
      onPostCreated?.(mockPost);
      setIsLoading(false);
      toast.success('Đã đăng bài viết lên bảng tin!');
      reset();
      onClose();
      return;
    }

    try {
      const res = await postService.createPost(payload);
      if (res.data?.post) {
        onPostCreated?.(res.data.post);
      }
      if (user) {
        updateUser({ postsCount: (user.postsCount || 0) + 1 });
      }
      toast.success('Đã đăng bài viết lên bảng tin!');
      reset();
      onClose();
    } catch (err: unknown) {
      toast.error(getApiErrorMessage(err, 'Đăng bài viết thất bại, vui lòng thử lại'));
    } finally {
      setIsLoading(false);
    }
  };

  const renderImageUploader = (emphasized = false, caption = 'Ảnh món ăn') => (
    <div className="space-y-2">
      <div className="flex items-center justify-between text-xs font-semibold text-slate-600 dark:text-slate-300">
        <span>{caption}</span>
        <span className="text-slate-400 tabular-nums">{images.length}/{MAX_IMAGES} ảnh</span>
      </div>

      {emphasized && images.length === 0 ? (
        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          className="w-full h-36 rounded-2xl border-2 border-dashed border-rose-200 dark:border-rose-900/60 bg-rose-50/40 dark:bg-rose-950/15 hover:border-brand-500 hover:bg-rose-50/80 dark:hover:bg-rose-950/30 text-slate-600 dark:text-slate-300 flex flex-col items-center justify-center gap-2 transition"
        >
          <div className="w-11 h-11 rounded-2xl bg-white dark:bg-slate-800 shadow-sm flex items-center justify-center text-brand-600 dark:text-rose-400">
            <Camera className="w-5 h-5" />
          </div>
          <span className="text-xs sm:text-sm font-bold text-slate-800 dark:text-slate-100">
            Chọn ảnh món ăn từ thiết bị (tối đa {MAX_IMAGES} ảnh)
          </span>
        </button>
      ) : (
        <div className="flex flex-wrap gap-2.5">
          {images.map((src, i) => (
            <div key={src} className="relative w-20 h-20">
              <img src={src} alt={`Ảnh ${i + 1}`} className="w-full h-full rounded-xl object-cover border border-slate-200 dark:border-slate-700" />
              <button
                type="button"
                aria-label={`Xóa ảnh ${i + 1}`}
                onClick={() => {
                  setImages((prev) => prev.filter((_, idx) => idx !== i));
                  setImageFiles((prev) => prev.filter((_, idx) => idx !== i));
                }}
                className="absolute -top-2 -right-2 w-7 h-7 rounded-full bg-slate-900 text-white border-2 border-white flex items-center justify-center"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
          {images.length < MAX_IMAGES && (
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className="w-20 h-20 rounded-xl border-2 border-dashed border-slate-300 dark:border-slate-600 text-slate-500 dark:text-slate-400 hover:border-brand-500 hover:text-brand-600 flex flex-col items-center justify-center gap-1 text-[11px] font-semibold transition"
            >
              <ImagePlus className="w-5 h-5" />
              <span>Thêm ảnh</span>
            </button>
          )}
        </div>
      )}

      <input
        ref={fileRef}
        type="file"
        accept="image/*"
        multiple
        hidden
        onChange={(e) => {
          handleFiles(e.target.files);
          e.target.value = '';
        }}
      />
    </div>
  );

  const modeSwitchButton = (
    targetMode: ComposerMode,
    icon: React.ReactNode
  ) => (
    <button
      key={targetMode}
      type="button"
      role="radio"
      aria-checked={mode === targetMode}
      onClick={() => setMode(targetMode)}
      className={cn(
        'min-h-[38px] px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition flex-1',
        mode === targetMode
          ? 'bg-white dark:bg-slate-700 text-brand-600 dark:text-rose-300 shadow-sm'
          : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
      )}
    >
      {icon}
      <span className="truncate">{MODE_META[targetMode].tabLabel}</span>
    </button>
  );

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={MODE_META[mode].modalTitle}
      maxWidth="xl"
      footer={
        <Button
          type="submit"
          form="create-post-form"
          size="lg"
          className="w-full"
          isLoading={isLoading}
          disabled={!canSubmit}
        >
          {mode === 'RECIPE'
            ? 'Đăng công thức'
            : mode === 'TAG_PLACE'
              ? 'Đăng đánh dấu quán ăn'
              : 'Đăng bài trải nghiệm'}
        </Button>
      }
    >
      <form
        id="create-post-form"
        onSubmit={handleSubmit}
        className="flex flex-col gap-4 max-h-[70vh] overflow-y-auto pr-1"
      >
        {/* User & Mode Switcher */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <Avatar src={user?.avatarUrl} name={user?.fullName} size="md" />
            <div className="min-w-0">
              <div className="text-sm font-bold text-slate-900 dark:text-white truncate">
                {user?.fullName}
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400">Công khai</div>
            </div>
          </div>

          <div
            role="radiogroup"
            aria-label="Chọn loại bài viết"
            className="flex p-1 rounded-2xl bg-slate-100 dark:bg-slate-800 gap-1"
          >
            {modeSwitchButton('EXPERIENCE', <Utensils className="w-3.5 h-3.5 shrink-0" />)}
            {modeSwitchButton('RECIPE', <BookOpen className="w-3.5 h-3.5 shrink-0" />)}
            {modeSwitchButton('TAG_PLACE', <MapPin className="w-3.5 h-3.5 shrink-0" />)}
          </div>
        </div>

        {/* FORM 1: ĐĂNG ẢNH TRẢI NGHIỆM */}
        {mode === 'EXPERIENCE' && (
          <div className="space-y-4">
            {renderImageUploader(true, 'Ảnh món ăn / Khoảnh khắc * (hoặc viết cảm nhận bên dưới)')}

            <Input
              label="Tiêu đề trải nghiệm"
              value={expTitle}
              onChange={(e) => setExpTitle(e.target.value)}
              maxLength={MAX_TITLE}
              placeholder="VD: Bún cá cay ngõ Tự Do nóng hổi buổi trưa"
            />

            <label className="flex flex-col gap-1.5">
              <span className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                Cảm nhận & mô tả
              </span>
              <textarea
                rows={4}
                value={expContent}
                onChange={(e) => setExpContent(e.target.value)}
                placeholder="Chia sẻ hương vị món ăn, mức giá, không gian quán... Gõ #tag để gắn chủ đề (VD: #mon-ngon-bk)"
                className="w-full p-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm leading-relaxed text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-brand-600"
              />
            </label>
          </div>
        )}

        {/* FORM 2: CHIA SẺ CÔNG THỨC (Chỉ giữ Nguyên liệu + Cách nấu, bỏ Thời gian phút) */}
        {mode === 'RECIPE' && (
          <div className="space-y-4">
            <Input
              label="Tên món ăn *"
              value={recipeTitle}
              onChange={(e) => setRecipeTitle(e.target.value)}
              maxLength={MAX_TITLE}
              placeholder="VD: Cơm chiên kim chi bò bằng nồi cơm điện"
              required
            />

            <label className="flex flex-col gap-1.5">
              <span className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                Nguyên liệu
              </span>
              <textarea
                rows={3}
                value={ingredientsText}
                onChange={(e) => setIngredientsText(e.target.value)}
                placeholder={'Mỗi dòng một nguyên liệu (kèm định lượng nếu có), VD:\nThịt bò - 200g\nCơm nguội - 2 bát\nKim chi - 1 bát'}
                className="w-full p-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-amber-50/30 dark:bg-slate-800 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500"
              />
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                Cách nấu & lưu ý *
              </span>
              <textarea
                rows={4}
                value={recipeStepsText}
                onChange={(e) => setRecipeStepsText(e.target.value)}
                placeholder="Ghi rõ các bước thực hiện, thời gian đun/nấu trong từng bước và bí quyết món ngon... (gõ #cong-thuc để gắn hashtag)"
                className="w-full p-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm leading-relaxed text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-brand-600"
                required
              />
            </label>

            {renderImageUploader(false, 'Ảnh thành phẩm (không bắt buộc)')}
          </div>
        )}

        {/* FORM 3: GẮN THẺ QUÁN ĂN (Chọn trực tiếp trên bản đồ) */}
        {mode === 'TAG_PLACE' && (
          <div className="space-y-4">
            <div>
              <div className="text-sm font-semibold text-slate-700 dark:text-slate-200 mb-2">
                1. Chọn quán ăn trên bản đồ *
              </div>
              <PlaceMapPicker
                places={places}
                selectedPlaceId={placeId}
                onSelectPlace={setPlaceId}
              />
            </div>

            <Input
              label="Tiêu đề check-in"
              value={placeTitle}
              onChange={(e) => setPlaceTitle(e.target.value)}
              maxLength={MAX_TITLE}
              placeholder={
                selectedPlace
                  ? `Review nhanh ${selectedPlace.name}`
                  : 'VD: Ghé ăn trưa tại quán quen gần cổng Parabol'
              }
            />

            <label className="flex flex-col gap-1.5">
              <span className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                2. Đánh giá & cảm nhận của bạn *
              </span>
              <textarea
                rows={3}
                value={placeContent}
                onChange={(e) => setPlaceContent(e.target.value)}
                placeholder="Món nào ngon nhất, giá cả, phục vụ ra sao... Gõ #tag nếu muốn gắn chủ đề"
                className="w-full p-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm leading-relaxed text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-brand-600"
              />
            </label>

            {renderImageUploader(false, 'Ảnh chụp tại quán (không bắt buộc)')}
          </div>
        )}

        {detectedTags.length > 0 && (
          <div className="text-xs text-slate-500 dark:text-slate-400 flex flex-wrap items-center gap-1.5">
            <span>Hashtag tự động gắn:</span>
            {detectedTags.map((t) => (
              <span
                key={t}
                className="px-2 py-0.5 rounded-md bg-rose-50 dark:bg-rose-950/40 text-brand-600 dark:text-rose-300 font-semibold"
              >
                #{t}
              </span>
            ))}
          </div>
        )}
      </form>
    </Modal>
  );
};
