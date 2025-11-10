// import { useState } from "react";
// import { useNavigate } from "react-router-dom";
// import { useAuth } from "../context/AuthContext"; // ✅ dùng AuthContext

// const API_BASE_URL = "http://10.128.16.116:3000";

// export default function Login() {
//   const navigate = useNavigate();
//   const { login } = useAuth(); // ✅ lấy hàm login từ context

//   const [email, setEmail] = useState("");
//   const [password, setPassword] = useState("");
//   const [loading, setLoading] = useState(false);
//   const [error, setError] = useState("");

//   const handleLogin = async (e) => {
//     e.preventDefault();
//     setLoading(true);
//     setError("");

//     try {
//       const res = await fetch(`${API_BASE_URL}/api/auth/login`, {
//         method: "POST",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify({ email, password }),
//       });

//       const data = await res.json();

//       if (!res.ok) {
//         setError(data.message || "Sai thông tin đăng nhập");
//         setLoading(false);
//         return;
//       }

//       // ✅ Lưu JWT bằng AuthContext
//       login(data.token);
//       const from = location.state?.from || "/";
//       navigate(from);
//     } catch (err) {
//       setError("Lỗi kết nối server");
//     } finally {
//       setLoading(false);
//     }
//   };

//   return (
//     <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
//       <div className="bg-white p-8 rounded-2xl shadow-xl w-full max-w-md">
//         <h2 className="text-2xl font-bold mb-6 text-center text-gray-800">Đăng nhập</h2>

//         {error && (
//           <div className="p-3 mb-4 text-sm text-red-700 bg-red-100 rounded-lg">
//             {error}
//           </div>
//         )}

//         <form onSubmit={handleLogin} className="space-y-4">
//           <div>
//             <label className="text-gray-600 text-sm">Email</label>
//             <input
//               type="email"
//               className="w-full mt-1 p-3 border rounded-xl focus:ring-2 focus:ring-blue-500"
//               placeholder="nhap email cua ban"
//               value={email}
//               onChange={(e) => setEmail(e.target.value)}
//               required
//             />
//           </div>

//           <div>
//             <label className="text-gray-600 text-sm">Mật khẩu</label>
//             <input
//               type="password"
//               className="w-full mt-1 p-3 border rounded-xl focus:ring-2 focus:ring-blue-500"
//               placeholder="••••••••"
//               value={password}
//               onChange={(e) => setPassword(e.target.value)}
//               required
//             />
//           </div>

//           <button
//             type="submit"
//             className={`w-full py-3 rounded-xl font-semibold text-white transition
//               ${loading ? "bg-gray-400 cursor-not-allowed" : "bg-black hover:bg-gray-800"}`}
//             disabled={loading}
//           >
//             {loading ? "Đang đăng nhập..." : "Đăng nhập"}
//           </button>
//         </form>

//         <p className="text-center text-sm text-gray-600 mt-4">
//           Chưa có tài khoản?{" "}
//           <button
//             className="text-blue-600 font-medium hover:underline"
//             onClick={() => navigate("/register")}
//           >
//             Đăng ký
//           </button>
//         </p>
//       </div>
//     </div>
//   );
// }


// import { useState, useMemo, useEffect } from "react";
// import axios from "axios";
// import Navbar from "../components/Navbar";

// const API_BASE_URL = "http://10.127.7.145:3000";

// // --- Helper ---
// const getCalendarDays = (year, month) => {
//   const date = new Date(year, month, 1);
//   const startDay = date.getDay();
//   const daysInMonth = new Date(year, month + 1, 0).getDate();
//   const days = [];
//   const prevMonthDays = new Date(year, month, 0).getDate();

//   for (let i = startDay - 1; i >= 0; i--) {
//     days.push({ day: prevMonthDays - i, currentMonth: false });
//   }
//   for (let i = 1; i <= daysInMonth; i++) {
//     days.push({ day: i, currentMonth: true });
//   }
//   const remainingSlots = days.length % 7;
//   for (let i = 1; i <= (remainingSlots === 0 ? 0 : 7 - remainingSlots); i++) {
//     days.push({ day: i, currentMonth: false });
//   }
//   return days;
// };

