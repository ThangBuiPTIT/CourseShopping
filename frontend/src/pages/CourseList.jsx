import { useEffect, useMemo, useState } from "react";
import CourseCard from "../components/CourseCard";
import { getCourses } from "../services/api";

const categories = ["Tất cả", "Giao tiếp", "Doanh nghiệp", "IELTS", "TOEIC", "Phát âm", "Ngữ pháp", "Từ vựng"];

const stats = [
  { value: "50.000+", label: "Học viên" },
  { value: "200+", label: "Khóa học" },
  { value: "100+", label: "Giảng viên" },
  { value: "95%", label: "Tỷ lệ hài lòng" },
];

const levels = ["Trung cấp", "Nâng cao", "Mọi cấp độ"];
const teachers = ["Trần Thu Hà", "Nguyễn An Khoa", "Đỗ Thái Mai", "Lê Văn Đức", "Bùi Thị Hương", "Hoàng Vân Luân"];
const backupPrices = [599000, 699000, 799000, 899000, 999000, 1199000, 1299000, 1599000];

const buildDisplayCourses = (courses) =>
  courses.map((course, index) => {
    const mainPrice = course.price && course.price > 0 ? course.price : backupPrices[index % backupPrices.length];
    return {
      ...course,
      category: categories[(index % (categories.length - 1)) + 1],
      level: levels[index % levels.length],
      instructor: teachers[index % teachers.length],
      rating: Number((4.6 + (index % 4) * 0.1).toFixed(1)),
      reviews: 800 + index * 287,
      students: 2500 + index * 420,
      durationWeeks: 6 + (index % 9),
      displayPrice: mainPrice,
      originalPrice: Math.round(mainPrice * 1.35),
    };
  });

