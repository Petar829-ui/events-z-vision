// src/pages/Inquiry.tsx

import React, { useState, useEffect, useRef } from "react";
import { Send, FileText } from "lucide-react";
import ReCAPTCHA from "react-google-recaptcha";
import PhoneInput from "react-phone-number-input";
import "react-phone-number-input/style.css";
import "../phoneinput.css";

const Inquiry = () => {
  const [formData, setFormData] = useState({
    name: "",
    company: "",
    email: "",
    phone: "",
    subject: "",
    message: "",
  });

  const phoneInputRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const minHeightRef = useRef<number>(240); // фиксиран начален размер (px)

  const MAX_MESSAGE_LENGTH = 1000; // лимит на символи + думи

  // Функция за динамично адаптиране на височината на textarea
  const adjustTextareaHeight = (el?: HTMLTextAreaElement | null) => {
    const ta = el ?? textareaRef.current;
    if (!ta) return;

    if (!minHeightRef.current) minHeightRef.current = 120;

    ta.style.height = "auto";
    const newHeight = Math.max(ta.scrollHeight, minHeightRef.current);
    ta.style.height = `${newHeight}px`;
  };

  // *** STATE ЗА CAPTCHA ***
  const [isMounted, setIsMounted] = useState(false);

  // *** ЛОГИКА ЗА CAPTCHA И КУРСОР В PHONE INPUT ***
  useEffect(() => {
    setIsMounted(true);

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
  }, [formData.phone]);

  const [captchaToken, setCaptchaToken] = useState<string | null>(null);
  const [status, setStatus] = useState<null | string>(null);
  const [statusType, setStatusType] = useState<"success" | "error" | null>(
    null
  );

  // *** ЛОГИКА ЗА СКРОЛВАНЕ НАГОРЕ ПРИ УСПЕХ (САМО ЗА МОБИЛНО) ***
  useEffect(() => {
    // Проверяваме дали имаме успешно съобщение
    if (statusType === "success") {
      // Проверяваме дали е под 'md' брейкпойнт (768px)
      const isMobileOrTablet = window.innerWidth < 768;

      if (isMobileOrTablet) {
        // Скролваме най-отгоре, за да се види съобщението за успех
        window.scrollTo({
          top: 0,
          behavior: "smooth",
        });
      }
    }
  }, [statusType]);

  const subjects = [
    "Тиймбилдинг",
    "Корпоративно събитие",
    "Сватба",
    "Рожден ден",
    "Юбилей",
    "Конференция",
    "Семинар",
    "Продуктово лансиране",
    "Друго",
  ];

  const handleChange = (
    e:
      | React.ChangeEvent<HTMLInputElement>
      | React.ChangeEvent<HTMLTextAreaElement>
      | React.ChangeEvent<HTMLSelectElement>
  ) => {
    const { id, value } = e.target;

    // Type guard: само ако е textarea
    if (id === "message" && e.target instanceof HTMLTextAreaElement) {
      // ограничаваме на MAX_MESSAGE_LENGTH
      if (value.length > MAX_MESSAGE_LENGTH) return;

      adjustTextareaHeight(e.target);
    }

    setFormData({ ...formData, [id]: value });
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setStatus(null);
    setStatusType(null);

    if (!captchaToken) {
      setStatus("Моля потвърдете, че не сте робот");
      setStatusType("error");
      return;
    }

    try {
      const res = await fetch("/api/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...formData, captchaToken }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data?.message || "Грешка при изпращане");

      setStatus("Запитването е изпратено успешно!");
      setStatusType("success");

      // <<< ДОБАВЕНО: изчистване на success съобщението след 10 секунди
      setTimeout(() => {
        setStatus(null);
        setStatusType(null);
      }, 10000);

      setFormData({
        name: "",
        company: "",
        email: "",
        phone: "",
        subject: "",
        message: "",
      });
      setCaptchaToken(null);

      if (textareaRef.current)
        textareaRef.current.style.height = `${minHeightRef.current}px`;
    } catch (err: any) {
      setStatus(err.message || "Грешка при изпращане на запитването");
      setStatusType("error");
      // !!! Без таймер за грешката
    }
  };

  const inputClass =
    "w-full px-4 py-3 rounded-lg border border-gray-400 focus:outline-none focus:ring-2 focus:ring-[#c1ff72] text-black";

  // Автоматично адаптиране при промяна на стойността
  useEffect(() => {
    adjustTextareaHeight();
  }, [formData.message]);

  return (
    // !!! КОРЕКЦИЯ: py-10 -> pt-20 pb-10 | sm:py-16 -> sm:pt-16 sm:pb-16
    <div className="pt-20 pb-10 sm:pt-16 sm:pb-16 bg-[#075994]">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-8 sm:mb-12">
          {" "}
          {/* mb-8 за мобилно */}
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-poppins font-semibold text-white mb-4 sm:mb-6">
            {" "}
            {/* text-3xl за мобилно */}
            <span className="text-[#c1ff72]">Направи</span> запитване
          </h1>
          <p className="text-lg sm:text-xl text-white font-inter font-semibold max-w-2xl mx-auto px-2">
            {" "}
            {/* text-lg за мобилно */}
            Попълнете формата по-долу и ние ще се свържем с вас
          </p>
        </div>

        {/* lg:col-span-2 се запазва за десктоп */}
        <div className="lg:col-span-2">
          {/* p-6 за мобилно, sm:p-8, lg:p-10 за десктоп */}
          <div className="bg-[#3b84b6] border border-[#c1ff72] rounded-2xl shadow-xl p-6 sm:p-8 lg:p-10 space-y-6 sm:space-y-8">
            <h2 className="flex items-center gap-3 text-white text-xl sm:text-2xl font-poppins font-semibold leading-tight">
              {" "}
              {/* text-xl за мобилно */}
              <FileText
                className="h-5 w-5 sm:h-6 sm:w-6 text-white"
                aria-hidden="true"
              />{" "}
              {/* h-5 w-5 за мобилно */}
              <span>
                Детайли за <span className="text-[#c1ff72]">събитието</span>
              </span>
            </h2>

            {status && (
              <p
                className={`text-center font-semibold text-base ${
                  // text-base за мобилно
                  statusType === "error" ? "text-red-500" : "text-[#c1ff72]"
                }`}
              >
                {status}
              </p>
            )}

            <form className="space-y-6 sm:space-y-8" onSubmit={handleSubmit}>
              {" "}
              {/* space-y-6 за мобилно */}
              {/* !!! ПРОМЕНЕНО: grid-cols-1 по подразбиране, md:grid-cols-2 за десктоп */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label
                    htmlFor="name"
                    className="block text-sm font-medium text-white mb-2"
                  >
                    Име и фамилия *
                  </label>
                  <input
                    type="text"
                    id="name"
                    required
                    value={formData.name}
                    onChange={handleChange}
                    className={inputClass}
                    style={{ caretColor: "black" }}
                  />
                </div>
                <div>
                  <label
                    htmlFor="company"
                    className="block text-sm font-medium text-white mb-2"
                  >
                    Компания/Организация
                  </label>
                  <input
                    type="text"
                    id="company"
                    value={formData.company}
                    onChange={handleChange}
                    className={inputClass}
                    style={{ caretColor: "black" }}
                  />
                </div>
              </div>

              {/* !!! ПРОМЕНЕНО: grid-cols-1 по подразбиране, md:grid-cols-2 за десктоп */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label
                    htmlFor="email"
                    className="block text-sm font-medium text-white mb-2"
                  >
                    Email адрес *
                  </label>
                  <input
                    type="email"
                    id="email"
                    required
                    value={formData.email}
                    onChange={handleChange}
                    className={inputClass}
                    style={{ caretColor: "black" }}
                  />
                </div>

                <div>
                  <label
                    htmlFor="phone"
                    className="block text-sm font-medium text-white mb-2"
                  >
                    Телефон
                  </label>
                  <div
                    className="w-full bg-white rounded-lg border border-gray-400 focus-within:ring-2 focus-within:ring-[#c1ff72] p-0 overflow-hidden"
                    ref={phoneInputRef}
                  >
                    <PhoneInput
                      id="phone"
                      placeholder="Телефон"
                      value={formData.phone}
                      onChange={value =>
                        setFormData({ ...formData, phone: value || "" })
                      }
                      defaultCountry="BG"
                      international
                      countryCallingCodeEditable={false}
                      className="w-full h-full text-black placeholder-gray-400 pl-3"
                      numberInputProps={{
                        // !!! responsive промени: махнати са клас-ове, които предизвикват проблеми, оставен е само вътрешният стил
                        className:
                          "!border-none w-full px-4 py-3 text-black placeholder-gray-400 rounded-lg focus:outline-none",
                      }}
                      countrySelectProps={{
                        className:
                          "h-full flex items-center justify-center border-r border-gray-400 text-black cursor-pointer px-3 rounded-l-lg",
                        style: { pointerEvents: "auto", left: "10px" },
                      }}
                    />
                  </div>
                </div>
              </div>

              <div>
                <label
                  htmlFor="subject"
                  className="block text-sm font-medium text-white mb-2"
                >
                  Тип събитие *
                </label>
                <select
                  id="subject"
                  required
                  value={formData.subject}
                  onChange={handleChange}
                  className={inputClass}
                >
                  <option value="" disabled hidden>
                    Изберете тип събитие
                  </option>
                  {subjects.map(type => (
                    <option key={type} value={type}>
                      {type}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="message"
                  className="block text-sm font-medium text-white mb-2"
                >
                  Запитване *
                </label>
                <textarea
                  id="message"
                  ref={textareaRef}
                  required
                  value={formData.message}
                  onChange={handleChange}
                  className="w-full px-4 py-3 rounded-lg border border-gray-400 focus:outline-none focus:ring-2 focus:ring-[#c1ff72] text-black resize-none overflow-hidden"
                  style={{
                    caretColor: "black",
                    overflowWrap: "break-word",
                    minHeight: "120px",
                  }}
                />
                <p className="text-sm text-gray-200 mt-1">
                  {formData.message.length}/{MAX_MESSAGE_LENGTH} символа
                </p>
              </div>

              {/* !!! responsive промени: justify-center по подразбиране, махнати са класове, които пречат на мобилната подредба на reCAPTCHA */}
              <div className="flex justify-center">
                {isMounted && (
                  // ReCAPTCHA е елемент с фиксирана ширина, така че го центрираме
                  <ReCAPTCHA
                    sitekey="6Ld6yNMrAAAAAGIesyrevhZpvpo2bdOLMjRNmXOg"
                    onChange={token => setCaptchaToken(token)}
                  />
                )}
              </div>

              <button
                type="submit"
                // !!! responsive промени: py-3 за мобилно, py-4 за десктоп
                className="w-full bg-[#c1ff72] hover:bg-[#2f492f] text-[#075994] hover:text-[#c1ff72] px-6 py-3 sm:py-4 rounded-lg font-poppins font-semibold transition-colors duration-200 flex items-center justify-center space-x-2"
              >
                <Send className="h-5 w-5" />
                <span>Изпратете запитването</span>
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Inquiry;