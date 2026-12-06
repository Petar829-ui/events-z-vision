import React, { useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Menu, X, ChevronDown, ChevronRight } from "lucide-react";
import { usePageContext } from "../components/PageContext"; // <-- ПЪТЯТ ТРЯБВА ДА Е ВЕРЕН!

const Header = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { is404Active, isWhite } = usePageContext(); // <-- ИЗПОЛЗВАМЕ КОНТЕКСТА

  const location = useLocation();
  const navigate = useNavigate();

  // Language state за Google Translate
  const [currentLang, setCurrentLang] = useState<"bg" | "en">("bg");

  // Desktop dropdown states
  const [svcOpen, setSvcOpen] = useState(false);
  const [corpOpen, setCorpOpen] = useState(false);
  const [tbOpen, setTbOpen] = useState(false);
  // const [trainOpen, setTrainOpen] = useState(false); // Не се ползва, но го оставям коментирано
  const [privOpen, setPrivOpen] = useState(false);
  const [zexpOpen, setZexpOpen] = useState(false);

  // Mobile collapsibles
  const [mobileSvcOpen, setMobileSvcOpen] = useState(false);
  const [mobileCorpOpen, setMobileCorpOpen] = useState(false);
  const [mobileTbOpen, setMobileTbOpen] = useState(false);
  const [mobilePrivOpen, setMobilePrivOpen] = useState(false);
  const [mobileZexpOpen, setMobileZexpOpen] = useState(false);

  // REFERENCES for outside click (desktop)
  const svcRef = useRef<HTMLDivElement>(null);

  const closeAllDesktopMenus = () => {
    setSvcOpen(false);
    setCorpOpen(false);
    setTbOpen(false);
    setPrivOpen(false);
    setZexpOpen(false);
  };

  /* =======================
     ✅ /en URL HELPERS
     ======================= */

  const isEnRoute =
    location.pathname === "/en" || location.pathname.startsWith("/en/");
  const rawPathname = (() => {
    if (!isEnRoute) return location.pathname || "/";
    const stripped = location.pathname.replace(/^\/en(\/|$)/, "/");
    return stripped === "" ? "/" : stripped;
  })();

  const addEnPrefix = (p: string) => {
    if (p === "/") return "/en";
    if (p.startsWith("/en/") || p === "/en") return p;
    return `/en${p}`;
  };

  const stripEnPrefix = (p: string) => {
    if (p === "/en") return "/";
    if (p.startsWith("/en/")) return p.replace(/^\/en/, "");
    return p;
  };

  // Link helper: ако сме на EN, или currentLang е EN -> връщаме /en префикс
  const routeTo = (p: string) => {
    const base = p === "" ? "/" : p;
    if (currentLang === "en" || isEnRoute) {
      return addEnPrefix(base);
    }
    return stripEnPrefix(base);
  };

  /* =======================
     ✅ LANGUAGE (FIXED)
     ======================= */

  // 🆕 Helper за Google Translate – прилага EN превод (без refresh)
  function applyLanguageToGoogleEN() {
    const select = document.querySelector<HTMLSelectElement>(".goog-te-combo");
    if (!select) {
      console.warn("Google Translate combo not found");
      return;
    }
    select.value = "en";
    select.dispatchEvent(new Event("change"));
  }

  // ✅ СЕТВАНЕ на googtrans cookie "навсякъде" (за да работи на хостинг/поддомейни)
  function setGoogTransCookieEverywhere(value: string) {
    const host = window.location.hostname;
    const parts = host.split(".");
    const baseDomain = parts.length > 2 ? "." + parts.slice(-2).join(".") : host;

    // без domain
    document.cookie = `googtrans=${value}; path=/;`;

    // host domain
    document.cookie = `googtrans=${value}; domain=${host}; path=/;`;

    // base domain (.example.com)
    document.cookie = `googtrans=${value}; domain=${baseDomain}; path=/;`;
  }

  // 🆕 Стабилно чистене на googtrans cookie за хостинг (domain variations)
  function clearGoogTransCookieEverywhere() {
    const host = window.location.hostname;
    const parts = host.split(".");
    const baseDomain = parts.length > 2 ? "." + parts.slice(-2).join(".") : host;

    const expire = "expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/;";

    // без domain
    document.cookie = "googtrans=; " + expire;

    // host domain
    document.cookie = "googtrans=; domain=" + host + "; " + expire;

    // base domain (.example.com)
    document.cookie = "googtrans=; domain=" + baseDomain + "; " + expire;
  }

  // 🔥 Смяна на езика от бутоните BG / EN
  const handleLanguageChange = (lang: "bg" | "en") => {
    if (lang === currentLang) return;

    setCurrentLang(lang);

    try {
      localStorage.setItem("siteLang", lang);
    } catch {
      // ignore
    }

    if (lang === "en") {
      // 👉 EN: сетваме cookie и прилагаме превода (без refresh)
      try {
        setGoogTransCookieEverywhere("/bg/en");
      } catch {
        // ignore
      }

      // Навигираме към /en + текущия raw path
      const target = addEnPrefix(rawPathname);
      if (location.pathname !== target) {
        navigate(target, { replace: true });
      }

      // малко изчакване да има време да се появи combo-то
      setTimeout(() => {
        applyLanguageToGoogleEN();
      }, 450);
    } else {
      // 👉 BG: чистим cookie НАВСЯКЪДЕ и правим reload, за да върнем 100% оригинален текст
      try {
        clearGoogTransCookieEverywhere();
      } catch {
        // ignore
      }

      const targetPath = stripEnPrefix(location.pathname) || "/";
      const target = `${targetPath}${location.search || ""}${location.hash || ""}`;

      // reload + правилен URL (без /en)
      window.location.href = target;
    }
  };

  // LOGIC FOR OUTSIDE CLICK (DESKTOP MENUS)
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (svcRef.current && !svcRef.current.contains(event.target as Node)) {
        closeAllDesktopMenus();
      }
    };

    if (svcOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [svcOpen]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 50);
    onScroll();
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    const body = document.body;

    if (isMenuOpen) {
      root.classList.add("no-vertical-scroll");
      body.classList.add("no-vertical-scroll");
    } else {
      root.classList.remove("no-vertical-scroll");
      body.classList.remove("no-vertical-scroll");
    }

    return () => {
      root.classList.remove("no-vertical-scroll");
      body.classList.remove("no-vertical-scroll");
    };
  }, [isMenuOpen]);

  // 🆕 При първо зареждане:
  // - ако URL е /en -> EN винаги
  // - иначе гледаме localStorage
  // + синхронизираме URL
  useEffect(() => {
    try {
      const saved = localStorage.getItem("siteLang") as "bg" | "en" | null;

      const desiredLang: "bg" | "en" = isEnRoute ? "en" : saved === "en" ? "en" : "bg";

      if (desiredLang === "en") {
        setCurrentLang("en");

        try {
          setGoogTransCookieEverywhere("/bg/en");
        } catch {
          // ignore
        }

        // ако сме без /en, качваме на /en
        if (!isEnRoute) {
          const target = addEnPrefix(location.pathname || "/");
          navigate(target, { replace: true });
        }

        setTimeout(() => {
          applyLanguageToGoogleEN();
        }, 600);
      } else {
        // default BG
        setCurrentLang("bg");

        try {
          clearGoogTransCookieEverywhere();
        } catch {
          // ignore
        }

        // ако сме на /en, връщаме към BG URL (без /en) — без да превеждаме
        if (isEnRoute) {
          const targetPath = stripEnPrefix(location.pathname) || "/";
          const target = `${targetPath}${location.search || ""}${location.hash || ""}`;
          navigate(target, { replace: true });
        }
      }
    } catch {
      // ignore
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // 🆕 При смяна на страница или отваряне/затваряне на меню → пре-превеждаме само ако сме на EN
  useEffect(() => {
    if (currentLang !== "en") return;

    const timer = setTimeout(() => {
      applyLanguageToGoogleEN();
    }, 450);

    return () => clearTimeout(timer);
  }, [location.pathname, isMenuOpen, currentLang]);

  const topItems = [
    { name: "Запитване", path: "/zapitvane" },
    { name: "За нас", path: "/za-nas" },
    { name: "Блог", path: "/blog" },
    { name: "Партньори", path: "/partniorstva" },
    { name: "Контакти", path: "/kontakti" },
  ];

  const isActive = (p: string) => rawPathname === p;
  const isServicesActive =
    rawPathname.startsWith("/nashite-uslugi") ||
    rawPathname.startsWith("/korporativni-subitiya") ||
    rawPathname.startsWith("/tiimbildingi") ||
    rawPathname.startsWith("/tiimbildingi/obuchitelni") ||
    rawPathname.startsWith("/firmeni-partita") ||
    rawPathname.startsWith("/konferentsii") ||
    rawPathname.startsWith("/lichni-subitiya") ||
    rawPathname.startsWith("/svatbi") ||
    rawPathname.startsWith("/lichni-praznici") ||
    rawPathname.startsWith("/z-experience");

  const isTextDark = scrolled || is404Active || isWhite;

  const linkBase =
    "text-sm font-inter font-medium transition-colors duration-200 px-3 py-2 rounded-lg";
  const linkClasses = (active: boolean) =>
    `${linkBase} ${
      active
        ? "text-white bg-[#1f6da8]"
        : isTextDark
        ? "text-black hover:text-white hover:bg-[#1f6da8]"
        : "text-white hover:text-[#c1ff72]"
    }`;

  // 🆕 Helper-и за класовете на езиковите бутони (desktop & mobile)
  const langBtnDesktopClass = (lang: "bg" | "en") => {
    const isActiveLang = currentLang === lang;

    if (isTextDark) {
      return `px-3 py-1 rounded-full border ${
        isActiveLang
          ? "bg-[#075994] text-white border-[#075994]"
          : "bg-transparent text-[#075994] border-[#075994]/60"
      }`;
    }

    return `px-3 py-1 rounded-full border ${
      isActiveLang
        ? "bg-white text-[#075994] border-white"
        : "bg-transparent text-white border-white/50"
    }`;
  };

  const langBtnMobileClass = (lang: "bg" | "en") => {
    const isActiveLang = currentLang === lang;

    if (isTextDark) {
      return `px-2 py-1 rounded-full border ${
        isActiveLang
          ? "bg-[#075994] text-white border-[#075994]"
          : "bg-transparent text-[#075994] border-[#075994]/60"
      }`;
    }

    return `px-2 py-1 rounded-full border ${
      isActiveLang
        ? "bg-white text-[#075994] border-white"
        : "bg-transparent text-white border-white/60"
    }`;
  };

  const closeAllMobile = () => {
    setIsMenuOpen(false);
    setMobileSvcOpen(false);
    setMobileCorpOpen(false);
    setMobileTbOpen(false);
    setMobilePrivOpen(false);
    setMobileZexpOpen(false);
  };

  return (
    <header
      className={`fixed top-0 left-0 w-full z-50 transition-colors duration-300 ${
        (scrolled || isWhite) ? "bg-white shadow-lg" : "bg-transparent"
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center py-4 min-h-20">
          {/* Logo */}
          <Link
            to={routeTo("/")}
            className="flex items-center space-x-3 absolute md:left-10 lg:left-10 xl:left-10"
          >
            <img
              src="/images/main/Events Z visioN logo1.svg"
              alt="Events Z Vision Logo"
              className={`h-10 w-15 object-contain md:h-16 md:w-16 ${
                scrolled ? "" : "drop-shadow-xl"
              }`}
            />
          </Link>

          {/* Desktop nav */}
          <nav className="hidden xl:flex items-center space-x-6 absolute right-10">
            <Link
              to={routeTo("/")}
              onClick={closeAllDesktopMenus}
              className={linkClasses(isActive("/"))}
            >
              Начало
            </Link>

            {/* Услуги */}
            <div className="relative flex items-stretch" ref={svcRef}>
              <Link
                to={routeTo("/nashite-uslugi")}
                onClick={closeAllDesktopMenus}
                className={`${linkClasses(isServicesActive)} rounded-r-none`}
              >
                Услуги
              </Link>

              <button
                onClick={() => setSvcOpen((v) => !v)}
                aria-expanded={svcOpen}
                aria-haspopup="menu"
                className={`${linkBase} flex items-center justify-center w-8 rounded-l-none ${
                  isServicesActive
                    ? "text-white bg-[#1f6da8]"
                    : isTextDark
                    ? "text-black hover:text-white hover:bg-[#1f6da8]"
                    : "text-white hover:text-[#c1ff72]"
                } transition-colors duration-200`}
              >
                <ChevronDown
                  className={`h-4 w-4 transition-transform ${
                    svcOpen ? "rotate-180" : ""
                  }`}
                />
              </button>

              {/* Dropdown менюто за Услуги */}
              <div
                role="menu"
                className={`absolute right-0 top-[calc(100%+0.4rem)] z-50 min-w-[340px] rounded-lg bg-white shadow-lg ring-1 ring-black/5 transition
                  ${
                    svcOpen
                      ? "opacity-100 translate-y-0"
                      : "opacity-0 -translate-y-2 pointer-events-none"
                  }
                `}
              >
                <div className="py-2">
                  <Link
                    to={routeTo("/nashite-uslugi")}
                    onClick={closeAllDesktopMenus}
                    role="menuitem"
                    className="block w-full px-5 py-3 text-sm font-inter font-medium text-gray-800 hover:bg-[#1f6da8] hover:text-[#c1ff72]"
                  >
                    Нашите услуги
                  </Link>

                  {/* Корпоративни */}
                  <div className="relative">
                    <div className="flex items-stretch">
                      <Link
                        to={routeTo("/korporativni-subitiya")}
                        onClick={closeAllDesktopMenus}
                        className="flex-1 block w-full px-5 py-3 text-sm font-inter font-medium text-gray-800 hover:bg-[#1f6da8] hover:text-[#c1ff72]"
                      >
                        <span>Корпоративни събития</span>
                      </Link>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setCorpOpen((v) => !v);
                          setTbOpen(false);
                          setPrivOpen(false);
                          setZexpOpen(false);
                        }}
                        className="px-4 py-3 text-gray-800 hover:bg-[#1f6da8] hover:text-[#c1ff72]"
                        aria-label="Toggle Корпоративни събития"
                      >
                        <ChevronRight className="h-4 w-4" />
                      </button>
                    </div>

                    <div
                      className={`absolute left-full top-0 ml-3 min-w-[200px] rounded-lg bg-white shadow-lg ring-1 ring-black/5 transition
                        ${
                          corpOpen
                            ? "opacity-100 translate-y-0"
                            : "opacity-0 -translate-y-1 pointer-events-none"
                        }
                      `}
                    >
                      {/* Тиймбилдинги */}
                      <div className="relative">
                        <div className="flex items-stretch">
                          <Link
                            to={routeTo("/tiimbildingi")}
                            onClick={closeAllDesktopMenus}
                            className="flex-1 block w-full px-5 py-3 text-sm font-inter font-medium text-gray-800 hover:bg-[#1f6da8] hover:text-[#c1ff72] rounded-t-lg"
                          >
                            <span>Тиймбилдинги</span>
                          </Link>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setTbOpen((v) => !v);
                            }}
                            className="px-4 py-3 text-gray-800 hover:bg-[#1f6da8] hover:text-[#c1ff72] rounded-t-lg"
                            aria-label="Toggle Тиймбилдинги"
                          >
                            <ChevronRight className="h-4 w-4" />
                          </button>
                        </div>

                        <div
                          className={`absolute left-full top-0 ml-3 min-w-[200px] rounded-lg bg-white shadow-lg ring-1 ring-black/5 transition
                            ${
                              tbOpen
                                ? "opacity-100 translate-y-0"
                                : "opacity-0 -translate-y-1 pointer-events-none"
                            }
                          `}
                        >
                          <Link
                            to={routeTo("/tiimbildingi/obuchitelni")}
                            onClick={closeAllDesktopMenus}
                            className="block px-5 py-3 text-sm font-inter font-medium text-gray-800 hover:bg-[#1f6da8] hover:text-[#c1ff72] rounded-t-lg"
                          >
                            Обучения
                          </Link>
                          <Link
                            to={routeTo("/tiimbildingi/razvlekatelni")}
                            onClick={closeAllDesktopMenus}
                            className="block px-5 py-3 text-sm font-inter font-medium text-gray-800 hover:bg-[#1f6da8] hover:text-[#c1ff72]"
                          >
                            Развлекателни
                          </Link>
                          <Link
                            to={routeTo("/tiimbildingi/smeseni")}
                            onClick={closeAllDesktopMenus}
                            className="block px-5 py-3 text-sm font-inter font-medium text-gray-800 hover:bg-[#1f6da8] hover:text-[#c1ff72] rounded-b-lg"
                          >
                            Смесени тиймбилдинги
                          </Link>
                        </div>
                      </div>

                      <Link
                        to={routeTo("/firmeni-partita")}
                        onClick={closeAllDesktopMenus}
                        className="block px-5 py-3 text-sm font-inter font-medium text-gray-800 hover:bg-[#1f6da8] hover:text-[#c1ff72]"
                      >
                        Фирмени партита
                      </Link>
                      <Link
                        to={routeTo("/konferentsii")}
                        onClick={closeAllDesktopMenus}
                        className="block px-5 py-3 text-sm font-inter font-medium text-gray-800 hover:bg-[#1f6da8] hover:text-[#c1ff72] rounded-b-lg"
                      >
                        Конференции
                      </Link>
                    </div>
                  </div>

                  {/* Лични събития */}
                  <div className="relative">
                    <div className="flex items-stretch">
                      <Link
                        to={routeTo("/lichni-subitiya")}
                        onClick={closeAllDesktopMenus}
                        className="flex-1 block w-full px-5 py-3 text-sm font-inter font-medium text-gray-800 hover:bg-[#ebee68] hover:text-[#075994]"
                      >
                        <span>Лични събития</span>
                      </Link>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setPrivOpen((v) => !v);
                          setCorpOpen(false);
                          setTbOpen(false);
                          setZexpOpen(false);
                        }}
                        className="px-4 py-3 text-gray-800 hover:bg-[#ebee68] hover:text-[#075994]"
                        aria-label="Toggle Лични събития"
                      >
                        <ChevronRight className="h-4 w-4" />
                      </button>
                    </div>

                    <div
                      className={`absolute left-full top-0 ml-3 min-w-[200px] rounded-lg bg-white shadow-lg ring-1 ring-black/5 transition
                        ${
                          privOpen
                            ? "opacity-100 translate-y-0"
                            : "opacity-0 -translate-y-1 pointer-events-none"
                        }
                      `}
                    >
                      <Link
                        to={routeTo("/svatbi")}
                        className="block px-5 py-3 text-sm font-inter font-medium text-gray-800 hover:bg-[#ebee68] hover:text-[#075994] rounded-t-lg"
                        onClick={closeAllDesktopMenus}
                      >
                        Сватби
                      </Link>
                      <Link
                        to={routeTo("/lichni-praznici")}
                        className="block px-5 py-3 text-sm font-inter font-medium text-gray-800 hover:bg-[#ebee68] hover:text-[#075994] rounded-b-lg"
                        onClick={closeAllDesktopMenus}
                      >
                        Лични празници
                      </Link>
                    </div>
                  </div>

                  {/* Z Experience */}
                  <div className="relative">
                    <div className="flex items-stretch">
                      <Link
                        to={routeTo("/z-experience")}
                        onClick={closeAllDesktopMenus}
                        className="flex-1 block w-full px-5 py-3 text-sm font-inter font-medium text-gray-800 hover:bg-gradient-to-r from-[#000000] via-[#3533cd] to-[#075994] hover:text-[#30e8b0] rounded-b-lg"
                      >
                        <span>Z Experience събития</span>
                      </Link>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setZexpOpen((v) => !v);
                          setCorpOpen(false);
                          setTbOpen(false);
                          setPrivOpen(false);
                        }}
                        className="px-4 py-3 text-gray-800 hover:bg-gradient-to-r from-[#000000] via-[#3533cd] to-[#075994] hover:text-[#30e8b0] rounded-b-lg"
                        aria-label="Toggle Z Experience"
                      >
                        <ChevronRight className="h-4 w-4" />
                      </button>
                    </div>

                    <div
                      className={`absolute left-full top-0 ml-3 min-w-[200px] rounded-lg bg-white shadow-lg ring-1 ring-black/5 transition
                        ${
                          zexpOpen
                            ? "opacity-100 translate-y-0"
                            : "opacity-0 -translate-y-1 pointer-events-none"
                        }
                      `}
                    >
                      <Link
                        to={routeTo("/z-experience/avtorski")}
                        onClick={closeAllDesktopMenus}
                        className="block px-5 py-3 text-sm font-inter font-medium text-gray-800 hover:bg-gradient-to-r from-[#000000] via-[#3533cd] to-[#075994] hover:text-[#30e8b0] rounded-t-lg"
                      >
                        Авторски "Z Experience" събития
                      </Link>
                      <Link
                        to={routeTo("/z-experience/personalizirani")}
                        onClick={closeAllDesktopMenus}
                        className="block px-5 py-3 text-sm font-inter font-medium text-gray-800 hover:bg-gradient-to-r from-[#000000] via-[#3533cd] to-[#075994] hover:text-[#30e8b0]"
                      >
                        Персонализирани събития по Ваша идея
                      </Link>
                      <Link
                        to={routeTo("/z-experience/produktovi-i-reklamni")}
                        onClick={closeAllDesktopMenus}
                        className="block px-5 py-3 text-sm font-inter font-medium text-gray-800 hover:bg-gradient-to-r from-[#000000] via-[#3533cd] to-[#075994] hover:text-[#30e8b0] rounded-b-lg"
                      >
                        Продуктови и рекламни събития
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {topItems.map((item) => (
              <Link
                key={item.path}
                to={routeTo(item.path)}
                onClick={closeAllDesktopMenus}
                className={linkClasses(isActive(item.path))}
              >
                {item.name}
              </Link>
            ))}

            {/* 🔥 Езиков превключвател – desktop */}
            <div
              className="flex items-center gap-2 ml-4 text-sm notranslate"
              translate="no"
            >
              <button
                type="button"
                onClick={() => handleLanguageChange("bg")}
                className={langBtnDesktopClass("bg")}
              >
                <span className="notranslate" translate="no">
                  BG
                </span>
              </button>
              <button
                type="button"
                onClick={() => handleLanguageChange("en")}
                className={langBtnDesktopClass("en")}
              >
                <span className="notranslate" translate="no">
                  EN
                </span>
              </button>
            </div>
          </nav>

          {/* 🔥 Езиков превключвател – mobile */}
          <div
            className="xl:hidden absolute right-16 top-1/2 -translate-y-1/2 flex items-center gap-2 text-xs notranslate"
            translate="no"
          >
            <button
              type="button"
              onClick={() => handleLanguageChange("bg")}
              className={langBtnMobileClass("bg")}
            >
              <span className="notranslate" translate="no">
                BG
              </span>
            </button>
            <button
              type="button"
              onClick={() => handleLanguageChange("en")}
              className={langBtnMobileClass("en")}
            >
              <span className="notranslate" translate="no">
                EN
              </span>
            </button>
          </div>

          {/* Mobile Menu Button (RIGHT) */}
          <button
            onClick={() => setIsMenuOpen((o) => !o)}
            className={`xl:hidden absolute right-4 top-1/2 -translate-y-1/2 p-2 ${
              isTextDark ? "text-gray-700" : "text-white"
            } hover:text-[#1f6da8]`}
            aria-expanded={isMenuOpen}
            aria-controls="mobile-menu"
            aria-label={isMenuOpen ? "Затвори главното меню" : "Отвори главното меню"}
          >
            {isMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>

        {/* MOBILE DRAWER (дясна страна) */}
        {isMenuOpen && (
          <>
            {/* overlay */}
            <button
              aria-label="Close menu"
              onClick={closeAllMobile}
              className="fixed inset-0 bg-black/40 backdrop-blur-[1px] xl:hidden z-40"
            />
            {/* panel */}
            <nav
              id="mobile-menu"
              className="fixed right-0 top-0 bottom-0 w-[85%] max-w-sm bg-white shadow-2xl xl:hidden z-50
                      border-l border-slate-200 overflow-y-auto"
            >
              <div className="flex items-center justify-between px-4 py-4 border-b">
                <span className="text-base font-semibold text-[#075994]">Меню</span>
                <button
                  onClick={closeAllMobile}
                  className="p-2 text-slate-600 hover:text-slate-900"
                >
                  <X className="h-6 w-6" />
                </button>
              </div>

              <div className="px-3 py-4 space-y-1">
                <Link
                  to={routeTo("/")}
                  onClick={closeAllMobile}
                  className="block px-3 py-2 rounded-lg text-[15px] font-medium text-slate-800 hover:bg-slate-100"
                >
                  Начало
                </Link>

                {/* Нашите услуги */}
                <div className="rounded-lg">
                  <div className="flex items-stretch">
                    <Link
                      to={routeTo("/nashite-uslugi")}
                      onClick={closeAllMobile}
                      className="flex-1 block px-3 py-2 rounded-l-lg text-[15px] font-medium text-slate-800 hover:bg-slate-100"
                    >
                      Услуги
                    </Link>
                    <button
                      onClick={() => setMobileSvcOpen((v) => !v)}
                      aria-expanded={mobileSvcOpen}
                      className="px-3 py-2 rounded-r-lg text-slate-700 hover:bg-slate-100"
                    >
                      <ChevronDown
                        className={`h-4 w-4 transition-transform ${
                          mobileSvcOpen ? "rotate-180" : ""
                        }`}
                      />
                    </button>
                  </div>

                  {mobileSvcOpen && (
                    <div className="mt-1 ml-2 space-y-1">
                      {/* Корпоративни */}
                      <div className="rounded-lg">
                        <div className="flex items-stretch">
                          <Link
                            to={routeTo("/korporativni-subitiya")}
                            onClick={closeAllMobile}
                            className="flex-1 block px-3 py-2 rounded-l-lg text-[15px] font-medium text-slate-800 hover:bg-slate-100"
                          >
                            Корпоративни събития
                          </Link>
                          <button
                            onClick={() => setMobileCorpOpen((v) => !v)}
                            aria-expanded={mobileCorpOpen}
                            className="px-3 py-2 rounded-r-lg text-slate-700 hover:bg-slate-100"
                          >
                            <ChevronDown
                              className={`h-4 w-4 transition-transform ${
                                mobileCorpOpen ? "rotate-180" : ""
                              }`}
                            />
                          </button>
                        </div>

                        {mobileCorpOpen && (
                          <div className="mt-1 ml-3 space-y-1">
                            {/* Тиймбилдинги */}
                            <div className="flex items-stretch">
                              <Link
                                to={routeTo("/tiimbildingi")}
                                onClick={closeAllMobile}
                                className="flex-1 block px-3 py-2 rounded-l-lg text-[15px] font-medium text-slate-800 hover:bg-slate-100"
                              >
                                Тиймбилдинги
                              </Link>
                              <button
                                onClick={() => setMobileTbOpen((v) => !v)}
                                aria-expanded={mobileTbOpen}
                                className="px-3 py-2 rounded-r-lg text-slate-700 hover:bg-slate-100"
                              >
                                <ChevronDown
                                  className={`h-4 w-4 transition-transform ${
                                    mobileTbOpen ? "rotate-180" : ""
                                  }`}
                                />
                              </button>
                            </div>

                            {mobileTbOpen && (
                              <div className="mt-1 ml-3 space-y-1">
                                <Link
                                  to={routeTo("/tiimbildingi/obuchitelni")}
                                  onClick={closeAllMobile}
                                  className="block px-3 py-2 rounded-lg text-[15px] font-medium text-slate-800 hover:bg-slate-100"
                                >
                                  Обучения
                                </Link>
                                <Link
                                  to={routeTo("/tiimbildingi/razvlekatelni")}
                                  onClick={closeAllMobile}
                                  className="block px-3 py-2 rounded-lg text-[15px] font-medium text-slate-800 hover:bg-slate-100"
                                >
                                  Развлекателни
                                </Link>
                                <Link
                                  to={routeTo("/tiimbildingi/smeseni")}
                                  onClick={closeAllMobile}
                                  className="block px-3 py-2 rounded-lg text-[15px] font-medium text-slate-800 hover:bg-slate-100"
                                >
                                  Смесени тиймбилдинги
                                </Link>
                              </div>
                            )}

                            <Link
                              to={routeTo("/firmeni-partita")}
                              onClick={closeAllMobile}
                              className="block px-3 py-2 rounded-lg text-[15px] font-medium text-slate-800 hover:bg-slate-100"
                            >
                              Фирмени партита
                            </Link>
                            <Link
                              to={routeTo("/konferentsii")}
                              onClick={closeAllMobile}
                              className="block px-3 py-2 rounded-lg text-[15px] font-medium text-slate-800 hover:bg-slate-100"
                            >
                              Конференции
                            </Link>
                          </div>
                        )}
                      </div>

                      {/* Лични събития */}
                      <div className="rounded-lg">
                        <div className="flex items-stretch">
                          <Link
                            to={routeTo("/lichni-subitiya")}
                            onClick={closeAllMobile}
                            className="flex-1 block px-3 py-2 rounded-l-lg text-[15px] font-medium text-slate-800 hover:bg-slate-100"
                          >
                            Лични събития
                          </Link>
                          <button
                            onClick={() => setMobilePrivOpen((v) => !v)}
                            aria-expanded={mobilePrivOpen}
                            className="px-3 py-2 rounded-r-lg text-slate-700 hover:bg-slate-100"
                          >
                            <ChevronDown
                              className={`h-4 w-4 transition-transform ${
                                mobilePrivOpen ? "rotate-180" : ""
                              }`}
                            />
                          </button>
                        </div>

                        {mobilePrivOpen && (
                          <div className="mt-1 ml-3 space-y-1">
                            <Link
                              to={routeTo("/svatbi")}
                              onClick={closeAllMobile}
                              className="block px-3 py-2 rounded-lg text-[15px] font-medium text-slate-800 hover:bg-slate-100"
                            >
                              Сватби
                            </Link>
                            <Link
                              to={routeTo("/lichni-praznici")}
                              onClick={closeAllMobile}
                              className="block px-3 py-2 rounded-lg text-[15px] font-medium text-slate-800 hover:bg-slate-100"
                            >
                              Лични празници
                            </Link>
                          </div>
                        )}
                      </div>

                      {/* Z.Experience */}
                      <div className="rounded-lg">
                        <div className="flex items-stretch">
                          <Link
                            to={routeTo("/z-experience")}
                            onClick={closeAllMobile}
                            className="flex-1 block px-3 py-2 rounded-l-lg text-[15px] font-medium text-slate-800 hover:bg-slate-100"
                          >
                            Z Experience събития
                          </Link>
                          <button
                            onClick={() => setMobileZexpOpen((v) => !v)}
                            aria-expanded={mobileZexpOpen}
                            className="px-3 py-2 rounded-r-lg text-slate-700 hover:bg-slate-100"
                          >
                            <ChevronDown
                              className={`h-4 w-4 transition-transform ${
                                mobileZexpOpen ? "rotate-180" : ""
                              }`}
                            />
                          </button>
                        </div>

                        {mobileZexpOpen && (
                          <div className="mt-1 ml-3 space-y-1">
                            <Link
                              to={routeTo("/z-experience/avtorski")}
                              onClick={closeAllMobile}
                              className="block px-3 py-2 rounded-lg text-[15px] font-medium text-slate-800 hover:bg-slate-100"
                            >
                              Авторски "Z Experience" събития
                            </Link>
                            <Link
                              to={routeTo("/z-experience/personalizirani")}
                              onClick={closeAllMobile}
                              className="block px-3 py-2 rounded-lg text-[15px] font-medium text-slate-800 hover:bg-slate-100"
                            >
                              Персонализирани събития по Ваша идея
                            </Link>
                            <Link
                              to={routeTo("/z-experience/produktovi-i-reklamni")}
                              onClick={closeAllMobile}
                              className="block px-3 py-2 rounded-lg text-[15px] font-medium text-slate-800 hover:bg-slate-100"
                            >
                              Продуктови и рекламни събития
                            </Link>
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>

                {/* Simple top items (mobile) */}
                {topItems.map((item) => (
                  <Link
                    key={item.path}
                    to={routeTo(item.path)}
                    onClick={closeAllMobile}
                    className="block px-3 py-2 rounded-lg text-[15px] font-medium text-slate-800 hover:bg-slate-100"
                  >
                    {item.name}
                  </Link>
                ))}
              </div>
            </nav>
          </>
        )}
      </div>
    </header>
  );
};

export default Header;