export default function CourseCard({ course }) {
  return (
    <div className="bg-white shadow rounded-lg overflow-hidden hover:shadow-lg transition">
      <img src={course.image} alt={course.title} className="w-full h-48 object-cover" />
      <div className="p-4">
        {course.tag && (
          <span
            className={`text-xs font-semibold px-2 py-1 rounded ${
              course.tag === "Bestseller"
                ? "bg-orange-100 text-orange-600"
                : "bg-green-100 text-green-600"
            }`}
          >
            {course.tag}
          </span>
        )}
        <h3 className="mt-2 font-semibold text-lg">{course.title}</h3>
        <p className="text-sm text-gray-600">{course.category}</p>
      </div>
    </div>
  );
}
