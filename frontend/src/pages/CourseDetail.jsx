import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getCourseLearningContent } from "../services/api";

const formatDuration = (seconds = 0) => {
  const total = Number(seconds) || 0;
  const mins = Math.floor(total / 60);
  const secs = total % 60;
  return `${mins}:${String(secs).padStart(2, "0")}`;
};

const CourseDetail = ({ courseId }) => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [course, setCourse] = useState(null);
  const [chapters, setChapters] = useState([]);

  useEffect(() => {
    const fetchContent = async () => {
      try {
        setLoading(true);
        setMessage("");
        const data = await getCourseLearningContent(courseId);
        setCourse(data.course);
        setChapters(data.chapters || []);
      } catch (error) {
        setMessage(error.response?.data?.message || "Không thể tải nội dung khóa học");
      } finally {
        setLoading(false);
      }
    };

    if (courseId) {
      fetchContent();
    }
  }, [courseId]);

  const totalLessons = useMemo(() => chapters.reduce((sum, chapter) => sum + (chapter.lessons?.length || 0), 0), [chapters]);
  const firstLessonId = useMemo(() => {
    for (const chapter of chapters) {
      if (chapter.lessons?.length) return chapter.lessons[0]._id;
    }
    return null;
  }, [chapters]);

  return (
    <main className="min-h-[calc(100vh-64px)] bg-[#f3f4f6] px-4 py-8 sm:px-6">
      <div className="mx-auto w-full max-w-[1320px]">
        {loading ? (
          <div className="rounded-xl bg-white p-8 text-center text-slate-600 shadow-sm">Đang tải nội dung khóa học...</div>
        ) : message ? (
          <div className="rounded-xl border border-red-200 bg-red-50 p-6 text-red-700">{message}</div>
        ) : (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,7fr)_minmax(320px,3fr)]">
            <section className="space-y-4 rounded-xl bg-white p-5 shadow-sm">
              <h1 className="text-2xl font-bold text-slate-900">{course?.title}</h1>
              <p className="text-sm text-slate-600">{course?.description}</p>
              <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 text-sm text-slate-700">
                Tổng cộng <span className="font-semibold">{chapters.length}</span> chương - <span className="font-semibold">{totalLessons}</span> bài học
              </div>
              <div>
                <div className="flex flex-wrap gap-2">
                  <button
                    onClick={() => firstLessonId && navigate(`/learn/${courseId}/${firstLessonId}`)}
                    disabled={!firstLessonId}
                    className="rounded-md bg-blue-600 px-4 py-2 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    Học ngay
                  </button>
                  <button
                    onClick={() => navigate(`/chat/${courseId}`)}
                    className="rounded-md bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700"
                  >
                    Vào chat khóa học
                  </button>
                </div>
              </div>

              {chapters.length === 0 ? (
                <div className="rounded-lg border border-slate-200 p-6 text-center text-slate-500">Khóa học chưa có chapter/video.</div>
              ) : (
                <div className="space-y-3">
                  {chapters.map((chapter, chapterIndex) => (
                    <article key={chapter._id} className="rounded-lg border border-slate-200">
                      <div className="border-b border-slate-100 bg-slate-50 px-4 py-3">
                        <h2 className="font-semibold text-slate-900">
                          Chương {chapterIndex + 1}: {chapter.title}
                        </h2>
                        {chapter.description && <p className="mt-1 text-sm text-slate-600">{chapter.description}</p>}
                      </div>
                      <ul className="divide-y divide-slate-100">
                        {(chapter.lessons || []).map((lesson, lessonIndex) => (
                          <li key={lesson._id} className="flex items-center justify-between gap-3 px-4 py-3">
                            <div>
                              <p className="text-sm font-medium text-slate-800">
                                Bài {lessonIndex + 1}: {lesson.title}
                              </p>
                              {lesson.description && <p className="text-xs text-slate-500">{lesson.description}</p>}
                            </div>
                            <div className="text-right text-xs text-slate-500">
                              <p>{formatDuration(lesson.duration_seconds)}</p>
                              {lesson.is_free_preview && <p className="font-semibold text-blue-600">Preview</p>}
                              <button
                                onClick={() => navigate(`/learn/${courseId}/${lesson._id}`)}
                                className="mt-1 rounded bg-slate-100 px-2 py-1 text-[11px] font-medium text-slate-700 hover:bg-slate-200"
                              >
                                Xem bài
                              </button>
                            </div>
                          </li>
                        ))}
                      </ul>
                    </article>
                  ))}
                </div>
              )}
            </section>

            <aside className="rounded-xl bg-white p-4 shadow-sm">
              {course?.thumbnail_url && (
                <img src={course.thumbnail_url} alt={course.title} className="h-48 w-full rounded-lg object-cover" />
              )}
              <div className="mt-4 space-y-2 text-sm text-slate-700">
                <p>
                  Giá khóa học: <span className="font-semibold">{Number(course?.price || 0).toLocaleString("vi-VN")}đ</span>
                </p>
                <p>
                  ID khóa học: <span className="font-mono text-xs">{courseId}</span>
                </p>
              </div>
            </aside>
          </div>
        )}
      </div>
    </main>
  );
};

export default CourseDetail;
