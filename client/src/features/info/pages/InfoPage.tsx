import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Compass,
  FileText,
  Mail,
  MapPin,
  Send,
  ShieldCheck,
  UtensilsCrossed,
} from 'lucide-react';
import { Button } from '@/components/common/Button';
import { Input } from '@/components/common/Input';
import { toast } from '@/components/feedback/Toast';
import { cn } from '@/utils/cn';

export type InfoSection = 'about' | 'terms' | 'guidelines' | 'contact';

interface InfoPageProps {
  section: InfoSection;
  onBack?: () => void;
}

const TABS: { id: InfoSection; label: string; to: string; icon: React.ReactNode }[] = [
  { id: 'about', label: 'Về HUST-Food', to: '/about', icon: <UtensilsCrossed className="w-4 h-4" /> },
  { id: 'terms', label: 'Điều khoản', to: '/terms', icon: <FileText className="w-4 h-4" /> },
  { id: 'guidelines', label: 'Quy tắc cộng đồng', to: '/guidelines', icon: <ShieldCheck className="w-4 h-4" /> },
  { id: 'contact', label: 'Liên hệ', to: '/contact', icon: <Mail className="w-4 h-4" /> },
];

export const InfoPage: React.FC<InfoPageProps> = ({ section, onBack }) => {
  const navigate = useNavigate();
  const [contactName, setContactName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactMessage, setContactMessage] = useState('');
  const [isSending, setIsSending] = useState(false);

  const handleSendContact = (e: React.FormEvent) => {
    e.preventDefault();
    if (!contactName.trim() || !contactEmail.trim() || !contactMessage.trim()) {
      toast.warning('Vui lòng điền đầy đủ họ tên, email và nội dung góp ý');
      return;
    }
    setIsSending(true);
    setTimeout(() => {
      setIsSending(false);
      setContactName('');
      setContactEmail('');
      setContactMessage('');
      toast.success('Cảm ơn bạn đã gửi góp ý tới đội ngũ HUST-Food!');
    }, 350);
  };

  return (
    <div className="max-w-4xl mx-auto pb-12 space-y-6">
      <button
        type="button"
        onClick={() => (onBack ? onBack() : navigate('/'))}
        className="min-h-[44px] inline-flex items-center gap-2 text-sm font-bold text-slate-600 dark:text-slate-300 hover:text-brand-600 dark:hover:text-rose-400 transition"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Quay lại</span>
      </button>

      {/* Navigation Tabs */}
      <div className="flex flex-wrap gap-2">
        {TABS.map((tab) => {
          const isActive = tab.id === section;
          return (
            <Link
              key={tab.id}
              to={tab.to}
              className={cn(
                'min-h-[44px] px-4 rounded-xl text-xs sm:text-sm font-bold inline-flex items-center gap-2 border transition',
                isActive
                  ? 'bg-brand-600 text-white border-brand-600 shadow-sm'
                  : 'bg-white dark:bg-[#151D2C] text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
              )}
            >
              {tab.icon}
              <span>{tab.label}</span>
            </Link>
          );
        })}
      </div>

      {/* Main Content Card */}
      <div className="bg-white dark:bg-[#151D2C] rounded-3xl border border-slate-200/80 dark:border-slate-800 p-6 sm:p-8 shadow-sm space-y-6">
        {section === 'about' && (
          <>
            <div className="flex items-center gap-3.5">
              <div className="w-12 h-12 rounded-2xl bg-brand-600 text-white flex items-center justify-center shadow-md shadow-rose-500/20">
                <UtensilsCrossed className="w-6 h-6" />
              </div>
              <div>
                <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">
                  Về HUST-Food
                </h1>
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  Mạng xã hội ẩm thực & bản đồ quán ngon quanh Đại học Bách Khoa Hà Nội
                </p>
              </div>
            </div>

            <p className="text-sm sm:text-base text-slate-700 dark:text-slate-300 leading-relaxed">
              <strong>HUST-Food</strong> kết nối cộng đồng sinh viên và người yêu ẩm thực thông qua
              ba trải nghiệm cốt lõi: Bảng tin chia sẻ trải nghiệm &amp; công thức nấu ăn tiết kiệm,
              Bản đồ tìm quán ăn theo bán kính kèm chỉ đường trực tiếp, và hệ thống đánh giá minh bạch
              theo 4 tiêu chí.
            </p>

            <div className="grid sm:grid-cols-3 gap-4 pt-2">
              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800 space-y-1.5">
                <div className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <Compass className="w-4 h-4 text-brand-600" />
                  <span>Bản đồ thông minh</span>
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  Lọc quán theo khoảng cách, mức giá, điểm sao và xem chỉ đường trực tiếp ngay trên web.
                </p>
              </div>
              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800 space-y-1.5">
                <div className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-amber-600" />
                  <span>Đánh giá 4 tiêu chí</span>
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  Chấm điểm khách quan theo Hương vị, Giá cả, Vệ sinh và Phục vụ để chọn đúng quán ngon.
                </p>
              </div>
              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800 space-y-1.5">
                <div className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-blue-600" />
                  <span>Gắn kết cộng đồng</span>
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  Chia sẻ công thức nấu ăn, đóng góp quán mới và lưu nhanh địa điểm yêu thích.
                </p>
              </div>
            </div>
          </>
        )}

        {section === 'terms' && (
          <>
            <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">
              Điều khoản sử dụng
            </h1>
            <div className="space-y-4 text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
              <div>
                <h2 className="font-bold text-slate-900 dark:text-white mb-1">1. Tài khoản người dùng</h2>
                <p>
                  Bạn chịu trách nhiệm bảo mật thông tin đăng nhập và các bài viết, đánh giá được
                  đăng tải từ tài khoản của mình.
                </p>
              </div>
              <div>
                <h2 className="font-bold text-slate-900 dark:text-white mb-1">2. Nội dung đóng góp</h2>
                <p>
                  Thông tin quán ăn, thực đơn, giá cả và hình ảnh do cộng đồng đóng góp mang tính tham
                  khảo tại thời điểm chia sẻ và có thể thay đổi theo thực tế tại quán.
                </p>
              </div>
              <div>
                <h2 className="font-bold text-slate-900 dark:text-white mb-1">3. Quyền kiểm duyệt</h2>
                <p>
                  Ban quản trị có quyền ẩn hoặc xóa nội dung quảng cáo spam, thông tin sai sự thật và
                  tạm khóa tài khoản vi phạm nhiều lần nhằm giữ môi trường lành mạnh.
                </p>
              </div>
            </div>
          </>
        )}

        {section === 'guidelines' && (
          <>
            <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">
              Quy tắc cộng đồng
            </h1>
            <ul className="space-y-3 text-sm text-slate-700 dark:text-slate-300 leading-relaxed list-disc pl-5">
              <li>
                <strong>Đánh giá trung thực:</strong> Chỉ chấm điểm và nhận xét dựa trên trải nghiệm
                thực tế về món ăn, giá cả, vệ sinh và thái độ phục vụ.
              </li>
              <li>
                <strong>Tôn trọng người dùng &amp; chủ quán:</strong> Không sử dụng ngôn từ công kích,
                xúc phạm cá nhân hay bôi nhọ không có căn cứ.
              </li>
              <li>
                <strong>Không spam, quảng cáo rác:</strong> Không đăng bài bán hàng, làm hộ đồ án,
                hoặc gắn link không liên quan tới ẩm thực.
              </li>
              <li>
                <strong>Chung tay báo cáo vi phạm:</strong> Sử dụng nút Báo cáo trên bài viết hoặc đánh
                giá để đội ngũ quản trị xử lý kịp thời.
              </li>
            </ul>
          </>
        )}

        {section === 'contact' && (
          <div className="grid gap-6 md:grid-cols-2">
            <div className="space-y-4">
              <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">
                Liên hệ &amp; Góp ý
              </h1>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                Bạn phát hiện lỗi dữ liệu quán ăn, muốn đề xuất tính năng mới hoặc cần hỗ trợ tài
                khoản? Hãy gửi tin nhắn cho đội ngũ phát triển HUST-Food.
              </p>
              <div className="space-y-2 text-sm text-slate-700 dark:text-slate-300">
                <div className="flex items-center gap-2">
                  <Mail className="w-4 h-4 text-brand-600" />
                  <span>support@hustfood.vn</span>
                </div>
                <div className="flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-brand-600" />
                  <span>Số 1 Đại Cồ Việt, Hai Bà Trưng, Hà Nội</span>
                </div>
              </div>
            </div>

            <form onSubmit={handleSendContact} className="space-y-3.5">
              <Input
                label="Họ và tên"
                value={contactName}
                onChange={(e) => setContactName(e.target.value)}
                placeholder="Nguyễn Văn A"
                required
              />
              <Input
                label="Email liên hệ"
                type="email"
                value={contactEmail}
                onChange={(e) => setContactEmail(e.target.value)}
                placeholder="email@sis.hust.edu.vn"
                required
              />
              <label className="flex flex-col gap-1.5">
                <span className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                  Nội dung góp ý
                </span>
                <textarea
                  rows={4}
                  value={contactMessage}
                  onChange={(e) => setContactMessage(e.target.value)}
                  placeholder="Nhập góp ý hoặc báo lỗi bạn gặp phải..."
                  className="w-full p-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-brand-600"
                  required
                />
              </label>
              <Button
                type="submit"
                isLoading={isSending}
                leftIcon={<Send className="w-4 h-4" />}
                className="w-full"
              >
                Gửi góp ý
              </Button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
};