// // --- Booking Card ---
// function BookingCard({ booking }) {
//   const start = new Date(booking.startTime);
//   const isUpcoming = new Date() < start;

//   return (
//     <div className="bg-white rounded-2xl shadow-md p-5 flex items-center justify-between">
//       <div className="flex items-center gap-4">
//         <div className="w-16 h-16 bg-gray-200 rounded-full flex-shrink-0"></div>
//         <div>
//           <h2 className="font-semibold text-lg">{booking.mentor?.name}</h2>
//           <div className="flex items-center gap-4 text-sm text-gray-600 mt-2">
//             <span>{start.toLocaleDateString()}</span>
//             <span>{start.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</span>
//             <span
//               className={`px-3 py-1 text-xs rounded-lg font-medium ${
//                 isUpcoming ? "bg-black text-white" : "bg-green-100 text-green-700"
//               }`}
//             >
//               {isUpcoming ? "Sắp diễn ra" : "Đã hoàn thành"}
//             </span>
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// }

// export default function BookingPage() {
//   const token = localStorage.getItem("token");

//   const todayStart = useMemo(() => {
//     const d = new Date();
//     d.setHours(0, 0, 0, 0);
//     return d;
//   }, []);

//   const [currentDate, setCurrentDate] = useState(new Date());
//   const [selectedDate, setSelectedDate] = useState(todayStart.toDateString());
//   const [selectedTime, setSelectedTime] = useState("");
//   const [success, setSuccess] = useState(false);
//   const [activeTab, setActiveTab] = useState("findMentor");
//   const [bookings, setBookings] = useState([]);
//   const [mentors, setMentors] = useState([]);
//   const [selectedMentorId, setSelectedMentorId] = useState(null);

//   // --- Lấy danh sách lịch đã đặt ---
//   const fetchBookings = async () => {
//     if (!token) return;
//     try {
//       const res = await axios.get(`${API_BASE_URL}/api/schedules`, {
//         headers: { Authorization: `Bearer ${token}` },
//       });
//       console.group("📦 GET /api/schedules");
//       console.log(res.data);
//       console.groupEnd();
//       setBookings(res.data);
//     } catch (err) {
//       console.error("Lỗi khi tải lịch:", err);
//     }
//   };

//   // --- Lấy danh sách mentor thật từ API ---
//   const fetchMentors = async () => {
//     try {
//       const res = await axios.get(`${API_BASE_URL}/api/mentors`, {
//         headers: { Authorization: `Bearer ${token}` },
//       });

//       console.group("📦 GET /api/mentors");
//       console.log("Mentor data:", res.data);
//       console.groupEnd();

//       // ✅ Chuyển đổi dữ liệu availabilitySlots về đúng cấu trúc
//       const normalizedMentors = res.data.map((m) => ({
//         ...m,
//         availability:
//           m.availabilitySlots?.map((slot) => ({
//             schedule_id: slot.id,
//             startTime: slot.availableStartTime,
//             endTime: slot.availableEndTime,
//           })) || [],
//       }));

//       setMentors(normalizedMentors);
//       if (normalizedMentors.length > 0)
//         setSelectedMentorId(normalizedMentors[0].mentor_id);
//     } catch (err) {
//       console.error("Lỗi khi tải mentors:", err);
//     }
//   };

//   useEffect(() => {
//     fetchBookings();
//     fetchMentors();
//   }, [token]);

//   const currentMonth = currentDate.getMonth();
//   const currentYear = currentDate.getFullYear();
//   const calendarDays = useMemo(
//     () => getCalendarDays(currentYear, currentMonth),
//     [currentYear, currentMonth]
//   );
//   const monthName = currentDate.toLocaleDateString("vi-VN", { month: "long" });

//   const selectedMentor = mentors.find((m) => m.mentor_id === selectedMentorId);

//   // --- Đặt lịch ---
//   const handleBooking = async (e) => {
//     e.preventDefault();
//     if (!token) {
//       alert("Bạn chưa đăng nhập");
//       return;
//     }
//     if (!selectedMentor || !selectedDate || !selectedTime) {
//       alert("Vui lòng chọn mentor, ngày và giờ!");
//       return;
//     }

