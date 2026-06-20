import { useEffect, useMemo, useState } from "react";
import { createPayment, getPaymentStatus } from "../services/api";

const POLLING_INTERVAL_MS = 5000;

const formatPrice = (price) => {
  if (typeof price !== "number") return "0đ";
  return `${price.toLocaleString("vi-VN")}đ`;
};

const Spinner = () => (
  <div className="h-8 w-8 animate-spin rounded-full border-4 border-slate-200 border-t-blue-600" aria-hidden="true" />
);

const CheckoutQR = ({ courseId, onRequireLogin, onPaymentSuccess }) => {
  const [loading, setLoading] = useState(true);
  const [payment, setPayment] = useState(null);
  const [status, setStatus] = useState("pending");
  const [message, setMessage] = useState("");

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      onRequireLogin();
      return;
    }

    let isUnmounted = false;

    const bootstrapPayment = async () => {
      try {
        const data = await createPayment(courseId, token);
        if (isUnmounted) return;

        setPayment(data);
        setStatus("pending");
      } catch (error) {
        if (error.response?.status === 401) {
          onRequireLogin();
          return;
        }
        if (!isUnmounted) {
          setMessage(error.response?.data?.message || "Không thể tạo phiên thanh toán QR");
        }
      } finally {
        if (!isUnmounted) {
          setLoading(false);
        }
      }
    };

    bootstrapPayment();

    return () => {
      isUnmounted = true;
    };
  }, [courseId, onRequireLogin]);

  useEffect(() => {
    if (!payment?.paymentId) return;

    const token = localStorage.getItem("token");
    if (!token) {
      onRequireLogin();
      return;
    }

    let isUnmounted = false;

    const pollPaymentStatus = async () => {
      try {
        const data = await getPaymentStatus(payment.paymentId, token);
        if (isUnmounted) return;

        setStatus(data.status);

        if (data.status === "paid") {
          onPaymentSuccess();
        }
      } catch (error) {
        if (error.response?.status === 401) {
          onRequireLogin();
          return;
        }
      }
    };

    pollPaymentStatus();
    const intervalId = setInterval(pollPaymentStatus, POLLING_INTERVAL_MS);

    return () => {
      isUnmounted = true;
      clearInterval(intervalId);
    };
  }, [payment?.paymentId, onPaymentSuccess, onRequireLogin]);

  const statusText = useMemo(() => {
    if (status === "paid") return "Đã thanh toán thành công. Đang chuyển hướng...";
    return "Đang chờ xác nhận thanh toán...";
  }, [status]);

  return (
    <main className="flex min-h-[calc(100vh-64px)] items-center justify-center bg-slate-100 px-4 py-10">
      <section className="w-full max-w-2xl rounded-2xl bg-white p-6 shadow-xl sm:p-8">
        <h1 className="text-center text-2xl font-bold text-slate-900 sm:text-3xl">Quét QR để thanh toán</h1>

        {message && <p className="mt-4 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">{message}</p>}

        {loading ? (
          <div className="mt-8 flex flex-col items-center gap-3 text-slate-600">
            <Spinner />
            <p className="text-sm">Đang tạo mã QR thanh toán...</p>
          </div>
        ) : payment ? (
          <div className="mt-8 flex flex-col items-center">
            <img
              src={payment.qrUrl}
              alt="VietQR thanh toán khóa học"
              className="h-[320px] w-[320px] rounded-xl border border-slate-200 object-contain p-3 shadow-sm sm:h-[360px] sm:w-[360px]"
            />

            <div className="mt-6 w-full rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-700 sm:text-base">
              <p className="font-semibold text-slate-900">Nội dung: {payment.transferContent}</p>
              <p className="mt-2 font-semibold text-slate-900">Số tiền: {formatPrice(payment.amount)}</p>
              <p className={`mt-3 ${status === "paid" ? "text-green-600" : "text-blue-600"}`}>{statusText}</p>
            </div>

            {status !== "paid" && (
              <div className="mt-5 flex items-center gap-2 text-sm text-slate-500">
                <Spinner />
                <span>Hệ thống tự động kiểm tra thanh toán mỗi 5 giây</span>
              </div>
            )}
          </div>
        ) : null}
      </section>
    </main>
  );
};

export default CheckoutQR;