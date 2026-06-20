const SummaryList = ({ summaries }) => {
  return (
    <div className="space-y-3">
      {summaries.map((summary, index) => (
        <article key={summary._id} className="rounded-xl border border-slate-200 bg-white p-4 transition hover:bg-slate-50">
          <p className="text-sm font-semibold text-slate-900">
            {index + 1}. <span className="font-medium">{summary.summary_text}</span>
          </p>
        </article>
      ))}
    </div>
  );
};

export default SummaryList;