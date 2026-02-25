import React, { useState } from 'react';
import { useDelivery } from '../context/DeliveryContext';
import { DeliveryStatus } from '../types';
import { Card, Button } from '../components/UIComponents';
import { Package, CheckCircle, Clock, TrendingUp, RefreshCw, Map, FileText, LogOut } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const Home = () => {
  const { deliveries, syncMockOrders, user, logout } = useDelivery();
  const navigate = useNavigate();
  const [isSyncing, setIsSyncing] = useState(false);

  const pending = deliveries.filter(d => d.status === DeliveryStatus.PENDING);
  const completed = deliveries.filter(d => d.status === DeliveryStatus.COMPLETED);
  
  // Basic efficiency calc (mock)
  const efficiency = completed.length > 0 ? '100%' : '0%';

  const handleSync = () => {
    setIsSyncing(true);
    setTimeout(() => {
        syncMockOrders();
        setIsSyncing(false);
    }, 1500);
  };

  const handleLogout = () => {
    if (window.confirm("Deseja realmente sair e encerrar o turno?")) {
      logout();
    }
  };

  const StatCard = ({ title, value, icon: Icon, color, onClick }: any) => (
    <div onClick={onClick} className="cursor-pointer">
      <Card className="h-full flex flex-col justify-between hover:border-primary/50 transition-colors p-4">
        <div className="flex justify-between items-start mb-2">
          <div className={`p-2 rounded-lg ${color} bg-opacity-10`}>
            <Icon className={`w-5 h-5 ${color.replace('bg-', 'text-')}`} />
          </div>
          <span className="text-2xl font-bold dark:text-white">{value}</span>
        </div>
        <p className="text-xs text-gray-500 dark:text-gray-400 font-medium uppercase">{title}</p>
      </Card>
    </div>
  );

  return (
    <div className="p-4 space-y-6">
      <header className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-black italic tracking-tighter text-gray-900 dark:text-white">
            RL <span className="text-primary">EXPRESS</span>
          </h1>
          <p className="text-xs text-gray-500 dark:text-gray-400 font-medium flex items-center gap-1">
             <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
             Olá, {user?.name?.split(' ')[0] || 'Motoboy'}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button 
            onClick={handleLogout}
            className="p-2 text-gray-400 hover:text-red-500 transition-colors rounded-full hover:bg-red-50 dark:hover:bg-red-900/20"
            title="Sair"
          >
            <LogOut className="w-6 h-6" />
          </button>
          <button 
            onClick={() => navigate('/profile')}
            className="w-10 h-10 rounded-full bg-gray-200 dark:bg-gray-700 overflow-hidden border-2 border-primary hover:scale-105 transition-transform"
          >
            <img 
              src={user?.avatar || "https://picsum.photos/100/100"} 
              alt="Avatar" 
              className="w-full h-full object-cover" 
            />
          </button>
        </div>
      </header>

      {/* Main Action Area */}
      <div className="bg-white dark:bg-dark-surface rounded-2xl p-4 shadow-sm border border-gray-100 dark:border-dark-border">
          <div className="flex gap-3 mb-4">
              <Button 
                onClick={handleSync} 
                disabled={isSyncing}
                className="flex-1 bg-blue-600 hover:bg-blue-700 shadow-blue-500/20 py-4"
              >
                  <RefreshCw className={`w-5 h-5 mr-2 ${isSyncing ? 'animate-spin' : ''}`} />
                  {isSyncing ? 'Buscando...' : 'Receber Pedidos'}
              </Button>
              <Button 
                onClick={() => navigate('/add')}
                variant="outline"
                className="w-14 px-0 flex items-center justify-center border-dashed"
                title="Adicionar Avulso"
              >
                  <Package className="w-5 h-5" />
              </Button>
          </div>
          
          <div className="grid grid-cols-2 gap-3">
             <button 
               onClick={() => navigate('/active')}
               className="flex items-center justify-center p-3 rounded-xl bg-gray-50 dark:bg-white/5 hover:bg-gray-100 dark:hover:bg-white/10 transition-colors border border-gray-100 dark:border-dark-border"
             >
                <Map className="w-4 h-4 mr-2 text-primary" />
                <span className="text-sm font-semibold dark:text-white">Ver Rotas</span>
             </button>
             <button 
               onClick={() => navigate('/history')}
               className="flex items-center justify-center p-3 rounded-xl bg-gray-50 dark:bg-white/5 hover:bg-gray-100 dark:hover:bg-white/10 transition-colors border border-gray-100 dark:border-dark-border"
             >
                <FileText className="w-4 h-4 mr-2 text-gray-500" />
                <span className="text-sm font-semibold dark:text-white">Histórico</span>
             </button>
          </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <StatCard 
          title="Pendentes" 
          value={pending.length} 
          icon={Clock} 
          color="bg-yellow-500 text-yellow-600"
          onClick={() => navigate('/active')}
        />
        <StatCard 
          title="Finalizadas" 
          value={completed.length} 
          icon={CheckCircle} 
          color="bg-green-500 text-green-600"
          onClick={() => navigate('/history')}
        />
        <StatCard 
          title="Meta Diária" 
          value={deliveries.length} 
          icon={TrendingUp} 
          color="bg-purple-500 text-purple-600" 
        />
        <StatCard 
          title="Eficiência" 
          value={efficiency} 
          icon={Package} 
          color="bg-blue-500 text-blue-600" 
        />
      </div>

      <div>
        <h2 className="text-sm font-bold dark:text-white mb-3 uppercase tracking-wider text-gray-500">Última Atividade</h2>
        {deliveries.length === 0 ? (
           <div className="text-center py-6 text-gray-400 text-sm italic">
               Nenhuma atividade registrada hoje.
           </div>
        ) : (
            <div className="space-y-2">
                {deliveries.slice(0, 3).map(delivery => (
                    <div key={delivery.id} className="flex items-center justify-between p-3 bg-white dark:bg-dark-surface rounded-xl border border-gray-100 dark:border-dark-border">
                        <div className="flex items-center gap-3 overflow-hidden">
                            <div className={`w-2 h-2 rounded-full shrink-0 ${delivery.status === DeliveryStatus.COMPLETED ? 'bg-green-500' : 'bg-yellow-500'}`}></div>
                            <div className="min-w-0">
                                <p className="text-sm font-bold dark:text-white truncate">{delivery.customerName}</p>
                                <p className="text-xs text-gray-500 truncate">{delivery.address.fullAddress}</p>
                            </div>
                        </div>
                        <span className="text-xs font-mono text-gray-400">
                            {new Date(delivery.completedAt || delivery.createdAt).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                        </span>
                    </div>
                ))}
            </div>
        )}
      </div>
    </div>
  );
};

export default Home;