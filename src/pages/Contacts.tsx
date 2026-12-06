import React from "react";
import {
  Phone,
  Mail,
  MapPin,
  Facebook,
  Instagram,
  Linkedin,
  Music2,
} from "lucide-react";
import { Link } from "react-router-dom";
import { Helmet } from "react-helmet-async";

const Contacts = () => {
  return (
    // pt-24 -> pt-20 | pb-20 -> pb-10 md:pb-20
    <div className="pt-20 pb-10 md:pb-20 bg-[#075994]">
      <Helmet>
        <title>Контакти | Events Z Vision</title>
        <meta
          name="description"
          content="Имате въпроси или искате оферта? Пишете ни или ни се обадете – нашият екип ще ви върне персонализиран отговор до 48 часа. Намираме решения, предлагаме идеи и реализираме проекти в цяла България."
        />
      </Helmet>

      <h1 className="sr-only">Свържи се с нас</h1>
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Заглавие */}
        <h1 className="text-4xl md:text-5xl font-poppins font-semibold text-[#c1ff72] text-center relative z-[1]">
          Контакти
        </h1>

        {/* Ляво/Дясно заглавия */}
        <div className="mt-8 flex flex-col md:flex-row justify-between gap-6">
          {/* text-3xl -> text-2xl md:text-4xl */}
          <p className="text-2xl md:text-4xl font-poppins font-semibold relative z-[1] text-center">
            <span className="text-[#c1ff72]">
              <br />
              Информация
            </span>{" "}
            <span className="text-white">за контакт</span>
          </p>

          {/* Дясното заглавие за десктоп (горе вдясно) */}
          <p className="hidden md:block text-2xl md:text-4xl font-poppins font-semibold text-center relative z-[1]">
            <span className="text-[#c1ff72]">
              Следваш ли нашите
              <br /> профили
            </span>
            <span className="text-white">
              {" "}
              в социалните
              <br /> мрежи?
            </span>
          </p>

          <img
            src="/images/main/43.svg"
            alt="Image"
            className="pointer-events-none absolute left-1/2 top-[30rem] -translate-x-1/2 -translate-y-1/2 w-[850px] h-auto object-contain z-[0] opacity-70"
          />
        </div>

        {/* Две колони */}
        <div className="mt-10 grid grid-cols-1 lg:grid-cols-2 gap-10 opacity-85">
          {/* Лява карта */}
          {/* p-8 -> p-6 md:p-8 */}
          <div className="bg-white rounded-3xl shadow-xl p-6 md:p-8">
            <div className="space-y-8">
              {/* Адрес */}
              <div className="flex gap-4 items-center">
                <div className="bg-blue-100 text-blue-700 p-3 rounded-lg">
                  <MapPin className="h-6 w-6" />
                </div>
                <div className="relative z-[1]">
                  <p className="font-inter font-semibold text-[#075994]">
                    <span className="text-[#f96e0c]">Адрес:</span> София, кв.
                    “Карпузица”, 1619, ул. “Любляна” 47А
                  </p>
                </div>
              </div>

              {/* Телефони */}
              <div className="flex gap-4 font-inter font-semibold text-[#075994]">
                <div className="bg-green-100 text-green-700 p-3 rounded-lg">
                  <Phone className="h-11 w-6" />
                </div>
                <div>
                  <p className="font-semibold text-[#f96e0c]">
                    Телефонни номера:
                  </p>
                  <p>+359 88 592 8422</p>
                  <p>+359 88 880 5512</p>
                </div>
              </div>

              {/* Имейл */}
              <div className="flex gap-4 font-inter font-semibold text-[#075994]">
                <div className="bg-lime-100 text-lime-700 p-3 rounded-lg">
                  <Mail className="h-6 w-6" />
                </div>
                <div>
                  <p className="font-semibold text-[#f96e0c]">Имейл:</p>
                  <p>contact@eventszvision.bg</p>
                </div>
              </div>
            </div>
          </div>

          {/* Мобилно заглавие — извън картата, стои НАД социалките; скрито на md+ */}
          <p className="md:hidden text-2xl font-poppins font-semibold text-center text-white">
            <span className="text-[#c1ff72]">Следваш ли нашите</span>
            <br />
            профили в социалните
            <br /> мрежи?
          </p>

          {/* Дясна карта – социалки */}
          {/* p-8 -> p-6 md:p-8 */}
          <div className="relative bg-slate-100 rounded-3xl shadow-xl p-6 md:p-8">
            <div className="mt-2 flex flex-col items-left gap-4">
              {/* Facebook */}
              <a
                href="https://www.facebook.com/people/Events-Z-Vision-Agency/61581916755709/"
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex items-center gap-3 px-4 py-3 md:px-5 md:py-4 rounded-xl
                           bg-blue-100 hover:bg-blue-200 text-blue-700 transition-all
                           shadow-sm hover:shadow-md"
                aria-label="Facebook"
              >
                <Facebook className="h-5 w-5 transition-transform group-hover:scale-110" />
                <span className="font-medium text-sm md:text-base">
                  Facebook @Events Z Vision Agency
                </span>
              </a>

              {/* Instagram */}
              <a
                href="https://www.instagram.com/eventszvision/"
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex items-center gap-3 px-4 py-3 md:px-5 md:py-4 rounded-xl
                           bg-pink-100 hover:bg-pink-200 text-pink-600 transition-all
                           shadow-sm hover:shadow-md"
                aria-label="Instagram"
              >
                <Instagram className="h-5 w-5 transition-transform group-hover:scale-110" />
                <span className="font-medium text-sm md:text-base">
                  Instagram @Events Z Vision Agency
                </span>
              </a>

              {/* LinkedIn */}
              <a
                href="https://www.linkedin.com/company/events-z-vision/"
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex items-center gap-3 px-4 py-3 md:px-5 md:py-4 rounded-xl
                           bg-indigo-100 hover:bg-indigo-200 text-indigo-700 transition-all
                           shadow-sm hover:shadow-md"
                aria-label="LinkedIn"
              >
                <Linkedin className="h-5 w-5 transition-transform group-hover:scale-110" />
                <span className="font-medium text-sm md:text-base">
                  LinkedIn @Events Z Vision
                </span>
              </a>

              {/* TikTok (иконка Music2) */}
              <a
                href="https://www.tiktok.com/@events_z_vision"
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex items-center gap-3 px-4 py-3 md:px-5 md:py-4 rounded-xl
                           bg-neutral-100 hover:bg-neutral-200 text-neutral-900 transition-all
                           shadow-sm hover:shadow-md"
                aria-label="TikTok"
              >
                <Music2 className="h-5 w-5 transition-transform group-hover:scale-110" />
                <span className="font-medium text-sm md:text-base">
                  TikTok @Events Z Vision Agency
                </span>
              </a>
            </div>
          </div>
        </div>

        {/* Голям зелен CTA */}
        <div className="mt-10 flex justify-center">
          {/* text-xl -> text-base | px-8 -> px-6 | py-6 -> py-4 */}
          <Link
            to="/zapitvane"
            className="w-full max-w-4xl bg-[#c1ff72] text-[#075994] font-poppins font-bold 
                       text-base md:text-2xl px-6 py-4 md:px-8 md:py-6 rounded-full text-center
                       hover:bg-[#2f492f] hover:text-[#c1ff72] transition-colors duration-200
                       shadow-lg relative z-[1]"
          >
            Кликни тук, за да направиш запитване
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Contacts;