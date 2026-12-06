import React from "react";
import { Link } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { ArrowRight, CheckCircle } from "lucide-react";

const ZExperience = () => {
  return (
    <div className="min-h-screen bg-gradient-to-r from-[#000000] via-[#3533cd] to-[#075994] pb-10">
      <Helmet>
        <title>Z Experience събития | Преживявания отвъд стандартното</title>
        <meta
          name="description"
          content="Z Experience е нашият почерк – нестандартни и авторски формати, които съчетават технологии с изкуство, бизнес ценности с принадлежност и преживявания с въздействие. От рисуване с горещ шоколад до продуктови и рекламни събития, и други формати, които създават стойност."
        />
      </Helmet>

      <h1 className="sr-only">
        Z Experience – преживявания, които се усещат
      </h1>
      {/* СЕКЦИЯ 1: HERO (ДЕКСТОП БЕТОН) */}
      <section className="relative bg-cover bg-center overflow-hidden h-full py-10 md:py-20 lg:py-24 overflow-hidden isolate">
        <div
          aria-hidden="true"
          className="absolute inset-0 left-[-8px] right-[-8px] bg-cover bg-center -z-10 pointer-events-none"
          style={{ backgroundImage: "url('/images/main/B22.svg')" }}
        />
        {/* pt-44 -> pt-24 md:pt-44 | pb-16 -> pb-10 md:pb-16 */}
        <div className="relative z-10 mx-auto px-4 sm:px-6 lg:px-8 pt-24 md:pt-44 pb-10 md:pb-16">
          {/* text-5xl -> text-4xl | md:text-6xl Е БЕТОН */}
          <h2 className="text-4xl md:text-6xl font-poppins font-semibold text-[#30e8b0] text-center md:mt-20">
            Z Experience <span className="text-white">събития</span>
          </h2>
          {/* Корекция: Адаптирано отстояние за мобилен */}
          {/* text-3xl -> text-xl | md:text-4xl Е БЕТОН */}
          {/* mt-16 -> mt-10 | md:mt-56 Е БЕТОН */}
          {/* leading-relaxed -> leading-normal md:leading-relaxed */}
          <p className="text-xl md:text-4xl font-playfair font-semibold text-[#30e8b0] text-center mt-10 md:mt-56 max-w-6xl md:max-w-7xl lg:max-w-[90rem] mx-auto leading-normal md:leading-relaxed">
            Z Experience е нашата{" "}
            <span className="text-white">най-смела и креативна категория</span> –
            пространство, в което стандартните формати отстъпват място на
            нестандартни идеи и смели концепции. Това са{" "}
            <span className="text-white">събития</span>, които не просто се
            случват, а се преживяват. Те ангажират всички сетива – зрение, слух,
            вкус, усещане – и{" "}
            <span className="text-white">
              превръщат един момент в многопластова история
            </span>
            , която остава завинаги в спомените.
          </p>
        </div>
      </section>

      {/* СЕКЦИЯ 2: КАРТИ (ДЕКСТОП БЕТОН) */}
      {/* mt-16 -> mt-10 md:mt-16 */}
      <section className="mt-10 md:mt-16">
        <div className="max-w-[90rem] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-y-20 gap-x-10 md:gap-x-16 lg:gap-x-24 xl:gap-x-28 place-items-stretch">
            {/* Карта 1: Авторски Z Experience събития (ШАБЛОН) */}
            <div className="relative w-full z-20 mb-20">
              {/* КОРЕКЦИЯ: -bottom-4 -right-6 -> bottom-0 right-0 md:-bottom-4 md:-right-6 */}
              <div
                aria-hidden="true"
                className="absolute bottom-0 right-0 md:-bottom-4 md:-right-6 w-full h-full rounded-3xl border-4 border-[#30e8b0] bg-[#6e67b4] shadow-[0_8px_24px_rgba(0,0,0,0.25)] -z-10"
              />
              <div className="relative bg-[#30e8b0] rounded-3xl shadow-xl text-center overflow-hidden px-8 pt-10 pb-56 md:pb-64 min-h-[500px] flex flex-col">
                <h3 className="text-2xl md:text-[2rem] font-montserrat font-bold text-[#075994] mb-[20px]">
                  Авторски Z Experience събития
                </h3>
                <p className="text-lg md:text-2xl font-inter font-normal text-[#075994] leading-relaxed mb-[32px] max-w-[34ch] md:max-w-none mx-auto flex-grow">
                  {" "}
                  Преоткрий себе си и{" "}
                  <span className="font-bold">новото значение</span> на думите{" "}
                  <span className="font-bold">“свободно време”!</span>
                </p>
                <Link
                  to={"/z-experience/avtorski"}
                  className="mt-auto" // Бутонът е винаги най-отдолу
                >
                  <h3 className="inline-flex items-center text-xl font-playfair font-semibold text-[#075994] hover:text-[#6e67b4] mt-5">
                    Вижте още <ArrowRight className="ml-2 h-5 w-5" />
                  </h3>
                </Link>
                <img
                  src="/images/main/8.svg"
                  alt="Корпоративни събития"
                  className="absolute bottom-0 left-1/2 -translate-x-1/2 w-80 md:w-96 lg:w-[28rem] h-auto pointer-events-none"
                />
              </div>
            </div>

            {/* Карта 2: Персонализирани събития (КОРИГИРАН ДЕСКТОП) */}
            <div className="relative w-full z-20 mb-20">
              {/* КОРЕКЦИЯ: -bottom-4 -right-6 -> bottom-0 right-0 md:-bottom-4 md:-right-6 */}
              <div
                aria-hidden="true"
                className="absolute bottom-0 right-0 md:-bottom-4 md:-right-6 w-full h-full rounded-3xl border-4 border-[#30e8b0] bg-[#6e67b4] shadow-[0_8px_24px_rgba(0,0,0,0.25)] -z-10"
              />
              <div className="relative bg-[#30e8b0] rounded-3xl shadow-xl text-center overflow-hidden px-8 pt-10 pb-56 md:pb-64 min-h-[500px] flex flex-col">
                <h3 className="text-2xl md:text-[2rem] font-montserrat font-bold text-[#075994] mb-14 md:mb-[20px] leading-relaxed">
                  Персонализирани събития
                </h3>
                <p className="text-lg md:text-2xl font-inter font-normal text-[#075994] mb-[37px] md:mb-[32px] leading-relaxed max-w-[34ch] md:max-w-none mx-auto flex-grow">
                  {" "}
                  Имаш идея за{" "}
                  <span className="font-bold">нестнандартно и оригинално</span>{" "}
                  събитие - на правилното място си
                </p>
                <Link
                  to={"/z-experience/personalizirani"}
                  className="mt-auto" // Бутонът е винаги най-отдолу
                >
                  <h3 className="inline-flex items-center text-xl font-playfair font-semibold text-[#075994] hover:text-[#6e67b4] mt-5">
                    Вижте още <ArrowRight className="ml-2 h-5 w-5" />
                  </h3>
                </Link>
                <img
                  src="/images/main/6.svg"
                  alt="Корпоративни събития"
                  className="absolute bottom-0 left-1/2 -translate-x-1/2 w-80 md:w-96 lg:w-[28rem] h-auto pointer-events-none"
                />
              </div>
            </div>

            {/* Карта 3: Продуктови и рекламни събития (КОРИГИРАН ДЕСКТОП И МОБИЛЕН) */}
            <div className="relative w-full z-20 mb-20">
              {/* КОРЕКЦИЯ: -bottom-4 -right-6 -> bottom-0 right-0 md:-bottom-4 md:-right-6 */}
              <div
                aria-hidden="true"
                className="absolute bottom-0 right-0 md:-bottom-4 md:-right-6 w-full h-full rounded-3xl border-4 border-[#30e8b0] bg-[#6e67b4] shadow-[0_8px_24px_rgba(0,0,0,0.25)] -z-10"
              />
              {/* КОРЕКЦИЯ: px-8 -> md:px-8 | pb-56 -> pb-64 md:pb-64 */}
              <div className="relative bg-[#30e8b0] rounded-3xl shadow-xl text-center overflow-hidden pt-10 pb-64 md:px-8 md:pb-64 min-h-[500px] flex flex-col">
                {/* КОРЕКЦИЯ: Добавен px-8 md:px-0 */}
                <h3 className="text-2xl md:text-[2rem] font-montserrat font-bold text-[#075994] mb-[60px] md:mb-[20px] leading-relaxed px-8 md:px-0">
                  Продуктови и рекламни събития
                </h3>
                {/* КОРЕКЦИЯ: Добавен px-8 md:px-0 */}
                <p className="text-lg md:text-2xl font-inter font-normal text-[#075994] mb-[103px] md:mb-[32px] leading-relaxed max-w-[34ch] md:max-w-none mx-auto flex-grow px-8 md:px-0">
                  {" "}
                  <span className="font-bold">Надскачаме</span> стандартния PR
                  формат
                </p>
                {/* КОРЕКЦИЯ: Добавен px-8 md:px-0 */}
                <Link
                  to={"/z-experience/produktovi-i-reklamni"}
                  className="mt-auto px-8 md:px-0" // Бутонът е винаги най-отдолу
                >
                  <h3 className="inline-flex items-center text-xl font-playfair font-semibold text-[#075994] hover:text-[#6e67b4] mt-5">
                    Вижте още <ArrowRight className="ml-2 h-5 w-5" />
                  </h3>
                </Link>
                {/* КОРЕКЦИЯ ЗА ВИЗУАЛНА СИМЕТРИЯ (ASSET 9.SVG Е ПО-МАЛЪК) */}
                <img
                  src="/images/main/9.svg"
                  alt="Корпоративни събития"
                  className="absolute bottom-0 left-1/2 -translate-x-1/2 w-96 md:w-[400px] lg:w-[30rem] h-auto pointer-events-none"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* СЕКЦИЯ 3: Какво е Z Experience? (ДЕКСТОП БЕТОН) */}
      {/* mt-16 -> mt-10 md:mt-16 */}
      <section className="mt-10 md:mt-16 relative isolate">
        {/* Декор – зад всичко */}
        <img
          src="/images/main/43.svg"
          alt="Декор"
          className="pointer-events-none absolute z-[-10]
                left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2
                w-[850px] h-auto object-contain opacity-70"
        />

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* ред: текст (ляво) + снимка (дясно) */}
          <div className="flex flex-col md:flex-row items-start md:items-center gap-10">
            <div className="max-w-2xl mr-auto text-left">
              {/* text-4xl -> text-3xl md:text-4xl */}
              <h2 className="font-poppins font-bold text-3xl md:text-4xl text-[#30e8b0] pb-6">
                Какво е Z Experience?
              </h2>
              {/* text-3xl -> text-lg md:text-3xl */}
              {/* leading-relaxed -> leading-normal md:leading-relaxed */}
              <p className="font-inter font-normal text-lg md:text-3xl text-white leading-normal md:leading-relaxed">
                Z Experience е нашият отговор на най-новите тенденции в
                събитийната индустрия и вдъхновение от поколението, което
                променя правилата – Gen Z. Това са хората, които ценят
                автентичността, креативността и емоционалните преживявания
                повече от всичко друго. Те не търсят просто присъствие на
                събитие – искат да бъдат част от история, която ги докосва лично
                и им позволява да я споделят със света. <br />
                <br />
                Z Experience събитията се раждат от този нов начин на мислене. Те
                са иммерсивни, визуално въздействащи и интерактивни – събития, в
                които участниците не са публика, а съ-създатели. Балансът между
                забавление, емоция и смисъл е ключов, защото именно той прави
                всяко преживяване незабравимо и „споделяемо“.
              </p>
            </div>

            {/* Корекция: Опростен респонсив кръг с изображението */}
            <div className="mx-auto w-full max-w-[520px] md:w-[720px] md:max-w-none aspect-square rounded-full relative z-10">
              <img
                src="/images/main/54.svg"
                alt="Корпоративни събития"
                className="block w-full h-full object-cover select-none rounded-full"
              />
            </div>
          </div>
        </div>
      </section>

      {/* СЕКЦИЯ 4: Нашият подход (ДЕКСТОП БЕТОН) */}
      {/* mt-16 -> mt-10 md:mt-16 */}
      <section className="mt-10 md:mt-16 relative isolate">
        {/* Декор – зад всичко */}
        <img
          src="/images/main/43.svg"
          alt="Декор"
          className="pointer-events-none absolute z-[-10] 
                left-[40%] top-2/3 -translate-x-1/2 -translate-y-1/2
                w-[850px] h-auto object-contain opacity-70"
        />

        <img
          src="/images/main/43.svg"
          alt="Декор"
          className="pointer-events-none absolute z-[-10] 
                left-[90%] top-2/3 -translate-x-1/2 -translate-y-1/2
                w-[850px] h-auto object-contain opacity-70"
        />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* ред: снимка (ляво) + текст (дясно) */}
          <div className="flex flex-col md:flex-row items-start md:items-center gap-10 relative">
            {/* текст – над декора */}
            <div className="order-1 md:order-2 max-w-2xl mr-auto text-left md:pl-16 relative z-10">
              {/* Корекция: Премахнат дублираният div и плаващият padding на мобилен */}
              {/* text-4xl -> text-3xl md:text-4xl */}
              <h2 className="font-poppins font-bold text-3xl md:text-4xl text-[#30e8b0] mb-6">
                Нашият подход
              </h2>
              {/* text-3xl -> text-lg md:text-3xl */}
              {/* leading-snug -> leading-normal md:leading-snug */}
              <p className="font-inter text-lg md:text-3xl text-white leading-normal md:leading-snug mb-6">
                Нашият подход съчетава прецизност и креативност:
              </p>
              {/* text-3xl -> text-lg md:text-3xl */}
              {/* leading-snug -> leading-normal md:leading-snug */}
              <ul className="list-disc pl-6 marker:text-white font-inter text-lg md:text-3xl text-white leading-normal md:leading-snug space-y-6">
                <li>
                  Storyliving вместо storytelling – не просто да чуеш история, а
                  да я преживееш.
                </li>
                <li>
                  Мултисетивни изживявания – комбинация от звук, визия, вкус и
                  атмосфера.
                </li>
                <li>
                  Устойчивост и автентичност – събития с грижа към околната среда
                  и с истински човешки елемент.
                </li>
                <li>
                  Instagrammable моменти – детайли, които са създадени да се
                  споделят и да живеят отвъд самото събитие.
                </li>
              </ul>
            </div>

            {/* Корекция: Опростен респонсив кръг с изображението */}
            <div className="order-2 md:order-1 mx-auto w-full max-w-[520px] md:w-[720px] md:max-w-none aspect-square rounded-full relative z-10">
              <img
                src="/images/main/55.svg"
                alt="Корпоративни събития"
                className="block w-full h-full object-cover select-none rounded-full"
              />
            </div>
          </div>
        </div>
      </section>

      {/* СЕКЦИЯ 5: Call to action (Запазен) */}
      {/* КОРЕКЦИЯ: Добавен px-4 wrapper за 'gutter' на мобилен */}
      <div className="px-4">
        {/* mt-20 -> mt-10 md:mt-20 */}
        <div className="mt-10 md:mt-20 bg-[#f6f6f6] rounded-2xl p-6 text-center max-w-3xl mx-auto relative z-[2]">
          {/* text-2xl -> text-xl md:text-2xl */}
          <p className="text-xl md:text-2xl font-inter font-bold text-[#075994] mb-8 max-w-2xl mx-auto">
            Z Experience е смела стъпка отвъд класическата организация –{" "}
            <span className="text-[#6e67b4]">
              това е начин да създадеш паметно преживяване, което говори на езика
              на съвременната публика и определено остава забелязано.
            </span>
          </p>
          {/* sm:flex-row Е БЕТОН */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            {/* px-8 -> px-6 | py-4 -> py-3 | text-lg -> text-base */}
            {/* sm:px-8 | sm:py-4 | sm:text-lg СА ВЪЗСТАНОВЕНИ */}
            <Link
              to="/zapitvane"
              className="w-full sm:w-auto bg-[#30e8b0] hover:bg-[#1f6da8] text-[#075994] hover:text-[#30e8b0] px-6 sm:px-8 py-3 sm:py-4 rounded-lg text-base sm:text-lg font-poppins font-semibold transition-all duration-300 transform hover:scale-105 shadow-lg"
            >
              Кликни тук, за да направиш запитване
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ZExperience;