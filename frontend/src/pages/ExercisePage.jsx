import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import ParagraphList from "../components/ParagraphList";
import SummaryList from "../components/SummaryList";
import { getExerciseById, submitExercise } from "../services/api";

const ExercisePage = () => {
  const navigate = useNavigate();
  const { exerciseId } = useParams();

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [exercise, setExercise] = useState(null);
  const [paragraphs, setParagraphs] = useState([]);
  const [summaries, setSummaries] = useState([]);
  const [selectedAnswers, setSelectedAnswers] = useState({});
  const [result, setResult] = useState(null);

  const token = localStorage.getItem("token");

  useEffect(() => {
    if (!token) {
      navigate("/login", { replace: true });
      return;
    }

    let isUnmounted = false;

    const fetchExercise = async () => {
      try {
        setLoading(true);
        setError("");

        const data = await getExerciseById(exerciseId, token);
        if (isUnmounted) return;

        setExercise(data.exercise);
        setParagraphs(data.paragraphs || []);
        setSummaries(data.summaries || []);
      } catch (err) {
        if (err.response?.status === 401) {
          localStorage.removeItem("token");
          navigate("/login", { replace: true });
          return;
        }
        if (!isUnmounted) {
          setError(err.response?.data?.message || "Không thể tải bài tập");
        }
      } finally {
        if (!isUnmounted) {
          setLoading(false);
        }
      }
    };

    fetchExercise();

    return () => {
      isUnmounted = true;
    };
  }, [exerciseId, navigate, token]);

  const handleSelectSummary = (paragraphId, summaryId) => {
    setSelectedAnswers((prev) => ({
      ...prev,
      [paragraphId]: summaryId,
    }));
  };

  const handleSubmit = async () => {
    if (!token) {
      navigate("/login", { replace: true });
      return;
    }

    const answers = Object.entries(selectedAnswers)
      .filter(([, summaryId]) => Boolean(summaryId))
      .map(([paragraphId, summaryId]) => ({ paragraphId, summaryId }));

    try {
      setSubmitting(true);
      setError("");
      const data = await submitExercise(exerciseId, answers, token);
      setResult(data);
    } catch (err) {
      if (err.response?.status === 401) {
        localStorage.removeItem("token");
        navigate("/login", { replace: true });
        return;
      }
      setError(err.response?.data?.message || "Không thể nộp bài");
    } finally {
      setSubmitting(false);
    }
  };

  const resultByParagraph = useMemo(() => {
    if (!result?.answers) return {};
    return result.answers.reduce((acc, item) => {
      acc[String(item.paragraphId)] = item;
      return acc;
    }, {});
  }, [result]);

  if (loading) {
    return <main className="p-8 text-center text-slate-600">Đang tải bài tập...</main>;
  }

  return (
    <main className="min-h-[calc(100vh-64px)] bg-slate-100 px-4 py-8 sm:px-6">
      <section className="mx-auto w-full max-w-6xl rounded-2xl bg-white p-5 shadow-lg sm:p-7">
        <header className="mb-6 border-b border-slate-200 pb-4">
          <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">{exercise?.title || "IELTS Matching Exercise"}</h1>
          <p className="mt-2 text-sm text-slate-600">{exercise?.instruction || "Match each paragraph to the correct summary."}</p>
        </header>

        {error && <p className="mb-4 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          <div>
            <h2 className="mb-3 text-sm font-bold uppercase tracking-wide text-slate-500">Paragraphs</h2>
            <ParagraphList
              paragraphs={paragraphs}
              summaries={summaries}
              selectedAnswers={selectedAnswers}
              onSelectSummary={handleSelectSummary}
              resultByParagraph={resultByParagraph}
              submitted={Boolean(result)}
            />
          </div>

          <div>
            <h2 className="mb-3 text-sm font-bold uppercase tracking-wide text-slate-500">Summaries</h2>
            <SummaryList summaries={summaries} />
          </div>
        </div>

        <div className="mt-6 flex flex-wrap items-center gap-3">
          <button
            onClick={handleSubmit}
            disabled={submitting || Boolean(result)}
            className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {submitting ? "Đang nộp..." : result ? "Đã nộp bài" : "Nộp bài"}
          </button>

          {result && (
            <p className="rounded-lg bg-emerald-50 px-4 py-2 text-sm font-semibold text-emerald-700">
              Điểm số: {result.score}/{result.total}
            </p>
          )}
        </div>
      </section>
    </main>
  );
};

export default ExercisePage;