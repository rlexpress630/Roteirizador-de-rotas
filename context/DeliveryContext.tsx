import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Delivery, DeliveryStatus } from '../types';

interface User {
  name: string;
  avatar: string;
}

interface DeliveryContextType {
  deliveries: Delivery[];
  user: User | null;
  login: (name: string) => void;
  logout: () => void;
  addDelivery: (delivery: Delivery) => void;
  updateDelivery: (id: string, updates: Partial<Delivery>) => void;
  acceptDelivery: (id: string) => void;
  completeDelivery: (id: string, proof: Delivery['proof']) => void;
  removeDelivery: (id: string) => void;
  clearHistory: () => void;
  clearActiveDeliveries: () => void;
  syncMockOrders: () => void;
  toggleTheme: () => void;
  isDarkMode: boolean;
}

const DeliveryContext = createContext<DeliveryContextType | undefined>(undefined);

export const DeliveryProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [deliveries, setDeliveries] = useState<Delivery[]>(() => {
    const saved = localStorage.getItem('rl_deliveries');
    return saved ? JSON.parse(saved) : [];
  });

  const [user, setUser] = useState<User | null>(() => {
    const saved = localStorage.getItem('rl_user_session');
    return saved ? JSON.parse(saved) : null;
  });

  const [isDarkMode, setIsDarkMode] = useState<boolean>(() => {
    const saved = localStorage.getItem('rl_theme');
    return saved === 'dark';
  });

  useEffect(() => {
    try {
      localStorage.setItem('rl_deliveries', JSON.stringify(deliveries));
    } catch (e) {
      console.error("Failed to save deliveries to localStorage", e);
      alert("Atenção: Limite de armazenamento local excedido. Algumas entregas podem não ser salvas.");
    }
  }, [deliveries]);

  useEffect(() => {
    try {
      localStorage.setItem('rl_theme', isDarkMode ? 'dark' : 'light');
      if (isDarkMode) {
        document.documentElement.classList.add('dark');
      } else {
        document.documentElement.classList.remove('dark');
      }
    } catch (e) {
      console.error("Failed to save theme preference", e);
    }
  }, [isDarkMode]);

  const login = (name: string) => {
    const newUser = {
      name: name || 'Motoboy Parceiro',
      avatar: `https://ui-avatars.com/api/?name=${encodeURIComponent(name || 'M')}&background=random&color=fff&bold=true`
    };
    setUser(newUser);
    try {
      localStorage.setItem('rl_user_session', JSON.stringify(newUser));
    } catch (e) {
      console.error("Failed to save user session", e);
    }
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('rl_user_session');
  };

  const addDelivery = (delivery: Delivery) => {
    setDeliveries(prev => [delivery, ...prev]);
  };

  const updateDelivery = (id: string, updates: Partial<Delivery>) => {
    setDeliveries(prev => prev.map(d => d.id === id ? { ...d, ...updates } : d));
  };

  const acceptDelivery = (id: string) => {
    setDeliveries(prev => prev.map(d => d.id === id ? {
      ...d,
      status: DeliveryStatus.PENDING,
      createdAt: Date.now() // Reset time to when it was accepted
    } : d));
  };

  const completeDelivery = (id: string, proof: Delivery['proof']) => {
    setDeliveries(prev => prev.map(d => d.id === id ? {
      ...d,
      status: DeliveryStatus.COMPLETED,
      completedAt: Date.now(),
      proof
    } : d));
  };

  const removeDelivery = (id: string) => {
    setDeliveries(prev => prev.filter(d => d.id !== id));
  };

  const clearHistory = () => {
    setDeliveries(prev => prev.filter(d => d.status === DeliveryStatus.PENDING || d.status === DeliveryStatus.AVAILABLE));
  };

  const clearActiveDeliveries = () => {
    if (window.confirm("Tem certeza que deseja apagar TODAS as entregas ativas?")) {
      setDeliveries(prev => prev.filter(d => d.status !== DeliveryStatus.PENDING));
    }
  };

  const syncMockOrders = () => {
    const newOrders: Delivery[] = [
      {
        id: crypto.randomUUID(),
        orderNumber: "#4592",
        customerName: "Burger King - Shopping",
        phone: "11999999999",
        address: {
          fullAddress: "Av. Paulista, 1230 - Bela Vista",
          cep: "01310-100",
          city: "São Paulo/SP",
          notes: "Retirar no balcão 2"
        },
        status: DeliveryStatus.AVAILABLE,
        value: 15.90,
        distance: "2.4 km",
        createdAt: Date.now()
      },
      {
        id: crypto.randomUUID(),
        orderNumber: "#8821",
        customerName: "Farmácia Drogasil",
        phone: "11988888888",
        address: {
          fullAddress: "Rua da Consolação, 800",
          cep: "01305-000",
          city: "São Paulo/SP",
          notes: "Entrega urgente de medicamentos"
        },
        status: DeliveryStatus.AVAILABLE,
        value: 8.50,
        distance: "1.1 km",
        createdAt: Date.now() + 1000
      }
    ];
    setDeliveries(prev => [...newOrders, ...prev]);
  };

  const toggleTheme = () => {
    setIsDarkMode(prev => !prev);
  };

  return (
    <DeliveryContext.Provider value={{
      deliveries,
      user,
      login,
      logout,
      addDelivery,
      updateDelivery,
      acceptDelivery,
      completeDelivery,
      removeDelivery,
      clearHistory,
      clearActiveDeliveries,
      syncMockOrders,
      toggleTheme,
      isDarkMode
    }}>
      {children}
    </DeliveryContext.Provider>
  );
};

export const useDelivery = () => {
  const context = useContext(DeliveryContext);
  if (!context) {
    throw new Error('useDelivery must be used within a DeliveryProvider');
  }
  return context;
};