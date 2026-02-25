import React, { useState, useEffect } from 'react';
import { useDelivery } from '../context/DeliveryContext';
import { Delivery, DeliveryStatus } from '../types';
import { Button } from '../components/UIComponents';
import { MapPin, Navigation, DollarSign, Clock, ShoppingBag, RefreshCw, Smartphone, AlertCircle, Hash } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const OrderFeed = () => {
  const { deliveries, syncMockOrders, acceptDelivery, removeDelivery } = useDelivery();
  const navigate = useNavigate();
  const [locationStatus, setLocationStatus] = useState<'loading' | 'success' | 'error'>('loading');
  const [currentAddress, setCurrentAddress] = useState('Localizando...');
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Filter available orders
  const availableOrders = deliveries.filter(d => d.status === DeliveryStatus.AVAILABLE);

  // 1. Geolocation Logic
  useEffect(() => {
    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setLocationStatus('success');
          // In a real app, we would reverse geocode here. Mocking for now:
          setCurrentAddress("Av. Brigadeiro Faria Lima, SP");
        },
        (error) => {
          console.error("Geo error:", error);
          setLocationStatus('error');
          setCurrentAddress("Localização indisponível");
        }
      );
    } else {
      setLocationStatus('error');
      setCurrentAddress("GPS não suportado");
    }
  }, []);

  // 2. Real-time Simulation (Poll for new orders occasionally if empty)
  useEffect(() => {
    const interval = setInterval(() => {
      if (availableOrders.length < 3) {
        // Auto-fetch if low on orders to simulate activity
        syncMockOrders(); 
      }
    }, 15000); // Check every 15s

    return () => clearInterval(interval);
  }, [availableOrders.length, syncMockOrders]);

  const handleManualRefresh = () => {
    setIsRefreshing(true);
    setTimeout(() => {
      syncMockOrders();
      setIsRefreshing(false);
    }, 1000);
  };

  const handleAccept = (id: string) => {
    acceptDelivery(id);
    // Optional: Vibration feedback
    if (navigator.vibrate) navigator.vibrate(200);
    navigate('/active');
  };

  const handleReject = (id: string) => {
    if(window.confirm("Recusar esta corrida?")) {
        removeDelivery(id);
    }
  };

  return (
    <div className="flex flex-col h-full bg-gray-50 dark:bg-dark-bg">
      {/* Header - Green Delivery Theme */}
      <div className="bg-green-600 dark:bg-green-700 text-white p-6 pb-8 rounded-b-[2.5rem] shadow-lg relative z-10">
        <div className="flex justify-between items-start mb-4">
          <div>
            <h1 className="text-2xl font-black italic tracking-tighter">DISPONÍVEIS</h1>
            <p className="text-green-100 text-xs flex items-center mt-1">
              <span className={`w-2 h-2 rounded-full mr-2 ${isRefreshing ? 'bg-white animate-spin' : 'bg-green-300 animate-pulse'}`}></span>
              {isRefreshing ? "Buscando..." : "Radar Ativo"}
            </p>
          </div>
          <button 
            onClick={handleManualRefresh}
            className="p-2 bg-white/20 rounded-full hover:bg-white/30 transition-colors active:scale-95"
          >
            <RefreshCw className={`w-5 h-5 ${isRefreshing ? 'animate-spin' : ''}`} />
          </button>
        </div>

        {/* Location Pill */}
        <div className="flex items-center gap-2 bg-black/20 backdrop-blur-sm p-2 rounded-xl text-sm border border-white/10">
          <div className={`p-1.5 rounded-lg ${locationStatus === 'success' ? 'bg-green-400 text-green-900' : 'bg-red-400 text-red-900'}`}>
            <Navigation className="w-3 h-3 fill-current" />
          </div>
          <span className="truncate flex-1 font-medium text-white/90">
            {currentAddress}
          </span>
        </div>
      </div>

      {/* Orders List */}
      <div className="flex-1 overflow-y-auto px-4 -mt-6 pt-8 pb-24 space-y-4">
        {availableOrders.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 text-center animate-in fade-in">
            <div className="w-20 h-20 bg-green-100 dark:bg-green-900/20 rounded-full flex items-center justify-center mb-4">
              <Smartphone className="w-10 h-10 text-green-600 dark:text-green-400 opacity-50" />
            </div>
            <h3 className="text-lg font-bold text-gray-700 dark:text-gray-300">Sem pedidos na região</h3>
            <p className="text-sm text-gray-500 dark:text-gray-400 max-w-[200px]">
              Fique online e aguarde. O radar está buscando novas entregas...
            </p>
            <Button variant="outline" className="mt-6 border-green-200 text-green-700 hover:bg-green-50" onClick={handleManualRefresh}>
              Buscar Novamente
            </Button>
          </div>
        ) : (
          availableOrders.map((order) => (
            <div 
              key={order.id}
              className="bg-white dark:bg-dark-surface rounded-2xl shadow-md border border-gray-100 dark:border-dark-border overflow-hidden animate-in slide-in-from-bottom-4 duration-300"
            >
              {/* Card Header: Value & Distance */}
              <div className="flex items-stretch border-b border-gray-100 dark:border-dark-border">
                <div className="bg-green-50 dark:bg-green-900/20 px-4 py-3 flex items-center gap-2 border-r border-green-100 dark:border-white/5">
                  <div className="bg-green-500 text-white p-1 rounded-full">
                    <DollarSign className="w-4 h-4" />
                  </div>
                  <span className="text-lg font-black text-green-700 dark:text-green-400">
                    R$ {order.value?.toFixed(2).replace('.', ',')}
                  </span>
                </div>
                <div className="flex-1 flex items-center justify-between px-4 gap-2 text-gray-500 dark:text-gray-400">
                  {order.orderNumber && (
                    <span className="text-xs font-bold bg-gray-100 dark:bg-white/10 px-2 py-1 rounded-md text-gray-700 dark:text-gray-300">
                       {order.orderNumber}
                    </span>
                  )}
                  <div className="flex items-center gap-1 ml-auto">
                    <Navigation className="w-4 h-4" />
                    <span className="text-sm font-bold">{order.distance || "2.5 km"}</span>
                  </div>
                </div>
              </div>

              {/* Card Body */}
              <div className="p-4">
                <div className="flex items-start gap-3 mb-3">
                   <div className="p-2 bg-gray-100 dark:bg-white/5 rounded-lg shrink-0">
                      <ShoppingBag className="w-6 h-6 text-gray-600 dark:text-gray-300" />
                   </div>
                   <div>
                      <h3 className="font-bold text-gray-900 dark:text-white leading-tight">
                        {order.customerName}
                      </h3>
                      <p className="text-xs text-gray-500 mt-1 flex items-center">
                        <Clock className="w-3 h-3 mr-1" /> Há poucos segundos
                      </p>
                   </div>
                </div>

                <div className="flex items-start gap-2 text-sm text-gray-600 dark:text-gray-300 bg-gray-50 dark:bg-black/20 p-3 rounded-xl">
                  <MapPin className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                  <span className="line-clamp-2 leading-relaxed">
                    {order.address.fullAddress}
                  </span>
                </div>
              </div>

              {/* Card Actions */}
              <div className="grid grid-cols-2 gap-0 border-t border-gray-100 dark:border-dark-border">
                <button 
                  onClick={() => handleReject(order.id)}
                  aria-label="Recusar pedido"
                  title="Recusar pedido"
                  className="py-4 text-sm font-bold text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors flex items-center justify-center"
                >
                  <AlertCircle className="w-4 h-4 mr-2" />
                  Recusar
                </button>
                <button 
                  onClick={() => handleAccept(order.id)}
                  aria-label="Aceitar pedido"
                  title="Aceitar pedido"
                  className="py-4 text-sm font-bold text-white bg-green-600 hover:bg-green-700 transition-colors flex items-center justify-center relative overflow-hidden"
                >
                  <div className="absolute inset-0 bg-white/20 skew-x-12 -translate-x-full hover:translate-x-full transition-transform duration-700"></div>
                  ACEITAR PEDIDO
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default OrderFeed;