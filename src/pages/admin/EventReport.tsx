import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../../axiosConfig';
import { io } from 'socket.io-client';
import { 
  ArrowLeft, 
  UserCheck, 
  UserMinus, 
  Users, 
  Search, 
  Loader,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Calendar // 🔥 ДОБАВЕНА ИКОНА ЗА ЗАГЛАВИЯТА НА ТАБЛИЦИТЕ
} from 'lucide-react';

interface ITicket {
  _id: string;
  ticketId: string; 
  buyerName: string;
  buyerEmail: string;
  status: 'VALID' | 'USED' | 'CANCELLED';
  usedAt?: string;
  eventTitle?: string; 
}

interface IEventDetails {
  _id: string;
  title: string;
  date: string;
}

interface IReportResponse {
  tickets: ITicket[];
  event?: IEventDetails; 
}

const EventReport: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null); 
  const [tickets, setTickets] = useState<ITicket[]>([]);
  const [eventInfo, setEventInfo] = useState<IEventDetails | null>(null);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    const fetchReportData = async () => {
      try {
        setLoading(true);
        setError(null);
        
        let endpoint = `/events/${slug}/report`;
        if (!slug || slug === 'tickets') {
            endpoint = `/events/active-all/report`;
        }
        
        const res = await api.get<IReportResponse>(endpoint);
        setTickets(res.data.tickets || []);
        
        if (res.data.event) {
            setEventInfo(res.data.event);
        } else {
            setEventInfo({ _id: 'all', title: 'Списък за всички активни събития', date: '' });
        }
      } catch (err: any) {
        console.error("Грешка при зареждане на отчета:", err);
        setError(err.response?.data?.message || "Възникна мрежова грешка. Проверете връзката със сървъра.");
      } finally {
        setLoading(false);
      }
    };
    
    fetchReportData();
  }, [slug]);

  useEffect(() => {
    const socket = io("", { auth: callback => callback({ token: localStorage.getItem("adminToken") }) });

    socket.on('ticketCheckedIn', (data: { ticketId: string, isCheckedIn: boolean }) => {
      setTickets(prevTickets => 
        prevTickets.map(t => 
          t._id === data.ticketId ? { ...t, status: data.isCheckedIn ? 'USED' : 'VALID' } : t
        )
      );
    });

    return () => {
      socket.disconnect();
    };
  }, []);

  const handleToggleCheckIn = async (ticketMongoId: string, currentStatus: string) => {
    try {
      await api.patch(`/transactions/tickets/${ticketMongoId}/toggle-checkin`);
      setTickets(prev => prev.map(t => 
        t._id === ticketMongoId 
          ? { ...t, status: currentStatus === 'USED' ? 'VALID' : 'USED' } 
          : t
      ));
    } catch (err) {
      alert("Грешка при промяна на статуса");
    }
  };

  const filteredTickets = tickets.filter(t => {
    const name = t.buyerName || '';
    const email = t.buyerEmail || '';
    const tId = t.ticketId || '';
    const evTitle = t.eventTitle || ''; 
    const search = searchTerm.toLowerCase();

    return name.toLowerCase().includes(search) ||
           email.toLowerCase().includes(search) ||
           tId.toLowerCase().includes(search) ||
           evTitle.toLowerCase().includes(search);
  });

  // 🔥 ГРУПИРАНЕ НА БИЛЕТИТЕ ПО СЪБИТИЕ
  const groupedTickets = filteredTickets.reduce((groups, ticket) => {
    const title = ticket.eventTitle || eventInfo?.title || 'Неизвестно събитие';
    if (!groups[title]) {
        groups[title] = [];
    }
    groups[title].push(ticket);
    return groups;
  }, {} as Record<string, ITicket[]>);

  const checkedInCount = tickets.filter(t => t.status === 'USED').length;

  if (loading) return <div className="p-8 flex items-center justify-center min-h-screen"><Loader className="animate-spin mr-2 text-blue-600" /> Зареждане на отчета...</div>;

  if (error) {
      return (
          <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
              <div className="bg-white p-8 rounded-2xl shadow-xl max-w-lg text-center border border-red-100">
                  <AlertTriangle className="w-16 h-16 text-red-500 mx-auto mb-4" />
                  <h2 className="text-2xl font-black text-gray-900 mb-2">Грешка при зареждане</h2>
                  <p className="text-red-600 font-medium mb-6">{error}</p>
                  <button onClick={() => navigate(-1)} className="bg-gray-900 text-white px-6 py-2 rounded-xl hover:bg-gray-800 transition-colors">
                      Върни се назад
                  </button>
              </div>
          </div>
      );
  }

  return (
    <div className="p-4 md:p-8 min-h-screen bg-gray-50">
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
        <div>
          <button 
            onClick={() => navigate(-1)}
            className="flex items-center text-sm text-gray-500 hover:text-blue-600 mb-2 transition-colors"
          >
            <ArrowLeft className="w-4 h-4 mr-1" /> Назад
          </button>
          <h1 className="text-2xl md:text-3xl font-black text-gray-900 uppercase tracking-tight">
              {eventInfo?.title || "Неизвестно събитие"}
          </h1>
          <p className="text-gray-500 font-medium italic">Списък на гостите / Live Update</p>
        </div>
        
        <div className="relative w-full md:w-64">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input 
            type="text" 
            placeholder="Търси име, ID или събитие..."
            className="w-full pl-10 pr-4 py-3 border-2 border-transparent rounded-2xl shadow-sm focus:border-blue-500 focus:ring-0 outline-none transition-all"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-10">
        <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100">
          <div className="flex items-center justify-between mb-2">
            <Users className="text-blue-500 w-6 h-6" />
            <span className="text-[10px] font-black text-blue-500 bg-blue-50 px-2 py-1 rounded-lg uppercase">Продадени</span>
          </div>
          <p className="text-4xl font-black text-gray-900">{tickets.length}</p>
        </div>

        <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100">
          <div className="flex items-center justify-between mb-2">
            <UserCheck className="text-green-500 w-6 h-6" />
            <span className="text-[10px] font-black text-green-500 bg-green-50 px-2 py-1 rounded-lg uppercase">Чекирани</span>
          </div>
          <p className="text-4xl font-black text-gray-900">{checkedInCount}</p>
        </div>

        <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100">
          <div className="flex items-center justify-between mb-2">
            <UserMinus className="text-orange-500 w-6 h-6" />
            <span className="text-[10px] font-black text-orange-500 bg-orange-50 px-2 py-1 rounded-lg uppercase">Липсващи</span>
          </div>
          <p className="text-4xl font-black text-gray-900">{tickets.length - checkedInCount}</p>
        </div>
      </div>

      {/* 🔥 РАЗДЕЛЕНИ ТАБЛИЦИ ЗА ВСЯКО СЪБИТИЕ */}
      {Object.keys(groupedTickets).length === 0 ? (
        <div className="bg-white rounded-3xl shadow-xl border border-gray-100 p-20 text-center text-gray-400 font-medium italic">
            {searchTerm ? "Няма намерени съвпадения..." : "Няма регистрирани билети."}
        </div>
      ) : (
        Object.entries(groupedTickets).map(([eventName, evtTickets]) => (
            <div key={eventName} className="mb-12">
                {/* Хедър на конкретната таблица */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-4 px-2 gap-2">
                    <h2 className="text-lg md:text-xl font-black text-[#075994] uppercase tracking-wide flex items-center">
                        <span className="bg-blue-100 text-blue-600 p-2 rounded-lg mr-3 shadow-sm">
                            <Calendar className="w-5 h-5" />
                        </span>
                        {eventName}
                    </h2>
                    <div className="text-sm font-bold text-gray-500 bg-white px-4 py-2 rounded-xl shadow-sm border border-gray-100 w-fit">
                        {evtTickets.length} {evtTickets.length === 1 ? 'билет' : 'билета'} общо
                    </div>
                </div>

                <div className="bg-white rounded-3xl shadow-xl border border-gray-100 overflow-hidden">
                    <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead className="bg-gray-50/50 border-b border-gray-100">
                        <tr>
                            <th className="px-6 py-5 text-[10px] font-black text-gray-400 uppercase tracking-widest">Гост / Клиент</th>
                            <th className="px-6 py-5 text-[10px] font-black text-gray-400 uppercase tracking-widest">Билет №</th>
                            <th className="px-6 py-5 text-[10px] font-black text-gray-400 uppercase tracking-widest text-center">Присъствие</th>
                            <th className="px-6 py-5 text-[10px] font-black text-gray-400 uppercase tracking-widest text-right">Действие</th>
                        </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-50">
                        {evtTickets.map((ticket) => (
                            <tr key={ticket._id} className={`transition-colors ${ticket.status === 'USED' ? 'bg-green-50/30' : 'hover:bg-gray-50'}`}>
                            <td className="px-6 py-4">
                                <div className="font-black text-gray-900 text-sm">{ticket.buyerName || 'Неизвестен'}</div>
                                <div className="text-xs text-gray-400 font-medium">{ticket.buyerEmail || 'Няма имейл'}</div>
                            </td>
                            <td className="px-6 py-4">
                                <span className="font-mono text-[10px] bg-gray-100 text-gray-500 px-2 py-1 rounded-md">
                                    #{ticket.ticketId ? ticket.ticketId.slice(-8).toUpperCase() : 'N/A'}
                                </span>
                            </td>
                            <td className="px-6 py-4 text-center">
                                {ticket.status === 'USED' ? (
                                <span className="inline-flex items-center px-4 py-1.5 rounded-full bg-green-500 text-white text-[10px] font-black uppercase shadow-lg shadow-green-100">
                                    <CheckCircle2 className="w-3 h-3 mr-1.5" /> ВЛЯЗЪЛ
                                </span>
                                ) : (
                                <span className="inline-flex items-center px-4 py-1.5 rounded-full bg-gray-100 text-gray-400 text-[10px] font-black uppercase">
                                    <XCircle className="w-3 h-3 mr-1.5" /> ОЧАКВА СЕ
                                </span>
                                )}
                            </td>
                            <td className="px-6 py-4 text-right">
                                <button 
                                onClick={() => handleToggleCheckIn(ticket._id, ticket.status)}
                                className={`px-5 py-2.5 rounded-2xl text-[10px] font-black uppercase transition-all active:scale-90 ${
                                    ticket.status === 'USED' 
                                    ? 'bg-red-50 text-red-600 hover:bg-red-100' 
                                    : 'bg-[#075994] text-white hover:bg-[#3533cd] shadow-lg shadow-blue-100'
                                }`}
                                >
                                {ticket.status === 'USED' ? 'Отпиши' : 'Чекирай'}
                                </button>
                            </td>
                            </tr>
                        ))}
                        </tbody>
                    </table>
                    </div>
                </div>
            </div>
        ))
      )}
    </div>
  );
};

export default EventReport;
