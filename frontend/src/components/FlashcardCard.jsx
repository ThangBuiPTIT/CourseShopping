const cardFaceBase = {
  backfaceVisibility: "hidden",
  WebkitBackfaceVisibility: "hidden",
};

const FlashcardCard = ({ term, definition, flipped, onFlip }) => {
  return (
    <button
      type="button"
      onClick={onFlip}
      className="mx-auto h-[440px] w-[280px] max-w-full rounded-xl [perspective:1000px] sm:h-[500px] sm:w-[320px]"
    >
      <div
        className="relative h-full w-full rounded-xl transition-transform duration-500"
        style={{ transformStyle: "preserve-3d", transform: flipped ? "rotateY(180deg)" : "rotateY(0deg)" }}
      >
        <div
          className="absolute inset-0 flex items-center justify-center rounded-xl bg-blue-600 p-6 text-center text-2xl font-bold text-white shadow-xl sm:text-3xl"
          style={cardFaceBase}
        >
          {term}
        </div>

        <div
          className="absolute inset-0 flex items-center justify-center rounded-xl bg-white p-6 text-center text-xl font-semibold text-slate-900 shadow-xl sm:text-2xl"
          style={{ ...cardFaceBase, transform: "rotateY(180deg)" }}
        >
          {definition}
        </div>
      </div>
    </button>
  );
};

export default FlashcardCard;
