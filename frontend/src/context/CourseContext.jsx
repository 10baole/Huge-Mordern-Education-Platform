import { createContext, useContext, useEffect, useState } from "react";
import axios from "axios";

const CourseContext = createContext();

export const CourseProvider = ({ children }) => {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchCourses = async () => {
      const token = localStorage.getItem("token");

      const apiUrl = token
        ? "http://10.127.7.145:3000/api/courses/except" // ✅ private (nếu có token)
        : "http://10.127.7.145:3000/api/courses"; // ✅ public (nếu không token)

      try {
        const res = await axios.get(apiUrl, {
          headers: token
            ? { Authorization: `Bearer ${token}` }
            : {}, // ❌ Không thêm header nếu không có token
        });

        setCourses(res.data);
      } catch (err) {
        console.error("Lỗi tải dữ liệu khóa học:", err);
        setError(err);
      } finally {
        setLoading(false);
      }
    };

    fetchCourses();
  }, []);

  return (
    <CourseContext.Provider value={{ courses, loading, error, }}>
      {children}
    </CourseContext.Provider>
  );
};

export const useCourses = () => useContext(CourseContext);
