import React from "react";
import { Link } from "react-router-dom";
import { Helmet } from "react-helmet-async";

const Training = () => {
  return (
    <div className="min-h-screen bg-[#075994] pb-10">
      <Helmet>
        <title>Корпоративни обучения и тренинги | Events Z Vision</title>
        <meta
          name="description"
          content="Разработваме обучения, които развиват екипа – от лидерство и комуникация до креативно мислене и емоционална интелигентност. Всеки модул е практичен, измерим и съобразен с културата на компанията."
        />
      </Helmet>

      <h1 className="sr-only">Корпоративни обучения с реален ефект</h1>

      <section className="relative bg-cover bg-center overflow-hidden h-full py-10 sm:py-14 md:py-20 lg:py-24 isolate">
        <div
          aria-hidden="true"
          className="absolute inset-0 left-[-8px] right-[-8px] bg-cover bg-center -z-10 pointer-events-none"
          style={{ backgroundImage: "url('/images/main/B16.svg')" }}
        />
        <div className="relative z-10 mx-auto px-4 sm:px-6 lg:px-8 pt-28 md:pt-44 pb-10 md:pb-16">
          <h2 className="text-3xl sm:text-4xl md:text-6xl font-poppins font-semibold text-[#c1ff72] text-center mt-6 md:mt-20">
            Обучителни <span className="text-white">тиймбилдинги</span>
          </h2>
          <p className="text-base sm:text-lg md:text-4xl font-playfair font-semibold text-[#c1ff72] text-center mt-10 sm:mt-16 md:mt-56 max-w-5xl md:max-w-7xl lg:max-w-[90rem] mx-auto leading-relaxed">
            Фокусът при <span className="text-white">обучителните тиймбилдинги</span> е върху придобиването на
            <span className="text-white"> реални и практически приложими знания и умения</span> от служителите, които правят работата по-ефективна и отношенията в екипа по-силни
          </p>
        </div>
      </section>

      {/* Секция 1 */}
      <section className="max-w-7xl mx-auto mt-10 md:mt-16">
        <div className="grid grid-cols-1 md:grid-cols-2 items-start">
          <div className="relative w-[260px] sm:w-[300px] md:w-[400px] lg:w-[700px] xl:w-[900px] h-[100px] sm:h-[200px] md:h-[160px] justify-self-center md:justify-self-start mt-4 md:mt-10">
            <div className="absolute inset-0 translate-x-2 translate-y-2 rounded-3xl border-4 border-[#c1ff72] bg-white"></div>
            <div className="relative h-full rounded-3xl border-4 border-white bg-[#c1f772] grid place-items-center">
              <h3 className="text-xl sm:text-2xl md:text-[2rem] font-montserrat font-bold text-[#2f492f] text-center">
                Работа в екип
              </h3>
            </div>
          </div>

          <div className="flex justify-self-center md:justify-self-end mt-6 md:mt-0">
            <img
              src="/images/main/23.svg"
              alt="Корпоративни събития"
              className="w-52 sm:w-64 md:w-96 lg:w-[20rem] h-auto"
            />
          </div>

          <div className="md:col-span-2">
            <p className="font-inter font-normal text-[#c1ff72] text-base sm:text-lg md:text-3xl text-left leading-relaxed mt-8 px-4 sm:px-8 md:px-10 max-w-[64ch] mx-auto">
              Обучителните тиймбилдинги, посветени на работата в екип, са насочени към изграждане на доверие,
              ефективна комуникация и усещане за обща цел. Участниците преминават през различни активности,
              които ги учат да комбинират силните си страни, да се подкрепят в предизвикателни ситуации и
              да се справят заедно с проблеми. Подходящи са за екипи с нови служители или за такива, които
              преминават през период на промяна и се нуждаят от повече синхрон. Това е правилният избор за
              компании в процес на разрастване или след преструктуриране, когато връзките между хората са ключови за успеха.
            </p>
          </div>
        </div>
      </section>

      {/* Секция 2 */}
      <section className="max-w-7xl mx-auto mt-10 md:mt-16 pb-14 md:pb-20">
        <div className="grid grid-cols-1 md:grid-cols-2 items-start">
          <div className="relative w-[260px] sm:w-[300px] md:w-[400px] lg:w-[700px] xl:w-[900px] h-[160px] sm:h-[240px] md:h-[160px] md:translate-y-34 lg:translate-y-44 md:col-start-2 md:col-end-3 justify-self-center md:justify-self-end mt-4 md:mt-10">
            <div className="absolute inset-0 translate-x-2 translate-y-2 rounded-3xl border-4 border-[#c1ff72] bg-white"></div>
            <div className="relative h-full rounded-3xl border-4 border-white bg-[#c1f772] grid place-items-center px-3">
              <h3 className="text-xl sm:text-2xl md:text-[2rem] text-center font-montserrat font-bold text-[#2f492f] leading-snug">
                Развитие на работните <br />личностни умения
              </h3>
            </div>
          </div>

          <div className="flex justify-self-center md:justify-self-start mt-6 md:mt-0">
            <img
              src="/images/main/2.svg"
              alt="Корпоративни събития"
              className="w-52 sm:w-64 md:w-96 lg:w-[20rem] h-auto"
            />
          </div>

          <div className="md:col-span-2">
            <p className="font-inter font-normal text-[#c1ff72] text-base sm:text-lg md:text-3xl text-left leading-relaxed mt-8 px-4 sm:px-8 md:px-10 max-w-[64ch] mx-auto">
              Фокусът тук е върху индивидуалното развитие, което води до по-ефективни и уверени екипи. Програмата обхваща теми като емоционална интелигентност, управление на стреса, адаптивност и умения за решаване на конфликти. Участниците се учат как да бъдат по-гъвкави, да изразяват себе си уверено и да намират решения дори в напрегнати ситуации. Този тип тиймбилдинг е подходящ за компании от всякакъв мащаб, които искат да подкрепят устойчивото развитие на своите служители и да изградят култура на личностно и професионално израстване.
            </p>
          </div>
        </div>
      </section>

      {/* Секция 3 */}
      <section className="max-w-7xl mx-auto mt-10 md:mt-16">
        <div className="grid grid-cols-1 md:grid-cols-2 items-start">
          <div className="relative w-[260px] sm:w-[315px] md:w-[400px] lg:w-[700px] xl:w-[900px] h-[100px] sm:h-[200px] md:h-[160px] justify-self-center md:justify-self-start mt-4 md:mt-10">
            <div className="absolute inset-0 translate-x-2 translate-y-2 rounded-3xl border-4 border-[#c1ff72] bg-white"></div>
            <div className="relative h-full rounded-3xl border-4 border-white bg-[#c1f772] grid place-items-center px-3">
              <h3 className="text-xl sm:text-2xl md:text-[2rem] font-montserrat font-bold text-[#2f492f] text-center">
                Организационни умения
              </h3>
            </div>
          </div>

          <div className="flex justify-self-center md:justify-self-end mt-6 md:mt-0">
            <img
              src="/images/main/1.svg"
              alt="Корпоративни събития"
              className="w-52 sm:w-64 md:w-96 lg:w-[20rem] h-auto"
            />
          </div>

          <div className="md:col-span-2">
            <p className="font-inter font-normal text-[#c1ff72] text-base sm:text-lg md:text-3xl text-left leading-relaxed mt-8 px-4 sm:px-8 md:px-10 max-w-[64ch] mx-auto">
              Този вид тиймбилдинг развива стратегическо мислене, умения за планиране и ефективно разпределяне на задачите. Чрез практическо обучение участниците се учат как да управляват времето си, да приоритизират и да работят организирано дори под напрежение. Програмата е особено полезна за екипи, които работят по сложни проекти или имат кратки срокове за изпълнение. Подходящ е за фирми, които се разширяват на нови пазари, въвеждат нови процеси или искат да развият лидерски потенциал в служителите си.
            </p>
          </div>
        </div>
      </section>

      {/* Секция 4 */}
      <section className="max-w-7xl mx-auto mt-10 md:mt-16 pb-14 md:pb-20">
        <div className="grid grid-cols-1 md:grid-cols-2 items-start">
          <div className="relative w-[260px] sm:w-[300px] md:w-[400px] lg:w-[700px] xl:w-[900px] h-[180px] sm:h-[240px] md:h-[160px] md:translate-y-34 lg:translate-y-44 md:col-start-2 md:col-end-3 justify-self-center md:justify-self-end mt-4 md:mt-10">
            <div className="absolute inset-0 translate-x-2 translate-y-2 rounded-3xl border-4 border-[#c1ff72] bg-white"></div>
            <div className="relative h-full rounded-3xl border-4 border-white bg-[#c1f772] grid place-items-center px-3">
              <h3 className="text-xl sm:text-2xl md:text-[2rem] text-center font-montserrat font-bold text-[#2f492f] leading-snug">
                Изграждане на <br />фирмени ценности
              </h3>
            </div>
          </div>

          <div className="flex justify-self-center md:justify-self-start mt-6 md:mt-0">
            <img
              src="/images/main/7.svg"
              alt="Корпоративни събития"
              className="w-52 sm:w-64 md:w-96 lg:w-[20rem] h-auto"
            />
          </div>

          <div className="md:col-span-2">
            <p className="font-inter font-normal text-[#c1ff72] text-base sm:text-lg md:text-3xl text-left leading-relaxed mt-8 px-4 sm:px-8 md:px-10 max-w-[64ch] mx-auto">
              Тиймбилдингите, посветени на фирмените ценности, имат за цел да изградят усещане за принадлежност и да затвърдят културата на компанията. Чрез carefully подбрани активности служителите не само научават повече за ценностите на организацията, но и ги преживяват в действие – като споделена отговорност, етика, иновация или устойчивост. Този формат е изключително подходящ за компании, които преминават през ребрандинг, въвеждане на нова визия или обединяване на отдели и екипи. В резултат се създава по-силна връзка между хората и ясно усещане, че работят за една обща цел.
            </p>
          </div>
        </div>
      </section>

      {/* Секция 5 */}
      <section className="max-w-7xl mx-auto mt-10 md:mt-16 pb-14 md:pb-20">
        <div className="grid grid-cols-1 md:grid-cols-2 items-start">
          <div className="relative w-[260px] sm:w-[300px] md:w-[400px] lg:w-[700px] xl:w-[900px] h-[200px] sm:h-[260px] md:h-[160px] justify-self-center md:justify-self-start mt-4 md:mt-10">
            <div className="absolute inset-0 translate-x-2 translate-y-2 rounded-3xl border-4 border-[#c1ff72] bg-white"></div>
            <div className="relative h-full rounded-3xl border-4 border-white bg-[#c1f772] grid place-items-center px-3">
              <h3 className="text-xl sm:text-2xl md:text-[2rem] text-center font-montserrat font-bold text-[#2f492f] leading-snug">
                Тематични (според естеството <br />на работа на фирмата-клиент)
              </h3>
            </div>
          </div>

          <div className="flex justify-self-center md:justify-self-end mt-6 md:mt-0">
            <img
              src="/images/main/3.svg"
              alt="Корпоративни събития"
              className="w-52 sm:w-64 md:w-96 lg:w-[20rem] h-auto"
            />
          </div>

          <div className="md:col-span-2">
            <p className="font-inter font-normal text-[#c1ff72] text-base sm:text-lg md:text-3xl text-left leading-relaxed mt-8 px-4 sm:px-8 md:px-10 max-w-[64ch] mx-auto">
              Тематичните формати превръщат обучението в преживяване с конкретна цел и атмосфера. Те могат да бъдат свързани с иновации, устойчивост, креативност, спорт или друга тема, която резонира с екипа и визията на компанията. Всяко събитие се изработва индивидуално и се адаптира към специфичните нужди и цели на бизнеса. Подходящи са както за стартиращи организации, които искат да изградят идентичност, така и за утвърдени компании, които търсят свеж и различен начин да мотивират хората си. Резултатът е преживяване, което съчетава обучение, емоция и запомняща се история.
            </p>
          </div>
        </div>
      </section>

      {/* Call to Action */}
      <section className="py-10 sm:py-14 md:py-16 bg-[#075994]">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center p-6 sm:p-10 rounded-3xl bg-[#f6f6f6] relative z-[10]">
            <h2 className="text-lg sm:text-xl md:text-3xl font-inter font-semibold text-[#075994] mb-4">
              Ако планирате да осъществите обучителен тиймбилдинг с екипа или колегите си –{" "}
              <span className="text-[#f96e0c]">
                доверете ни се! Заедно можем да създадем идеалния обучителен тиймбилдинг!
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

export default Training;