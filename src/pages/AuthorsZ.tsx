import React, { useState, useEffect, useMemo } from "react";
import { Link, useParams, useNavigate, useLocation } from "react-router-dom";
import {
  Calendar,
  User,
  Tag,
  ShoppingCart,
  Lock,
  Info,
  AlertTriangle,
  Loader,
  Archive,
  CalendarCheck,
  Image as ImageIcon,
  ArrowRight
} from "lucide-react";
import api from "../axiosConfig";
import { usePageContext } from '../components/PageContext';

// -------------------------------------------------------------------
// ---- КОНСТАНТИ ----
// -------------------------------------------------------------------
const EURO_EXCHANGE_RATE = 1.95583;
const EVENTS_CACHE_KEY = "zEventsCache_Final_V21";

// -------------------------------------------------------------------
// ---- HELPERS ----
// -------------------------------------------------------------------

// КОРЕКЦИЯ: Тази функция вече НЕ трие таговете (Bold, Underline), а само декодира символите
const unescapeHTML = (html: string): string => {
  if (!html) return "";
  try {
    const txt = document.createElement("textarea");
    txt.innerHTML = html;
    return txt.value;
  } catch (e) {
    return html;
  }
};

const generateShortDescription = (longDescription: string): string => {
  // 1. Декодираме, за да получим HTML
  const rawHTML = unescapeHTML(longDescription);
  
  // 2. Тук вече искаме да изчистим таговете за краткото описание
  // Премахваме Headings
  let filteredHTML = rawHTML.replace(/<h[1-6].*?>.*?<\/h[1-6]>/gi, "");

  // Добавяме интервали
  const spacedHTML = filteredHTML
    .replace(/<\/p>/gi, " ") 
    .replace(/<br\s*\/?>/gi, " "); 

  // Чистим всички останали тагове, за да остане само текст за превюто
  const plainText = spacedHTML
    .replace(/<\/?[^>]+(>|$)/g, "") 
    .replace(/&nbsp;/g, " ") 
    .replace(/\s+/g, " "); 

  const words = plainText.trim().split(" ").filter(word => word.length > 0);
  const shortText = words.slice(0, 10).join(" ");

  if (words.length > 10) {
    return shortText + "...";
  }
  return shortText;
};

const formatDateTime = (dateString: string, timeString?: string): string => {
  try {
    const date = new Date(dateString);
    if (isNaN(date.getTime())) {
      return `Невалидна дата${timeString ? ` • ${timeString}` : ""}`;
    }
    const day = date.getDate().toString().padStart(2, "0");
    const month = (date.getMonth() + 1).toString().padStart(2, "0");
    const year = date.getFullYear();
    const formattedDate = `${day}.${month}.${year}`;

    let time = timeString?.trim();
    if (time && time !== "" && time !== "00:00") {
      const timeRegex = /^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/;
      if (timeRegex.test(time)) {
        return `${formattedDate} от ${time}`;
      }
    }
    return formattedDate;
  } catch (e) {
    return dateString;
  }
};

// ЛОГИКА ЗА ИЗТЕКЛО СЪБИТИЕ
const isEventExpired = (dateString: string, timeString?: string): boolean => {
    try {
        const now = new Date();
        const eventDate = new Date(dateString);
        
        if (isNaN(eventDate.getTime())) return false;

        if (timeString && /^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/.test(timeString)) {
            const [hours, minutes] = timeString.split(':').map(Number);
            eventDate.setHours(hours, minutes, 0, 0);
        } else {
            eventDate.setHours(23, 59, 59, 999);
        }

        return now > eventDate;
    } catch (e) {
        return false;
    }
};

// ТИП
export type EventItem = {
  _id: string;
  title: string;
  long: string;
  organizer: string;
  date: string;
  time?: string;
  venue?: string;
  category: string;
  image: string;
  priceCents: number;
  seats?: number;
  slug: string;
  isActive?: boolean;
};

