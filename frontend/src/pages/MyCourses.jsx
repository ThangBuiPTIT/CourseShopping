import { useEffect, useMemo, useState } from "react";
import CourseCard from "../components/CourseCard";
import { getMyCourses } from "../services/api";

const levels = ["Trung cấp", "Nâng cao", "Mọi cấp độ"];

const enrichCourses = (courses) =>
  courses.map((course, index) => ({
    ...course,
    _id: course.course_id,
    category: "Đã đăng ký",
    instructor: ["Trần Thu Hà", "Nguyễn An Khoa", "Đỗ Thái Mai", "Lê Văn Đức"][index % 4],
    level: levels[index % levels.length],
    rating: Number((4.7 + (index % 3) * 0.1).toFixed(1)),
    reviews: 620 + index * 130,
    students: 1900 + index * 300,
    durationWeeks: 6 + (index % 6),
    displayPrice: course.price,
    originalPrice: Math.round((course.price || 599000) * 1.25),
  }));

const MyCourses = ({ onRequireLogin, onOpenCourse }) => {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      onRequireLogin();
      return;
    }

    const fetchMyCourses = async () => {
      try {
        const data = await getMyCourses(token);
        setCourses(data);
      } catch (error) {
        setMessage(error.response?.data?.message || "Không thể tải khóa học của tôi");
        if (error.response?.status === 401) {
          onRequireLogin();
        }
      } finally {
        setLoading(false);
      }
    };

    fetchMyCourses();
  }, [onRequireLogin]);

  const displayCourses = useMemo(() => enrichCourses(courses), [courses]);

  return (
    <main className="min-h-[calc(100vh-64px)] bg-[#f3f4f6] text-slate-900">
      <section className="mx-auto w-full max-w-[1320px] px-4 py-10 sm:px-6">
        <div className="mb-6">
          <h1 className="text-4xl font-semibold tracking-tight">Khóa học của tôi</h1>
          <p className="mt-1 text-sm text-slate-500">Bạn đã đăng ký {displayCourses.length} khóa học</p>
        </div>

        {message && (
          <div className="mb-6 rounded-md border border-blue-200 bg-blue-50 px-4 py-3 text-sm font-medium text-blue-700">
            {message}
          </div>
        )}

        {loading ? (
          <div className="rounded-md bg-white p-8 text-center text-slate-600 shadow-sm">Đang tải khóa học...</div>
        ) : displayCourses.length === 0 ? (
          <div className="rounded-md bg-white p-8 text-center text-slate-600 shadow-sm">Bạn chưa đăng ký khóa học nào</div>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {displayCourses.map((course) => (
              <CourseCard
                key={course._id}
                course={course}
                onAction={() => onOpenCourse(course._id)}
                mode="my-course"
              />
            ))}
          </div>
        )}
      </section>
    </main>
  );
};

export default MyCourses;