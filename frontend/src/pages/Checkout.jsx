import { useEffect, useMemo, useState } from "react";
import { createOrder, getCourseById } from "../services/api";

const formatPrice = (price) => {
  if (typeof price !== "number") return "Liên hệ";
  return `${price.toLocaleString("vi-VN")}đ`;
};

const Checkout = ({ courseId, onRequireLogin, onPaymentSuccess }) => {
  const [course, setCourse] = useState(null);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      onRequireLogin();
      return;
    }

    const fetchCourse = async () => {
      try {
        const data = await getCourseById(courseId);
        setCourse(data);
      } catch (error) {
        setMessage(error.response?.data?.message || "Không thể tải thông tin khóa học");
      } finally {
        setLoading(false);
      }
    };

    fetchCourse();
  }, [courseId, onRequireLogin]);

  const totalAmount = useMemo(() => course?.price ?? 0, [course]);

  const handleCheckout = async () => {
    const token = localStorage.getItem("token");
    if (!token) {
      onRequireLogin();
      return;
    }

    setProcessing(true);
    setMessage("");

    try {
      await createOrder(courseId, token);
      onPaymentSuccess();
    } catch (error) {
      if (error.response?.status === 401) {
        onRequireLogin();
        return;
      }
      setMessage(error.response?.data?.message || "Thanh toán thất bại, vui lòng thử lại");
    } finally {
      setProcessing(false);
    }
  };

  return (
    <main className="flex min-h-[calc(100vh-64px)] items-center justify-center bg-slate-100 px-4 py-10 sm:px-6">
      <section className="w-full max-w-3xl rounded-2xl bg-white p-5 shadow-xl sm:p-8">
        <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">Thanh toán khóa học</h1>
        <p className="mt-2 text-sm text-slate-500">Hoàn tất thanh toán để mở quyền truy cập khóa học của bạn.</p>

        {message && (
          <div className="mt-4 rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{message}</div>
        )}

        {loading ? (
          <div className="mt-6 rounded-xl border border-slate-200 bg-slate-50 p-6 text-center text-slate-600">Đang tải khóa học...</div>
        ) : !course ? (
          <div className="mt-6 rounded-xl border border-slate-200 bg-slate-50 p-6 text-center text-slate-600">
            Không tìm thấy khóa học
          </div>
        ) : (
          <div className="mt-6 grid gap-6 md:grid-cols-[1.2fr_1fr]">
            <article className="overflow-hidden rounded-xl border border-slate-200">
              <img src={course.thumbnail_url} alt={course.title} className="h-56 w-full object-cover" />
              <div className="space-y-3 p-5">
                <h2 className="text-xl font-semibold text-slate-900">{course.title}</h2>
                <p className="text-sm text-slate-500">{course.description || "Khóa học chất lượng cao dành cho bạn."}</p>
              </div>
            </article>

            <aside className="h-fit rounded-xl border border-slate-200 bg-slate-50 p-5">
              <h3 className="text-lg font-semibold text-slate-900">Tóm tắt thanh toán</h3>
              <div className="mt-4 space-y-2 text-sm text-slate-600">
                <div className="flex items-center justify-between">
                  <span>Giá khóa học</span>
                  <span className="font-medium text-slate-900">{formatPrice(totalAmount)}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span>Phí thanh toán</span>
                  <span className="font-medium text-slate-900">0đ</span>
                </div>
              </div>

              <div className="my-4 h-px bg-slate-200" />

              <div className="flex items-center justify-between text-base font-semibold text-slate-900">
                <span>Tổng cộng</span>
                <span>{formatPrice(totalAmount)}</span>
              </div>

              <button
                onClick={handleCheckout}
                disabled={processing}
                className="mt-5 w-full rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-70"
              >
                {processing ? "Đang xử lý..." : "Thanh toán"}
              </button>
            </aside>
          </div>
        )}
      </section>
    </main>
  );
};

export default Checkout;