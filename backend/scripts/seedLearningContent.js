import dotenv from "dotenv";
import mongoose from "mongoose";
import Chapter from "../models/Chapter.js";
import Course from "../models/Course.js";
import Video from "../models/Video.js";

dotenv.config();

const COMMON_YOUTUBE_URL = "https://www.youtube.com/watch?v=ng3IMRh9UO8";

const COURSE_TITLES = [
  "Nền tảng Tiếng Khmer - Bảng chữ cái và Quy tắc Ghép vần",
  "Tiếng Khmer Nâng cao - Cấu trúc Từ phức tạp và Từ Chéo vần",
  "Tiếng Khmer Trung cấp - Đọc hiểu Chuyên đề và Phát triển Từ vựng",
  "Tiếng Khmer Cao cấp - Ngữ pháp Ứng dụng và Chủ đề Chuyên sâu",
  "Course I: Nền tảng Ngữ âm & Chữ viết",
  "Course II: Kỹ thuật Đánh vần (Spelling)",
  "Course III: Từ vựng Theo Chủ Đề",
  "Course IV: Giao tiếp & Ngữ pháp Ứng dụng",
  "Khóa Bổ trợ: Video Học Tiếng Việt cho người Khmer",
];

const CHAPTER_SOURCE = [
  { course_no: 1, title: "Phụ âm Giọng O (Nhóm 1)", description: null, sort_order: 1 },
  { course_no: 1, title: "Phụ âm Giọng Ô và Quy tắc Biến âm", description: null, sort_order: 2 },
  { course_no: 1, title: "Phụ âm Bổ sung và Dấu Biến âm", description: null, sort_order: 3 },
  { course_no: 1, title: "Cấu trúc Từ Hai Âm tiết (Kéo vần)", description: null, sort_order: 4 },
  { course_no: 1, title: "Phụ âm Cuối và Dấu Bần Tắt", description: null, sort_order: 5 },
  { course_no: 2, title: "Giới thiệu Phụ âm Gãy chân (Phụ âm dưới)", description: null, sort_order: 1 },
  { course_no: 2, title: "Từ Chéo vần", description: null, sort_order: 2 },
  { course_no: 2, title: "Ôn tập Tổng kết Nền tảng", description: null, sort_order: 3 },
  { course_no: 3, title: "Chủ đề Đời sống Thường nhật", description: null, sort_order: 1 },
  { course_no: 3, title: "Chủ đề Gia đình và Xã hội", description: null, sort_order: 2 },
  { course_no: 3, title: "Chủ đề Đất nước, Thiên nhiên và Môi trường", description: null, sort_order: 3 },
  { course_no: 3, title: "Chủ đề Văn hóa và Truyền thống", description: null, sort_order: 4 },
  { course_no: 3, title: "Chủ đề Giáo dục và Tri thức", description: null, sort_order: 5 },
  { course_no: 4, title: "Các loại Từ - Tính từ và Danh từ", description: null, sort_order: 1 },
  { course_no: 4, title: "Các loại Từ - Động từ và Đại từ", description: null, sort_order: 2 },
  { course_no: 4, title: "Các loại Từ chức năng và Cấu trúc câu", description: null, sort_order: 3 },
  { course_no: 4, title: "Chủ đề Xã hội và Pháp luật", description: null, sort_order: 4 },
  { course_no: 5, title: "Chap 1: Phụ âm & Chân chữ", description: "Giới thiệu 33 phụ âm và hệ thống chân chữ.", sort_order: 1 },
  { course_no: 5, title: "Chap 2: Nguyên âm (Dấu)", description: "Hệ thống nguyên âm giọng O, giọng Ô và các dấu biến âm.", sort_order: 2 },
  { course_no: 6, title: "Chap 1: Đánh vần Giọng O", description: "Kỹ thuật ghép vần với các phụ âm thuộc nhóm giọng O.", sort_order: 1 },
  { course_no: 6, title: "Chap 2: Đánh vần Giọng Ô", description: "Kỹ thuật ghép vần với các phụ âm thuộc nhóm giọng Ô.", sort_order: 2 },
  { course_no: 7, title: "Chap 1: Gia đình & Xưng hô", description: "Từ vựng về thành viên gia đình và đại từ nhân xưng.", sort_order: 1 },
  { course_no: 7, title: "Chap 2: Số đếm & Thời gian", description: "Cách đếm số, đơn vị đo lường.", sort_order: 2 },
  { course_no: 7, title: "Chap 3: Cơ thể & Sức khỏe", description: "Bộ phận cơ thể và các từ vựng về bệnh tật, cảm giác.", sort_order: 3 },
  { course_no: 7, title: "Chap 4: Đời sống & Đồ vật", description: "Ẩm thực, trang phục, màu sắc và đồ dùng gia đình.", sort_order: 4 },
  { course_no: 8, title: "Chap 1: Động từ & Hành động", description: "Các động từ di chuyển, giao thông và hành động tay.", sort_order: 1 },
  { course_no: 8, title: "Chap 2: Câu Mệnh lệnh & Cấm đoán", description: "Cấu trúc câu 'Đừng', câu cầu khiến.", sort_order: 2 },
  { course_no: 8, title: "Chap 3: Tình huống Giao tiếp", description: "Mua bán, tiền bạc, giải trí và diễn đạt khả năng.", sort_order: 3 },
  { course_no: 9, title: "Ôn tập & Bổ trợ", description: "Các bài học thêm.", sort_order: 1 },
];

