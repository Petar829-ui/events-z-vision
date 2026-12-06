// src/pages/admin/AdminLayout.tsx
import React, { useEffect, useState, createContext, Suspense } from "react";
import { Link, useLocation, Outlet, useNavigate } from "react-router-dom";
import api from "../../axiosConfig";
import Loader from "../../components/Loader";
import { io, Socket } from "socket.io-client";
import { ChevronDown, Menu, X } from "lucide-react"; // ПРОМЯНА: Добавени Menu и X икони за мобилното меню

// Context за съобщения и запитвания
export const MessagesContext = createContext<{
  newMessage?: any;
  newRequest?: any;
  updateMessageCount?: () => void;
  updateRequestCount?: () => void;
}>({});

const AdminLayout: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();

  /* ============================================================
      ✅ NEW: ADMIN = ALWAYS BG (NO GOOGLE TRANSLATE IN ADMIN)
      - заключва siteLang=bg
      - чисти googtrans cookie (all domains)
      - маха google banner iframe / skiptranslate
      - ако URL е /en/...admin -> маха /en
      ============================================================ */
  useEffect(() => {
    // 1) ако някой е дошъл на /en/... към админ панела -> връщаме към BG URL
    if (location.pathname.startsWith("/en/")) {
      const fixed = location.pathname.replace(/^\/en/, "");
      window.location.replace(fixed || "/");
      return;
    }

    // 2) заключваме езика в localStorage
    try {
      localStorage.setItem("siteLang", "bg");
    } catch {
      // ignore
    }

    // 3) чистим googtrans cookie навсякъде (хостинг + base domain варианти)
    try {
      const host = window.location.hostname;
      const parts = host.split(".");
      const baseDomain = parts.length > 2 ? "." + parts.slice(-2).join(".") : host;
      const expire = "expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/;";

      document.cookie = "googtrans=; " + expire; // no domain
      document.cookie = "googtrans=; domain=" + host + "; " + expire; // host domain
      document.cookie = "googtrans=; domain=" + baseDomain + "; " + expire; // base domain
    } catch {
      // ignore
    }

    // 4) махаме банера/iframe + reset top
    const killGoogle = () => {
      const frames = document.querySelectorAll(
        "iframe.goog-te-banner-frame, iframe[id^='goog-te-banner-frame']"
      );
      frames.forEach((f) => f.parentNode && f.parentNode.removeChild(f));

      const skip = document.querySelector(".skiptranslate") as HTMLElement | null;
      if (skip) {
        skip.style.display = "none";
        skip.style.height = "0px";
      }

      // Google често бута body надолу
      document.documentElement.style.top = "0px";
      document.body.style.top = "0px";
      document.documentElement.style.marginTop = "0px";
      document.body.style.marginTop = "0px";
    };

    killGoogle();
    const intervalId = window.setInterval(killGoogle, 500);

    return () => {
      window.clearInterval(intervalId);
    };
  }, [location.pathname]);
  /* =========================== END NEW =========================== */

  const [loading, setLoading] = useState(true);
  const [newMessageCount, setNewMessageCount] = useState<number>(
    Number(localStorage.getItem("newMessageCount")) || 0
  );
  const [newRequestCount, setNewRequestCount] = useState<number>(
    Number(localStorage.getItem("newRequestCount")) || 0
  );
  const tabTitleOriginal = "Event Z Vision- Агенция за събития";
  const [socket, setSocket] = useState<Socket | null>(null);
  const [newMessage, setNewMessage] = useState<any>(null);
  const [newRequest, setNewRequest] = useState<any>(null);
  const [partnersMenuOpen, setPartnersMenuOpen] = useState(false);
  const [eventsMenuOpen, setEventsMenuOpen] = useState(false);
  
  // ПРОМЯНА: Стейт за мобилното меню
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // ПРОМЯНА: Заключване на скрола на body, когато мобилното меню е отворено
  useEffect(() => {
    if (mobileMenuOpen) {
      document.body.style.overflow = "hidden";
      // 🔥 ДОБАВЕНО: Заключваме и html тага (решава проблема с бекграунд скрола на мобилни устройства)
      document.documentElement.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
      document.documentElement.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
      document.documentElement.style.overflow = "";
    };
  }, [mobileMenuOpen]);

  // Функции за обновяване на броячите
  const updateMessageCount = async () => {
    try {
      const res = await api.get("/messages/unread-count");
      const data = res.data as { count: number };
      setNewMessageCount(data.count);
      localStorage.setItem("newMessageCount", data.count.toString());
    } catch (err) {
      console.error("Грешка при обновяване на брояч на съобщения:", err);
    }
  };

  const updateRequestCount = async () => {
    try {
      const res = await api.get("/partnerships/requests/unread-count");
      const data = res.data as { count: number };
      setNewRequestCount(data.count);
      localStorage.setItem("newRequestCount", data.count.toString());
    } catch (err) {
      console.error("Грешка при обновяване на брояч на запитвания:", err);
    }
  };

  // Проверка на токен
  useEffect(() => {
    const checkToken = async () => {
      const token = localStorage.getItem("adminToken");
      if (!token) {
        navigate("/ezv-admin-access-b9f8d2ec-1a4e-4f7f-a0c9-3d6b71c8f0a0/login", { replace: true });
        return;
      }
      try {
        await api.get("/auth/me");
        await Promise.all([updateMessageCount(), updateRequestCount()]);
        setLoading(false);
      } catch (err) {
        localStorage.removeItem("adminToken");
        navigate("/ezv-admin-access-b9f8d2ec-1a4e-4f7f-a0c9-3d6b71c8f0a0/login", { replace: true });
      }
    };
    checkToken();
  }, [navigate]);

  // Socket.IO за съобщения и запитвания
  useEffect(() => {
    const s: Socket = io("", { auth: callback => callback({ token: localStorage.getItem("adminToken") }) });
    setSocket(s);

    s.on("newMessage", (msg) => {
      setNewMessageCount((prev) => {
        const newCount = prev + 1;
        localStorage.setItem("newMessageCount", newCount.toString());
        return newCount;
      });
      setNewMessage(msg);
      const audio = new Audio("/notification.wav");
      audio.volume = 0.2;
      audio.play().catch(() => {});
    });

    s.on("newRequest", (req) => {
      setNewRequestCount((prev) => {
        const newCount = prev + 1;
        localStorage.setItem("newRequestCount", newCount.toString());
        return newCount;
      });
      setNewRequest(req);
      const audio = new Audio("/notification.wav");
      audio.volume = 0.2;
      audio.play().catch(() => {});
    });

    s.on("updateUnreadCounts", (data: { type: string; count: number }) => {
      if (data.type === "messages") {
        setNewMessageCount(data.count);
        localStorage.setItem("newMessageCount", data.count.toString());
      }
      if (data.type === "requests") {
        setNewRequestCount(data.count);
        localStorage.setItem("newRequestCount", data.count.toString());
      }
    });

    return () => {
      s.disconnect();
    };
  }, []);

  // Flash на таб при ново съобщение или запитване
  useEffect(() => {
    let flashInterval: ReturnType<typeof setInterval> | null = null;
    if (newMessageCount > 0 || newRequestCount > 0) {
      let toggle = false;
      flashInterval = setInterval(() => {
        document.title = toggle
          ? "Имате ново съобщение или запитване"
          : tabTitleOriginal;
        toggle = !toggle;
      }, 2000);
    } else {
      document.title = tabTitleOriginal;
    }
    return () => {
      if (flashInterval) clearInterval(flashInterval);
      document.title = tabTitleOriginal;
    };
  }, [newMessageCount, newRequestCount]);

  // Автоматично затваряне на подменюто след 10 сек
  useEffect(() => {
    if (!partnersMenuOpen) return;
    const timer = setTimeout(() => setPartnersMenuOpen(false), 10000);
    return () => clearTimeout(timer);
  }, [partnersMenuOpen]);

  // ❗ Затваряне на подменюто при навигация извън /partnerships
  useEffect(() => {
    if (!location.pathname.startsWith("/ezv-admin-access-b9f8d2ec-1a4e-4f7f-a0c9-3d6b71c8f0a0/partnerships")) {
      setPartnersMenuOpen(false);
    }
  }, [location.pathname]);

  //================================EVENTS=====================================//

  // Автоматично затваряне на подменюто след 10 сек (оставено, но unused)
  useEffect(() => {
    if (!eventsMenuOpen) return;
    const timer = setTimeout(() => setEventsMenuOpen(false), 10000);
    return () => clearTimeout(timer);
  }, [eventsMenuOpen]);

  // ❗ Затваряне на подменюто при навигация извън /events (оставено, но unused)
  useEffect(() => {
    if (!location.pathname.startsWith("/ezv-admin-access-b9f8d2ec-1a4e-4f7f-a0c9-3d6b71c8f0a0/events")) {
      setEventsMenuOpen(false);
    }
  }, [location.pathname]);

  //============================================================================//

  // ПРОМЯНА: Хелпър функция за затваряне на мобилното меню при навигация
  const closeMobileMenu = () => {
    setMobileMenuOpen(false);
  };

  if (loading) return <Loader />;

  const menuItems = [
    { path: "/ezv-admin-access-b9f8d2ec-1a4e-4f7f-a0c9-3d6b71c8f0a0", label: "Dashboard" },
    { path: "/ezv-admin-access-b9f8d2ec-1a4e-4f7f-a0c9-3d6b71c8f0a0/blogs", label: "Блогове" },
    { path: "/ezv-admin-access-b9f8d2ec-1a4e-4f7f-a0c9-3d6b71c8f0a0/messages", label: "Съобщения" },
  ];

  const handleLogout = () => {
    localStorage.removeItem("adminToken");
    closeMobileMenu(); // Затваряме менюто при изход
    navigate("/ezv-admin-access-b9f8d2ec-1a4e-4f7f-a0c9-3d6b71c8f0a0/login");
  };

  const isPartnerPage = location.pathname.startsWith("/ezv-admin-access-b9f8d2ec-1a4e-4f7f-a0c9-3d6b71c8f0a0/partnerships");
  const isAllPartners =
    location.pathname.startsWith("/ezv-admin-access-b9f8d2ec-1a4e-4f7f-a0c9-3d6b71c8f0a0/partnerships") &&
    !location.pathname.includes("/requests");
  const isRequests = location.pathname.startsWith(
    "/ezv-admin-access-b9f8d2ec-1a4e-4f7f-a0c9-3d6b71c8f0a0/partnerships/requests"
  );
  const isEventsPage = location.pathname.startsWith("/ezv-admin-access-b9f8d2ec-1a4e-4f7f-a0c9-3d6b71c8f0a0/events");
  const isAnalyticsPage = location.pathname.startsWith("/ezv-admin-access-b9f8d2ec-1a4e-4f7f-a0c9-3d6b71c8f0a0/otchet");

  return (
    <MessagesContext.Provider
      value={{
        newMessage,
        newRequest,
        updateMessageCount,
        updateRequestCount,
      }}
    >
      <div className="flex min-h-screen bg-gray-100 flex-col md:flex-row">
        
        {/* ПРОМЯНА: Мобилен хедър с бутон за отваряне (показва се само на малки екрани) */}
        <div className="md:hidden flex items-center justify-between bg-white shadow-md p-4 sticky top-0 z-40">
           <h1 className="text-xl font-bold text-gray-900">Admin Panel</h1>
           <button 
             onClick={() => setMobileMenuOpen(true)}
             className="text-gray-700 focus:outline-none"
             aria-label="Отвори меню"
           >
             <Menu className="h-6 w-6" />
           </button>
        </div>

        {/* Sidebar */}
        <aside className={`
          fixed top-0 left-0 z-50 bg-white shadow-lg
          transition-transform duration-300 ease-in-out md:translate-x-0
          ${mobileMenuOpen ? "translate-x-0" : "-translate-x-full"}
          
          /* Тук е магията: използваме flex-col, за да избутаме 'Изход' най-долу. 
             Задаваме h-[100dvh] за да покрива точния екран на телефона. 
             🔥 ДОБАВЕНО overscroll-none: спира скролването на бекграунда, когато стигнеш края на менюто */
          flex flex-col h-[100dvh] w-full md:w-64 overscroll-none
        `}>
          
          {/* Горната част със заглавието */}
          <div className="p-6 border-b flex justify-between items-center shrink-0">
            <h1 className="text-2xl font-bold text-gray-900">Admin Panel</h1>
            <button 
              className="md:hidden text-gray-700 hover:text-red-600 focus:outline-none" 
              onClick={closeMobileMenu}
              aria-label="Затвори меню"
            >
              <X className="h-6 w-6" />
            </button>
          </div>
          
          {/* Скролируема част за самото меню */}
          {/* 🔥 ДОБАВЕНО overscroll-contain: блокира прехвърлянето на скрола към фона */}
          <nav className="p-6 space-y-2 overflow-y-auto flex-1 pb-24 overscroll-contain">
            {menuItems.map((item) => {
              const isActive =
                item.path === "/ezv-admin-access-b9f8d2ec-1a4e-4f7f-a0c9-3d6b71c8f0a0"
                  ? location.pathname === "/ezv-admin-access-b9f8d2ec-1a4e-4f7f-a0c9-3d6b71c8f0a0"
                  : location.pathname.startsWith(item.path);
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  onClick={() => { setPartnersMenuOpen(false); setEventsMenuOpen(false); closeMobileMenu(); }}
                  className={`block px-4 py-2 rounded-lg transition-colors text-lg md:text-base ${
                    isActive
                      ? "bg-blue-600 text-white"
                      : "text-gray-700 hover:bg-blue-100"
                  }`}
                >
                  {item.label}{" "}
                  {item.path === "/ezv-admin-access-b9f8d2ec-1a4e-4f7f-a0c9-3d6b71c8f0a0/messages" &&
                    newMessageCount > 0 && (
                      <span className="ml-2 font-bold text-red-600">
                        ({newMessageCount})
                      </span>
                    )}
                </Link>
              );
            })}

            <div>
              <button
                onClick={() => setPartnersMenuOpen((prev) => !prev)}
                className={`w-full flex justify-between items-center px-4 py-2 rounded-lg transition-colors text-lg md:text-base ${
                  !partnersMenuOpen && isPartnerPage
                    ? "bg-blue-600 text-white"
                    : "text-gray-700 hover:bg-blue-100"
                }`}
              >
                <span>
                  Партньорства
                  {!partnersMenuOpen && newRequestCount > 0 && (
                    <span className="ml-2 font-bold text-red-600">
                      ({newRequestCount})
                    </span>
                  )}
                </span>
                <ChevronDown
                  className={`w-4 h-4 transition-transform ${
                    partnersMenuOpen ? "rotate-180" : ""
                  }`}
                />
              </button>

              <div
                className={`ml-4 mt-1 space-y-1 overflow-hidden transition-all duration-300 ${
                  partnersMenuOpen
                    ? "max-h-40 opacity-100"
                    : "max-h-0 opacity-0"
                }`}
              >
                <Link
                  to="/ezv-admin-access-b9f8d2ec-1a4e-4f7f-a0c9-3d6b71c8f0a0/partnerships"
                  className={`block px-3 py-1 text-base md:text-sm rounded-lg transition-colors ${
                    isAllPartners
                      ? "bg-blue-600 text-white"
                      : "text-gray-700 hover:bg-blue-100"
                  }`}
                  onClick={() => { setPartnersMenuOpen(true); closeMobileMenu(); }}
                >
                  Всички партньори
                </Link>
                <Link
                  to="/ezv-admin-access-b9f8d2ec-1a4e-4f7f-a0c9-3d6b71c8f0a0/partnerships/requests"
                  className={`block px-3 py-1 text-base md:text-sm rounded-lg transition-colors ${
                    isRequests
                      ? "bg-blue-600 text-white"
                      : "text-gray-700 hover:bg-blue-100"
                  }`}
                  onClick={() => { setPartnersMenuOpen(true); closeMobileMenu(); }}
                >
                  Запитвания за партньорства
                  {newRequestCount > 0 && (
                    <span className="ml-2 font-bold text-red-600">
                      ({newRequestCount})
                    </span>
                  )}
                </Link>
              </div>
            </div>

            {/* ДОБАВЕН БУТОН: Отчет продажби */}
            <Link
              to="/ezv-admin-access-b9f8d2ec-1a4e-4f7f-a0c9-3d6b71c8f0a0/otchet"
              onClick={() => { setPartnersMenuOpen(false); setEventsMenuOpen(false); closeMobileMenu(); }}
              className={`block px-4 py-2 rounded-lg transition-colors text-lg md:text-base ${
                isAnalyticsPage
                  ? "bg-blue-600 text-white"
                  : "text-gray-700 hover:bg-blue-100"
              }`}
            >
              Продажби
            </Link>

            <Link
              to="/ezv-admin-access-b9f8d2ec-1a4e-4f7f-a0c9-3d6b71c8f0a0/events"
              onClick={() => { setPartnersMenuOpen(false); setEventsMenuOpen(false); closeMobileMenu(); }}
              className={`block px-4 py-2 rounded-lg transition-colors text-lg md:text-base ${
                isEventsPage
                  ? "bg-blue-600 text-white"
                  : "text-gray-700 hover:bg-blue-100"
              }`}
            >
              Събития
            </Link>
          </nav>

          {/* Долната фиксирана част за бутона "Изход" */}
          <div className="p-6 border-t bg-white shrink-0">
            <button
              onClick={handleLogout}
              className="w-full bg-red-600 hover:bg-red-700 text-white px-4 py-3 md:py-2 rounded-lg transition-colors text-lg md:text-base font-bold md:font-normal"
            >
              Изход
            </button>
          </div>
        </aside>

        <main className="flex-1 p-4 md:p-8 overflow-x-hidden w-full md:ml-64">
          <Suspense fallback={<Loader />}>
            <Outlet />
          </Suspense>
        </main>
      </div>
    </MessagesContext.Provider>
  );
};

export default AdminLayout;
