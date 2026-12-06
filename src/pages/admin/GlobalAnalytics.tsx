import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../axiosConfig';
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  BarChart, Bar
} from 'recharts';
import { 
  ArrowLeft, TrendingUp, DollarSign, Users, Loader, Calendar, Award, FileText, List
} from 'lucide-react';
// 🔥 ДОБАВЯМЕ ИСТИНСКАТА БИБЛИОТЕКА ЗА EXCEL
import * as XLSX from 'xlsx';

interface IMonthlyStats {
  month: string;
  revenue: number;
  ticketsSold: number;
}

interface IEventStats {
  _id: string;
  title: string;
  revenue: number;
  soldCount: number;
}

interface IDetailedTransaction {
  _id: string;
  orderId: string;
  buyerName: string;
  buyerEmail: string;
  eventTitle: string;
  quantity: number;
  totalAmountEUR: number;
  createdAt: string;
}

interface IGlobalData {
  totalRevenue: number;
  totalTickets: number;
  monthlyBreakdown: IMonthlyStats[];
  topEvents: IEventStats[];
  detailedTransactions: IDetailedTransaction[];
}

const GlobalAnalytics: React.FC = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<IGlobalData | null>(null);
  const [period, setPeriod] = useState<string>('1y'); 

  useEffect(() => {
    const fetchGlobalStats = async () => {
      try {
        setLoading(true);
        const res = await api.get<IGlobalData>(`/transactions/analytics/global?period=${period}`);
        setData(res.data);
      } catch (err) {
        console.error("Грешка при статистика:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchGlobalStats();
  }, [period]);

  // 🔥 БУТОН 1: ОБОБЩЕНА СПРАВКА ПО СЪБИТИЯ (ИСТИНСКИ EXCEL)
  const downloadSummaryReport = () => {
    if (!data) return;

    // 1. Подготвяме данните в красив масив от обекти
    const excelData = data.topEvents.map((event, index) => {
      const gross = event.revenue;
      const net = gross / 1.20; 
      const vat = gross - net;
      
      return {
        '№': index + 1,
        'Име на Събитие': event.title,
        'Продадени Билети': event.soldCount,
        'Бруто Оборот (EUR)': Number(gross.toFixed(2)),
        'ДДС 20% (EUR)': Number(vat.toFixed(2)),
        'Нето Приход (EUR)': Number(net.toFixed(2))
      };
    });

    // Добавяме празен ред и ред за тотала
    excelData.push({
        '№': null as any,
        'Име на Събитие': '',
        'Продадени Билети': null as any,
        'Бруто Оборот (EUR)': null as any,
        'ДДС 20% (EUR)': null as any,
        'Нето Приход (EUR)': null as any
    });

    const totalGross = data.totalRevenue;
    const totalNet = totalGross / 1.20;
    const totalVat = totalGross - totalNet;

    excelData.push({
        '№': null as any,
        'Име на Събитие': 'ОБЩО ЗА ПЕРИОДА:',
        'Продадени Билети': data.totalTickets,
        'Бруто Оборот (EUR)': Number(totalGross.toFixed(2)),
        'ДДС 20% (EUR)': Number(totalVat.toFixed(2)),
        'Нето Приход (EUR)': Number(totalNet.toFixed(2))
    });

    // 2. Създаваме Worksheet и Workbook
    const ws = XLSX.utils.json_to_sheet(excelData);
    const wb = XLSX.utils.book_new();
    
    // Оправяме ширината на колоните, за да е красиво
    ws['!cols'] = [
        { wch: 5 },  // №
        { wch: 40 }, // Име на Събитие
        { wch: 20 }, // Продадени Билети
        { wch: 20 }, // Бруто Оборот
        { wch: 20 }, // ДДС
        { wch: 20 }  // Нето
    ];

    XLSX.utils.book_append_sheet(wb, ws, "Обобщена Справка");
    
    // 3. Запазваме файла като .xlsx
    XLSX.writeFile(wb, `Счетоводна_Справка_${new Date().toLocaleDateString('bg-BG')}.xlsx`);
  };

  // 🔥 БУТОН 2: ДЕТАЙЛЕН ЖУРНАЛ НА ТРАНЗАКЦИИТЕ (ИСТИНСКИ EXCEL)
  const downloadDetailedReport = () => {
    if (!data || !data.detailedTransactions) return;

    const excelData = data.detailedTransactions.map((t, index) => {
      const gross = t.totalAmountEUR;
      const net = gross / 1.20;
      const vat = gross - net;
      
      return {
        '№': index + 1,
        'Дата на Плащане': new Date(t.createdAt).toLocaleString('bg-BG'),
        'Номер Поръчка': t.orderId,
        'Име на Клиент': t.buyerName,
        'Имейл': t.buyerEmail,
        'Събитие': t.eventTitle,
        'Брой Билети': t.quantity,
        'Бруто Платено (EUR)': Number(gross.toFixed(2)),
        'ДДС 20% (EUR)': Number(vat.toFixed(2)),
        'Нето (EUR)': Number(net.toFixed(2))
      };
    });

    const ws = XLSX.utils.json_to_sheet(excelData);
    const wb = XLSX.utils.book_new();
    
    // Оправяме ширината на колоните
    ws['!cols'] = [
        { wch: 5 },  // №
        { wch: 22 }, // Дата
        { wch: 25 }, // Номер Поръчка
        { wch: 25 }, // Имейл
        { wch: 25 }, // Име на Клиент
        { wch: 35 }, // Събитие
        { wch: 15 }, // Брой Билети
        { wch: 20 }, // Бруто
        { wch: 15 }, // ДДС
        { wch: 15 }  // Нето
    ];

    XLSX.utils.book_append_sheet(wb, ws, "Журнал Продажби");
    XLSX.writeFile(wb, `Детайлен_Журнал_Продажби_${new Date().toLocaleDateString('bg-BG')}.xlsx`);
  };

  if (loading && !data) return <div className="p-8 flex items-center justify-center min-h-screen"><Loader className="animate-spin mr-2" /> Зареждане на анализи...</div>;

  return (
    <div className="p-4 md:p-8 min-h-screen bg-gray-50">
      {/* Header */}
      <div className="mb-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <button 
            onClick={() => navigate(-1)}
            className="flex items-center text-sm text-gray-500 hover:text-[#6e67b4] mb-2 transition-colors"
          >
            <ArrowLeft className="w-4 h-4 mr-1" /> Назад
          </button>
          <h1 className="text-2xl md:text-3xl font-black text-gray-900 uppercase tracking-tight">Финансов отчет</h1>
          <p className="text-gray-500 font-medium">Глобална статистика и Счетоводство</p>
        </div>
        
        {/* Бутони за Експорт */}
        <div className="flex flex-col sm:flex-row gap-3">
            <button 
                onClick={downloadSummaryReport}
                className="bg-[#075994] hover:bg-[#06487a] text-white px-4 py-2 rounded-xl font-bold shadow-sm flex items-center transition-all text-sm"
            >
                <FileText className="w-4 h-4 mr-2" />
                Обобщена Справка (.xlsx)
            </button>
            <button 
                onClick={downloadDetailedReport}
                className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-xl font-bold shadow-sm flex items-center transition-all text-sm"
            >
                <List className="w-4 h-4 mr-2" />
                Детайлен Журнал (.xlsx)
            </button>
        </div>
      </div>

      {/* Филтри за време */}
      <div className="bg-white p-2 rounded-xl shadow-sm border border-gray-100 mb-8 inline-flex flex-wrap gap-1">
        {[
          { id: '1w', label: '1 Седмица' },
          { id: '1m', label: '1 Месец' },
          { id: '3m', label: '3 Месеца' },
          { id: '6m', label: '6 Месеца' },
          { id: '1y', label: '1 Година' },
          { id: 'all', label: 'За Всичко Време' }
        ].map(p => (
          <button
            key={p.id}
            onClick={() => setPeriod(p.id)}
            className={`px-4 py-2 rounded-lg text-sm font-bold transition-all ${
              period === p.id 
                ? 'bg-[#6e67b4] text-white shadow-md' 
                : 'text-gray-500 hover:bg-gray-100'
            }`}
          >
            {p.label}
          </button>
        ))}
      </div>

      {/* Top Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
        <div className="bg-gradient-to-br from-[#075994] to-[#3533cd] p-6 rounded-3xl shadow-xl text-white relative overflow-hidden">
          <DollarSign className="absolute -right-4 -top-4 w-32 h-32 opacity-10" />
          <p className="text-blue-100 font-medium mb-1">Общо Приходи (Бруто)</p>
          <p className="text-4xl font-black italic">{(data?.totalRevenue || 0).toFixed(2)} €</p>
        </div>

        <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100 flex items-center justify-between">
          <div>
            <p className="text-gray-400 font-medium mb-1">Продадени билети</p>
            <p className="text-3xl font-black text-gray-900">{data?.totalTickets || 0} бр.</p>
          </div>
          <div className="p-4 bg-green-50 rounded-2xl text-green-500">
            <Users className="w-8 h-8" />
          </div>
        </div>

        <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100 flex items-center justify-between sm:col-span-2 lg:col-span-1">
          <div>
            <p className="text-gray-400 font-medium mb-1">Топ събитие (приход)</p>
            <p className="text-xl font-bold text-[#075994] truncate max-w-[180px]">
              {data?.topEvents[0]?.title || 'Няма данни'}
            </p>
          </div>
          <div className="p-4 bg-[#f8fafb] rounded-2xl text-[#30e8b0]">
            <Award className="w-8 h-8" />
          </div>
        </div>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
        {/* Приходи по месеци (Area Chart) */}
        <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100 relative">
          {loading && <div className="absolute inset-0 bg-white/60 flex items-center justify-center z-10 rounded-3xl"><Loader className="animate-spin text-[#075994]" /></div>}
          <h2 className="text-lg font-black text-gray-800 mb-6 uppercase flex items-center">
            <TrendingUp className="w-5 h-5 mr-2 text-[#075994]" /> Динамика на приходите
          </h2>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data?.monthlyBreakdown}>
                <defs>
                  <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#075994" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="#075994" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{fill: '#9ca3af', fontSize: 12}} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#9ca3af', fontSize: 12}} />
                <Tooltip 
                    formatter={(value: any) => [`${Number(value || 0).toFixed(2)} €`, 'Приходи']}
                    contentStyle={{borderRadius: '15px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)'}}
                />
                <Area type="monotone" dataKey="revenue" stroke="#075994" strokeWidth={3} fillOpacity={1} fill="url(#colorRev)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Разпределение по събития (Bar Chart) */}
        <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100 relative">
          {loading && <div className="absolute inset-0 bg-white/60 flex items-center justify-center z-10 rounded-3xl"><Loader className="animate-spin text-[#075994]" /></div>}
          <h2 className="text-lg font-black text-gray-800 mb-6 uppercase flex items-center">
            <Award className="w-5 h-5 mr-2 text-[#3533cd]" /> Приходи по топ събития
          </h2>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data?.topEvents} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} stroke="#f0f0f0" />
                <XAxis type="number" hide />
                <YAxis dataKey="title" type="category" width={120} axisLine={false} tickLine={false} tick={{fill: '#4b5563', fontSize: 11}} />
                <Tooltip 
                    formatter={(value: any) => [`${Number(value || 0).toFixed(2)} €`, 'Приходи']}
                    cursor={{fill: '#f9fafb'}} contentStyle={{borderRadius: '10px'}} 
                />
                <Bar dataKey="revenue" fill="#30e8b0" radius={[0, 10, 10, 0]} barSize={20} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Bottom Table - Класация */}
      <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden relative">
        {loading && <div className="absolute inset-0 bg-white/60 flex items-center justify-center z-10"><Loader className="animate-spin text-[#075994]" /></div>}
        <div className="p-6 border-b border-gray-50 flex justify-between items-center">
            <h2 className="font-black text-gray-800 uppercase">Детайлна класация по събития</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-4 text-xs font-black text-gray-400 uppercase tracking-widest">№</th>
                <th className="px-6 py-4 text-xs font-black text-gray-400 uppercase tracking-widest">Събитие</th>
                <th className="px-6 py-4 text-xs font-black text-gray-400 uppercase tracking-widest text-center">Продажби</th>
                <th className="px-6 py-4 text-xs font-black text-gray-400 uppercase tracking-widest text-right">Общо Приходи</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {data?.topEvents.map((event, idx) => (
                <tr key={event._id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-6 py-4 font-mono text-gray-400">{idx + 1}</td>
                  <td className="px-6 py-4 font-bold text-gray-800">{event.title}</td>
                  <td className="px-6 py-4 text-center">
                    <span className="bg-[#f8fafb] text-[#075994] border border-[#eee] px-3 py-1 rounded-full text-sm font-black">
                        {event.soldCount}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right font-black text-green-600">{event.revenue.toFixed(2)} €</td>
                </tr>
              ))}
              {data?.topEvents.length === 0 && (
                <tr>
                  <td colSpan={4} className="px-6 py-8 text-center text-gray-500 font-medium">Няма данни за избрания период.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default GlobalAnalytics;