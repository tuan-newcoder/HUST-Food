import 'dotenv/config';
import mongoose from 'mongoose';
import User from '../models/User';
import Place from '../models/Place';
import Review from '../models/Review';
import Post from '../models/Post';
import Comment from '../models/Comment';
import Report from '../models/Report';
import Follow from '../models/Follow';
import Friendship, { buildFriendshipPairKey } from '../models/Friendship';
import Message, { buildConversationKey } from '../models/Message';
import Notification from '../models/Notification';
import Group from '../models/Group';
import { connectDB } from '../config/db';
import { hashPassword } from '../utils/passwordHash';
import { recalculatePlaceRatings } from '../services/review.service';
import { REAL_HUST_PLACES } from './realPlacesData';

const OLD_DUMMY_POST_TITLES = [
  'Bún cá cay ngõ Tự Do - Cứu cánh cuối tháng của sinh viên Bách Khoa!',
  'Bánh mì chảo Cột Điện Quán ngõ 27 Tạ Quang Bửu nóng hổi vừa thổi vừa ăn',
  'Quán cà phê học bài view thẳng thư viện Tạ Quang Bửu có ổ cắm từng bàn',
  'Bún đậu mắm tôm mẹt đầy đủ ngõ 17 Tạ Quang Bửu - Chả cốm nóng giòn',
  'Chè sầu & Tào phớ đối diện KTX B7 giải nhiệt buổi chiều',
  '[Quảng cáo] Nhận làm hộ đồ án giá rẻ siêu tốc liên hệ ngay',
];

const OLD_REPLACED_AVATARS = new Set([
  'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&h=150&fit=crop&crop=faces',
  'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&h=150&fit=crop&crop=faces',
]);

const ensureUser = async (payload: {
  username: string;
  email: string;
  passwordHash: string;
  fullName: string;
  avatarUrl: string;
  bio: string;
  role: 'USER' | 'ADMIN';
  status: 'ACTIVE' | 'BANNED';
}) => {
  let user = await User.findOne({ username: payload.username });
  if (!user) {
    user = await User.create(payload);
  } else if (
    (payload.username === 'tranglee' || payload.username === 'namhoang_cook') &&
    OLD_REPLACED_AVATARS.has(user.avatarUrl)
  ) {
    user.avatarUrl = payload.avatarUrl;
    await user.save();
  }
  return user;
};

