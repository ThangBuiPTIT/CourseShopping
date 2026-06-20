import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import CourseCard from "../components/CourseCard";
import FilterBar from "../components/FilterBar";
import SearchBar from "../components/SearchBar";
import { searchCourses } from "../services/api";

const DEFAULT_FILTERS = {
  level: "",
  price: "",
  category: "",
};

const CourseSearchPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const urlKeyword = searchParams.get("keyword") || "";

  const [keyword, setKeyword] = useState(urlKeyword);
  const [debouncedKeyword, setDebouncedKeyword] = useState(urlKeyword);
  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const [page, setPage] = useState(1);
  const [limit] = useState(12);
  const [courses, setCourses] = useState([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [knownCategories, setKnownCategories] = useState(["General"]);

  useEffect(() => {
    setKeyword(urlKeyword);
    setDebouncedKeyword(urlKeyword.trim());
    setPage(1);
  }, [urlKeyword]);

  useEffect(() => {
    const timer = setTimeout(() => {
      const trimmedKeyword = keyword.trim();
      setDebouncedKeyword(trimmedKeyword);

      const nextParams = new URLSearchParams(searchParams);
      if (trimmedKeyword) {
        nextParams.set("keyword", trimmedKeyword);
      } else {
        nextParams.delete("keyword");
      }
      setSearchParams(nextParams, { replace: true });

      setPage(1);
    }, 500);

    return () => clearTimeout(timer);
  }, [keyword, searchParams, setSearchParams]);

  useEffect(() => {
    const fetchCourses = async () => {
      setLoading(true);
      setError("");

      try {
        const response = await searchCourses({
          keyword: debouncedKeyword,
          level: filters.level,
          price: filters.price,
          category: filters.category,
          page,
          limit,
        });

        setCourses(response.courses || []);
        setTotal(response.total || 0);
        setTotalPages(response.totalPages || 1);

        if (Array.isArray(response.courses) && response.courses.length) {
          setKnownCategories((prev) => {
            const merged = new Set(prev);
            response.courses.forEach((course) => {
              if (course?.category) merged.add(course.category);
            });
            return Array.from(merged);
          });
        }
      } catch (apiError) {
        setError(apiError.response?.data?.message || "Không thể tải danh sách khóa học");
      } finally {
        setLoading(false);
      }
    };

    fetchCourses();
  }, [debouncedKeyword, filters, page, limit]);

  const handleFilterChange = (key, value) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
    setPage(1);
  };

  const pageNumbers = useMemo(() => {
    const pages = [];
    for (let i = 1; i <= totalPages; i += 1) pages.push(i);
    return pages;
  }, [totalPages]);

  return (
    <main className="min-h-[calc(100vh-64px)] bg-slate-50">
      <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-6 space-y-4 rounded-2xl bg-white p-5 shadow-sm">
          <SearchBar value={keyword} onChange={setKeyword} />
          <FilterBar filters={filters} categories={knownCategories} onChange={handleFilterChange} />
        </div>

        <div className="mb-4 flex items-center justify-between">
          <h1 className="text-xl font-semibold text-slate-900">Tìm kiếm khóa học</h1>
          <p className="text-sm text-slate-500">{total} kết quả</p>
        </div>

        {error && <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">{error}</div>}

        {loading ? (
          <div className="rounded-xl bg-white p-10 text-center text-sm text-slate-600 shadow-sm">Đang tải khóa học...</div>
        ) : courses.length === 0 ? (
          <div className="rounded-xl bg-white p-10 text-center text-sm text-slate-600 shadow-sm">Không có khóa học phù hợp</div>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {courses.map((course) => (
              <CourseCard key={course._id} course={course} variant="search" />
            ))}
          </div>
        )}

        <div className="mt-8 flex flex-wrap items-center justify-center gap-2">
          <button
            onClick={() => setPage((prev) => Math.max(prev - 1, 1))}
            disabled={page <= 1}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Previous
          </button>

          {pageNumbers.map((pageNumber) => (
            <button
              key={pageNumber}
              onClick={() => setPage(pageNumber)}
              className={`rounded-lg px-3 py-2 text-sm ${
                pageNumber === page ? "bg-blue-600 text-white" : "border border-slate-300 bg-white text-slate-700"
              }`}
            >
              {pageNumber}
            </button>
          ))}

          <button
            onClick={() => setPage((prev) => Math.min(prev + 1, totalPages))}
            disabled={page >= totalPages}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Next
          </button>
        </div>
      </div>
    </main>
  );
};

export default CourseSearchPage;
