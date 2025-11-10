import { useState } from "react";
import Navbar from "../components/Navbar";
import SubmitAssignmentModal from "../components/SubmitAssignment";

// Summary Data
const getSummaryData = (assignments) => {
  const total = assignments.length;
  const pending = assignments.filter(a => a.status === 'Chờ xử lý').length;
  const inProgress = assignments.filter(a => a.status === 'Đang giải').length;
  const completed = assignments.filter(a => a.status === 'Hoàn thành').length;

  return [
    { title: "Tổng số", value: total },
    { title: "Chờ xử lý", value: pending },
    { title: "Đang giải", value: inProgress },
    { title: "Hoàn thành", value: completed },
  ];
};

export default function AssignmentsPage() {
  const [assignments, setAssignments] = useState([
    {
      id: 1,
      title: "Bài tập tích phân - Chương 3",
      status: "Đang giải",
      description: "Em cần giúp giải 3 bài tập về tích phân từ đề thi thử.",
      createdBy: "10/10/2025",
      deadline: "13/10/2025",
      files: 1,
      mentor: "Thầy Nguyễn Văn An",
    },
    {
      id: 2,
      title: "Python debugging help",
      status: "Chờ xử lý",
      description: "My code has errors when running loops, need assistance.",
      createdBy: "11/10/2025",
      deadline: null,
      files: 2,
      mentor: null,
    },
  ]);

  const summary = getSummaryData(assignments);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // ✅ nhận bài mới từ modal
  const handleAddAssignment = (newAssignment) => {
    setAssignments(prev => [newAssignment, ...prev]);
  };

  return (
    <div className="bg-gray-50 min-h-screen pt-24">
      <Navbar />

      <div className="max-w-6xl mx-auto p-6">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-2xl font-bold">Hàng đợi bài tập</h1>
          <button 
            onClick={() => setIsModalOpen(true)}
            className="px-4 py-2 bg-black text-white rounded-xl"
          >
            + Gửi bài tập mới
          </button>
        </div>

        {/* Summary */}
        <div className="grid grid-cols-4 gap-6 mb-8">
          {summary.map(item => (
            <div key={item.title} className="bg-white rounded-xl shadow p-5">
              <p className="text-sm text-gray-500">{item.title}</p>
              <p className="text-3xl font-bold">{item.value}</p>
            </div>
          ))}
        </div>

        {/* List */}
        <div className="space-y-6">
          {assignments.map(a => (
            <AssignmentCard key={a.id} assignment={a} />
          ))}
        </div>
      </div>

      <SubmitAssignmentModal 
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleAddAssignment}
      />
    </div>
  );
}

// Card Component
function AssignmentCard({ assignment }) {
  return (
    <div className="bg-white rounded-xl shadow p-6">
      <div className="flex justify-between mb-2">
        <h2 className="text-xl font-semibold">{assignment.title}</h2>
        <span className="text-sm bg-gray-200 px-3 py-1 rounded-full">{assignment.status}</span>
      </div>

      <p className="text-gray-700 mb-2">{assignment.description}</p>

      <div className="text-sm text-gray-500 flex gap-6">
        <span>Tạo: {assignment.createdBy}</span>
        {assignment.deadline && <span>Deadline: {assignment.deadline}</span>}
        <span>{assignment.files} file</span>
      </div>
    </div>
  );
}