//     const localDate = new Date(`${selectedDate}T${selectedTime}:00`);
//     const timezoneOffset = -localDate.getTimezoneOffset();
//     const offsetHours = String(Math.floor(timezoneOffset / 60)).padStart(2, "0");
//     const offsetMinutes = String(timezoneOffset % 60).padStart(2, "0");
//     const offset = `+${offsetHours}:${offsetMinutes}`;

//     const startTimeStr = `${selectedDate}T${selectedTime}:00${offset}`;
//     const startTime = new Date(startTimeStr);
//     const endTime = new Date(startTime.getTime() + 60 * 60 * 1000);

//     const payload = {
//       mentorId: selectedMentor.mentor_id,
//       startTime: startTimeStr,
//       endTime: endTime.toISOString(),
//     };

//     console.group("📤 POST /api/schedules");
//     console.log("Payload:", payload);
//     console.groupEnd();

//     try {
//       const res = await axios.post(`${API_BASE_URL}/api/schedules`, payload, {
//         headers: { Authorization: `Bearer ${token}` },
//       });
//       console.group("✅ POST /api/schedules - Response");
//       console.log(res.data);
//       console.groupEnd();

//       alert("✅ Đặt lịch thành công!");
//       setSuccess(true);
//       setSelectedTime("");
//       await fetchBookings();
//     } catch (err) {
//       console.group("❌ POST /api/schedules - Error");
//       console.log(err.response?.status, err.response?.data);
//       console.groupEnd();

//       if (err.response?.status === 409) {
//         alert("Khung giờ này đã có người khác đặt. Vui lòng chọn giờ khác.");
//         await fetchBookings();
//       } else {
//         alert("Đặt lịch thất bại.");
//       }
//     }
//   };

//   // --- UI ---
//   return (
//     <div className="bg-gray-50 min-h-screen pt-24">
//       <Navbar />
//       <div className="max-w-5xl mx-auto p-6">
//         <h1 className="text-2xl font-bold mb-6">Đặt lịch Mentor</h1>

//         {/* Tabs */}
//         <div className="flex border-b border-gray-300 mb-6">
//           <button
//             onClick={() => setActiveTab("findMentor")}
//             className={`px-4 py-2 text-lg font-semibold ${
//               activeTab === "findMentor"
//                 ? "text-blue-600 border-b-2 border-blue-600"
//                 : "text-gray-500 hover:text-gray-700"
//             }`}
//           >
//             Tìm Mentor
//           </button>
//           <button
//             onClick={() => setActiveTab("myBookings")}
//             className={`px-4 py-2 text-lg font-semibold relative ${
//               activeTab === "myBookings"
//                 ? "text-blue-600 border-b-2 border-blue-600"
//                 : "text-gray-500 hover:text-gray-700"
//             }`}
//           >
//             Lịch đã đặt
//             <span className="ml-1 px-2 py-0.5 text-xs bg-black text-white rounded-full font-normal">
//               {bookings.length}
//             </span>
//           </button>
//         </div>

//         <div className={`grid gap-6 ${activeTab === "findMentor" ? "grid-cols-3" : "grid-cols-1"}`}>
//           {/* Mentor list */}
//           <div className={`${activeTab === "findMentor" ? "col-span-2" : "col-span-1"} space-y-4`}>
//             {activeTab === "findMentor"
//               ? mentors.map((m) => (
//                   <div
//                     key={m.mentor_id}
//                     onClick={() => setSelectedMentorId(m.mentor_id)}
//                     className={`bg-white rounded-2xl shadow p-5 flex flex-col gap-2 cursor-pointer hover:shadow-lg transition border-2 ${
//                       selectedMentorId === m.mentor_id
//                         ? "border-blue-600"
//                         : "border-transparent"
//                     }`}
//                   >
//                     <div className="flex items-center gap-4">
//                       <div className="w-16 h-16 bg-gray-200 rounded-full"></div>
//                       <div>
//                         <h2 className="font-semibold text-lg">{m.name}</h2>
//                         <p className="text-sm text-gray-500">{m.description}</p>
//                         <p className="text-sm text-gray-600">Rate: {m.rate}đ/giờ</p>
//                       </div>
//                     </div>