const seedData = async () => {
  try {
    await connectDB();

    await Promise.all([
      User.syncIndexes(),
      Place.syncIndexes(),
      Post.syncIndexes(),
      Review.syncIndexes(),
      Friendship.syncIndexes(),
      Message.syncIndexes(),
      Group.syncIndexes(),
    ]);

    const defaultPassHash = await hashPassword('123456');
    const adminPassHash = await hashPassword('Admin@123');

    // 1. Tạo tài khoản Admin & Reviewer mẫu
    const [adminUser, tuanUser, trangUser, namUser] = await Promise.all([
      ensureUser({
        username: 'admin_hust',
        email: 'admin@hustfood.vn',
        passwordHash: adminPassHash,
        fullName: 'Quản trị viên HUST-Food',
        avatarUrl: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?w=150&h=150&fit=crop&crop=faces',
        bio: 'Ban điều hành cộng đồng ẩm thực HUST-Food',
        role: 'ADMIN',
        status: 'ACTIVE',
      }),
      ensureUser({
        username: 'tuan_le',
        email: 'tuan.le@hustfood.vn',
        passwordHash: defaultPassHash,
        fullName: 'Lê Anh Tuấn',
        avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&h=150&fit=crop&crop=faces',
        bio: 'Mê cơm niêu, bún chả & cà phê học bài quanh khu Bách Khoa',
        role: 'USER',
        status: 'ACTIVE',
      }),
      ensureUser({
        username: 'tranglee',
        email: 'trang.le@hustfood.vn',
        passwordHash: defaultPassHash,
        fullName: 'Lê Minh Trang',
        avatarUrl: 'https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?w=200&h=200&fit=crop',
        bio: 'Reviewer món ngon quanh Trần Đại Nghĩa - Lê Thanh Nghị - Mai Hắc Đế',
        role: 'USER',
        status: 'ACTIVE',
      }),
      ensureUser({
        username: 'namhoang_cook',
        email: 'nam.hoang@hustfood.vn',
        passwordHash: defaultPassHash,
        fullName: 'Hoàng Nam',
        avatarUrl: 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=200&h=200&fit=crop',
        bio: 'Đầu bếp KTX • Chia sẻ công thức nấu ăn tiết kiệm & quán ăn thật',
        role: 'USER',
        status: 'ACTIVE',
      }),
    ]);

    const seedAuthorIds = [adminUser._id, tuanUser._id, trangUser._id, namUser._id];

    // Dọn các địa điểm/review/bài viết giả lập cũ (KHÔNG đụng tới dữ liệu do người dùng thật tự tạo)
    const dummyPlaces = await Place.find({
      $or: [
        { slug: /^seed-demo-/ },
        { slug: /^hust-place-/ },
        { address: /^Địa điểm (giả lập|kiểm thử)/i },
        { name: /^(Quán phở BE2|.*mẫu \d+)/i },
      ],
    })
      .select('_id')
      .lean();
    if (dummyPlaces.length > 0) {
      const dummyPlaceIds = dummyPlaces.map((p) => p._id);
      await Promise.all([
        Place.deleteMany({ _id: { $in: dummyPlaceIds } }),
        Review.deleteMany({ placeId: { $in: dummyPlaceIds } }),
        Post.deleteMany({ placeId: { $in: dummyPlaceIds }, authorId: { $in: seedAuthorIds } }),
      ]);
    }
    await Post.deleteMany({
      title: { $in: OLD_DUMMY_POST_TITLES },
      authorId: { $in: seedAuthorIds },
    });
    const oldSpamUser = await User.findOne({ username: 'quangcao_spam' }).select('_id').lean();
    if (oldSpamUser) {
      await Post.deleteMany({ authorId: oldSpamUser._id, tags: 'spam-demo' });
    }
    await User.deleteMany({
      $or: [{ username: /^be2_/i }, { fullName: /^(BE2 User|BE2 Test)$/i }],
    });

    // 2. Tạo/cập nhật 124 quán ăn & cafe THẬT phân bố đều 8 hướng quanh cụm Bách - Kinh - Xây (bán kính ~3km)
    const creators = [tuanUser._id, trangUser._id, namUser._id, adminUser._id];
    const seededPlaces = [];

    for (let i = 0; i < REAL_HUST_PLACES.length; i++) {
      const item = REAL_HUST_PLACES[i];
      const place = await Place.findOneAndUpdate(
        { slug: item.slug },
        {
          $setOnInsert: {
            slug: item.slug,
            createdBy: creators[i % creators.length],
            status: 'ACTIVE',
          },
          $set: {
            name: item.name,
            category: item.category,
            address: item.address,
            coverImage: item.coverImage,
            images: item.gallery && item.gallery.length > 0 ? item.gallery : [item.coverImage],
            priceRange: item.priceRange,
            openingHours: item.openingHours,
            menu: item.menu,
            location: {
              type: 'Point',
              coordinates: item.coordinates,
            },
          },
        },
        { upsert: true, new: true }
      );
      seededPlaces.push(place);
    }

    // 3. Tạo Review 4 tiêu chí sát thực tế theo đúng món của từng quán
    const ratingSets = [
      { taste: 5, price: 4, hygiene: 5, service: 5 },
      { taste: 4, price: 5, hygiene: 4, service: 4 },
      { taste: 5, price: 5, hygiene: 4, service: 4 },
      { taste: 4, price: 4, hygiene: 5, service: 5 },
    ];
    const authors = [trangUser._id, tuanUser._id, namUser._id];

    let createdFirstReview = null;
    for (let i = 0; i < REAL_HUST_PLACES.length; i++) {
      const place = seededPlaces[i];
      const item = REAL_HUST_PLACES[i];
      const author1 = authors[i % authors.length];
      const r1 = ratingSets[i % ratingSets.length];

      let review1 = await Review.findOne({ placeId: place._id, authorId: author1 });
      if (!review1) {
        review1 = await Review.create({
          placeId: place._id,
          authorId: author1,
          ratings: r1,
          content: item.reviewNotes[0],
          images: [item.coverImage],
          status: 'PUBLISHED',
        });
      }
      if (i === 0) createdFirstReview = review1;

      if (i < 60) {
        const author2 = authors[(i + 1) % authors.length];
        const r2 = ratingSets[(i + 1) % ratingSets.length];
        const exists2 = await Review.exists({ placeId: place._id, authorId: author2 });
        if (!exists2) {
          await Review.create({
            placeId: place._id,
            authorId: author2,
            ratings: r2,
            content: item.reviewNotes[1],
            images: [],
            status: 'PUBLISHED',
          });
        }
      }

      await recalculatePlaceRatings(place._id);
    }

    // 4. Tạo 22 bài viết EXPERIENCE (gắn quán thật khắp 8 hướng) & RECIPE
    const bySlug = new Map(seededPlaces.map((p) => [p.slug, p]));
    const samplePosts = [
      {
        authorId: trangUser._id,
        postType: 'EXPERIENCE' as const,
        title: 'Kombo 46 Trần Đại Nghĩa - Cơm niêu Singapore cháy giòn chuẩn vị',
        content:
          'Tan ca trưa ghé ngay Kombo 46 Trần Đại Nghĩa gọi niêu bò sốt tiêu đen với gà sốt nấm. Lớp cơm cháy ở đáy vàng giòn rụm, rưới sốt trộn đều rất đậm vị. Khoảng 92k/suất kèm canh rong biển hoặc gọi thêm canh chua ngao ăn chung.',
        images: [bySlug.get('real-hust-01-kombo-tran-dai-nghia')!.coverImage],
        tags: ['com-nieu', 'tran-dai-nghia', 'mon-ngon-bk'],
        placeId: bySlug.get('real-hust-01-kombo-tran-dai-nghia')!._id,
        metrics: { yummyCount: 28, commentsCount: 4, savesCount: 11 },
        status: 'PUBLISHED' as const,
      },
      {
        authorId: tuanUser._id,
        postType: 'EXPERIENCE' as const,
        title: 'Bún chả chan Dương Gia Bảo (114 Mai Hắc Đế) - Quán Michelin Bib Gourmand gần Bách Khoa',
        content:
          'Lần đầu thử kiểu bún chả chan nước dùng ninh xương nóng hổi thay vì nước mắm chấm riêng. Chả viên, chả miếng và chả lá xương sông nướng than thơm lừng, suất đầy đặn 50k. Điểm cộng là sạch sẽ, điểm trừ là trưa rất đông nên nên đi trước 12h30.',
        images: [bySlug.get('real-hust-02-bun-cha-chan-mai-hac-de')!.coverImage],
        tags: ['bun-cha-chan', 'mai-hac-de', 'michelin-hanoi'],
        placeId: bySlug.get('real-hust-02-bun-cha-chan-mai-hac-de')!._id,
        metrics: { yummyCount: 46, commentsCount: 7, savesCount: 19 },
        status: 'PUBLISHED' as const,
      },
      {
        authorId: namUser._id,
        postType: 'RECIPE' as const,
        title: 'Công thức Cơm chiên kim chi bò bằng nồi cơm điện trong KTX',
        content:
          'Bước 1: Phi thơm tỏi với chút dầu trong lòng nồi cơm điện khoảng 2 phút.\nBước 2: Cho thịt bò xay và kim chi vào đảo đều 4-5 phút cho dậy mùi.\nBước 3: Đổ cơm nguội trộn cùng tương ớt Gochujang, bật Cook thêm 5 phút là có ngay bữa tối nóng hổi.',
        images: ['https://images.unsplash.com/photo-1603133872878-684f208fb84b?w=800&auto=format&fit=crop&q=80'],
        tags: ['cong-thuc', 'ktx-bach-khoa', 'nau-an-tiet-kiem'],
        recipeInfo: {
          cookingTimeMinutes: 15,
          estimatedCost: 35000,
          servings: 2,
          difficulty: 'EASY' as const,
          ingredients: [
            { name: 'Thịt bò xay', amount: '100g' },
            { name: 'Kim chi cải thảo', amount: '1 bát nhỏ' },
            { name: 'Cơm nguội', amount: '2 bát' },
            { name: 'Tương ớt Gochujang', amount: '1 thìa canh' },
          ],
          steps: [
            { stepNumber: 1, instruction: 'Phi thơm tỏi với chút dầu trong lòng nồi cơm điện' },
            { stepNumber: 2, instruction: 'Xào sơ thịt bò và kim chi cho dậy mùi' },
            { stepNumber: 3, instruction: 'Đổ cơm nguội trộn đều, bật Cook thêm 5 phút là xong' },
          ],
        },
        metrics: { yummyCount: 18, commentsCount: 2, savesCount: 11 },
        status: 'PUBLISHED' as const,
      },
      {
        authorId: tuanUser._id,
        postType: 'EXPERIENCE' as const,
        title: 'The Sipping Bar Waterfront - Quán cà phê view hồ Bảy Mẫu ngay cổng Đại Cồ Việt',
        content:
          'Đi bộ từ cổng Đại Cồ Việt vào công viên Thống Nhất là tới quán nằm sát mặt hồ. Buổi chiều lộng gió ngồi uống Cold Brew chanh vàng hoặc cà phê kem muối (66k) cực thư giãn sau giờ học căng thẳng.',
        images: [bySlug.get('real-hust-23-the-sipping-bar-dai-co-viet')!.coverImage],
        tags: ['cafe-view-ho', 'dai-co-viet', 'cong-vien-thong-nhat'],
        placeId: bySlug.get('real-hust-23-the-sipping-bar-dai-co-viet')!._id,
        metrics: { yummyCount: 35, commentsCount: 5, savesCount: 16 },
        status: 'PUBLISHED' as const,
      },
      {
        authorId: trangUser._id,
        postType: 'EXPERIENCE' as const,
        title: 'The Ramen Mafia (118 Mai Hắc Đế) - Tô Ramen Tonkotsu béo ngậy đúng điệu Nhật',
        content:
          'Nước hầm xương heo Tonkotsu rất đậm mà không bị ngấy, sợi mì thủ công dai ngon. Nếu thích vị cay hơn thì gọi Tan Tan thịt băm cay, ăn kèm đĩa bánh xếp Gyoza 68k nữa là no nê.',
        images: [bySlug.get('real-hust-07-the-ramen-mafia-mai-hac-de')!.coverImage],
        tags: ['ramen', 'mai-hac-de', 'mon-nhat'],
        placeId: bySlug.get('real-hust-07-the-ramen-mafia-mai-hac-de')!._id,
        metrics: { yummyCount: 31, commentsCount: 4, savesCount: 13 },
        status: 'PUBLISHED' as const,
      },
      {
        authorId: namUser._id,
        postType: 'EXPERIENCE' as const,
        title: 'Paris Gâteaux 2A Trần Đại Nghĩa - Chỗ ngồi học nhóm yên tĩnh kèm bánh ngọt Pháp',
        content:
          'Sáng sớm ghé đầu Trần Đại Nghĩa mua chiếc Croissant bơ Pháp (35k) hoặc set bánh nóng Panini. Không gian sạch đẹp, nhân viên lịch sự, rất gần khu vực Bách - Kinh - Xây.',
        images: bySlug.get('real-hust-15-paris-gateaux-tran-dai-nghia')!.images,
        tags: ['bakery', 'tran-dai-nghia', 'cafe-hoc-bai'],
        placeId: bySlug.get('real-hust-15-paris-gateaux-tran-dai-nghia')!._id,
        metrics: { yummyCount: 24, commentsCount: 3, savesCount: 9 },
        status: 'PUBLISHED' as const,
      },
      {
        authorId: trangUser._id,
        postType: 'RECIPE' as const,
        title: 'Trà đào cam sả mát lạnh tự pha tại phòng chỉ tốn 15k/ly',
        content:
          'Đập dập sả đun sôi với nước trong 5 phút rồi hãm trà túi lọc khoảng 3 phút cho thơm. Để nguội bớt, thêm siro đào, nước cốt cam tươi và vài lát đào ngâm cùng đá lạnh là có ngay ly trà chuẩn quán học bài.',
        images: ['https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?w=800&auto=format&fit=crop&q=80'],
        tags: ['cong-thuc', 'cafe-hoc-bai', 'nau-an-tiet-kiem'],
        recipeInfo: {
          cookingTimeMinutes: 10,
          estimatedCost: 15000,
          servings: 2,
          difficulty: 'EASY' as const,
          ingredients: [
            { name: 'Trà túi lọc đen hoặc ô long', amount: '2 gói' },
            { name: 'Sả tươi', amount: '2 cây' },
            { name: 'Cam vàng', amount: '1 quả' },
            { name: 'Đào ngâm hộp', amount: '4 miếng' },
          ],
          steps: [],
        },
        metrics: { yummyCount: 19, commentsCount: 3, savesCount: 12 },
        status: 'PUBLISHED' as const,
      },
      {
        authorId: tuanUser._id,
        postType: 'EXPERIENCE' as const,
        title: 'Dookki Vincom Bà Triệu (191 Bà Triệu) - Buffet lẩu Tokbokki 139k đi nhóm cực vui',
        content:
          'Đi từ Bách Khoa ra Vincom Bà Triệu chưa đầy 10 phút. Tự pha 8 loại sốt theo độ cay mình thích, quầy line có đủ chả cá Hàn, bánh gạo phô mai, miến trộn và gà rán.',
        images: bySlug.get('real-hust-08-dookki-vincom-ba-trieu')!.images,
        tags: ['tokbokki', 'vincom-ba-trieu', 'buffet-sinh-vien'],
        placeId: bySlug.get('real-hust-08-dookki-vincom-ba-trieu')!._id,
        metrics: { yummyCount: 29, commentsCount: 4, savesCount: 14 },
        status: 'PUBLISHED' as const,
      },
      {
        authorId: trangUser._id,
        postType: 'EXPERIENCE' as const,
        title: 'Bánh cuốn Bà Hoành 66 Tô Hiến Thành - Bữa sáng Thanh Trì chuẩn vị Hà Nội',
        content:
          'Bánh tráng tay mỏng mướt, không bị bở, chấm cùng nước mắm pha thanh vừa kèm chả quế và thịt nướng. Một suất 48k ăn sáng no tới tận trưa.',
        images: [bySlug.get('real-hust-25-banh-cuon-ba-hoanh-to-hien-thanh')!.coverImage],
        tags: ['banh-cuon', 'to-hien-thanh', 'an-sang-ha-noi'],
        placeId: bySlug.get('real-hust-25-banh-cuon-ba-hoanh-to-hien-thanh')!._id,
        metrics: { yummyCount: 33, commentsCount: 5, savesCount: 17 },
        status: 'PUBLISHED' as const,
      },
      {
        authorId: namUser._id,
        postType: 'EXPERIENCE' as const,
        title: 'GoGi House Phạm Ngọc Thạch có gói Buffet U22 chỉ 199k cho sinh viên',
        content:
          'Hôm trước nhóm mình rủ nhau qua GoGi 15B4 Phạm Ngọc Thạch ăn gói U22, ba chỉ bò Mỹ và nạc vai sốt Galbi nướng than hoa ăn rất ổn áp so với giá tiền.',
        images: bySlug.get('real-hust-35-gogi-house-pham-ngoc-thach')!.images,
        tags: ['buffet-nuong', 'pham-ngoc-thach', 'gia-sinh-vien'],
        placeId: bySlug.get('real-hust-35-gogi-house-pham-ngoc-thach')!._id,
        metrics: { yummyCount: 42, commentsCount: 8, savesCount: 23 },
        status: 'PUBLISHED' as const,
      },
      {
        authorId: tuanUser._id,
        postType: 'EXPERIENCE' as const,
        title: 'Ốc Lan Béo Hải Phòng (2B Đặng Văn Ngữ) - Gần 40 món ốc chiều mưa',
        content:
          'Gọi đĩa ốc móng tay xào bơ tỏi, ngao hấp sả dứa và cút lộn xào me chấm bánh mì nóng. Nước chấm chua ngọt sả ớt pha đúng chất Hải Phòng.',
        images: [bySlug.get('real-hust-47-oc-lan-beo-hai-phong-dang-van-ngu')!.coverImage],
        tags: ['oc-hai-phong', 'dang-van-ngu', 'an-vat'],
        placeId: bySlug.get('real-hust-47-oc-lan-beo-hai-phong-dang-van-ngu')!._id,
        metrics: { yummyCount: 37, commentsCount: 6, savesCount: 15 },
        status: 'PUBLISHED' as const,
      },
      {
        authorId: trangUser._id,
        postType: 'EXPERIENCE' as const,
        title: 'Phê La 65 Phạm Ngọc Thạch - Ô Long Sữa đậm trà & trân châu dẻo',
        content:
          'Cuối tuần chạy deadline ghé Phê La Phạm Ngọc Thạch gọi Ô Long Sữa thêm trân châu Ô Long. Vị trà Đà Lạt thơm đậm, không bị lấn bởi sữa.',
        images: [bySlug.get('real-hust-58-phe-la-pham-ngoc-thach')!.coverImage],
        tags: ['phe-la', 'tra-sua', 'pham-ngoc-thach'],
        placeId: bySlug.get('real-hust-58-phe-la-pham-ngoc-thach')!._id,
        metrics: { yummyCount: 41, commentsCount: 6, savesCount: 18 },
        status: 'PUBLISHED' as const,
      },
      {
        authorId: namUser._id,
        postType: 'EXPERIENCE' as const,
        title: 'Chops 119 Triệu Việt Vương - Burger bò Wagyu mọng nước',
        content:
          'Mình gọi Burger Chops truyền thống và cánh gà chiên giòn, phần thịt bò băm tươi nướng vừa chín tới giữ được nước, bánh brioche mềm thơm.',
        images: [bySlug.get('real-hust-39-chops-burger-trieu-viet-vuong')!.coverImage],
        tags: ['burger', 'trieu-viet-vuong', 'mon-au'],
        placeId: bySlug.get('real-hust-39-chops-burger-trieu-viet-vuong')!._id,
        metrics: { yummyCount: 26, commentsCount: 3, savesCount: 12 },
        status: 'PUBLISHED' as const,
      },
      {
        authorId: tuanUser._id,
        postType: 'EXPERIENCE' as const,
        title: 'An Biên Eatery 111 Triệu Việt Vương - Bánh đa cua & nem cua bể chuẩn Hải Phòng',
        content:
          'Bánh đa cua đầy đặn chả lá lốt, tôm, thịt và rau muống giòn, thêm vài chiếc bánh mì cay pate và cốc trà cúc cam thảo là chuẩn combo đất Cảng.',
        images: [bySlug.get('real-hust-32-an-bien-eatery-trieu-viet-vuong')!.coverImage],
        tags: ['banh-da-cua', 'hai-phong', 'trieu-viet-vuong'],
        placeId: bySlug.get('real-hust-32-an-bien-eatery-trieu-viet-vuong')!._id,
        metrics: { yummyCount: 30, commentsCount: 4, savesCount: 14 },
        status: 'PUBLISHED' as const,
      },
      {
        authorId: trangUser._id,
        postType: 'EXPERIENCE' as const,
        title: 'Vua Chả Cá 76A Mai Hắc Đế - Chảo cá lăng thơm nức mùi thì là',
        content:
          'Nếu muốn đổi vị món truyền thống Hà Nội cho bữa liên hoan lớp hoặc gia đình thì Vua Chả Cá rất ổn. Cá lăng chắc thịt, đảo cùng hành thì là ăn kèm bún và lạc rang.',
        images: [bySlug.get('real-hust-28-vua-cha-ca-mai-hac-de')!.coverImage],
        tags: ['cha-ca-la-vong', 'mai-hac-de', 'dac-san-hanoi'],
        placeId: bySlug.get('real-hust-28-vua-cha-ca-mai-hac-de')!._id,
        metrics: { yummyCount: 22, commentsCount: 3, savesCount: 10 },
        status: 'PUBLISHED' as const,
      },
      {
        authorId: namUser._id,
        postType: 'RECIPE' as const,
        title: 'Cách làm Sữa tươi trân châu đường đen tại nhà chuẩn vị quán',
        content:
          'Đun sôi đường đen cùng chút nước tới khi sánh nhẹ, cho trân châu đã luộc chín đảo đều 5 phút để áo lớp sốt caramel bóng đẹp. Đổ vào ly đá lạnh rồi thêm sữa tươi không đường là thưởng thức ngay.',
        images: ['https://images.unsplash.com/photo-1558857563-b371033873b8?w=800&auto=format&fit=crop&q=80'],
        tags: ['cong-thuc', 'tra-sua', 'nau-an-tiet-kiem'],
        recipeInfo: {
          cookingTimeMinutes: 25,
          estimatedCost: 22000,
          servings: 2,
          difficulty: 'EASY' as const,
          ingredients: [
            { name: 'Trân châu đen khô', amount: '100g' },
            { name: 'Đường đen Hàn Quốc', amount: '60g' },
            { name: 'Sữa tươi thanh trùng không đường', amount: '400ml' },
          ],
          steps: [
            { stepNumber: 1, instruction: 'Luộc trân châu 20 phút, ủ thêm 10 phút rồi vớt ra nước lạnh' },
            { stepNumber: 2, instruction: 'Nấu tan đường đen với 50ml nước tới khi sệt nhẹ, cho trân châu vào rim' },
            { stepNumber: 3, instruction: 'Múc trân châu ra ly, thêm đá và rót sữa tươi lên trên' },
          ],
        },
        metrics: { yummyCount: 34, commentsCount: 5, savesCount: 21 },
        status: 'PUBLISHED' as const,
      },
      {
        authorId: tuanUser._id,
        postType: 'EXPERIENCE' as const,
        title: 'Phở Thìn 13 Lò Đúc - Tô phở bò tái lăn trứ danh từ năm 1979',
        content:
          'Từ Bách Khoa chạy lên đầu Lò Đúc chỉ tầm 2km. Thịt bò xào lửa lớn thơm nức mùi hành tỏi, nước dùng béo ngậy đậm đà, gọi thêm đĩa quẩy nóng là chuẩn vị sáng Hà Nội.',
        images: [bySlug.get('real-hust-121-pho-thin-13-lo-duc')!.coverImage],
        tags: ['pho-thin', 'lo-duc', 'dac-san-hanoi'],
        placeId: bySlug.get('real-hust-121-pho-thin-13-lo-duc')!._id,
        metrics: { yummyCount: 52, commentsCount: 9, savesCount: 24 },
        status: 'PUBLISHED' as const,
      },
      {
        authorId: trangUser._id,
        postType: 'EXPERIENCE' as const,
        title: 'Bún Chả Hương Liên (24 Lê Văn Hưu) - Combo Obama và nem hải sản giòn tan',
        content:
          'Lâu lâu đổi gió lên phố Lê Văn Hưu gọi suất bún chả kèm nem hải sản. Chả nướng than thơm đậm, nem giòn rụm nhiều nhân cua tôm.',
        images: [bySlug.get('real-hust-122-bun-cha-huong-lien-le-van-huu')!.coverImage],
        tags: ['bun-cha', 'le-van-huu', 'combo-obama'],
        placeId: bySlug.get('real-hust-122-bun-cha-huong-lien-le-van-huu')!._id,
        metrics: { yummyCount: 44, commentsCount: 6, savesCount: 19 },
        status: 'PUBLISHED' as const,
      },
      {
        authorId: namUser._id,
        postType: 'EXPERIENCE' as const,
        title: 'Ngọc Thạch Quán 108C5 Lương Định Của - Ký ức chè & rau câu caramel sinh viên',
        content:
          'Chỉ cách khu Bách - Kinh - Xây chưa tới 1km về phía Kim Liên. Chiều nóng ghé gọi bát rau câu sơn thủy caramel hay sữa chua mít thạch vừa mát vừa rẻ.',
        images: [bySlug.get('real-hust-111-ngoc-thach-quan-luong-dinh-cua')!.coverImage],
        tags: ['che-ha-noi', 'luong-dinh-cua', 'gia-sinh-vien'],
        placeId: bySlug.get('real-hust-111-ngoc-thach-quan-luong-dinh-cua')!._id,
        metrics: { yummyCount: 39, commentsCount: 5, savesCount: 18 },
        status: 'PUBLISHED' as const,
      },
      {
        authorId: tuanUser._id,
        postType: 'EXPERIENCE' as const,
        title: 'Tiny Cafe Revolution (348 Giải Phóng) - Cafe sách mở khuya cứu mùa thi',
        content:
          'Từ cổng Kinh tế Quốc dân xuôi Giải Phóng một đoạn ngắn là tới. Kệ sách siêu to, bàn rộng nhiều ổ cắm và mở tới đêm khuya cực hợp chạy đồ án.',
        images: [bySlug.get('real-hust-83-tiny-cafe-revolution-giai-phong')!.coverImage],
        tags: ['cafe-hoc-bai', 'giai-phong', 'chay-deadline'],
        placeId: bySlug.get('real-hust-83-tiny-cafe-revolution-giai-phong')!._id,
        metrics: { yummyCount: 36, commentsCount: 4, savesCount: 22 },
        status: 'PUBLISHED' as const,
      },
      {
        authorId: trangUser._id,
        postType: 'EXPERIENCE' as const,
        title: 'Sio Sushi 67 Hoàng Cầu - Đồ Nhật tươi ngon giá mềm ven hồ',
        content:
          'Cuối tuần lượn khu hồ Hoàng Cầu ghé Sio Sushi gọi set Sashimi cá hồi và sushi lươn Nhật. Không gian ấm cúng, giá vừa túi tiền hơn nhiều quán trung tâm.',
        images: bySlug.get('real-hust-115-sio-sushi-hoang-cau')!.images,
        tags: ['sushi', 'hoang-cau', 'mon-nhat'],
        placeId: bySlug.get('real-hust-115-sio-sushi-hoang-cau')!._id,
        metrics: { yummyCount: 29, commentsCount: 3, savesCount: 15 },
        status: 'PUBLISHED' as const,
      },
      {
        authorId: namUser._id,
        postType: 'EXPERIENCE' as const,
        title: 'Quán Ăn Ngon 18 Phan Bội Châu - Tinh hoa ẩm thực 3 miền giữa biệt thự cổ',
        content:
          'Mỗi khi có bạn bè từ xa ra Hà Nội chơi mình hay đưa qua 18 Phan Bội Châu. Bánh xèo giòn, bún chả, bánh cuốn Thanh Trì đều gọn gàng sạch đẹp trong một không gian đậm nét xưa.',
        images: [bySlug.get('real-hust-116-quan-an-ngon-phan-boi-chau')!.coverImage],
        tags: ['am-thuc-viet', 'phan-boi-chau', 'hoan-kiem'],
        placeId: bySlug.get('real-hust-116-quan-an-ngon-phan-boi-chau')!._id,
        metrics: { yummyCount: 47, commentsCount: 7, savesCount: 20 },
        status: 'PUBLISHED' as const,
      },
    ];

    for (const item of samplePosts) {
      const exists = await Post.findOne({ title: item.title });
      if (!exists) {
        await Post.create(item);
      }
    }

    for (const u of [tuanUser, trangUser, namUser, adminUser]) {
      const total = await Post.countDocuments({ authorId: u._id, status: 'PUBLISHED' });
      await User.updateOne({ _id: u._id }, { $set: { postsCount: total } });
    }

    // 5. Follow & Notification mẫu cho tài khoản tuan_le nếu chưa có
    const followExists = await Follow.exists({
      followerId: trangUser._id,
      followingId: tuanUser._id,
    });
    if (!followExists) {
      await Follow.create({ followerId: trangUser._id, followingId: tuanUser._id });
      await Follow.create({ followerId: namUser._id, followingId: tuanUser._id });
      await User.updateOne({ _id: tuanUser._id }, { $set: { followersCount: 2 } });
      await User.updateOne({ _id: trangUser._id }, { $set: { followingCount: 1 } });
      await User.updateOne({ _id: namUser._id }, { $set: { followingCount: 1 } });

      await Notification.create({
        recipientId: tuanUser._id,
        senderId: trangUser._id,
        type: 'FOLLOW',
        postId: null,
        isRead: false,
      });
    }

    // 5b. Kết bạn & Tin nhắn mẫu nếu chưa có
    const friendKey1 = buildFriendshipPairKey(String(tuanUser._id), String(trangUser._id));
    if (!(await Friendship.exists({ pairKey: friendKey1 }))) {
      await Friendship.create({
        pairKey: friendKey1,
        requesterId: trangUser._id,
        recipientId: tuanUser._id,
        status: 'ACCEPTED',
      });
    }
    const friendKey2 = buildFriendshipPairKey(String(namUser._id), String(tuanUser._id));
    if (!(await Friendship.exists({ pairKey: friendKey2 }))) {
      await Friendship.create({
        pairKey: friendKey2,
        requesterId: namUser._id,
        recipientId: tuanUser._id,
        status: 'PENDING',
      });
    }
    const convKey = buildConversationKey(String(tuanUser._id), String(trangUser._id));
    if ((await Message.countDocuments({ conversationKey: convKey })) === 0) {
      await Message.insertMany([
        {
          conversationKey: convKey,
          senderId: trangUser._id,
          recipientId: tuanUser._id,
          content: 'Trưa nay tan học qua Kombo 46 Trần Đại Nghĩa ăn cơm niêu không Tuấn ơi?',
          isRead: false,
        },
      ]);
    }

    // 6. Báo cáo cập nhật giá mẫu nếu DB chưa có report nào (để test Admin Dashboard)
    const reportCount = await Report.countDocuments();
    if (reportCount === 0 && createdFirstReview) {
      await Report.create({
        reporterId: namUser._id,
        targetType: 'REVIEW',
        targetReviewId: createdFirstReview._id,
        reason: 'WRONG_INFO',
        description: 'Giá món hiện tại tại quán có thể thay đổi nhẹ so với thời điểm đánh giá.',
        status: 'PENDING',
      });
    }

    // 7. Hội nhóm theo kiểu quán (xóa nhóm chat mẫu cũ nếu có và tạo nhóm đăng bài review theo chủ đề)
    await Group.deleteMany({
      name: {
        $in: [
          'Hội săn Bún cá & Cơm sườn quanh Bách Khoa',
          'Team Cafe Học Bài & Chạy Deadline HUST',
          'Đầu bếp KTX B7-B9 & Nấu ăn tiết kiệm',
          'Food Tour Phố Cổ & Hoàn Kiếm cuối tuần',
          'Săn Deal Ăn Vặt & Trà Sữa Sinh Viên',
        ],
      },
    });

    const sampleGroups = [
      {
        name: 'Hội Quán Ăn Vỉa Hè Ngon Hà Nội',
        description:
          'Tổng hợp review các quán ăn vỉa hè ngon, bún ốc, bánh mì chảo, xiên nướng chuẩn vị quanh Bách Khoa & Phố Cổ.',
        category: 'STREET_FOOD' as const,
        area: 'Quanh Bách Khoa',
        coverImage:
          'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=800&auto=format&fit=crop&q=80',
        owner: tuanUser,
        members: [tuanUser, trangUser, namUser],
        samplePost: {
          author: tuanUser,
          title: 'Bún chả & nem rán vỉa hè ngõ Tự Do - Ngon rẻ bất ngờ',
          content:
            'Quán vỉa hè ngồi thoáng, chả nướng than hoa thơm nức, nước chấm pha vừa miệng. Một suất đầy đủ 35k no căng bụng cho sinh viên.',
          images: [
            'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=800&auto=format&fit=crop&q=80',
          ],
          tags: ['via-he', 'bun-cha', 'ngo-tu-do'],
        },
      },
      {
        name: 'Hội Cafe Học Bài Yên Tĩnh & Nhiều Ổ Cắm',
        description:
          'Review chi tiết các quán cafe học bài, chạy deadline có wifi mạnh, ổ cắm từng bàn, điều hòa mát.',
        category: 'CAFE_STUDY' as const,
        area: 'Hai Bà Trưng',
        coverImage:
          'https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?w=800&auto=format&fit=crop&q=80',
        owner: trangUser,
        members: [trangUser, tuanUser],
        samplePost: {
          author: trangUser,
          title: 'Quán cafe tầng 2 Tạ Quang Bửu view yên tĩnh ngồi học cả ngày',
          content:
            'Bàn gỗ rộng, có ổ cắm ngay dưới ghế, nhạc lo-fi nhẹ nhàng. Đồ uống từ 30k-45k rất hợp để ôn thi.',
          images: [
            'https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?w=800&auto=format&fit=crop&q=80',
          ],
          tags: ['cafe-hoc-bai', 'ta-quang-buu', 'chay-deadline'],
        },
      },
      {
        name: 'Cơm Sinh Viên Ngon - Bổ - Rẻ Dưới 40k',
        description:
          'Chia sẻ các quán cơm bình dân, cơm tấm, cơm niêu giá sinh viên sạch sẽ, đầy đặn quanh trường.',
        category: 'BUDGET_MEAL' as const,
        area: 'Tạ Quang Bửu - Lê Thanh Nghị',
        coverImage:
          'https://images.unsplash.com/photo-1512058564366-18510be2db19?w=800&auto=format&fit=crop&q=80',
        owner: tuanUser,
        members: [tuanUser, namUser],
        samplePost: {
          author: namUser,
          title: 'Cơm sườn bì chả 35k gần cổng Trần Đại Nghĩa cực chất lượng',
          content:
            'Sườn ướp đậm đà nướng không bị khô, có thêm canh rong biển miễn phí. Buổi trưa hơi đông nên mọi người đi sớm trước 12h nhé.',
          images: [
            'https://images.unsplash.com/photo-1512058564366-18510be2db19?w=800&auto=format&fit=crop&q=80',
          ],
          tags: ['com-sinh-vien', 'gia-re', 'tran-dai-nghia'],
        },
      },
      {
        name: 'Đầu Bếp KTX & Công Thức Nấu Ăn Tiết Kiệm',
        description:
          'Nơi đăng các bài công thức nấu ăn bằng nồi cơm điện, bếp từ mini cho sinh viên ở trọ và KTX.',
        category: 'COOKING' as const,
        area: 'KTX Bách Khoa',
        coverImage:
          'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=800&auto=format&fit=crop&q=80',
        owner: namUser,
        members: [namUser, tuanUser, trangUser],
        samplePost: null,
      },
      {
        name: 'Hội Ăn Đêm & Lẩu Nướng Khuya Hà Nội',
        description:
          'Review các quán mở sau 22h đêm: phở đêm, cháo sườn, lẩu nướng vỉa hè cho team cú đêm.',
        category: 'LATE_NIGHT' as const,
        area: 'Hai Bà Trưng - Hoàn Kiếm',
        coverImage:
          'https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=800&auto=format&fit=crop&q=80',
        owner: trangUser,
        members: [trangUser, namUser],
        samplePost: null,
      },
    ];

    for (const g of sampleGroups) {
      let existingGroup = await Group.findOne({ name: g.name });
      if (!existingGroup) {
        const memberIds = g.members.map((m) => m._id);
        existingGroup = await Group.create({
          name: g.name,
          description: g.description,
          category: g.category,
          area: g.area,
          coverImage: g.coverImage,
          ownerId: g.owner._id,
          members: memberIds,
          membersCount: memberIds.length,
          postsCount: g.samplePost ? 1 : 0,
          isPrivate: false,
        });

        if (g.samplePost) {
          await Post.create({
            authorId: g.samplePost.author._id,
            postType: 'EXPERIENCE',
            title: g.samplePost.title,
            content: g.samplePost.content,
            images: g.samplePost.images,
            tags: g.samplePost.tags,
            groupId: existingGroup._id,
            status: 'PUBLISHED',
          });
        }
      }
    }

    // 8. Tạo thêm 21 user sinh viên/reviewer thật để tăng tương tác cộng đồng
    const extraUserDefs = [
      { username: 'minhanh_k66', fullName: 'Nguyễn Minh Anh', bio: 'K66 CNTT • Mê bún chả và trà chanh Tạ Quang Bửu' },
      { username: 'ducmanh_it', fullName: 'Trần Đức Mạnh', bio: 'K67 Khoa học máy tính • Hay ngồi cafe học bài' },
      { username: 'huyenmy_bk', fullName: 'Phạm Huyền My', bio: 'K66 Kinh tế quản lý • Thích khám phá quán ăn vỉa hè' },
      { username: 'quanghuy_ee', fullName: 'Lê Quang Huy', bio: 'K65 Điện - Điện tử • Săn cơm sinh viên giá rẻ' },
      { username: 'thuha_cook', fullName: 'Vũ Thu Hà', bio: 'K67 Hóa thực phẩm • Đam mê nấu ăn KTX' },
      { username: 'anhkhoa_me', fullName: 'Đặng Anh Khoa', bio: 'K66 Cơ khí • Team ăn đêm & lẩu nướng khuya' },
      { username: 'khanhlinh_bk', fullName: 'Hoàng Khánh Linh', bio: 'K68 Ngoại ngữ • Review trà sữa & tiệm bánh' },
      { username: 'tiendat_se', fullName: 'Ngô Tiến Đạt', bio: 'K66 Kỹ thuật phần mềm • Hay đi ăn ngõ Tự Do' },
      { username: 'ngocmai_hust', fullName: 'Bùi Ngọc Mai', bio: 'K67 Vật lý kỹ thuật • Tìm quán yên tĩnh đọc sách' },
      { username: 'vanthanh_bk', fullName: 'Đỗ Văn Thành', bio: 'K65 Tự động hóa • Fan cứng phở bò và bún cá' },
      { username: 'phuongthao_67', fullName: 'Lý Phương Thảo', bio: 'K67 Toán - Tin • Chuyên săn deal ăn uống' },
      { username: 'hoanglong_ce', fullName: 'Trịnh Hoàng Long', bio: 'K66 Kỹ thuật máy tính • Cứ ngon là review' },
      { username: 'thuyduong_bk', fullName: 'Nguyễn Thùy Dương', bio: 'K68 Sinh học • Thích đồ ăn healthy & salad' },
      { username: 'baonam_ai', fullName: 'Vương Bảo Nam', bio: 'K67 AI & Khoa học dữ liệu • Cú đêm ăn khuya' },
      { username: 'kimngan_hust', fullName: 'Phan Kim Ngân', bio: 'K66 Quản trị kinh doanh • Cafe sống ảo Hoàn Kiếm' },
      { username: 'tuananh_bk', fullName: 'Chu Tuấn Anh', bio: 'K65 Cơ điện tử • Chuyên quán cơm Trần Đại Nghĩa' },
      { username: 'lanhuong_68', fullName: 'Tạ Lan Hương', bio: 'K68 Kỹ thuật hóa học • Mê bánh mì chảo & chè' },
      { username: 'giabao_it', fullName: 'Dương Gia Bảo', bio: 'K67 An toàn thông tin • Review chân thực không PR' },
      { username: 'thanhvan_bk', fullName: 'Đinh Thanh Vân', bio: 'K66 Thiết kế công nghiệp • Tìm quán đẹp giá hợp lý' },
      { username: 'huuphuoc_65', fullName: 'Lâm Hữu Phước', bio: 'K65 Hệ thống điện • Bún đậu & lẩu sinh viên' },
      { username: 'nhuquynh_bk', fullName: 'Mai Như Quỳnh', bio: 'K67 Công nghệ dệt may • Thích ăn vặt cổng trường' },
    ];

    const extraAvatars = [
      'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&h=150&fit=crop&crop=faces',
      'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150&h=150&fit=crop&crop=faces',
      'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=150&h=150&fit=crop&crop=faces',
      'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=150&h=150&fit=crop&crop=faces',
      'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop&crop=faces',
      'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&h=150&fit=crop&crop=faces',
    ];

    const extraUsers = await Promise.all(
      extraUserDefs.map((u, idx) =>
        ensureUser({
          username: u.username,
          email: `${u.username}@hustfood.vn`,
          passwordHash: defaultPassHash,
          fullName: u.fullName,
          avatarUrl: extraAvatars[idx % extraAvatars.length],
          bio: u.bio,
          role: 'USER',
          status: 'ACTIVE',
        })
      )
    );

    // 9. Thêm nhiều đánh giá (Reviews) cho các quán ăn từ 21 user mới
    const allActivePlaces = await Place.find({ status: 'ACTIVE' })
      .sort({ _id: 1 })
      .lean();
    const reviewSamples = [
      'Đồ ăn lên nhanh, nóng hổi và rất vừa miệng. Giá hợp lý so với mặt bằng khu vực.',
      'Quán sạch sẽ, nhân viên phục vụ nhiệt tình. Cuối tuần hơi đông nhưng đáng để thử.',
      'Vị đậm đà chuẩn gu sinh viên Bách Khoa, khẩu phần đầy đặn ăn no căng.',
      'Không gian thoáng mát, ngồi tụ tập bạn bè rất ổn. Mình sẽ quay lại nhiều lần.',
      'Chất lượng ổn định, giá cả minh bạch. Nên đi sớm tầm trưa để đỡ phải chờ bàn.',
      'Món đặc trưng của quán làm rất khéo, nước chấm/nước dùng cực kỳ cuốn.',
      'Hơi đông vào giờ cao điểm nhưng đồ ăn ngon, vệ sinh gọn gàng, rất ưng ý.',
      'Mức giá quá tốt cho chất lượng này, bạn bè mình ai ăn thử cũng khen.',
    ];

    const touchedPlaceIds = new Set<string>();
    const reviewsToInsert: Array<{
      placeId: mongoose.Types.ObjectId;
      authorId: mongoose.Types.ObjectId;
      ratings: { taste: number; price: number; hygiene: number; service: number; overall: number };
      content: string;
      images: string[];
      status: 'PUBLISHED';
    }> = [];

    if (allActivePlaces.length > 0) {
      for (let uIdx = 0; uIdx < extraUsers.length; uIdx++) {
        const reviewer = extraUsers[uIdx];
        // Mỗi user đánh giá 10 quán rải đều trong danh sách 124 quán
        for (let step = 0; step < 10; step++) {
          const place =
            allActivePlaces[(uIdx * 7 + step * 11) % allActivePlaces.length];
          const existed = await Review.exists({
            placeId: place._id,
            authorId: reviewer._id,
          });
          if (!existed) {
            const taste = 4 + ((uIdx + step) % 2);
            const price = 4 + ((uIdx + step + 1) % 2);
            const hygiene = 4 + (step % 2);
            const service = 4 + ((uIdx + 1) % 2);
            const overall = Number(
              ((taste + price + hygiene + service) / 4).toFixed(1)
            );
            reviewsToInsert.push({
              placeId: place._id,
              authorId: reviewer._id,
              ratings: { taste, price, hygiene, service, overall },
              content: reviewSamples[(uIdx + step) % reviewSamples.length],
              images: [],
              status: 'PUBLISHED',
            });
            touchedPlaceIds.add(String(place._id));
          }
        }
      }
    }

    if (reviewsToInsert.length > 0) {
      await Review.insertMany(reviewsToInsert, { ordered: false }).catch(() => {});
      await Promise.all(
        Array.from(touchedPlaceIds).map((pid) => recalculatePlaceRatings(pid))
      );
    }

    // 10. Thêm nhiều bình luận (Comments) vào các bài viết hiện có
    const allPublishedPosts = await Post.find({ status: 'PUBLISHED' }).lean();
    const commentSamples = [
      'Nhìn hấp dẫn quá, trưa nay phải rủ bạn qua ăn thử ngay mới được!',
      'Mình cũng từng ăn quán này rồi, công nhận ngon và giá rất sinh viên.',
      'Cảm ơn bài review chi tiết nha, lưu lại để cuối tuần đi trải nghiệm.',
      'Quán này mở đến mấy giờ tối vậy bạn ơi? Cuối giờ chiều ghé có đông không?',
      'Chuẩn vị luôn! Quán tủ của mình từ hồi năm nhất tới giờ.',
      'Ảnh chụp có tâm quá, nhìn bát đầy đặn thật sự.',
    ];

    for (let pIdx = 0; pIdx < allPublishedPosts.length; pIdx++) {
      const post = allPublishedPosts[pIdx];
      const currentCommentCount = await Comment.countDocuments({ postId: post._id });
      if (currentCommentCount < 4) {
        const needed = 4 - currentCommentCount;
        const commentsToAdd = [];
        for (let k = 0; k < needed; k++) {
          const commenter = extraUsers[(pIdx * 3 + k * 5) % extraUsers.length];
          commentsToAdd.push({
            postId: post._id,
            authorId: commenter._id,
            parentId: null,
            content: commentSamples[(pIdx + k) % commentSamples.length],
            repliesCount: 0,
          });
        }
        await Comment.insertMany(commentsToAdd);
        const totalForPost = await Comment.countDocuments({ postId: post._id });
        await Post.findByIdAndUpdate(post._id, {
          'metrics.commentsCount': totalForPost,
        });
      }
    }

    const userCount = await User.countDocuments();
    const placeCount = await Place.countDocuments({ status: 'ACTIVE' });
    const postCount = await Post.countDocuments({ status: 'PUBLISHED' });
    const reviewCount = await Review.countDocuments({ status: 'PUBLISHED' });
    const commentCount = await Comment.countDocuments();
    const groupCount = await Group.countDocuments();
    console.log(
      `Seed thành công ${userCount} người dùng, ${placeCount} địa điểm thật, ${reviewCount} đánh giá, ${postCount} bài viết, ${commentCount} bình luận và ${groupCount} hội nhóm.`
    );
    console.log('--- Tài khoản test ---');
    console.log('Admin: admin@hustfood.vn (hoặc admin_hust) / Admin@123');
    console.log('User : tuan.le@hustfood.vn (hoặc tuan_le) / 123456');
    console.log('User : trang.le@hustfood.vn (hoặc tranglee) / 123456');
  } catch (error) {
    console.error('Seed thất bại:', error);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

seedData();
