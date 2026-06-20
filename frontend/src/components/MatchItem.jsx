const MatchItem = ({ text, isSelected, isWrong, isRemoving, onClick, disabled }) => {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={`w-full rounded-xl border-2 px-4 py-3 text-left text-sm shadow transition-all duration-300
        ${isSelected ? "border-blue-500" : "border-transparent"}
        ${isWrong ? "bg-red-200" : "bg-white hover:bg-gray-100"}
        ${isRemoving ? "bg-green-200 opacity-0 scale-95" : "opacity-100 scale-100"}
        ${disabled ? "cursor-not-allowed" : "cursor-pointer active:scale-[0.98]"}`}
    >
      {text}
    </button>
  );
};

export default MatchItem;
