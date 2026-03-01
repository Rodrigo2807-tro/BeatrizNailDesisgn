import React, { useState } from 'react';
import { Plus, Search, Filter, Edit2, Trash2, Scissors, Clock, DollarSign, Save } from 'lucide-react';
import { useAppStore } from '../store';
import { Modal } from '../components/Modal';

export function Servicos() {
  const [search, setSearch] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingServico, setEditingServico] = useState<any>(null);
  const [servicoToDelete, setServicoToDelete] = useState<string | null>(null);

  // Form state
  const [nome, setNome] = useState('');
  const [valor, setValor] = useState('');
  const [categoria, setCategoria] = useState('Manicure');

  const servicos = useAppStore((state) => state.servicos);
  const adicionarServico = useAppStore((state) => state.adicionarServico);
  const editarServico = useAppStore((state) => state.editarServico);
  const excluirServico = useAppStore((state) => state.excluirServico);

  const [selectedCategoria, setSelectedCategoria] = useState<string>('Todas');
  const [isCatOpen, setIsCatOpen] = useState(false);

  const predefinedCategorias = ['Manicure', 'Pedicure', 'Gel', 'Alongamento', 'Combo', 'Outros'];
  const uniqueCategorias = Array.from(new Set([...predefinedCategorias, ...servicos.map(s => s.categoria)]));
  const filterCategorias = ['Todas', ...uniqueCategorias];

  const filteredServicos = servicos.filter(s => {
    const matchesSearch = s.nome.toLowerCase().includes(search.toLowerCase()) || s.categoria.toLowerCase().includes(search.toLowerCase());
    const matchesCat = selectedCategoria === 'Todas' || s.categoria === selectedCategoria;
    return matchesSearch && matchesCat;
  });

  const openAddModal = () => {
    setEditingServico(null);
    setNome('');
    setValor('');
    setCategoria('Manicure');
    setIsModalOpen(true);
  };

  const openEditModal = (servico: any) => {
    setEditingServico(servico);
    setNome(servico.nome);
    setValor(servico.valor.toString());
    setCategoria(servico.categoria);
    setIsModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nome || !valor) return;

    const servicoData = {
      nome,
      valor: parseFloat(valor),
      duracao: 60, // Fixed default duration
      categoria
    };

    if (editingServico) {
      editarServico(editingServico.id, servicoData);
    } else {
      adicionarServico(servicoData);
    }
    setIsModalOpen(false);
  };

  return (
    <div className="space-y-8 pb-24 lg:pb-0">
      {/* Header */}
      <div className="relative overflow-hidden rounded-[3rem] bg-white border-2 border-rose-100/50 premium-shadow p-8 sm:p-10 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6">
        <div className="absolute top-0 right-0 w-64 h-64 bg-rose-50 rounded-full -mr-32 -mt-32 opacity-50"></div>
        <div className="absolute bottom-0 left-0 w-32 h-32 bg-lavender-50 rounded-full -ml-16 -mb-16 opacity-30"></div>
        
        <div className="relative z-10">
          <h1 className="text-4xl sm:text-5xl font-display text-marsala-900 font-bold tracking-tight">Serviços</h1>
          <p className="text-rose-400 mt-2 font-medium text-lg">Cardápio de procedimentos</p>
        </div>
        
        <div className="relative z-10 w-full sm:w-auto">
          <button 
            onClick={openAddModal}
            className="btn-primary px-8 py-4 font-bold flex items-center gap-2 w-full justify-center"
          >
            <Plus className="w-5 h-5" />
            <span>Novo Serviço</span>
          </button>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="card-premium !p-6 flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-rose-300 z-10" />
          <input 
            type="text" 
            placeholder="Buscar por nome ou categoria..." 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="input-field pl-12"
          />
        </div>
        <div className="relative">
          <button 
            onClick={() => setIsCatOpen(!isCatOpen)}
            className="btn-secondary px-6 py-3.5 font-bold flex items-center justify-center gap-2 w-full sm:w-auto"
          >
            <Filter className="w-5 h-5" />
            <span>{selectedCategoria}</span>
          </button>
          
          {isCatOpen && (
            <div className="absolute top-full right-0 mt-2 w-48 bg-white rounded-2xl shadow-xl border border-rose-100 z-50 overflow-hidden max-h-64 overflow-y-auto">
              {filterCategorias.map(cat => (
                <button 
                  key={cat}
                  onClick={() => { setSelectedCategoria(cat); setIsCatOpen(false); }}
                  className="w-full px-6 py-3 text-left text-sm font-bold text-marsala-600 hover:bg-rose-50 transition-colors"
                >
                  {cat}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Services Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredServicos.map((servico) => (
          <div key={servico.id} className="card-premium group relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-rose-50 rounded-bl-[5rem] -mr-8 -mt-8 group-hover:bg-rose-500 transition-colors duration-500"></div>
            
            <div className="relative z-10">
              <div className="w-14 h-14 bg-white rounded-2xl flex items-center justify-center text-rose-500 shadow-sm mb-6 group-hover:scale-110 transition-transform duration-500">
                <Scissors className="w-6 h-6" />
              </div>
              
              <span className="text-[10px] font-bold uppercase tracking-widest text-rose-300 mb-2 block">{servico.categoria}</span>
              <h3 className="font-display text-2xl font-bold text-marsala-900 mb-4 transition-colors duration-500">{servico.nome}</h3>
              
              <div className="flex items-center gap-6 mb-8">
                <div className="flex items-center gap-2 text-marsala-900 font-bold transition-colors duration-500">
                  <DollarSign className="w-4 h-4" />
                  <span className="text-lg">R$ {servico.valor.toFixed(2).replace('.', ',')}</span>
                </div>
              </div>
              
              <div className="flex gap-3 pt-6 border-t border-rose-50 transition-colors duration-500">
                <button 
                  onClick={() => openEditModal(servico)}
                  className="flex-1 btn-secondary py-3 font-bold text-sm transition-all"
                >
                  Editar
                </button>
                <button 
                  onClick={() => setServicoToDelete(servico.id)}
                  className="p-3 text-rose-300 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all"
                >
                  <Trash2 className="w-5 h-5" />
                </button>
              </div>
            </div>
          </div>
        ))}
        
        {filteredServicos.length === 0 && (
          <div className="col-span-full py-24 text-center">
            <div className="w-20 h-20 bg-rose-50 rounded-full flex items-center justify-center mx-auto mb-6">
              <Scissors className="w-10 h-10 text-rose-200" />
            </div>
            <p className="font-display text-xl text-marsala-900 font-bold">Nenhum serviço encontrado</p>
            <p className="text-rose-400 mt-2">Adicione novos procedimentos ao seu cardápio.</p>
          </div>
        )}
      </div>

      {/* Modal Serviço */}
      <Modal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        title={editingServico ? 'Editar Serviço' : 'Novo Serviço'}
      >
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <label className="label-premium">Nome do Serviço</label>
            <input 
              type="text" 
              value={nome}
              onChange={(e) => setNome(e.target.value)}
              placeholder="Ex: Esmaltação em Gel" 
              className="input-field" 
              required
            />
          </div>
          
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

          <div className="space-y-2">
            <label className="label-premium">Categoria</label>
            <input 
              type="text"
              list="categorias-list"
              value={categoria}
              onChange={(e) => setCategoria(e.target.value)}
              placeholder="Selecione ou digite uma nova categoria"
              className="input-field"
              required
            />
            <datalist id="categorias-list">
              {uniqueCategorias.map(cat => (
                <option key={cat} value={cat} />
              ))}
            </datalist>
          </div>

          <button type="submit" className="w-full btn-primary py-5 font-bold flex items-center justify-center gap-2">
            <Save className="w-5 h-5" />
            <span>{editingServico ? 'Salvar Alterações' : 'Cadastrar Serviço'}</span>
          </button>
        </form>
      </Modal>

      {/* Modal Excluir */}
      <Modal 
        isOpen={!!servicoToDelete} 
        onClose={() => setServicoToDelete(null)} 
        title="Excluir Serviço"
      >
        <div className="space-y-6">
          <p className="text-marsala-900 font-medium">Tem certeza que deseja excluir este serviço? Esta ação não pode ser desfeita.</p>
          <div className="flex gap-4">
            <button 
              onClick={() => setServicoToDelete(null)} 
              className="flex-1 btn-secondary py-4 font-bold"
            >
              Cancelar
            </button>
            <button 
              onClick={() => {
                if (servicoToDelete) {
                  excluirServico(servicoToDelete);
                  setServicoToDelete(null);
                }
              }} 
              className="flex-1 bg-red-500 text-white rounded-2xl py-4 font-bold hover:bg-red-600 transition-colors"
            >
              Excluir
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
