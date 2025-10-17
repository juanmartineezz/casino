import { createContext, useContext, useState, ReactNode } from 'react';

interface CasinoContextType {
  balance: number;
  addBalance: (amount: number) => void;
  subtractBalance: (amount: number) => boolean;
  resetBalance: () => void;
}

const CasinoContext = createContext<CasinoContextType | undefined>(undefined);

export const useCasino = () => {
  const context = useContext(CasinoContext);
  if (!context) {
    throw new Error('useCasino must be used within CasinoProvider');
  }
  return context;
};

interface CasinoProviderProps {
  children: ReactNode;
}

export const CasinoProvider = ({ children }: CasinoProviderProps) => {
  const [balance, setBalance] = useState(10000);

  const addBalance = (amount: number) => {
    setBalance(prev => prev + amount);
  };

  const subtractBalance = (amount: number): boolean => {
    if (balance >= amount) {
      setBalance(prev => prev - amount);
      return true;
    }
    return false;
  };

  const resetBalance = () => {
    setBalance(10000);
  };

  return (
    <CasinoContext.Provider value={{ balance, addBalance, subtractBalance, resetBalance }}>
      {children}
    </CasinoContext.Provider>
  );
};
