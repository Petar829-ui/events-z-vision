import React, { useEffect } from 'react'; // <-- ПРОМЯНА: Добавен useEffect
import { Link } from 'react-router-dom';
import { AlertTriangle } from 'lucide-react';
import { usePageContext } from '../components/PageContext'; // <-- ПРОМЯНА: Импорт на Context-a

const NotFound: React.FC = () => {
  const { setIs404Active } = usePageContext(); // <-- ПРОМЯНА: Взимаме функцията

  // <-- ПРОМЯНА: Добавяме useEffect, за да "вдигнем флага"
  useEffect(() => {
    setIs404Active(true); // "Аз съм на екрана!"

    // Когато компонентът се махне (отидеш на друга страница):
    return () => {
      setIs404Active(false); // "Вече не съм на екрана"
    };
  }, [setIs404Active]); // Ефектът зависи от тази функция

  return (
    // Големият padding (py-16) ще "бутне" футъра надолу
    <div className="flex flex-col items-center justify-center text-center px-4 py-24 md:py-40">
      
      {/* Промени: w-14 (мобилно) -> md:w-16 (десктоп) */}
      <AlertTriangle className="w-14 h-14 md:w-16 md:h-16 text-[#f96e0c] mb-4" />
      
      {/* НЕ Е ПИПНАТО: text-4xl (мобилно) -> md:text-6xl (десктоп) */}
      <h1 className="text-4xl md:text-6xl font-poppins font-bold text-[#075994] mb-3">
        404
      </h1>
      
      {/* НЕ Е ПИПНАТО: text-2xl (мобилно) -> md:text-3xl (десктоп) */}
      <h2 className="text-2xl md:text-3xl font-inter font-semibold text-gray-700 mb-6">
        Страницата не е намерена
      </h2>
      
      {/* Промени: text-base (мобилно) -> md:text-lg (десктоп) + по-добър текст */}
      <p className="text-base md:text-lg text-gray-500 mb-8 max-w-md font-inter">
        Изглежда, че страницата, която търсите, не съществува.
      </p>
      
      {/* Бутон, стилизиран като твоя главен CTA */}
      {/* Промени: px-6 py-3 text-base (мобилно) -> md:px-8 md:py-4 md:text-lg (десктоп) */}
      <Link
        to="/"
        className="inline-flex w-fit self-center
                  bg-[#c1ff72] hover:bg-[#2f492f]
                  text-[#075994] hover:text-[#c1ff72]
                  px-6 py-3 text-base md:px-8 md:py-4 md:text-lg 
                  font-poppins font-semibold
                  transition-all duration-300 hover:scale-105 shadow-lg"
      >
        Към началната страница
      </Link>
    </div>
  );
};

export default NotFound;