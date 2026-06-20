const ResultModal = ({ open, time, score, totalPairs, onPlayAgain, onBack }) => {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-2xl">
        <h2 className="text-2xl font-bold text-slate-900">You win! 🎉</h2>
        <p className="mt-4 text-slate-600">Thời gian hoàn thành: <span className="font-semibold">{time}s</span></p>
        <p className="text-slate-600">
          Score: <span className="font-semibold">{score}</span> / {totalPairs}
        </p>

        <div className="mt-6 flex gap-3">
          <button
            type="button"
            onClick={onPlayAgain}
            className="flex-1 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
          >
            Play again
          </button>
          <button
            type="button"
            onClick={onBack}
            className="flex-1 rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100"
          >
            Back
          </button>
        </div>
      </div>
    </div>
  );
};

export default ResultModal;
