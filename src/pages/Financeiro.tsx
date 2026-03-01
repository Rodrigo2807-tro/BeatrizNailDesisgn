import React, { useState } from 'react';
import { Plus, TrendingUp, TrendingDown, DollarSign, Trash2, ArrowUpCircle, ArrowDownCircle, Save, FileText, Calendar, Filter, Download, BarChart3, Edit2 } from 'lucide-react';
import { useAppStore } from '../store';
import { format, startOfMonth, endOfMonth, isWithinInterval, parseISO, eachDayOfInterval } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { clsx } from 'clsx';
import { Modal } from '../components/Modal';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';

export function Financeiro() {
  const [filter, setFilter] = useState<'todos' | 'entrada' | 'saida'>('todos');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [financeiroToDelete, setFinanceiroToDelete] = useState<string | null>(null);
  const [monthFilter, setMonthFilter] = useState<Date>(new Date());

  // Form state
  const [descricao, setDescricao] = useState('');
  const [valor, setValor] = useState('');
  const [tipo, setTipo] = useState<'entrada' | 'saida'>('entrada');
  const [categoria, setCategoria] = useState('Serviço');

  const financeiro = useAppStore((state) => state.financeiro);
  const agendamentos = useAppStore((state) => state.agendamentos);
  const servicos = useAppStore((state) => state.servicos);
  const categoriasFinanceiro = useAppStore((state) => state.categoriasFinanceiro);
  const adicionarFinanceiro = useAppStore((state) => state.adicionarFinanceiro);
  const excluirFinanceiro = useAppStore((state) => state.excluirFinanceiro);
  const adicionarCategoriaFinanceiro = useAppStore((state) => state.adicionarCategoriaFinanceiro);
  const excluirCategoriaFinanceiro = useAppStore((state) => state.excluirCategoriaFinanceiro);
  const editarCategoriaFinanceiro = useAppStore((state) => state.editarCategoriaFinanceiro);

  const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<{ old: string, new: string } | null>(null);
  const [newCategoryName, setNewCategoryName] = useState('');

  const start = startOfMonth(monthFilter);
  const end = endOfMonth(monthFilter);

  const financeiroDoMes = financeiro.filter(f => {
    const data = new Date(f.data + 'T12:00:00');
    return isWithinInterval(data, { start, end });
  });

  const agendamentosConcluidosDoMes = agendamentos.filter(a => {
    if (a.status !== 'concluido') return false;
    const data = new Date(a.data + 'T12:00:00');
    return isWithinInterval(data, { start, end });
  });

  const receitasManuais = financeiroDoMes.filter(f => f.tipo === 'entrada').reduce((acc, curr) => acc + curr.valor, 0);
  const receitasAgendamentos = agendamentosConcluidosDoMes.reduce((acc, apt) => {
    const servico = servicos.find(s => s.id === apt.servicoId);
    return acc + (servico?.valor || 0);
  }, 0);

  const receitas = receitasManuais + receitasAgendamentos;
  const despesas = financeiroDoMes.filter(f => f.tipo === 'saida').reduce((acc, curr) => acc + curr.valor, 0);
  const saldo = receitas - despesas;

  // Merge manual transactions with automated appointment revenues for the list
  const automatedTransactions = agendamentosConcluidosDoMes.map(apt => {
    const servico = servicos.find(s => s.id === apt.servicoId);
    const cliente = useAppStore.getState().clientes.find(c => c.id === apt.clienteId);
    return {
      id: `auto-${apt.id}`,
      descricao: `Serviço: ${servico?.nome || 'Desconhecido'} - ${cliente?.nome || 'Cliente'}`,
      valor: servico?.valor || 0,
      tipo: 'entrada' as const,
      data: apt.data,
      categoria: 'Serviço (Automático)',
      isAutomated: true
    };
  });

  const allTransactions = [...financeiroDoMes, ...automatedTransactions];

  const filteredFinanceiro = allTransactions
    .filter(f => filter === 'todos' ? true : f.tipo === filter)
    .sort((a, b) => new Date(b.data).getTime() - new Date(a.data).getTime());

  // Chart Data
  const daysInMonth = eachDayOfInterval({ start, end });
  const chartData = daysInMonth.map(day => {
    const dayStr = format(day, 'yyyy-MM-dd');
    
    const receitasManuaisDia = financeiroDoMes.filter(f => f.data === dayStr && f.tipo === 'entrada').reduce((acc, curr) => acc + curr.valor, 0);
    const receitasAgendamentosDia = agendamentosConcluidosDoMes.filter(a => a.data === dayStr).reduce((acc, apt) => {
      const servico = servicos.find(s => s.id === apt.servicoId);
      return acc + (servico?.valor || 0);
    }, 0);

    const despesasDia = financeiroDoMes.filter(f => f.data === dayStr && f.tipo === 'saida').reduce((acc, curr) => acc + curr.valor, 0);
    
    return {
      dia: format(day, 'dd/MM'),
      Receitas: receitasManuaisDia + receitasAgendamentosDia,
      Despesas: despesasDia,
    };
  }).filter(data => data.Receitas > 0 || data.Despesas > 0);

  const openAddModal = () => {
    setDescricao('');
    setValor('');
    setTipo('saida'); // Default to expense as requested
    setCategoria(categoriasFinanceiro[0] || 'Outros');
    setIsModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!descricao || !valor) return;

    adicionarFinanceiro({
      descricao,
      valor: parseFloat(valor),
      tipo: 'saida',
      data: new Date().toISOString().split('T')[0],
      categoria
    });
    setIsModalOpen(false);
  };

  return (
    <div className="space-y-8 pb-24 lg:pb-0">
      {/* Header */}
      <div className="relative overflow-hidden rounded-[3rem] bg-white border-2 border-rose-100/50 premium-shadow p-8 sm:p-10 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6">
        <div className="absolute top-0 right-0 w-64 h-64 bg-rose-50 rounded-full -mr-32 -mt-32 opacity-50"></div>
        <div className="absolute bottom-0 left-0 w-32 h-32 bg-lavender-50 rounded-full -ml-16 -mb-16 opacity-30"></div>
        
        <div className="relative z-10">
          <h1 className="text-4xl sm:text-5xl font-display text-marsala-900 font-bold tracking-tight">Financeiro</h1>
          <p className="text-rose-400 mt-2 font-medium text-lg">Controle seu fluxo de caixa e resultados</p>
        </div>
        
        <div className="relative z-10 flex flex-col sm:flex-row items-center gap-3 w-full sm:w-auto">
          <div className="relative w-full sm:w-auto">
            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
              <Calendar className="h-5 w-5 text-rose-400" />
            </div>
            <input 
              type="month" 
              value={format(monthFilter, 'yyyy-MM')}
              onChange={(e) => setMonthFilter(new Date(e.target.value + '-01T12:00:00'))}
              className="pl-11 pr-4 py-3 sm:py-4 rounded-xl sm:rounded-2xl border-2 border-rose-200 focus:outline-none focus:ring-4 focus:ring-rose-100 bg-white font-bold text-marsala-900 w-full sm:w-auto transition-all shadow-sm hover:border-rose-300 cursor-pointer"
            />
          </div>
          <button 
            onClick={openAddModal}
            className="btn-primary px-4 py-3 sm:px-6 sm:py-4 font-bold flex items-center gap-2 w-full sm:w-auto justify-center whitespace-nowrap rounded-xl sm:rounded-2xl text-sm sm:text-base shadow-lg shadow-rose-200 active:scale-95 transition-all"
          >
            <Plus className="w-5 h-5" />
            <span className="hidden xs:inline">Novo Lançamento</span>
            <span className="xs:hidden">Lançar</span>
          </button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="card-premium relative overflow-hidden">
          <div className="absolute top-0 right-0 p-8 opacity-5">
            <DollarSign className="w-32 h-32" />
          </div>
          <div className="flex justify-between items-start mb-6 relative z-10">
            <div className={clsx(
              "p-4 rounded-2xl",
              saldo >= 0 ? "bg-green-50 text-green-500" : "bg-red-50 text-red-500"
            )}>
              <DollarSign className="w-8 h-8" />
            </div>
          </div>
          <p className="label-premium relative z-10">Saldo Líquido</p>
          <p className={clsx(
            "text-4xl font-display font-bold mt-2 relative z-10",
            saldo >= 0 ? "text-marsala-900" : "text-red-500"
          )}>
            R$ {saldo.toFixed(2).replace('.', ',')}
          </p>
        </div>

        <div className="card-premium relative overflow-hidden">
          <div className="absolute top-0 right-0 p-8 opacity-5">
            <TrendingUp className="w-32 h-32" />
          </div>
          <div className="flex justify-between items-start mb-6 relative z-10">
            <div className="p-4 bg-green-50 rounded-2xl text-green-500">
              <TrendingUp className="w-8 h-8" />
            </div>
          </div>
          <p className="label-premium relative z-10">Receitas (Entradas)</p>
          <p className="text-4xl font-display font-bold text-green-600 mt-2 relative z-10">
            R$ {receitas.toFixed(2).replace('.', ',')}
          </p>
        </div>

        <div className="card-premium relative overflow-hidden">
          <div className="absolute top-0 right-0 p-8 opacity-5">
            <TrendingDown className="w-32 h-32" />
          </div>
          <div className="flex justify-between items-start mb-6 relative z-10">
            <div className="p-4 bg-red-50 rounded-2xl text-red-500">
              <TrendingDown className="w-8 h-8" />
            </div>
          </div>
          <p className="label-premium relative z-10">Despesas (Saídas)</p>
          <p className="text-4xl font-display font-bold text-red-600 mt-2 relative z-10">
            R$ {despesas.toFixed(2).replace('.', ',')}
          </p>
        </div>
      </div>

      {/* Chart Section */}
      {chartData.length > 0 && (
        <div className="card-premium">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2 bg-rose-50 rounded-xl">
              <BarChart3 className="w-5 h-5 text-rose-500" />
            </div>
            <h2 className="font-display text-xl font-bold text-marsala-900">Fluxo do Mês</h2>
          </div>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#fecdd3" opacity={0.5} />
                <XAxis 
                  dataKey="dia" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fill: '#fb7185', fontSize: 12, fontWeight: 600 }} 
                  dy={10}
                />
                <YAxis 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fill: '#fb7185', fontSize: 12, fontWeight: 600 }}
                  tickFormatter={(value) => `R$ ${value}`}
                />
                <Tooltip 
                  cursor={{ fill: '#fff1f2' }}
                  contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.1), 0 8px 10px -6px rgba(0, 0, 0, 0.1)', fontWeight: 'bold', color: '#4c0519' }}
                  formatter={(value: number) => [`R$ ${value.toFixed(2).replace('.', ',')}`, '']}
                />
                <Legend iconType="circle" wrapperStyle={{ paddingTop: '20px', fontSize: '12px', fontWeight: 'bold', color: '#fb7185' }} />
                <Bar dataKey="Receitas" fill="#22c55e" radius={[4, 4, 0, 0]} maxBarSize={40} />
                <Bar dataKey="Despesas" fill="#ef4444" radius={[4, 4, 0, 0]} maxBarSize={40} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* Transactions List */}
      <div className="card-premium !p-0 overflow-hidden">
        <div className="p-6 sm:p-8 border-b border-rose-50 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6 bg-rose-50/30">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-white rounded-xl shadow-sm border border-rose-100">
              <Filter className="w-5 h-5 text-rose-400" />
            </div>
            <h2 className="font-display text-2xl font-bold text-marsala-900">Transações do Mês</h2>
          </div>
          
          <div className="flex bg-white rounded-2xl border-2 border-rose-200 p-1.5 shadow-sm w-full sm:w-auto">
            <button 
              onClick={() => setFilter('todos')}
              className={clsx(
                "px-6 py-2.5 text-xs font-bold rounded-xl transition-all duration-300 flex-1 sm:flex-none",
                filter === 'todos' ? "bg-marsala-900 text-white shadow-md shadow-marsala-900/20" : "text-rose-400 hover:text-marsala-900"
              )}
            >
              Todos
            </button>
            <button 
              onClick={() => setFilter('entrada')}
              className={clsx(
                "px-6 py-2.5 text-xs font-bold rounded-xl transition-all duration-300 flex-1 sm:flex-none",
                filter === 'entrada' ? "bg-green-500 text-white shadow-md shadow-green-100" : "text-rose-400 hover:text-green-600"
              )}
            >
              Receitas
            </button>
            <button 
              onClick={() => setFilter('saida')}
              className={clsx(
                "px-6 py-2.5 text-xs font-bold rounded-xl transition-all duration-300 flex-1 sm:flex-none",
                filter === 'saida' ? "bg-red-500 text-white shadow-md shadow-red-100" : "text-rose-400 hover:text-red-600"
              )}
            >
              Despesas
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-rose-50/10 text-rose-400 text-[10px] font-bold uppercase tracking-[0.2em] border-b border-rose-50">
                <th className="px-6 sm:px-8 py-6">Descrição</th>
                <th className="px-6 sm:px-8 py-6">Data</th>
                <th className="px-6 sm:px-8 py-6">Valor</th>
                <th className="px-6 sm:px-8 py-6 text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-rose-50">
              {filteredFinanceiro.map((item) => (
                <tr key={item.id} className="hover:bg-rose-50/20 transition-all duration-300 group">
                  <td className="px-6 sm:px-8 py-4 sm:py-6">
                    <div className="flex items-center gap-4">
                      <div className={clsx(
                        "w-10 h-10 sm:w-12 sm:h-12 rounded-2xl flex items-center justify-center text-lg shadow-sm shrink-0",
                        item.tipo === 'entrada' ? "bg-green-50 text-green-500" : "bg-red-50 text-red-500"
                      )}>
                        {item.tipo === 'entrada' ? <ArrowUpCircle className="w-5 h-5 sm:w-6 sm:h-6" /> : <ArrowDownCircle className="w-5 h-5 sm:w-6 sm:h-6" />}
                      </div>
                      <div>
                        <p className="font-display text-lg sm:text-xl font-bold text-marsala-900 line-clamp-1">{item.descricao}</p>
                        <span className="inline-block px-2 py-0.5 mt-1 rounded-md text-[10px] font-bold uppercase tracking-wider bg-rose-50 text-rose-400">
                          {item.categoria || 'Geral'}
                        </span>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 sm:px-8 py-4 sm:py-6 text-marsala-600 font-medium whitespace-nowrap">
                    {format(new Date(item.data + 'T12:00:00'), "dd 'de' MMM", { locale: ptBR })}
                  </td>
                  <td className={clsx(
                    "px-6 sm:px-8 py-4 sm:py-6 font-display text-lg sm:text-xl font-bold whitespace-nowrap",
                    item.tipo === 'entrada' ? "text-green-600" : "text-red-600"
                  )}>
                    {item.tipo === 'entrada' ? '+' : '-'} R$ {item.valor.toFixed(2).replace('.', ',')}
                  </td>
                  <td className="px-6 sm:px-8 py-4 sm:py-6 text-right">
                    {!(item as any).isAutomated && (
                      <button 
                        onClick={() => setFinanceiroToDelete(item.id)}
                        className="p-2 sm:p-3 text-rose-300 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all"
                      >
                        <Trash2 className="w-5 h-5" />
                      </button>
                    )}
                  </td>
                </tr>
              ))}
              {filteredFinanceiro.length === 0 && (
                <tr>
                  <td colSpan={4} className="px-8 py-24 text-center">
                    <div className="w-20 h-20 bg-rose-50 rounded-full flex items-center justify-center mx-auto mb-6">
                      <DollarSign className="w-10 h-10 text-rose-200" />
                    </div>
                    <p className="font-display text-xl text-marsala-900 font-bold">Nenhuma transação encontrada</p>
                    <p className="text-rose-400 mt-2">Neste período não há registros financeiros.</p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Lançamento */}
      <Modal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        title="Lançamento de Despesa"
      >
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="bg-red-50 border border-red-100 rounded-2xl p-4 mb-2">
            <p className="text-red-600 text-xs font-bold uppercase tracking-wider flex items-center gap-2">
              <ArrowDownCircle className="w-4 h-4" />
              Registro de Saída
            </p>
            <p className="text-red-400 text-[10px] mt-1">As receitas são lançadas automaticamente através da agenda.</p>
          </div>

          <div className="space-y-2">
            <label className="label-premium">Descrição</label>
            <div className="relative">
              <FileText className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-rose-300 z-10" />
              <input 
                type="text" 
                value={descricao}
                onChange={(e) => setDescricao(e.target.value)}
                placeholder="Ex: Compra de Esmaltes" 
                className="input-field pl-12" 
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4">
            <div className="space-y-2">
              <label className="label-premium">Valor (R$)</label>
              <input 
                type="number" 
                step="0.01"
                value={valor}
                onChange={(e) => setValor(e.target.value)}
                placeholder="0,00" 
                className="input-field" 
                required
              />
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <label className="label-premium">Categoria</label>
              <button 
                type="button"
                onClick={() => setIsCategoryModalOpen(true)}
                className="text-[10px] font-bold text-rose-500 hover:text-rose-700 uppercase tracking-wider"
              >
                Gerenciar Categorias
              </button>
            </div>
            <select 
              value={categoria}
              onChange={(e) => setCategoria(e.target.value)}
              className="select-field"
            >
              {categoriasFinanceiro.map(cat => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>

          <button type="submit" className="w-full btn-primary py-5 font-bold flex items-center justify-center gap-2">
            <Save className="w-5 h-5" />
            <span>Salvar Lançamento</span>
          </button>
        </form>
      </Modal>

      {/* Modal Excluir */}
      <Modal 
        isOpen={!!financeiroToDelete} 
        onClose={() => setFinanceiroToDelete(null)} 
        title="Excluir Lançamento"
      >
        <div className="space-y-6">
          <p className="text-marsala-900 font-medium">Tem certeza que deseja excluir este lançamento? Esta ação não pode ser desfeita.</p>
          <div className="flex gap-4">
            <button 
              onClick={() => setFinanceiroToDelete(null)} 
              className="flex-1 btn-secondary py-4 font-bold"
            >
              Cancelar
            </button>
            <button 
              onClick={() => {
                if (financeiroToDelete) {
                  excluirFinanceiro(financeiroToDelete);
                  setFinanceiroToDelete(null);
                }
              }} 
              className="flex-1 bg-red-500 text-white rounded-2xl py-4 font-bold hover:bg-red-600 transition-colors"
            >
              Excluir
            </button>
          </div>
        </div>
      </Modal>

      {/* Modal Categorias */}
      <Modal
        isOpen={isCategoryModalOpen}
        onClose={() => {
          setIsCategoryModalOpen(false);
          setEditingCategory(null);
          setNewCategoryName('');
        }}
        title="Gerenciar Categorias"
      >
        <div className="space-y-6">
          <div className="space-y-2">
            <label className="label-premium">Nova Categoria</label>
            <div className="flex gap-2">
              <input 
                type="text"
                value={newCategoryName}
                onChange={(e) => setNewCategoryName(e.target.value)}
                placeholder="Nome da categoria"
                className="input-field flex-1"
              />
              <button 
                onClick={() => {
                  if (newCategoryName.trim()) {
                    adicionarCategoriaFinanceiro(newCategoryName.trim());
                    setNewCategoryName('');
                  }
                }}
                className="btn-primary px-4"
              >
                <Plus className="w-5 h-5" />
              </button>
            </div>
          </div>

          <div className="space-y-3 max-h-[300px] overflow-y-auto pr-2">
            {categoriasFinanceiro.map(cat => (
              <div key={cat} className="flex items-center justify-between p-3 bg-rose-50/50 rounded-xl border border-rose-100 group">
                {editingCategory?.old === cat ? (
                  <div className="flex-1 flex gap-2">
                    <input 
                      type="text"
                      value={editingCategory.new}
                      onChange={(e) => setEditingCategory({ ...editingCategory, new: e.target.value })}
                      className="input-field py-1 text-sm flex-1"
                      autoFocus
                    />
                    <button 
                      onClick={() => {
                        editarCategoriaFinanceiro(editingCategory.old, editingCategory.new);
                        setEditingCategory(null);
                      }}
                      className="p-1 text-green-600"
                    >
                      <Save className="w-4 h-4" />
                    </button>
                  </div>
                ) : (
                  <>
                    <span className="font-bold text-marsala-900">{cat}</span>
                    <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button 
                        onClick={() => setEditingCategory({ old: cat, new: cat })}
                        className="p-1.5 text-rose-400 hover:text-rose-600"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button 
                        onClick={() => excluirCategoriaFinanceiro(cat)}
                        className="p-1.5 text-rose-400 hover:text-red-500"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </>
                )}
              </div>
            ))}
          </div>
        </div>
      </Modal>
    </div>
  );
}
