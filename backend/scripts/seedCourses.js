import bcrypt from "bcrypt";
import dotenv from "dotenv";
import mongoose from "mongoose";
import Course from "../models/Course.js";
import User from "../models/User.js";

dotenv.config();

const SOURCE_COURSES = [
  {
    title: "Nền tảng Tiếng Khmer - Bảng chữ cái và Quy tắc Ghép vần",
    description:
      "Khóa học nhập môn, tập trung xây dựng nền tảng vững chắc nhất về nhận diện mặt chữ, phát âm và các quy tắc ghép vần cơ bản.",
    thumbnail_url: "https://ylc.vn/wp-content/uploads/2023/09/khmer-alphabet.jpg",
    price: 599000,
    instructorSlot: 1,
  },
  {
    title: "Tiếng Khmer Nâng cao - Cấu trúc Từ phức tạp và Từ Chéo vần",
    description:
      "Tập trung vào những yếu tố đặc trưng và thách thức nhất của chữ viết Khmer: hệ thống 'phụ âm gãy chân' và 'từ chéo vần'.",
    thumbnail_url: "https://dotchuoinon.com/wp-content/uploads/2015/04/khmer2.jpg",
    price: 699000,
    instructorSlot: 1,
  },
  {
    title: "Tiếng Khmer Trung cấp - Đọc hiểu Chuyên đề và Phát triển Từ vựng",
    description:
      "Chuyển từ 'học để đọc' sang 'đọc để học'. Các bài học xoay quanh các chủ đề như Đời sống, Gia đình, Xã hội.",
    thumbnail_url: "https://baotayninh.vn/image/fckeditor/upload/2023/20230414/images/55_2023--dsc7961.jpg",
    price: 799000,
    instructorSlot: 1,
  },
  {
    title: "Tiếng Khmer Cao cấp - Ngữ pháp Ứng dụng và Chủ đề Chuyên sâu",
    description:
      "Hệ thống hóa ngữ pháp và đưa người học đến với những nội dung phức tạp nhất về xã hội, luật pháp, y tế.",
    thumbnail_url: "https://www.giaonhan247.com/wp-content/uploads/2023/10/1630011371-nguoi-khmer-nam-bo-2-jpg.webp",
    price: 899000,
    instructorSlot: 1,
  },
  {
    title: "Course I: Nền tảng Ngữ âm & Chữ viết",
    description:
      "Khóa học nhập môn giới thiệu 33 phụ âm, hệ thống nguyên âm (dấu) và chân chữ. Nền tảng bắt buộc cho người mới bắt đầu.",
    thumbnail_url: "https://media-cdn-v2.laodong.vn/Storage/newsportal/2018/4/21/602856/2.0.jpg",
    price: 999000,
    instructorSlot: 2,
  },
  {
    title: "Course II: Kỹ thuật Đánh vần (Spelling)",
    description:
      "Khóa học chuyên sâu về quy tắc đánh vần, phân biệt rõ ràng giữa hệ giọng O và giọng Ô, giúp người học đọc chuẩn xác.",
    thumbnail_url:
      "https://cdn-images.vtv.vn/thumb_w/730/66349b6076cb4dee98746cf1/2025/07/12/2q2a0145-13191377366033857425430-56455521686347621198702.jpg",
    price: 1199000,
    instructorSlot: 2,
  },
  {
    title: "Course III: Từ vựng Theo Chủ Đề",
    description:
      "Mở rộng vốn từ vựng thông qua các chủ đề thiết thực: Gia đình, Số đếm, Thời gian, Cơ thể, Sức khỏe và Đời sống hàng ngày.",
    thumbnail_url: "https://cdn-i2.congthuong.vn/stores/news_dataimages/vananh/082020/05/14/5941_1_2_1.jpg?rt=20200805160308",
    price: 1299000,
    instructorSlot: 2,
  },
  {
    title: "Course IV: Giao tiếp & Ngữ pháp Ứng dụng",
    description:
      "Học cách sử dụng động từ, cấu trúc câu mệnh lệnh, câu hỏi và áp dụng vào các tình huống mua bán, đi lại, giải trí.",
    thumbnail_url: "https://dotchuoinon.com/wp-content/uploads/2015/04/khmer2.jpg",
    price: 1599000,
    instructorSlot: 2,
  },
  {
    title: "Khóa Bổ trợ: Video Học Tiếng Việt cho người Khmer",
    description: "Các video bổ trợ đặc biệt, bao gồm so sánh ngữ âm và ôn tập.",
    thumbnail_url: "https://images.baodantoc.vn/uploads/2021/Th%C3%A1ng%205/Ng%C3%A0y%208/2t21.jpg",
    price: 599000,
    instructorSlot: 2,
  },
];

const ensureInstructor = async (email) => {
  const existed = await User.findOne({ email });
  if (existed) return existed;

  const hashedPassword = await bcrypt.hash("123456", 10);
  return User.create({
    email,
    password: hashedPassword,
    role: "teacher",
  });
};

const run = async () => {
  if (!process.env.MONGO_URI) {
    throw new Error("Thiếu MONGO_URI trong file .env");
  }

  await mongoose.connect(process.env.MONGO_URI);

  const instructor1 = await ensureInstructor("teacher.khmer.1@example.com");
  const instructor2 = await ensureInstructor("teacher.khmer.2@example.com");

  const slotToInstructorId = {
    1: instructor1._id,
    2: instructor2._id,
  };

  const redundantFields = {
    id: "",
    slug: "",
    short_description: "",
    category_id: "",
    language_id: "",
    target_language_id: "",
    level: "",
    duration_hours: "",
    total_chapters: "",
    total_videos: "",
    total_quizzes: "",
    rating: "",
    total_ratings: "",
    total_enrollments: "",
    total_views: "",
    total_likes: "",
    status: "",
    is_featured: "",
    meta_title: "",
    meta_description: "",
    tags: "",
    published_at: "",
    created_at: "",
    updated_at: "",
  };

  let insertedOrUpdated = 0;

  for (const item of SOURCE_COURSES) {
    await Course.updateOne(
      { title: item.title },
      {
        $set: {
          title: item.title,
          description: item.description,
          thumbnail_url: item.thumbnail_url,
          price: item.price,
          instructor_id: slotToInstructorId[item.instructorSlot],
        },
        $unset: redundantFields,
      },
      { upsert: true }
    );
    insertedOrUpdated += 1;
  }

  const totalCourses = await Course.countDocuments();
  console.log(`Seed thành công ${insertedOrUpdated} khóa học (upsert).`);
  console.log(`Tổng số khóa học hiện tại: ${totalCourses}`);
};

run()
  .then(async () => {
    await mongoose.disconnect();
    process.exit(0);
  })
  .catch(async (error) => {
    console.error("Seed courses thất bại:", error.message);
    await mongoose.disconnect();
    process.exit(1);
  });
