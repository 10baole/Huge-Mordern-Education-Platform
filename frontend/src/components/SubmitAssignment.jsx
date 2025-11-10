import React, { useState } from "react";

export default function SubmitAssignmentModal({ isOpen, onClose, onSubmit }) {
  const [files, setFiles] = useState([]);
  const [title, setTitle] = useState("");
  const [desc, setDesc] = useState("");
  const [deadline, setDeadline] = useState("");

  if (!isOpen) return null;

  const handleFileChange = (e) => {
    const selected = Array.from(e.target.files);
    const formatted = selected.map(file => ({
      id: Math.random(),
      file,
      preview: null
    }));
    setFiles(prev => [...prev, ...formatted]);
  };

  const removeFile = (id) => {
    setFiles(prev => prev.filter(f => f.id !== id));
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    const newAssignment = {
      id: Date.now(),
      title,
      description: desc,
      createdBy: new Date().toLocaleDateString("vi-VN"),
      deadline: deadline || null,
      files: files.length,
      status: "Chờ xử lý",
      mentor: null,
    };

    onSubmit(newAssignment); 
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black bg-opacity-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl w-full max-w-lg shadow-2xl flex flex-col max-h-[90vh]">
        
        <div className="flex items-center justify-between p-6 border-b flex-shrink-0">
          <h2 className="text-xl font-bold">Gửi bài tập mới</h2>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-900 transition">✕</button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4 overflow-y-auto flex-grow">

          <p className="text-sm text-gray-500 mb-4">
            Mentor sẽ phản hồi trong 24 giờ.
          </p>

          <div>
            <label className="block text-sm font-semibold mb-1">Tiêu đề</label>
            <input 
              className="w-full px-4 py-3 border rounded-xl"
              placeholder="VD: Bài tích phân chương 3"
              value={title}
              onChange={e => setTitle(e.target.value)}
              required 
            />
          </div>

          <div>
            <label className="block text-sm font-semibold mb-1">Mô tả chi tiết</label>
            <textarea 
              rows="4" 
              className="w-full px-4 py-3 border rounded-xl"
              placeholder="Mô tả vấn đề..."
              value={desc}
              onChange={e => setDesc(e.target.value)}
              required 
            />
          </div>

          <div>
            <label className="block text-sm font-semibold mb-1">Deadline (tùy chọn)</label>
            <input 
              className="w-full px-4 py-3 border rounded-xl"
              placeholder="dd/mm/yyyy, --:--"
              value={deadline}
              onChange={e => setDeadline(e.target.value)}
            />
          </div>

          <label className="border-2 border-dashed border-gray-300 rounded-xl p-8 text-center bg-gray-50 hover:bg-gray-100 transition cursor-pointer">
            <p className="text-sm font-medium text-gray-700">Kéo thả hoặc click để chọn file</p>
            <p className="text-xs text-gray-500">PDF, PNG, JPG, DOC (tối đa 10MB)</p>
            <input type="file" className="hidden" multiple onChange={handleFileChange} />
          </label>

          {files.length > 0 && (
            <div className="mt-3 space-y-2">
              {files.map(f => (
                <div key={f.id} className="flex items-center justify-between bg-gray-100 p-2 rounded-lg">
                  <span className="text-sm truncate max-w-[150px]">{f.file.name}</span>
                  <button onClick={() => removeFile(f.id)} className="text-red-500 hover:text-red-600 text-sm font-bold">✕</button>
                </div>
              ))}
            </div>
          )}
        </form>

        <div className="flex justify-end p-6 border-t flex-shrink-0 gap-3">
          <button onClick={onClose} className="px-6 py-2 border rounded-xl text-gray-700">Hủy</button>
          <button onClick={handleSubmit} className="px-6 py-2 bg-black text-white rounded-xl">
            Gửi
          </button>
        </div>
      </div>
    </div>
  );
}
