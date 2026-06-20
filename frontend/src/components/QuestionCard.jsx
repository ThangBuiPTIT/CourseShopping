const QuestionCard = ({ questionText, directionLabel }) => {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-6 shadow">
      <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">{directionLabel}</p>
      <h2 className="text-center text-2xl font-bold text-slate-900">{questionText}</h2>
    </div>
  );
};

export default QuestionCard;
