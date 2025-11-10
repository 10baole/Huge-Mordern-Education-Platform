import React, { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import { useCart } from "../context/CartContext"; // ✅ lấy data thật từ API
import { useAuth } from "../context/AuthContext";

export default function Cart() {
  const navigate = useNavigate();
  const { cartItems, fetchCart, removeFromCart } = useCart(); 
  const { user } = useAuth(); // kiểm tra người dùng đã login chưa

  // ✅ Lấy giỏ hàng khi component mount
  useEffect(() => {
    if (user) fetchCart();
  }, [user]);

  // ✅ Tính tổng tiền
  const subtotal = cartItems.reduce((sum, i) => sum + (i.price || 0), 0);
  const total = subtotal;

  return (
    <div className="pt-28 px-8 pb-16 bg-gray-50 min-h-screen">
      <Navbar />

      {/* Tiêu đề */}
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Giỏ hàng của bạn</h1>
        <button
          onClick={() => navigate("/")}
          className="text-sm font-medium text-blue-600 hover:underline"
        >
          Tiếp tục mua sắm
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Danh sách khóa học */}
        <div className="lg:col-span-2 space-y-4">
          {cartItems.length > 0 ? (
            cartItems.map((item) => (
              <div
                key={item.id || item.course_id} // dùng id từ backend
                className="flex justify-between items-center bg-white p-4 rounded-2xl shadow-sm border border-gray-200"
              >
                {/* Ảnh + Thông tin */}
                <div className="flex items-center space-x-4">
                  <img
                    src={item.thumbnail_url || "/vite.svg"}
                    alt={item.title || ""}
                    className="w-28 h-20 rounded-lg object-cover"
                  />
                  <div>
                    {item.tag && (
                      <span className="text-xs px-2 py-1 bg-gray-100 rounded-md text-gray-600 font-medium">
                        {item.tag}
                      </span>
                    )}
                    <h3 className="font-semibold text-gray-900 mt-1">
                      {item.title || "Không có tên"}
                    </h3>
                    <p className="text-sm text-gray-500">{item.level || ""}</p>
                  </div>
                </div>

                {/* Giá + Xóa */}
                <div className="text-right">
                  <p className="text-lg font-semibold text-gray-900">
                    {(item.price || 0).toLocaleString("vi-VN")} ₫
                  </p>
                  <button
                    onClick={() => removeFromCart(item.id || item.course_id)}
                    className="text-red-500 text-sm font-medium mt-2 hover:underline flex items-center gap-1 justify-end"
                  >
                    Xóa
                  </button>
                </div>
              </div>
            ))
          ) : (
            <p className="text-gray-500 text-center py-10">
              🛒 Giỏ hàng trống — hãy thêm khóa học vào nhé!
            </p>
          )}
        </div>

        {/* Tóm tắt đơn hàng */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6 h-fit">
          <h2 className="font-bold text-lg mb-4 text-gray-900">
            Tóm tắt đơn hàng
          </h2>

          <div className="flex justify-between text-gray-700 mb-2">
            <span>Tạm tính</span>
            <span>{subtotal.toLocaleString("vi-VN")} ₫</span>
          </div>

          <hr className="mb-4" />

          <div className="flex justify-between text-lg font-semibold text-gray-900 mb-6">
            <span>Tổng cộng</span>
            <span>{total.toLocaleString("vi-VN")} ₫</span>
          </div>

          <button
            onClick={() => {
              if (!user) {
                alert("Vui lòng đăng nhập trước khi thanh toán");
                navigate("/login");
              } else {
                navigate("/checkout");
              }
            }}
            className="w-full bg-black text-white py-3 rounded-lg font-medium hover:bg-gray-800 transition"
          >
            Thanh toán →
          </button>

          <div className="mt-6 text-sm text-gray-600 bg-gray-50 p-4 rounded-lg">
            💡 Sau khi thanh toán thành công, bạn sẽ có thể truy cập khóa học
            ngay lập tức.
          </div>
        </div>
      </div>
    </div>
  );
}
