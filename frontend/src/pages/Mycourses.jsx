import React, { useEffect, useState } from "react";
import axios from "axios";
import { useAuth } from "../context/AuthContext";
import Navbar from "../components/Navbar";
import { useNavigate } from "react-router-dom";

const API_URL = "http://10.127.7.145:3000/api/enrollments";

function CourseCard({ course, navigate }) {
  return (
    <div className="bg-white rounded-2xl shadow-lg transition duration-200 overflow-hidden hover:shadow-xl">
      <div className="flex">
        {/* Thumbnail */}
        <div
          className="w-2/5 h-auto bg-gray-200 flex-shrink-0"
          style={{ backgroundImage: `url(${course.thumbnail_url})`, backgroundSize: "cover" }}
        />

        {/* Content */}
        <div className="w-full p-5 flex flex-col justify-between">
          <div>
            <h2 className="text-lg font-semibold text-gray-900 line-clamp-2">
              {course.title}
            </h2>

            <p className="text-sm text-gray-500 mt-2 line-clamp-2">
              {course.description}
            </p>

            <p className="text-sm font-semibold text-indigo-600 mt-3">
              {(course.price ?? 0).toLocaleString("vi-VN")}đ
            </p>

            <p className="text-xs text-gray-400 mt-1">
              Đăng ký ngày: {new Date(course.enrollment_date).toLocaleDateString("vi-VN")}
            </p>
          </div>

<button
  className="mt-4 w-full px-4 py-2 bg-black text-white rounded-xl text-sm font-medium hover:bg-gray-800 transition"
  onClick={() => {
    // Hàm chuyển tiếng Việt có dấu sang không dấu
    const removeVietnameseTones = (str) => {
      str = str.replace(/à|á|ạ|ả|ã|â|ầ|ấ|ậ|ẩ|ẫ|ă|ằ|ắ|ặ|ẳ|ẵ/g, "a");
      str = str.replace(/è|é|ẹ|ẻ|ẽ|ê|ề|ế|ệ|ể|ễ/g, "e");
      str = str.replace(/ì|í|ị|ỉ|ĩ/g, "i");
      str = str.replace(/ò|ó|ọ|ỏ|õ|ô|ồ|ố|ộ|ổ|ỗ|ơ|ờ|ớ|ợ|ở|ỡ/g, "o");
      str = str.replace(/ù|ú|ụ|ủ|ũ|ư|ừ|ứ|ự|ử|ữ/g, "u");
      str = str.replace(/ỳ|ý|ỵ|ỷ|ỹ/g, "y");
      str = str.replace(/đ/g, "d");
      // Xóa dấu thanh
      str = str.replace(/À|Á|Ạ|Ả|Ã|Â|Ầ|Ấ|Ậ|Ẩ|Ẫ|Ă|Ằ|Ắ|Ặ|Ẳ|Ẵ/g, "A");
      str = str.replace(/È|É|Ẹ|Ẻ|Ẽ|Ê|Ề|Ế|Ệ|Ể|Ễ/g, "E");
      str = str.replace(/Ì|Í|Ị|Ỉ|Ĩ/g, "I");
      str = str.replace(/Ò|Ó|Ọ|Ỏ|Õ|Ô|Ồ|Ố|Ộ|Ổ|Ỗ|Ơ|Ờ|Ớ|Ợ|Ở|Ỡ/g, "O");
      str = str.replace(/Ù|Ú|Ụ|Ủ|Ũ|Ư|Ừ|Ứ|Ự|Ử|Ữ/g, "U");
      str = str.replace(/Ỳ|Ý|Ỵ|Ỷ|Ỹ/g, "Y");
      str = str.replace(/Đ/g, "D");
      // Xóa ký tự đặc biệt, giữ lại chữ, số, dấu cách
      str = str.replace(/[^a-zA-Z0-9 ]/g, "");
      return str;
    };

    const fileName =
      removeVietnameseTones(course.title)
        .toLowerCase()
        .replace(/\s+/g, "_") + ".zip"; // thay khoảng trắng bằng dấu gạch dưới

    const filePath = "/docs.zip";
    const link = document.createElement("a");
    link.href = filePath;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }}
>
  Tải tài liệu
</button>
        </div>
      </div>
    </div>
  );
}

export default function MyCourses() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [courses, setCourses] = useState([]);

  useEffect(() => {
    if (!user) return;
    const fetchCourses = async () => {
      try {
        const token = localStorage.getItem("token");
        const res = await axios.get(API_URL, {
          headers: { Authorization: `Bearer ${token}` },
        });

        const formatted = res.data.map((en) => ({
          course_id: en.course.course_id,
          title: en.course.title,
          description: en.course.description,
          thumbnail_url: en.course.thumbnail_url,
          price: en.course?.price ?? 0,
          enrollment_date: en.enrollment_date,
        }));

        setCourses(formatted);
      } catch (e) {
        console.error(e);
      }
    };
    fetchCourses();
  }, [user]);

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center flex-col gap-4">
        <p className="text-gray-700 text-lg">⚠️ Bạn cần đăng nhập để xem khóa học</p>
        <button
          onClick={() => navigate("/login")}
          className="px-6 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-500"
        >
          Đăng nhập
        </button>
      </div>
    );
  }

  return (
    <div className="bg-gray-50 min-h-screen pt-24">
      <Navbar />
      <div className="max-w-5xl mx-auto p-6">
        <h1 className="text-2xl font-bold mb-6">Khóa học của tôi</h1>

        <div className="space-y-6">
          {courses.length ? (
            courses.map((course) => (
              <CourseCard key={course.course_id} course={course} navigate={navigate} />
            ))
          ) : (
            <div className="text-center p-10 bg-white rounded-xl text-gray-500">
              Bạn chưa đăng ký khóa học nào
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
