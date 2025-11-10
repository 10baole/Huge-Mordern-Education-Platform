import { useState, useEffect, useRef } from "react";
import axios from "axios";

const API_BASE_URL = "http://10.127.7.145:3000";

export default function Messages() {
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState("");
  const messagesEndRef = useRef(null);

  const token = localStorage.getItem("token");

  // ✅ Load lịch sử chat khi mở trang
  const loadMessages = async () => {
    if (!token) return;

    try {
      const res = await axios.get(`${API_BASE_URL}/api/chat`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      // map backend data sang định dạng UI
      const loadedMessages = res.data.map(msg => ({
        sender: msg.role || "system",
        text: msg.content || "❌ Không có nội dung",
        createdAt: msg.createdAt,
      }));

      setMessages(loadedMessages);
    } catch (err) {
      console.error("Lỗi lấy lịch sử chat:", err);
      setMessages([{ sender: "system", text: "❌ Lỗi tải lịch sử chat" }]);
    }
  };

  useEffect(() => {
    loadMessages();
  }, []);

  // ✅ Auto-scroll xuống cuối khi có tin nhắn mới
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // ✅ Gửi tin nhắn
  const sendMessage = async () => {
    if (!newMessage.trim()) return;

    const userMsg = { sender: "user", text: newMessage };
    setMessages(prev => [...prev, userMsg]);
    setNewMessage("");

    try {
      const res = await axios.post(
        `${API_BASE_URL}/api/chat`,
        { message: newMessage },
        token ? { headers: { Authorization: `Bearer ${token}` } } : {}
      );

      const botText = res.data.content || "Không có phản hồi";
      const botMsg = { sender: res.data.role || "bot", text: botText };
      setMessages(prev => [...prev, botMsg]);
    } catch (error) {
      console.error("Lỗi gửi tin:", error);
      setMessages(prev => [
        ...prev,
        { sender: "system", text: "❌ Lỗi server" }
      ]);
    }
  };

  return (
    <div className="h-[90vh] max-w-4xl mx-auto mt-20 border rounded-xl shadow-xl bg-white flex flex-col">
      {/* header */}
      <div className="p-4 border-b font-bold text-lg">Chat AI hỗ trợ học tập</div>

      {/* chat messages */}
      <div className="flex-1 p-4 overflow-y-auto space-y-3 bg-gray-50">
        {messages.map((m, idx) => (
          <div
            key={idx}
            className={`flex ${m.sender === "bot" ? "justify-start" : "justify-end"}`}
          >
            <div
              className={`px-4 py-2 rounded-xl max-w-md break-words ${
                m.sender === "bot"
                  ? "bg-gray-300"
                  : m.sender === "user"
                  ? "bg-blue-600 text-white"
                  : "bg-red-200"
              }`}
            >
              <b>
                {m.sender === "bot"
                  ? "AI"
                  : m.sender === "user"
                  ? "Bạn"
                  : "System"}
                :
              </b>{" "}
              {m.text}
            </div>
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>

      {/* input */}
      <div className="p-4 border-t flex gap-2 bg-white">
        <input
          className="flex-1 border rounded-full px-4 py-2"
          placeholder="Nhập câu hỏi..."
          value={newMessage}
          onChange={(e) => setNewMessage(e.target.value)}
          onKeyDown={(e) => { if(e.key === "Enter") sendMessage(); }}
        />
        <button className="bg-black text-white px-5 rounded-full" onClick={sendMessage}>
          Gửi
        </button>
      </div>
    </div>
  );
}
