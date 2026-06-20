import MatchItem from "./MatchItem";

const GameBoard = ({
  terms,
  definitions,
  selectedTerm,
  selectedDefinition,
  wrongPair,
  removingItems,
  disabled,
  onSelectTerm,
  onSelectDefinition,
}) => {
  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
      <div className="rounded-xl bg-slate-50 p-4 shadow">
        <h3 className="mb-3 text-sm font-bold text-slate-700">Terms</h3>
        <div className="space-y-2">
          {terms.map((item) => (
            <MatchItem
              key={item.id}
              text={item.text}
              isSelected={selectedTerm?.id === item.id}
              isWrong={wrongPair.termId === item.id}
              isRemoving={removingItems.terms.includes(item.id)}
              disabled={disabled}
              onClick={() => onSelectTerm(item)}
            />
          ))}
        </div>
      </div>

      <div className="rounded-xl bg-slate-50 p-4 shadow">
        <h3 className="mb-3 text-sm font-bold text-slate-700">Definitions</h3>
        <div className="space-y-2">
          {definitions.map((item) => (
            <MatchItem
              key={item.id}
              text={item.text}
              isSelected={selectedDefinition?.id === item.id}
              isWrong={wrongPair.definitionId === item.id}
              isRemoving={removingItems.definitions.includes(item.id)}
              disabled={disabled}
              onClick={() => onSelectDefinition(item)}
            />
          ))}
        </div>
      </div>
    </div>
  );
};

export default GameBoard;
