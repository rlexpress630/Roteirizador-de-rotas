import React from 'react';
import { useDelivery } from '../context/DeliveryContext';
import { Card, Button } from '../components/UIComponents';
import { User, Star, DollarSign, Award, Bike, Settings, ChevronRight, MapPin, Calendar, ShieldCheck, LogOut } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const CourierProfile = () => {
  const { user, deliveries, logout } = useDelivery();
  const navigate = useNavigate();

  const handleLogout = () => {
    if (window.confirm("Deseja realmente sair e encerrar o turno?")) {
      logout();
    }
  };

  // Mock data for profile
  const stats = {
    rating: 4.92,
    totalDeliveries: deliveries.filter(d => d.status === 'COMPLETED').length + 142, // Mock historical data
    level: 'Ouro',
    joinDate: 'Jan 2024',
    vehicle: 'Honda CG 160 Titan',
    plate: 'ABC-1234'
  };

  const earnings = {
    today: 145.50,
    week: 890.00,
    month: 3450.00
  };

  return (
    <div className="p-4 pb-24 space-y-6">
      {/* Profile Header */}
      <div className="flex flex-col items-center pt-4">
        <div className="relative">
          <div className="w-24 h-24 rounded-full border-4 border-white dark:border-dark-surface shadow-xl overflow-hidden">
            <img 
              src={user?.avatar || "https://picsum.photos/200/200"} 
              alt="Profile" 
              className="w-full h-full object-cover"
            />
          </div>
          <div className="absolute bottom-0 right-0 bg-green-500 text-white p-1.5 rounded-full border-2 border-white dark:border-dark-bg">
            <ShieldCheck className="w-4 h-4" />
          </div>
        </div>
        <h1 className="mt-3 text-xl font-bold dark:text-white">{user?.name || 'Motoboy Parceiro'}</h1>
        <div className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
          <span className="flex items-center gap-1">
            <Star className="w-4 h-4 text-yellow-500 fill-current" />
            {stats.rating}
          </span>
          <span>•</span>
          <span className="text-primary font-medium">{stats.level}</span>
        </div>
      </div>

      {/* Earnings Cards */}
      <div className="grid grid-cols-3 gap-3">
        <Card className="p-3 text-center bg-green-50 dark:bg-green-900/10 border-green-100 dark:border-green-900/30">
          <p className="text-[10px] text-gray-500 uppercase font-bold">Hoje</p>
          <p className="text-lg font-black text-green-700 dark:text-green-400">
            <span className="text-xs align-top">R$</span>{earnings.today.toFixed(0)}
          </p>
        </Card>
        <Card className="p-3 text-center">
          <p className="text-[10px] text-gray-500 uppercase font-bold">Semana</p>
          <p className="text-lg font-black text-gray-900 dark:text-white">
            <span className="text-xs align-top">R$</span>{earnings.week.toFixed(0)}
          </p>
        </Card>
        <Card className="p-3 text-center">
          <p className="text-[10px] text-gray-500 uppercase font-bold">Mês</p>
          <p className="text-lg font-black text-gray-900 dark:text-white">
            <span className="text-xs align-top">R$</span>{earnings.month.toFixed(0)}
          </p>
        </Card>
      </div>

      {/* Vehicle Info */}
      <Card className="p-4 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-gray-100 dark:bg-white/5 rounded-full">
            <Bike className="w-6 h-6 text-gray-700 dark:text-gray-300" />
          </div>
          <div>
            <p className="text-sm text-gray-500 font-medium">Veículo Principal</p>
            <p className="font-bold dark:text-white">{stats.vehicle}</p>
            <p className="text-xs text-gray-400 bg-gray-100 dark:bg-white/10 px-2 py-0.5 rounded w-fit mt-1">
              {stats.plate}
            </p>
          </div>
        </div>
        <Button variant="ghost" className="text-primary text-sm">Alterar</Button>
      </Card>

      {/* Menu Options */}
      <div className="space-y-2">
        <h3 className="text-xs font-bold text-gray-500 uppercase tracking-wider ml-1 mb-2">Geral</h3>
        
        <button 
          onClick={() => navigate('/history')}
          className="w-full flex items-center justify-between p-4 bg-white dark:bg-dark-surface rounded-xl border border-gray-100 dark:border-dark-border hover:bg-gray-50 dark:hover:bg-white/5 transition-colors"
        >
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-50 dark:bg-blue-900/20 text-blue-600 rounded-lg">
              <Calendar className="w-5 h-5" />
            </div>
            <span className="font-medium dark:text-white">Histórico de Corridas</span>
          </div>
          <ChevronRight className="w-5 h-5 text-gray-400" />
        </button>

        <button className="w-full flex items-center justify-between p-4 bg-white dark:bg-dark-surface rounded-xl border border-gray-100 dark:border-dark-border hover:bg-gray-50 dark:hover:bg-white/5 transition-colors">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-purple-50 dark:bg-purple-900/20 text-purple-600 rounded-lg">
              <Award className="w-5 h-5" />
            </div>
            <span className="font-medium dark:text-white">Conquistas & Nível</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-purple-600 bg-purple-50 px-2 py-1 rounded">Ouro</span>
            <ChevronRight className="w-5 h-5 text-gray-400" />
          </div>
        </button>

        <button 
          onClick={() => navigate('/settings')}
          className="w-full flex items-center justify-between p-4 bg-white dark:bg-dark-surface rounded-xl border border-gray-100 dark:border-dark-border hover:bg-gray-50 dark:hover:bg-white/5 transition-colors"
        >
          <div className="flex items-center gap-3">
            <div className="p-2 bg-gray-100 dark:bg-white/10 text-gray-600 dark:text-gray-400 rounded-lg">
              <Settings className="w-5 h-5" />
            </div>
            <span className="font-medium dark:text-white">Configurações</span>
          </div>
          <ChevronRight className="w-5 h-5 text-gray-400" />
        </button>

        <button 
          onClick={handleLogout}
          className="w-full flex items-center justify-between p-4 bg-white dark:bg-dark-surface rounded-xl border border-gray-100 dark:border-dark-border hover:bg-red-50 dark:hover:bg-red-900/10 transition-colors group"
        >
          <div className="flex items-center gap-3">
            <div className="p-2 bg-red-50 dark:bg-red-900/20 text-red-600 rounded-lg group-hover:bg-red-100 dark:group-hover:bg-red-900/30 transition-colors">
              <LogOut className="w-5 h-5" />
            </div>
            <span className="font-medium text-red-600 dark:text-red-400">Sair da Conta</span>
          </div>
        </button>
      </div>

      {/* Footer Info */}
      <div className="text-center pt-4">
        <p className="text-xs text-gray-400">Membro desde {stats.joinDate}</p>
      </div>
    </div>
  );
};

export default CourierProfile;
