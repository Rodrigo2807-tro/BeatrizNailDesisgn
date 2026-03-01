import React, { useState, useEffect } from 'react';
import { X, Calendar as CalendarIcon } from 'lucide-react';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { useAppStore } from '../store';
import { clsx } from 'clsx';

export function DailySummaryNotification() {
  const [isVisible, setIsVisible] = useState(false);
  const configuracoes = useAppStore(state => state.configuracoes);
  const agendamentos = useAppStore(state => state.agendamentos);
  const clientes = useAppStore(state => state.clientes);

  useEffect(() => {
    // Check if already shown today
    const today = format(new Date(), 'yyyy-MM-dd');
    const lastShown = localStorage.getItem('lastDailySummaryShown');

    if (lastShown !== today) {
      // Show notification
      setIsVisible(true);
      localStorage.setItem('lastDailySummaryShown', today);

      // Auto hide after 10 seconds
      const timer = setTimeout(() => {
        setIsVisible(false);
      }, 10000);

      return () => clearTimeout(timer);
    }
  }, []);

  if (!isVisible) return null;

  const hojeStr = format(new Date(), 'yyyy-MM-dd');
  const agendamentosHoje = agendamentos.filter(a => a.data === hojeStr);
  const pendentes = agendamentosHoje.filter(a => a.status === 'pendente').length;
  const confirmados = agendamentosHoje.filter(a => a.status === 'confirmado').length;

  return (
    <div className="fixed top-4 right-4 sm:top-6 sm:right-6 z-50 animate-in slide-in-from-top-5 fade-in duration-500 max-w-sm w-full">
      <div className="card-premium !p-5 relative overflow-hidden">
        {/* Decorative background */}
        <div className="absolute -right-10 -top-10 w-32 h-32 bg-rose-50 rounded-full blur-2xl opacity-50 pointer-events-none" />
        
        <button 
          onClick={() => setIsVisible(false)}
          className="absolute top-3 right-3 p-1.5 text-rose-300 hover:text-rose-500 hover:bg-rose-50 rounded-full transition-colors"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="flex items-start gap-4 relative z-10">
          <div className="w-12 h-12 rounded-xl bg-rose-100 flex items-center justify-center shrink-0 text-rose-500">
            <CalendarIcon className="w-6 h-6" />
          </div>
          
          <div>
            <h3 className="font-display font-bold text-lg text-marsala-900 leading-tight">
              Bom dia, {configuracoes.perfil.nome.split(' ')[0]}!
            </h3>
            <p className="text-sm text-rose-400 mt-1 font-medium">
              Resumo de hoje, {format(new Date(), "d 'de' MMMM", { locale: ptBR })}
            </p>
            
            <div className="mt-3 space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="text-marsala-900 font-medium">Total de agendamentos:</span>
                <span className="font-bold text-rose-500 bg-rose-50 px-2 py-0.5 rounded-md">{agendamentosHoje.length}</span>
              </div>
              
              {agendamentosHoje.length > 0 && (
                <div className="flex gap-2 mt-2">
                  <div className="flex-1 bg-green-50 rounded-lg p-2 text-center border-2 border-green-100">
                    <span className="block text-[10px] text-green-600 font-bold uppercase tracking-wider mb-0.5">Confirmados</span>
                    <span className="text-lg font-bold text-green-700">{confirmados}</span>
                  </div>
                  <div className="flex-1 bg-yellow-50 rounded-lg p-2 text-center border-2 border-yellow-100">
                    <span className="block text-[10px] text-yellow-600 font-bold uppercase tracking-wider mb-0.5">Pendentes</span>
                    <span className="text-lg font-bold text-yellow-700">{pendentes}</span>
                  </div>
                </div>
              )}
              
              {agendamentosHoje.length === 0 && (
                <p className="text-sm text-rose-400 italic mt-2">Nenhum agendamento para hoje ainda.</p>
              )}
            </div>
          </div>
        </div>
        
        {/* Progress bar for the 10s timer */}
        <div className="absolute bottom-0 left-0 h-1 bg-rose-100 w-full">
          <div 
            className="h-full bg-rose-500" 
            style={{ 
              animation: 'shrink 10s linear forwards',
              transformOrigin: 'left'
            }} 
          />
        </div>
        <style>{`
          @keyframes shrink {
            from { transform: scaleX(1); }
            to { transform: scaleX(0); }
          }
        `}</style>
      </div>
    </div>
  );
}
