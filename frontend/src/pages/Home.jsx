import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import HeroSection from "../components/HeroSection";
import FilterSidebar from "../components/FilterSideBar";
import CourseList from "../components/CourseList";
import { useCourses } from "../context/CourseContext";

export default function Home() {
  const { courses, loading, error } = useCourses();
  const [selected, setSelected] = useState([]);
  const [priceRange, setPriceRange] = useState(2000000);
  const [currentPage, setCurrentPage] = useState(1);
  const [searchQuery, setSearchQuery] = useState(""); // ✅ thêm state tìm kiếm
  const coursesPerPage = 6;

  const categories = Array.from(new Set(courses.map((c) => c.category)));
  const navigate = useNavigate();


  const toggleCategory = (cat) => {
    setSelected((prev) =>
      prev.includes(cat) ? prev.filter((c) => c !== cat) : [...prev, cat]
    );
    setCurrentPage(1);
  };

  // ✅ Lọc theo danh mục + giá + từ khóa tìm kiếm
  const filteredCourses = courses.filter((c) => {
    const inCategory =
      selected.length === 0 || selected.includes(c.category);
    const inPrice = !priceRange || c.price <= priceRange;
    const inSearch =
      !searchQuery ||
      c.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.mentor.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.category.toLowerCase().includes(searchQuery.toLowerCase());
    return inCategory && inPrice && inSearch;
  });

  // ✅ Phân trang
  const totalPages = Math.ceil(filteredCourses.length / coursesPerPage);
  const startIndex = (currentPage - 1) * coursesPerPage;
  const paginatedCourses = filteredCourses.slice(
    startIndex,
    startIndex + coursesPerPage
  );

  useEffect(() => {
    if (totalPages > 0 && currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [totalPages, currentPage]);

  const handlePageChange = (page) => {
    if (page >= 1 && page <= totalPages) setCurrentPage(page);
  };

  if (loading)
    return <p className="text-center mt-10">Đang tải dữ liệu khóa học...</p>;
  if (error)
    return (
      <p className="text-center text-red-500 mt-10">
        Lỗi tải dữ liệu: {error.message}
      </p>
    );

  return (
    <div className="bg-gray-50 min-h-screen">
      <Navbar />

      <div className="pt-20">
        {/* ✅ Truyền hàm tìm kiếm */}
        <HeroSection onSearch={setSearchQuery} />
      </div>

      <div className="flex w-full min-h-screen">
        <FilterSidebar
          categories={categories}
          selected={selected}
          onChange={toggleCategory}
          priceRange={priceRange}
          onPriceChange={setPriceRange}
        />

        <main className="flex-1 p-8">
          <div className="flex justify-between items-center mb-6">
            <h2 className="font-semibold text-xl">Khóa học phổ biến</h2>
            <p className="text-sm text-gray-500">
              {filteredCourses.length} khóa học
            </p>
          </div>

          {/* ✅ Nếu không có khóa học nào */}
          {filteredCourses.length === 0 ? (
            <p className="text-gray-500 text-center mt-10">
              Không tìm thấy khóa học nào phù hợp 😢
            </p>
          ) : (
            <CourseList courses={paginatedCourses} />
          )}

          {/* ✅ Phân trang */}
          {totalPages > 1 && (
            <div className="flex justify-center items-center mt-8 gap-2">
              <button
                onClick={() => handlePageChange(currentPage - 1)}
                disabled={currentPage === 1}
                className="px-4 py-2 border rounded-md text-gray-600 hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Trước
              </button>
              {[...Array(totalPages)].map((_, i) => (
                <button
                  key={i + 1}
                  onClick={() => handlePageChange(i + 1)}
                  className={`px-4 py-2 border rounded-md transition ${
                    currentPage === i + 1
                      ? "bg-black text-white"
                      : "text-gray-600 hover:bg-gray-100"
                  }`}
                >
                  {i + 1}
                </button>
              ))}
              <button
                onClick={() => handlePageChange(currentPage + 1)}
                disabled={currentPage === totalPages}
                className="px-4 py-2 border rounded-md text-gray-600 hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Sau
              </button>
            </div>
          )}
        </main>
      </div>
             {/* ✅ Section “Tại sao chọn EduPlatform” */}
        <section className="bg-gray-100 py-16 w-full">
          <div className="max-w-6xl mx-auto text-center px-4">
            <h2 className="text-2xl font-semibold mb-12">
              Tại sao chọn <span className="text-indigo-700">EduPlatform?</span>
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-10">
              {/* Card 1 */}
              <div className="flex flex-col items-center text-center">
                <div className="bg-black text-white rounded-full w-16 h-16 flex items-center justify-center text-3xl mb-4">
                  📚
                </div>
                <h3 className="font-semibold mb-2">Khóa học chất lượng</h3>
                <p className="text-gray-600 text-sm max-w-xs mx-auto">
                  Video HD, tài liệu PDF, và bài tập thực hành đầy đủ
                </p>
              </div>

              {/* Card 2 */}
              <div className="flex flex-col items-center text-center">
                <div className="bg-black text-white rounded-full w-16 h-16 flex items-center justify-center text-3xl mb-4">
                  👩‍🏫
                </div>
                <h3 className="font-semibold mb-2">Gia sư 1-1</h3>
                <p className="text-gray-600 text-sm max-w-xs mx-auto">
                  Đặt lịch linh hoạt, học trực tiếp với chuyên gia
                </p>
              </div>

              {/* Card 3 */}
              <div className="flex flex-col items-center text-center">
                <div className="bg-black text-white rounded-full w-16 h-16 flex items-center justify-center text-3xl mb-4">
                  ✏️
                </div>
                <h3 className="font-semibold mb-2">Giải bài tập nhanh</h3>
                <p className="text-gray-600 text-sm max-w-xs mx-auto">
                  Gửi bài, nhận giải đáp chi tiết trong 24h
                </p>
              </div>
            </div>
          </div>
        </section>
        <button
  onClick={() => navigate("/messages")}
  className="fixed bottom-6 right-6 bg-indigo-600 text-white w-14 h-14 rounded-full shadow-xl flex items-center justify-center text-2xl hover:bg-indigo-700 transition"
>
  💬
</button>

          
    </div>
  );
}