const VIDEO_SOURCE = [
  { course_no: 1, chapter_sort_order: 1, title: "Giới thiệu hệ thống 33 phụ âm Tiếng Khmer", description: "Tổng quan về bảng chữ cái và sự phân chia giọng O - giọng Ô.", video_url: "https://www.youtube.com/watch?v=sample1", duration_seconds: 320, sort_order: 1, is_free_preview: true },
  { course_no: 1, chapter_sort_order: 1, title: "Nhóm phụ âm Giọng O: Kor, Khor", description: "Cách viết và phát âm chuẩn hai phụ âm đầu tiên nhóm O.", video_url: "https://www.youtube.com/watch?v=sample2", duration_seconds: 415, sort_order: 2, is_free_preview: true },
  { course_no: 1, chapter_sort_order: 1, title: "Nhóm phụ âm Giọng O: Cho, Chho", description: "Nhận diện và luyện tập phát âm Cho, Chho.", video_url: "https://www.youtube.com/watch?v=sample3", duration_seconds: 390, sort_order: 3, is_free_preview: false },
  { course_no: 1, chapter_sort_order: 1, title: "Nhóm phụ âm Giọng O: Dor, Dthor", description: "Luyện tập các phụ âm uốn lưỡi nhóm O.", video_url: "https://www.youtube.com/watch?v=sample4", duration_seconds: 450, sort_order: 4, is_free_preview: false },
  { course_no: 1, chapter_sort_order: 1, title: "Nhóm phụ âm Giọng O: Tor, Thhor", description: "Phân biệt phát âm Tor và Thhor bật hơi.", video_url: "https://www.youtube.com/watch?v=sample5", duration_seconds: 380, sort_order: 5, is_free_preview: false },
  { course_no: 1, chapter_sort_order: 1, title: "Nhóm phụ âm Giọng O: Bor, Phor", description: "Nhóm phụ âm môi cơ bản.", video_url: "https://www.youtube.com/watch?v=sample6", duration_seconds: 360, sort_order: 6, is_free_preview: false },
  { course_no: 1, chapter_sort_order: 1, title: "Nhóm phụ âm Giọng O: Sor, Hor", description: "Phát âm các âm xát và âm hầu.", video_url: "https://www.youtube.com/watch?v=sample7", duration_seconds: 410, sort_order: 7, is_free_preview: false },
  { course_no: 1, chapter_sort_order: 1, title: "Nhóm phụ âm Giọng O: Lor, Or", description: "Hai phụ âm cuối cùng của nhóm O.", video_url: "https://www.youtube.com/watch?v=sample8", duration_seconds: 340, sort_order: 8, is_free_preview: false },
  { course_no: 1, chapter_sort_order: 1, title: "Luyện tập viết các phụ âm Giọng O", description: "Hướng dẫn nét bút và tỷ lệ chữ.", video_url: "https://www.youtube.com/watch?v=sample9", duration_seconds: 520, sort_order: 9, is_free_preview: false },
  { course_no: 1, chapter_sort_order: 1, title: "Ôn tập và Kiểm tra Giọng O", description: "Bài tập nhận diện âm thanh và mặt chữ.", video_url: "https://www.youtube.com/watch?v=sample10", duration_seconds: 600, sort_order: 10, is_free_preview: false },
  { course_no: 1, chapter_sort_order: 2, title: "Giới thiệu Phụ âm Giọng Ô", description: "Sự khác biệt về cao độ và âm sắc so với giọng O.", video_url: "https://www.youtube.com/watch?v=sample11", duration_seconds: 380, sort_order: 1, is_free_preview: true },
  { course_no: 1, chapter_sort_order: 2, title: "Nhóm phụ âm Giọng Ô: Ko, Kho", description: "Phát âm các âm gốc ngạc mềm.", video_url: "https://www.youtube.com/watch?v=sample12", duration_seconds: 400, sort_order: 2, is_free_preview: false },
  { course_no: 1, chapter_sort_order: 2, title: "Nhóm phụ âm Giọng Ô: Ngo", description: "Phụ âm mũi đặc biệt.", video_url: "https://www.youtube.com/watch?v=sample13", duration_seconds: 310, sort_order: 3, is_free_preview: false },
  { course_no: 1, chapter_sort_order: 2, title: "Nhóm phụ âm Giọng Ô: Nho", description: "Phát âm và luyện viết Nho.", video_url: "https://www.youtube.com/watch?v=sample14", duration_seconds: 350, sort_order: 4, is_free_preview: false },
  { course_no: 1, chapter_sort_order: 2, title: "Nhóm phụ âm Giọng Ô: Do, Dtho", description: "Phụ âm uốn lưỡi nhóm Ô.", video_url: "https://www.youtube.com/watch?v=sample15", duration_seconds: 420, sort_order: 5, is_free_preview: false },
  { course_no: 1, chapter_sort_order: 2, title: "Nhóm phụ âm Giọng Ô: No", description: "Âm mũi răng No.", video_url: "https://www.youtube.com/watch?v=sample16", duration_seconds: 300, sort_order: 6, is_free_preview: false },
  { course_no: 1, chapter_sort_order: 2, title: "Nhóm phụ âm Giọng Ô: To, Thho", description: "Các âm đầu lưỡi răng nhóm Ô.", video_url: "https://www.youtube.com/watch?v=sample17", duration_seconds: 410, sort_order: 7, is_free_preview: false },
  { course_no: 1, chapter_sort_order: 2, title: "Nhóm phụ âm Giọng Ô: Mo", description: "Âm mũi môi.", video_url: "https://www.youtube.com/watch?v=sample18", duration_seconds: 290, sort_order: 8, is_free_preview: false },
  { course_no: 1, chapter_sort_order: 2, title: "Nhóm phụ âm Giọng Ô: Yo, Ro, Lo, Vo", description: "Các phụ âm rung, tiếp cận và bên.", video_url: "https://www.youtube.com/watch?v=sample19", duration_seconds: 560, sort_order: 9, is_free_preview: false },
  { course_no: 1, chapter_sort_order: 2, title: "Quy tắc Biến âm O -> Ô", description: "Hiểu rõ cơ chế thay đổi giọng khi kết hợp các yếu tố.", video_url: "https://www.youtube.com/watch?v=sample20", duration_seconds: 480, sort_order: 10, is_free_preview: false },
];

