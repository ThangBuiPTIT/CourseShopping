const AnswerOptions = ({
  mode,
  options = [],
  typingValue,
  onTypingChange,
  selectedOption,
  onSelectOption,
  disabled,
  feedback,
  correctAnswer,
  onSubmitTyping,
}) => {
  if (mode === "typing") {
    return (
      <input
        type="text"
        value={typingValue}
        onChange={(e) => onTypingChange(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter") {
            e.preventDefault();
            onSubmitTyping?.();
          }
        }}
        disabled={disabled}
        placeholder="Nhập đáp án của bạn và nhấn Enter..."
        className="w-full rounded-xl border border-slate-300 px-4 py-3 text-base outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-slate-100"
      />
    );
  }

  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
      {options.map((option) => {
        const isActive = selectedOption === option;
        const isCorrectOption = feedback && option === correctAnswer;
        const isWrongSelected = feedback?.type === "wrong" && isActive && option !== correctAnswer;

        let optionClass = "border-slate-300 bg-white text-slate-700 hover:border-blue-300 hover:bg-blue-50";

        if (isCorrectOption) {
          optionClass = "border-emerald-500 bg-emerald-50 text-emerald-700";
        } else if (isWrongSelected) {
          optionClass = "border-red-500 bg-red-50 text-red-700";
        } else if (!feedback && isActive) {
          optionClass = "border-blue-600 bg-blue-50 text-blue-700";
        }

        return (
          <button
            key={option}
            type="button"
            disabled={disabled}
            onClick={() => onSelectOption(option)}
            className={`rounded-xl border px-4 py-3 text-left text-sm font-medium transition ${optionClass} disabled:cursor-not-allowed`}
          >
            {option}
          </button>
        );
      })}
    </div>
  );
};

export default AnswerOptions;
