import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCircle } from 'lucide-react'; 

// Константа за курс (фиксиран)
const EURO_EXCHANGE_RATE = 1.95583; 
const EVENTS_CACHE_KEY = 'zEventsCache_Final_V21'; // Увери се, че ключът съвпада с този в AuthorsZ.tsx

// ВАЖНО: Вече приемаме, че cents са в ЕВРО!
const formatPriceDual = (cents: number) => {
    const eurValue = cents / 100;
    const bgnValue = eurValue * EURO_EXCHANGE_RATE;
    
    // Формат: "10.00 € (19.56 лв.)" - Еврото е водещо
    return `${eurValue.toFixed(2)} € (${bgnValue.toFixed(2)} лв.)`;
};

// Интерфейси
interface EventItem {
    _id: string;
    seats?: number;
    [key: string]: any; 
}

interface TicketData {
    orderId?: string;
    eventId: string;
    eventTitle: string;
    quantity: number;
    totalAmountCents: number; // ТОВА ВЕЧЕ Е В ЕВРО
    buyerName: string;
    buyerEmail: string;
    paymentSource?: string;
}

const Success: React.FC = () => {
  const navigate = useNavigate();
  const [ticketData, setTicketData] = useState<TicketData | null>(null);
  
  useEffect(() => {
    // 1. Четем данните, запазени от AuthorsZ
    const dataString = sessionStorage.getItem('ticketData');

    if (!dataString) {
      navigate('/z-experience/avtorski', { replace: true });
      return;
    }

    let data: TicketData;
    try {
      data = JSON.parse(dataString);
      if (!data.eventId) {
        throw new Error('Missing eventId in ticket data.');
      }
      setTicketData(data); 
    } catch (e) {
      console.error('Error parsing ticketData', e);
      sessionStorage.removeItem('ticketData'); 
      navigate('/z-experience/avtorski', { replace: true });
      return;
    }

    // 2. АКТУАЛИЗАЦИЯ НА ЛОКАЛНИЯ КЕШ (UX Optimistic Update)
    // Тази логика си остава същата, защото вадим бройки, не валута.
    const updateLocalCache = (ticket: TicketData) => {
      try {
        const eventsCacheString = sessionStorage.getItem(EVENTS_CACHE_KEY);
        
        if (eventsCacheString) {
          let events: EventItem[] = JSON.parse(eventsCacheString);
          
          const updatedEvents = events.map(event => {
            if (event._id === ticket.eventId) { 
              const newSeats = (event.seats !== undefined && event.seats < 10000)
                ? Math.max(0, event.seats - ticket.quantity) 
                : event.seats; 
              
              return { ...event, seats: newSeats };
            }
            return event;
          });

          sessionStorage.setItem(EVENTS_CACHE_KEY, JSON.stringify(updatedEvents));
        }
      } catch (e) {
        console.error('[CACHE] Failed to update local events cache', e);
      }
    }
    
    updateLocalCache(data);

    // Изчистваме данните след успешен рендър
    // sessionStorage.removeItem('ticketData'); 

  }, [navigate]);

  if (!ticketData) {
    return (
      <div className="min-h-screen grid place-items-center bg-gray-50">
        <div className="flex flex-col items-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#30e8b0] mb-4"></div>
            <h1 className="text-xl text-gray-500">Обработка на билета...</h1>
        </div>
      </div>
    );
  }

  const { orderId, eventTitle, quantity, totalAmountCents, buyerName } = ticketData;
  // Вече функцията смята правилно (Евро -> Лева)
  const totalAmountFormatted = formatPriceDual(totalAmountCents);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-r from-[#000000] via-[#3533cd] to-[#075994] p-6">
      <div className="bg-white rounded-2xl p-6 sm:p-8 shadow-2xl max-w-lg w-full text-center animate-in fade-in zoom-in duration-300">
        
        <CheckCircle className="mx-auto h-16 w-16 text-green-500 mb-4" />
        
        <h1 className="text-2xl sm:text-3xl font-bold text-[#075994] mb-2">Плащането е успешно!</h1>
        
        <p className="text-gray-700 mb-6 text-sm sm:text-base">
          Благодарим Ви, <span className="font-bold text-[#3533cd]">{buyerName}</span>!
          <br/>
          {/* 🔥 ПРОМЯНА: Динамично съобщение според броя билети */}
          {quantity > 1 
            ? "Вашите билети бяха изпратени на посочения от Вас имейл."
            : "Вашият билет беше изпратен на посочения от Вас имейл."}
        </p>
        
        <div className="bg-[#f8fafb] rounded-xl p-5 mb-6 border border-gray-200 text-left text-sm sm:text-base shadow-inner">
          
          <div className="mb-3 flex justify-between items-start border-b border-gray-100 pb-2">
            <span className="font-semibold text-gray-600">Събитие:</span> 
            <span className='font-bold text-[#075994] text-right max-w-[60%]'>{eventTitle}</span>
          </div>
          
          <div className="mb-3 flex justify-between">
            <span className="font-semibold text-gray-600">Брой билети:</span> 
            <span className='font-bold text-gray-800'>{quantity} бр.</span>
          </div>
          
          <div className="mb-3 flex justify-between font-bold text-[#3533cd] text-lg">
            <span className="">Обща сума:</span> 
            <span>{totalAmountFormatted}</span>
          </div>

          {orderId && (
             <div className="mt-4 pt-2 border-t border-gray-200 flex justify-between text-xs text-gray-400">
                <span>Номер на поръчка:</span>
                <span className="font-mono">{orderId}</span>
             </div>
          )}
        </div>

        <button
          onClick={() => navigate('/z-experience/avtorski')}
          className="mt-2 bg-[#30e8b0] hover:bg-[#6e67b4] hover:text-white text-[#075994] font-bold py-3 px-6 rounded-xl transition-all w-full text-base sm:text-lg shadow-md hover:shadow-lg transform hover:-translate-y-0.5"
        >
          Върни се към събитията
        </button>
      </div>
    </div>
  );
};

export default Success;