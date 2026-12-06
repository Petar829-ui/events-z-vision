// src/pages/admin/partnerships/Requests.tsx
import React, { useEffect, useState, useContext } from "react";
import { Trash2, Mail, Archive } from "lucide-react";
import api from "../../../axiosConfig";
import { MessagesContext } from "../../admin/AdminLayout"; // <- добавено за Context

interface IRequest {
  _id: string;
  companyName: string;
  email: string;
  phone: string;
  serviceType: string;
  description: string;
  isRead: boolean;
  isArchived: boolean;
  createdAt: string;
  archivedAt?: string | null;
  remainingMs?: number;
}

const Requests: React.FC = () => {
  const [requests, setRequests] = useState<IRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState<"all" | "read" | "unread" | "archived">("all");

  const { newRequest } = useContext(MessagesContext); // <- взимаме новите запитвания от Context

  useEffect(() => {
    const fetchRequests = async () => {
      try {
        const res = await api.get<IRequest[]>("/partnerships/requests");
        const reqs = res.data.map(r => ({
          ...r,
          isRead: typeof r.isRead === "boolean" ? r.isRead : false,
          isArchived: typeof r.isArchived === "boolean" ? r.isArchived : false,
          archivedAt: r.archivedAt ?? null,
          remainingMs: r.archivedAt
            ? new Date(r.archivedAt).getTime() + 30 * 24 * 60 * 60 * 1000 - Date.now()
            : undefined
        }));
        setRequests(reqs);
      } catch (err) {
        console.error("Грешка при зареждане на заявките:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchRequests();
  }, []);

  // Автоматично обновяване при ново запитване
  useEffect(() => {
    if (newRequest) {
      setRequests(prev => [
        {
          ...newRequest,
          isRead: false,
          isArchived: false,
          archivedAt: null,
          remainingMs: undefined
        },
        ...prev
      ]);
    }
  }, [newRequest]);

  useEffect(() => {
    const interval = setInterval(() => {
      setRequests(prev =>
        prev.map(r => {
          if (r.isArchived && r.archivedAt) {
            const remaining = new Date(r.archivedAt).getTime() + 30 * 24 * 60 * 60 * 1000 - Date.now();
            return { ...r, remainingMs: remaining > 0 ? remaining : 0 };
          }
          return r;
        })
      );
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const handleMarkRead = async (id: string) => {
    try {
      await api.patch(`/partnerships/requests/${id}/read`);
      setRequests(prev =>
        prev.map(r => (r._id === id ? { ...r, isRead: true } : r))
      );
    } catch (err) {
      console.error(err);
    }
  };

  const handleArchive = async (id: string) => {
    try {
      await api.patch(`/partnerships/requests/${id}/archive`);
      setRequests(prev =>
        prev.map(r =>
          r._id === id
            ? { ...r, isArchived: true, archivedAt: new Date().toISOString(), remainingMs: 30 * 24 * 60 * 60 * 1000 }
            : r
        )
      );
    } catch (err) {
      console.error(err);
      alert("Грешка при изпращане в архив");
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm("Сигурни ли сте, че искате да изтриете заявката?")) return;
    try {
      await api.delete(`/partnerships/requests/${id}`);
      setRequests(prev => prev.filter(r => r._id !== id));
    } catch (err) {
      console.error(err);
      alert("Грешка при изтриване на заявката");
    }
  };

  const filteredRequests = requests.filter(r => {
    const read = r.isRead ?? false;
    const archived = r.isArchived ?? false;

    if (category === "read") return read && !archived;
    if (category === "unread") return !read && !archived;
    if (category === "archived") return archived;
    return !archived;
  });

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    const day = String(date.getDate()).padStart(2, "0");
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const year = date.getFullYear();
    const hours = String(date.getHours()).padStart(2, "0");
    const minutes = String(date.getMinutes()).padStart(2, "0");
    return `${day}.${month}.${year} г., ${hours}:${minutes} ч.`;
  };

  const formatRemaining = (ms: number) => {
    if (ms <= 0) return "Заявката ще бъде изтрита!";
    const totalSeconds = Math.floor(ms / 1000);
    const days = Math.floor(totalSeconds / (24 * 3600));
    const hours = Math.floor((totalSeconds % (24 * 3600)) / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;

    if (days > 1) return `Заявката ще бъде изтрита след ${days} дни!`;
    if (days === 1) return `Заявката ще бъде изтрита след 1 ден!`;
    return `Заявката ще бъде изтрита след ${String(hours).padStart(2,"0")}:${String(minutes).padStart(2,"0")}:${String(seconds).padStart(2,"0")}!`;
  };

  if (loading) return <p>Зареждане на заявките...</p>;

  return (
    <div className="min-h-screen p-8">
      <h1 className="text-3xl font-bold mb-6">Заявки за партньорство</h1>

      <div className="flex gap-4 mb-6">
        <button onClick={() => setCategory("all")} className={`px-4 py-2 rounded ${category === "all" ? "bg-blue-500 text-white" : "bg-gray-200"}`}>Всички</button>
        <button onClick={() => setCategory("read")} className={`px-4 py-2 rounded ${category === "read" ? "bg-blue-500 text-white" : "bg-gray-200"}`}>Прочетени</button>
        <button onClick={() => setCategory("unread")} className={`px-4 py-2 rounded ${category === "unread" ? "bg-blue-500 text-white" : "bg-gray-200"}`}>Непрочетени</button>
        <button onClick={() => setCategory("archived")} className={`px-4 py-2 rounded ${category === "archived" ? "bg-blue-500 text-white" : "bg-gray-200"}`}>Архив</button>
      </div>

      {filteredRequests.length === 0 ? (
        <p>Няма заявки в тази категория</p>
      ) : (
        <div className="space-y-4">
          {filteredRequests.map(r => (
            <div key={r._id} className={`p-6 rounded-xl shadow-md ${r.isRead ? "bg-gray-100" : "bg-white"} relative`}>
              <div className="flex justify-between items-start">
                <div>
                  <h2 className="text-lg font-semibold mb-1">{r.companyName} ({r.email})</h2>
                  <p className="text-gray-500 text-sm mb-1">Телефон: {r.phone}</p>
                  <p className="text-gray-500 text-sm mb-1">Тип услуга: {r.serviceType}</p>
                  <p className="text-gray-700 mb-2">{r.description}</p>
                  <p className="text-gray-400 text-xs">Получено на: {formatDate(r.createdAt)}</p>
                </div>

                <div className="flex flex-col space-y-2 items-end">
                  {!r.isRead && !r.isArchived && (
                    <button
                      onClick={async () => await handleMarkRead(r._id)}
                      className="flex items-center space-x-1 text-green-600 hover:text-green-800 whitespace-nowrap"
                    >
                      <Mail className="w-4 h-4 flex-shrink-0" />
                      <span>Маркирай като прочетено</span>
                    </button>
                  )}

                  {r.isRead && !r.isArchived && (
                    <>
                      <button
                        onClick={() => handleArchive(r._id)}
                        className="flex items-center space-x-1 text-yellow-600 hover:text-yellow-800 whitespace-nowrap"
                        style={{ marginRight: category === "all" ? '83px' : undefined }}
                      >
                        <Archive className="w-4 h-4 flex-shrink-0" />
                        <span>Изпрати в архив</span>
                      </button>
                      <button
                        onClick={() => handleDelete(r._id)}
                        className="flex items-center space-x-1 text-red-600 hover:text-red-800 whitespace-nowrap"
                        style={{
                          marginRight:
                            category === "all" ? '160px' :
                            category === "read" ? '77px' : undefined
                        }}
                      >
                        <Trash2 className="w-4 h-4 flex-shrink-0" />
                        <span>Изтрий</span>
                      </button>
                    </>
                  )}

                  {r.isArchived && (
                    <button
                      onClick={() => handleDelete(r._id)}
                      className="flex items-center space-x-1 text-red-600 hover:text-red-800 whitespace-nowrap"
                      style={{ marginRight: undefined }}
                    >
                      <Trash2 className="w-4 h-4 flex-shrink-0" />
                      <span>Изтрий</span>
                    </button>
                  )}
                </div>
              </div>

              {r.isArchived && r.remainingMs !== undefined && (
                <p className="absolute bottom-2 right-2 text-gray-700 text-xs font-semibold">{formatRemaining(r.remainingMs)}</p>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Requests;