//                     {/* ✅ Hiển thị lịch khả dụng */}
//                     {m.availability?.length > 0 ? (
//                       <div className="mt-2 text-sm text-gray-500">
//                         <p className="font-medium text-gray-700">Lịch khả dụng:</p>
//                         {m.availability.map((slot) => (
//                           <p key={slot.schedule_id}>
//                             {new Date(slot.startTime).toLocaleString("vi-VN", {
//                               dateStyle: "short",
//                               timeStyle: "short",
//                             })}{" "}
//                             →{" "}
//                             {new Date(slot.endTime).toLocaleTimeString("vi-VN", {
//                               hour: "2-digit",
//                               minute: "2-digit",
//                             })}
//                           </p>
//                         ))}
//                       </div>
//                     ) : (
//                       <p className="mt-2 text-sm text-gray-400">
//                         Mentor chưa có lịch khả dụng.
//                       </p>
//                     )}
//                   </div>
//                 ))
//               : bookings.map((b) => <BookingCard key={b.schedule_id} booking={b} />)}
//           </div>

//           {/* Sidebar */}
//           {activeTab === "findMentor" && selectedMentor && (
//             <div className="col-span-1 bg-white rounded-2xl shadow p-6 border">
//               <h2 className="font-medium mb-3">Chọn ngày & giờ</h2>
//               <div className="mb-4">
//                 <p className="font-semibold">{selectedMentor.name}</p>
//                 <p className="text-gray-500 text-sm">{selectedMentor.rate}đ/giờ</p>
//               </div>

//               <form onSubmit={handleBooking}>
//                 <label className="block text-sm mb-2 font-medium">Ngày</label>
//                 <input
//                   type="date"
//                   className="border rounded-lg px-3 py-2 w-full mb-3"
//                   onChange={(e) => setSelectedDate(e.target.value)}
//                 />
//                 <label className="block text-sm mb-2 font-medium">Giờ</label>
//                 <input
//                   type="time"
//                   className="border rounded-lg px-3 py-2 w-full mb-4"
//                   onChange={(e) => setSelectedTime(e.target.value)}
//                 />
//                 <button
//                   type="submit"
//                   disabled={!selectedDate || !selectedTime}
//                   className={`w-full py-2 rounded-lg font-medium ${
//                     selectedDate && selectedTime
//                       ? "bg-blue-600 text-white hover:bg-blue-700"
//                       : "bg-gray-200 text-gray-500 cursor-not-allowed"
//                   }`}
//                 >
//                   Đặt lịch
//                 </button>
//               </form>

//               {success && (
//                 <div className="p-3 mt-3 bg-green-100 text-green-700 rounded-lg text-sm font-medium">
//                   ✅ Đặt lịch thành công!
//                 </div>
//               )}
//             </div>
//           )}
//         </div>
//       </div>
//     </div>
//   );
// }

// import { useState, useMemo, useEffect } from "react";
// import { useNavigate } from "react-router-dom";
// import axios from "axios";
// import Navbar from "../components/Navbar";

// const API_BASE_URL = "http://10.128.16.116:3000";

// // --- Helper: tạo ngày cho Calendar ---
// const getCalendarDays = (year, month) => {
//   const daysInMonth = new Date(year, month + 1, 0).getDate();
//   const days = [];

//   // chỉ thêm các ngày của tháng hiện tại
//   for (let i = 1; i <= daysInMonth; i++) {
//     days.push({ day: i, currentMonth: true });
//   }

//   return days;
// };

// // --- Booking Card Component ---
// function BookingCard({ booking }) {
//   const start = new Date(booking.startTime);
//   const isUpcoming = new Date() < start;

//   return (
//     <div className="bg-white rounded-2xl shadow-md p-5 flex items-center justify-between">
//       <div className="flex items-center gap-4">
//         <div className="w-16 h-16 bg-gray-200 rounded-full flex-shrink-0"></div>
//         <div>
//           <h2 className="font-semibold text-lg">{booking.mentor.name}</h2>
//           <div className="flex items-center gap-4 text-sm text-gray-600 mt-2">
//             <span>{start.toLocaleDateString()}</span>
//             <span>
//               {start.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
//             </span>
//             <span
//               className={`px-3 py-1 text-xs rounded-lg font-medium ${
//                 isUpcoming ? "bg-black text-white" : "bg-green-100 text-green-700"
//               }`}
//             >
//               {isUpcoming ? "Sắp diễn ra" : "Đã hoàn thành"}
//             </span>
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// }

