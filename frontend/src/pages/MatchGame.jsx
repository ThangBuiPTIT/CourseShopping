import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import GameBoard from "../components/GameBoard";
import ResultModal from "../components/ResultModal";
import { getFlashcardsByTopic, saveMatchResult } from "../services/api";

const DIFFICULTIES = {
  easy: 4,
  medium: 6,
  hard: 8,
};

const shuffle = (arr = []) => [...arr].sort(() => Math.random() - 0.5);

const MatchGame = () => {
  const navigate = useNavigate();
  const { topicId } = useParams();
  const token = localStorage.getItem("token");

  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [topicTitle, setTopicTitle] = useState("");
  const [difficulty, setDifficulty] = useState("medium");

  const [terms, setTerms] = useState([]);
  const [definitions, setDefinitions] = useState([]);
  const [selectedTerm, setSelectedTerm] = useState(null);
  const [selectedDefinition, setSelectedDefinition] = useState(null);
  const [score, setScore] = useState(0);
  const [matchedPairs, setMatchedPairs] = useState(0);
  const [time, setTime] = useState(0);

  const [allCards, setAllCards] = useState([]);
  const [totalPairs, setTotalPairs] = useState(0);
  const [gameStarted, setGameStarted] = useState(false);
  const [isChecking, setIsChecking] = useState(false);
  const [showResult, setShowResult] = useState(false);
  const [wrongPair, setWrongPair] = useState({ termId: "", definitionId: "" });
  const [removingItems, setRemovingItems] = useState({ terms: [], definitions: [] });

  const gameCompleted = useMemo(() => totalPairs > 0 && matchedPairs === totalPairs, [matchedPairs, totalPairs]);

  const buildGameData = useCallback(
    (cardsSource, level) => {
      const pairCount = Math.min(DIFFICULTIES[level], cardsSource.length);
      const picked = shuffle(cardsSource).slice(0, pairCount);

      const termList = shuffle(
        picked.map((card) => ({
          id: `term-${card._id}`,
          cardId: String(card._id),
          text: card.term,
        }))
      );

      const definitionList = shuffle(
        picked.map((card) => ({
          id: `def-${card._id}`,
          cardId: String(card._id),
          text: card.definition,
        }))
      );

      setTerms(termList);
      setDefinitions(definitionList);
      setSelectedTerm(null);
      setSelectedDefinition(null);
      setScore(0);
      setMatchedPairs(0);
      setTime(0);
      setGameStarted(true);
      setShowResult(false);
      setWrongPair({ termId: "", definitionId: "" });
      setRemovingItems({ terms: [], definitions: [] });
      setTotalPairs(pairCount);
    },
    []
  );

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
        const flashcards = data?.flashcards || [];

        setTopicTitle(data?.topic?.title || "Match Game");
        setAllCards(flashcards);

        if (flashcards.length < 4) {
          setMessage("Cần ít nhất 4 flashcard để chơi Match Game.");
          return;
        }

        buildGameData(flashcards, "medium");
      } catch (error) {
        if (error.response?.status === 401) {
          localStorage.removeItem("token");
          navigate("/login", { replace: true });
          return;
        }
        setMessage(error.response?.data?.message || "Không thể tải Match Game");
      } finally {
        setLoading(false);
      }
    };

    run();
  }, [buildGameData, navigate, token, topicId]);

  useEffect(() => {
    if (!gameStarted || gameCompleted) return;

    const timer = setInterval(() => {
      setTime((prev) => prev + 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [gameStarted, gameCompleted]);

  useEffect(() => {
    if (!selectedTerm || !selectedDefinition || isChecking) return;

    const isCorrect = selectedTerm.cardId === selectedDefinition.cardId;
    setIsChecking(true);

    if (isCorrect) {
      setScore((prev) => prev + 1);
      setMatchedPairs((prev) => prev + 1);
      setRemovingItems({ terms: [selectedTerm.id], definitions: [selectedDefinition.id] });

      const t = setTimeout(() => {
        setTerms((prev) => prev.filter((item) => item.id !== selectedTerm.id));
        setDefinitions((prev) => prev.filter((item) => item.id !== selectedDefinition.id));
        setRemovingItems({ terms: [], definitions: [] });
        setSelectedTerm(null);
        setSelectedDefinition(null);
        setIsChecking(false);
      }, 300);

      return () => clearTimeout(t);
    }

    setWrongPair({ termId: selectedTerm.id, definitionId: selectedDefinition.id });
    const wrongTimer = setTimeout(() => {
      setWrongPair({ termId: "", definitionId: "" });
      setSelectedTerm(null);
      setSelectedDefinition(null);
      setIsChecking(false);
    }, 500);

    return () => clearTimeout(wrongTimer);
  }, [selectedTerm, selectedDefinition, isChecking]);

  useEffect(() => {
    if (!gameCompleted || showResult) return;

    setShowResult(true);
    if (!token) return;

    saveMatchResult(
      {
        topicId,
        time,
        score,
        createdAt: new Date().toISOString(),
      },
      token
    ).catch(() => {
      // ignore
    });
  }, [gameCompleted, score, showResult, time, token, topicId]);

  const handleChangeDifficulty = (level) => {
    setDifficulty(level);
    if (allCards.length >= 4) {
      buildGameData(allCards, level);
    }
  };

  const handlePlayAgain = () => {
    if (allCards.length < 4) return;
    buildGameData(allCards, difficulty);
  };

  if (loading) {
    return <main className="p-8 text-center text-slate-600">Đang tải Match Game...</main>;
  }

  return (
    <main className="min-h-[calc(100vh-64px)] bg-slate-100 px-4 py-8">
      <section className="mx-auto w-full max-w-5xl rounded-xl bg-white p-5 shadow sm:p-7">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Match Game</h1>
            <p className="text-sm text-slate-500">Topic: {topicTitle}</p>
          </div>
          <div className="flex items-center gap-2 rounded-xl bg-slate-50 px-3 py-2 shadow">
            <span className="text-sm font-semibold text-slate-700">Time: {time}s</span>
            <span className="text-sm text-slate-400">|</span>
            <span className="text-sm font-semibold text-slate-700">Score: {score}</span>
          </div>
        </div>

        <div className="mb-5 flex flex-wrap gap-2">
          {Object.keys(DIFFICULTIES).map((level) => (
            <button
              key={level}
              type="button"
              onClick={() => handleChangeDifficulty(level)}
              className={`rounded-lg px-3 py-1.5 text-sm font-semibold ${
                difficulty === level ? "bg-blue-600 text-white" : "bg-slate-200 text-slate-700 hover:bg-slate-300"
              }`}
            >
              {level} ({DIFFICULTIES[level]} pairs)
            </button>
          ))}
        </div>

        {message ? (
          <p className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">{message}</p>
        ) : (
          <GameBoard
            terms={terms}
            definitions={definitions}
            selectedTerm={selectedTerm}
            selectedDefinition={selectedDefinition}
            wrongPair={wrongPair}
            removingItems={removingItems}
            disabled={isChecking}
            onSelectTerm={setSelectedTerm}
            onSelectDefinition={setSelectedDefinition}
          />
        )}
      </section>

      <ResultModal
        open={showResult}
        time={time}
        score={score}
        totalPairs={totalPairs}
        onPlayAgain={handlePlayAgain}
        onBack={() => navigate("/flash-cards")}
      />
    </main>
  );
};

export default MatchGame;
