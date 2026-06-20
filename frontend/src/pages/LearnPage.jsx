import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import Sidebar from "../components/Sidebar";
import VideoPlayer from "../components/VideoPlayer";
import { getLearnByCourse, getVideoDetail, updateLearningProgress } from "../services/api";

const flattenVideos = (chapters = []) =>
  chapters.flatMap((chapter) => (chapter.videos || []).map((video) => ({ ...video, chapterTitle: chapter.title })));

const LearnPage = () => {
  const navigate = useNavigate();
  const { courseId, videoId } = useParams();

  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [course, setCourse] = useState(null);
  const [chapters, setChapters] = useState([]);
  const [video, setVideo] = useState(null);
  const [isVideoCompleted, setIsVideoCompleted] = useState(false);

  const token = localStorage.getItem("token");

  useEffect(() => {
    if (!token) {
      navigate("/login", { replace: true });
      return;
    }

    const fetchLearningData = async () => {
      try {
        setLoading(true);
        setMessage("");

        const [learnData, videoData] = await Promise.all([
          getLearnByCourse(courseId, token),
          getVideoDetail(videoId, token),
        ]);

        setCourse(learnData.course);
        setChapters(learnData.chapters || []);
        setVideo(videoData);
      } catch (error) {
        if (error.response?.status === 401) {
          localStorage.removeItem("token");
          navigate("/login", { replace: true });
          return;
        }

        setMessage(error.response?.data?.message || "Không thể tải trang học");
      } finally {
        setLoading(false);
      }
    };

    fetchLearningData();
  }, [courseId, videoId, navigate, token]);

  useEffect(() => {
    setIsVideoCompleted(false);
  }, [videoId]);

  const allVideos = useMemo(() => flattenVideos(chapters), [chapters]);
  const currentIndex = useMemo(
    () => allVideos.findIndex((item) => String(item._id) === String(videoId)),
    [allVideos, videoId]
  );

  const prevVideo = currentIndex > 0 ? allVideos[currentIndex - 1] : null;
  const nextVideo = currentIndex >= 0 && currentIndex < allVideos.length - 1 ? allVideos[currentIndex + 1] : null;

  const currentChapter = useMemo(
    () => chapters.find((chapter) => String(chapter._id) === String(video?.chapter_id)) || null,
    [chapters, video]
  );

  const chapterExercises = currentChapter?.exercises || [];

  const goToVideo = (targetVideoId) => {
    navigate(`/learn/${courseId}/${targetVideoId}`);
  };

  const handleEnded = async () => {
    try {
      if (!token || !videoId) return;
      await updateLearningProgress(courseId, videoId, token);
    } catch (_error) {
      // silent fail
    } finally {
      setIsVideoCompleted(true);
    }
  };

  if (loading) {
    return <main className="p-8 text-center text-slate-600">Đang tải trang học...</main>;
  }

  if (message) {
    return <main className="p-8 text-center text-red-600">{message}</main>;
  }

  return (
    <main className="min-h-[calc(100vh-64px)] bg-slate-100 p-4 sm:p-6">
      <div className="mx-auto grid w-full max-w-[1400px] grid-cols-1 gap-6 lg:grid-cols-[7fr_3fr]">
        <section className="space-y-4 rounded-xl bg-white p-4 shadow-sm sm:p-5">
          <VideoPlayer video={video} onEnded={handleEnded} />

          <div>
            <p className="text-xs uppercase tracking-wide text-slate-500">{course?.title}</p>
            <h1 className="mt-1 text-2xl font-bold text-slate-900">{video?.title}</h1>
            {video?.description && <p className="mt-2 text-sm text-slate-600">{video.description}</p>}
          </div>

          <div className="flex flex-wrap gap-3 pt-2">
            <button
              onClick={() => prevVideo && goToVideo(prevVideo._id)}
              disabled={!prevVideo}
              className="rounded-md border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Bài trước
            </button>

            <button
              onClick={() => nextVideo && goToVideo(nextVideo._id)}
              disabled={!nextVideo}
              className="rounded-md bg-blue-600 px-4 py-2 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50"
            >
              Bài tiếp theo
            </button>
          </div>

          <section className="rounded-xl border border-slate-200 bg-slate-50 p-4">
            <h2 className="text-base font-bold text-slate-900">Phần thực hành</h2>

            {!isVideoCompleted ? (
              <p className="mt-2 text-sm text-slate-600">
                Hãy xem xong video và bấm <span className="font-semibold">“Đánh dấu đã xem xong”</span> để mở phần thực hành.
              </p>
            ) : chapterExercises.length === 0 ? (
              <p className="mt-2 text-sm text-slate-600">Chương này hiện chưa có bài tập thực hành.</p>
            ) : (
              <div className="mt-3 space-y-2">
                {chapterExercises.map((exercise, index) => (
                  <div
                    key={exercise._id}
                    className="flex flex-col items-start justify-between gap-3 rounded-lg border border-slate-200 bg-white p-3 sm:flex-row sm:items-center"
                  >
                    <div>
                      <p className="text-sm font-semibold text-slate-800">
                        Bài thực hành {index + 1}: {exercise.title}
                      </p>
                      {exercise.instruction && <p className="text-xs text-slate-500">{exercise.instruction}</p>}
                    </div>
                    <button
                      onClick={() => navigate(`/exercises/${exercise._id}`)}
                      className="rounded-md bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700"
                    >
                      Làm bài tập
                    </button>
                  </div>
                ))}
              </div>
            )}
          </section>
        </section>

        <Sidebar chapters={chapters} activeVideoId={videoId} onSelectVideo={goToVideo} />
      </div>

    </main>
  );
};

export default LearnPage;
