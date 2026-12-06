import React, { useEffect, useState, useRef, useContext } from "react";
import { Trash2, Mail, Archive } from "lucide-react";
import api from "../../axiosConfig";
import { MessagesContext } from "./AdminLayout"; // пътят според структурата

interface InquiryMessage {
  _id: string;
  name: string;
  company?: string;
  email: string;
  phone?: string;
  subject: string;
  message: string;
  isRead: boolean;
  isArchived: boolean;
  createdAt: string;
  archivedAt?: string | null;
  remainingMs?: number; // за countdown
}

const Messages: React.FC = () => {
  const [messages, setMessages] = useState<InquiryMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState<"all" | "read" | "unread" | "archived">("all");

  const audioRef = useRef<HTMLAudioElement>(null);
  const { newMessage } = useContext(MessagesContext);

  // Зареждане на съобщения
  useEffect(() => {
    const fetchMessages = async () => {
      try {
        const res = await api.get<InquiryMessage[]>("/messages");
        const msgs = res.data.map(msg => {
          if (msg.isArchived && msg.archivedAt) {
            const totalMs = 30 * 24 * 60 * 60 * 1000; // 30 дни
            const remaining = new Date(msg.archivedAt).getTime() + totalMs - Date.now();
            return { ...msg, remainingMs: remaining > 0 ? remaining : 0 };
          }
          return msg;
        });
        setMessages(msgs);
      } catch (err) {
        console.error("Грешка при зареждане на съобщения:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchMessages();
  }, []);

  // Добавяне на ново съобщение от контекста
  useEffect(() => {
    if (newMessage) {
      setMessages(prev => [newMessage, ...prev]);
      audioRef.current?.play().catch(err => console.log("Audio blocked until user interaction:", err));
    }
  }, [newMessage]);

  // Countdown за архивирани съобщения
  useEffect(() => {
    const interval = setInterval(() => {
      setMessages(prev =>
        prev.map(msg => {
          if (msg.isArchived && msg.archivedAt) {
            const totalMs = 30 * 24 * 60 * 60 * 1000;
            const remaining = new Date(msg.archivedAt).getTime() + totalMs - Date.now();
            return { ...msg, remainingMs: remaining > 0 ? remaining : 0 };
          }
          return msg;
        })
      );
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const handleDelete = async (id: string) => {
    if (!window.confirm("Сигурни ли сте, че искате да изтриете това съобщение?")) return;
    try {
      await api.delete(`/messages/${id}`);
      setMessages(prev => prev.filter(msg => msg._id !== id));
    } catch (err) {
      console.error("Грешка при изтриване:", err);
      alert("Грешка при изтриване на съобщението");
    }
  };

  const handleMarkRead = async (id: string) => {
    try {
      await api.patch(`/messages/${id}/read`);
      setMessages(prev =>
        prev.map(msg => msg._id === id ? { ...msg, isRead: true } : msg)
      );
    } catch (err) {
      console.error("Грешка при маркиране като прочетено:", err);
    }
  };

  const handleArchive = async (id: string) => {
    try {
      await api.patch(`/messages/${id}/archive`);
      setMessages(prev =>
        prev.map(msg =>
          msg._id === id
            ? {
                ...msg,
                isArchived: true,
                archivedAt: new Date().toISOString(),
                remainingMs: 30 * 24 * 60 * 60 * 1000,
              }
            : msg
        )
      );
    } catch (err) {
      console.error("Грешка при изпращане в архив:", err);
      alert("Грешка при изпращане в архив");
    }
  };

  const unreadCount = messages.filter(msg => !msg.isRead && !msg.isArchived).length;

  const filteredMessages = messages.filter(msg => {
    if (category === "read") return msg.isRead && !msg.isArchived;
    if (category === "unread") return !msg.isRead && !msg.isArchived;
    if (category === "archived") return msg.isArchived;
    return !msg.isArchived;
  });

  const formatDateWithoutSeconds = (dateStr: string) => {
    const date = new Date(dateStr);
    const day = String(date.getDate()).padStart(2, "0");
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const year = date.getFullYear();
    const hours = String(date.getHours()).padStart(2, "0");
    const minutes = String(date.getMinutes()).padStart(2, "0");
    return `${day}.${month}.${year} г., ${hours}:${minutes} ч.`;
  };

  const formatRemaining = (ms: number) => {
    if (ms <= 0) return "Съобщението ще бъде изтрито!";
    const totalSeconds = Math.floor(ms / 1000);
    const days = Math.floor(totalSeconds / (24 * 3600));
    const hours = Math.floor((totalSeconds % (24 * 3600)) / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;

    if (days > 1) return `Съобщението ще бъде автоматично изтрито след ${days} дни!`;
    if (days === 1) return `Съобщението ще бъде автоматично изтрито след 1 ден!`;
    return `Съобщението ще бъде изтрито след ${String(hours).padStart(2,"0")}:${String(minutes).padStart(2,"0")}:${String(seconds).padStart(2,"0")}!`;
  };

  if (loading) return <p className="p-4 md:p-8">Зареждане на съобщенията...</p>;

  return (
    // ПРОМЯНА: p-8 стана p-4 md:p-8
    <div className="min-h-screen p-4 md:p-8">
      <audio ref={audioRef} src="/notification.wav" preload="auto" />
      {/* ПРОМЯНА: text-3xl стана text-2xl md:text-3xl */}
      <h1 className="text-2xl md:text-3xl font-bold mb-6">Съобщения от контактната форма</h1>

      {/* ПРОМЯНА: Добавен flex-wrap за да не излизат бутоните от екрана */}
      <div className="flex flex-wrap gap-2 md:gap-4 mb-6">
        <button onClick={() => setCategory("all")} className={`px-4 py-2 rounded text-sm md:text-base ${category==="all" ? "bg-blue-500 text-white" : "bg-gray-200"}`}>Всички</button>
        <button onClick={() => setCategory("read")} className={`px-4 py-2 rounded text-sm md:text-base ${category==="read" ? "bg-blue-500 text-white" : "bg-gray-200"}`}>Прочетени</button>
        <button onClick={() => setCategory("unread")} className={`relative px-4 py-2 rounded flex items-center gap-2 text-sm md:text-base ${category==="unread" ? "bg-blue-500 text-white" : "bg-gray-200"}`}>
          {unreadCount > 0 && category !== "unread" && <span className="font-bold blink-red inline-block">({unreadCount})</span>}
          Непрочетени
        </button>
        <button onClick={() => setCategory("archived")} className={`px-4 py-2 rounded text-sm md:text-base ${category==="archived" ? "bg-blue-500 text-white" : "bg-gray-200"}`}>Архив</button>
      </div>

      {filteredMessages.length === 0 ? (
        <p className="text-gray-600">Няма съобщения в тази категория</p>
      ) : (
        <div className="space-y-4">
          {filteredMessages.map(msg => (
            // ПРОМЯНА: Намален padding за мобилни
            <div key={msg._id} className={`p-4 md:p-6 rounded-xl shadow-md ${msg.isRead ? "bg-gray-100" : "bg-white"} relative`}>
              {/* ПРОМЯНА: flex-col на мобилен, sm:flex-row на десктоп */}
              <div className="flex flex-col sm:flex-row justify-between items-start">
                <div className="w-full sm:w-auto">
                  <h2 className="text-base md:text-lg font-semibold mb-1 break-words">{msg.name} <span className="text-sm md:text-base text-gray-600">({msg.email})</span></h2>
                  {msg.company && <p className="text-gray-500 text-xs md:text-sm mb-1">Компания/Организация: {msg.company}</p>}
                  {msg.phone && <p className="text-gray-500 text-xs md:text-sm mb-1">Телефон: {msg.phone}</p>}
                  <p className="text-gray-500 text-xs md:text-sm mb-1 font-medium">Тип събитие: {msg.subject}</p>
                  <p className="text-gray-700 text-sm md:text-base mb-3 mt-2 bg-white/50 p-2 rounded border border-gray-100">{msg.message}</p>
                  <p className="text-gray-400 text-xs">Получено на: {formatDateWithoutSeconds(msg.createdAt)}</p>
                </div>

                {/* ПРОМЯНА: mt-4 за мобилен, ml-0, а на десктоп sm:mt-0 sm:ml-4 */}
                <div className="flex flex-row sm:flex-col space-x-4 sm:space-x-0 sm:space-y-2 mt-4 sm:mt-0 w-full sm:w-auto border-t sm:border-t-0 pt-3 sm:pt-0 border-gray-200">
                  {!msg.isRead && !msg.isArchived && (
                    <button onClick={() => handleMarkRead(msg._id)} className="flex items-center space-x-1 text-green-600 hover:text-green-800 text-sm md:text-base">
                      <Mail className="w-4 h-4" /><span className="hidden sm:inline">Маркирай като прочетено</span><span className="sm:hidden">Прочетено</span>
                    </button>
                  )}
                  {msg.isRead && !msg.isArchived && (
                    <button onClick={() => handleArchive(msg._id)} className="flex items-center space-x-1 text-yellow-600 hover:text-yellow-800 text-sm md:text-base">
                      <Archive className="w-4 h-4" /><span className="hidden sm:inline">Изпрати в Архив</span><span className="sm:hidden">Архивирай</span>
                    </button>
                  )}
                  <button onClick={() => handleDelete(msg._id)} className="flex items-center space-x-1 text-red-600 hover:text-red-800 text-sm md:text-base">
                    <Trash2 className="w-4 h-4" /><span>Изтрий</span>
                  </button>
                </div>
              </div>

              {/* ПРОМЯНА: static на мобилен, absolute на десктоп */}
              {msg.isArchived && msg.remainingMs !== undefined && (
                <p className="static sm:absolute mt-3 sm:mt-0 bottom-2 right-2 text-gray-700 text-xs font-semibold text-right sm:text-left">
                  {formatRemaining(msg.remainingMs)}
                </p>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Messages;