const NORMALIZED_VIDEO_SOURCE = VIDEO_SOURCE.map((item) => ({
  ...item,
  video_url: COMMON_YOUTUBE_URL,
}));

const run = async () => {
  if (!process.env.MONGO_URI) {
    throw new Error("Thiếu MONGO_URI trong file .env");
  }

  await mongoose.connect(process.env.MONGO_URI);

  const courses = await Course.find({ title: { $in: COURSE_TITLES } }).select("_id title").lean();
  const courseIdByNo = new Map();
  COURSE_TITLES.forEach((title, index) => {
    const course = courses.find((item) => item.title === title);
    if (course) courseIdByNo.set(index + 1, course._id);
  });

  let chapterUpserts = 0;
  for (const chapter of CHAPTER_SOURCE) {
    const courseId = courseIdByNo.get(chapter.course_no);
    if (!courseId) continue;

    await Chapter.updateOne(
      { course_id: courseId, sort_order: chapter.sort_order },
      {
        $set: {
          course_id: courseId,
          title: chapter.title,
          description: chapter.description,
          sort_order: chapter.sort_order,
        },
      },
      { upsert: true }
    );
    chapterUpserts += 1;
  }

  const chapterDocs = await Chapter.find({}).select("_id course_id sort_order").lean();
  const chapterIdByCourseAndSort = new Map(
    chapterDocs.map((item) => [`${String(item.course_id)}:${item.sort_order}`, item._id])
  );

  let videoUpserts = 0;
  for (const video of NORMALIZED_VIDEO_SOURCE) {
    const courseId = courseIdByNo.get(video.course_no);
    if (!courseId) continue;

    const chapterId = chapterIdByCourseAndSort.get(`${String(courseId)}:${video.chapter_sort_order}`);
    if (!chapterId) continue;

    await Video.updateOne(
      { chapter_id: chapterId, sort_order: video.sort_order },
      {
        $set: {
          chapter_id: chapterId,
          course_id: courseId,
          title: video.title,
          description: video.description,
          video_url: video.video_url,
          duration_seconds: video.duration_seconds,
          sort_order: video.sort_order,
          is_free_preview: video.is_free_preview,
        },
      },
      { upsert: true }
    );
    videoUpserts += 1;
  }

  console.log(`Seed chapter thành công (upsert): ${chapterUpserts}`);
  console.log(`Seed video thành công (upsert): ${videoUpserts}`);
};

run()
  .then(async () => {
    await mongoose.disconnect();
    process.exit(0);
  })
  .catch(async (error) => {
    console.error("Seed learning content thất bại:", error.message);
    await mongoose.disconnect();
    process.exit(1);
  });
