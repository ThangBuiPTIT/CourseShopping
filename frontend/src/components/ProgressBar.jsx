const ProgressBar = ({ current = 0, total = 0 }) => {
  const safeTotal = total > 0 ? total : 1;
  const percent = Math.min(100, Math.round((current / safeTotal) * 100));

  return (
    <div>
      <div className="mb-2 flex items-center justify-between text-sm text-slate-600">
        <span className="font-medium">Tiến độ</span>
        <span>
          {Math.min(current, total)} / {total}
        </span>
      </div>
      <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200">
        <div className="h-full rounded-full bg-blue-600 transition-all duration-300" style={{ width: `${percent}%` }} />
      </div>
    </div>
  );
};

export default ProgressBar;
