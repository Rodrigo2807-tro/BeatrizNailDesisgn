import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface Cliente {
  id: string;
  nome: string;
  whatsapp: string;
  endereco1?: string;
  endereco2?: string;
  observacoes?: string;
}

export interface Servico {
  id: string;
  nome: string;
  duracao: number; // em minutos
  valor: number;
  categoria: string;
}

export interface Agendamento {
  id: string;
  clienteId: string;
  servicoId: string;
  data: string; // YYYY-MM-DD
  hora: string; // HH:mm
  status: 'pendente' | 'confirmado' | 'cancelado' | 'finalizado' | 'concluido' | 'faltou';
  cor?: string; // Hex color code
  corEsmalte?: string;
}

export interface Financeiro {
  id: string;
  tipo: 'entrada' | 'saida';
  valor: number;
  data: string; // YYYY-MM-DD
  descricao: string;
  categoria?: string;
}

export interface Configuracoes {
  perfil: {
    nome: string;
    estudio: string;
    telefone: string;
    email: string;
    endereco: string;
    biografia: string;
    foto: string | null;
  };
  mensagensRapidas: {
    lembrete: string;
    confirmacao: string;
    agradecimento: string;
  };
  aparencia: {
    tema: string;
  };
}

interface AppState {
  clientes: Cliente[];
  servicos: Servico[];
  agendamentos: Agendamento[];
  financeiro: Financeiro[];
  configuracoes: Configuracoes;
  metaFaturamentoMensal: number;
  categoriasFinanceiro: string[];
  
  // Meta Faturamento
  setMetaFaturamentoMensal: (meta: number) => void;

  // Categorias Financeiro
  adicionarCategoriaFinanceiro: (categoria: string) => void;
  excluirCategoriaFinanceiro: (categoria: string) => void;
  editarCategoriaFinanceiro: (antiga: string, nova: string) => void;

  // Clientes
  adicionarCliente: (cliente: Omit<Cliente, 'id'>) => void;
  editarCliente: (id: string, cliente: Partial<Omit<Cliente, 'id'>>) => void;
  excluirCliente: (id: string) => void;

  // Servicos
  adicionarServico: (servico: Omit<Servico, 'id'>) => void;
  editarServico: (id: string, servico: Partial<Omit<Servico, 'id'>>) => void;
  excluirServico: (id: string) => void;

  // Agendamentos
  adicionarAgendamento: (agendamento: Omit<Agendamento, 'id'>) => void;
  editarAgendamento: (id: string, agendamento: Partial<Omit<Agendamento, 'id'>>) => void;
  excluirAgendamento: (id: string) => void;

  // Financeiro
  adicionarFinanceiro: (financeiro: Omit<Financeiro, 'id'>) => void;
  editarFinanceiro: (id: string, financeiro: Partial<Omit<Financeiro, 'id'>>) => void;
  excluirFinanceiro: (id: string) => void;

  // Configuracoes
  atualizarConfiguracoes: (dados: Partial<Configuracoes>) => void;
}

// Dados iniciais (mockados) para facilitar os testes iniciais
const initialServicos: Servico[] = [
  { id: '1', nome: 'Mão Clássica', valor: 35.00, duracao: 45, categoria: 'Manicure' },
  { id: '2', nome: 'Pé Clássico', valor: 40.00, duracao: 45, categoria: 'Pedicure' },
  { id: '3', nome: 'Mão e Pé', valor: 70.00, duracao: 90, categoria: 'Combo' },
  { id: '4', nome: 'Esmaltação em Gel', valor: 80.00, duracao: 60, categoria: 'Gel' },
];

