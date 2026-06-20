import bcrypt from "bcrypt";
import dotenv from "dotenv";
import mongoose from "mongoose";
import Course from "../models/Course.js";
import User from "../models/User.js";
import Order from "../models/Order.js";
import Enrollment from "../models/Enrollment.js";

dotenv.config();

const run = async () => {
  if (!process.env.MONGO_URI) {
    throw new Error("Thiếu MONGO_URI trong file .env");
  }

  await mongoose.connect(process.env.MONGO_URI);
  console.log("Đã kết nối MongoDB.");

  // 1. Tạo tài khoản admin mẫu nếu chưa tồn tại
  const adminEmail = "admin@example.com";
  let adminUser = await User.findOne({ email: adminEmail });
  if (!adminUser) {
    const hashedPassword = await bcrypt.hash("123456", 10);
    adminUser = await User.create({
      username: "admin",
      email: adminEmail,
      password: hashedPassword,
      first_name: "Admin",
      last_name: "System",
      role: "admin",
    });
    console.log("Đã tạo tài khoản admin mẫu:", adminEmail, "/ 123456");
  } else {
    console.log("Tài khoản admin mẫu đã tồn tại.");
  }

  // 2. Tạo một số học viên mẫu
  const students = [];
  for (let i = 1; i <= 15; i++) {
    const studentEmail = `student${i}@example.com`;
    let student = await User.findOne({ email: studentEmail });
    if (!student) {
      const hashedPassword = await bcrypt.hash("123456", 10);
      student = await User.create({
        username: `student${i}`,
        email: studentEmail,
        password: hashedPassword,
        first_name: "Học Viên",
        last_name: String(i),
        role: "student",
      });
    }
    students.push(student);
  }
  console.log(`Đã chuẩn bị ${students.length} tài khoản học viên mẫu.`);

  // 3. Lấy danh sách khóa học hiện có
  const courses = await Course.find({});
  if (courses.length === 0) {
    throw new Error("Không tìm thấy khóa học nào trong database. Hãy chạy lệnh 'npm run seed:courses' trước!");
  }
  console.log(`Tìm thấy ${courses.length} khóa học.`);

  // 4. Xóa dữ liệu Order và Enrollment cũ để tạo dữ liệu thống kê sạch
  await Order.deleteMany({});
  await Enrollment.deleteMany({});
  console.log("Đã làm sạch các bộ sưu tập Order và Enrollment.");

  // 5. Sinh ngẫu nhiên dữ liệu giao dịch (Orders) và lượt học (Enrollments) trải dài 6 tháng qua
  const now = new Date();
  let orderCount = 0;
  let enrollmentCount = 0;

  // Danh sách các khoảng thời gian ngẫu nhiên (từ 6 tháng trước đến nay)
  // Mỗi khóa học sẽ có lượng giao dịch khác nhau để tạo sự phân cấp (khóa học bán chạy, khóa học ít người mua)
  for (let cIdx = 0; cIdx < courses.length; cIdx++) {
    const course = courses[cIdx];
    // Khóa học đầu tiên sẽ là "bán chạy nhất", các khóa tiếp theo giảm dần để biểu đồ đẹp
    const salesVolume = Math.max(5, 25 - cIdx * 2);

    for (let s = 0; s < salesVolume; s++) {
      // Chọn học viên ngẫu nhiên
      const student = students[Math.floor(Math.random() * students.length)];
      
      // Tạo ngày ngẫu nhiên trong vòng 180 ngày qua
      const daysAgo = Math.floor(Math.random() * 180);
      const orderDate = new Date(now.getTime() - daysAgo * 24 * 60 * 60 * 1000);

      // Thêm Order
      await Order.create({
        user_id: student._id,
        course_id: course._id,
        total_amount: course.price,
        status: "completed",
        createdAt: orderDate,
        updatedAt: orderDate,
      });
      orderCount++;

      // Thêm Enrollment tương ứng
      // Đảm bảo không trùng lặp (1 học viên chỉ enroll 1 khóa học 1 lần)
      const existedEnrollment = await Enrollment.findOne({ user_id: student._id, course_id: course._id });
      if (!existedEnrollment) {
        await Enrollment.create({
          user_id: student._id,
          course_id: course._id,
          enrolled_at: orderDate,
        });
        enrollmentCount++;
      }
    }
  }

  console.log(`Seed dữ liệu thành công!`);
  console.log(`- Tổng số đơn hàng (completed): ${orderCount}`);
  console.log(`- Tổng số lượt đăng ký học: ${enrollmentCount}`);
};

run()
  .then(async () => {
    await mongoose.disconnect();
    process.exit(0);
  })
  .catch(async (error) => {
    console.error("Lỗi seed dữ liệu thống kê:", error.message);
    if (mongoose.connection.readyState !== 0) {
      await mongoose.disconnect();
    }
    process.exit(1);
  });
