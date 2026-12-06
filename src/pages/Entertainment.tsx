import React from "react";
import { Link } from "react-router-dom";
import { Helmet } from "react-helmet-async";

const Entertainment = () => {
  return (
    <div className="min-h-screen bg-[#075994] pb-10">
      <Helmet>
        <title>Развлекателни тиймбилдинги и активности | Events Z Vision</title>
        <meta
          name="description"
          content="От куиз вечери и лов на съкровища до кулинарни битки и спортни формати — създаваме енергични тиймбилдинг преживявания, които вдъхновяват, разтоварват и сближават екипите. Изпълняваме всичко до последния детайл."
        />
      </Helmet>

      <h1 className="sr-only">Забавни тиймбилдинги за енергия и сплотеност</h1>

      <section className="relative bg-cover bg-center overflow-hidden h-full py-10 sm:py-14 md:py-20 lg:py-24 isolate">
        <div
          aria-hidden="true"
          className="absolute inset-0 left-[-8px] right-[-8px] bg-cover bg-center -z-10 pointer-events-none"
          style={{ backgroundImage: "url('/images/main/B17.svg')" }}
        />
        <div className="relative z-10 mx-auto px-4 sm:px-6 lg:px-8 pt-28 md:pt-44 pb-10 md:pb-16">
          <h2 className="text-3xl sm:text-4xl md:text-6xl font-poppins font-semibold text-[#c1ff72] text-center mt-0 md:mt-20">
            Развлекателни <span className="text-white">тиймбилдинги</span>
          </h2>
          <p className="text-base sm:text-lg md:text-3xl font-playfair font-semibold text-[#c1ff72] text-center mt-10 sm:mt-16 md:mt-56 max-w-5xl md:max-w-7xl lg:max-w-[90rem] mx-auto leading-relaxed">
            <span className="text-white">Развлекателните тиймбилдинги</span> съчетават
            <span className="text-white"> забавление и сплотяване</span> – защото най-силните екипи се изграждат чрез споделени емоции и позитивни преживявания. Те са подходящи за компании, които искат
            <span className="text-white"> да укрепят взаимоотношенията между хората си</span>, да подобрят атмосферата в офиса и да създадат незабравими спомени.
          </p>
        </div>
      </section>

      <section className="max-w-7xl mx-auto mt-10 md:mt-16">
        <div className="mx-auto text-base sm:text-lg md:text-3xl text-[#c1ff72] font-montserrat font-normal pb-10 md:pb-20">
          <h2 className="text-center leading-snug px-4 sm:px-8 md:px-10">
            В Events Z Vision предлагаме широка гама от развлекателни тиймбилдинг активности — авторски игри и предизвикателства на открито и закрито, кулинарни, спортни и парти активности, с които вашият екип ще изживее незабравими и стойностни споделени моменти!
          </h2>
        </div>

        {/* ред 1 */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8 md:min-h-[420px]">
          <div className="relative w-[260px] sm:w-[300px] md:w-[400px] lg:w-[500px] xl:w-[620px] h-[200px] sm:h-[260px] md:h-[200px] justify-self-center md:justify-self-start mt-4 md:mt-10">
            <div className="absolute inset-0 translate-x-2 translate-y-2 rounded-3xl border-4 border-[#c1ff72] bg-white" />
            <div className="relative h-full rounded-3xl border-4 border-white bg-[#c1f772] grid place-items-center px-3 text-center">
              <h3 className="text-xl sm:text-2xl md:text-[2rem] font-montserrat font-bold text-[#2f492f]">
                Авторски тиймбилдинг<br />активности на открито и закрито
              </h3>
            </div>
          </div>

          <div className="md:col-start-2 md:row-start-2 h-full flex items-center justify-center md:justify-end md:-mt-16 lg:-mt-20">
            <img
              src="/images/main/24.svg"
              alt="Корпоративни събития"
              className="w-60 sm:w-72 md:w-[26rem] lg:w-[40rem] rounded-xl"
            />
          </div>

          <div className="md:col-end-2 md:justify-self-start">
            <p className="font-inter font-normal text-[#c1ff72] text-base sm:text-lg md:text-3xl leading-relaxed mt-6 md:mt-8 max-w-[46ch] text-left px-4 sm:px-8 md:px-10">
              Специално разработени формати, които комбинират игри, креативни предизвикателства и активности, вдъхновени от спецификата на екипа. Подходящи са както за малки групи, така и за големи компании.
            </p>
          </div>
        </div>
      </section>

      {/* Куизове */}
      <section className="max-w-7xl mx-auto mt-10 md:mt-16">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8 md:min-h-[420px]">
          <div className="relative w-[260px] sm:w-[300px] md:w-[400px] lg:w-[500px] xl:w-[620px] h-[200px] sm:h-[260px] md:h-[200px] justify-self-center md:justify-self-start translate-y-8 md:col-start-2 md:row-end-1 mt-4 md:mt-10">
            <div className="absolute inset-0 translate-x-2 translate-y-2 rounded-3xl border-4 border-[#c1ff72] bg-white" />
            <div className="relative h-full rounded-3xl border-4 border-white bg-[#c1f772] grid place-items-center text-center">
              <h3 className="text-xl sm:text-2xl md:text-[2rem] font-montserrat font-bold text-[#2f492f]">
                Куизове
              </h3>
            </div>
          </div>

          <div className="md:col-start-1 md:row-start-2 flex items-center justify-center md:justify-end mt-6 md:-mt-16 lg:-mt-20">
            <img
              src="/images/main/25.svg"
              alt="Корпоративни събития"
              className="w-60 sm:w-72 md:w-[26rem] lg:w-[40rem] rounded-xl"
            />
          </div>

          <div className="md:col-end-3 md:row-start-2 md:justify-self-start">
            <p className="font-inter font-normal text-[#c1ff72] text-base sm:text-lg md:text-3xl leading-relaxed mt-6 md:mt-8 px-4 sm:px-8 md:px-10 max-w-[46ch] text-left">
              Леки и интелигентни формати, които развиват бързата мисъл и сплотяват екипа чрез съревнование и смях. Темите могат да бъдат както предложени от нас, така и разработени по ваши желание.
            </p>
          </div>
        </div>
      </section>

      {/* Кулинарни */}
      <section className="max-w-7xl mx-auto mt-10 md:mt-16">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8 md:min-h-[420px]">
          <div className="relative w-[260px] sm:w-[300px] md:w-[400px] lg:w-[500px] xl:w-[620px] h-[200px] sm:h-[260px] md:h-[200px] justify-self-center md:justify-self-start mt-4 md:mt-10">
            <div className="absolute inset-0 translate-x-2 translate-y-2 rounded-3xl border-4 border-[#c1ff72] bg-white" />
            <div className="relative h-full rounded-3xl border-4 border-white bg-[#c1f772] grid place-items-center text-center">
              <h3 className="text-xl sm:text-2xl md:text-[2rem] font-montserrat font-bold text-[#2f492f]">
                Кулинарни
              </h3>
            </div>
          </div>

          <div className="md:col-start-2 md:row-start-2 flex items-center justify-center md:justify-end md:-mt-16 lg:-mt-20">
            <img
              src="/images/main/26.svg"
              alt="Корпоративни събития"
              className="w-60 sm:w-72 md:w-[26rem] lg:w-[40rem] rounded-xl"
            />
          </div>

          <div className="md:col-end-2 md:justify-self-start">
            <p className="font-inter font-normal text-[#c1ff72] text-base sm:text-lg md:text-3xl leading-relaxed mt-6 md:mt-8 px-4 sm:px-8 md:px-10 max-w-[46ch] text-left">
              Готвенето заедно е едно от най-естествените средства за изграждане на екип. Кулинарните програми насърчават креативност, сътрудничество и чувство за общо постижение.
            </p>
          </div>
        </div>
      </section>

      {/* Спортни */}
      <section className="max-w-7xl mx-auto mt-10 md:mt-16">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8 md:min-h-[420px]">
          <div className="relative w-[260px] sm:w-[300px] md:w-[400px] lg:w-[500px] xl:w-[620px] h-[200px] sm:h-[260px] md:h-[200px] justify-self-center md:justify-self-start translate-y-8 md:col-start-2 md:row-end-1 mt-4 md:mt-10">
            <div className="absolute inset-0 translate-x-2 translate-y-2 rounded-3xl border-4 border-[#c1ff72] bg-white" />
            <div className="relative h-full rounded-3xl border-4 border-white bg-[#c1f772] grid place-items-center text-center">
              <h3 className="text-xl sm:text-2xl md:text-[2rem] font-montserrat font-bold text-[#2f492f]">
                Спортни
              </h3>
            </div>
          </div>

          <div className="md:col-start-1 md:row-start-2 flex items-center justify-center md:justify-end mt-6 md:-mt-16 lg:-mt-20">
            <img
              src="/images/main/27.svg"
              alt="Корпоративни събития"
              className="w-60 sm:w-72 md:w-[26rem] lg:w-[40rem] rounded-xl"
            />
          </div>

          <div className="md:col-end-3 md:row-start-2 md:justify-self-start">
            <p className="font-inter font-normal text-[#c1ff72] text-base sm:text-lg md:text-3xl leading-relaxed mt-6 md:mt-8 px-4 sm:px-8 md:px-10 max-w-[46ch] text-left">
              Динамични активности, които развиват екипния дух чрез движение, спортни игри и състезателни предизвикателства. Подходящи са за компании, които искат да мотивират служителите си и да насърчат здравословен начин на живот.
            </p>
          </div>
        </div>
      </section>

      {/* Парти */}
      <section className="max-w-7xl mx-auto mt-10 md:mt-16">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8 md:min-h-[420px]">
          <div className="relative w-[260px] sm:w-[300px] md:w-[400px] lg:w-[500px] xl:w-[620px] h-[200px] sm:h-[260px] md:h-[200px] justify-self-center md:justify-self-start mt-4 md:mt-10">
            <div className="absolute inset-0 translate-x-2 translate-y-2 rounded-3xl border-4 border-[#c1ff72] bg-white" />
            <div className="relative h-full rounded-3xl border-4 border-white bg-[#c1f772] grid place-items-center text-center">
              <h3 className="text-xl sm:text-2xl md:text-[2rem] font-montserrat font-bold text-[#2f492f]">
                Парти тиймбилдинги
              </h3>
            </div>
          </div>

          <div className="md:col-start-2 md:row-start-2 flex items-center justify-center md:justify-end md:-mt-16 lg:-mt-20">
            <img
              src="/images/main/28.svg"
              alt="Корпоративни събития"
              className="w-60 sm:w-72 md:w-[26rem] lg:w-[40rem] rounded-xl"
            />
          </div>

          <div className="md:col-end-2 md:justify-self-start">
            <p className="font-inter font-normal text-[#c1ff72] text-base sm:text-lg md:text-3xl leading-relaxed mt-6 md:mt-8 px-4 sm:px-8 md:px-10 max-w-[46ch] text-left">
              За компаниите и екипите, които искат да отпразнуват постижения или просто да създадат добро настроение, парти форматите съчетават музика, танци и непринудено забавление. Този тип тиймбилдинг създава връзки чрез радостта от споделеното време.
            </p>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-10 sm:py-14 md:py-16 bg-[#075994]">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center p-6 sm:p-10 rounded-3xl bg-[#f6f6f6] relative z-[10]">
            <h2 className="text-base sm:text-xl md:text-3xl font-inter font-semibold text-[#075994] mb-4 leading-relaxed">
              Ако планирате да осъществите развлекателен тиймбилдинг с екипа си —{" "}
              <span className="text-[#f96e0c]">
                доверете ни се! Заедно можем да създадем идеалния формат за вашия екип!
              </span>
            </h2>
            <div className="mt-6 sm:mt-8">
              <Link
                to="/zapitvane"
                className="w-full bg-[#c1ff72] hover:bg-[#2f492f] text-[#075994] hover:text-[#c1ff72] px-6 sm:px-8 py-3 sm:py-4 rounded-lg text-base sm:text-lg font-poppins font-bold transition-all duration-300 transform hover:scale-105 shadow-lg text-center block"
              >
                Кликни тук, за да направиш запитване
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Entertainment;