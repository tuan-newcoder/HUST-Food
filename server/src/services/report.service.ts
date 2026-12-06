import Post from "../models/Post";
import Review from "../models/Review";
import Report from "../models/Report";
import { AppError } from "../utils/appError";
import { HTTP_STATUS } from "../constants/httpStatus";
import { ERROR_CODES } from "../constants/errorCodes";
import type { CreateReportInput } from "../utils/admin.validation";

// ========== F20: Người dùng gửi báo cáo vi phạm ==========
export const createReport = async (
  reporterId: string,
  input: CreateReportInput,
) => {
  const isPost = input.targetType === "POST";
  const targetId = isPost ? input.targetPostId! : input.targetReviewId!;

  // Kiểm tra đối tượng bị báo cáo có tồn tại và đang hiển thị
  const exists = isPost
    ? await Post.exists({ _id: targetId, status: "PUBLISHED" })
    : await Review.exists({ _id: targetId, status: "PUBLISHED" });
  if (!exists) {
    throw new AppError(
      HTTP_STATUS.NOT_FOUND,
      ERROR_CODES.NOT_FOUND,
      isPost ? "Không tìm thấy bài viết" : "Không tìm thấy đánh giá",
    );
  }

  const targetFilter = isPost
    ? { targetPostId: targetId }
    : { targetReviewId: targetId };

  // Chống spam: 1 người chỉ có 1 báo cáo đang chờ duyệt cho cùng 1 đối tượng
  const duplicated = await Report.exists({
    reporterId,
    status: "PENDING",
    ...targetFilter,
  });
  if (duplicated) {
    throw new AppError(
      HTTP_STATUS.BAD_REQUEST,
      ERROR_CODES.BAD_REQUEST,
      "Bạn đã báo cáo nội dung này, vui lòng chờ Admin xử lý",
    );
  }

  const report = await Report.create({
    reporterId,
    targetType: input.targetType,
    ...targetFilter,
    reason: input.reason,
    description: input.description ?? "",
  });

  return {
    report: {
      _id: report._id,
      reporterId: report.reporterId,
      targetType: report.targetType,
      reason: report.reason,
      status: report.status,
      createdAt: report.createdAt,
    },
  };
};
