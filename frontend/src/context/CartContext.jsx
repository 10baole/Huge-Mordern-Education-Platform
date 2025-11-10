import { createContext, useContext, useState, useEffect } from "react";
import axios from "axios";
import { useAuth } from "./AuthContext"; // lấy user từ Auth

const CartContext = createContext();
const API_URL = "http://10.127.7.145:3000/api/cart";

export const CartProvider = ({ children }) => {
  const { user } = useAuth(); // user đã decode từ token
  const [cartItems, setCartItems] = useState([]);

  // ✅ Fetch cart từ backend bằng JWT
  const fetchCart = async () => {
    if (!user) return;
    try {
      const token = localStorage.getItem("token");
      const res = await axios.get(`${API_URL}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setCartItems(res.data);
    } catch (err) {
      console.error("❌ Lỗi khi lấy giỏ hàng:", err);
    }
  };

  useEffect(() => {
    fetchCart();
  }, [user]);

  const addToCart = async (courseId) => {
    if (!user) return alert("Vui lòng đăng nhập trước khi thêm khóa học");
    try {
      const token = localStorage.getItem("token");
      await axios.post(`${API_URL}/${courseId}`, {}, {
        headers: { Authorization: `Bearer ${token}` },
      });
      await fetchCart();
    } catch (err) {
      console.error("❌ Lỗi khi thêm giỏ:", err);
    }
  };

  const removeFromCart = async (courseId) => {
    if (!user) return;
    try {
      const token = localStorage.getItem("token");
      await axios.delete(`${API_URL}/${courseId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      await fetchCart();
    } catch (err) {
      console.error("❌ Lỗi khi xóa giỏ:", err);
    }
  };

const startPayment = async ({name: contactName, email: contactEmail, phone: contactPhone } = {}) =>  {
  if (!user) return alert("Cần đăng nhập để thanh toán");
  try {
    const token = localStorage.getItem("token");

    // 🟢 Dùng POST để gửi dữ liệu thanh toán xuống backend
    const res = await axios.post(`${API_URL}/start-payment`,  {name: contactName, email: contactEmail, phone: contactPhone }, {
      headers: { Authorization: `Bearer ${token}` },
    });

    return res.data; // backend sẽ trả về mã QR hoặc thông tin thanh toán
  } catch (err) {
    console.error("❌ Lỗi tạo QR:", err);
    throw err;
  }
};

  const confirmPayment = async () => {
    if (!user) return;
    try {
      const token = localStorage.getItem("token");
      
      // 💡 LỖI LÀ Ở ĐÂY:
      // Bạn đã gọi GET /confirm-payment, là API public của QR.
      // API chính xác để check status là GET /payment-status
      
      // ✅ SỬA LẠI:
      const res = await axios.get(`${API_URL}/payment-status`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      
      return res.data; // Trả về { status: 'pending' } hoặc { status: 'paid' }
    } catch (err) {
      console.error("❌ Lỗi check status:", err);
      throw err;
    }
  };

const confirmPaymentnoqr = async ({name: contactName, email: contactEmail, phone: contactPhone } = {}) => {
  if (!user) return;
  try {
    const token = localStorage.getItem("token");
    const res = await axios.post(`${API_URL}/confirm-payment-no-qr`, {name: contactName, email: contactEmail, phone: contactPhone }, {
      headers: { Authorization: `Bearer ${token}` },
    });
    return res.data;
  } catch (err) {
    console.error("❌ Lỗi xác nhận:", err);
    throw err;
  }
};

  return (
    <CartContext.Provider
      value={{
        cartItems,
        addToCart,
        removeFromCart,
        fetchCart,
        startPayment,
        confirmPayment,
        confirmPaymentnoqr,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => useContext(CartContext);
