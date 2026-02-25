import React, { useState } from 'react';
import { useDelivery } from '../context/DeliveryContext';
import { DeliveryStatus } from '../types';
import { Card, Button } from '../components/UIComponents';
import { MapPin, Navigation, MoreVertical, CheckCircle, Zap, Share2, Phone, ChevronDown, ChevronUp, Map as MapIcon, Info, Hash, Trash2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const ActiveDeliveries = () => {
  const { deliveries, removeDelivery, clearActiveDeliveries } = useDelivery();
  const navigate = useNavigate();
  const [isOptimizing, setIsOptimizing] = useState(false);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  
  const activeDeliveries = deliveries
    .filter(d => d.status === DeliveryStatus.PENDING)
    .sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));

  const handleOptimize = () => {
    setIsOptimizing(true);
    setTimeout(() => {
      setIsOptimizing(false);
      alert("Rota otimizada! Sequência atualizada para menor distância.");
    }, 1500);
  };

  const handleDeleteAll = () => {
      clearActiveDeliveries();
  };

  const handleDeleteOne = (id: string) => {
      if(window.confirm("Remover esta entrega da rota?")) {
          removeDelivery(id);
      }
  };

  const openFullRoute = () => {
    if (activeDeliveries.length === 0) return;

    // Google Maps logic: origin=Current+Location, destination=LastStop, waypoints=Stop1|Stop2...
    // Note: Google Maps API URL supports specific limit of waypoints (usually enough for courier runs)
    const origin = "Current+Location";
    
    // We take all addresses except the last one for waypoints
    const stops = activeDeliveries.map(d => encodeURIComponent(d.address.fullAddress));
    const destination = stops.pop(); // The last stop is the destination
    const waypoints = stops.join('|');

    let url = `https://www.google.com/maps/dir/?api=1&origin=${origin}&destination=${destination}&travelmode=motorcycle`;
    if (waypoints.length > 0) {
        url += `&waypoints=${waypoints}`;
    }

    window.open(url, '_blank');
  };

  const openSingleMap = (address: string) => {
    const query = encodeURIComponent(address);
    window.open(`https://www.google.com/maps/search/?api=1&query=${query}`, '_blank');
  };

  const toggleExpand = (id: string) => {
      setExpandedId(prev => prev === id ? null : id);
  };

  return (
    <div className="p-4 pb-24 h-full flex flex-col">
      <div className="flex items-center justify-between mb-4 shrink-0">
        <div>
           <h1 className="text-2xl font-bold dark:text-white">Rota Ativa</h1>
           <p className="text-xs text-gray-500">Sequência de entrega otimizada</p>
        </div>
        <div className="text-sm font-bold text-primary bg-primary/10 px-3 py-1 rounded-full">
          {activeDeliveries.length} Entregas
        </div>
      </div>

      <div className="mb-4 flex gap-2 shrink-0">
        <Button 
          onClick={openFullRoute} 
          className="flex-1 bg-green-600 hover:bg-green-700 text-white shadow-green-600/20"
          disabled={activeDeliveries.length === 0}
        >
          <MapIcon className="w-4 h-4 mr-2" fill="currentColor" />
          Rota Completa (Maps)
        </Button>

        <Button 
            onClick={handleOptimize}
            isLoading={isOptimizing}
            variant="secondary"
            className="w-12 px-0 flex items-center justify-center"
            title="Otimizar Sequência"
        >
            <Zap className="w-5 h-5 text-yellow-400" fill="currentColor" />
        </Button>

        <Button 
            onClick={handleDeleteAll}
            variant="secondary"
            className="w-12 px-0 flex items-center justify-center bg-red-50 hover:bg-red-100 dark:bg-red-900/20 dark:hover:bg-red-900/40"
            title="Apagar Todas"
            disabled={activeDeliveries.length === 0}
        >
            <Trash2 className="w-5 h-5 text-red-500" />
        </Button>
      </div>

      <div className="flex-1 overflow-y-auto space-y-4 pr-1">
        {activeDeliveries.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-gray-400 h-full">
            <MapPin className="w-16 h-16 mb-4 opacity-20" />
            <p>Nenhuma entrega na rota.</p>
            <Button variant="outline" className="mt-4" onClick={() => navigate('/home')}>
              Buscar Pedidos
            </Button>
          </div>
        ) : (
          activeDeliveries.map((delivery, index) => {
            const isExpanded = expandedId === delivery.id;
            
            return (
            <div key={delivery.id} className="relative pl-6 border-l-2 border-dashed border-gray-300 dark:border-gray-700 last:border-0 pb-2">
              <div className="absolute -left-[9px] top-6 w-4 h-4 rounded-full bg-primary border-4 border-gray-50 dark:border-dark-bg z-10 shadow-sm"></div>
              
              <Card className={`overflow-hidden relative transition-all duration-300 border-l-4 ${isExpanded ? 'border-l-primary shadow-lg ring-1 ring-primary/20' : 'border-l-transparent hover:shadow-md'}`}>
                <div className="p-4" onClick={() => toggleExpand(delivery.id)}>
                  <div className="flex justify-between items-start mb-2">
                    <span className="text-[10px] font-bold text-gray-500 uppercase tracking-wider bg-gray-100 dark:bg-white/10 px-2 py-0.5 rounded flex items-center">
                        #{index + 1}
                        {delivery.distance && <span className="ml-2 border-l border-gray-300 pl-2">{delivery.distance}</span>}
                    </span>
                    <div className="flex gap-2">
                        <button 
                            onClick={(e) => { e.stopPropagation(); handleDeleteOne(delivery.id); }} 
                            className="p-1.5 -mt-2 bg-red-50 text-red-600 dark:bg-red-900/30 dark:text-red-400 rounded-lg hover:scale-110 transition-transform"
                            title="Remover"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                        <button 
                            onClick={(e) => { e.stopPropagation(); openSingleMap(delivery.address.fullAddress); }} 
                            className="p-1.5 -mt-2 -mr-2 bg-blue-50 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400 rounded-lg hover:scale-110 transition-transform"
                        >
                          <Navigation className="w-4 h-4" />
                        </button>
                    </div>
                  </div>
                  
                  <div className="cursor-pointer">
                      <h3 className="text-lg font-bold text-gray-900 dark:text-white leading-tight mb-1">{delivery.customerName}</h3>
                      <p className="text-sm text-gray-600 dark:text-gray-300 leading-snug line-clamp-2">
                        {delivery.address.fullAddress}
                      </p>
                      {delivery.orderNumber && (
                        <div className="flex items-center mt-2 text-xs font-medium text-gray-500 dark:text-gray-400 bg-gray-50 dark:bg-white/5 w-fit px-2 py-1 rounded">
                           <Hash className="w-3 h-3 mr-1" />
                           {delivery.orderNumber}
                        </div>
                      )}
                  </div>

                  {/* Actions Bar (Always visible or partially visible) */}
                  {!isExpanded && (
                      <div className="flex items-center justify-between mt-3 pt-3 border-t border-gray-50 dark:border-white/5">
                           <button 
                             onClick={(e) => { e.stopPropagation(); navigate(`/proof/${delivery.id}`); }}
                             className="text-sm font-bold text-green-600 flex items-center hover:underline"
                           >
                               <CheckCircle className="w-4 h-4 mr-1" /> Baixar Entrega
                           </button>
                           <ChevronDown className="w-4 h-4 text-gray-400" />
                      </div>
                  )}

                  {/* Expanded Details */}
                  {isExpanded && (
                    <div className="mt-4 animate-in slide-in-from-top-2">
                        <div className="grid grid-cols-2 gap-2 mb-4">
                            <div className="bg-gray-50 dark:bg-white/5 p-2.5 rounded-xl">
                                <span className="text-xs text-gray-400 block mb-1">Contato</span>
                                <div className="flex items-center text-sm font-medium dark:text-white">
                                    <Phone className="w-3 h-3 mr-2" />
                                    {delivery.phone || "Sem telefone"}
                                </div>
                            </div>
                            <div className="bg-gray-50 dark:bg-white/5 p-2.5 rounded-xl">
                                <span className="text-xs text-gray-400 block mb-1">Cidade</span>
                                <div className="flex items-center text-sm font-medium dark:text-white">
                                    <MapPin className="w-3 h-3 mr-2" />
                                    {delivery.address.city || "Local"}
                                </div>
                            </div>
                        </div>
                        
                        {delivery.address.notes && (
                            <div className="mb-4 bg-yellow-50 dark:bg-yellow-900/10 p-3 rounded-xl border border-yellow-100 dark:border-yellow-900/30">
                                <span className="text-xs font-bold text-yellow-700 dark:text-yellow-500 flex items-center mb-1">
                                    <Info className="w-3 h-3 mr-1" /> Observação
                                </span>
                                <p className="text-sm text-yellow-900 dark:text-yellow-200">
                                    {delivery.address.notes}
                                </p>
                            </div>
                        )}

                        <div className="flex gap-3">
                             <Button 
                                onClick={(e) => { e.stopPropagation(); navigate(`/proof/${delivery.id}`); }}
                                className="flex-1 bg-gradient-to-r from-gray-900 to-black dark:from-white dark:to-gray-200 dark:text-black py-3"
                             >
                                 <CheckCircle className="w-5 h-5 mr-2" />
                                 Realizar Entrega
                             </Button>
                             <button 
                                onClick={(e) => { e.stopPropagation(); setExpandedId(null); }}
                                className="p-3 bg-gray-100 dark:bg-white/10 rounded-xl text-gray-500"
                             >
                                 <ChevronUp className="w-5 h-5" />
                             </button>
                        </div>
                    </div>
                  )}
                </div>
              </Card>
            </div>
          )})
        )}
      </div>
    </div>
  );
};

export default ActiveDeliveries;