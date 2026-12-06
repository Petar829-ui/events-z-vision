import React from "react";
import { Link } from "react-router-dom";

const Conferences = () => {
  return (
    <div className="min-h-screen bg-[#075994] pb-10">
      {/* HERO */}
      <section className="relative bg-cover bg-center overflow-hidden h-full py-10 sm:py-14 md:py-20 lg:py-24 isolate">
        <div
          aria-hidden="true"
          className="absolute inset-0 left-[-8px] right-[-8px] bg-cover bg-center -z-10 pointer-events-none"
          style={{ backgroundImage: "url('/images/main/B15.svg')" }}
        />
        <div className="relative z-10 mx-auto px-4 sm:px-6 lg:px-8 pt-28 md:pt-30 pb-10 md:pb-16">
          <h2 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-poppins font-semibold text-[#c1ff72] text-center mb-12 md:mb-40 leading-snug">
            Конференции, семинари, <span className="text-white">работни срещи</span>
          </h2>
          <div className="mx-auto w-[90%] max-w-[340px] sm:max-w-[400px] backdrop-blur-md aspect-square rounded-full border-2 border-[#c1ff72] grid place-items-center p-4 sm:p-6 md:p-10">
            <p className="text-lg sm:text-xl md:text-3xl font-inter font-normal text-[#c1ff72] text-center leading-relaxed">
              Ние <span className="text-white">ще<br /> организираме</span> <br />
              вашата работна среща, конференция или семинар според вашите
              очаквания и желания
            </p>
          </div>
        </div>
      </section>

      {/* Услуги група 1 */}
      <section className="py-10 sm:py-12">
        <div className="mx-auto px-4 max-w-7xl">
          <div className="text-[#c1ff72] font-caveat font-normal grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-10 sm:gap-12 md:gap-12 lg:gap-8 p-4 sm:p-6">
            <div className="flex flex-col items-center text-center space-y-3 sm:space-y-4">
              <h2 className="text-2xl sm:text-3xl md:text-5xl leading-tight">
                Модераторски и координаторски услуги
              </h2>
              <figure className="mt-3 sm:mt-4">
                <img
                  src="/images/main/18.svg"
                  alt="CEGE"
                  className="block mx-auto w-[160px] h-[160px] sm:w-[220px] sm:h-[220px] object-contain"
                />
              </figure>
            </div>

            <div className="flex flex-col items-center text-center space-y-3 sm:space-y-4">
              <h2 className="text-2xl sm:text-3xl md:text-5xl leading-tight">
                Богат избор от зали за събития и работни срещи
              </h2>
              <figure className="mt-3 sm:mt-4">
                <img
                  src="/images/main/20.svg"
                  alt="CEGE"
                  className="block mx-auto w-[160px] h-[160px] sm:w-[220px] sm:h-[220px] object-contain"
                />
              </figure>
            </div>

            <div className="flex flex-col items-center text-center space-y-3 sm:space-y-4">
              <h2 className="text-2xl sm:text-3xl md:text-5xl leading-tight">
                Професионално видеозаснемане и озвучаване
              </h2>
              <figure className="mt-3 sm:mt-4">
                <img
                  src="/images/main/22.svg"
                  alt="CEGE"
                  className="block mx-auto w-[160px] h-[160px] sm:w-[220px] sm:h-[220px] object-contain"
                />
              </figure>
            </div>
          </div>

          {/* Услуги група 2 */}
          <div className="mx-auto px-4 pt-10 sm:pt-16 md:pt-20 max-w-3xl">
            <div className="text-[#c1ff72] font-caveat font-normal grid grid-cols-1 sm:grid-cols-2 gap-10 sm:gap-16 md:gap-12 p-4 sm:p-6">
              <div className="flex flex-col items-center text-center space-y-3 sm:space-y-4">
                <h2 className="text-2xl sm:text-3xl md:text-5xl leading-tight">
                  Кетъринг и оборудване
                </h2>
                <figure className="mt-3 sm:mt-4">
                  <img
                    src="/images/main/19.svg"
                    alt="CEGE"
                    className="block mx-auto w-[160px] h-[160px] sm:w-[220px] sm:h-[220px] object-contain"
                  />
                </figure>
              </div>

              <div className="flex flex-col items-center text-center space-y-3 sm:space-y-4">
                <h2 className="text-2xl sm:text-3xl md:text-5xl leading-tight">
                  Брандирани подаръци
                </h2>
                <figure className="mt-3 sm:mt-4">
                  <img
                    src="/images/main/21.svg"
                    alt="CEGE"
                    className="block mx-auto w-[160px] h-[160px] sm:w-[220px] sm:h-[220px] object-contain"
                  />
                </figure>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Цитат */}
      <section className="mt-10 sm:mt-16 relative isolate z-[10]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-10 md:pb-20">
          <div className="grid place-items-stretch p-4 sm:p-6 md:p-10 rounded-3xl bg-[#f6f6f6] relative overflow-hidden">
            <img
              src="/images/main/43.svg"
              alt="Декор"
              className="pointer-events-none absolute z-[-10]
                left-1/2 top-[130%] -translate-x-1/2 -translate-y-1/2
                w-[600px] sm:w-[750px] md:w-[850px] h-auto object-contain opacity-70"
            />
            <p className="text-base sm:text-xl md:text-3xl text-[#075994] font-inter font-semibold text-center leading-relaxed">
              Всяка бизнес среща е{" "}
              <span className="text-[#f96e0c]">възможност</span> – да споделите знания, да представите идеи и да изградите нови партньорства. Успешното събитие не се измерва само в добре подредена програма, а в{" "}
              <span className="text-[#f96e0c]">
                начина, по който участниците го преживяват
              </span>
              .
            </p>
          </div>
        </div>
      </section>

      {/* Защо професионална организация */}
      <section className="py-6 relative z-[10]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="relative text-[#c1ff72] font-inter font-normal">
            <div className="grid grid-cols-1 md:grid-cols-2 items-start gap-6 sm:gap-8 md:gap-12">
              <div className="space-y-4 sm:space-y-6 md:pr-8 order-2 md:order-1">
                <h2 className="font-poppins font-bold text-2xl sm:text-3xl md:text-4xl pb-4 leading-snug">
                  Защо да избереш професионална организация?
                </h2>
                <p className="text-base sm:text-lg md:text-3xl leading-relaxed text-left">
                  Когато организацията е цялостна, всеки детайл работи за твоята
                  цел – от подбора на място и техническото обезпечаване, до
                  начина, по който гостите се чувстват ангажирани и вдъхновени.
                  Добре подготвената конференция или семинар създава среда за
                  фокус и продуктивност.
                  <br />
                  <br />
                  Независимо дали става дума за голяма конференция, специализиран
                  семинар или работна среща в по-малък формат, едно е сигурно –
                  вниманието към детайла и професионалната организация превръщат
                  събитието във възможност за развитие и нови хоризонти.
                </p>
              </div>

              <div className="justify-self-center md:justify-self-end self-start order-1 md:order-2">
                <div className="w-[260px] sm:w-[340px] md:w-[600px] aspect-square rounded-full border-4 border-[#c1ff72] grid place-items-center mt-6 sm:mt-10">
                  <figure className="justify-center p-4 sm:p-6">
                    <img
                      src="/images/main/17.svg"
                      alt="CEGE"
                      className="w-[85%] sm:w-[90%] h-auto object-contain"
                    />
                  </figure>
                </div>
              </div>
            </div>
          </div>

          <img
            src="/images/main/43.svg"
            alt="Декор"
            className="pointer-events-none absolute z-[-10]
              left-1/2 top-[100%] -translate-x-1/2 -translate-y-1/2
              w-[600px] sm:w-[750px] md:w-[850px] h-auto object-contain opacity-70"
          />
        </div>
      </section>

      {/* CTA */}
      <section className="px-4 sm:px-6">
        <div className="relative z-[20] mt-8 sm:mt-10 bg-white rounded-2xl text-center max-w-3xl mx-auto p-4 sm:p-6 md:p-8">
          <h2 className="text-lg sm:text-xl md:text-3xl font-inter font-bold mb-3 sm:mb-4 text-[#075994] leading-normal">
            Искате ли вашето събитие да бъде повече от формалност?
          </h2>
          <p className="text-base sm:text-lg md:text-2xl font-inter font-bold text-[#f96e0c] mb-6 sm:mb-8 max-w-2xl mx-auto leading-normal">
            Свържете се с нас и заедно ще създадем преживяване, което ще се
            помни.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              to="/zapitvane"
              className="bg-[#c1ff72] hover:bg-[#2f492f] text-[#075994] hover:text-[#c1ff72] px-5 sm:px-8 py-3 sm:py-4 rounded-lg text-base sm:text-lg font-poppins font-semibold transition-all duration-300 transform hover:scale-105 shadow-lg"
            >
              Кликни тук, за да направиш запитване
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Conferences;