// src/contexts/PageContext.tsx
import React, { createContext, useState, useContext, useMemo } from 'react';

// Дефинираме какво ще държи нашият Context
interface PageContextType {
  is404Active: boolean;
  setIs404Active: (isActive: boolean) => void;
  isWhite: boolean;
  setWhite: (isWhite: boolean) => void;
}

// Създаваме Context-a
const PageContext = createContext<PageContextType | undefined>(undefined);

// Създаваме "Provider" - това е компонент, който ще обвие приложението ти
export const PageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [is404Active, setIs404Active] = useState(false);
  const [isWhite, setWhite] = useState(false);

  // useMemo гарантира, че стойността се променя само когато трябва
  const value = useMemo(() => ({
    is404Active,
    setIs404Active,
    isWhite,
    setWhite
  }), [is404Active, isWhite]);

  return (
    <PageContext.Provider value={value}>
      {children}
    </PageContext.Provider>
  );
};

// Създаваме "Hook" - това е лесният начин да ползваме Context-a
export const usePageContext = () => {
  const context = useContext(PageContext);
  if (!context) {
    throw new Error('usePageContext must be used within a PageProvider');
  }
  return context;
};