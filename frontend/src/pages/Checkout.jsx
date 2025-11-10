import React, { useEffect, useState, useMemo, useRef } from "react";
import Navbar from "../components/Navbar";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";
import { QRCodeCanvas } from "qrcode.react";
import axios from "axios";
import { ContactRound } from "lucide-react";




const cardOwners = {
  "4111111111111111": "Nguyen Van A",
  "5555555555554444": "Tran Thi B",
  "378282246310005": "Le Van C",
};

const paymentMethods = [
  { id: "card", label: "Thẻ tín dụng / Ghi nợ", detail: "Visa, Mastercard, JCB" },
  { id: "e-wallet", label: "Ví điện tử", detail: "MoMo, ZaloPay, VNPay" },
  { id: "bank", label: "Chuyển khoản ngân hàng", detail: "Xác nhận trong 24h" },
];

const bankAccount = {
  bank: "Vietcombank",
  accountNumber: "0123456789",
  accountName: "NGUYEN VAN A",
};

export default function Checkout() {
  const { cartItems, fetchCart, startPayment: startPaymentContext, confirmPayment: confirmPaymentContext, confirmPaymentnoqr: confirmPaymentnoqrContext } = useCart();
  const { user } = useAuth();

  const [termsAccepted, setTermsAccepted] = useState(false);

  const [selectedPayment, setSelectedPayment] = useState("e-wallet");
  const [processing, setProcessing] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");
  const [qrData, setQrData] = useState(null);

  const [contactName, setContactName] = useState("");
  const [contactEmail, setContactEmail] = useState("");
  const [contactPhone, setContactPhone] = useState("");

  const [cardNumber, setCardNumber] = useState("");
  const [expiryDate, setExpiryDate] = useState("");
  const [cvv, setCvv] = useState("");
  const [cardName, setCardName] = useState("");

  const pollTimerRef = useRef(null);

  useEffect(() => {
    fetchCart();
  }, [fetchCart]);

  const total = useMemo(() => cartItems.reduce((sum, item) => sum + (item.price || 0), 0), [cartItems]);

  useEffect(() => {
    if (cardOwners[cardNumber] && expiryDate && cvv) {
      setCardName(cardOwners[cardNumber]);
    } else {
      setCardName("");
    }
  }, [cardNumber, expiryDate, cvv]);



  const startPayment = async () => {
    try {
      setProcessing(true);
      setError("");
      setQrData(null);
      setSuccess(false);

      const data = await startPaymentContext({ name: contactName, email: contactEmail, phone: contactPhone }); // gọi từ CartContext
      if (data.qrPaymentUrl) {
        setQrData(data); // hiển thị QR

        // Polling trạng thái thanh toán
        pollTimerRef.current = setInterval(async () => {
          const statusData = await confirmPayment();
          if (statusData.status === "paid") {
            clearInterval(pollTimerRef.current);

            // ✅ Thanh toán thành công
            setSuccess(true);
            setQrData(null); // ẩn QR

            // Delay 1s để người dùng thấy thông báo success trước khi giỏ trống
            setTimeout(() => {
              fetchCart(); // cập nhật giỏ → trống
            }, 1000);
          }
        }, 2000);
      } else {
        setError("Không nhận được mã QR từ server");
      }
    } catch (err) {
      console.error(err);
      setError("Không thể bắt đầu thanh toán");
    } finally {
      setProcessing(false);
    }
  };

  const confirmPayment = async () => {
  try {
    const data = await confirmPaymentContext();
    console.log("✅ Payment status:", data);
    return data;
  } catch (err) {
    console.error("❌ Lỗi kiểm tra trạng thái thanh toán:", err);
    throw err;
  }
};

  const confirmPaymentnoqr = async () => {
    try {
    const data = await confirmPaymentnoqrContext({name: contactName, email: contactEmail, phone: contactPhone });
    console.log("✅ Payment status:", data);
    return data;
  } catch (err) {
    console.error("❌ Lỗi kiểm tra trạng thái thanh toán:", err);
    throw err;
  }
};


  const handlePayment = async (e) => {
    e.preventDefault();
    if (!user) {
      alert("⚠️ Vui lòng đăng nhập để thanh toán");
      return;
    }
    if (!termsAccepted) {
      setError("Vui lòng đồng ý với Điều khoản & Dịch vụ trước khi thanh toán.");
      return;
    }
    if (!contactName || !contactEmail || !contactPhone) {
    setError("Vui lòng điền đầy đủ thông tin liên hệ.");
    return;
    }
     
    if (selectedPayment === "card") {
      if (!cardNumber || !expiryDate || !cvv) {
        setError("Vui lòng nhập đầy đủ thông tin thẻ.");
        return;
      }
      setSuccess(true); // Thẻ mock → coi như thành công
      confirmPaymentnoqr({name: contactName, email: contactEmail, phone: contactPhone });
      // Xoá giỏ hàng sau 1s
      setTimeout(() => {
        fetchCart();
      }, 1000);
    } else if (selectedPayment === "e-wallet" || selectedPayment === "bank") {
      await startPayment({name: contactName, email: contactEmail, phone: contactPhone });
    }
  };

  return (
    <div className="bg-gray-50 min-h-screen pt-16 font-sans overflow-hidden">
      <Navbar />

      <div className="max-w-7xl mx-auto grid md:grid-cols-3 gap-8 p-6">
        {/* LEFT SIDE */}
        <div className="md:col-span-2 h-[calc(100vh-8rem)] overflow-y-auto pr-4">
          <h2 className="text-3xl font-bold mb-8 text-gray-900">Thanh toán</h2>

          {error && (
            <div className="mb-4 p-4 bg-red-100 border-l-4 border-red-500 text-red-700 rounded-lg">
              {error}
            </div>
          )}
          {success && (
            <div className="mb-4 p-4 bg-green-100 border-l-4 border-green-500 text-green-700 rounded-lg">
              ✅ Thanh toán thành công! Cảm ơn bạn 🎉
            </div>
          )}

          <form onSubmit={handlePayment} className="bg-white p-6 rounded-2xl shadow-lg space-y-6">
            <h3 className="text-xl font-semibold text-gray-800 border-b pb-3">Thông tin liên hệ</h3>
            <div className="space-y-4 mb-6">
              <input
                type="text"
                placeholder="Họ và tên"
                value={contactName}
                onChange={(e) => setContactName(e.target.value)}
                className="w-full px-4 py-3 border rounded-xl focus:ring-1 focus:ring-indigo-500"
              />
              <input
                type="email"
                placeholder="Email"
                value={contactEmail}
                onChange={(e) => setContactEmail(e.target.value)}
                className="w-full px-4 py-3 border rounded-xl focus:ring-1 focus:ring-indigo-500"
              />
              <input
                type="tel"
                placeholder="Số điện thoại"
                value={contactPhone}
                onChange={(e) => setContactPhone(e.target.value)}
                className="w-full px-4 py-3 border rounded-xl focus:ring-1 focus:ring-indigo-500"
              />
            </div>

            <h3 className="text-xl font-semibold text-gray-800 border-b pb-3">Phương thức thanh toán</h3>
            {paymentMethods.map((m) => (
              <div
                key={m.id}
                onClick={() => setSelectedPayment(m.id)}
                className={`p-4 rounded-xl border cursor-pointer transition ${
                  selectedPayment === m.id ? "border-indigo-600 bg-indigo-50" : "border-gray-200 hover:border-indigo-300"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className={`font-semibold ${selectedPayment === m.id ? "text-indigo-700" : "text-gray-700"}`}>
                    {m.label}
                  </span>
                  <span className="text-sm text-gray-500">{m.detail}</span>
                </div>
              </div>
            ))}

            {selectedPayment === "card" && (
              <div className="mt-6 p-6 bg-gray-100 rounded-xl space-y-4 shadow-inner">
                <div>
                  <label className="text-sm font-medium text-gray-700">Số thẻ</label>
                  <input
                    value={cardNumber}
                    onChange={(e) => setCardNumber(e.target.value.trim())}
                    placeholder="4111 1111 1111 1111"
                    className="w-full mt-1 px-4 py-3 border rounded-xl focus:ring-1 focus:ring-indigo-500"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium text-gray-700">Ngày hết hạn</label>
                    <input
                      value={expiryDate}
                      onChange={(e) => setExpiryDate(e.target.value.trim())}
                      placeholder="MM/YY"
                      className="w-full mt-1 px-4 py-3 border rounded-xl focus:ring-1 focus:ring-indigo-500"
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-700">CVV</label>
                    <input
                      value={cvv}
                      onChange={(e) => setCvv(e.target.value.trim())}
                      placeholder="123"
                      className="w-full mt-1 px-4 py-3 border rounded-xl focus:ring-1 focus:ring-indigo-500"
                    />
                  </div>
                </div>
                {cardName && (
                  <div className="mt-4 p-4 bg-white border rounded-lg text-center font-semibold text-gray-800">
                    {cardName.toUpperCase()}
                  </div>
                )}
              </div>
            )}

            {selectedPayment === "bank" && (
              <div className="mt-6 p-4 bg-gray-100 rounded-xl shadow-inner">
                <h4 className="font-semibold text-gray-800 mb-2">Thông tin chuyển khoản:</h4>
                <p className="text-gray-700">Ngân hàng: {bankAccount.bank}</p>
                <p className="text-gray-700">Số tài khoản: {bankAccount.accountNumber}</p>
                <p className="text-gray-700">Chủ tài khoản: {bankAccount.accountName}</p>
                <p className="text-sm text-gray-500 mt-2">
                  Vui lòng chuyển đúng số tiền và ghi rõ nội dung thanh toán.
                </p>
              </div>
            )}

            <div className="flex items-start gap-2 mt-6">
              <input
                id="terms"
                type="checkbox"
                checked={termsAccepted}
                onChange={(e) => setTermsAccepted(e.target.checked)}
                className="mt-1 w-4 h-4 accent-indigo-600 cursor-pointer"
              />
              <label htmlFor="terms" className="text-sm text-gray-600">
                Tôi đồng ý với{" "}
                <a href="#" className="text-indigo-600 hover:underline">
                  điều khoản & dịch vụ
                </a>
              </label>
            </div>

            <button
              type="submit"
              disabled={!termsAccepted || processing }
              className={`w-full py-3 rounded-lg font-medium transition ${
                !termsAccepted || processing
                  ? "bg-gray-300 text-gray-600 cursor-not-allowed"
                  : "bg-gray-800 text-white hover:bg-gray-700"
              }`}
            >
              {processing ? "Đang xử lý..." : "Hoàn tất thanh toán"}
            </button>
          </form>
        </div>

        {/* RIGHT SIDE */}
        <aside className="space-y-4 flex flex-col justify-center items-center h-full">
          <div className="bg-white p-6 rounded-2xl shadow w-full md:w-[380px]">
            <h3 className="text-lg font-semibold mb-4">Đơn hàng của bạn</h3>
            {cartItems.length === 0 ? (
              <p className="text-gray-500 text-sm">🛒 Giỏ hàng trống</p>
            ) : (
              <>
                {cartItems.map((item) => (
                  <div key={item.course_id} className="flex items-start gap-4 mb-4">
                    <div className="w-20 h-20 rounded-lg overflow-hidden bg-gray-100">
                      <img src={item.image} alt={item.title} className="w-full h-full object-cover" />
                    </div>
                    <div className="flex-1">
                      <p className="font-medium">{item.title}</p>
                      <p className="text-sm text-gray-700 font-semibold">{item.price.toLocaleString("vi-VN")}đ</p>
                    </div>
                  </div>
                ))}
                <div className="border-t pt-3">
                  <div className="flex justify-between text-sm text-gray-700 mb-2">
                    <span>Tạm tính</span>
                    <span>{total.toLocaleString("vi-VN")}đ</span>
                  </div>
                  <div className="flex justify-between text-lg font-bold mt-4 mb-4">
                    <span>Tổng cộng</span>
                    <span>{total.toLocaleString("vi-VN")}đ</span>
                  </div>
                </div>
              </>
            )}
          </div>

          {qrData && (
            <div className="mb-6 p-4 bg-white rounded-2xl shadow-md text-center">
              <h3 className="text-lg font-semibold text-gray-800 mb-2">Quét mã QR để thanh toán</h3>
              <QRCodeCanvas value={qrData.qrPaymentUrl} size={240} />
              <p className="text-gray-500 text-sm mt-1">{qrData.description}</p>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
