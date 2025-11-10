import { useState } from "react";

export default function HeroSection({ onSearch }) {
  const [query, setQuery] = useState("");

  const handleSearch = (e) => {
    const value = e.target.value;
    setQuery(value);
    onSearch(value); // gọi callback từ Home để lọc danh sách
  };

  return (
    <div className="bg-gradient-to-r from-gray-900 to-gray-800 text-white py-20 text-center w-full">
      <h2 className="text-xl md:text-2xl">
        Học tập không giới hạn cùng <b>EduPlatform</b>
      </h2>
      <p className="mt-2 text-gray-300 text-sm md:text-base">
        Khóa học chất lượng cao, gia sư 1-1, và giải đáp bài tập nhanh chóng
      </p>

      <div className="mt-6 flex flex-col sm:flex-row justify-center items-center gap-2 px-4">
        <input
          type="text"
          value={query}
          onChange={handleSearch}
          placeholder="Tìm kiếm khóa học, kỹ năng..."
          className="w-full sm:w-96 px-4 py-2 rounded-lg text-black focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        <button
          className="w-full sm:w-auto bg-white text-gray-900 px-6 py-2 rounded-lg font-semibold hover:bg-gray-200 transition"
          onClick={() => onSearch(query)}
        >
          Bắt đầu học
        </button>
      </div>
    </div>
  );
}
