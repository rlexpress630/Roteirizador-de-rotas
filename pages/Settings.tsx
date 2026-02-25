import React from 'react';
import { useDelivery } from '../context/DeliveryContext';
import { Card, Button } from '../components/UIComponents';
import { Moon, Sun, Trash2, LogOut, Shield, Database, User } from 'lucide-react';

import { useNavigate } from 'react-router-dom';

const Settings = () => {
  const { isDarkMode, toggleTheme, clearHistory, logout, user } = useDelivery();
  const navigate = useNavigate();

  const handleLogout = () => {
    if (window.confirm("Deseja realmente sair do aplicativo?")) {
        logout();
    }
  };

  const SettingItem = ({ icon: Icon, label, action, danger = false }: any) => (
    <button 
      onClick={action}
      className="w-full flex items-center justify-between p-4 bg-white dark:bg-dark-surface border-b border-gray-100 dark:border-dark-border last:border-0 hover:bg-gray-50 dark:hover:bg-white/5 transition-colors"
    >
      <div className="flex items-center gap-3">
        <div className={`p-2 rounded-lg ${danger ? 'bg-red-100 text-red-600' : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400'}`}>
          <Icon className="w-5 h-5" />
        </div>
        <span className={`font-medium ${danger ? 'text-red-600' : 'text-gray-900 dark:text-white'}`}>{label}</span>
      </div>
    </button>
  );

  return (
    <div className="p-6 pb-24">
      <h1 className="text-2xl font-bold dark:text-white mb-6">Ajustes</h1>

      <div className="space-y-6">
        {/* Profile Teaser */}
        <div 
            onClick={() => navigate('/profile')}
            className="flex items-center gap-4 p-4 bg-white dark:bg-dark-surface rounded-2xl border border-gray-100 dark:border-dark-border cursor-pointer hover:bg-gray-50 dark:hover:bg-white/5 transition-colors"
        >
            <div className="w-12 h-12 rounded-full overflow-hidden border-2 border-primary">
                <img src={user?.avatar || "https://picsum.photos/100/100"} className="w-full h-full object-cover" />
            </div>
            <div className="flex-1">
                <h3 className="font-bold text-gray-900 dark:text-white">{user?.name}</h3>
                <p className="text-xs text-gray-500">Ver perfil completo</p>
            </div>
            <div className="p-2 bg-gray-100 dark:bg-white/10 rounded-full">
                <User className="w-5 h-5 text-gray-400" />
            </div>
        </div>

        <section>
          <h2 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2 ml-1">Aparência</h2>
          <Card className="p-0 overflow-hidden">
            <SettingItem 
              icon={isDarkMode ? Sun : Moon} 
              label={isDarkMode ? "Modo Claro" : "Modo Escuro"} 
              action={toggleTheme} 
            />
          </Card>
        </section>

        <section>
          <h2 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2 ml-1">Dados & Armazenamento</h2>
          <Card className="p-0 overflow-hidden">
            <SettingItem 
              icon={Database} 
              label="Backup na Nuvem" 
              action={() => alert('Backup iniciado...')} 
            />
            <SettingItem 
              icon={Trash2} 
              label="Limpar Entregas Pendentes" 
              action={() => {
                if(window.confirm('Isso apagará todas as entregas PENDENTES. Continuar?')) clearHistory();
              }}
              danger 
            />
          </Card>
        </section>

        <section>
          <h2 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2 ml-1">Conta</h2>
          <Card className="p-0 overflow-hidden">
            <SettingItem icon={Shield} label="Privacidade & Segurança" action={() => {}} />
            <SettingItem icon={LogOut} label="Sair do Aplicativo" action={handleLogout} danger />
          </Card>
        </section>

        <div className="text-center text-xs text-gray-400 mt-8">
          RL EXPRESS v1.0.0<br/>
          Desenvolvido com React & Gemini AI
        </div>
      </div>
    </div>
  );
};

export default Settings;