// // --- Main Page Component ---
// export default function BookingPage() {
//   const navigate = useNavigate();
//   const token = localStorage.getItem("token");
//   const [mentors, setMentors] = useState([]);
//   const [bookings, setBookings] = useState([]);

//   const todayStart = useMemo(() => {
//     const d = new Date();
//     d.setHours(0, 0, 0, 0);
//     return d;
//   }, []);

//   const [currentDate, setCurrentDate] = useState(new Date());
//   const [selectedDate, setSelectedDate] = useState(todayStart.toDateString());
//   const [selectedTime, setSelectedTime] = useState("");
//   const [selectedMentorId, setSelectedMentorId] = useState(null);
//   const [isMonthChanging, setIsMonthChanging] = useState(false);
//   const [activeTab, setActiveTab] = useState("findMentor");
//   const [success, setSuccess] = useState(false);

//   const selectedMentor = useMemo(
//     () => mentors.find((m) => m.mentor_id === selectedMentorId),
//     [selectedMentorId, mentors]
//   );

//   const currentMonth = currentDate.getMonth();
//   const currentYear = currentDate.getFullYear();
//   const calendarDays = useMemo(
//     () => getCalendarDays(currentYear, currentMonth),
//     [currentYear, currentMonth]
//   );
//   const monthName = currentDate.toLocaleDateString("en-US", { month: "long" });

//   // --- Fetch mentors ---
//   const fetchMentors = async () => {
//     try {
//       console.log("📦 GET /api/mentors");
//       const res = await axios.get(`${API_BASE_URL}/api/mentors`, {
//         headers: { Authorization: `Bearer ${token}` },
//       });

//       console.log("Mentor data:", res.data);
//       setMentors(res.data);
//       if (res.data.length > 0) setSelectedMentorId(res.data[0].mentor_id);
//     } catch (err) {
//       console.error("❌ Lỗi khi tải mentors:", err);
//     }
//   };

//   // --- Fetch bookings ---
//   const fetchBookings = async () => {
//     try {
//       console.log("📦 GET /api/schedules");
//       const res = await axios.get(`${API_BASE_URL}/api/schedules`, {
//         headers: { Authorization: `Bearer ${token}` },
//       });
//       console.log("Booking data:", res.data);
//       setBookings(res.data);
//     } catch (err) {
//       console.error("❌ Lỗi khi tải lịch:", err);
//     }
//   };

//   useEffect(() => {
//     fetchMentors();
//     fetchBookings();
//   }, []);

//   const handleMonthChange = (direction) => {
//     setIsMonthChanging(true);
//     setTimeout(() => {
//       setCurrentDate(
//         new Date(currentDate.getFullYear(), currentDate.getMonth() + direction, 1)
//       );
//       setIsMonthChanging(false);
//       setSelectedDate(todayStart.toDateString());
//       setSelectedTime("");
//       setSuccess(false);
//     }, 200);
//   };

//   // --- Booking handler ---
//   const handleBooking = async (e) => {
//     e.preventDefault();
//     if (!selectedMentor || !selectedDate || !selectedTime) {
//       alert("Vui lòng chọn đủ mentor, ngày và giờ!");
//       return;
//     }

//     try {
//       const start = new Date(`${selectedDate} ${selectedTime}`);
//       const end = new Date(start.getTime() + 60 * 60 * 1000);

//       const payload = {
//         mentorId: selectedMentor.mentor_id,
//         startTime: start.toISOString(),
//         endTime: end.toISOString(),
//       };

//       console.log("📤 POST /api/schedules");
//       console.log("Payload:", payload);

//       const res = await axios.post(`${API_BASE_URL}/api/schedules`, payload, {
//         headers: { Authorization: `Bearer ${token}` },
//       });

//       console.log("✅ Success:", res.data);
//       // Không thông báo thành công, chỉ chuyển sang trang thanh toán
//       await fetchBookings();
//       navigate("/SchedulePay");
//     } catch (err) {
//       console.log("❌ Error:", err.response?.data || err.message);
//       if (err.response?.status === 409) {
//         alert("Khung giờ này mentor không khả dụng!");
//       } else {
//         alert("Đặt lịch thất bại!");
//       }
//     }
//   };

