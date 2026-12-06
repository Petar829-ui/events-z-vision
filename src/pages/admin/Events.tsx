import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Edit, Trash2, Loader, DollarSign, Eye, EyeOff, ScanLine, ClipboardList } from 'lucide-react'; // Добавена иконата ClipboardList
import api from '../../axiosConfig';

// Интерфейс, синхронизиран с Backend модела
interface IEvent {
    _id: string;
    title: string;
    slug: string;
    category: string;
    date: string;
    priceCents: number;
    image: string;
    isActive: boolean; // ⭐ ВАЖНО: За да показваме статуса
}

const Events: React.FC = () => {
  const [events, setEvents] = useState<IEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchEvents = async () => {
    try {
      setLoading(true);
      // ⭐ ВАЖНО: Добавяме ?all=true, за да получим и скритите събития (виж server/routes/events.ts)
      const response = await api.get('/events?all=true');
      setEvents(response.data as IEvent[]); 
      setError(null);
    } catch (err) {
      setError('Неуспешно зареждане на събитията. Моля, проверете дали API рутът работи.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEvents();
  }, []);

  const handleDelete = async (eventId: string, eventTitle: string) => {
    // Използваме window.confirm за потвърждение
    const confirmDelete = window.confirm(`Сигурни ли сте, че искате да изтриете събитието: "${eventTitle}"?`);
    if (!confirmDelete) {
      return;
    }

    try {
      await api.delete(`/events/${eventId}`); 
      setEvents(events.filter(event => event._id !== eventId));
      // Тук може да се добави toast нотификация
    } catch (err) {
      alert('Грешка при изтриване на събитието.');
      console.error(err);
    }
  };
  
  // ВАЖНО: Променено от BGN на €
  const formatPrice = (cents: number) => `${(cents / 100).toFixed(2)} €`;

  if (loading) {
    return <div className="p-4 md:p-8"><Loader className="animate-spin h-8 w-8 text-[#3533cd]" /> Зареждане на събития...</div>;
  }
  
  if (error) {
    return <div className="p-4 md:p-8 text-red-600">Грешка: {error}</div>;
  }

  return (
    // ПРОМЯНА: Padding-ът е по-малък на мобилен (p-4)
    <div className="p-4 md:p-8">
      {/* ПРОМЯНА: Заглавието е малко по-малко на мобилен */}
      <h1 className="text-2xl md:text-3xl font-bold text-[#075994] mb-6">Управление на събития</h1>
      
      {/* БУТОНИ ЗА НАВИГАЦИЯ */}
      {/* ПРОМЯНА: Бутоните се подреждат в колона на телефон и на ред на десктоп */}
      <div className="flex flex-col sm:flex-row justify-start space-y-3 sm:space-y-0 sm:space-x-4 mb-8">
        <Link
          to="/ezv-admin-access-b9f8d2ec-1a4e-4f7f-a0c9-3d6b71c8f0a0/events/create"
          className="bg-[#30e8b0] text-[#075994] px-5 py-2 rounded-lg font-semibold flex items-center justify-center sm:justify-start shadow-md hover:bg-[#6e67b4] hover:text-[#30e8b0] transition-colors w-full sm:w-auto"
        >
          <Plus className="h-5 w-5 mr-2" /> Добави ново събитие
        </Link>
        <Link
          to="/ezv-admin-access-b9f8d2ec-1a4e-4f7f-a0c9-3d6b71c8f0a0/events/transactions"
          className="bg-blue-500 text-white px-5 py-2 rounded-lg font-semibold flex items-center justify-center sm:justify-start shadow-md hover:bg-blue-600 transition-colors w-full sm:w-auto"
        >
          <DollarSign className="h-5 w-5 mr-2" /> Преглед на транзакции
        </Link>
        
        {/* НОВИЯТ БУТОН ЗА СКАНИРАНЕ */}
        <Link
          to="/ezv-admin-access-b9f8d2ec-1a4e-4f7f-a0c9-3d6b71c8f0a0/events/check-tickets"
          className="bg-green-600 text-white px-5 py-2 rounded-lg font-semibold flex items-center justify-center sm:justify-start shadow-md hover:bg-green-700 transition-colors w-full sm:w-auto"
        >
          <ScanLine className="h-5 w-5 mr-2" /> Сканирай билет
        </Link>

        {/*ПРОМЯНА: Този бутон вече сочи към /active-tickets, за да не дава грешка! */}
        <Link
          to="/ezv-admin-access-b9f8d2ec-1a4e-4f7f-a0c9-3d6b71c8f0a0/events/tickets"
          className="bg-purple-600 text-white px-5 py-2 rounded-lg font-semibold flex items-center justify-center sm:justify-start shadow-md hover:bg-purple-700 transition-colors w-full sm:w-auto"
        >
          <ClipboardList className="h-5 w-5 mr-2" /> Списък със закупени билети
        </Link>
      </div>

      {events.length === 0 ? (
        <div className="p-10 bg-white rounded-lg shadow-inner text-center">
          <p className="text-xl text-gray-600">Няма намерени събития.</p>
        </div>
      ) : (
        <div className="bg-white rounded-lg shadow-lg overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Заглавие</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Статус</th> {/* Нова колона */}
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Категория</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Дата</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Цена</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Действия</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {events.map((event) => (
                <tr key={event._id}>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-[#075994]">
                    <div className="flex items-center">
                        {event.image && (
                            <img 
                                src={event.image} 
                                alt={event.title} 
                                className="h-10 w-10 rounded-md object-cover mr-3"
                            />
                        )}
                        {event.title}
                    </div>
                  </td>
                  {/* КОЛОНА ЗА СТАТУС */}
                  <td className="px-6 py-4 whitespace-nowrap">
                      {event.isActive 
                        ? <span className="flex items-center text-green-600 text-xs font-bold bg-green-100 px-2 py-1 rounded-full w-fit"><Eye className="w-3 h-3 mr-1"/> Активно</span> 
                        : <span className="flex items-center text-gray-500 text-xs font-bold bg-gray-100 px-2 py-1 rounded-full w-fit"><EyeOff className="w-3 h-3 mr-1"/> Скрито</span>
                      }
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{event.category}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{event.date}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-green-600">{formatPrice(event.priceCents)}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <Link
                      to={`/ezv-admin-access-b9f8d2ec-1a4e-4f7f-a0c9-3d6b71c8f0a0/events/edit/${event.slug}`}
                      className="text-indigo-600 hover:text-indigo-900 mr-4 inline-flex items-center"
                    >
                      <Edit className="h-4 w-4 mr-1" /> Редактирай
                    </Link>
                    <button
                      onClick={() => handleDelete(event._id, event.title)}
                      className="text-red-600 hover:text-red-900 inline-flex items-center"
                    >
                      <Trash2 className="h-4 w-4 mr-1" /> Изтрий
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default Events;