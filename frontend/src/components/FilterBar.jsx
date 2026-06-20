const FilterBar = ({ filters, categories, onChange }) => {
  return (
    <div className="flex flex-col gap-3 md:flex-row md:items-center">
      <select
        value={filters.level}
        onChange={(event) => onChange("level", event.target.value)}
        className="h-11 rounded-xl border border-slate-200 bg-white px-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
      >
        <option value="">Tất cả level</option>
        <option value="beginner">Beginner</option>
        <option value="intermediate">Intermediate</option>
        <option value="advanced">Advanced</option>
      </select>

      <select
        value={filters.price}
        onChange={(event) => onChange("price", event.target.value)}
        className="h-11 rounded-xl border border-slate-200 bg-white px-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
      >
        <option value="">Tất cả giá</option>
        <option value="free">Miễn phí</option>
        <option value="paid">Trả phí</option>
      </select>

      <select
        value={filters.category}
        onChange={(event) => onChange("category", event.target.value)}
        className="h-11 rounded-xl border border-slate-200 bg-white px-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
      >
        <option value="">Tất cả category</option>
        {categories.map((category) => (
          <option key={category} value={category}>
            {category}
          </option>
        ))}
      </select>
    </div>
  );
};

export default FilterBar;
