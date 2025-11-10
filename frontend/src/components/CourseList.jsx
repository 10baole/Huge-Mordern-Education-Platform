import { useNavigate } from "react-router-dom";
import { formatCurrency } from "../utils/formatCurrency";
import { Star, Users } from "lucide-react";

export default function CourseList({ courses }) {
  const navigate = useNavigate();

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
      {courses.map((course) => (
        <div
          key={course.id}
          className="bg-white rounded-2xl shadow-sm border border-gray-100 hover:shadow-lg transition cursor-pointer overflow-hidden relative"
          onClick={() => navigate(`/course/${course.id}`)}
        >
          {/* Ảnh + nhãn "Mới" */}
        <div className="relative w-full aspect-[20/12] overflow-hidden">
          <img
            src={course.image}
            alt={course.title}
            className="absolute inset-0 w-full h-full object-cover"
          />
            {course.tag && (
              <span
                className={`absolute top-3 left-3 text-white text-xs font-semibold px-2 py-1 rounded-md
                  ${course.tag === "Mới"
                    ? "bg-green-500"
                    : course.tag === "Bestseller"
                    ? "bg-yellow-500"
                    : "bg-blue-500"
                  }`}
              >
                {course.tag}
              </span>
            )}

          </div>

          {/* Nội dung khóa học */}
          <div className="p-4 space-y-2">
            {/* Tên khóa học */}
            <h3 className="font-semibold text-base text-gray-900 line-clamp-2">
              {course.title}
            </h3>

            {/* Giảng viên */}
            <div className="flex items-center gap-2 text-sm text-gray-600">
              <img
                src={
                  course.mentorAvatar ||
                  "https://api.dicebear.com/7.x/avataaars/svg?seed=" +
                    encodeURIComponent(course.mentor)
                }
                alt={course.mentor}
                className="w-6 h-6 rounded-full object-cover"
              />
              <span className="font-medium">{course.mentor}</span>
            </div>

            {/* Đánh giá + Học viên */}
            <div className="flex items-center gap-4 text-gray-500 text-sm mt-2">
              <div className="flex items-center gap-1">
                <Star size={14} className="text-yellow-400" />
                <span className="text-gray-800 font-medium">
                  {course.rating}
                </span>
                <span className="text-gray-400 text-xs">
                  ({course.studentsEnrolled})
                </span>
              </div>

              <div className="flex items-center gap-1">
                <Users size={14} />
                <span>{course.studentsEnrolled}</span>
              </div>
            </div>

            {/* Tag */}
            <div className="flex gap-2 mt-2 flex-wrap">
              <span className="text-xs bg-gray-100 text-gray-700 px-2 py-1 rounded-md">
                {course.level}
              </span>
              <span className="text-xs bg-gray-100 text-gray-700 px-2 py-1 rounded-md">
                {course.document}
              </span>
            </div>

            {/* Giá */}
            <div className="flex justify-start items-center mt-3">
              <span className="font-semibold text-gray-900 text-lg">
                {formatCurrency(course.price)}
              </span>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
