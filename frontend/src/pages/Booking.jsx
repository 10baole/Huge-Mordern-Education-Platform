import { useState, useMemo, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import Navbar from "../components/Navbar";
import PaymentPopup from "../components/SchedulePopup";

const API_BASE_URL = "http://10.127.7.145:3000";

// --- Helper: tạo ngày cho Calendar ---
const getCalendarDays = (year, month) => {
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const days = [];
  for (let i = 1; i <= daysInMonth; i++) {
    days.push({ day: i, currentMonth: true });
  }
  return days;
};

// --- Booking Card Component ---
function BookingCard({ booking }) {
  const start = new Date(booking.startTime);
  const isUpcoming = new Date() < start;

  return (
    <div className="bg-white rounded-2xl shadow-md p-5 flex items-center justify-between">
      <div className="flex items-center gap-4">
        <img 
            src={booking.mentor?.image || "https://placehold.co/64x64/e2e8f0/475569?text=M"} 
            alt={booking.mentor?.name}
            className="w-16 h-16 rounded-full object-cover border"
        />
        <div>
          <h2 className="font-semibold text-lg">{booking.mentor?.name}</h2>
          <div className="flex items-center gap-4 text-sm text-gray-600 mt-2">
            <span>{start.toLocaleDateString("vi-VN")}</span>
            <span>
              {start.toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" })}
            </span>
            <span
              className={`px-3 py-1 text-xs rounded-lg font-medium ${
                isUpcoming ? "bg-black text-white" : "bg-green-100 text-green-700"
              }`}
            >
              {isUpcoming ? "Sắp diễn ra" : "Đã hoàn thành"}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

// --- Main Page Component ---
export default function BookingPage() {
  const navigate = useNavigate();
  const token = localStorage.getItem("token");
  const [mentors, setMentors] = useState([]);
  
  // Rename 'bookings' to 'myBookings' for clarity
  const [myBookings, setMyBookings] = useState([]); 
  
  // ✅ NEW STATE: Holds busy slots for the CURRENTLY selected mentor
  const [mentorBusySlots, setMentorBusySlots] = useState([]); 

  const todayStart = useMemo(() => {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    return d;
  }, []);

  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(todayStart.toDateString());
  const [selectedTime, setSelectedTime] = useState("");
  const [selectedMentorId, setSelectedMentorId] = useState(null);
  const [isMonthChanging, setIsMonthChanging] = useState(false);
  const [activeTab, setActiveTab] = useState("findMentor");
  
  const [showPaymentPopup, setShowPaymentPopup] = useState(false);
  const [bookingInfo, setBookingInfo] = useState(null);

  const selectedMentor = useMemo(
    () => mentors.find((m) => m.mentor_id === selectedMentorId),
    [selectedMentorId, mentors]
  );

  const currentMonth = currentDate.getMonth();
  const currentYear = currentDate.getFullYear();
  const calendarDays = useMemo(
    () => getCalendarDays(currentYear, currentMonth),
    [currentYear, currentMonth]
  );
  const monthName = new Date(currentYear, currentMonth).toLocaleDateString("vi-VN", { month: "long" });

  // --- Fetch mentors ---
  const fetchMentors = async () => {
    try {
      const res = await axios.get(`${API_BASE_URL}/api/mentors`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setMentors(res.data);
      if (res.data.length > 0 && !selectedMentorId) {
         setSelectedMentorId(res.data[0].mentor_id);
      }
    } catch (err) {
      console.error("❌ Lỗi khi tải mentors:", err);
    }
  };

  // --- Fetch MY bookings (Renamed function) ---
  const fetchMyBookings = async () => {
    try {
      const res = await axios.get(`${API_BASE_URL}/api/schedules`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setMyBookings(res.data);
    } catch (err) {
      console.error("❌ Lỗi khi tải lịch cá nhân:", err);
    }
  };

  // --- ✅ NEW FETCH: Get busy slots for a specific mentor ---
  const fetchMentorBusySlots = async (mentorId) => {
      if (!mentorId) return;
      try {
          // This API is public, so no token needed strictly, but good to have if you add guards later
          const res = await axios.get(`${API_BASE_URL}/api/schedules/mentor/${mentorId}/busy`);
          setMentorBusySlots(res.data);
      } catch (err) {
          console.error(`❌ Lỗi khi tải lịch bận của mentor ${mentorId}:`, err);
      }
  }

  // Initial data load
  useEffect(() => {
    fetchMentors();
    fetchMyBookings();
  }, []);

  // ✅ Trigger fetch when selected mentor changes
  useEffect(() => {
      if (selectedMentorId) {
          // Clear previous selection to avoid bugs
          setSelectedTime("");
          // Fetch new mentor's busy schedule
          fetchMentorBusySlots(selectedMentorId);
      }
  }, [selectedMentorId]);

  const handleMonthChange = (direction) => {
    setIsMonthChanging(true);
    setTimeout(() => {
      setCurrentDate(
        new Date(currentDate.getFullYear(), currentDate.getMonth() + direction, 1)
      );
      setIsMonthChanging(false);
    }, 200);
  };

  const handleBooking = (e) => {
    e.preventDefault();
    if (!selectedDate || !selectedTime || !selectedMentor) return;
    
    const selectedSlot = selectedMentor.availabilitySlots?.find((slot) => {
      const slotDateStr = new Date(slot.availableStartTime).toDateString();
      const slotTimeStr = new Date(slot.availableStartTime).toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
        hour12: false,
      });
      return slotDateStr === selectedDate && slotTimeStr === selectedTime;
    });

    if (!selectedSlot) {
        alert("Đã có lỗi xảy ra: Không tìm thấy khung giờ này. Vui lòng tải lại trang.");
        return;
    }

    setBookingInfo({
      date: selectedDate,
      time: selectedTime,
      mentorName: selectedMentor.name,
      slotId: selectedSlot.id,
    });

    setShowPaymentPopup(true);
  };

  // --- ✅ UPDATED LOGIC: Use mentorBusySlots to disable buttons ---
  const bookedTimesForSelectedDate = useMemo(() => {
    // If no date selected or no busy slots loaded yet, return empty
    if (!selectedDate || !mentorBusySlots) return [];

    const targetDateStr = new Date(selectedDate).toDateString();

    // Filter busy slots that match the selected date
    return mentorBusySlots
      .filter(slot => new Date(slot.startTime).toDateString() === targetDateStr)
      .map(slot => new Date(slot.startTime).toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
        hour12: false,
      }));
  }, [mentorBusySlots, selectedDate]);

  // --- render ---
  return (
    <div className="bg-gray-50 min-h-screen pt-24 font-sans">
      <Navbar />
      <div className="max-w-6xl mx-auto p-6">
        <h1 className="text-3xl font-bold mb-8 text-gray-900">Đặt lịch Mentor</h1>

        {/* Tabs */}
        <div className="flex border-b border-gray-200 mb-8">
          <button
            onClick={() => setActiveTab("findMentor")}
            className={`px-6 py-3 text-base font-medium transition-all ${
              activeTab === "findMentor"
                ? "text-blue-600 border-b-2 border-blue-600"
                : "text-gray-500 hover:text-gray-900"
            }`}
          >
            Tìm Mentor
          </button>
          <button
            onClick={() => setActiveTab("myBookings")}
            className={`px-6 py-3 text-base font-medium transition-all flex items-center ${
              activeTab === "myBookings"
                ? "text-blue-600 border-b-2 border-blue-600"
                : "text-gray-500 hover:text-gray-900"
            }`}
          >
            Lịch đã đặt
            {myBookings.length > 0 && (
                <span className="ml-2 px-2.5 py-0.5 text-xs bg-gray-900 text-white rounded-full">
                {myBookings.length}
                </span>
            )}
          </button>
        </div>

        <div className={`grid gap-8 ${activeTab === "findMentor" ? "lg:grid-cols-3" : "grid-cols-1"}`}>
          {/* Mentor List / Booking List */}
          <div className={`${activeTab === "findMentor" ? "lg:col-span-2" : "col-span-1"} space-y-4`}>
            {activeTab === "findMentor"
              ? mentors.map((mentor) => (
                  <div
                    key={mentor.mentor_id}
                    onClick={() => setSelectedMentorId(mentor.mentor_id)}
                    className={`bg-white rounded-2xl shadow-sm p-5 flex items-start justify-between cursor-pointer hover:shadow-md transition-all border-2 ${
                      selectedMentorId === mentor.mentor_id
                        ? "border-blue-500 bg-blue-50/10"
                        : "border-transparent"
                    }`}
                  >
                    <div className="flex items-start gap-4">
                      <img 
                        src={mentor.image || "https://placehold.co/64x64/e2e8f0/475569?text=M"} 
                        alt={mentor.name}
                        className="w-16 h-16 rounded-full object-cover border-2 border-gray-100"
                       />
                      <div>
                        <h2 className="font-bold text-lg text-gray-900">{mentor.name}</h2>
                        <p className="text-sm text-gray-600 mt-1 line-clamp-2">
                          {mentor.description}
                        </p>
                        <div className="mt-3 flex items-center gap-2">
                            <span className="px-2 py-1 bg-blue-100 text-blue-700 text-xs font-medium rounded-md">
                                {mentor.job || "Mentor"}
                            </span>
                            <p className="text-sm font-semibold text-gray-900">
                            {mentor.rate?.toLocaleString("vi-VN")}đ / giờ
                            </p>
                        </div>
                      </div>
                    </div>
                  </div>
                ))
              : (
                  myBookings.length > 0 ? (
                    myBookings.map((b) => <BookingCard key={b.schedule_id} booking={b} />)
                  ) : (
                      <div className="text-center py-12 text-gray-500">
                          Bạn chưa có lịch đặt nào.
                      </div>
                  )
              )}
          </div>

          {/* Booking Sidebar */}
          {activeTab === "findMentor" && selectedMentor && (
            <div className="lg:col-span-1 bg-white rounded-2xl shadow-lg p-6 border border-gray-100 h-fit sticky top-24">
              <div className="flex items-center gap-4 mb-6 pb-6 border-b border-gray-100">
                 <img 
                    src={selectedMentor.image || "https://placehold.co/48x48/e2e8f0/475569?text=M"} 
                    alt={selectedMentor.name}
                    className="w-14 h-14 rounded-full object-cover border"
                />
                <div>
                  <p className="font-bold text-lg text-gray-900">{selectedMentor.name}</p>
                  <p className="text-blue-600 font-medium">{selectedMentor.rate?.toLocaleString("vi-VN")}đ/giờ</p>
                </div>
              </div>

              {/* Calendar */}
              <div className="mb-6">
                <div className="flex items-center justify-between mb-4">
                  <button onClick={() => handleMonthChange(-1)} className="p-1.5 hover:bg-gray-100 rounded-full transition">◀</button>
                  <div className={`text-base font-semibold capitalize transition-opacity duration-200 ${isMonthChanging ? "opacity-0" : "opacity-100"}`}>
                      {monthName} {currentYear}
                  </div>
                  <button onClick={() => handleMonthChange(1)} className="p-1.5 hover:bg-gray-100 rounded-full transition">▶</button>
                </div>

                <div className="grid grid-cols-7 text-xs font-medium text-center text-gray-400 mb-2">
                  <span>CN</span><span>T2</span><span>T3</span><span>T4</span><span>T5</span><span>T6</span><span>T7</span>
                </div>

                <div className={`grid grid-cols-7 gap-1 text-sm transition-opacity duration-200 ${isMonthChanging ? "opacity-50" : "opacity-100"}`}>
                  {calendarDays.map((dayObj, i) => {
                    const d = new Date(currentYear, currentMonth, dayObj.day);
                    const disabled = d < todayStart;
                    const isSelected = new Date(selectedDate).toDateString() === d.toDateString();

                    return (
                      <button key={i} disabled={!dayObj.currentMonth || disabled}
                        onClick={() => {
                          if (dayObj.currentMonth && !disabled) {
                            setSelectedDate(d.toDateString());
                            setSelectedTime("");
                          }
                        }}
                        className={`w-full aspect-square flex items-center justify-center rounded-full transition-all ${
                          isSelected
                            ? "bg-blue-600 text-white font-semibold shadow-md scale-105"
                            : disabled
                            ? "text-gray-300 cursor-not-allowed"
                            : "text-gray-700 hover:bg-blue-50 hover:text-blue-600"
                        }`}
                      >
                        {dayObj.day}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Time Slots */}
              <div className="mb-6">
                <h3 className="text-sm font-semibold text-gray-900 mb-3">Giờ khả dụng</h3>
                <div className="grid grid-cols-2 gap-2.5">
                  {(() => {
                    const slotsForSelectedDate =
                      selectedMentor.availabilitySlots?.filter((slot) => {
                        const slotDate = new Date(slot.availableStartTime).toDateString();
                        return slotDate === new Date(selectedDate).toDateString();
                      }) || [];

                    if (slotsForSelectedDate.length === 0) {
                      return (
                        <p className="text-sm text-gray-500 col-span-2 text-center py-4 bg-gray-50 rounded-xl">
                          Không có lịch trống ngày này.
                        </p>
                      );
                    }

                    return slotsForSelectedDate.map((slot, i) => {
                      const start = new Date(slot.availableStartTime);
                      const time = start.toLocaleTimeString([], {
                        hour: "2-digit",
                        minute: "2-digit",
                        hour12: false,
                      });
                      
                      // ✅ Uses the new logic that includes EVERYONE's bookings
                      const isBooked = bookedTimesForSelectedDate.includes(time);

                      return (
                        <button
                          key={slot.id || i}
                          disabled={isBooked}
                          onClick={() => setSelectedTime(time)}
                          className={`py-2.5 px-3 border rounded-xl font-medium text-sm transition-all ${
                            isBooked
                              ? "bg-gray-100 text-gray-400 cursor-not-allowed border-gray-200"
                              : selectedTime === time
                              ? "bg-blue-600 text-white border-blue-600 shadow-sm"
                              : "hover:border-blue-500 hover:text-blue-600 border-gray-200 text-gray-700 bg-white"
                          }`}
                        >
                          {time}
                        </button>
                      );
                    });
                  })()}
                </div>
              </div>

              <button
                onClick={handleBooking}
                disabled={!selectedDate || !selectedTime}
                className={`w-full py-3 rounded-xl font-semibold text-sm transition-all ${
                  selectedDate && selectedTime
                    ? "bg-gray-900 text-white hover:bg-gray-800 hover:shadow-lg"
                    : "bg-gray-200 text-gray-500 cursor-not-allowed"
                }`}
              >
                Tiếp tục thanh toán
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Payment Popup */}
      {showPaymentPopup && (
        <PaymentPopup
          bookingInfo={bookingInfo}
          onClose={() => setShowPaymentPopup(false)}
          onSuccess={() => {
            setShowPaymentPopup(false);
            // ✅ REFRESH BOTH MY BOOKINGS AND MENTOR BUSY SLOTS
            fetchMyBookings(); 
            if (selectedMentorId) {
                fetchMentorBusySlots(selectedMentorId);
            }
            setActiveTab("myBookings");
          }}
        />
      )}
    </div>
  );
}