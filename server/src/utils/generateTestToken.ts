import "dotenv/config";
import jwt from "jsonwebtoken";
import { Types } from "mongoose";

const generateTestToken = () => {
  if (
    process.env.NODE_ENV !== "development" ||
    process.env.BE2_TEST_AUTH !== "true"
  ) {
    throw new Error("Chỉ được tạo token trong môi trường kiểm thử BE2");
  }

  const secret = process.env.BE2_TEST_JWT_SECRET;

  if (!secret || secret.length < 32) {
    throw new Error("BE2_TEST_JWT_SECRET chưa được cấu hình hợp lệ");
  }

  const userId = new Types.ObjectId().toString();
  const otherUserId = new Types.ObjectId().toString();
  const adminId = new Types.ObjectId().toString();

  const options: jwt.SignOptions = {
    algorithm: "HS256",
    expiresIn: "2h",
    issuer: "hust-food-be2-test",
    audience: "be2-local",
  };

  const userToken = jwt.sign(
    {
      userId,
      role: "USER",
    },
    secret,
    options,
  );

  const otherUserToken = jwt.sign(
    {
      userId: otherUserId,
      role: "USER",
    },
    secret,
    options,
  );

  const adminToken = jwt.sign(
    {
      userId: adminId,
      role: "ADMIN",
    },
    secret,
    options,
  );

  console.log("====================================");
  console.log("BE2 TEST TOKENS");
  console.log("====================================");

  console.log("\nUSER ID:");
  console.log(userId);

  console.log("\nUSER TOKEN:");
  console.log(userToken);

  console.log("\nOTHER USER ID:");
  console.log(otherUserId);

  console.log("\nOTHER USER TOKEN:");
  console.log(otherUserToken);

  console.log("\nADMIN ID:");
  console.log(adminId);

  console.log("\nADMIN TOKEN:");
  console.log(adminToken);

  console.log("\nToken có hiệu lực trong 2 giờ.");
};

generateTestToken();
