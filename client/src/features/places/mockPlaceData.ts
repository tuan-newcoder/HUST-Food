import { MOCK_MAP_PLACES } from '@/features/maps/mockPlaces';
import { Place } from '@/types/place.types';
import { Review } from '@/types/review.types';

export const INITIAL_PLACES: Place[] = MOCK_MAP_PLACES.map((p, i) => ({
  ...p,
  images: [p.coverImage],
  menu: p.menu ?? [],
  bookmarksCount: 0,
  createdAt: new Date(Date.now() - (i + 1) * 86400000 * 3).toISOString(),
}));

const REAL_REVIEW_SNIPPETS: Record<string, string> = {
  place_01: 'Cơm cháy giòn đều 2 mặt đúng chất Kombo, bò sốt tiêu đen đậm vị ăn rất đưa cơm.',
  place_02: 'Nước dùng ninh xương chan nóng cùng chả nướng than hoa thơm lừng, xứng đáng Michelin Bib Gourmand.',
  place_03: 'Croissant bơ Pháp giòn thơm, không gian lịch sự ngay đầu Trần Đại Nghĩa.',
  place_04: 'Kem ốc quế 10k và nước chanh 15k siêu mát, đúng chân ái sinh viên Bách Khoa.',
  place_05: 'Gà rán Cajun giòn cay rụm không bị khô, nằm ngay mặt phố Lê Thanh Nghị.',
  place_06: 'View thẳng hồ Bảy Mẫu trong công viên Thống Nhất, buổi chiều mát gió rất dễ chịu.',
  place_07: 'Nước dùng Tonkotsu béo thanh, sợi mì thủ công dai ngon kèm bánh xếp Gyoza rất ổn.',
  place_08: 'Không gian góc phố rộng rãi hiện đại, trà sữa Oolong Nhài và Mê Dừa Non uống ngon.',
  place_09: 'Bánh cuốn tráng tay mỏng mướt đúng kiểu Thanh Trì, nước mắm pha rất tròn vị.',
  place_10: 'Nước dùng ninh xương trong và thanh ngọt tự nhiên, thịt bò thái mỏng mềm.',
  place_11: 'Có gói Buffet U22 giá mềm cho sinh viên, thịt ba chỉ bò Mỹ và dẻ sườn tẩm ướp chuẩn Hàn.',
  place_12: 'Gần 40 món ốc & hải sản chuẩn Hải Phòng, nước chấm chua ngọt sả ớt đặc trưng rất cuốn.',
  place_13: 'Trà Ô Long đặc sản Đà Lạt rất thơm rõ vị trà, trân châu Ô Long dẻo giòn đặc trưng.',
  place_14: 'Thịt bò Úc Wagyu băm tươi mọng nước, vỏ bánh brioche mềm thơm béo bơ.',
  place_15: 'Cá hồi tươi dày miếng, cơm cuộn chắc tay, giá mềm hơn nhiều nhà hàng Nhật trong trung tâm.',
  place_16: 'Bánh tươi làm trong ngày mềm ẩm, độ ngọt vừa phải không bị ngán.',
  place_17: 'Quán thoáng ngay cạnh công viên Tuổi Trẻ, buổi sáng ngồi uống nâu đá rất thoải mái.',
  place_18: 'Không gian sáng thoáng trong khuôn viên Times City, ngồi làm việc và họp nhóm rất ổn.',
  place_19: 'Nước dùng đậm vị cua và giấm bỗng, tóp mỡ giòn béo ăn sáng khu Đền Lừ rất hợp.',
  place_20: 'Quán cafe sách khổng lồ gần cụm Bách - Kinh - Xây, mở muộn tới đêm cực hợp chạy deadline.',
  place_21: 'Góc phố rộng đẹp trung tâm KĐT Định Công, nhiều ổ cắm để học và làm việc.',
  place_22: 'Vị trí đắc địa ngay ngã tư Chùa Bộc - Tây Sơn - Thái Hà, tiện ăn nhanh.',
  place_23: 'Quán chè huyền thoại nhiều thế hệ sinh viên khu Kim Liên - Bách Khoa, rau câu caramel mát lạnh.',
  place_24: 'Huyền thoại phở tái lăn từ năm 1979: thịt bò xào lửa lớn thơm mùi hành tỏi, nước dùng béo ngậy.',
};

export const INITIAL_REVIEWS: Record<string, Review[]> = Object.fromEntries(
  INITIAL_PLACES.map((p) => {
    const r = p.averageRatings ?? {
      taste: 4.5,
      price: 4.5,
      hygiene: 4.5,
      service: 4.5,
      overall: 4.5,
    };
    return [
      p._id,
      [
        {
          _id: `rv_${p._id}_0`,
          placeId: p._id,
          ratings: {
            taste: Math.round(r.taste),
            price: Math.round(r.price),
            hygiene: Math.round(r.hygiene),
            service: Math.round(r.service),
            overall: r.overall,
          },
          content:
            REAL_REVIEW_SNIPPETS[p._id] ||
            `Đồ ăn ổn, vị trí thuận tiện tại ${p.address}.`,
          images: [p.coverImage],
          author: {
            _id: 'usr_tranglee',
            username: 'tranglee',
            fullName: 'Lê Minh Trang',
            avatarUrl:
              'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&h=100&fit=crop&crop=faces',
          },
          createdAt: new Date(Date.now() - 86400000 * 2).toISOString(),
        },
      ],
    ];
  })
);
