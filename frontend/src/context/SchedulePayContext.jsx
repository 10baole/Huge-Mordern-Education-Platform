import { createContext, useContext, useState, useEffect } from "react";
import axios from "axios";
import { useAuth } from "./AuthContext";

const ScheduleContext = createContext();
const API_URL = "http://10.127.7.145:3000/api/schedules";

export const ScheduleProvider = ({ children }) => {
  const { user } = useAuth();
  const [ScheduleItems, setScheduleItems] = useState([]);

  const fetchSchedule = async () => {
    if (!user) return;
    try {
      const token = localStorage.getItem("token");
      const res = await axios.get(API_URL, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setScheduleItems(res.data);
    } catch (err) {
      console.error("❌ Lỗi khi lấy lịch:", err);
    }
  };

  useEffect(() => {
    fetchSchedule();
  }, [user]);

  const startPayment = async ({ name, email, phone, availability_id } = {}) => {
    if (!user) return alert("Cần đăng nhập để thanh toán");
    try {
      const token = localStorage.getItem("token");
      const res = await axios.post(
        `${API_URL}/start-payment`,
        { name, email, phone, availability_id },
        { headers: { Authorization: `Bearer ${token}` } },
      );
      return res.data; // Returns { qrPaymentUrl, paymentRefId }
    } catch (err) {
      console.error("❌ Lỗi tạo QR:", err);
      throw err;
    }
  };

  const confirmPayment = async (paymentRefId) => {
    if (!user || !paymentRefId) return;
    try {
      const token = localStorage.getItem("token");
      // Gọi đúng API: /api/schedules/payment-status/:refId
      const res = await axios.get(`${API_URL}/payment-status/${paymentRefId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      return res.data; // Trả về { status: 'paid' | 'pending' }
    } catch (err) {
      // Không log lỗi 404 khi polling (vì có thể server chưa sẵn sàng)
      if (err.response?.status !== 404) {
        console.error("❌ Lỗi check status:", err);
      }
      throw err;
    }
  };

  const confirmPaymentnoqr = async ({
    name,
    email,
    phone,
    availability_id,
  } = {}) => {
    if (!user) return;
    try {
      const token = localStorage.getItem("token");
      const res = await axios.post(
        `${API_URL}/confirm-payment-no-qr`,
        { name, email, phone, availability_id },
        { headers: { Authorization: `Bearer ${token}` } },
      );
      return res.data;
    } catch (err) {
      console.error("❌ Lỗi xác nhận:", err);
      throw err;
    }
  };

  return (
    <ScheduleContext.Provider
      value={{
        ScheduleItems,
        fetchSchedule,
        startPayment,
        confirmPayment,
        confirmPaymentnoqr,
      }}
    >
      {children}
    </ScheduleContext.Provider>
  );
};

export const useSchedule = () => useContext(ScheduleContext);
