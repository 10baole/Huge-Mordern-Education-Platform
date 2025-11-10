import { useState, useEffect, useRef, useMemo } from "react";
import { useSchedule } from "../context/SchedulePayContext";
import { QRCodeCanvas } from "qrcode.react";

// Payment methods definition
const paymentMethods = [
  {
    id: "e-wallet",
    label: "Ví điện tử (QR Code)",
    detail: "Thanh toán qua Momo, ZaloPay, ViettelPay...",
  },
  {
    id: "card",
    label: "Thẻ tín dụng/Ghi nợ",
    detail: "Visa, MasterCard, JCB...",
  },
  {
    id: "bank",
    label: "Chuyển khoản ngân hàng",
    detail: "Chuyển khoản trực tiếp qua ngân hàng",
  },
];

// Bank account definition
const bankAccount = {
  bank: "Vietcombank",
  accountNumber: "0123456789",
  accountName: "Nguyen Van A",
};

export default function PaymentPopup({ onClose, onSuccess, bookingInfo }) {
  const { startPayment, confirmPayment, confirmPaymentnoqr } = useSchedule();
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState("");
  const [qrData, setQrData] = useState(null);
  const [success, setSuccess] = useState(false);
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [selectedPayment, setSelectedPayment] = useState("e-wallet");

  const [contactName, setContactName] = useState("");
  const [contactEmail, setContactEmail] = useState("");
  const [contactPhone, setContactPhone] = useState("");

  // Thẻ tín dụng
  const [cardNumber, setCardNumber] = useState("");
  const [expiryDate, setExpiryDate] = useState("");
  const [cvv, setCvv] = useState("");
  const [cardName, setCardName] = useState("");

  const pollTimerRef = useRef(null);
  const cardOwners = useMemo(
    () => ({
      "4111111111111111": "Nguyen Van A",
      "5555555555554444": "Tran Thi B",
      "378282246310005": "Le Van C",
    }),
    [],
  );

  useEffect(() => {
    if (cardOwners[cardNumber] && expiryDate && cvv) {
      setCardName(cardOwners[cardNumber]);
    } else {
      setCardName("");
    }
  }, [cardNumber, expiryDate, cvv, cardOwners]);

  // Xóa timer khi đóng popup
  useEffect(() => {
    // This is the cleanup function that runs when the component unmounts
    return () => {
      if (pollTimerRef.current) {
        clearInterval(pollTimerRef.current);
      }
    };
  }, []); // Empty dependency array means this runs on unmount

  const handlePayment = async (e) => {
    e.preventDefault();

    if (!termsAccepted) {
      setError("Vui lòng đồng ý Điều khoản & Dịch vụ.");
      return;
    }
    if (!bookingInfo?.slotId) {
      setError("Lỗi thông tin slot. Vui lòng tải lại trang.");
      return;
    }

    setError("");
    setProcessing(true); // Set processing true for all methods at the start

    // =================================================
    // NHÓM 1: VÍ ĐIỆN TỬ (CẦN QR & POLLING)
    // =================================================
    if (selectedPayment === "e-wallet") {
      try {
        // 1. Gọi API để lấy QR và Ref ID
const res = await startPayment({
          name: contactName,
          email: contactEmail,
          phone: contactPhone,
          availability_id: bookingInfo.slotId,
        });

        console.log("💡 startPayment response:", res);

        if (res && res.qrPaymentUrl && res.paymentRefId) {
          setQrData(res); // Hiển thị QR code

          // 2. Bắt đầu polling
          // Xóa timer cũ nếu có
          if (pollTimerRef.current) clearInterval(pollTimerRef.current);

          pollTimerRef.current = setInterval(async () => {
            try {
              console.log("⏳ Polling status for:", res.paymentRefId);

              // *** FIX 1: Call confirmPayment INSIDE the interval ***
              const statusData = await confirmPayment(res.paymentRefId);

              console.log("💡 Polling result:", statusData);

              // *** FIX 2: Check statusData.status (the property) ***
              if (statusData && statusData.status === "paid") {
                clearInterval(pollTimerRef.current); // Dừng polling
                setSuccess(true);
                setQrData(null); // Ẩn QR đi
                setProcessing(false); // Dừng xử lý
                setTimeout(() => onSuccess?.(), 1500); // Báo thành công
              }
              // If status is 'pending', do nothing and let the interval run again
            } catch (err) {
              // Lỗi 404 khi mới tạo QR (server chưa kịp lưu) là bình thường,
              // nên context đã xử lý việc không log lỗi 404.
              // We just let the interval try again.
              console.error("Polling error (will retry):", err);
            }
          }, 3000); // Poll every 3 seconds
        } else {
          setError("Lỗi hệ thống: Không nhận được mã thanh toán.");
          setProcessing(false);
        }
      } catch (err) {
        console.error(err);
        setError(err.response?.data?.message || "Khởi tạo thanh toán thất bại.");
        setProcessing(false);
      }
      // Return here because the e-wallet flow is now polling in the background
      return;
    }

    // =================================================
    // NHÓM 2: THẺ HOẶC CHUYỂN KHOẢN (XÁC NHẬN TRỰC TIẾP)
    // =================================================
    if (selectedPayment === "card" || selectedPayment === "bank") {
      // Validate riêng cho thẻ
      if (selectedPayment === "card" && (!cardNumber || !expiryDate || !cvv)) {
        setError("Vui lòng nhập đầy đủ thông tin thẻ.");
        setProcessing(false); // <-- Stop processing
        return;
      }

      try {
        // Gọi API xác nhận trực tiếp (không cần polling QR)
        const res = await confirmPaymentnoqr({
          name: contactName,
          email: contactEmail,
          phone: contactPhone,
          availability_id: bookingInfo.slotId,
        });
        console.log("💡 Direct payment result:", res);
setSuccess(true);
        setTimeout(() => onSuccess?.(), 1500);
      } catch (err) {
        console.error(err);
        setError(
          err.response?.data?.message ||
            "Xác nhận thất bại. Vui lòng thử lại.",
        );
      } finally {
        // This 'finally' block will run for card/bank payments
        setProcessing(false);
      }
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50">
      <div className="bg-white rounded-2xl shadow-xl p-6 w-[420px] relative animate-fadeIn max-h-[90vh] overflow-y-auto">
        <button
          onClick={() => {
            onClose();
            if (pollTimerRef.current) clearInterval(pollTimerRef.current); // Clear timer on close
          }}
          className="absolute top-3 right-3 text-gray-500 hover:text-black text-xl"
        >
          ×
        </button>

        <h2 className="text-lg font-bold mb-4 text-center">
          Thanh toán đặt lịch
        </h2>

        {error && (
          <div className="text-red-600 text-center mb-3">{error}</div>
        )}
        {success && (
          <div className="text-green-600 font-semibold text-center mb-3">
            ✅ Thanh toán thành công!
          </div>
        )}

        {/* Form is hidden after QR is shown, or on success */}
        {!qrData && !success && (
          <form onSubmit={handlePayment} className="space-y-4">
            {/* Thông tin liên hệ */}
            <div className="space-y-2">
              <input
                type="text"
                placeholder="Họ và tên"
                value={contactName}
                onChange={(e) => setContactName(e.target.value)}
                className="w-full px-4 py-2 border rounded-xl focus:ring-1 focus:ring-indigo-500"
                required
              />
              <input
                type="email"
                placeholder="Email"
                value={contactEmail}
                onChange={(e) => setContactEmail(e.target.value)}
                className="w-full px-4 py-2 border rounded-xl focus:ring-1 focus:ring-indigo-500"
                required
              />
              <input
                type="tel"
                placeholder="Số điện thoại"
                value={contactPhone}
                onChange={(e) => setContactPhone(e.target.value)}
                className="w-full px-4 py-2 border rounded-xl focus:ring-1 focus:ring-indigo-500"
                required
              />
            </div>

            {/* Chọn phương thức thanh toán */}
            <div className="space-y-2 mt-2">
              {paymentMethods.map((m) => (
                <div
                  key={m.id}
                  onClick={() => setSelectedPayment(m.id)}
                  className={`p-3 rounded-xl border cursor-pointer transition ${
                    selectedPayment === m.id
? "border-indigo-600 bg-indigo-50"
                      : "border-gray-200 hover:border-indigo-300"
                  }`}
                >
                  <div className="flex justify-between">
                    <span
                      className={
                        selectedPayment === m.id
                          ? "text-indigo-700 font-semibold"
                          : "text-gray-700 font-semibold"
                      }
                    >
                      {m.label}
                    </span>
                    <span className="text-sm text-gray-500">{m.detail}</span>
                  </div>
                </div>
              ))}
            </div>

            {/* Thông tin thẻ */}
            {selectedPayment === "card" && (
              <div className="mt-2 p-4 bg-gray-100 rounded-xl space-y-2 shadow-inner">
                <input
                  placeholder="Số thẻ"
                  value={cardNumber}
                  onChange={(e) => setCardNumber(e.target.value)}
                  className="w-full px-3 py-2 border rounded-lg focus:ring-1 focus:ring-indigo-500"
                />
                <div className="grid grid-cols-2 gap-2">
                  <input
                    placeholder="MM/YY"
                    value={expiryDate}
                    onChange={(e) => setExpiryDate(e.target.value)}
                    className="w-full px-3 py-2 border rounded-lg focus:ring-1 focus:ring-indigo-500"
                  />
                  <input
                    placeholder="CVV"
                    value={cvv}
                    onChange={(e) => setCvv(e.target.value)}
                    className="w-full px-3 py-2 border rounded-lg focus:ring-1 focus:ring-indigo-500"
                  />
                </div>
                {cardName && (
                  <div className="text-center font-semibold mt-1">
                    {cardName}
                  </div>
                )}
              </div>
            )}

            {/* Thông tin chuyển khoản */}
            {selectedPayment === "bank" && (
              <div className="mt-2 p-4 bg-gray-100 rounded-xl shadow-inner">
                <p>Ngân hàng: {bankAccount.bank}</p>
                <p>Số tài khoản: {bankAccount.accountNumber}</p>
                <p>Chủ tài khoản: {bankAccount.accountName}</p>
                <p className="text-sm text-gray-500 mt-1">
                  Chuyển đúng số tiền & nội dung thanh toán.
                </p>
              </div>
            )}

            {/* Điều khoản */}
            <div className="flex items-center gap-2 mt-2">
              <input
                type="checkbox"
                id="terms"
                checked={termsAccepted}
                onChange={(e) => setTermsAccepted(e.target.checked)}
                className="w-4 h-4 accent-indigo-600"
              />
<label htmlFor="terms" className="text-sm text-gray-600">
                Tôi đồng ý với{" "}
                <span className="text-indigo-600">Điều khoản & Dịch vụ</span>
              </label>
            </div>

            {/* Nút thanh toán */}
            <button
              type="submit"
              disabled={processing || !termsAccepted}
              className={`w-full py-2 rounded-lg font-semibold text-white ${
                processing || !termsAccepted
                  ? "bg-gray-300 cursor-not-allowed"
                  : "bg-indigo-600 hover:bg-indigo-700"
              }`}
            >
              {processing
                ? "Đang xử lý..."
                : selectedPayment === "e-wallet"
                ? "Lấy mã QR"
                : "Hoàn tất thanh toán"}
            </button>
          </form>
        )}

        {/* QR code */}
        {qrData && !success && (
          <div className="flex flex-col items-center mt-2">
            <p className="text-gray-700 mb-2 text-sm">
              Quét mã QR để thanh toán
            </p>
            <QRCodeCanvas value={qrData.qrPaymentUrl} size={200} />
            <p className="text-sm text-gray-500 mt-2">
              Đang chờ xác nhận thanh toán...
            </p>
          </div>
        )}
      </div>
    </div>
  );
}