const initialConfiguracoes: Configuracoes = {
  perfil: {
    nome: 'Nathalia Pereira',
    estudio: 'Nail Planner Pro',
    telefone: '(11) 99999-9999',
    email: 'contato@nailplanner.com',
    endereco: 'Rua das Flores, 123 - Sala 4 - Centro, São Paulo/SP',
    biografia: 'Especialista em alongamento e nail art. Transformando unhas e elevando a autoestima.',
    foto: null,
  },
  mensagensRapidas: {
    lembrete: 'Olá {nome}! Passando para lembrar do nosso agendamento amanhã às {hora} para {servico}. Confirma?',
    confirmacao: 'Agendamento confirmado, {nome}! Te espero no dia {data} às {hora} para fazermos {servico}.',
    agradecimento: 'Obrigada pela preferência, {nome}! Adorei te atender hoje. Até a próxima!',
  },
  aparencia: {
    tema: 'Rose Nude',
  }
};

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      clientes: [],
      servicos: initialServicos,
      agendamentos: [],
      financeiro: [],
      configuracoes: initialConfiguracoes,
      metaFaturamentoMensal: 2000,
      categoriasFinanceiro: ['Serviço', 'Produto', 'Material de Uso', 'Aluguel / Contas', 'Marketing', 'Outros'],

      // Clientes
      adicionarCliente: (cliente) => set((state) => ({
        clientes: [...state.clientes, { ...cliente, id: crypto.randomUUID() }]
      })),
      editarCliente: (id, dados) => set((state) => ({
        clientes: state.clientes.map(c => c.id === id ? { ...c, ...dados } : c)
      })),
      excluirCliente: (id) => set((state) => ({
        clientes: state.clientes.filter(c => c.id !== id)
      })),

      // Servicos
      adicionarServico: (servico) => set((state) => ({
        servicos: [...state.servicos, { ...servico, id: crypto.randomUUID() }]
      })),
      editarServico: (id, dados) => set((state) => ({
        servicos: state.servicos.map(s => s.id === id ? { ...s, ...dados } : s)
      })),
      excluirServico: (id) => set((state) => ({
        servicos: state.servicos.filter(s => s.id !== id)
      })),

      // Agendamentos
      adicionarAgendamento: (agendamento) => set((state) => ({
        agendamentos: [...state.agendamentos, { ...agendamento, id: crypto.randomUUID() }]
      })),
      editarAgendamento: (id, dados) => set((state) => ({
        agendamentos: state.agendamentos.map(a => a.id === id ? { ...a, ...dados } : a)
      })),
      excluirAgendamento: (id) => set((state) => ({
        agendamentos: state.agendamentos.filter(a => a.id !== id)
      })),

      // Financeiro
      adicionarFinanceiro: (financeiro) => set((state) => ({
        financeiro: [...state.financeiro, { ...financeiro, id: crypto.randomUUID() }]
      })),
      editarFinanceiro: (id, dados) => set((state) => ({
        financeiro: state.financeiro.map(f => f.id === id ? { ...f, ...dados } : f)
      })),
      excluirFinanceiro: (id) => set((state) => ({
        financeiro: state.financeiro.filter(f => f.id !== id)
      })),

      // Configuracoes
      atualizarConfiguracoes: (dados) => set((state) => ({
        configuracoes: { ...state.configuracoes, ...dados }
      })),

      // Meta Faturamento
      setMetaFaturamentoMensal: (meta) => set({ metaFaturamentoMensal: meta }),

      // Categorias Financeiro
      adicionarCategoriaFinanceiro: (categoria) => set((state) => ({
        categoriasFinanceiro: state.categoriasFinanceiro.includes(categoria) 
          ? state.categoriasFinanceiro 
          : [...state.categoriasFinanceiro, categoria]
      })),
      excluirCategoriaFinanceiro: (categoria) => set((state) => ({
        categoriasFinanceiro: state.categoriasFinanceiro.filter(c => c !== categoria)
      })),
      editarCategoriaFinanceiro: (antiga, nova) => set((state) => ({
        categoriasFinanceiro: state.categoriasFinanceiro.map(c => c === antiga ? nova : c),
        financeiro: state.financeiro.map(f => f.categoria === antiga ? { ...f, categoria: nova } : f)
      })),
    }),
    {
      name: 'nail-planner-storage', // Chave onde os dados serão salvos no localStorage
    }
  )
);
