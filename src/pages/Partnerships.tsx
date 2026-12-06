import React, { useEffect, useState, useRef } from "react";
import {
  Handshake,
  Star,
  CheckCircle,
  Mail,
  Phone,
  ArrowRight,
} from "lucide-react";
import api from "../axiosConfig";
import PhoneInput, { isValidPhoneNumber } from "react-phone-number-input";
import "react-phone-number-input/style.css";
import ReCAPTCHA from "react-google-recaptcha";
import Loader from "../components/Loader";
import "../phoneinput.css";

interface Partner {
  _id: string;
  name: string;
  logo: string; // Този път трябва да е /images/partners/име_на_файла.jpg
  type: string;
  categoryId: { _id: string; title: string };
}

interface Category {
  _id: string;
  title: string;
  description: string;
}

const Partnerships = () => {
  const [categories, setCategories] = useState<Category[]>([]);
  const [partners, setPartners] = useState<Partner[]>([]);
  const [loading, setLoading] = useState(true);

  const [company, setCompany] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState<string | undefined>(undefined);
  const [serviceType, setServiceType] = useState("");
  const [description, setDescription] = useState("");
  const [formLoading, setFormLoading] = useState(false);
  const [successMsg, setSuccessMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  const [isPhoneFocused, setIsPhoneFocused] = useState(false);
  const [captchaToken, setCaptchaToken] = useState<string | null>(null);

  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const minHeightRef = useRef<number>(0);
  const phoneInputRef = useRef<HTMLDivElement>(null);

  const MAX_DESCRIPTION_LENGTH = 1000; // лимит на символите

  useEffect(() => {
    if (textareaRef.current) {
      minHeightRef.current = textareaRef.current.clientHeight;
    }
  }, []);

  const adjustTextareaHeight = (el?: HTMLTextAreaElement | null) => {
    const ta = el ?? textareaRef.current;
    if (!ta) return;
    ta.style.height = "auto";
    const newHeight = Math.max(ta.scrollHeight, minHeightRef.current || 0);
    ta.style.height = `${newHeight}px`;
  };

  useEffect(() => {
    adjustTextareaHeight();
  }, [description]);

  const benefits = [
    {
      icon: Star,
      title: "Качествени услуги",
      description: "Работим само с най-добрите доставчици на пазара",
    },
    {
      icon: CheckCircle,
      title: "Проверени партньори",
      description: "Всички наши партньори са тествани в реални условия",
    },
    {
      icon: Handshake,
      title: "Дългосрочни отношения",
      description: "Изграждаме траен партньорски отношения за взаимна полза",
    },
  ];

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [catRes, partnerRes] = await Promise.all([
          api.get<Category[]>("/partnerships/categories"),
          api.get<Partner[]>("/partnerships/partners"),
        ]);

        setCategories(catRes.data ?? []);
        setPartners(partnerRes.data ?? []);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const categoriesWithPartners = categories
    .map(cat => ({
      ...cat,
      partners: partners.filter(p => p.categoryId?._id === cat._id),
    }))
    // Забележка: Запазвам филтъра за > 1 партньор, както е в твоя код
    .filter(cat => cat.partners.length > 1);

  const isValidEmail = (email: string) =>
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormLoading(true);
    setSuccessMsg("");
    setErrorMsg("");

    if (!isValidEmail(email)) {
      setErrorMsg("Моля, въведете валиден имейл адрес.");
      setFormLoading(false);
      return;
    }

    if (!phone || !isValidPhoneNumber(phone)) {
      setErrorMsg("Моля, въведете валиден телефонен номер с правилен формат.");
      setFormLoading(false);
      return;
    }

    if (!serviceType) {
      setErrorMsg("Моля, изберете тип услуга.");
      setFormLoading(false);
      return;
    }

    if (!captchaToken) {
      setErrorMsg("Моля, потвърдете, че не сте робот.");
      setFormLoading(false);
      return;
    }

    try {
      const res = await api.post(
        "/partnerships/requests",
        {
          companyName: company,
          email,
          phone,
          serviceType,
          description,
          captchaToken: captchaToken,
        },
        { headers: { "Content-Type": "application/json" } }
      );

      if (res.status === 201) {
        setSuccessMsg("Заявката е изпратена успешно!");
        setCompany("");
        setEmail("");
        setPhone(undefined);
        setServiceType("");
        setDescription("");
        setCaptchaToken(null);
        setTimeout(() => setSuccessMsg(""), 10000);
      } else {
        setErrorMsg("Възникна грешка. Опитайте пак.");
      }
    } catch (err: any) {
      console.error(err);
      if (err.response?.data?.message) {
        setErrorMsg(err.response.data.message);
      } else {
        setErrorMsg("Възникна грешка. Опитайте пак.");
      }
    } finally {
      setFormLoading(false);
    }
  };

  // ===== CARET LOGIC - Запазено без промяна =====
  useEffect(() => {
    if (phoneInputRef.current) {
      const inputElement = phoneInputRef.current.querySelector("input");
      const countryContainer = phoneInputRef.current.querySelector(
        ".PhoneInputCountry"
      );

      if (inputElement && countryContainer) {
        const setCaretPosition = () => {
          if (document.activeElement !== inputElement) return;
          const fullValue = inputElement.value;
          const codeLength = fullValue.split(" ")[0].length + 1;
          if (
            inputElement.selectionStart &&
            inputElement.selectionStart < codeLength
          ) {
            inputElement.setSelectionRange(codeLength, codeLength);
          }
        };

        countryContainer.addEventListener("click", setCaretPosition);
        countryContainer.addEventListener("focus", setCaretPosition);
        inputElement.addEventListener("click", setCaretPosition);
        inputElement.addEventListener("focus", setCaretPosition);

        return () => {
          countryContainer.removeEventListener("click", setCaretPosition);
          countryContainer.removeEventListener("focus", setCaretPosition);
          inputElement.removeEventListener("click", setCaretPosition);
          inputElement.removeEventListener("focus", setCaretPosition);
        };
      }
    }
  }, [phone]);

  useEffect(() => {
    if (isPhoneFocused && phoneInputRef.current) {
      const inputElement = phoneInputRef.current.querySelector(
        "input"
      ) as HTMLInputElement | null;
      if (inputElement) {
        const fullValue = inputElement.value || "";
        const firstPart = fullValue.split(" ")[0] || "";
        const codeLength = firstPart.length + 1;
        setTimeout(() => {
          try {
            if (
              typeof inputElement.selectionStart === "number" &&
              inputElement.selectionStart < codeLength
            ) {
              inputElement.setSelectionRange(codeLength, codeLength);
            }
          } catch (e) {
            // ignore
          }
        }, 0);
      }
    }
  }, [phone, isPhoneFocused]);
  // =============================================================================

  return (
    // ГЛАВНИЯТ КОНТЕЙНЕР ТРЯБВА ВИНАГИ ДА СЕ РЕНДЪРВА!
    <div className="min-h-screen py-10 sm:py-12 bg-[#075994]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header - РЕНДЪРВА СЕ ВИНАГИ, ЗА ДА ДАДЕ МИНИМАЛНА ВИСОЧИНА */}
        <div className="relative isolate overflow-hidden">
          <img
            src="/images/main/43.svg"
            alt="Декор"
            className="pointer-events-none absolute left-1/2 bottom-[-17rem] -translate-x-1/2 w-[850px] h-auto object-contain -z-10 opacity-70"
          />
          <div className="relative text-center">
            {/* pt-20 (мобилен) */}
            <h1 className="text-3xl md:text-5xl font-poppins font-semibold text-[#c1ff72] my-8 pt-10 md:pt-0 md:my-12 ">
              Партньорства
            </h1>
            <p className="text-lg sm:text-3xl font-playfair font-semibold text-[#c1ff72] max-w-7xl mx-auto mb-12 sm:mb-20 px-2">
              Вярваме, че най-добрите събития се създават{" "}
              <span className="text-white">заедно</span> – когато креативни и
              отдадени професионалисти обединят усилия. Ако сте{" "}
              <span className="text-white">фирма или специалист</span> в сферата
              на <span className="text-white">събитийната индустрия</span> – от
              ресторанти, зали, кетъринг, бармани, музиканти и фотографи, до
              декоратори, флористи, трейнъри, медийни партньори или др. – ние{" "}
              <span className="text-white">бихме се радвали да ви опознаем!</span>
            </p>
          </div>
        </div>

        {/* ⭐ НОВО: УСЛОВЕН РЕНДЪРИНГ НА СЪДЪРЖАНИЕТО ИЛИ ЛОУДЪРА */}
        {loading ? (
          // Ако зарежда, покажи лоудера, но в контекста на страницата
          <div className="min-h-[50vh] flex items-center justify-center py-20">
            <Loader />
          </div>
        ) : (
          // Ако е заредено, покажи цялото съдържание
          <>
            {/* Benefits Section */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12 sm:mb-16">
              {benefits.map((benefit, index) => {
                const IconComponent = benefit.icon;
                return (
                  <div
                    key={index}
                    className="bg-[#1f6da8] p-6 sm:p-8 rounded-xl shadow-lg text-center hover:shadow-xl transition-shadow"
                  >
                    <div className="bg-blue-100 w-14 h-14 sm:w-16 sm:h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                      <IconComponent className="h-7 w-7 sm:h-8 sm:w-8 text-[#075994]" />
                    </div>
                    <h3 className="text-lg sm:text-xl font-semibold text-white mb-3">
                      {benefit.title}
                    </h3>
                    <p className="text-sm sm:text-[#c1ff72] font-inter font-semibold">
                      {benefit.description}
                    </p>
                  </div>
                );
              })}
            </div>

            {/* Partner Categories */}
            <div className="space-y-12 sm:space-y-16">
              {categoriesWithPartners.map((category, categoryIndex) => {
                const firstRow = category.partners.slice(0, 4);
                const secondRow = category.partners.slice(4);

                let firstRowClasses =
                  "grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8";
                if (firstRow.length === 2)
                  firstRowClasses =
                    "grid grid-cols-2 justify-items-stretch gap-6 sm:gap-8";
                if (firstRow.length === 3)
                  firstRowClasses =
                    "grid grid-cols-2 sm:grid-cols-3 justify-items-stretch gap-6 sm:gap-8";

                return (
                  <div
                    key={categoryIndex}
                    className="bg-[#1f6da8] rounded-2xl shadow-lg p-6 sm:p-8"
                  >
                    <div className="text-center mb-10 sm:mb-12">
                      <h2 className="text-2xl sm:text-3xl font-bold text-white mb-4">
                        {category.title}
                      </h2>
                      <p className="text-base sm:text-lg text-[#c1ff72] max-w-2xl mx-auto font-inter font-semibold">
                        {category.description}
                      </p>
                    </div>

                    {/* РЕНДЪРИНГ НА ПЪРВИ РЕД ПАРТНЬОРИ - ИЗПОЛЗВА partner.logo */}
                    <div className={`${firstRowClasses} mb-6 sm:mb-8`}>
                      {firstRow.map((partner, partnerIndex) => (
                        <div key={partnerIndex} className="text-center group">
                          <div className="relative mb-3 sm:mb-4">
                            <img
                              src={partner.logo} // ⭐ КОРЕКЦИЯ: ИЗПОЛЗВАМЕ ДИРЕКТНО ПЪТЯ ОТ БАЗАТА
                              alt={partner.name}
                              className="w-20 h-20 sm:w-24 sm:h-24 rounded-full mx-auto object-cover shadow-md group-hover:shadow-xl transition-shadow transform transition-transform duration-300 hover:scale-105"
                            />
                          </div>
                          <h3 className="font-semibold text-white mb-1 sm:mb-2 text-base">
                            {partner.name}
                          </h3>
                          <p className="text-xs sm:text-sm text-[#c1ff72] font-inter font-semibold">
                            {partner.type}
                          </p>
                        </div>
                      ))}
                    </div>

                    {/* РЕНДЪРИНГ НА ВТОРИ РЕД ПАРТНЬОРИ - ИЗПОЛЗВА partner.logo */}
                    {secondRow.length > 0 && (
                      <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8">
                        {secondRow.map((partner, partnerIndex) => (
                          <div key={partnerIndex} className="text-center group">
                            <div className="relative mb-3 sm:mb-4">
                              <img
                                src={partner.logo} // ⭐ КОРЕКЦИЯ: ИЗПОЛЗВАМЕ ДИРЕКТНО ПЪТЯ ОТ БАЗАТА
                                alt={partner.name}
                                className="w-20 h-20 sm:w-24 sm:h-24 rounded-full mx-auto object-cover shadow-md group-hover:shadow-xl transition-shadow transform transition-transform duration-300 hover:scale-105"
                              />
                            </div>
                            <h3 className="font-semibold text-white mb-1 sm:mb-2 text-base">
                              {partner.name}
                            </h3>
                            <p className="text-xs sm:text-sm text-[#c1ff72] font-inter font-semibold">
                              {partner.type}
                            </p>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Partnership Opportunities - СЕКЦИЯТА, КОЯТО СЕ СЛИВАШЕ */}
            <div className="mt-16 sm:mt-20 bg-gradient-to-r from-[#5b9cc6] to-[#1f6da8] rounded-2xl p-6 sm:p-12 text-white">
              <div className="text-center mb-8 sm:mb-12">
                <h2 className="text-2xl sm:text-3xl font-bold mb-4">
                  Искате да станете{" "}
                  <span className="text-[#c1ff72]">наш партньор?</span>
                </h2>
                <p className="text-base sm:text-xl text-blue-100 max-w-2xl mx-auto font-inter font-semibold">
                  Ако предлагате висококачествени услуги и търсите надеждни
                  партньори за събития, ще се радваме да се свържем с вас.
                </p>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 sm:gap-12 items-start lg:items-stretch">
                {/* Левият текст */}
                <div className="lg:h-[400px] lg:relative">
                  <div className="lg:absolute lg:top-1/2 lg:transform lg:-translate-y-1/2">
                    <h3 className="text-xl sm:text-2xl font-bold mb-4 sm:mb-6">
                      Какво търсим в един потенциален бъдещ партньор:
                    </h3>
                    <ul className="space-y-3 sm:space-y-4">
                      {[
                        "Доказано качество на услугите",
                        "Професионализъм и надеждност",
                        "Гъвкавост при работа с клиенти",
                        "Конкурентни цени",
                        "Готовност за дългосрочно сътрудничество",
                      ].map((item, index) => (
                        <li key={index} className="flex items-center space-x-3">
                          <CheckCircle className="h-5 w-5 sm:h-6 sm:w-6 text-[#c1ff72] flex-shrink-0" />
                          <span className="font-inter font-semibold text-sm sm:text-base">
                            {item}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* Форма */}
                <div className="bg-[#7fb3d5] bg-opacity-10 backdrop-blur-sm rounded-xl p-6 sm:p-8 space-y-3">
                  <h3 className="text-xl sm:text-2xl font-bold mb-4 sm:mb-6">
                    Свържете се с нас
                  </h3>
                  <form className="space-y-4" onSubmit={handleSubmit}>
                    <input
                      type="text"
                      placeholder="Име на компанията"
                      className="w-full px-4 py-3 rounded-lg bg-[#075994] border border-white border-opacity-30 text-white placeholder-blue-200 focus:outline-none focus:ring-2 focus:ring-[#c1ff72]"
                      value={company}
                      onChange={e => setCompany(e.target.value)}
                      required
                    />
                    <input
                      type="email"
                      placeholder="Email адрес"
                      className="w-full px-4 py-3 rounded-lg bg-[#075994] border border-white border-opacity-30 text-white placeholder-blue-200 focus:outline-none focus:ring-2 focus:ring-[#c1ff72]"
                      value={email}
                      onChange={e => setEmail(e.target.value)}
                      required
                    />

                    <div
                      className="w-full rounded-lg bg-[#075994] border border-white border-opacity-30 focus-within:ring-2 focus-within:ring-[#c1ff72] relative overflow-hidden pl-4"
                      ref={phoneInputRef}
                    >
                      <PhoneInput
                        placeholder="Телефон"
                        value={phone}
                        onChange={setPhone}
                        defaultCountry="BG"
                        international
                        countryCallingCodeEditable={false}
                        className="w-full custom-phone-input"
                        numberInputProps={{
                          className:
                            "w-full py-3 bg-[#075994] border-none text-white placeholder-blue-200 focus:outline-none focus:ring-0 PhoneInputInputWhiteCaret",
                          style: { caretColor: "white" },
                        }}
                        countrySelectProps={{
                          className:
                            "!bg-[#075994] text-white focus:outline-none h-full",
                          style: {
                            pointerEvents: "auto",
                            borderRight: "1px solid rgba(255, 255, 255, 0.3)",
                            paddingLeft: "1rem",
                            paddingRight: "0.25rem",
                            left: "10px",
                          },
                        }}
                      />
                    </div>

                    <select
                      className="w-full px-4 py-3 rounded-lg bg-[#075994] border border-white border-opacity-30 text-white focus:outline-none focus:ring-2 focus:ring-[#c1ff72]"
                      value={serviceType}
                      onChange={e => setServiceType(e.target.value)}
                      required
                    >
                      <option value="" disabled hidden>
                        Тип услуга
                      </option>
                      <option value="Места за провеждане на събития">
                        Места за провеждане на събития
                      </option>
                      <option value="Кетъринг">Кетъринг</option>
                      <option value="Технически услуги">Технически услуги</option>
                      <option value="Декорация">Декорация</option>
                      <option value="Друго">Друго</option>
                    </select>

                    <textarea
                      placeholder="Опишете вашите услуги"
                      rows={4}
                      ref={textareaRef}
                      className="w-full px-4 py-3 rounded-lg bg-[#075994] border border-white border-opacity-30 text-white placeholder-blue-200 focus:outline-none focus:ring-2 focus:ring-[#c1ff72] resize-none overflow-hidden"
                      value={description}
                      onChange={e => {
                        if (
                          e.target.value.length > MAX_DESCRIPTION_LENGTH
                        )
                          return;
                        setDescription(e.target.value);
                        adjustTextareaHeight(e.target);
                      }}
                      required
                    />
                    <p className="text-sm text-gray-200 mt-1">
                      {description.length}/{MAX_DESCRIPTION_LENGTH} символа
                    </p>

                    {/* CAPTCHA - КОРЕКЦИЯ: scale-[.77] (мобилен) + md:scale-100 (десктоп) */}
                    <div className="flex justify-center scale-[.77] md:scale-100">
                      <ReCAPTCHA
                        sitekey="6Ld6yNMrAAAAAGIesyrevhZpvpo2bdOLMjRNmXOg"
                        onChange={token => setCaptchaToken(token)}
                        onExpired={() => setCaptchaToken(null)}
                      />
                    </div>

                    <button
                      type="submit"
                      className="w-full bg-[#c1ff72] hover:bg-[#2f492f] hover:text-[#c1ff72] text-[#075994] px-6 py-3 rounded-lg font-semibold transition-colors duration-200 flex items-center justify-center space-x-2"
                      disabled={formLoading}
                    >
                      <span>
                        {formLoading ? "Изпращане..." : "Изпратете заявката"}
                      </span>
                      <ArrowRight className="h-5 w-5" />
                    </button>
                    {successMsg && (
                      <p className="text-green-400 mt-2 text-center font-semibold">
                        {successMsg}
                      </p>
                    )}
                    {errorMsg && (
                      <p className="text-red-400 mt-2 text-center font-semibold">
                        {errorMsg}
                      </p>
                    )}
                  </form>
                </div>
              </div>
            </div>

            {/* Contact for Partnerships */}
            <div className="mt-12 sm:mt-16 bg-[#1f6da8] rounded-xl shadow-lg p-6 sm:p-8 text-center">
              <h3 className="text-xl sm:text-2xl font-poppins font-bold text-white mb-4">
                Също така можете да подадете Вашата заявка за{" "}
                <span className="text-[#c1ff72]">партньорство</span> с нас
                директно на{" "}
                <span className="text-[#c1ff72]">нас</span>
              </h3>
              <div className="flex flex-col sm:flex-row justify-center items-center gap-4 sm:gap-6">
                <div className="flex items-center space-x-2 text-white text-sm sm:text-base">
                  <Mail className="h-4 w-4 sm:h-5 sm:w-5 text-[#c1ff72]" />
                  <span>contact@eventszvision.bg</span>
                </div>
                <div className="flex items-center space-x-2 text-white text-sm sm:text-base">
                  <Phone className="h-4 w-4 sm:h-5 sm:w-5 text-[#c1ff72]" />
                  <span>+359 88 592 8422</span>
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default Partnerships;