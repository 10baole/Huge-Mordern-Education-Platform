import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";
import { useCourses } from "../context/CourseContext";
import { useNotifications } from "../context/NotificationContext"; // 👈 Thêm dòng này

export default function Navbar() {
  const [openMenu, setOpenMenu] = useState(false);
  const [openNoti, setOpenNoti] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const menuRef = useRef(null);
  const notiRef = useRef(null);
  const searchRef = useRef(null);

  const navigate = useNavigate();
  const { cartItems, fetchCart } = useCart();
  const { user, logout } = useAuth();
  const { courses } = useCourses();
  const { notifications, unreadCount, fetchNotifications, markAsRead } = useNotifications();

  const isLoggedIn = !!user;

  // 🟢 Khi login thì load giỏ hàng
  useEffect(() => {
    if (isLoggedIn) {
      fetchCart?.();
    }
  }, [isLoggedIn]);

  // 🟢 Khi mở dropdown thông báo thì tự động fetch lại
  useEffect(() => {
    if (openNoti && isLoggedIn) {
      fetchNotifications();
    }
  }, [openNoti, isLoggedIn]);

  // 🟢 Đóng menu/notification/search khi click ra ngoài
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) setOpenMenu(false);
      if (notiRef.current && !notiRef.current.contains(e.target)) setOpenNoti(false);
      if (searchRef.current && !searchRef.current.contains(e.target)) setSearchResults([]);
    };
    document.addEventListener("click", handleClickOutside);
    return () => document.removeEventListener("click", handleClickOutside);
  }, []);

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  const handleSearchChange = (e) => {
    const query = e.target.value;
    setSearchQuery(query);
    if (!query) return setSearchResults([]);

    const filtered = courses.filter(
      (course) =>
        course.title.toLowerCase().includes(query.toLowerCase()) ||
        (course.mentor?.toLowerCase().includes(query.toLowerCase()))
    );
    setSearchResults(filtered);
  };

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-8 py-4 bg-white shadow-md">
      {/* Logo */}
      <div
        className="flex items-center space-x-3 cursor-pointer"
                onClick={() => {
          if (window.location.pathname === "/") {
            window.location.reload(); // reload lại nếu đang ở Home
          } else {
            navigate("/");
          }
        }}
      >
        <img src="/logo2.png" alt="logo" className="w-10 h-10" />
        <span className="font-inter font-bold text-lg text-black hover:text-blue-600 transition">
          EduPlatform
        </span>
      </div>

      {/* Search bar */}
      <div className="relative w-1/2" ref={searchRef}>
        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-lg">🔍</span>
        <input
          type="text"
          placeholder="Tìm khóa học, mentor, chủ đề..."
          className="w-full border rounded-full pl-10 pr-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
          value={searchQuery}
          onChange={handleSearchChange}
        />
        {searchResults.length > 0 && (
          <div className="absolute top-full mt-1 w-full bg-white shadow-lg rounded-lg max-h-60 overflow-y-auto z-50">
            {searchResults.map((item) => (
              <div
                key={item.id}
                className="flex items-center px-4 py-2 hover:bg-gray-100 cursor-pointer"
                onClick={() => {
                  navigate(`/course/${item.id}`);
                  setSearchQuery("");
                  setSearchResults([]);
                }}
              >
                <img
                  src={item.image || "/default-course.png"}
                  alt={item.title}
                  className="w-10 h-10 object-cover rounded mr-3"
                />
                <div className="flex flex-col">
                  <span className="font-medium text-gray-800">{item.title}</span>
                  {item.mentor && (
                    <span className="text-sm text-gray-500">{item.mentor}</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Right side */}
      <div className="flex items-center space-x-6 relative">
        {/* Notification */}
        {isLoggedIn && (
          <div className="relative cursor-pointer" ref={notiRef}>
            {unreadCount > 0 && (
              <span
                className="absolute -top-1 -right-2 bg-black text-white text-xs rounded-full px-1"
                onClick={() => setOpenNoti(!openNoti)}
              >
                {unreadCount}
              </span>
            )}
            <span onClick={() => setOpenNoti(!openNoti)}>🔔</span>

            {openNoti && (
              <div className="absolute right-0 mt-3 w-80 bg-white rounded-lg shadow-lg border border-gray-100 overflow-hidden animate-fadeIn z-50">
                <div className="p-3 font-semibold border-b text-gray-700 flex justify-between items-center">
                  <span>Thông báo</span>
                </div>

                {notifications.length === 0 ? (
                  <div className="p-4 text-sm text-gray-500 text-center">
                    Không có thông báo nào.
                  </div>
                ) : (
                  notifications.map((n) => (
                    <div
                      key={n.notification_id}
                      className={`px-4 py-3 border-b last:border-none hover:bg-gray-50 cursor-pointer ${
                        !n.is_read ? "bg-blue-50" : ""
                      }`}
                      onClick={() => {
                        markAsRead(n.notification_id);
                        setOpenNoti(false);
                      }}
                    >
                      <p className="text-sm text-gray-800">{n.content}</p>
                      <span className="text-xs text-gray-400">
                        {new Date(n.created_at).toLocaleString()}
                      </span>
                    </div>
                  ))
                )}
              </div>
            )}
          </div>
        )}

        {/* Cart */}
        {isLoggedIn && (
          <div className="relative cursor-pointer" onClick={() => navigate("/cart")}>
            {cartItems?.length > 0 && (
              <span className="absolute -top-1 -right-2 bg-black text-white text-xs rounded-full px-1">
                {cartItems.length}
              </span>
            )}
            🛒
          </div>
        )}

        {/* Login/Register */}
        {!isLoggedIn && (
          <div className="flex items-center gap-4">
            <button
              className="text-gray-700 hover:text-blue-600 font-medium"
              onClick={() => navigate("/login")}
            >
              Đăng nhập
            </button>
            <button
              className="bg-blue-600 text-white px-4 py-2 rounded-full hover:bg-blue-700 font-medium"
              onClick={() => navigate("/register")}
            >
              Đăng ký
            </button>
          </div>
        )}

        {/* Avatar menu */}
        {isLoggedIn && (
          <div className="relative" ref={menuRef}>
            <img
              src="https://i.pravatar.cc/40"
              className="rounded-full w-8 h-8 cursor-pointer"
              onClick={() => setOpenMenu(!openMenu)}
            />
            {openMenu && (
              <div className="absolute right-0 mt-2 w-48 bg-white shadow-lg rounded-lg border overflow-hidden">
                <button
                  onClick={() => navigate("/account")}
                  className="w-full px-4 py-2 text-left hover:bg-gray-100"
                >
                  Tài khoản của tôi
                </button>
                <button
                  onClick={() => navigate("/my-courses")}
                  className="w-full px-4 py-2 text-left hover:bg-gray-100"
                >
                  Khóa học của tôi
                </button>
                <button
                  onClick={() => navigate("/Booking")}
                  className="w-full px-4 py-2 text-left hover:bg-gray-100"
                >
                  Lịch đặt
                </button>
                <button
                  onClick={() => navigate("/assignments")}
                  className="w-full px-4 py-2 text-left hover:bg-gray-100"
                >
                  Bài tập của tôi
                </button>
                <button
                  onClick={() => navigate("/settings")}
                  className="w-full px-4 py-2 text-left hover:bg-gray-100"
                >
                  Cài đặt
                </button>
                <hr />
                <button
                  onClick={handleLogout}
                  className="w-full px-4 py-2 text-left text-red-500 hover:bg-gray-100"
                >
                  Đăng xuất
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </nav>
  );
}
