// src/pages/admin/Dashboard.tsx
import React, { useEffect, useState } from "react";
import api from "../../axiosConfig";
import { FileText, Mail, Users, Inbox } from "lucide-react";
import { io, Socket } from "socket.io-client";

interface Blog { _id: string; title: string; }
interface Message { _id: string; isRead: boolean; }
interface Partner { _id: string; }
interface IRequest { _id: string; isRead: boolean; }

const Dashboard: React.FC = () => {
  const [blogCount, setBlogCount] = useState<number>(0);
  const [messageCount, setMessageCount] = useState<number>(0);
  const [unreadMessages, setUnreadMessages] = useState<number>(0);
  const [partnerCount, setPartnerCount] = useState<number>(0);
  const [requestCount, setRequestCount] = useState<number>(0);
  const [unreadRequests, setUnreadRequests] = useState<number>(0);
  const [loading, setLoading] = useState<boolean>(true);

  const fetchData = async () => {
    try {
      // Блогове
      const blogsRes = await api.get<Blog[]>("/posts");
      setBlogCount(blogsRes.data.length);

      // Съобщения
      const messagesRes = await api.get<Message[]>("/messages");
      setMessageCount(messagesRes.data.length);
      setUnreadMessages(messagesRes.data.filter(m => !m.isRead).length);

      // Партньори
      const partnersRes = await api.get<Partner[]>("/partnerships/partners");
      setPartnerCount(partnersRes.data.length);

      // Запитвания
      const requestsRes = await api.get<IRequest[]>("/partnerships/requests");
      setRequestCount(requestsRes.data.length);
      setUnreadRequests(requestsRes.data.filter(r => !r.isRead).length);

    } catch (err) {
      console.error("Error fetching dashboard data:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();

    // --- SOCKET.IO
    const socket: Socket = io("", { auth: callback => callback({ token: localStorage.getItem("adminToken") }) });

    socket.on("connect", () => {
      console.log("Socket connected:", socket.id);
    });

    // Ново съобщение
    socket.on("newMessage", (msg: Message) => {
      setMessageCount(prev => prev + 1);
      if (!msg.isRead) setUnreadMessages(prev => prev + 1);
    });

    // Ново партньорство
    socket.on("newPartner", (_partner: Partner) => {
      setPartnerCount(prev => prev + 1);
    });

    // Нова партньорска заявка
    socket.on("newRequest", (req: IRequest) => {
      setRequestCount(prev => prev + 1);
      if (!req.isRead) setUnreadRequests(prev => prev + 1);
    });

    // Live update на непрочетените
    socket.on("updateUnreadCounts", (data: { type: "messages" | "requests"; count: number }) => {
      if (data.type === "messages") setUnreadMessages(data.count);
      if (data.type === "requests") setUnreadRequests(data.count);
    });

    return () => {
      socket.disconnect();
    };
  }, []);

  if (loading) return <p className="p-4 md:p-8 text-gray-600">Зареждане на данните...</p>;

  return (
    // ПРОМЯНА: Padding-ът е по-малък на мобилен (p-4) и оригинален на десктоп (md:p-8)
    <div className="min-h-screen p-4 md:p-8 bg-gray-50">
      {/* ПРОМЯНА: Заглавието е по-малко на мобилен */}
      <h1 className="text-2xl md:text-3xl font-bold mb-4 md:mb-6 text-gray-800">Администраторски панел - Dashboard</h1>

      {/* ПРОМЯНА: Намален gap за мобилни (gap-4) и оригинален за десктоп (md:gap-6) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6 mb-4 md:mb-6">
        <div className="bg-white rounded-xl shadow-lg p-6 flex items-center space-x-4 hover:shadow-xl transition-shadow duration-300">
          <div className="p-3 bg-blue-50 rounded-full">
            <FileText className="w-8 h-8 md:w-10 md:h-10 text-blue-500" />
          </div>
          <div>
            <p className="text-sm md:text-base text-gray-500 font-medium">Блог статии</p>
            <p className="text-xl md:text-2xl font-bold text-gray-900">{blogCount}</p>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-lg p-6 flex items-center space-x-4 hover:shadow-xl transition-shadow duration-300">
          <div className="p-3 bg-green-50 rounded-full">
            <Mail className="w-8 h-8 md:w-10 md:h-10 text-green-500" />
          </div>
          <div>
            <p className="text-sm md:text-base text-gray-500 font-medium">Общо съобщения</p>
            <p className="text-xl md:text-2xl font-bold text-gray-900">{messageCount}</p>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-lg p-6 flex items-center space-x-4 hover:shadow-xl transition-shadow duration-300">
          <div className="p-3 bg-red-50 rounded-full">
            <Mail className="w-8 h-8 md:w-10 md:h-10 text-red-500" />
          </div>
          <div>
            <p className="text-sm md:text-base text-gray-500 font-medium">Непрочетени съобщения</p>
            <p className="text-xl md:text-2xl font-bold text-gray-900">{unreadMessages}</p>
          </div>
        </div>
      </div>

      {/* ПРОМЯНА: Намален gap за мобилни (gap-4) и оригинален за десктоп (md:gap-6) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6">
        <div className="bg-white rounded-xl shadow-lg p-6 flex items-center space-x-4 hover:shadow-xl transition-shadow duration-300">
          <div className="p-3 bg-purple-50 rounded-full">
            <Users className="w-8 h-8 md:w-10 md:h-10 text-purple-500" />
          </div>
          <div>
            <p className="text-sm md:text-base text-gray-500 font-medium">Общ брой партньори</p>
            <p className="text-xl md:text-2xl font-bold text-gray-900">{partnerCount}</p>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-lg p-6 flex items-center space-x-4 hover:shadow-xl transition-shadow duration-300">
          <div className="p-3 bg-yellow-50 rounded-full">
            <Inbox className="w-8 h-8 md:w-10 md:h-10 text-yellow-500" />
          </div>
          <div>
            <p className="text-sm md:text-base text-gray-500 font-medium">Общо партньорски заявки</p>
            <p className="text-xl md:text-2xl font-bold text-gray-900">{requestCount}</p>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-lg p-6 flex items-center space-x-4 hover:shadow-xl transition-shadow duration-300">
          <div className="p-3 bg-red-50 rounded-full">
            <Inbox className="w-8 h-8 md:w-10 md:h-10 text-red-500" />
          </div>
          <div>
            <p className="text-sm md:text-base text-gray-500 font-medium">Непрочетени запитвания</p>
            <p className="text-xl md:text-2xl font-bold text-gray-900">{unreadRequests}</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
