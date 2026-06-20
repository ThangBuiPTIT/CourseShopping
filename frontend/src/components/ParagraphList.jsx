const letterFromIndex = (index) => String.fromCharCode(65 + index);

const ParagraphList = ({ paragraphs, summaries, selectedAnswers, onSelectSummary, resultByParagraph, submitted }) => {
  return (
    <div className="space-y-3">
      {paragraphs.map((paragraph, index) => {
        const paragraphId = String(paragraph._id);
        const result = resultByParagraph[paragraphId];
        const rowClass = !submitted ? "bg-white" : result?.isCorrect ? "bg-green-100" : "bg-red-100";

        return (
          <article key={paragraphId} className={`rounded-xl border border-slate-200 p-4 transition hover:shadow-sm ${rowClass}`}>
            <p className="text-sm font-semibold text-slate-900">
              {letterFromIndex(index)}. <span className="font-medium">{paragraph.content}</span>
            </p>

            <div className="mt-3">
              <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-500">Nối với tóm tắt</label>
              <select
                value={selectedAnswers[paragraphId] || ""}
                onChange={(event) => onSelectSummary(paragraphId, event.target.value)}
                disabled={submitted}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:cursor-not-allowed disabled:bg-slate-100"
              >
                <option value="">-- Chọn đáp án --</option>
                {summaries.map((summary, summaryIndex) => (
                  <option key={summary._id} value={summary._id}>
                    {summaryIndex + 1}. {summary.summary_text}
                  </option>
                ))}
              </select>
            </div>
          </article>
        );
      })}
    </div>
  );
};

export default ParagraphList;