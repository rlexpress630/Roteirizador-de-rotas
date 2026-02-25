import React, { useState, useEffect } from 'react';
import { useDelivery } from '../context/DeliveryContext';
import { Button, Input, Card } from '../components/UIComponents';
import { Bike, ArrowRight, MapPin } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const Login = () => {
  const { login, user } = useDelivery();
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (user) {
        navigate('/', { replace: true });
    }
  }, [user, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    setIsLoading(true);
    // Simular um pequeno delay de login para UX
    await new Promise(resolve => setTimeout(resolve, 800));
    
    login(name);
    // The useEffect will handle navigation when 'user' state updates, 
    // but we can also navigate explicitly if needed.
    navigate('/');
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-dark-bg flex flex-col items-center justify-center p-6 relative overflow-hidden">
       {/* Background Decoration */}
       <div className="absolute top-[-10%] right-[-10%] w-64 h-64 bg-primary/10 rounded-full blur-3xl"></div>
       <div className="absolute bottom-[-10%] left-[-10%] w-64 h-64 bg-blue-500/10 rounded-full blur-3xl"></div>

       <div className="w-full max-w-sm z-10">
          <div className="text-center mb-10">
              <div className="inline-flex items-center justify-center w-20 h-20 bg-white dark:bg-dark-surface rounded-3xl shadow-xl mb-6 relative">
                  <div className="absolute inset-0 bg-gradient-to-tr from-primary/20 to-transparent rounded-3xl"></div>
                  <Bike className="w-10 h-10 text-primary" />
                  <div className="absolute -bottom-2 -right-2 bg-green-500 text-white p-1.5 rounded-full border-4 border-gray-50 dark:border-dark-bg">
                    <MapPin className="w-3 h-3" />
                  </div>
              </div>
              <h1 className="text-3xl font-black italic tracking-tighter text-gray-900 dark:text-white mb-2">
                RL <span className="text-primary">EXPRESS</span>
              </h1>
              <p className="text-gray-500 dark:text-gray-400">Gestão Inteligente de Entregas</p>
          </div>

          <Card className="shadow-xl border-0 ring-1 ring-gray-100 dark:ring-white/5">
              <form onSubmit={handleSubmit} className="space-y-6">
                  <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                          Identificação do Motoboy
                      </label>
                      <input
                          type="text"
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          placeholder="Seu nome ou apelido"
                          className="w-full px-4 py-3.5 rounded-xl bg-gray-50 dark:bg-black/20 border border-gray-200 dark:border-dark-border focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition-all dark:text-white text-lg"
                          autoFocus
                      />
                  </div>

                  <Button 
                    type="submit" 
                    className="w-full h-14 text-lg bg-gray-900 dark:bg-white dark:text-black hover:bg-gray-800 dark:hover:bg-gray-200 shadow-none"
                    disabled={!name.trim()}
                    isLoading={isLoading}
                  >
                      {isLoading ? 'Iniciando...' : (
                        <>
                            Iniciar Turno <ArrowRight className="w-5 h-5 ml-2" />
                        </>
                      )}
                  </Button>
              </form>
          </Card>

          <p className="text-center text-xs text-gray-400 mt-8">
              v1.0.0 • Acesso seguro
          </p>
       </div>
    </div>
  );
};

export default Login;