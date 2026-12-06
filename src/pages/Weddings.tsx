import React from "react";
import { Link } from "react-router-dom";
import { Helmet } from "react-helmet-async";

const Weddings = () => {
  return (
    <div className="min-h-screen bg-[#3b84b6] pb-10">
      <Helmet>
        <title>
          Организация на сватби и бутикови церемонии | Events Z Vision
        </title>
        <meta
          name="description"
          content="Планираме и реализираме сватби с индивидуален почерк – от концепцията и декора до координацията в деня. Всяка сватба е история, която разказваме с вкус, емоция и безупречно изпълнение."
        />
      </Helmet>

      <h1 className="sr-only">Сватби с характер, класа и душа</h1>

      {/* HERO */}
      <section className="relative bg-cover bg-center overflow-hidden h-full py-16 md:py-24 isolate">
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-cover bg-center -z-10 pointer-events-none"
          style={{ backgroundImage: "url('/images/main/B21.svg')" }}
        />
        <div className="relative z-10 mx-auto px-4 sm:px-6 lg:px-8 pt-24 md:pt-40 pb-12 md:pb-20">
          <h2 className="text-4xl md:text-6xl font-poppins font-semibold text-[#ebee68] text-center mb-12 md:mb-32 leading-tight">
            Организация на <span className="text-white">сватби</span>
          </h2>

          <div className="mx-auto max-w-[600px] w-[90%] md:w-[600px] backdrop-blur-md aspect-square rounded-full border-4 border-[#ebee68] grid place-items-center p-6 md:p-10">
            <p className="text-lg md:text-2xl font-inter font-normal text-[#ebee68] text-center leading-relaxed">
              <span className="text-white">Сватбата</span> е един от най-специалните
              дни в живота – момент, който остава завинаги в спомените. За да бъде
              всичко така, както сте мечтали, е нужно не само вдъхновение, но и{" "}
              <span className="text-white">професионална организация</span>, която
              да се погрижи за всеки детайл.
            </p>
          </div>
        </div>
      </section>

      {/* УСЛУГИ */}
      <section className="py-10 relative z-[10]">
        <div className="mx-auto px-4 sm:px-6 lg:px-8 max-w-7xl">
          <div className="relative text-[#ebee68] font-inter font-normal">
            <div className="grid grid-cols-1 md:grid-cols-2 items-start gap-10 md:gap-16">
              <div className="space-y-6 md:pr-10 text-center md:text-left">
                <h2 className="font-poppins font-bold text-3xl md:text-4xl pb-2">
                  Нашите услуги
                </h2>
                <ul className="list-disc pl-5 space-y-4 text-white text-lg md:text-2xl leading-relaxed font-inter marker:text-[#ebee68]">
                  <li>
                    <span className="font-bold text-[#ebee68]">
                      Сватбен планер
                    </span>{" "}
                    – цялостно планиране на сватбата, график, консултации и подбор
                    на доставчици.
                  </li>
                  <li>
                    <span className="font-bold text-[#ebee68]">
                      Сватбен координатор
                    </span>{" "}
                    – следим за безупречно протичане и решаваме всяка ситуация.
                  </li>
                  <li>
                    <span className="font-bold text-[#ebee68]">
                      Декорация и флорални аранжировки
                    </span>{" "}
                    – от класически елегантни до модерни визии.
                  </li>
                  <li>
                    <span className="font-bold text-[#ebee68]">
                      Кетъринг и сладкарство
                    </span>{" "}
                    – менюта и десерти според вашия стил.
                  </li>
                  <li>
                    <span className="font-bold text-[#ebee68]">
                      Музика и шоу програми
                    </span>{" "}
                    – диджеи, музиканти и артисти.
                  </li>
                  <li>
                    <span className="font-bold text-[#ebee68]">
                      Водещи и аниматори
                    </span>{" "}
                    – настроение и ритъм през цялото събитие.
                  </li>
                  <li>
                    <span className="font-bold text-[#ebee68]">
                      Фотография и видеозаснемане
                    </span>{" "}
                    – професионално уловени моменти.
                  </li>
                  <li>
                    <span className="font-bold text-[#ebee68]">
                      Локации и логистика
                    </span>{" "}
                    – избор на зала, настаняване и транспорт.
                  </li>
                  <li>
                    <span className="font-bold text-[#ebee68]">
                      Моминско и ергенско парти
                    </span>
                  </li>
                </ul>
              </div>

              <div className="justify-self-center md:justify-self-end self-start">
                <div className="w-[260px] sm:w-[400px] md:w-[600px] aspect-square rounded-full border-4 border-[#ebee68] grid place-items-center pb-6 pl-6 md:pl-10 md:mt-32">
                  <figure className="mt-6 md:mt-10 justify-center">
                    <img
                      src="/images/main/48.svg"
                      alt="Wedding planning"
                      className="w-[90%] h-auto object-contain"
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
               left-1/2 top-[50%] -translate-x-1/2 -translate-y-1/2
               w-[500px] md:w-[850px] h-auto object-contain opacity-70"
          />
        </div>
      </section>

      {/* НАШИЯТ ПОДХОД */}
      <section className="mt-16 mb-10 relative isolate">
        <img
          src="/images/main/43.svg"
          alt="Декор"
          className="pointer-events-none absolute z-[-10]
             left-[40%] top-2/3 -translate-x-1/2 -translate-y-1/2
             w-[500px] md:w-[750px] h-auto object-contain opacity-70"
        />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row items-center md:items-center text-center md:text-left gap-10 md:gap-16">
            <div className="order-1 md:order-2 max-w-2xl mx-auto md:pl-16">
              <h2 className="font-poppins font-bold text-3xl md:text-4xl text-[#ebee68] mb-4">
                Нашият подход
              </h2>
              <p className="font-inter text-lg md:text-2xl text-[#ebee68] leading-relaxed">
                Всяко събитие започва с разговор – за вашите мечти, идеи и
                очаквания. Изслушваме ви внимателно и превръщаме желанията ви в
                концепция. След това поемаме организацията – от локацията и
                декорацията до видеозаснемането. Комбинираме креативност и
                прецизност, за да бъде събитието уникално като вашата история.
              </p>
            </div>

            <div className="order-2 md:order-1 w-[260px] sm:w-[400px] md:w-[600px] aspect-square rounded-full border-4 border-[#ebee68] grid place-items-center pb-6 pl-6 md:pl-10">
              <figure className="mt-6 md:mt-10 justify-center">
                <img
                  src="/images/main/49.svg"
                  alt="Подход"
                  className="w-[90%] h-auto object-contain"
                />
              </figure>
            </div>
          </div>
        </div>
      </section>

      {/* ЧАСТИЧНА ОРГАНИЗАЦИЯ */}
      <section className="py-10 relative z-[10]">
        <div className="mx-auto px-4 sm:px-6 lg:px-8 max-w-7xl">
          <div className="relative text-[#ebee68] font-inter font-normal">
            <div className="grid grid-cols-1 md:grid-cols-2 items-start gap-10 md:gap-16">
              <div className="space-y-6 md:pr-10 text-center md:text-left">
                <h2 className="font-poppins font-bold text-3xl md:text-4xl pb-2">
                  Възможност за частична организация
                </h2>
                <p className="text-lg md:text-2xl leading-relaxed text-[#ebee68]">
                  Не всяка двойка има нужда от цялостна организация – понякога
                  младоженците искат да участват активно. Ние предлагаме частична
                  организация, при която поемаме определени елементи, докато вие
                  запазвате контрол върху останалото. Така получавате гъвкавост и
                  спокойствие, а ключовите детайли са в ръцете на
                  професионалисти.
                </p>
              </div>

              <div className="justify-self-center md:justify-self-end self-start">
                <div className="w-[260px] sm:w-[400px] md:w-[600px] aspect-square rounded-full border-4 border-[#ebee68] grid place-items-center pb-6 pl-6 md:pl-10 mt-[22px]">
                  <figure className="mt-6 md:mt-10 justify-center">
                    <img
                      src="/images/main/50.svg"
                      alt="Частична организация"
                      className="w-[90%] h-auto object-contain"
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
               left-1/2 top-[70%] -translate-x-1/2 -translate-y-1/2
               w-[500px] md:w-[850px] h-auto object-contain opacity-70"
          />
        </div>
      </section>

      {/* CTA */}
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="relative z-[20] mt-6 bg-white rounded-2xl p-5 sm:p-6 text-center shadow-xl">
          <p className="text-lg md:text-2xl font-inter font-bold text-[#075994] mb-5 max-w-2xl mx-auto leading-relaxed">
            Вашата сватба е вашата история.{" "}
            <span className="text-[#f96e0c]">
              Нека я разкажем заедно
            </span>{" "}
            – с любов, елегантност и внимание към всеки детайл!
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              to="/zapitvane"
              className="bg-[#ebee68] hover:bg-[#afb230] text-[#075994] hover:text-[#ebee68] px-6 py-3 md:px-8 md:py-4 rounded-lg text-base md:text-lg font-poppins font-semibold transition-all duration-300 transform hover:scale-105 shadow-lg"
            >
              Кликни тук, за да направиш запитване
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Weddings;