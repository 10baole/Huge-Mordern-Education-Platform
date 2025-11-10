import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import { useCourses } from "../context/CourseContext";
import { useCart } from "../context/CartContext";

export default function CourseDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { courses } = useCourses();
  const { addToCart } = useCart();

  const [course, setCourse] = useState(null);
  const [activeTab, setActiveTab] = useState("overview");

  useEffect(() => {
    if (courses && courses.length > 0) {
      const found = courses.find((c) => c.id?.toString() === id);
      setCourse(found);
    }
  }, [courses, id]);

  const handleBuyNow = async () => {
    try {
      await addToCart(course.id);
      navigate("/checkout", { state: { courseId: course.id } });
    } catch (err) {
      alert("❌ Lỗi khi mua khóa học!");
      console.error(err);
    }
  };

  const handleAddToCart = async () => {
    try {
      await addToCart(course.id);
      alert("✅ Đã thêm khóa học vào giỏ hàng!");
    } catch (err) {
      alert("❌ Lỗi khi thêm vào giỏ!");
      console.error(err);
    }
  };

  if (!course)
    return (
      <div className="flex items-center justify-center h-screen">
        <p>⏳ Đang tải khóa học...</p>
      </div>
    );

  return (
    <div className="bg-white min-h-screen pt-20">
      <Navbar />

      <div className="w-full mx-auto grid md:grid-cols-3 gap-8 p-8">
        {/* 🔹 Cột trái: Nội dung khóa */}
        <div className="md:col-span-2">
          <img
            src={course.image}
            alt={course.title}
            className="w-full h-96 object-cover rounded-2xl shadow mb-6"
          />

          <div className="flex items-center gap-4 text-sm text-gray-600 mb-2">
            <span className="px-2 py-1 border rounded-full">{course.category}</span>
            <span className="px-2 py-1 border rounded-full">{course.level}</span>
            {course.tag && (
              <span
                className={`px-2 py-1 rounded-full ${
                  course.tag === "Bestseller"
                    ? "bg-orange-100 text-orange-600"
                    : "bg-green-100 text-green-600"
                }`}
              >
                {course.tag}
              </span>
            )}
          </div>

          <h1 className="text-3xl font-bold mb-2">{course.title}</h1>
          <p className="text-gray-700 mb-4">
            Giảng viên: <span className="font-medium">{course.mentor}</span>
          </p>
          <p className="text-gray-700 mb-6">{course.description}</p>

          <div className="flex items-center gap-4 mb-4">
            <span className="text-yellow-500 text-xl">⭐ {course.rating || 4.8}</span>
            <span className="text-gray-600">
              {course.studentsEnrolled || 1000} học viên
            </span>
          </div>

          {/* Tabs */}
          <div className="border-b mb-6 flex gap-6 text-lg">
            {["overview", "resources"].map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`pb-2 capitalize ${
                  activeTab === tab
                    ? "border-b-2 border-black font-semibold"
                    : "text-gray-500"
                }`}
              >
                {tab === "overview" ? "Tổng quan" : "Tài liệu"}
              </button>
            ))}
          </div>

          {/* Nội dung tab */}
          {activeTab === "overview" && (
            <div className="p-6 rounded-2xl shadow bg-white mb-10">
              <h2 className="text-2xl font-semibold mb-4">Nội dung khóa học</h2>
              <ul className="space-y-3 text-gray-700 mb-6 list-disc list-inside">
                <li>Học từ cơ bản đến nâng cao với phương pháp dễ hiểu</li>
                <li>Bài tập thực hành sau mỗi bài học</li>
                <li>Đề thi thử và lời giải chi tiết</li>
                <li>Tài liệu PDF có thể tải về học offline</li>
                <li>Hỗ trợ 1-1 từ giảng viên qua chat</li>
              </ul>
            </div>
          )}
        </div>

        {/* 🔹 Cột phải: Thanh mua */}
        <div className="space-y-4 md:sticky top-20 md:max-w-[400px]">
          <div className="p-6 rounded-2xl shadow bg-white">
            <p className="text-3xl font-bold mb-4 text-black">
              {(course.price || 0).toLocaleString("vi-VN") + "₫"}
            </p>

            <button
              onClick={handleBuyNow}
              className="w-full py-4 text-lg rounded-lg bg-black text-white hover:bg-gray-800 transition mb-3"
            >
              Mua ngay
            </button>

            <button
              onClick={handleAddToCart}
              className="w-full py-4 text-lg rounded-lg border border-gray-300 bg-white text-gray-800 hover:bg-gray-50 transition"
            >
              Thêm vào giỏ
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
