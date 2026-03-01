import { useState } from 'react';
import { Users, Calendar, DollarSign, TrendingUp, Clock, Phone, ArrowRight, Star, Activity, Edit2, Check } from 'lucide-react';
import { useAppStore } from '../store';
import { format, startOfWeek, addDays } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { Link } from 'react-router-dom';
import { clsx } from 'clsx';

export function Dashboard() {
  const agendamentos = useAppStore((state) => state.agendamentos);
  const clientes = useAppStore((state) => state.clientes);
  const servicos = useAppStore((state) => state.servicos);
  const financeiro = useAppStore((state) => state.financeiro);
  const configuracoes = useAppStore((state) => state.configuracoes);
  const metaFaturamentoMensal = useAppStore((state) => state.metaFaturamentoMensal);
  const setMetaFaturamentoMensal = useAppStore((state) => state.setMetaFaturamentoMensal);
  
  const [isEditingMeta, setIsEditingMeta] = useState(false);
  const [tempMeta, setTempMeta] = useState(metaFaturamentoMensal.toString());

  const handleSaveMeta = () => {
    const value = parseFloat(tempMeta);
    if (!isNaN(value) && value > 0) {
      setMetaFaturamentoMensal(value);
    }
    setIsEditingMeta(false);
  };

  const primeiroNome = configuracoes?.perfil?.nome?.split(' ')[0] || 'Nathalia';

  const hoje = new Date().toISOString().split('T')[0];
  const agendamentosHoje = agendamentos.filter(a => a.data === hoje);
  
  const faturamentoManualHoje = financeiro
    .filter(f => f.data === hoje && f.tipo === 'entrada')
    .reduce((acc, curr) => acc + curr.valor, 0);

  const faturamentoAgendamentosHoje = agendamentosHoje
    .filter(a => a.status === 'concluido')
    .reduce((acc, apt) => {
      const servico = servicos.find(s => s.id === apt.servicoId);
      return acc + (servico?.valor || 0);
    }, 0);

  const faturamentoHoje = faturamentoManualHoje + faturamentoAgendamentosHoje;

  // Calculate dynamic weekly summary
  const startOfCurrentWeek = startOfWeek(new Date(), { weekStartsOn: 1 });
  const endOfCurrentWeek = addDays(startOfCurrentWeek, 6);
  
  const agendamentosSemana = agendamentos.filter(a => {
    const aptDate = new Date(a.data + 'T00:00:00');
    return aptDate >= startOfCurrentWeek && aptDate <= endOfCurrentWeek;
  });

  const totalAgendamentosSemana = agendamentosSemana.length;
  
  // Ticket Médio calculation
  const agendamentosConcluidosTotal = agendamentos.filter(a => a.status === 'concluido');
  const faturamentoTotalConcluido = agendamentosConcluidosTotal.reduce((acc, apt) => {
    const servico = servicos.find(s => s.id === apt.servicoId);
    return acc + (servico?.valor || 0);
  }, 0);
  const ticketMedio = agendamentosConcluidosTotal.length > 0 ? faturamentoTotalConcluido / agendamentosConcluidosTotal.length : 0;

  // Calculate weekly revenue (Manual + Appointments)
  const faturamentoManualSemana = financeiro
    .filter(f => {
      const d = new Date(f.data + 'T00:00:00');
      return f.tipo === 'entrada' && d >= startOfCurrentWeek && d <= endOfCurrentWeek;
    })
    .reduce((acc, curr) => acc + curr.valor, 0);

  const faturamentoAgendamentosSemana = agendamentosSemana
    .filter(a => a.status === 'concluido')
    .reduce((total, apt) => {
      const servico = servicos.find(s => s.id === apt.servicoId);
      return total + (servico?.valor || 0);
    }, 0);

  const faturamentoAtual = faturamentoManualSemana + faturamentoAgendamentosSemana;
  
  const percentualFaturamento = Math.min((faturamentoAtual / metaFaturamentoMensal) * 100, 100);

  // Daily revenue for the week (for the new section)
  const dailyRevenue = Array.from({ length: 7 }).map((_, i) => {
    const day = addDays(startOfCurrentWeek, i);
    const dayStr = format(day, 'yyyy-MM-dd');
    
    const revManual = financeiro
      .filter(f => f.data === dayStr && f.tipo === 'entrada')
      .reduce((acc, curr) => acc + curr.valor, 0);
    
    const revApts = agendamentos
      .filter(a => a.data === dayStr && a.status === 'concluido')
      .reduce((acc, apt) => {
        const servico = servicos.find(s => s.id === apt.servicoId);
        return acc + (servico?.valor || 0);
      }, 0);
    
    return {
      label: format(day, 'EEE', { locale: ptBR }).substring(0, 3),
      value: revManual + revApts
    };
  });
  const maxDailyRevenue = Math.max(...dailyRevenue.map(d => d.value), 1);

  // Pending appointments for tomorrow
  const amanhaStr = format(addDays(new Date(), 1), 'yyyy-MM-dd');
  const pendentesAmanha = agendamentos.filter(a => a.data === amanhaStr && a.status === 'pendente').length;

  return (
    <div className="space-y-8 pb-24 lg:pb-0">
      <div className="relative overflow-hidden rounded-[3rem] bg-white border-2 border-rose-100/50 premium-shadow p-8 sm:p-10 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6">
        <div className="absolute top-0 right-0 w-64 h-64 bg-rose-50 rounded-full -mr-32 -mt-32 opacity-50"></div>
        <div className="absolute bottom-0 left-0 w-32 h-32 bg-lavender-50 rounded-full -ml-16 -mb-16 opacity-30"></div>
        
        <div className="relative z-10">
          <h1 className="text-4xl sm:text-5xl font-display text-marsala-900 font-bold tracking-tight">
            Olá, <span className="text-rose-500">{primeiroNome}</span>!
          </h1>
          <p className="text-rose-400 mt-2 font-medium text-lg">Aqui está a visão geral do seu negócio.</p>
        </div>
        
        <div className="relative z-10 text-left sm:text-right bg-nude-50/50 backdrop-blur-sm px-6 py-4 rounded-3xl border border-rose-100/50">
          <p className="text-[10px] text-rose-400 font-bold uppercase tracking-[0.2em] mb-1">Hoje</p>
          <p className="text-2xl text-marsala-900 font-serif italic">
            {format(new Date(), "dd 'de' MMMM", { locale: ptBR })}
          </p>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
        <div className="card-premium !p-5 sm:!p-6 group">
          <div className="flex justify-between items-start mb-4 sm:mb-6">
            <div className="p-3 bg-rose-50 rounded-2xl group-hover:bg-rose-500 group-hover:text-white transition-colors duration-500">
              <Calendar className="w-5 h-5 sm:w-6 sm:h-6" />
            </div>
          </div>
          <p className="label-premium">Agendamentos Hoje</p>
          <p className="text-2xl sm:text-3xl font-display font-bold text-marsala-900 mt-1">{agendamentosHoje.length}</p>
        </div>
        
        <div className="card-premium !p-5 sm:!p-6 group">
          <div className="flex justify-between items-start mb-4 sm:mb-6">
            <div className="p-3 bg-green-50 rounded-2xl group-hover:bg-green-500 group-hover:text-white transition-colors duration-500">
              <DollarSign className="w-5 h-5 sm:w-6 sm:h-6 text-green-600 group-hover:text-white" />
            </div>
          </div>
          <p className="label-premium">Faturamento Hoje</p>
          <p className="text-2xl sm:text-3xl font-display font-bold text-marsala-900 mt-1">R$ {faturamentoHoje.toFixed(2).replace('.', ',')}</p>
        </div>

        <div className="card-premium !p-5 sm:!p-6 group">
          <div className="flex justify-between items-start mb-4 sm:mb-6">
            <div className="p-3 bg-lavender-50 rounded-2xl group-hover:bg-lavender-500 group-hover:text-white transition-colors duration-500">
              <Users className="w-5 h-5 sm:w-6 sm:h-6" />
            </div>
          </div>
          <p className="label-premium">Total Clientes</p>
          <p className="text-2xl sm:text-3xl font-display font-bold text-marsala-900 mt-1">{clientes.length}</p>
        </div>

        <div className="card-premium !p-5 sm:!p-6 group">
          <div className="flex justify-between items-start mb-4 sm:mb-6">
            <div className="p-3 bg-gold-50 rounded-2xl group-hover:bg-gold-500 group-hover:text-white transition-colors duration-500">
              <TrendingUp className="w-5 h-5 sm:w-6 sm:h-6 text-gold-600 group-hover:text-white" />
            </div>
          </div>
          <p className="label-premium">Ticket Médio</p>
          <p className="text-2xl sm:text-3xl font-display font-bold text-marsala-900 mt-1">R$ {ticketMedio.toFixed(2).replace('.', ',')}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Desempenho Semanal */}
        <div className="lg:col-span-2 card-premium flex flex-col">
          <div className="flex justify-between items-center mb-6">
            <h2 className="font-display text-2xl font-bold text-marsala-900">Desempenho Semanal</h2>
            <Activity className="w-6 h-6 text-rose-300" />
          </div>
          
          <div className="flex-1 flex flex-col justify-center space-y-6">
            <div className="bg-nude-50 rounded-3xl p-6 border-2 border-rose-100/30">
              <div className="flex justify-between items-center mb-4">
                <span className="label-premium !mb-0">Receita Diária (Semana)</span>
                <span className="text-marsala-900 font-bold text-xs">Total: R$ {faturamentoAtual.toFixed(2).replace('.', ',')}</span>
              </div>
              <div className="grid grid-cols-7 h-24 gap-1">
                {dailyRevenue.map((day, idx) => (
                  <div key={idx} className="flex flex-col items-center gap-2">
                    <div className="flex-1 w-full flex items-end">
                      <div 
                        className="w-full bg-rose-400 rounded-t-lg transition-all duration-500 relative group/bar"
                        style={{ height: `${(day.value / maxDailyRevenue) * 100}%`, minHeight: day.value > 0 ? '4px' : '0' }}
                      >
                        <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-marsala-900 text-white text-[10px] py-1 px-2 rounded opacity-0 group-hover/bar:opacity-100 transition-opacity whitespace-nowrap z-10">
                          R$ {day.value.toFixed(0)}
                        </div>
                      </div>
                    </div>
                    <span className="text-[9px] font-bold text-rose-300 uppercase truncate w-full text-center">{day.label}</span>
                  </div>
                ))}
              </div>
            </div>
            
            <div className="bg-nude-50 rounded-3xl p-6 border-2 border-rose-100/30">
              <div className="flex justify-between items-center mb-2">
                <div className="flex items-center gap-2">
                  <span className="label-premium !mb-0">Meta de Faturamento</span>
                  {isEditingMeta ? (
                    <div className="flex items-center gap-1">
                      <span className="text-rose-400 text-xs font-bold">R$</span>
                      <input 
                        type="number" 
                        value={tempMeta}
                        onChange={(e) => setTempMeta(e.target.value)}
                        className="w-20 px-2 py-0.5 text-xs rounded border-2 border-rose-200 focus:outline-none focus:ring-2 focus:ring-rose-100"
                        autoFocus
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') handleSaveMeta();
                        }}
                      />
                      <button onClick={handleSaveMeta} className="p-1 text-green-600 hover:bg-green-50 rounded">
                        <Check className="w-3 h-3" />
                      </button>
                    </div>
                  ) : (
                    <div className="flex items-center gap-1 cursor-pointer group" onClick={() => {
                      setTempMeta(metaFaturamentoMensal.toString());
                      setIsEditingMeta(true);
                    }}>
                      <span className="text-rose-400 font-bold uppercase tracking-wider text-xs">(R$ {metaFaturamentoMensal})</span>
                      <Edit2 className="w-3 h-3 text-rose-300 opacity-0 group-hover:opacity-100 transition-opacity" />
                    </div>
                  )}
                </div>
                <span className="text-marsala-900 font-bold">R$ {faturamentoAtual.toFixed(2).replace('.', ',')}</span>
              </div>
              <div className="w-full bg-rose-100/50 rounded-full h-4 overflow-hidden border-2 border-rose-100/50 shadow-inner">
                <div 
                  className="h-full rounded-full transition-all duration-1000 relative overflow-hidden"
                  style={{ 
                    width: `${percentualFaturamento}%`,
                    background: 'linear-gradient(90deg, #34d399 0%, #10b981 100%)',
                    boxShadow: '0 0 10px rgba(16, 185, 129, 0.5)'
                  }}
                >
                  <div className="absolute inset-0 bg-white/20 w-full h-full" style={{ animation: 'shimmer 2s infinite' }}></div>
                </div>
              </div>
            </div>

            {pendentesAmanha > 0 && (
              <div className="rounded-3xl p-6 text-white shadow-lg bg-yellow-500 shadow-yellow-200/50 mt-4">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center backdrop-blur-sm shrink-0">
                    <Clock className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <p className="font-bold text-lg">Atenção para Amanhã</p>
                    <p className="text-white/90 text-sm">
                      Você tem {pendentesAmanha} agendamento{pendentesAmanha > 1 ? 's' : ''} pendente{pendentesAmanha > 1 ? 's' : ''} aguardando confirmação.
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Ações Rápidas */}
        <div className="card-premium">
          <h2 className="font-display text-2xl font-bold text-marsala-900 mb-6">Ações Rápidas</h2>
          <div className="flex flex-col gap-4">
            <Link to="/agenda" className="p-4 rounded-2xl bg-rose-50 border-2 border-rose-100/50 hover:bg-rose-100 transition-all group flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center shadow-sm border border-rose-100 text-rose-500">
                  <Calendar className="w-5 h-5" />
                </div>
                <span className="font-bold text-marsala-900">Novo Agendamento</span>
              </div>
              <ArrowRight className="w-5 h-5 text-rose-300 group-hover:text-rose-500 transition-colors" />
            </Link>
            
            <Link to="/financeiro" className="p-4 rounded-2xl bg-green-50 border-2 border-green-100/50 hover:bg-green-100 transition-all group flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center shadow-sm border border-green-100 text-green-600">
                  <DollarSign className="w-5 h-5" />
                </div>
                <span className="font-bold text-marsala-900">Lançar Finança</span>
              </div>
              <ArrowRight className="w-5 h-5 text-green-300 group-hover:text-green-600 transition-colors" />
            </Link>

            <Link to="/clientes" className="p-4 rounded-2xl bg-lavender-50 border-2 border-lavender-100/50 hover:bg-lavender-100 transition-all group flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center shadow-sm border border-lavender-100 text-lavender-500">
                  <Users className="w-5 h-5" />
                </div>
                <span className="font-bold text-marsala-900">Nova Cliente</span>
              </div>
              <ArrowRight className="w-5 h-5 text-lavender-300 group-hover:text-lavender-500 transition-colors" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
