import 'dotenv/config';
import mongoose from 'mongoose';
import User from '../models/User';
import Place from '../models/Place';
import Review from '../models/Review';
import Post from '../models/Post';
import Report from '../models/Report';
import Follow from '../models/Follow';
import Friendship, { buildFriendshipPairKey } from '../models/Friendship';
import Message, { buildConversationKey } from '../models/Message';
import Notification from '../models/Notification';
import { connectDB } from '../config/db';
import { hashPassword } from '../utils/passwordHash';
import { recalculatePlaceRatings } from '../services/review.service';

interface SeedPlaceItem {
  slug: string;
  name: string;
  category: 'RESTAURANT' | 'CAFE' | 'STREET_FOOD' | 'BAKERY';
  address: string;
  coverImage: string;
  priceRange: { min: number; max: number };
  openingHours: { open: string; close: string };
  coordinates: [number, number]; // [lng, lat]
  menu: { name: string; price: number }[];
}

// 20 địa điểm ẩm thực quanh Đại học Bách Khoa Hà Nội (tâm ~ [105.8431, 21.0055])
const HUST_PLACES: SeedPlaceItem[] = [
  {
    slug: 'hust-place-01-bun-ca-cay-ngo-tu-do',
    name: 'Bún Cá Cay Hải Phòng - Ngõ Tự Do',
    category: 'STREET_FOOD',
    address: 'Số 18 Ngõ Tự Do, Trần Đại Nghĩa, Hai Bà Trưng, Hà Nội',
    coverImage: 'https://images.unsplash.com/photo-1569718212165-3a8278d5f624?w=800&auto=format&fit=crop&q=80',
    priceRange: { min: 30000, max: 50000 },
    openingHours: { open: '06:30', close: '21:30' },
    coordinates: [105.8464, 21.0007],
    menu: [
      { name: 'Bún cá cay thường', price: 35000 },
      { name: 'Bún cá cay đặc biệt thập cẩm', price: 45000 },
      { name: 'Trà đá', price: 3000 },
    ],
  },
  {
    slug: 'hust-place-02-banh-mi-chao-cot-dien',
    name: 'Bánh Mì Chảo Cột Điện Quán - Ngõ 27 Tạ Quang Bửu',
    category: 'STREET_FOOD',
    address: '105B Ngõ 27 Tạ Quang Bửu, Bách Khoa, Hai Bà Trưng, Hà Nội',
    coverImage: 'https://images.unsplash.com/photo-1509722747041-616f39b57569?w=800&auto=format&fit=crop&q=80',
    priceRange: { min: 35000, max: 60000 },
    openingHours: { open: '08:00', close: '22:00' },
    coordinates: [105.8448, 21.0044],
    menu: [
      { name: 'Chảo đầy đủ (Pate, trứng, xúc xích, khoai)', price: 42000 },
      { name: 'Chảo bít tết sốt tiêu đen', price: 58000 },
      { name: 'Sữa đậu nành nhà làm', price: 12000 },
    ],
  },
  {
    slug: 'hust-place-03-com-nieu-kombo-le-thanh-nghi',
    name: 'Cơm Niêu Singapore Kombo - Lê Thanh Nghị',
    category: 'RESTAURANT',
    address: '110 Lê Thanh Nghị, Bách Khoa, Hai Bà Trưng, Hà Nội',
    coverImage: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=800&auto=format&fit=crop&q=80',
    priceRange: { min: 65000, max: 115000 },
    openingHours: { open: '09:30', close: '22:00' },
    coordinates: [105.8469, 21.0021],
    menu: [
      { name: 'Cơm niêu bò nướng sốt tiêu đen', price: 89000 },
      { name: 'Cơm niêu gà sốt nấm', price: 79000 },
      { name: 'Canh chua ngao thanh mát', price: 25000 },
    ],
  },
  {
    slug: 'hust-place-04-the-study-cafe-ta-quang-buu',
    name: 'The Study Cafe & Tea - View Thư Viện HUST',
    category: 'CAFE',
    address: 'Tầng 2, 45 Tạ Quang Bửu, Bách Khoa, Hai Bà Trưng, Hà Nội',
    coverImage: 'https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?w=800&auto=format&fit=crop&q=80',
    priceRange: { min: 25000, max: 55000 },
    openingHours: { open: '07:00', close: '23:30' },
    coordinates: [105.8439, 21.0049],
    menu: [
      { name: 'Trà đào cam sả', price: 38000 },
      { name: 'Bạc xỉu cốt dừa', price: 35000 },
      { name: 'Matcha latte đá xay', price: 45000 },
    ],
  },
  {
    slug: 'hust-place-05-nem-nuong-nha-trang-tran-dai-nghia',
    name: 'Nem Nướng Nha Trang Cô Hạnh - Trần Đại Nghĩa',
    category: 'STREET_FOOD',
    address: '72 Trần Đại Nghĩa, Đồng Tâm, Hai Bà Trưng, Hà Nội',
    coverImage: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=800&auto=format&fit=crop&q=80',
    priceRange: { min: 35000, max: 55000 },
    openingHours: { open: '10:00', close: '22:30' },
    coordinates: [105.8456, 21.0019],
    menu: [
      { name: 'Mẹt nem nướng 1 người', price: 40000 },
      { name: 'Mẹt nem nướng đầy đủ 2 người', price: 78000 },
      { name: 'Trà tắc khổng lồ', price: 15000 },
    ],
  },
  {
    slug: 'hust-place-06-bun-dau-met-nga-tu-bk',
    name: 'Bún Đậu Mắm Tôm Ngõ 17 Tạ Quang Bửu',
    category: 'RESTAURANT',
    address: '17 Ngõ 17 Tạ Quang Bửu, Bách Khoa, Hai Bà Trưng, Hà Nội',
    coverImage: 'https://images.unsplash.com/photo-1544025162-d76694265947?w=800&auto=format&fit=crop&q=80',
    priceRange: { min: 35000, max: 65000 },
    openingHours: { open: '10:00', close: '21:30' },
    coordinates: [105.8452, 21.0052],
    menu: [
      { name: 'Bún đậu chả cốm thịt chân giò', price: 45000 },
      { name: 'Mẹt đặc biệt full topping (nem rán, dồi sụn)', price: 60000 },
    ],
  },
  {
    slug: 'hust-place-07-aha-cafe-tran-dai-nghia',
    name: 'Aha Cafe Góc Ngã Tư Trần Đại Nghĩa',
    category: 'CAFE',
    address: '30 Trần Đại Nghĩa, Bách Khoa, Hai Bà Trưng, Hà Nội',
    coverImage: 'https://images.unsplash.com/photo-1442512595331-e89e73853f31?w=800&auto=format&fit=crop&q=80',
    priceRange: { min: 25000, max: 55000 },
    openingHours: { open: '07:00', close: '23:00' },
    coordinates: [105.8455, 21.0046],
    menu: [
      { name: 'Cà phê cốt dừa', price: 39000 },
      { name: 'Trà chanh mật ong', price: 29000 },
    ],
  },
  {
    slug: 'hust-place-08-tiem-banh-ngot-paris-gateaux',
    name: 'Tiệm Bánh Ngọt Bách Khoa - Lê Thanh Nghị',
    category: 'BAKERY',
    address: '54 Lê Thanh Nghị, Bách Khoa, Hai Bà Trưng, Hà Nội',
    coverImage: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?w=800&auto=format&fit=crop&q=80',
    priceRange: { min: 20000, max: 90000 },
    openingHours: { open: '06:30', close: '22:00' },
    coordinates: [105.8443, 21.0029],
    menu: [
      { name: 'Bánh bông lan trứng muối sốt phô mai', price: 45000 },
      { name: 'Croissant bơ Pháp', price: 28000 },
      { name: 'Bánh su kem hộp 6 chiếc', price: 35000 },
    ],
  },
  {
    slug: 'hust-place-09-com-tam-sai-gon-le-thanh-nghi',
    name: 'Cơm Tấm Sườn Bì Chả Sài Gòn - Ngõ 40 Tạ Quang Bửu',
    category: 'RESTAURANT',
    address: '28 Ngõ 40 Tạ Quang Bửu, Bách Khoa, Hai Bà Trưng, Hà Nội',
    coverImage: 'https://images.unsplash.com/photo-1512058564366-18510be2db19?w=800&auto=format&fit=crop&q=80',
    priceRange: { min: 40000, max: 65000 },
    openingHours: { open: '10:00', close: '21:30' },
    coordinates: [105.8459, 21.0038],
    menu: [
      { name: 'Cơm tấm sườn nướng mật ong', price: 45000 },
      { name: 'Cơm tấm sườn bì chả ốp la', price: 58000 },
    ],
  },
  {
    slug: 'hust-place-10-bun-bo-hue-bach-mai',
    name: 'Bún Bò Huế O Xuân - Bạch Mai',
    category: 'RESTAURANT',
    address: '142 Bạch Mai, Thanh Nhàn, Hai Bà Trưng, Hà Nội',
    coverImage: 'https://images.unsplash.com/photo-1582878826629-29b7ad1cdc43?w=800&auto=format&fit=crop&q=80',
    priceRange: { min: 40000, max: 65000 },
    openingHours: { open: '06:30', close: '22:00' },
    coordinates: [105.8508, 21.0048],
    menu: [
      { name: 'Bún bò Huế tái nạm chả cua', price: 50000 },
      { name: 'Bún bò giò heo đặc biệt', price: 60000 },
    ],
  },
  {
    slug: 'hust-place-11-che-ngon-ta-quang-buu',
    name: 'Chè Bốn Mùa Sinh Viên - Ký Túc Xá B7',
    category: 'STREET_FOOD',
    address: 'Ki-ốt 06 Đối diện KTX B7 Bách Khoa, Tạ Quang Bửu',
    coverImage: 'https://images.unsplash.com/photo-1563805042-7684c019e1cb?w=800&auto=format&fit=crop&q=80',
    priceRange: { min: 15000, max: 30000 },
    openingHours: { open: '11:00', close: '23:00' },
    coordinates: [105.8473, 21.0047],
    menu: [
      { name: 'Chè sầu Đà Nẵng', price: 28000 },
      { name: 'Chè dừa dầm Hải Phòng', price: 25000 },
      { name: 'Tào phớ caramen trân châu', price: 18000 },
    ],
  },
  {
    slug: 'hust-place-12-tra-sua-tocotoco-giai-phong',
    name: 'Trà Sữa TocoToco - Cổng Parabol Giải Phóng',
    category: 'CAFE',
    address: '89 Giải Phóng, Đồng Tâm, Hai Bà Trưng, Hà Nội',
    coverImage: 'https://images.unsplash.com/photo-1558857563-b371033873b8?w=800&auto=format&fit=crop&q=80',
    priceRange: { min: 25000, max: 52000 },
    openingHours: { open: '08:30', close: '23:00' },
    coordinates: [105.8414, 21.0049],
    menu: [
      { name: 'Trà sữa trân châu hoàng gia (M)', price: 32000 },
      { name: 'Sữa tươi trân châu đường hổ', price: 42000 },
    ],
  },
  {
    slug: 'hust-place-13-lau-nuong-sv-dai-co-viet',
    name: 'Lẩu Nướng Không Khói Bách Khoa - Đại Cồ Việt',
    category: 'RESTAURANT',
    address: '36 Đại Cồ Việt, Lê Đại Hành, Hai Bà Trưng, Hà Nội',
    coverImage: 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=800&auto=format&fit=crop&q=80',
    priceRange: { min: 139000, max: 199000 },
    openingHours: { open: '11:00', close: '23:30' },
    coordinates: [105.8457, 21.0079],
    menu: [
      { name: 'Buffet lẩu nướng sinh viên', price: 159000 },
      { name: 'Nồi lẩu Thái Tomyum 4 người', price: 280000 },
    ],
  },
  {
    slug: 'hust-place-14-xoi-xeo-gio-cha-ngon',
    name: 'Xôi Xéo Mỡ Hành Cô Lan - Sân Bóng Bách Khoa',
    category: 'STREET_FOOD',
    address: 'Đầu ngõ 15 Tạ Quang Bửu, Bách Khoa, Hai Bà Trưng, Hà Nội',
    coverImage: 'https://images.unsplash.com/photo-1603133872878-684f208fb84b?w=800&auto=format&fit=crop&q=80',
    priceRange: { min: 15000, max: 35000 },
    openingHours: { open: '06:00', close: '10:30' },
    coordinates: [105.8435, 21.0036],
    menu: [
      { name: 'Xôi xéo chả giò trứng kho', price: 25000 },
      { name: 'Xôi thập cẩm gà xé lạp xưởng', price: 32000 },
    ],
  },
  {
    slug: 'hust-place-15-tiem-banh-mi-dan-to',
    name: 'Bánh Mì Dân Tổ Nóng Giòn - Ngõ Tự Do',
    category: 'BAKERY',
    address: 'Số 6 Ngõ Tự Do, Đồng Tâm, Hai Bà Trưng, Hà Nội',
    coverImage: 'https://images.unsplash.com/photo-1534939561126-855b8675edd7?w=800&auto=format&fit=crop&q=80',
    priceRange: { min: 20000, max: 35000 },
    openingHours: { open: '06:00', close: '23:00' },
    coordinates: [105.8461, 21.0002],
    menu: [
      { name: 'Bánh mì dân tổ đặc biệt', price: 25000 },
      { name: 'Bánh mì thịt nướng xiên', price: 22000 },
    ],
  },
  {
    slug: 'hust-place-16-pho-bo-nam-dinh-bach-mai',
    name: 'Phở Bò Gia Truyền Nam Định - Ngã Tư Bạch Mai',
    category: 'RESTAURANT',
    address: '210 Bạch Mai, Cầu Dền, Hai Bà Trưng, Hà Nội',
    coverImage: 'https://images.unsplash.com/photo-1555126634-323283e090fa?w=800&auto=format&fit=crop&q=80',
    priceRange: { min: 35000, max: 55000 },
    openingHours: { open: '06:00', close: '22:30' },
    coordinates: [105.8511, 21.0063],
    menu: [
      { name: 'Phở tái chín nước trong', price: 40000 },
      { name: 'Phở sốt vang gầu giòn', price: 50000 },
    ],
  },
  {
    slug: 'hust-place-17-highlands-coffee-dai-co-viet',
    name: 'Highlands Coffee - Nhà D5 Đại Cồ Việt',
    category: 'CAFE',
    address: '01 Đại Cồ Việt, Bách Khoa, Hai Bà Trưng, Hà Nội',
    coverImage: 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=800&auto=format&fit=crop&q=80',
    priceRange: { min: 35000, max: 69000 },
    openingHours: { open: '07:00', close: '22:30' },
    coordinates: [105.8432, 21.0074],
    menu: [
      { name: 'Phin Sữa Đá (M)', price: 35000 },
      { name: 'Trà Sen Vàng Củ Năng', price: 45000 },
      { name: 'Freeze Trà Xanh', price: 55000 },
    ],
  },
  {
    slug: 'hust-place-18-mi-cay-sasin-tran-dai-nghia',
    name: 'Mì Cay Hàn Quốc 7 Cấp Độ - Trần Đại Nghĩa',
    category: 'RESTAURANT',
    address: '128 Trần Đại Nghĩa, Đồng Tâm, Hai Bà Trưng, Hà Nội',
    coverImage: 'https://images.unsplash.com/photo-1617093727343-374698b1b08d?w=800&auto=format&fit=crop&q=80',
    priceRange: { min: 45000, max: 75000 },
    openingHours: { open: '09:30', close: '22:30' },
    coordinates: [105.8453, 20.9996],
    menu: [
      { name: 'Mì cay hải sản cấp độ 2', price: 55000 },
      { name: 'Mì cay bò Mỹ xúc xích', price: 52000 },
      { name: 'Tokbokki phô mai', price: 45000 },
    ],
  },
  {
    slug: 'hust-place-19-tiem-banh-donut-dai-la',
    name: 'Sweet Box Donut & Cookies - Đại La',
    category: 'BAKERY',
    address: '92 Đại La, Đồng Tâm, Hai Bà Trưng, Hà Nội',
    coverImage: 'https://images.unsplash.com/photo-1551024601-bec78aea704b?w=800&auto=format&fit=crop&q=80',
    priceRange: { min: 18000, max: 75000 },
    openingHours: { open: '08:00', close: '22:00' },
    coordinates: [105.8441, 20.9969],
    menu: [
      { name: 'Donut socola hạnh nhân', price: 22000 },
      { name: 'Hộp 4 bánh donut mix vị', price: 75000 },
    ],
  },
  {
    slug: 'hust-place-20-tra-chanh-ho-bai-mau',
    name: 'Trà Chanh & Hướng Dương Hồ Bảy Mẫu',
    category: 'CAFE',
    address: '15 Lê Duẩn, Cổng Công viên Thống Nhất, Hai Bà Trưng',
    coverImage: 'https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?w=800&auto=format&fit=crop&q=80',
    priceRange: { min: 15000, max: 35000 },
    openingHours: { open: '14:00', close: '23:30' },
    coordinates: [105.8419, 21.0108],
    menu: [
      { name: 'Trà chanh nha đam', price: 18000 },
      { name: 'Trà quất mật ong hạt chia', price: 22000 },
      { name: 'Khoai tây chiên lắc phô mai', price: 30000 },
    ],
  },
];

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
  }
  return user;
};

