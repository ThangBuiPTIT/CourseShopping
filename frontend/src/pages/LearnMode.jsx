import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import AnswerOptions from "../components/AnswerOptions";
import ProgressBar from "../components/ProgressBar";
import QuestionCard from "../components/QuestionCard";
import { getFlashcardsByTopic, saveLearnSession } from "../services/api";

const shuffle = (arr = []) => [...arr].sort(() => Math.random() - 0.5);

const normalize = (value = "") => String(value).trim().toLowerCase();

const buildQuestion = (card) => {
  const askTermToDefinition = Math.random() > 0.5;
  return {
    card,
    direction: askTermToDefinition ? "term_to_definition" : "definition_to_term",
  };
};

const LearnMode = () => {
  const navigate = useNavigate();
  const { topicId, learnModeType } = useParams();
  const token = localStorage.getItem("token");

  const resolvedModeFromRoute =
    learnModeType === "typing"
      ? "typing"
      : learnModeType === "multiple-choice" || learnModeType === "multiple"
      ? "multiple-choice"
      : null;

  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  const [cards, setCards] = useState([]);
  const [topicTitle, setTopicTitle] = useState("");
  const [mode, setMode] = useState(resolvedModeFromRoute || "multiple-choice");

  const [queue, setQueue] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [currentCard, setCurrentCard] = useState(null);
  const [correctCount, setCorrectCount] = useState(0);
  const [wrongCards, setWrongCards] = useState([]);
  const [masteredMap, setMasteredMap] = useState({});

  const [selectedOption, setSelectedOption] = useState("");
  const [typingValue, setTypingValue] = useState("");
  const [feedback, setFeedback] = useState(null);
  const [sessionCompleted, setSessionCompleted] = useState(false);
  const [savingResult, setSavingResult] = useState(false);
  const [savedResult, setSavedResult] = useState(false);

  useEffect(() => {
    if (resolvedModeFromRoute) {
      setMode(resolvedModeFromRoute);
    }
  }, [resolvedModeFromRoute]);

  useEffect(() => {
    if (!token) {
      navigate("/login", { replace: true });
      return;
    }

    const run = async () => {
      try {
        setLoading(true);
        setMessage("");
        const data = await getFlashcardsByTopic(topicId, token);
        const topicCards = data?.flashcards || [];
        const shuffled = shuffle(topicCards);

        setTopicTitle(data?.topic?.title || "Learn Mode");
        setCards(shuffled);
        setQueue(shuffled.map((card) => buildQuestion(card)));
        setCurrentIndex(0);
        setCorrectCount(0);
        setWrongCards([]);
        setMasteredMap({});
        setSavedResult(false);
      } catch (error) {
        if (error.response?.status === 401) {
          localStorage.removeItem("token");
          navigate("/login", { replace: true });
          return;
        }
        setMessage(error.response?.data?.message || "Không thể tải Learn Mode");
      } finally {
        setLoading(false);
      }
    };

    run();
  }, [navigate, token, topicId]);

  useEffect(() => {
    if (!queue.length || currentIndex >= queue.length) {
      if (!loading && cards.length > 0) {
        setCurrentCard(null);
        setSessionCompleted(true);
      }
      return;
    }

    setSessionCompleted(false);
    setCurrentCard(queue[currentIndex]);
    setFeedback(null);
    setSelectedOption("");
    setTypingValue("");
  }, [queue, currentIndex, loading, cards.length]);

  const optionList = useMemo(() => {
    if (!currentCard || mode !== "multiple-choice") return [];

    const correctAnswer =
      currentCard.direction === "term_to_definition" ? currentCard.card.definition : currentCard.card.term;

    const wrongPool = cards
      .filter((item) => String(item._id) !== String(currentCard.card._id))
      .map((item) => (currentCard.direction === "term_to_definition" ? item.definition : item.term))
      .filter((item) => item && normalize(item) !== normalize(correctAnswer));

    const wrongOptions = shuffle([...new Set(wrongPool)]).slice(0, 3);
    return shuffle([correctAnswer, ...wrongOptions]);
  }, [cards, currentCard, mode]);

  const getAnswerAndQuestion = () => {
    if (!currentCard) return { questionText: "", correctAnswer: "", directionLabel: "" };

    if (currentCard.direction === "term_to_definition") {
      return {
        questionText: currentCard.card.term,
        correctAnswer: currentCard.card.definition,
        directionLabel: "TERM → Chọn/Nhập nghĩa đúng",
      };
    }

    return {
      questionText: currentCard.card.definition,
      correctAnswer: currentCard.card.term,
      directionLabel: "DEFINITION → Chọn/Nhập TERM đúng",
    };
  };

  const { questionText, correctAnswer, directionLabel } = getAnswerAndQuestion();

  const checkAnswer = (providedAnswer) => {
    if (!currentCard || feedback) return;

    const userAnswer = providedAnswer ?? (mode === "typing" ? typingValue : selectedOption);
    if (!String(userAnswer).trim()) return;

    const isCorrect = normalize(userAnswer) === normalize(correctAnswer);
    const cardId = String(currentCard.card._id);
    const cardToRepeat = currentCard.card;

    setSelectedOption(mode === "multiple-choice" ? String(userAnswer) : "");

    if (isCorrect) {
      if (!masteredMap[cardId]) {
        setMasteredMap((prev) => ({ ...prev, [cardId]: true }));
        setCorrectCount((prev) => prev + 1);
      }
      setWrongCards((prev) => prev.filter((item) => String(item._id) !== cardId));
      setFeedback({ type: "correct", text: "Chính xác!" });

      setTimeout(() => {
        setCurrentIndex((prev) => prev + 1);
      }, 2000);
      return;
    }

    setWrongCards((prev) => (prev.some((item) => String(item._id) === cardId) ? prev : [...prev, cardToRepeat]));

    setFeedback({ type: "wrong", text: `Sai rồi. Đáp án đúng: ${correctAnswer}` });

    setTimeout(() => {
      setQueue((prev) => [...prev, buildQuestion(cardToRepeat)]);
      setCurrentIndex((prev) => prev + 1);
    }, 2000);
  };

  const handleSelectOption = (option) => {
    if (feedback) return;
    setSelectedOption(option);
    checkAnswer(option);
  };

  useEffect(() => {
    if (!sessionCompleted || savedResult || correctCount < cards.length || !cards.length) return;

    const run = async () => {
      try {
        setSavingResult(true);
        await saveLearnSession(
          {
            topicId,
            correctCount,
            total: cards.length,
            completedAt: new Date().toISOString(),
          },
          token
        );
      } catch (_error) {
        // ignore save fail
      } finally {
        setSavingResult(false);
        setSavedResult(true);
      }
    };

    run();
  }, [sessionCompleted, savedResult, correctCount, cards.length, topicId, token]);

  if (loading) {
    return <main className="p-8 text-center text-slate-600">Đang tải Learn Mode...</main>;
  }

  if (message) {
    return <main className="p-8 text-center text-red-600">{message}</main>;
  }

  if (!cards.length) {
    return <main className="p-8 text-center text-slate-600">Topic này chưa có flashcard để học.</main>;
  }

  if (sessionCompleted || !currentCard) {
    return (
      <main className="flex min-h-[calc(100vh-64px)] items-center justify-center bg-slate-100 p-4">
        <div className="w-full max-w-xl rounded-xl border border-slate-200 bg-white p-8 text-center shadow">
          <h1 className="text-2xl font-bold text-slate-900">Hoàn thành Learn Mode 🎉</h1>
          <p className="mt-3 text-slate-600">
            Topic: <span className="font-semibold">{topicTitle}</span>
          </p>
          <p className="mt-1 text-slate-600">
            Kết quả: <span className="font-semibold text-emerald-600">{correctCount}</span> / {cards.length}
          </p>
          {savingResult && <p className="mt-2 text-sm text-slate-500">Đang lưu kết quả...</p>}
          <button
            onClick={() => navigate("/flash-cards")}
            className="mt-6 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
          >
            Quay lại Flashcards
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className="flex min-h-[calc(100vh-64px)] items-center justify-center bg-slate-100 px-4 py-8">
      <section className="w-full max-w-3xl rounded-xl border border-slate-200 bg-white p-5 shadow sm:p-7">
        <h1 className="mb-4 text-center text-2xl font-bold text-slate-900">Learn Mode - {topicTitle}</h1>

        <ProgressBar current={correctCount} total={cards.length} />

        {!resolvedModeFromRoute && (
          <div className="mt-5 flex items-center justify-center gap-2">
            <button
              onClick={() => setMode("multiple-choice")}
              className={`rounded-lg px-3 py-1.5 text-sm font-medium ${
                mode === "multiple-choice" ? "bg-blue-600 text-white" : "bg-slate-200 text-slate-700"
              }`}
            >
              Multiple Choice
            </button>
            <button
              onClick={() => setMode("typing")}
              className={`rounded-lg px-3 py-1.5 text-sm font-medium ${
                mode === "typing" ? "bg-blue-600 text-white" : "bg-slate-200 text-slate-700"
              }`}
            >
              Typing
            </button>
          </div>
        )}

        <div className="mt-5">
          <QuestionCard questionText={questionText} directionLabel={directionLabel} />
        </div>

        <div className="mt-4">
          <AnswerOptions
            mode={mode}
            options={optionList}
            typingValue={typingValue}
            onTypingChange={setTypingValue}
            selectedOption={selectedOption}
            onSelectOption={handleSelectOption}
            disabled={Boolean(feedback)}
            feedback={feedback}
            correctAnswer={correctAnswer}
            onSubmitTyping={checkAnswer}
          />
        </div>

        {feedback && (
          <div
            className={`mt-4 rounded-xl px-4 py-3 text-sm font-semibold ${
              feedback.type === "correct" ? "bg-emerald-50 text-emerald-700" : "bg-red-50 text-red-700"
            }`}
          >
            {feedback.text}
          </div>
        )}

        {wrongCards.length > 0 && (
          <p className="mt-3 text-right text-xs text-slate-500">Từ sai cần ôn lại: {wrongCards.length}</p>
        )}

        {mode === "typing" && !feedback && (
          <p className="mt-3 text-right text-xs text-slate-500">Nhấn Enter để chấm đáp án</p>
        )}
      </section>
    </main>
  );
};

export default LearnMode;