//   // --- booked slots ---
//   const bookedTimesForSelectedDate = useMemo(() => {
//     if (!selectedDate || !selectedMentorId) return [];
//     return bookings
//       .filter(
//         (b) =>
//           b.mentor?.mentor_id === selectedMentorId &&
//           new Date(b.startTime).toDateString() === selectedDate
//       )
//       .map((b) =>
//         new Date(b.startTime).toLocaleTimeString([], {
//           hour: "2-digit",
//           minute: "2-digit",
//           hour12: false,
//         })
//       );
//   }, [bookings, selectedMentorId, selectedDate]);

//   // --- render ---
//   return (
//     <div className="bg-gray-50 min-h-screen pt-24">
//       <Navbar />
//       <div className="max-w-5xl mx-auto p-6">
//         <h1 className="text-2xl font-bold mb-6">Đặt lịch Mentor</h1>

//         {/* Tabs */}
//         <div className="flex border-b border-gray-300 mb-6">
//           <button
//             onClick={() => setActiveTab("findMentor")}
//             className={`px-4 py-2 text-lg font-semibold ${
//               activeTab === "findMentor"
//                 ? "text-blue-600 border-b-2 border-blue-600"
//                 : "text-gray-500 hover:text-gray-700"
//             }`}
//           >
//             Tìm Mentor
//           </button>
//           <button
//             onClick={() => setActiveTab("myBookings")}
//             className={`px-4 py-2 text-lg font-semibold relative ${
//               activeTab === "myBookings"
//                 ? "text-blue-600 border-b-2 border-blue-600"
//                 : "text-gray-500 hover:text-gray-700"
//             }`}
//           >
//             Lịch đã đặt
//             <span className="ml-1 px-2 py-0.5 text-xs bg-black text-white rounded-full font-normal">
//               {bookings.length}
//             </span>
//           </button>
//         </div>

//         <div className={`grid gap-6 ${activeTab === "findMentor" ? "grid-cols-3" : "grid-cols-1"}`}>
//           {/* Mentor List */}
//           <div className={`${activeTab === "findMentor" ? "col-span-2" : "col-span-1"} space-y-4`}>
//             {activeTab === "findMentor"
//               ? mentors.map((mentor) => (
//                   <div
//                     key={mentor.mentor_id}
//                     onClick={() => setSelectedMentorId(mentor.mentor_id)}
//                     className={`bg-white rounded-2xl shadow p-5 flex items-center justify-between cursor-pointer hover:shadow-lg transition border-2 ${
//                       selectedMentorId === mentor.mentor_id
//                         ? "border-blue-600"
//                         : "border-transparent"
//                     }`}
//                   >
//                     <div className="flex items-center gap-4">
//                       <div className="w-16 h-16 bg-gray-200 rounded-full flex-shrink-0"></div>
//                       <div>
//                         <h2 className="font-semibold text-lg">{mentor.name}</h2>
//                         <p className="text-sm text-gray-500 mt-0.5">
//                           {mentor.description}
//                         </p>
//                         <p className="text-sm text-gray-400">
//                           Rate: {mentor.rate.toLocaleString("vi-VN")}đ/giờ
//                         </p>
//                       </div>
//                     </div>
//                   </div>
//                 ))
//               : bookings.map((b) => <BookingCard key={b.schedule_id} booking={b} />)}
//           </div>

//           {/* Booking Sidebar */}
//           {activeTab === "findMentor" && selectedMentor && (
//             <div className="col-span-1 bg-white rounded-2xl shadow p-6 min-h-[500px] border">
//               <h2 className="text-sm font-medium mb-3">Chọn ngày & giờ</h2>

//               <div className="flex items-center gap-3 mb-6 border-b pb-4">
//                 <div className="w-10 h-10 bg-gray-200 rounded-full flex-shrink-0"></div>
//                 <div>
//                   <p className="font-semibold text-base">{selectedMentor.name}</p>
//                   <p className="text-sm text-gray-500">{selectedMentor.rate}đ/giờ</p>
//                 </div>
//               </div>