const seedData = async () => {
  try {
    await connectDB();

    // Đảm bảo các chỉ mục (2dsphere cho Place, text index cho Post/Place, Friendship, Message)
    await Promise.all([
      User.syncIndexes(),
      Place.syncIndexes(),
      Post.syncIndexes(),
      Review.syncIndexes(),
      Friendship.syncIndexes(),
      Message.syncIndexes(),
    ]);

    // Dọn các địa điểm/review/tài khoản test giả lập cũ nếu tồn tại
    const dummyPlaces = await Place.find({
      $or: [
        { slug: /^seed-demo-/ },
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
      ]);
    }
    await User.deleteMany({
      $or: [{ username: /^be2_/i }, { fullName: /^(BE2 User|BE2 Test)$/i }],
    });

    const defaultPassHash = await hashPassword('123456');
    const adminPassHash = await hashPassword('Admin@123');

    // 1. Tạo tài khoản Admin & Reviewer mẫu
    const [adminUser, tuanUser, trangUser, namUser, spamUser] = await Promise.all([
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
        bio: 'Thổ địa ngõ Tự Do • Mê bún cá cay & cà phê học bài quanh Bách Khoa',
        role: 'USER',
        status: 'ACTIVE',
      }),
      ensureUser({
        username: 'tranglee',
        email: 'trang.le@hustfood.vn',
        passwordHash: defaultPassHash,
        fullName: 'Lê Minh Trang',
        avatarUrl: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&h=150&fit=crop&crop=faces',
        bio: 'Chuyên gia review món ngon giá sinh viên khu Tạ Quang Bửu',
        role: 'USER',
        status: 'ACTIVE',
      }),
      ensureUser({
        username: 'namhoang_cook',
        email: 'nam.hoang@hustfood.vn',
        passwordHash: defaultPassHash,
        fullName: 'Hoàng Nam',
        avatarUrl: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&h=150&fit=crop&crop=faces',
        bio: 'Đầu bếp KTX B7-B9 • Chia sẻ công thức nấu ăn tiết kiệm',
        role: 'USER',
        status: 'ACTIVE',
      }),
      ensureUser({
        username: 'quangcao_spam',
        email: 'spam@example.com',
        passwordHash: defaultPassHash,
        fullName: 'Tài khoản Spam Demo',
        avatarUrl: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&h=150&fit=crop&crop=faces',
        bio: 'Tài khoản mẫu để kiểm tra tính năng khóa / mở khóa trên Admin Dashboard',
        role: 'USER',
        status: 'ACTIVE',
      }),
    ]);

    // 2. Tạo/cập nhật 20 quán ăn quanh Bách Khoa
    const creators = [tuanUser._id, trangUser._id, namUser._id, adminUser._id];
    const seededPlaces = [];

    for (let i = 0; i < HUST_PLACES.length; i++) {
      const item = HUST_PLACES[i];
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
            images: [item.coverImage],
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

    // 3. Tạo Review 4 tiêu chí cho 12 quán đầu tiên
    const reviewSpecs = [
      { author: trangUser._id, ratings: { taste: 5, price: 5, hygiene: 4, service: 5 }, content: 'Nước dùng chua cay đậm vị Hải Phòng, cá rô rán giòn rụm, giá sinh viên cực kỳ xứng đáng.' },
      { author: tuanUser._id, ratings: { taste: 5, price: 4, hygiene: 5, service: 4 }, content: 'Quán ruột buổi trưa của nhóm mình, đồ lên nhanh kể cả giờ cao điểm.' },
      { author: namUser._id, ratings: { taste: 4, price: 5, hygiene: 4, service: 4 }, content: 'Phần ăn đầy đặn, hợp túi tiền sinh viên, đi bộ từ cổng Bách Khoa qua rất gần.' },
    ];

    let createdFirstReview = null;
    for (let i = 0; i < Math.min(12, seededPlaces.length); i++) {
      const place = seededPlaces[i];
      const spec = reviewSpecs[i % reviewSpecs.length];
      let review = await Review.findOne({ placeId: place._id, authorId: spec.author });
      if (!review) {
        review = await Review.create({
          placeId: place._id,
          authorId: spec.author,
          ratings: spec.ratings,
          content: spec.content,
          images: [place.coverImage],
          status: 'PUBLISHED',
        });
      }
      if (i === 0) createdFirstReview = review;

      // Thêm review thứ 2 cho 5 quán đầu để điểm đa dạng hơn
      if (i < 5) {
        const altSpec = reviewSpecs[(i + 1) % reviewSpecs.length];
        const existsAlt = await Review.exists({ placeId: place._id, authorId: altSpec.author });
        if (!existsAlt) {
          await Review.create({
            placeId: place._id,
            authorId: altSpec.author,
            ratings: altSpec.ratings,
            content: `${altSpec.content} Rất đáng ghé thử tại ${place.name}.`,
            images: [],
            status: 'PUBLISHED',
          });
        }
      }

      await recalculatePlaceRatings(place._id);
    }

    // 4. Tạo/bổ sung bài viết thật quanh khu Bách Khoa (EXPERIENCE & RECIPE) theo title để không ghi đè bài người dùng
    const samplePosts = [
      {
        authorId: trangUser._id,
        postType: 'EXPERIENCE' as const,
        title: 'Bún cá cay ngõ Tự Do - Cứu cánh cuối tháng của sinh viên Bách Khoa!',
        content:
          'Trời se lạnh ghé ngay ngõ Tự Do làm bát bún cá cay đầy đặn. Nước dùng chua ngọt cay nồng chuẩn vị Hải Phòng, cá rán giòn rụm không bị tanh.',
        images: [seededPlaces[0].coverImage],
        tags: ['bun-ca-cay', 'ngo-tu-do', 'mon-ngon-bk', 'gia-sinh-vien'],
        placeId: seededPlaces[0]._id,
        metrics: { yummyCount: 24, commentsCount: 3, savesCount: 8 },
        status: 'PUBLISHED' as const,
      },
      {
        authorId: tuanUser._id,
        postType: 'EXPERIENCE' as const,
        title: 'Bánh mì chảo Cột Điện Quán ngõ 27 Tạ Quang Bửu nóng hổi vừa thổi vừa ăn',
        content:
          'Chảo đầy đủ có pate béo ngậy, trứng ốp la lòng đào, xúc xích và khoai tây chiên ăn kèm bánh mì giòn rụm. 42k no căng bụng sau giờ học buổi sáng.',
        images: [seededPlaces[1].coverImage],
        tags: ['banh-mi-chao', 'ta-quang-buu', 'mon-ngon-bk', 'gia-sinh-vien'],
        placeId: seededPlaces[1]._id,
        metrics: { yummyCount: 38, commentsCount: 6, savesCount: 15 },
        status: 'PUBLISHED' as const,
      },
      {
        authorId: namUser._id,
        postType: 'RECIPE' as const,
        title: 'Công thức Cơm chiên kim chi bò bằng nồi cơm điện trong KTX B7',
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
        title: 'Quán cà phê học bài view thẳng thư viện Tạ Quang Bửu có ổ cắm từng bàn',
        content:
          'Không gian yên tĩnh, wifi mạnh và trà đào cam sả thanh mát giá sinh viên. Đúng chân ái mùa chạy đồ án.',
        images: [seededPlaces[3].coverImage],
        tags: ['cafe-hoc-bai', 'ta-quang-buu', 'on-thi-bk'],
        placeId: seededPlaces[3]._id,
        metrics: { yummyCount: 31, commentsCount: 5, savesCount: 14 },
        status: 'PUBLISHED' as const,
      },
      {
        authorId: trangUser._id,
        postType: 'EXPERIENCE' as const,
        title: 'Bún đậu mắm tôm mẹt đầy đủ ngõ 17 Tạ Quang Bửu - Chả cốm nóng giòn',
        content:
          'Mẹt 45k có đậu rán giòn ngoài mềm trong, thịt chân giò luộc mỏng vừa, chả cốm thơm và mắm tôm pha quất ớt vừa miệng. Tan ca chiều qua đây ăn cực hợp.',
        images: [seededPlaces[5].coverImage],
        tags: ['bun-dau-mam-tom', 'ta-quang-buu', 'mon-ngon-bk'],
        placeId: seededPlaces[5]._id,
        metrics: { yummyCount: 27, commentsCount: 4, savesCount: 10 },
        status: 'PUBLISHED' as const,
      },
      {
        authorId: namUser._id,
        postType: 'EXPERIENCE' as const,
        title: 'Chè sầu & Tào phớ đối diện KTX B7 giải nhiệt buổi chiều',
        content:
          'Chỉ 18k - 28k một cốc đầy ụ sầu riêng, thạch găng và nước cốt dừa thơm ngậy. Điểm hẹn quen thuộc của sinh viên KTX mỗi tối.',
        images: [seededPlaces[10].coverImage],
        tags: ['an-vat-bk', 'che-ngon', 'gia-sinh-vien'],
        placeId: seededPlaces[10]._id,
        metrics: { yummyCount: 22, commentsCount: 2, savesCount: 9 },
        status: 'PUBLISHED' as const,
      },
      {
        authorId: trangUser._id,
        postType: 'RECIPE' as const,
        title: 'Trà đào cam sả mát lạnh tự pha tại phòng chỉ tốn 15k/ly',
        content:
          'Đập dập sả đun sôi với nước trong 5 phút rồi hãm trà túi lọc khoảng 3 phút cho thơm. Để nguội bớt, thêm siro đào, nước cốt cam tươi và vài lát đào ngâm cùng đá lạnh là có ngay ly trà chuẩn quán học bài.',
        images: [seededPlaces[19].coverImage],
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
        authorId: spamUser._id,
        postType: 'EXPERIENCE' as const,
        title: '[Quảng cáo] Nhận làm hộ đồ án giá rẻ siêu tốc liên hệ ngay',
        content: 'Nội dung quảng cáo spam mẫu để Admin kiểm duyệt ẩn bài hoặc khóa tài khoản.',
        images: [],
        tags: ['spam-demo'],
        metrics: { yummyCount: 0, commentsCount: 0, savesCount: 0 },
        status: 'PUBLISHED' as const,
      },
    ];

    let samplePostForReport = await Post.findOne({ status: 'PUBLISHED', title: samplePosts[samplePosts.length - 1].title });
    for (const item of samplePosts) {
      let post = await Post.findOne({ title: item.title });
      if (!post) {
        post = await Post.create(item);
      }
      if (item.authorId.equals(spamUser._id)) {
        samplePostForReport = post;
      }
    }

    // Đồng bộ postsCount cho các tài khoản seed
    for (const u of [tuanUser, trangUser, namUser, spamUser, adminUser]) {
      const total = await Post.countDocuments({ authorId: u._id, status: 'PUBLISHED' });
      await User.updateOne({ _id: u._id }, { $set: { postsCount: total } });
    }

    // 5. Tạo Follow & Notification mẫu cho tài khoản tuan_le nếu chưa có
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

    // 5b. Tạo Kết bạn & Tin nhắn mẫu nếu chưa có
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
          content: 'Trưa nay tan học qua ngõ Tự Do ăn bún cá cay không Tuấn ơi?',
          isRead: false,
        },
      ]);
    }

    // 6. Tạo Report PENDING mẫu nếu chưa có báo cáo nào
    const reportCount = await Report.countDocuments();
    if (reportCount === 0) {
      if (samplePostForReport) {
        await Report.create({
          reporterId: trangUser._id,
          targetType: 'POST',
          targetPostId: samplePostForReport._id,
          reason: 'SPAM',
          description: 'Bài viết đăng nội dung quảng cáo không liên quan tới ẩm thực.',
          status: 'PENDING',
        });
      }
      if (createdFirstReview) {
        await Report.create({
          reporterId: namUser._id,
          targetType: 'REVIEW',
          targetReviewId: createdFirstReview._id,
          reason: 'WRONG_INFO',
          description: 'Giá món hiện tại ở quán đã điều chỉnh nhẹ so với lúc viết đánh giá.',
          status: 'PENDING',
        });
      }
    }

    const placeCount = await Place.countDocuments({ status: 'ACTIVE' });
    console.log(`Seed thành công ${placeCount} quán ăn quanh khu Bách Khoa.`);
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
