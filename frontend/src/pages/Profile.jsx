import { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import Navbar from "../components/Navbar";

export default function Profile() {
  const { user, logout, updateUserProfile } = useAuth();
  const [name, setName] = useState(user?.name || "");
  const [email, setEmail] = useState(user?.email || "");
  const [phone, setPhone] = useState(user?.phone || "");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");

  // load profile when user changes
  useEffect(() => {
    if (user) {
      setName(user.name || "");
      setEmail(user.email || "");
      setPhone(user.phone || "");
    }
  }, [user]);

  const handleUpdate = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setSuccess("");

    try {
      await updateUserProfile({ name, email, phone });
      setSuccess("Cập nhật thành công ✅");
    } catch (err) {
      setError("Lỗi cập nhật thông tin ❌");
    } finally {
      setLoading(false);
    }
  };

  if (!user) {
    return (
      <div className="min-h-screen flex justify-center items-center text-lg">
        Vui lòng đăng nhập để xem trang này
      </div>
    );
  }

  return (
    <div className="bg-gray-50 min-h-screen pt-16">
      <Navbar />

      <div className="max-w-xl mx-auto mt-10 bg-white p-8 rounded-2xl shadow-lg">
        <h2 className="text-2xl font-bold mb-6">Tài khoản của tôi</h2>

        {success && <div className="p-3 mb-4 bg-green-100 text-green-700 rounded-lg">{success}</div>}
        {error && <div className="p-3 mb-4 bg-red-100 text-red-700 rounded-lg">{error}</div>}

        <form className="space-y-5" onSubmit={handleUpdate}>
          <div>
            <label className="text-sm text-gray-600">Họ tên</label>
            <input
              type="text"
              className="w-full mt-1 p-3 border rounded-xl"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>

          <div>
            <label className="text-sm text-gray-600">Email</label>
            <input
              type="email"
              className="w-full mt-1 p-3 border rounded-xl"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              
            />
          </div>

          <div>
            <label className="text-sm text-gray-600">Số điện thoại</label>
            <input
              type="tel"
              className="w-full mt-1 p-3 border rounded-xl"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className={`w-full py-3 rounded-xl text-white font-semibold ${
              loading ? "bg-gray-400" : "bg-black hover:bg-gray-800"
            }`}
          >
            {loading ? "Đang lưu..." : "Lưu thay đổi"}
          </button>
        </form>
            
      </div>
    </div>
  );
}
