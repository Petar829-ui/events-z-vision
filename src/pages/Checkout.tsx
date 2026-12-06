import React, { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, Lock, Loader, ShieldCheck, Ticket, Calendar, User, Users } from 'lucide-react';
import api from '../axiosConfig';

// -------------------------------------------------------------------
// ---- КОНСТАНТИ ----
// -------------------------------------------------------------------
const EURO_EXCHANGE_RATE = 1.95583;

const formatPriceDual = (cents: number) => {
    const eurValue = cents / 100;
    const bgnValue = eurValue * EURO_EXCHANGE_RATE;
    return `${eurValue.toFixed(2)} € (${bgnValue.toFixed(2)} лв.)`;
};

// -------------------------------------------------------------------
// ---- ТИПОВЕ ----
// -------------------------------------------------------------------
interface DraftOrder {
    eventId: string;
    eventTitle: string;
    priceCents: number;
    date: string;
    quantity: number;
    buyerName: string;
    buyerEmail: string;
    guestNames: string[];
}

// -------------------------------------------------------------------
// ---- КОМПОНЕНТ ----
// -------------------------------------------------------------------
const Checkout: React.FC = () => {
  const navigate = useNavigate();
  const [draftOrder, setDraftOrder] = useState<DraftOrder | null>(null);

  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Зареждане на данните от sessionStorage
  useEffect(() => {
      const dataString = sessionStorage.getItem('checkoutDraft');
      if (!dataString) {
          navigate('/z-experience/avtorski');
          return;
      }
      try {
          const parsedData = JSON.parse(dataString);
          if (!parsedData.eventId || !parsedData.quantity) {
              navigate('/z-experience/avtorski');
              return;
          }
          setDraftOrder(parsedData);
      } catch (e) {
          navigate('/z-experience/avtorski');
      }
  }, [navigate]);

  if (!draftOrder) return null; // Предпазва от рендер преди redirect-а

  const totalAmountCents = draftOrder.priceCents * draftOrder.quantity;

  const handlePayment = async () => {
      setErrorMessage(null);
      setIsProcessing(true);

      try {
          // Форматираме гостите за бекенда (Разделяме име от фамилия грубо)
          const formattedGuests = draftOrder.guestNames.map((fullName: string) => {
              const parts = fullName.trim().split(/\s+/);
              return {
                  firstName: parts[0] || 'Гост',
                  lastName: parts.length > 1 ? parts.slice(1).join(' ') : ''
              };
          });

          // ПРАВИМ ЗАЯВКАТА
          // Забележи: Не пращаме цена към сървъра, той си я смята сам!
          const response = await api.post<{ redirectUrl: string, orderId: string }>('/transactions/checkout', {
              eventId: draftOrder.eventId,
              buyerName: draftOrder.buyerName,
              buyerEmail: draftOrder.buyerEmail,
              quantity: draftOrder.quantity,
              guests: formattedGuests 
          });

          const { redirectUrl, orderId } = response.data;

          if (redirectUrl) {
              // Записваме данните за Success страницата
              sessionStorage.setItem('ticketData', JSON.stringify({
                  eventId: draftOrder.eventId,
                  eventTitle: draftOrder.eventTitle,
                  quantity: draftOrder.quantity,
                  totalAmountCents: totalAmountCents, // Пазим за визуализация
                  buyerName: draftOrder.buyerName,
                  buyerEmail: draftOrder.buyerEmail,
                  orderId: orderId 
              }));

              // Задължително чистим драфта, за да не се ползва отново
              sessionStorage.removeItem('checkoutDraft');
              
              // Пренасочваме към Paysera
              window.location.href = redirectUrl;
          } else {
              throw new Error("Невалиден отговор от платежната система.");
          }

      } catch (err: any) {
          console.error("Checkout Error:", err);
          const serverMsg = err.response?.data?.message || "Възникна грешка при свързване със системата за плащане. Моля, опитайте отново.";
          setErrorMessage(serverMsg);
          setIsProcessing(false);
      }
  };

  return (
    <div className="min-h-screen pt-24 pb-12 px-4 sm:px-6 lg:px-8 bg-gradient-to-r from-[#000000] via-[#3533cd] to-[#075994] flex items-start justify-center font-inter">
      
      <div className="max-w-3xl w-full bg-white rounded-2xl shadow-2xl overflow-hidden flex flex-col mt-4 md:mt-10">
        
        {/* ---- HEADER ---- */}
        <div className="bg-[#075994] text-white p-4 sm:p-6 relative flex items-center justify-center border-b-[5px] border-[#30e8b0]">
            <button 
                onClick={() => navigate(-1)} 
                className="absolute left-4 top-1/2 -translate-y-1/2 text-white hover:text-[#30e8b0] flex items-center text-sm font-semibold transition-colors bg-white/10 px-3 py-1.5 rounded-lg"
            >
                <ArrowLeft className="w-4 h-4 mr-1 sm:mr-2" /> 
                <span className="hidden sm:inline">Назад</span>
            </button>
            <h1 className="text-xl sm:text-2xl font-bold font-poppins tracking-wide">
                Преглед на поръчката
            </h1>
        </div>

        {/* ---- BODY ---- */}
        <div className="p-5 sm:p-8 flex-1 bg-[#f8fafb]">
            
            {/* Обобщение на събитието */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden mb-6">
                <div className="bg-[#f0f4f8] px-5 py-3 border-b border-gray-100 flex items-center">
                    <Ticket className="w-5 h-5 text-[#3533cd] mr-2" />
                    <h2 className="text-lg font-bold text-[#075994]">Детайли за резервацията</h2>
                </div>
                
                <div className="p-5 space-y-4 text-sm sm:text-base text-gray-700">
                    <div className="flex justify-between items-start gap-4">
                        <span className="font-semibold text-gray-500 flex items-center min-w-[100px]">
                            <Ticket className="w-4 h-4 mr-2" /> Събитие:
                        </span>
                        <span className="text-right font-bold text-[#075994]">{draftOrder.eventTitle}</span>
                    </div>

                    <div className="flex justify-between items-start gap-4">
                        <span className="font-semibold text-gray-500 flex items-center min-w-[100px]">
                            <Calendar className="w-4 h-4 mr-2" /> Дата:
                        </span>
                        <span className="text-right font-medium">{draftOrder.date}</span>
                    </div>

                    <div className="flex justify-between items-start gap-4">
                        <span className="font-semibold text-gray-500 flex items-center min-w-[100px]">
                            <User className="w-4 h-4 mr-2" /> Купувач:
                        </span>
                        <span className="text-right font-medium">
                            {draftOrder.buyerName} <br className="sm:hidden" />
                            <span className="text-gray-500 text-xs sm:text-sm">({draftOrder.buyerEmail})</span>
                        </span>
                    </div>

                    <div className="flex justify-between items-start gap-4 pb-2">
                        <span className="font-semibold text-gray-500 flex items-center min-w-[100px]">
                            <Ticket className="w-4 h-4 mr-2" /> Билети:
                        </span>
                        <span className="text-right font-bold text-[#3533cd]">{draftOrder.quantity} бр.</span>
                    </div>
                    
                    {/* Гости (Ако има повече от 1 билет) */}
                    {draftOrder.guestNames && draftOrder.guestNames.length > 0 && (
                        <div className="pt-4 border-t border-gray-100">
                            <span className="font-semibold text-gray-500 flex items-center mb-2">
                                <Users className="w-4 h-4 mr-2" /> Имена на гостите:
                            </span>
                            <ul className="text-sm list-inside list-disc pl-1 space-y-1 text-gray-600 bg-gray-50 p-3 rounded-lg border border-gray-100">
                                {draftOrder.guestNames.map((g, i) => (
                                    <li key={i} className="font-medium">{g}</li>
                                ))}
                            </ul>
                        </div>
                    )}
                </div>
            </div>

            {/* Тотална сума */}
            <div className="flex flex-col sm:flex-row justify-between items-center bg-[#075994] text-white p-5 sm:p-6 rounded-xl mb-8 shadow-md">
                <span className="text-lg font-medium mb-2 sm:mb-0">Обща сума за плащане:</span>
                <span className="text-2xl sm:text-3xl font-extrabold text-[#30e8b0] tracking-wider">
                    {formatPriceDual(totalAmountCents)}
                </span>
            </div>

            {/* Error Message */}
            {errorMessage && (
                <div className="mb-6 p-4 bg-red-50 border-l-4 border-red-500 rounded-r-lg shadow-sm">
                    <p className="text-sm text-red-700 font-semibold">{errorMessage}</p>
                </div>
            )}

            {/* Бутон за плащане */}
            <div className="mt-8">
                <button
                    onClick={handlePayment}
                    disabled={isProcessing}
                    className={`w-full py-4 sm:py-5 text-lg sm:text-xl rounded-xl font-bold shadow-xl transition-all duration-300 flex items-center justify-center ${
                        isProcessing
                        ? "bg-gray-400 text-white cursor-not-allowed opacity-90"
                        : "bg-[#30e8b0] text-[#075994] hover:bg-[#6e67b4] hover:text-[#30e8b0] transform hover:-translate-y-1 hover:shadow-2xl"
                    }`}
                >
                    {isProcessing ? (
                        <><Loader className="animate-spin w-6 h-6 mr-3" /> ПРЕНАСОЧВАНЕ КЪМ PAYSERA...</>
                    ) : (
                        <><Lock className="w-6 h-6 mr-3" /> ПОТВЪРДИ И ПЛАТИ</>
                    )}
                </button>
                
                <div className="flex items-center justify-center mt-5 text-gray-500 text-xs sm:text-sm">
                    <ShieldCheck className="w-4 h-4 mr-1 text-green-600" />
                    <span>С натискане на бутона ще бъдете пренасочени към системата на Paysera.</span>
                </div>
            </div>

        </div>
      </div>
    </div>
  );
};

export default Checkout;