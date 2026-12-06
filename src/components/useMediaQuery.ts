// src/hooks/useMediaQuery.ts
import { useState, useEffect } from 'react';

/**
 * Custom React Hook, който следи дали екранът съответства на дадена медия заявка.
 * Използва се за условно рендиране на елементи (напр. показване само на десктоп).
 *
 * @param query Медия заявка в CSS формат (напр. '(min-width: 768px)')
 * @returns boolean - дали екранът съответства на заявката.
 */
const useMediaQuery = (query: string): boolean => {
  // 1. Инициализиране на състоянието (state)
  const [matches, setMatches] = useState(false);

  useEffect(() => {
    // Проверка дали кодът се изпълнява в браузър (за да избегнем грешки при SSR/SSG)
    if (typeof window === 'undefined') {
      return; 
    }

    // Създаване на Media Query List
    const mediaQueryList = window.matchMedia(query);
    
    // Инициализиране на състоянието с текущата стойност
    setMatches(mediaQueryList.matches);

    // Функцията, която се изпълнява при промяна на екрана
    const listener = (event: MediaQueryListEvent) => setMatches(event.matches);

    // 2. Абониране за промените
    // Използваме addEventListener за по-нови браузъри
    if (mediaQueryList.addEventListener) {
      mediaQueryList.addEventListener('change', listener);
    } else {
      // Fallback за по-стари браузъри
      mediaQueryList.addListener(listener); 
    }

    // 3. Cleanup: Отписване от промените при унищожаване на компонента
    return () => {
      if (mediaQueryList.removeEventListener) {
        mediaQueryList.removeEventListener('change', listener);
      } else {
        mediaQueryList.removeListener(listener);
      }
    };
  }, [query]); // Зависимост само от query

  return matches;
};

export default useMediaQuery;