//               <div className="mb-6">
//                 <div className="flex items-center justify-between mb-4">
//                   <button onClick={() => handleMonthChange(-1)} className="text-gray-600 hover:bg-gray-100 p-2 rounded-full">◀</button>
//                   <div className={`text-base font-semibold transition-opacity duration-200 ${isMonthChanging ? "opacity-0" : "opacity-100"}`}>{monthName} {currentYear}</div>
//                   <button onClick={() => handleMonthChange(1)} className="text-gray-600 hover:bg-gray-100 p-2 rounded-full">▶</button>
//                 </div>

//                 <div className="grid grid-cols-7 text-xs font-semibold text-center text-gray-500 mb-2">
//                   <span>CN</span><span>T2</span><span>T3</span><span>T4</span><span>T5</span><span>T6</span><span>T7</span>
//                 </div>

//                 <div className="grid grid-cols-7 gap-1 text-sm text-center transition-opacity duration-200">
//                   {calendarDays.map((dayObj, i) => {
//                     const d = new Date(currentYear, currentMonth, dayObj.day);
//                     const disabled = d < todayStart;
//                     const active = new Date(selectedDate).toDateString() === d.toDateString();

//                     return (
//                       <button key={i} disabled={!dayObj.currentMonth || disabled}
//                         onClick={() => {
//                           if (dayObj.currentMonth && !disabled) {
//                             setSelectedDate(d.toDateString());
//                             setSelectedTime("");
//                           }
//                         }}
//                         className={`w-full h-9 flex items-center justify-center rounded-full ${
//                           active
//                             ? "bg-blue-600 text-white shadow-lg"
//                             : disabled
//                             ? "text-gray-300"
//                             : "text-gray-800 hover:bg-gray-100"
//                         }`}
//                       >
//                         {dayObj.day}
//                       </button>
//                     );
//                   })}
//                 </div>
//               </div>

// <div className="mb-4">
//   <h3 className="text-base font-semibold mb-3">Khung giờ khả dụng:</h3>

//   <div className="grid grid-cols-2 gap-2">
//     {(() => {
//       // Lọc slot theo đúng ngày được chọn
//       const slotsForSelectedDate =
//         selectedMentor.availabilitySlots?.filter((slot) => {
//           const slotDate = new Date(slot.availableStartTime).toDateString();
//           return slotDate === new Date(selectedDate).toDateString();
//         }) || [];

//       if (slotsForSelectedDate.length === 0) {
//         return (
//           <p className="text-sm text-gray-500 col-span-2">
//             Mentor chưa có lịch khả dụng cho ngày này.
//           </p>
//         );
//       }

//       return slotsForSelectedDate.map((slot, i) => {
//         const start = new Date(slot.availableStartTime);
//         const time = start.toLocaleTimeString([], {
//           hour: "2-digit",
//           minute: "2-digit",
//           hour12: false,
//         });

//         const isBooked = bookedTimesForSelectedDate.includes(time);

//         return (
//           <button
//             key={i}
//             disabled={isBooked}
//             onClick={() => setSelectedTime(time)}
//             className={`py-2 px-4 border rounded-xl font-medium text-sm transition ${
//               isBooked
//                 ? "bg-gray-200 text-gray-500 cursor-not-allowed"
//                 : selectedTime === time
//                 ? "bg-blue-600 text-white"
//                 : "hover:bg-blue-50 text-gray-800"
//             }`}
//           >
//             {time} {isBooked && "(Đã đặt)"}
//           </button>
//         );
//       });
//     })()}
//   </div>
// </div>


//               <form onSubmit={handleBooking}>
//                 <button
//                   type="submit"
//                   disabled={!selectedDate || !selectedTime}
//                   className={`w-full py-2.5 rounded-xl font-medium text-sm ${
//                     selectedDate && selectedTime
//                       ? "bg-blue-600 text-white hover:bg-blue-700"
//                       : "bg-gray-200 text-gray-500 cursor-not-allowed"
//                   }`}
//                 >
//                   Đặt lịch
//                 </button>
//               </form>
//             </div>
//           )}
//         </div>
//       </div>
//     </div>
//   );
// }