const CourseList = ({ onRequireLogin, onCheckout }) => {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [activeCategory, setActiveCategory] = useState("Tất cả");

  useEffect(() => {
    const fetchCourses = async () => {
      try {
        const data = await getCourses();
        setCourses(data);
      } catch (error) {
        setMessage(error.response?.data?.message || "Không thể tải danh sách khóa học");
      } finally {
        setLoading(false);
      }
    };

    fetchCourses();
  }, []);

  const handleEnroll = async (course) => {
    const token = localStorage.getItem("token");
    if (!token) {
      setMessage("Bạn cần đăng nhập để đăng ký khóa học");
      onRequireLogin();
      return;
    }

    setMessage("");
    onCheckout(course._id);
  };

  const displayCourses = useMemo(() => {
    const mapped = buildDisplayCourses(courses);
    return mapped.filter((course) => activeCategory === "Tất cả" || course.category === activeCategory);
  }, [courses, activeCategory]);

  return (
    <main className="min-h-[calc(100vh-64px)] bg-[#f3f4f6] text-slate-900">
      <section className="bg-gradient-to-r from-[#0b4ded] to-[#1f45c9] text-white">
        <div className="mx-auto grid w-full max-w-[1320px] grid-cols-1 items-center gap-10 px-4 py-12 sm:px-6 lg:grid-cols-2 lg:py-16">
          <div className="max-w-xl">
            <h1 className="text-4xl font-bold leading-tight lg:text-5xl">Học tiếng Anh online cùng giảng viên hàng đầu</h1>
            <p className="mt-4 text-sm leading-7 text-blue-100 lg:text-base">
              Nâng cao kỹ năng tiếng Anh của bạn với các khóa học chất lượng cao, phương pháp giảng dạy hiện đại và lộ
              trình học tập cá nhân hóa.
            </p>
          </div>
          <div className="mx-auto w-full max-w-[560px] overflow-hidden rounded-lg shadow-2xl">
            <img
              src="https://images.unsplash.com/photo-1513258496099-48168024aec0?auto=format&fit=crop&w=1200&q=80"
              alt="Học tiếng Anh"
              className="h-[430px] w-full object-cover"
            />
          </div>
        </div>
      </section>

      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto grid w-full max-w-[1320px] grid-cols-2 gap-6 px-4 py-8 sm:px-6 md:grid-cols-4">
          {stats.map((item) => (
            <div key={item.label} className="text-center">
              <p className="text-3xl font-semibold text-slate-900">{item.value}</p>
              <p className="mt-1 text-sm text-slate-500">{item.label}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex w-full max-w-[1320px] flex-wrap gap-2 px-4 py-3 sm:px-6">
          {categories.map((category) => (
            <button
              key={category}
              onClick={() => setActiveCategory(category)}
              className={`rounded border px-3 py-1.5 text-xs font-medium transition ${
                activeCategory === category
                  ? "border-blue-600 bg-blue-600 text-white"
                  : "border-slate-200 bg-white text-slate-600 hover:border-blue-400 hover:text-blue-600"
              }`}
            >
              {category}
            </button>
          ))}
        </div>
      </section>

      <section className="mx-auto w-full max-w-[1320px] px-4 py-10 sm:px-6">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-4xl font-semibold tracking-tight">Khóa học phổ biến</h2>
            <p className="mt-1 text-sm text-slate-500">Tìm thấy {displayCourses.length} khóa học</p>
          </div>
          <button className="rounded-md border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-600">
            Phổ biến nhất
          </button>
        </div>

        <input
          type="text"
          placeholder="Tìm kiếm khóa học theo tên hoặc giảng viên..."
          className="mb-6 h-11 w-full rounded-md border border-slate-200 bg-slate-100 px-4 text-sm focus:border-blue-400 focus:bg-white focus:outline-none"
        />

        {message && (
          <div className="mb-6 rounded-md border border-blue-200 bg-blue-50 px-4 py-3 text-sm font-medium text-blue-700">
            {message}
          </div>
        )}

        {loading ? (
          <div className="rounded-md bg-white p-8 text-center text-slate-600 shadow-sm">Đang tải khóa học...</div>
        ) : displayCourses.length === 0 ? (
          <div className="rounded-md bg-white p-8 text-center text-slate-600 shadow-sm">Chưa có khóa học nào</div>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {displayCourses.map((course) => (
              <CourseCard
                key={course._id}
                course={course}
                onAction={handleEnroll}
                mode="checkout"
              />
            ))}
          </div>
        )}
      </section>

      <footer className="mt-10 bg-white">
        <div className="h-10 bg-blue-700" />
        <div className="mx-auto grid w-full max-w-[1320px] grid-cols-1 gap-10 px-4 py-14 sm:px-6 md:grid-cols-4">
          <div>
            <div className="mb-4 flex items-center gap-2 text-sm font-semibold">
              <span className="flex h-6 w-6 items-center justify-center rounded bg-blue-600 text-white">▣</span>
              EnglishMastery
            </div>
            <p className="text-sm text-slate-500">Nền tảng học tiếng Anh trực tuyến hàng đầu Việt Nam</p>
          </div>

          <div>
            <h3 className="mb-3 text-sm font-semibold">Về chúng tôi</h3>
            <ul className="space-y-2 text-sm text-slate-500">
              <li>Giới thiệu</li>
              <li>Giảng viên</li>
              <li>Đối tác</li>
            </ul>
          </div>

          <div>
            <h3 className="mb-3 text-sm font-semibold">Hỗ trợ</h3>
            <ul className="space-y-2 text-sm text-slate-500">
              <li>Trung tâm hỗ trợ</li>
              <li>Liên hệ</li>
              <li>FAQ</li>
            </ul>
          </div>

          <div>
            <h3 className="mb-3 text-sm font-semibold">Pháp lý</h3>
            <ul className="space-y-2 text-sm text-slate-500">
              <li>Điều khoản</li>
              <li>Bảo mật</li>
              <li>Cookie</li>
            </ul>
          </div>
        </div>
        <p className="border-t border-slate-100 py-4 text-center text-xs text-slate-400">© 2026 EnglishMastery. All rights reserved.</p>
      </footer>
    </main>
  );
};

export default CourseList;