// -------------------------------------------------------------------
// ---- COMPONENT START ----
// -------------------------------------------------------------------
const AuthorsZ: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const params = useParams<{ slug?: string }>();
  const slug = params.slug;

  const { setIs404Active, setWhite } = usePageContext();

  // --- STATE ---
  const [allEvents, setAllEvents] = useState<EventItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  
  const [selectedCategory, setSelectedCategory] = useState<string>("");
  const [isArchiveMode, setIsArchiveMode] = useState<boolean>(false);

  // Checkout State
  const [quantity, setQuantity] = useState<number>(1);
  const [buyerName, setBuyerName] = useState<string>("");
  const [buyerEmail, setBuyerEmail] = useState<string>("");
  
  // 🔥 ДОБАВЕНО: State за имената на допълнителните гости
  const [guestNames, setGuestNames] = useState<string[]>([]);
  
  const [purchaseMessage, setPurchaseMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isCheckoutProcessing, setIsCheckoutProcessing] = useState<boolean>(false);

  // 🔥 ВЪРНАТИ ЧЕКБОКСОВЕТЕ
  const [agreedToTerms, setAgreedToTerms] = useState<boolean>(false);
  const [agreedToPrivacy, setAgreedToPrivacy] = useState<boolean>(false);
  const [agreedToShipping, setAgreedToShipping] = useState<boolean>(false);

  // --- EFFECT: NAVBAR STYLE ---
  useEffect(() => {
    const handleResize = () => {
        const isMobile = window.innerWidth < 768; 
        if (slug && isMobile) {
            setIs404Active(true);
            setWhite(true);
        } else {
            setIs404Active(false);
            setWhite(false);
        }
    };
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => {
        window.removeEventListener('resize', handleResize);
        setIs404Active(false);
        setWhite(false);
    };
  }, [slug, setIs404Active, setWhite]);

  // --- FETCH EVENTS ---
  const fetchAllEvents = async () => {
    setLoading(true);
    setError(null);
    sessionStorage.removeItem(EVENTS_CACHE_KEY);

    try {
      const [activeRes, archiveRes] = await Promise.all([
        api.get<EventItem[]>("/events"),
        api.get<EventItem[]>("/events?archive=true")
      ]);
      
      const combined = [...activeRes.data, ...archiveRes.data];
      const uniqueEvents = Array.from(new Map(combined.map(item => [item._id, item])).values());
      setAllEvents(uniqueEvents);
    } catch (err) {
      const axiosError = (err as any).response;
      let apiError = "Неуспешно зареждане на събитията.";
      if (axiosError) {
        apiError = `Грешка ${axiosError.status}: Сървърът не върна данни.`;
      } else {
        apiError = "Неуспешна връзка със сървъра.";
      }
      console.error("Failed to fetch events:", err);
      setError(apiError);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAllEvents();
  }, []);

  // Следим quantity и автоматично оразмеряваме масива за гостите
  useEffect(() => {
    if (quantity > 1) {
        setGuestNames(prev => {
            const newArray = [...prev];
            // Трябват ни (quantity - 1) места за гости
            while (newArray.length < quantity - 1) {
                newArray.push("");
            }
            return newArray.slice(0, quantity - 1);
        });
    } else {
        setGuestNames([]);
    }
  }, [quantity]);

  // Хендлър за промяна на име на конкретен гост
  const handleGuestNameChange = (index: number, value: string) => {
      const newGuestNames = [...guestNames];
      newGuestNames[index] = value;
      setGuestNames(newGuestNames);
  };

  // --- DISPLAY LOGIC ---
  const displayEvents = useMemo(() => {
    let filtered = allEvents;

    if (isArchiveMode) {
        filtered = filtered.filter(e => isEventExpired(e.date, e.time));
    } else {
        filtered = filtered.filter(e => !isEventExpired(e.date, e.time));
    }

    if (isArchiveMode && selectedCategory) {
        filtered = filtered.filter(e => e.category === selectedCategory);
    }

    return filtered;
  }, [allEvents, isArchiveMode, selectedCategory]);

  const categories = useMemo(() => {
    if (!isArchiveMode) return []; 
    const archiveEvents = allEvents.filter(e => isEventExpired(e.date, e.time));
    return Array.from(new Set(archiveEvents.map(e => e.category)));
  }, [allEvents, isArchiveMode]);

  // --- GRID CLASSES ---
  const gridClasses = useMemo(() => {
    const count = displayEvents.length;
    if (count === 1) return "grid grid-cols-1 md:grid-cols-1 lg:grid-cols-1 max-w-xl mx-auto";
    if (count === 2) return "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 max-w-3xl mx-auto";
    if (count === 4) return "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 max-w-4xl mx-auto";
    return "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3";
  }, [displayEvents.length]);

  // --- DETAIL PAGE LOGIC ---
  const event = useMemo(() => {
    return slug ? allEvents.find(e => e.slug === slug) ?? null : null;
  }, [slug, allEvents]);

  // -------------------------------------------------------------
  // ⭐ ВАЖНО: ТУК Е ПРОМЯНАТА ЗА ЕВРОТО
  // Вече приемаме, че 'cents' са Евро центове от базата
  // -------------------------------------------------------------
  const formatPriceDual = (cents: number) => {
    const eurValue = cents / 100;
    const bgnValue = eurValue * EURO_EXCHANGE_RATE;
    // Формат: "10.00 € (19.56 лв.)"
    return `${eurValue.toFixed(2)} € (${bgnValue.toFixed(2)} лв.)`;
  };

  const totalAmount = useMemo(() => {
    if (!event) return 0;
    return event.priceCents * quantity;
  }, [event, quantity]);

  const isExpired = useMemo(() => {
      if (!event) return false;
      return isEventExpired(event.date, event.time);
  }, [event]);

  const isSeatAvailable = useMemo(() => {
    if (!event || event.seats === undefined || event.seats === null || event.seats >= 10000) return true;
    return !!(quantity <= event.seats);
  }, [event, quantity]);

  const isCheckoutButtonDisabled = useMemo(() => {
    if (isExpired) return true;
    
    // 🔥 По-строга проверка за имейла с RegEx
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const isInputInvalid = !buyerName.trim() || !emailRegex.test(buyerEmail.trim());
    
    // Проверка дали са попълнени имената на всички гости
    const areGuestsInvalid = guestNames.some(name => !name.trim());
    
    const isQuantityInvalid = quantity <= 0 || quantity > 10;
    const areSeatsSoldOut = !!(
      event &&
      event.seats !== undefined &&
      event.seats !== null &&
      event.seats !== 10000 &&
      event.seats === 0
    );

    return (
      isCheckoutProcessing ||
      isInputInvalid ||
      areGuestsInvalid || 
      isQuantityInvalid ||
      !isSeatAvailable ||
      areSeatsSoldOut ||
      !agreedToTerms || // 🔥 ЧЕКБОКСОВЕТЕ СЕ ИЗИСКВАТ!
      !agreedToPrivacy ||
      !agreedToShipping
    );
  }, [
    isExpired,
    isCheckoutProcessing, 
    buyerName, 
    buyerEmail,
    guestNames, 
    quantity, 
    isSeatAvailable, 
    event,
    agreedToTerms,
    agreedToPrivacy,
    agreedToShipping
  ]);

  // ---- CHECKOUT HANDLER ----
  const handleProceedToCheckout = () => {
    setErrorMessage(null);
    setPurchaseMessage(null);

    if (!event) return setErrorMessage("Събитието не е намерено.");
    if (isExpired) return;

    if (!isSeatAvailable) {
      return setErrorMessage(
        `Грешка: Налични са само ${event.seats || 0} места. Моля, намалете броя на билетите.`
      );
    }

    // Второ ниво на защита за чекбоксовете
    if (!agreedToTerms || !agreedToPrivacy || !agreedToShipping) {
        return setErrorMessage("Моля, приемете Общите условия и Политиките, за да продължите.");
    }
    
    // Проверка за име и имейл на купувача със стриктен RegEx
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!buyerName.trim() || !emailRegex.test(buyerEmail.trim())) {
      return setErrorMessage("Моля, попълнете коректно Име и Email.");
    }

    // Проверка за имената на гостите
    if (guestNames.some(name => !name.trim())) {
        return setErrorMessage("Моля, попълнете имената на всички гости.");
    }

    // Запазваме данните във временната памет и пренасочваме към чекаута
    const draftOrder = {
        eventId: event._id,
        eventTitle: event.title,
        priceCents: event.priceCents,
        date: formatDateTime(event.date, event.time),
        quantity: quantity,
        buyerName: buyerName.trim(),
        buyerEmail: buyerEmail.trim(),
        guestNames: guestNames.map(n => n.trim())
    };

    sessionStorage.setItem('checkoutDraft', JSON.stringify(draftOrder));
    navigate('/z-experience/avtorski/checkout');
  };

  useEffect(() => {
    if (slug) {
      setPurchaseMessage(null);
      setErrorMessage(null);
      setQuantity(1);
      setGuestNames([]); // Нулираме гостите
      setAgreedToTerms(false);
      setAgreedToPrivacy(false);
      setAgreedToShipping(false);
    }
  }, [slug]);

  // =========================================================
  // RENDER: DETAIL PAGE
  // =========================================================
  if (slug) {
    if (!event) {
      return (
        <div className="min-h-screen bg-gradient-to-r from-[#000000] via-[#3533cd] to-[#075994] pb-10">
          <div className="max-w-4xl mx-auto p-8 text-white">
            <h2 className="text-3xl font-bold mb-4">Събитие не е намерено</h2>
            <p className="mb-6">
              Събитието, което търсите, не съществува или е премахнато.
            </p>
            <Link
              to="/z-experience/avtorski"
              className="inline-block bg-[#30e8b0] text-[#075994] px-5 py-3 rounded-xl font-semibold transition-colors duration-200 hover:bg-[#6e67b4] hover:text-[#30e8b0]"
            >
              Върни се към събитията
            </Link>
          </div>
        </div>
      );
    }

    const seatsLeft = (event.seats !== undefined && event.seats !== null) ? event.seats : null;
    // ⭐ ПРОВЕРКА ЗА ИЗЧЕРПАНИ МЕСТА
    const isSoldOut = seatsLeft === 0;

    return (
      <div className="min-h-screen bg-white md:bg-transparent md:bg-gradient-to-r md:from-[#000000] md:via-[#3533cd] md:to-[#075994] pb-0 md:pb-10">
        <div className="max-w-5xl mx-auto px-0 sm:px-6 lg:px-8 pt-20 md:pt-24 pb-0 md:pb-12">
          
          {/* HEADER АКО Е ИЗТЕКЛО */}
          {isExpired && (
            <div className="mx-4 sm:mx-0 bg-red-500 text-white text-center py-3 rounded-xl mb-6 font-bold text-xl shadow-lg">
              СЪБИТИЕТО Е ПРИКЛЮЧИЛО
            </div>
          )}

          <div className="bg-white rounded-none md:rounded-2xl overflow-hidden grid grid-cols-1 lg:grid-cols-3 gap-0 shadow-lg">
            
            {/* --- LEFT COLUMN --- */}
            {/* АКО Е ИЗТЕКЛО -> col-span-3 (пълна ширина). ИНАЧЕ -> col-span-2 */}
            <div className={`p-4 sm:p-6 ${isExpired ? 'lg:col-span-3' : 'lg:col-span-2'}`}>
              <img
                src={event.image}
                alt={event.title}
                // БЕЗ GRAYSCALE
                className="w-full h-72 object-cover rounded-none md:rounded-lg mb-6"
                onError={e => {
                  e.currentTarget.src =
                    "https://placehold.co/1200x720/6e67b4/30e8b0?text=Event+Image";
                }}
              />
              <h1 className="text-2xl sm:text-3xl font-bold text-[#075994] mb-2">
                {event.title}
              </h1>
              <div className="flex flex-wrap items-center gap-2 sm:gap-4 text-sm text-[#6e67b4] mb-4">
                <div className="flex items-center">
                  <Calendar className="h-4 w-4 mr-1" />
                  {formatDateTime(event.date, event.time)}
                </div>
                <div className="flex items-center">
                  <User className="h-4 w-4 mr-1" />
                  {event.organizer}
                </div>
                <div className="flex items-center">
                  <Tag className="h-4 w-4 mr-1" />
                  {event.category}
                </div>
              </div>

              {/* ID-Specific STYLE tag */}
              <div
                id="event-content-container" 
                className="text-gray-700 mb-6 prose max-w-none"
                dangerouslySetInnerHTML={{
                  __html: `
                    <style>
                        #event-content-container p {
                            margin-top: 0 !important;
                            margin-bottom: 0.5rem !important;
                        }
                    </style>
                    ${unescapeHTML(event.long)}
                  `,
                }}
              />

              <div className="text-sm text-gray-600 space-y-2 mb-6 p-4 bg-gray-50 rounded-lg border border-gray-100">
                <div>
                  <strong>Място:</strong> {event.venue}
                </div>
                
                {/* Скриваме местата и курса САМО ако е изтекло */}
                {!isExpired && (
                    <>
                    <div>
                        <strong>Свободни места:</strong>
                        {seatsLeft === null ? (
                            "Неограничени"
                        ) : seatsLeft === 0 ? (
                            <span className="text-red-600 font-bold">Изчерпани</span>
                        ) : (
                            <span
                            className={
                                seatsLeft <= 5
                                ? "text-red-600 font-bold"
                                : "text-green-600 font-semibold"
                            }
                            >
                            {seatsLeft}
                            {seatsLeft <= 5 && " (Последни билети!)"}
                            </span>
                        )}
                    </div>
                    <div>
                        <strong>Курс за превалутиране:</strong> 1 € = {EURO_EXCHANGE_RATE} лв.
                    </div>
                    </>
                )}
              </div>

              <div className="mt-6">
                <Link
                  to="/z-experience/avtorski"
                  className="inline-block text-sm text-[#075994] hover:text-[#3533cd] underline transition-colors"
                >
                  « Върни се към събитията
                </Link>
              </div>
            </div>

            {/* --- RIGHT COLUMN: CHECKOUT (ИЗЧЕЗВА НАПЪЛНО АКО Е ИЗТЕКЛО) --- */}
            {!isExpired && (
                <aside className="p-4 sm:p-6 bg-[#f8fafb] lg:border-l border-gray-100">
                <h2 className="text-xl sm:text-2xl font-bold text-[#075994] mb-4">
                    Резервация
                </h2>

                <div className="mb-6 border-b pb-4">
                    <div className="text-sm text-gray-500">Цена на билет</div>
                    <div className="text-2xl sm:text-3xl font-bold text-[#075994]">
                    {formatPriceDual(event.priceCents)}
                    </div>
                </div>

                {/* Quantity Selector */}
                <div className="mb-2">
                    <label className="block text-sm text-gray-600 mb-2 font-medium">
                    Брой билети (макс. 10)
                    </label>
                    <div className="inline-flex items-center border border-gray-300 rounded-full overflow-hidden shadow-sm bg-white">
                    <button
                        onClick={() => setQuantity(q => Math.max(1, q - 1))}
                        className="px-3 py-1.5 text-lg sm:px-4 sm:py-2 sm:text-xl text-[#075994] hover:bg-gray-100 transition-colors rounded-l-full"
                        disabled={quantity <= 1}
                    >
                        -
                    </button>
                    <div className="px-4 py-1.5 text-base sm:px-6 sm:py-2 sm:text-lg font-bold text-[#075994]">
                        {quantity}
                    </div>
                    <button
                        onClick={() => setQuantity(q => Math.min(10, q + 1))}
                        className="px-3 py-1.5 text-lg sm:px-4 sm:py-2 sm:text-xl text-[#075994] hover:bg-gray-100 transition-colors rounded-r-full"
                        disabled={quantity >= 10 || (seatsLeft !== null && quantity >= seatsLeft)}
                    >
                        +
                    </button>
                    </div>
                </div>

                {seatsLeft !== null && !isSeatAvailable && seatsLeft > 0 && (
                    <div className="mb-6 p-2 text-xs text-red-700 bg-red-100 rounded-lg font-semibold">
                    Може да закупите максимум {seatsLeft} билета.
                    </div>
                )}
                {seatsLeft === 0 && (
                    <div className="mb-6 p-2 text-sm text-red-700 bg-red-100 rounded-lg font-bold">
                    Съжаляваме, билетите са **изчерпани**.
                    </div>
                )}

                {/* ⭐ КОНТЕЙНЕР ЗА ФОРМАТА: BLUR АКО НЯМА МЕСТА */}
                <div className={isSoldOut ? "opacity-50 blur-[1px] pointer-events-none select-none transition-all duration-300" : ""}>
                    
                    {/* Buyer Details */}
                    <div className="mb-4 mt-4">
                        <label className="block text-sm text-gray-600 mb-2 font-medium">
                        Име и фамилия (Купувач)
                        </label>
                        <input
                        type="text"
                        value={buyerName}
                        onChange={e => setBuyerName(e.target.value)}
                        className="w-full p-2.5 sm:p-3 rounded-lg border border-gray-300 focus:ring-[#3533cd] focus:border-[#3533cd] transition-shadow disabled:opacity-50 disabled:cursor-not-allowed"
                        placeholder="Иван Петров"
                        disabled={isSoldOut} // ⭐ DISABLED IF SOLD OUT
                        />
                    </div>

                    <div className="mb-6">
                        <label className="block text-sm text-gray-600 mb-2 font-medium">
                        Email (за получаване на билетите)
                        </label>
                        <input
                        type="email"
                        value={buyerEmail}
                        onChange={e => setBuyerEmail(e.target.value)}
                        className="w-full p-2.5 sm:p-3 rounded-lg border border-gray-300 focus:ring-[#3533cd] focus:border-[#3533cd] transition-shadow disabled:opacity-50 disabled:cursor-not-allowed"
                        placeholder="email@example.com"
                        disabled={isSoldOut} // DISABLED IF SOLD OUT
                        />
                    </div>

                    {/* 🔥 ДОБАВЕНО: Динамични полета за гостите */}
                    {quantity > 1 && (
                        <div className="mb-6 space-y-4 border-l-2 border-[#30e8b0] pl-4">
                            <p className="text-xs text-gray-500 font-medium italic">
                                За да бъде валиден всеки билет, моля въведете имената на останалите гости.
                            </p>
                            {guestNames.map((name, index) => (
                                <div key={index}>
                                    <label className="block text-xs text-gray-600 mb-1 font-medium">
                                        Име и фамилия (Гост {index + 1})
                                    </label>
                                    <input
                                        type="text"
                                        value={name}
                                        onChange={e => handleGuestNameChange(index, e.target.value)}
                                        className="w-full p-2 text-sm rounded-lg border border-gray-300 focus:ring-[#30e8b0] focus:border-[#30e8b0] transition-shadow disabled:opacity-50 disabled:cursor-not-allowed"
                                        placeholder={`Име на Гост ${index + 1}`}
                                        disabled={isSoldOut}
                                    />
                                </div>
                            ))}
                        </div>
                    )}

                    <div className="mb-6 p-4 bg-white border border-[#30e8b0] rounded-xl shadow-md">
                        <div className="flex items-center justify-between mb-3">
                        <h3 className="text-lg font-semibold text-[#075994]">
                            Плащането се осъществява със съдействието на Paysera
                        </h3>
                        <Lock className="h-5 w-5 text-[#30e8b0]" />
                        </div>
                        <p className="text-sm text-gray-600">
                            Поддържа: Банкови карти, Revolut, Google Pay и др.
                        </p>
                    </div>

                    {/* 🔥 ВЪРНАТИТЕ ЧЕКБОКСОВЕ (с красив дизайн) */}
                    <div className="mt-6 space-y-3 mb-6 p-4 bg-white border border-gray-200 rounded-xl shadow-sm">
                        <label className="flex items-start text-sm text-gray-700 cursor-pointer group">
                            <div className="flex items-center h-5">
                                <input 
                                    type="checkbox" 
                                    checked={agreedToTerms} 
                                    onChange={e => setAgreedToTerms(e.target.checked)} 
                                    className="w-5 h-5 text-[#3533cd] border-gray-300 rounded focus:ring-[#3533cd] cursor-pointer" 
                                />
                            </div>
                            <span className="ml-3 leading-tight group-hover:text-black transition-colors">
                                Съгласявам се с <Link to="/terms-and-conditions" target="_blank" className="text-[#075994] font-bold hover:underline">Общите условия</Link>.
                            </span>
                        </label>
                        <label className="flex items-start text-sm text-gray-700 cursor-pointer group">
                            <div className="flex items-center h-5">
                                <input 
                                    type="checkbox" 
                                    checked={agreedToPrivacy} 
                                    onChange={e => setAgreedToPrivacy(e.target.checked)} 
                                    className="w-5 h-5 text-[#3533cd] border-gray-300 rounded focus:ring-[#3533cd] cursor-pointer" 
                                />
                            </div>
                            <span className="ml-3 leading-tight group-hover:text-black transition-colors">
                                Съгласявам се с <Link to="/privacy-policy" target="_blank" className="text-[#075994] font-bold hover:underline">Политиката за поверителност</Link>.
                            </span>
                        </label>
                        <label className="flex items-start text-sm text-gray-700 cursor-pointer group">
                            <div className="flex items-center h-5">
                                <input 
                                    type="checkbox" 
                                    checked={agreedToShipping} 
                                    onChange={e => setAgreedToShipping(e.target.checked)} 
                                    className="w-5 h-5 text-[#3533cd] border-gray-300 rounded focus:ring-[#3533cd] cursor-pointer" 
                                />
                            </div>
                            <span className="ml-3 leading-tight group-hover:text-black transition-colors">
                                Съгласявам се с <Link to="/shipping-policy" target="_blank" className="text-[#075994] font-bold hover:underline">Политиката за доставка</Link> и <Link to="/refund-policy" target="_blank" className="text-[#075994] font-bold hover:underline">връщане на билети</Link>.
                            </span>
                        </label>
                    </div>

                </div> {/* End of Blurred Container */}

                {/* Total and Action Button */}
                <div className="mt-6 mb-4">
                    <div className="flex items-center justify-between text-xl font-bold text-[#075994] mb-4">
                    <span>Обща сума:</span>
                    <span className="text-[#3533cd]">
                        {formatPriceDual(totalAmount)}
                    </span>
                    </div>

                    <button
                    onClick={handleProceedToCheckout}
                    disabled={isCheckoutButtonDisabled}
                    className={`w-full py-3 text-base sm:py-4 sm:text-lg rounded-xl font-bold shadow-lg transition-all duration-300 transform flex items-center justify-center ${
                        isCheckoutButtonDisabled
                        ? "bg-gray-400 text-gray-700 cursor-not-allowed"
                        : "bg-[#30e8b0] text-[#075994] hover:scale-[1.01] hover:bg-[#6e67b4] hover:text-[#30e8b0]"
                    }`}
                    title="Преглед на поръчката"
                    >
                    {isCheckoutProcessing
                        ? "Зареждане..."
                        : totalAmount === 0
                        ? "Изберете брой билети"
                        : seatsLeft === 0
                        ? "БИЛЕТИТЕ СА ИЗЧЕРПАНИ"
                        : (
                        <span className="tracking-widest flex items-center justify-center">
                            ПРЕГЛЕД НА ПОРЪЧКАТА <ArrowRight className="ml-2 w-5 h-5" />
                        </span>
                        )}
                    </button>
                </div>

                {errorMessage && (
                    <div className="mt-4 p-3 bg-red-50 border border-red-300 rounded-lg shadow-inner">
                    <p className="text-sm text-red-700 font-medium whitespace-pre-line">
                        {errorMessage}
                    </p>
                    </div>
                )}

                {purchaseMessage && (
                    <div className="mt-4 p-3 bg-green-50 border border-green-300 rounded-lg shadow-inner">
                    <p className="text-sm text-green-700 font-medium whitespace-pre-line">
                        {purchaseMessage}
                    </p>
                    </div>
                )}
                </aside>
            )}
          </div>
        </div>
      </div>
    );
  }

  // =========================================================
  // RENDER: List / Grid Page (List View)
  // =========================================================
  return (
    <div className="min-h-screen bg-gradient-to-r from-[#000000] via-[#3533cd] to-[#075994] pb-10">
      {/* Hero Section */}
      <section className="relative h-auto md:h-[119ch] overflow-hidden isolate">
        <div
          aria-hidden="true"
          className="absolute inset-0 left-[-8px] right-[-8px] bg-cover bg-center -z-10 pointer-events-none"
          style={{ backgroundImage: "url('/images/main/B26.svg')" }}
        />
        <div className="relative z-10 mx-auto px-4 sm:px-6 lg:px-8 pt-24 md:pt-64 pb-16">
          <h2 className="text-4xl md:text-6xl font-poppins font-semibold text-[#30e8b0] text-center -mt-15 mb-5">
            <span className="text-white">Авторски</span> Z Experience{" "}
            <span className="text-white">събития</span>
          </h2>
        </div>
        <div className="mx-auto w-full max-w-lg md:w-[630px] backdrop-blur-md aspect-square rounded-full border-4 border-[#30e8b0] grid place-items-center p-6 md:p-10 mb-20">
          <p className="text-base sm:text-2xl md:text-3xl font-inter font-normal text-white text-center leading-relaxed text-balance">
            Нашите авторски <span className="text-[#30e8b0]">Z Experience</span>{" "}
            събития са вдъхновени от идеята за
            <br /> преживявания, които{" "}
            <span className="text-[#30e8b0]">
              съчетават изкуство, учене и забавление
            </span>
            . Това са инициативи, които ние създаваме и развиваме като собствена
            концепция – <span className="text-[#30e8b0]">пространства</span> за
            изразяване, откриване и свързване.
          </p>
        </div>
      </section>

      <section className="mt-10 md:mt-16">
        <div className="relative z-10 mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-16 max-w-7xl">
          <p className="text-lg sm:text-xl md:text-2xl font-inter font-normal text-white text-left leading-relaxed">
            Разгледай разнообразните ни предстоящи и изминали формати: арт
            терапии, неформално обучение, тематични уъркшопи, културни вечери и
            др., които провокират въображението и създават чувство за общност.
            Всеки проект има своя история и атмосфера – било то чрез музика,
            визуални изкуства или интерактивни активности. <br />
            <br />
            Целта на авторските Z Experience събития е да вдъхновяват, да
            предлагат нов начин за среща с изкуството и знанието, и да създават
            пространства за личностно развитие и споделени емоции. Те са отворени
            за всеки, който иска да преживее нещо различно, да се потопи в нови
            светове и да излезе от рамките на ежедневието.
          </p>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-12">
        
        {/* SWITCH BUTTONS */}
        <div className="flex justify-center space-x-4 mb-8">
            <button
                onClick={() => setIsArchiveMode(false)}
                className={`px-6 py-2 rounded-full font-bold transition-all shadow-md ${
                    !isArchiveMode ? 'bg-[#30e8b0] text-[#075994]' : 'bg-white/20 text-white hover:bg-white/30'
                }`}
            >
                <CalendarCheck className="inline-block mr-2 h-5 w-5" /> Предстоящи
            </button>
            <button
                onClick={() => setIsArchiveMode(true)}
                className={`px-6 py-2 rounded-full font-bold transition-all shadow-md ${
                    isArchiveMode ? 'bg-[#30e8b0] text-[#075994]' : 'bg-white/20 text-white hover:bg-white/30'
                }`}
            >
                <Archive className="inline-block mr-2 h-5 w-5" /> Архив (Минали)
            </button>
        </div>

        {loading && (
          <div className="text-center p-12 bg-[#075994] rounded-2xl flex items-center justify-center text-white">
            <Loader className="animate-spin mr-3 h-6 w-6 text-[#30e8b0]" />
            <span className="text-xl font-semibold">Зареждане на събития...</span>
          </div>
        )}

        {error && !loading && displayEvents.length === 0 && (
          <div className="p-8 my-10 bg-red-100 border-l-4 border-red-500 text-red-700 rounded-lg shadow-lg flex items-center">
            <AlertTriangle className="h-6 w-6 mr-3" />
            <span className="text-lg font-semibold">{error}</span>
          </div>
        )}

        {/* No Events Message */}
        {!loading && !error && displayEvents.length === 0 && (
          <div className="p-10 my-10 bg-white border-l-4 border-[#3533cd] text-[#075994] rounded-lg shadow-2xl flex flex-col items-center text-center">
            <Info className="h-10 w-10 mb-4 text-[#3533cd]" />
            <h3 className="text-2xl font-bold mb-3">
                {isArchiveMode ? "Няма намерени стари събития." : "Към този момент нямаме активни събития!"}
            </h3>
            {!isArchiveMode && (
                <>
                    <p className="text-lg">
                    Абонирайте се за нашия бюлетин, за да получавате известия веднага,
                    щом обявим нови дати и формати.
                    </p>
                    <Link
                    to="/z-experience/avtorski"
                    className="mt-5 bg-[#30e8b0] text-[#075994] px-6 py-3 rounded-full font-semibold hover:bg-[#6e67b4] hover:text-[#30e8b0] transition-colors"
                    >
                    Абонирай се
                    </Link>
                </>
            )}
          </div>
        )}

        {/* CATEGORIES (SAMO V ARHIV) */}
        {!loading && !error && isArchiveMode && categories.length > 1 && displayEvents.length > 0 && (
          <div className="flex flex-wrap justify-center gap-3 mb-12 bg-[#075994] p-5 rounded-3xl">
            <button
              onClick={() => setSelectedCategory("")}
              className={`px-6 py-2 rounded-full text-sm font-inter font-medium transition-colors ${
                selectedCategory === ""
                  ? "bg-[#6e67b4] text-[#30e8b0]"
                  : "bg-[#6e67b4] text-[#30e8b0] hover:text-[#6e67b4] hover:bg-[#30e8b0]"
              }`}
            >
              Всички
            </button>
            {categories.map(category => (
              <button
                key={category}
                onClick={() => setSelectedCategory(category)}
                className={`px-6 py-2 rounded-full text-sm font-inter font-medium transition-colors ${
                  selectedCategory === category
                    ? "bg-[#6e67b4] text-[#30e8b0]"
                    : "bg-[#6e67b4] text-[#30e8b0] hover:text-[#6e67b4] hover:bg-[#30e8b0]"
                }`}
              >
                {category}
              </button>
            ))}
          </div>
        )}

        {/* Event Grid */}
        {!loading && !error && displayEvents.length > 0 && (
          <div className={`${gridClasses} gap-8`}>
            {displayEvents.map(ev => {
                const isExpiredInList = isEventExpired(ev.date, ev.time);
                return (
                    <article
                        key={ev._id}
                        className={`bg-[#30e8b0] rounded-xl shadow-lg overflow-hidden hover:shadow-xl transition-shadow duration-300 font-inter ${isExpiredInList ? 'opacity-90' : ''}`}
                    >
                        <div className="relative">
                        <img
                            src={ev.image}
                            alt={ev.title}
                            className="w-full h-48 object-cover"
                            onError={e => {
                            e.currentTarget.src =
                                "https://placehold.co/600x400/6e67b4/30e8b0?text=Event+Image";
                            }}
                        />
                        <div className="absolute top-3 left-3">
                            <span className="bg-[#6e67b4] bg-opacity-70 text-[#30e8b0] px-2 py-1 rounded-lg text-xs font-medium">
                            {ev.category}
                            </span>
                        </div>
                        
                        {/* ЕТИКЕТ ЗА ИЗТЕКЛО */}
                        {isExpiredInList && (
                            <div className="absolute inset-0 flex items-center justify-center bg-black/40">
                                <span className="bg-red-600 text-white px-4 py-1 font-bold rounded rotate-[-15deg] border-2 border-white shadow-lg">
                                    ПРИКЛЮЧИЛО
                                </span>
                            </div>
                        )}
                        </div>

                        <div className="p-6">
                        <div className="flex items-center text-xs text-[#075994] mb-3">
                            <Calendar className="h-3 w-3 mr-1" />
                            <span className="mr-3">
                            {formatDateTime(ev.date, ev.time)}
                            </span>
                            <User className="h-3 w-3 mr-1" />
                            <span className="mr-3">{ev.organizer}</span>
                        </div>

                        <h3 className="text-xl font-bold text-[#075994] mb-3 line-clamp-2">
                            {ev.title}
                        </h3>

                        <p className="text-[#075994] mb-4 line-clamp-3">
                            {generateShortDescription(ev.long)}
                        </p>

                        <div className="flex items-center justify-between">
                            
                            {/* ⭐ БУТОНИ В СПИСЪКА */}
                            {isExpiredInList ? (
                                <Link 
                                    to={`/z-experience/avtorski/${ev.slug}/gallery`}
                                    className="text-white bg-[#6e67b4] px-3 py-1 rounded-lg text-sm font-bold hover:bg-[#5b559e] flex items-center transition-colors"
                                >
                                    <ImageIcon className="w-4 h-4 mr-1" /> Галерия
                                </Link>
                            ) : (
                                <span className="text-[#075994] font-semibold">
                                {formatPriceDual(ev.priceCents)}
                                </span>
                            )}

                            <Link
                                to={`/z-experience/avtorski/${ev.slug}`}
                                className="inline-flex items-center bg-[#075994] text-[#30e8b0] px-3 py-2 rounded-lg shadow hover:opacity-90"
                            >
                                {isExpiredInList ? "Виж" : "Купи"} 
                                {/* БЕЗ КОЛИЧКА АКО Е ИЗТЕКЛО */}
                                {!isExpiredInList && <ShoppingCart className="ml-1 h-4 w-4" />}
                            </Link>
                        </div>
                        </div>
                    </article>
                );
            })}
          </div>
        )}

        <div className="px-4">
          <div className="mt-10 md:mt-20 bg-[#f6f6f6] rounded-2xl p-6 text-center max-w-3xl mx-auto relative z-[2]">
            <p className="text-lg sm:text-xl md:text-2xl font-inter font-bold text-[#075994] mb-8 max-w-2xl mx-auto">
              Z Experience е смела стъпка отвъд класическата организация –{" "}
              <span className="text-[#6e67b4]">
                това е начин да създадеш паметно преживяване.
              </span>
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                to="/zapitvane"
                className="w-full sm:w-auto bg-[#30e8b0] hover:bg-[#1f6da8] text-[#075994] hover:text-[#30e8b0] px-6 py-3 sm:px-8 sm:py-4 rounded-lg text-base sm:text-lg font-poppins font-semibold transition-all duration-300 transform hover:scale-105 shadow-lg"
              >
                Кликни тук, за да направиш запитване
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AuthorsZ;