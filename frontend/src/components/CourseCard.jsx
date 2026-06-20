const formatPrice = (price) => {
  if (typeof price !== "number") return "Liên hệ";
  return `${price.toLocaleString("vi-VN")}đ`;
};

const CourseCard = ({ course, onAction, loading = false, mode = "enroll", variant = "default" }) => {
  if (variant === "search") {
    const displayPrice = Number(course?.price || 0) === 0 ? "Miễn phí" : formatPrice(Number(course?.price || 0));

    return (
      <article className="overflow-hidden rounded-xl bg-white shadow transition duration-300 hover:scale-[1.02] hover:shadow-lg">
        <div className="h-40 w-full overflow-hidden bg-slate-100">
          <img src={course.thumbnail_url} alt={course.title} className="h-full w-full object-cover" />
        </div>
        <div className="space-y-2 p-4">
          <h3 className="line-clamp-2 min-h-[48px] text-base font-semibold text-slate-900">{course.title}</h3>
          <p className="text-sm font-medium text-blue-600">{displayPrice}</p>
        </div>
      </article>
    );
  }

  const isMyCourse = mode === "my-course";
  const isCheckoutMode = mode === "checkout";
  const actionText = isMyCourse ? "Học ngay" : isCheckoutMode ? "Đăng ký" : "Chi tiết";
  const progressPercent = Number(course.progress_percent || 0);

  return (
    <article className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.08)] transition hover:-translate-y-0.5 hover:shadow-lg">
      <div className="relative h-44 w-full overflow-hidden bg-slate-100">
        <img
          src={course.thumbnail_url}
          alt={course.title}
          className="h-full w-full object-cover transition duration-500 hover:scale-105"
        />

        <button className="absolute left-2 top-2 flex h-6 w-6 items-center justify-center rounded-full border border-slate-200 bg-white/90 text-xs text-slate-500">
          ♡
        </button>

        <span className="absolute right-2 top-2 rounded-full bg-white px-2 py-1 text-[10px] font-semibold text-slate-700 shadow">
          {course.category || (isMyCourse ? "Đã đăng ký" : "Khóa học")}
        </span>
      </div>

      <div className="space-y-3 p-3.5">
        <h3 className="line-clamp-2 min-h-[48px] text-[15px] font-semibold leading-6 text-slate-900">{course.title}</h3>
        <p className="text-xs text-slate-500">{course.instructor || "Giảng viên"}</p>

        <div className="flex items-center gap-2 text-xs text-slate-500">
          <span className="text-amber-500">★</span>
          <span>{course.rating || 4.8}</span>
          <span>({Number(course.reviews || 0).toLocaleString("vi-VN")})</span>
        </div>

        <div className="flex items-center gap-3 text-xs text-slate-500">
          <span>👥 {Number(course.students || 0).toLocaleString("vi-VN")}</span>
          <span>🕒 {course.durationWeeks || 8} tuần</span>
        </div>

        <span className="inline-block rounded bg-slate-100 px-2 py-1 text-[11px] font-medium text-slate-700">
          {course.level || "Trung cấp"}
        </span>

        {isMyCourse && (
          <div className="space-y-1">
            <div className="flex items-center justify-between text-[11px] text-slate-600">
              <span>Tiến độ học tập</span>
              <span className="font-semibold text-slate-800">{progressPercent}%</span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200">
              <div className="h-full rounded-full bg-emerald-500 transition-all" style={{ width: `${progressPercent}%` }} />
            </div>
            <p className="text-[11px] text-slate-500">
              Hoàn thành {Number(course.completed_videos || 0)}/{Number(course.total_videos || 0)} video
            </p>
          </div>
        )}

        <div className="flex items-end justify-between pt-1">
          <div>
            {!isMyCourse && (
              <>
                <p className="text-2xl font-semibold text-slate-900">{formatPrice(course.displayPrice ?? course.price)}</p>
                <p className="text-xs text-slate-400 line-through">{formatPrice(course.originalPrice)}</p>
              </>
            )}
          </div>
          <button
            onClick={() => onAction(course)}
            disabled={loading}
            className="rounded-md bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? "Đang xử lý..." : actionText}
          </button>
        </div>

        {!isMyCourse && !isCheckoutMode && (
          <button
            onClick={() => onAction(course)}
            disabled={loading}
            className="flex w-full items-center justify-center gap-1 border-t border-slate-100 pt-2 text-xs font-medium text-slate-700 hover:text-blue-600 disabled:opacity-60"
          >
            <span>🛒</span> Thêm vào giỏ
          </button>
        )}
      </div>
    </article>
  );
};

export default CourseCard;
