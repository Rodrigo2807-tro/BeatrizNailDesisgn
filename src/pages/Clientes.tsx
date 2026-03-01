import React, { useState } from 'react';
import { Plus, Search, Filter, Phone, Calendar, Edit2, Trash2, Users, Save, MapPin, Eye, Map, Download } from 'lucide-react';
import { useAppStore } from '../store';
import { Modal } from '../components/Modal';
import { clsx } from 'clsx';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';

export function Clientes() {
  const [search, setSearch] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCliente, setEditingCliente] = useState<any>(null);
  const [clienteToDelete, setClienteToDelete] = useState<string | null>(null);
  const [viewingCliente, setViewingCliente] = useState<any>(null);

  // Form state
  const [nome, setNome] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [endereco1, setEndereco1] = useState('');
  const [endereco2, setEndereco2] = useState('');

  const clientes = useAppStore((state) => state.clientes);
  const adicionarCliente = useAppStore((state) => state.adicionarCliente);
  const editarCliente = useAppStore((state) => state.editarCliente);
  const excluirCliente = useAppStore((state) => state.excluirCliente);

  const [filterType, setFilterType] = useState<'todos' | 'com_endereco'>('todos');
  const [isFilterOpen, setIsFilterOpen] = useState(false);

  const filteredClientes = clientes.filter(c => {
    const matchesSearch = c.nome.toLowerCase().includes(search.toLowerCase()) || c.whatsapp.includes(search);
    if (filterType === 'com_endereco') {
      return matchesSearch && (!!c.endereco1 || !!c.endereco2);
    }
    return matchesSearch;
  });

  const handleWhatsAppClick = (phone: string) => {
    const cleanPhone = phone.replace(/\D/g, '');
    window.open(`https://wa.me/55${cleanPhone}`, '_blank');
  };

  const handleGPSClick = (endereco: string) => {
    if (!endereco.trim()) return;
    window.open(`https://maps.google.com/?q=${encodeURIComponent(endereco)}`, '_blank');
  };

  const openAddModal = () => {
    setEditingCliente(null);
    setNome('');
    setWhatsapp('');
    setEndereco1('');
    setEndereco2('');
    setIsModalOpen(true);
  };

  const openEditModal = (cliente: any) => {
    setEditingCliente(cliente);
    setNome(cliente.nome);
    setWhatsapp(cliente.whatsapp);
    setEndereco1(cliente.endereco1 || '');
    setEndereco2(cliente.endereco2 || '');
    setIsModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nome || !whatsapp) return;

    if (editingCliente) {
      editarCliente(editingCliente.id, { nome, whatsapp, endereco1, endereco2 });
    } else {
      adicionarCliente({ nome, whatsapp, endereco1, endereco2, observacoes: '' });
    }
    setIsModalOpen(false);
  };

  const exportToPDF = () => {
    const doc = new jsPDF();
    const dateStr = format(new Date(), "dd 'de' MMMM 'de' yyyy", { locale: ptBR });
    
    doc.setFontSize(18);
    doc.text('Lista de Clientes', 14, 20);
    doc.setFontSize(10);
    doc.text(`Gerado em: ${dateStr}`, 14, 28);
    
    const tableData = clientes.map(c => {
      const endereco = `${c.endereco1 || ''} ${c.endereco2 || ''}`.trim();
      return [
        c.nome,
        c.whatsapp,
        endereco || 'Não informado',
        format(new Date(), 'dd/MM/yyyy') // In a real app we'd have a createdAt field
      ];
    });

    autoTable(doc, {
      startY: 35,
      head: [['Nome', 'WhatsApp', 'Endereço', 'Data Cadastro']],
      body: tableData,
      theme: 'grid',
      headStyles: { fillColor: [244, 63, 94], textColor: 255 },
      styles: { fontSize: 10 },
    });

    doc.save('Lista_Clientes.pdf');
  };

  return (
    <div className="space-y-8 pb-24 lg:pb-0">
      {/* Header */}
      <div className="relative overflow-hidden rounded-[3rem] bg-white border-2 border-rose-100/50 premium-shadow p-8 sm:p-10 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6">
        <div className="absolute top-0 right-0 w-64 h-64 bg-rose-50 rounded-full -mr-32 -mt-32 opacity-50"></div>
        <div className="absolute bottom-0 left-0 w-32 h-32 bg-lavender-50 rounded-full -ml-16 -mb-16 opacity-30"></div>
        
        <div className="relative z-10">
          <h1 className="text-4xl sm:text-5xl font-display text-marsala-900 font-bold tracking-tight">Clientes</h1>
          <p className="text-rose-400 mt-2 font-medium text-lg">Gerencie sua base de contatos</p>
        </div>
        
        <div className="relative z-10 flex flex-col sm:flex-row items-center gap-3 w-full sm:w-auto">
          <button 
            onClick={exportToPDF}
            className="btn-secondary px-6 py-4 font-bold flex items-center gap-2 w-full sm:w-auto justify-center"
            title="Salvar Lista Completa"
          >
            <Download className="w-5 h-5" />
            <span>Salvar PDF</span>
          </button>
          <button 
            onClick={openAddModal}
            className="btn-primary px-8 py-4 font-bold flex items-center gap-2 w-full sm:w-auto justify-center"
          >
            <Plus className="w-5 h-5" />
            <span>Nova Cliente</span>
          </button>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="card-premium !p-6 flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-rose-300 z-10" />
          <input 
            type="text" 
            placeholder="Buscar por nome ou telefone..." 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="input-field pl-12"
          />
        </div>
        <div className="relative">
          <button 
            onClick={() => setIsFilterOpen(!isFilterOpen)}
            className="btn-secondary px-6 py-3.5 font-bold flex items-center justify-center gap-2 w-full sm:w-auto"
          >
            <Filter className="w-5 h-5" />
            <span>{filterType === 'todos' ? 'Todos' : 'Com Endereço'}</span>
          </button>
          
          {isFilterOpen && (
            <div className="absolute top-full right-0 mt-2 w-48 bg-white rounded-2xl shadow-xl border border-rose-100 z-50 overflow-hidden">
              <button 
                onClick={() => { setFilterType('todos'); setIsFilterOpen(false); }}
                className="w-full px-6 py-3 text-left text-sm font-bold text-marsala-600 hover:bg-rose-50 transition-colors"
              >
                Todos os Clientes
              </button>
              <button 
                onClick={() => { setFilterType('com_endereco'); setIsFilterOpen(false); }}
                className="w-full px-6 py-3 text-left text-sm font-bold text-marsala-600 hover:bg-rose-50 transition-colors"
              >
                Com Endereço
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Clients Table */}
      <div className="card-premium !p-0 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-rose-50/30 text-rose-400 text-[10px] font-bold uppercase tracking-[0.2em] border-b border-rose-50">
                <th className="px-8 py-6">Cliente</th>
                <th className="px-8 py-6">WhatsApp</th>
                <th className="px-8 py-6">Endereço</th>
                <th className="px-8 py-6 text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-rose-50">
              {filteredClientes.map((cliente) => (
                <tr key={cliente.id} className="hover:bg-rose-50/20 transition-all duration-300 group">
                  <td className="px-8 py-6">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-2xl bg-rose-100 flex items-center justify-center text-rose-600 font-display font-bold text-lg group-hover:bg-rose-500 group-hover:text-white transition-colors duration-500">
                        {cliente.nome.charAt(0)}
                      </div>
                      <div>
                        <p className="font-display text-xl font-bold text-marsala-900">{cliente.nome}</p>
                        <p className="text-xs text-rose-300 font-medium">Cadastrada recentemente</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-8 py-6">
                    <button 
                      onClick={() => handleWhatsAppClick(cliente.whatsapp)}
                      className="flex items-center gap-2 text-green-600 hover:text-green-700 font-bold transition-colors bg-green-50 px-4 py-2 rounded-xl"
                    >
                      <Phone className="w-4 h-4" />
                      <span>{cliente.whatsapp}</span>
                    </button>
                  </td>
                  <td className="px-8 py-6">
                    <div className="flex items-center gap-2 text-marsala-600 font-medium">
                      <MapPin className="w-4 h-4 text-rose-300" />
                      {cliente.endereco1 || cliente.endereco2 ? 'Endereço Cadastrado' : 'Não informado'}
                    </div>
                  </td>
                  <td className="px-8 py-6 text-right">
                    <div className="flex justify-end gap-2">
                      <button 
                        onClick={() => openEditModal(cliente)}
                        className="p-3 text-rose-300 hover:text-rose-500 hover:bg-rose-50 rounded-xl transition-all"
                        title="Editar"
                      >
                        <Edit2 className="w-5 h-5" />
                      </button>
                      <button 
                        onClick={() => setViewingCliente(cliente)}
                        className="p-3 text-rose-300 hover:text-rose-500 hover:bg-rose-50 rounded-xl transition-all font-bold text-xs flex items-center gap-1"
                        title="Ver Detalhes"
                      >
                        <Eye className="w-5 h-5" />
                        VER
                      </button>
                      <button 
                        onClick={() => handleGPSClick(cliente.endereco1 || cliente.endereco2 || '')}
                        disabled={!cliente.endereco1 && !cliente.endereco2}
                        className={clsx(
                          "p-3 rounded-xl transition-all",
                          (cliente.endereco1 || cliente.endereco2) 
                            ? "text-blue-400 hover:text-blue-600 hover:bg-blue-50" 
                            : "text-gray-300 cursor-not-allowed"
                        )}
                        title="Abrir no Google Maps"
                      >
                        <Map className="w-5 h-5" />
                      </button>
                      <button 
                        onClick={() => setClienteToDelete(cliente.id)}
                        className="p-3 text-rose-300 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all"
                        title="Excluir"
                      >
                        <Trash2 className="w-5 h-5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filteredClientes.length === 0 && (
                <tr>
                  <td colSpan={4} className="px-8 py-24 text-center">
                    <div className="w-20 h-20 bg-rose-50 rounded-full flex items-center justify-center mx-auto mb-6">
                      <Users className="w-10 h-10 text-rose-200" />
                    </div>
                    <p className="font-display text-xl text-marsala-900 font-bold">Nenhuma cliente encontrada</p>
                    <p className="text-rose-400 mt-2">Tente buscar por outro nome ou adicione uma nova.</p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Cliente */}
      <Modal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        title={editingCliente ? 'Editar Cliente' : 'Nova Cliente'}
      >
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <label className="label-premium">Nome Completo</label>
            <input 
              type="text" 
              value={nome}
              onChange={(e) => setNome(e.target.value)}
              placeholder="Ex: Maria da Silva" 
              className="input-field" 
              required
            />
          </div>
          
          <div className="space-y-2">
            <label className="label-premium">WhatsApp</label>
            <input 
              type="tel" 
              value={whatsapp}
              onChange={(e) => setWhatsapp(e.target.value)}
              placeholder="(00) 00000-0000" 
              className="input-field" 
              required
            />
          </div>
          
          <div className="space-y-2">
            <label className="label-premium">Endereço 1 (Rua, Bairro, Número)</label>
            <input 
              type="text" 
              value={endereco1}
              onChange={(e) => setEndereco1(e.target.value)}
              placeholder="Ex: Rua das Flores, Centro, 123" 
              className="input-field" 
            />
          </div>

          <div className="space-y-2">
            <label className="label-premium">Endereço 2 (Rua, Bairro, Número) - Opcional</label>
            <input 
              type="text" 
              value={endereco2}
              onChange={(e) => setEndereco2(e.target.value)}
              placeholder="Ex: Av. Paulista, Bela Vista, 1000" 
              className="input-field" 
            />
          </div>

          <button type="submit" className="w-full btn-primary py-5 font-bold flex items-center justify-center gap-2">
            <Save className="w-5 h-5" />
            <span>{editingCliente ? 'Salvar Alterações' : 'Cadastrar Cliente'}</span>
          </button>
        </form>
      </Modal>

      {/* Modal Ver Cliente */}
      <Modal 
        isOpen={!!viewingCliente} 
        onClose={() => setViewingCliente(null)} 
        title="Detalhes da Cliente"
      >
        {viewingCliente && (
          <div className="space-y-6">
            <div className="flex items-center gap-4 border-b border-rose-50 pb-6">
              <div className="w-16 h-16 rounded-2xl bg-rose-100 flex items-center justify-center text-rose-600 font-display font-bold text-2xl">
                {viewingCliente.nome.charAt(0)}
              </div>
              <div>
                <p className="font-display text-2xl font-bold text-marsala-900">{viewingCliente.nome}</p>
              </div>
            </div>
            
            <div className="space-y-4">
              <div>
                <p className="text-[10px] font-bold text-rose-400 uppercase tracking-widest mb-1">WhatsApp</p>
                <div className="flex items-center justify-between bg-nude-50/50 p-4 rounded-2xl border border-rose-50">
                  <span className="font-medium text-marsala-900">{viewingCliente.whatsapp}</span>
                  <button 
                    onClick={() => handleWhatsAppClick(viewingCliente.whatsapp)}
                    className="text-green-600 bg-green-50 p-2 rounded-xl hover:bg-green-100 transition-colors"
                  >
                    <Phone className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div>
                <p className="text-[10px] font-bold text-rose-400 uppercase tracking-widest mb-1">Endereço 1</p>
                <div className="flex items-center justify-between bg-nude-50/50 p-4 rounded-2xl border border-rose-50">
                  <span className="font-medium text-marsala-900">
                    {viewingCliente.endereco1 || <span className="text-marsala-400 italic">Não cadastrado</span>}
                  </span>
                  {viewingCliente.endereco1 && (
                    <button 
                      onClick={() => handleGPSClick(viewingCliente.endereco1)}
                      className="text-blue-500 bg-blue-50 p-2 rounded-xl hover:bg-blue-100 transition-colors shrink-0 ml-4"
                    >
                      <Map className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>

              {viewingCliente.endereco2 && (
                <div>
                  <p className="text-[10px] font-bold text-rose-400 uppercase tracking-widest mb-1">Endereço 2</p>
                  <div className="flex items-center justify-between bg-nude-50/50 p-4 rounded-2xl border border-rose-50">
                    <span className="font-medium text-marsala-900">{viewingCliente.endereco2}</span>
                    <button 
                      onClick={() => handleGPSClick(viewingCliente.endereco2)}
                      className="text-blue-500 bg-blue-50 p-2 rounded-xl hover:bg-blue-100 transition-colors shrink-0 ml-4"
                    >
                      <Map className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}
            </div>

            <div className="pt-4">
              <button 
                onClick={() => setViewingCliente(null)} 
                className="w-full btn-secondary py-4 font-bold"
              >
                Fechar
              </button>
            </div>
          </div>
        )}
      </Modal>

      {/* Modal Excluir */}
      <Modal 
        isOpen={!!clienteToDelete} 
        onClose={() => setClienteToDelete(null)} 
        title="Excluir Cliente"
      >
        <div className="space-y-6">
          <p className="text-marsala-900 font-medium">Tem certeza que deseja excluir esta cliente? Esta ação não pode ser desfeita.</p>
          <div className="flex gap-4">
            <button 
              onClick={() => setClienteToDelete(null)} 
              className="flex-1 btn-secondary py-4 font-bold"
            >
              Cancelar
            </button>
            <button 
              onClick={() => {
                if (clienteToDelete) {
                  excluirCliente(clienteToDelete);
                  setClienteToDelete(null);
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
