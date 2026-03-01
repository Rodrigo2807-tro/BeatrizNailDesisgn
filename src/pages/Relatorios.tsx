import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell, PieChart, Pie } from 'recharts';
import { BarChart3, TrendingUp, Users, Calendar, DollarSign, Award } from 'lucide-react';
import { useAppStore } from '../store';
import { clsx } from 'clsx';

export function Relatorios() {
  const agendamentos = useAppStore((state) => state.agendamentos);
  const clientes = useAppStore((state) => state.clientes);
  const financeiro = useAppStore((state) => state.financeiro);
  const servicos = useAppStore((state) => state.servicos);

  // Metrics
  const totalAgendamentos = agendamentos.length;
  const faturamentoTotal = financeiro
    .filter(f => f.tipo === 'entrada')
    .reduce((acc, curr) => acc + curr.valor, 0);
  const ticketMedio = totalAgendamentos > 0 ? faturamentoTotal / totalAgendamentos : 0;
  const novasClientes = clientes.length;

  // Chart Data: Faturamento por Categoria
  const faturamentoPorCategoria = servicos.map(s => {
    const total = agendamentos
      .filter(a => a.servicoId === s.id)
      .length * s.valor;
    return { name: s.nome, value: total };
  }).filter(item => item.value > 0);

  // Chart Data: Agendamentos por Status
  const statusData = [
    { name: 'Confirmados', value: agendamentos.filter(a => a.status === 'confirmado').length },
    { name: 'Pendentes', value: agendamentos.filter(a => a.status === 'pendente').length },
    { name: 'Cancelados', value: agendamentos.filter(a => a.status === 'cancelado').length },
  ].filter(item => item.value > 0);

  const COLORS = ['#e11d48', '#fbbf24', '#94a3b8'];

  return (
    <div className="space-y-8 pb-24 lg:pb-0">
      {/* Header */}
      <div>
        <h1 className="text-4xl font-display text-marsala-900 font-bold">Relatórios</h1>
        <p className="text-rose-400 mt-2 font-medium">Analise o desempenho do seu negócio</p>
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="card-premium !p-6">
          <div className="w-12 h-12 bg-rose-50 rounded-2xl flex items-center justify-center text-rose-500 mb-4">
            <Calendar className="w-6 h-6" />
          </div>
          <p className="label-premium">Total Agendamentos</p>
          <p className="text-3xl font-display font-bold text-marsala-900 mt-1">{totalAgendamentos}</p>
        </div>

        <div className="card-premium !p-6">
          <div className="w-12 h-12 bg-gold-50 rounded-2xl flex items-center justify-center text-gold-500 mb-4">
            <DollarSign className="w-6 h-6" />
          </div>
          <p className="label-premium">Faturamento Total</p>
          <p className="text-3xl font-display font-bold text-marsala-900 mt-1">R$ {faturamentoTotal.toFixed(0)}</p>
        </div>

        <div className="card-premium !p-6">
          <div className="w-12 h-12 bg-lavender-50 rounded-2xl flex items-center justify-center text-lavender-500 mb-4">
            <TrendingUp className="w-6 h-6" />
          </div>
          <p className="label-premium">Ticket Médio</p>
          <p className="text-3xl font-display font-bold text-marsala-900 mt-1">R$ {ticketMedio.toFixed(0)}</p>
        </div>

        <div className="card-premium !p-6">
          <div className="w-12 h-12 bg-rose-50 rounded-2xl flex items-center justify-center text-rose-500 mb-4">
            <Users className="w-6 h-6" />
          </div>
          <p className="label-premium">Novas Clientes</p>
          <p className="text-3xl font-display font-bold text-marsala-900 mt-1">{novasClientes}</p>
        </div>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Faturamento por Serviço */}
        <div className="card-premium">
          <h3 className="font-display text-2xl font-bold text-marsala-900 mb-8 flex items-center gap-3">
            <Award className="w-6 h-6 text-rose-400" />
            Faturamento por Serviço
          </h3>
          <div className="h-80 w-full">
            {faturamentoPorCategoria.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={faturamentoPorCategoria}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis 
                    dataKey="name" 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{ fill: '#94a3b8', fontSize: 12 }}
                  />
                  <YAxis 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{ fill: '#94a3b8', fontSize: 12 }}
                    tickFormatter={(value) => `R$${value}`}
                  />
                  <Tooltip 
                    contentStyle={{ borderRadius: '1rem', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                    cursor={{ fill: '#f8fafc' }}
                  />
                  <Bar dataKey="value" fill="#e11d48" radius={[8, 8, 0, 0]} barSize={40} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-rose-300">
                <BarChart3 className="w-12 h-12 mb-4 opacity-20" />
                <p>Sem dados suficientes para gerar o gráfico</p>
              </div>
            )}
          </div>
        </div>

        {/* Status dos Agendamentos */}
        <div className="card-premium">
          <h3 className="font-display text-2xl font-bold text-marsala-900 mb-8 flex items-center gap-3">
            <BarChart3 className="w-6 h-6 text-rose-400" />
            Status dos Agendamentos
          </h3>
          <div className="h-80 w-full flex items-center justify-center">
            {statusData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={statusData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={100}
                    paddingAngle={8}
                    dataKey="value"
                  >
                    {statusData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ borderRadius: '1rem', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                  />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-rose-300">
                <BarChart3 className="w-12 h-12 mb-4 opacity-20" />
                <p>Sem dados suficientes para gerar o gráfico</p>
              </div>
            )}
          </div>
          <div className="flex justify-center gap-6 mt-4">
            {statusData.map((item, index) => (
              <div key={item.name} className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full" style={{ backgroundColor: COLORS[index % COLORS.length] }}></div>
                <span className="text-xs font-bold text-marsala-600 uppercase tracking-widest">{item.name}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
