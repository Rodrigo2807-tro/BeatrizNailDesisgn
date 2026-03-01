import React, { useState, useRef } from 'react';
import { User, Palette, Save, Camera, Check, MessageCircle } from 'lucide-react';
import { clsx } from 'clsx';
import { Modal } from '../components/Modal';
import { useAppStore } from '../store';

export function Configuracoes() {
  const configuracoes = useAppStore(state => state.configuracoes);
  const atualizarConfiguracoes = useAppStore(state => state.atualizarConfiguracoes);

  const [activeTab, setActiveTab] = useState('perfil');
  const [alertMessage, setAlertMessage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Local state for edits before saving
  const [localConfig, setLocalConfig] = useState(() => {
    // Ensure mensagensRapidas exists even if loading old state
    return {
      ...configuracoes,
      mensagensRapidas: configuracoes.mensagensRapidas || {
        lembrete: 'Olá {nome}! Passando para lembrar do nosso agendamento amanhã às {hora} para {servico}. Confirma?',
        confirmacao: 'Agendamento confirmado, {nome}! Te espero no dia {data} às {hora} para fazermos {servico}.',
        agradecimento: 'Obrigada pela preferência, {nome}! Adorei te atender hoje. Até a próxima!',
      }
    };
  });

  const handleSave = () => {
    atualizarConfiguracoes(localConfig);
    setAlertMessage('Configurações salvas com sucesso!');
  };

  const tabs = [
    { id: 'perfil', label: 'Perfil Profissional', icon: User },
    { id: 'mensagens', label: 'Mensagens Rápidas', icon: MessageCircle },
    { id: 'aparencia', label: 'Aparência', icon: Palette },
  ];

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setLocalConfig(prev => ({
          ...prev,
          perfil: { ...prev.perfil, foto: reader.result as string }
        }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handlePerfilChange = (field: string, value: string) => {
    setLocalConfig(prev => ({
      ...prev,
      perfil: { ...prev.perfil, [field]: value }
    }));
  };

  const handleMensagemChange = (field: keyof typeof localConfig.mensagensRapidas, value: string) => {
    setLocalConfig(prev => ({
      ...prev,
      mensagensRapidas: { 
        ...(prev.mensagensRapidas || {}), 
        [field]: value 
      } as any
    }));
  };

  const handleAparenciaChange = (tema: string) => {
    setLocalConfig(prev => ({
      ...prev,
      aparencia: { tema }
    }));
    // Save theme immediately
    atualizarConfiguracoes({
      ...localConfig,
      aparencia: { tema }
    });
  };

  const renderContent = () => {
    switch (activeTab) {
      case 'perfil':
        return (
          <div className="animate-in fade-in duration-500">
            <h2 className="font-display text-3xl font-bold text-marsala-900 mb-10 border-b border-rose-50 pb-6 italic">Perfil Profissional</h2>
            
            <div className="space-y-10">
              <div className="flex items-center gap-8">
                <div className="relative w-28 h-28 rounded-[2rem] bg-rose-100 flex items-center justify-center text-rose-600 font-display text-4xl font-bold border-4 border-white shadow-xl shadow-rose-100 overflow-hidden group">
                  {localConfig.perfil.foto ? (
                    <img src={localConfig.perfil.foto} alt="Profile" className="w-full h-full object-cover" />
                  ) : (
                    localConfig.perfil.nome.substring(0, 2).toUpperCase()
                  )}
                  <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer" onClick={() => fileInputRef.current?.click()}>
                    <Camera className="w-8 h-8 text-white" />
                  </div>
                </div>
                <div>
                  <input 
                    type="file" 
                    ref={fileInputRef} 
                    onChange={handleImageUpload} 
                    accept="image/png, image/jpeg, image/gif" 
                    className="hidden" 
                  />
                  <button onClick={() => fileInputRef.current?.click()} className="btn-secondary px-6 py-2.5 font-bold text-sm">
                    Alterar Foto
                  </button>
                  <p className="text-xs text-rose-300 mt-3 font-medium">JPG, GIF ou PNG. Máximo de 2MB.</p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
                <div className="space-y-2.5">
                  <label className="label-premium">Nome Completo</label>
                  <input type="text" value={localConfig.perfil.nome} onChange={(e) => handlePerfilChange('nome', e.target.value)} className="input-field" />
                </div>
                <div className="space-y-2.5">
                  <label className="label-premium">Nome do Espaço/Studio</label>
                  <input type="text" value={localConfig.perfil.estudio} onChange={(e) => handlePerfilChange('estudio', e.target.value)} className="input-field" />
                </div>
                <div className="space-y-2.5">
                  <label className="label-premium">Telefone / WhatsApp</label>
                  <input type="text" value={localConfig.perfil.telefone} onChange={(e) => handlePerfilChange('telefone', e.target.value)} className="input-field" />
                </div>
                <div className="space-y-2.5">
                  <label className="label-premium">E-mail</label>
                  <input type="email" value={localConfig.perfil.email} onChange={(e) => handlePerfilChange('email', e.target.value)} className="input-field" />
                </div>
                <div className="sm:col-span-2 space-y-2.5">
                  <label className="label-premium">Endereço Completo</label>
                  <input type="text" value={localConfig.perfil.endereco} onChange={(e) => handlePerfilChange('endereco', e.target.value)} className="input-field" />
                </div>
                <div className="sm:col-span-2 space-y-2.5">
                  <label className="label-premium">Biografia (Aparece na área da cliente)</label>
                  <textarea rows={4} value={localConfig.perfil.biografia} onChange={(e) => handlePerfilChange('biografia', e.target.value)} className="input-field h-auto resize-none"></textarea>
                </div>
              </div>
            </div>
          </div>
        );
      case 'mensagens':
        return (
          <div className="animate-in fade-in duration-500">
            <h2 className="font-display text-3xl font-bold text-marsala-900 mb-10 border-b border-rose-50 pb-6 italic">Mensagens Rápidas (WhatsApp)</h2>
            <div className="space-y-8">
              <div className="bg-rose-50 border border-rose-100 rounded-2xl p-4 mb-6">
                <p className="text-rose-600 text-xs font-bold uppercase tracking-wider mb-2">Variáveis Disponíveis</p>
                <p className="text-rose-500 text-sm">Use as variáveis abaixo para personalizar suas mensagens. Elas serão substituídas automaticamente na hora do envio:</p>
                <div className="flex flex-wrap gap-2 mt-3">
                  <span className="bg-white px-2 py-1 rounded-md text-xs font-mono text-rose-600 font-bold">{'{nome}'}</span>
                  <span className="bg-white px-2 py-1 rounded-md text-xs font-mono text-rose-600 font-bold">{'{data}'}</span>
                  <span className="bg-white px-2 py-1 rounded-md text-xs font-mono text-rose-600 font-bold">{'{hora}'}</span>
                  <span className="bg-white px-2 py-1 rounded-md text-xs font-mono text-rose-600 font-bold">{'{servico}'}</span>
                </div>
              </div>

              <div className="space-y-2.5">
                <label className="label-premium">Lembrete de Agendamento</label>
                <textarea 
                  rows={3} 
                  value={localConfig.mensagensRapidas?.lembrete || ''} 
                  onChange={(e) => handleMensagemChange('lembrete', e.target.value)} 
                  className="input-field h-auto resize-none"
                  placeholder="Ex: Olá {nome}! Passando para lembrar do nosso agendamento amanhã às {hora} para {servico}. Confirma?"
                ></textarea>
              </div>

              <div className="space-y-2.5">
                <label className="label-premium">Confirmação de Agendamento</label>
                <textarea 
                  rows={3} 
                  value={localConfig.mensagensRapidas?.confirmacao || ''} 
                  onChange={(e) => handleMensagemChange('confirmacao', e.target.value)} 
                  className="input-field h-auto resize-none"
                  placeholder="Ex: Agendamento confirmado, {nome}! Te espero no dia {data} às {hora} para fazermos {servico}."
                ></textarea>
              </div>

              <div className="space-y-2.5">
                <label className="label-premium">Agradecimento Pós-Atendimento</label>
                <textarea 
                  rows={3} 
                  value={localConfig.mensagensRapidas?.agradecimento || ''} 
                  onChange={(e) => handleMensagemChange('agradecimento', e.target.value)} 
                  className="input-field h-auto resize-none"
                  placeholder="Ex: Obrigada pela preferência, {nome}! Adorei te atender hoje. Até a próxima!"
                ></textarea>
              </div>
            </div>
          </div>
        );
      case 'aparencia':
        return (
          <div className="animate-in fade-in duration-500">
            <h2 className="font-display text-3xl font-bold text-marsala-900 mb-10 border-b border-rose-50 pb-6 italic">Aparência</h2>
            <div className="space-y-8">
              <div>
                <h3 className="font-bold text-marsala-900 text-lg mb-4">Tema de Cores Principal</h3>
                <p className="text-sm text-rose-400 mb-6">Escolha a paleta de cores que mais combina com o seu estilo. Isso mudará as cores de botões, destaques e fundos em todo o aplicativo.</p>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  {[
                    { name: 'Rose Nude', hex: '#f75f8a' },
                    { name: 'Lavender', hex: '#927eff' },
                    { name: 'Mint', hex: '#14b8a6' },
                    { name: 'Classic Black', hex: '#111827' },
                    { name: 'Gold Elegance', hex: '#eab308' },
                    { name: 'Ocean Blue', hex: '#3b82f6' },
                    { name: 'Emerald', hex: '#10b981' },
                    { name: 'Sunset Orange', hex: '#f97316' },
                  ].map(theme => (
                    <button 
                      key={theme.name} 
                      onClick={() => handleAparenciaChange(theme.name)} 
                      className={clsx(
                        "p-4 rounded-2xl border-2 transition-all flex flex-col items-center gap-3", 
                        localConfig.aparencia.tema === theme.name 
                          ? "border-rose-500 bg-rose-50 scale-105 shadow-md" 
                          : "border-rose-100 hover:border-rose-300 hover:scale-105"
                      )}
                    >
                      <div className="w-12 h-12 rounded-full shadow-inner" style={{ backgroundColor: theme.hex }}></div>
                      <span className="text-sm font-bold text-marsala-900 text-center">{theme.name}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div className="space-y-8 pb-24 lg:pb-0 h-full flex flex-col">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6">
        <div>
          <h1 className="text-4xl font-display text-marsala-900 font-bold">Configurações</h1>
          <p className="text-rose-400 mt-2 font-medium">Ajuste as preferências da sua agenda</p>
        </div>
        
        <button 
          onClick={handleSave}
          className="btn-primary px-8 py-4 font-bold flex items-center gap-2 w-full sm:w-auto justify-center"
        >
          <Save className="w-5 h-5" />
          <span>Salvar Alterações</span>
        </button>
      </div>

      {/* Settings Sections */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 flex-1">
        
        {/* Sidebar Navigation */}
        <div className="lg:col-span-1 space-y-3">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={clsx(
                "w-full flex items-center gap-4 px-6 py-4 rounded-2xl font-bold transition-all duration-300 text-left",
                activeTab === tab.id 
                  ? "bg-white text-rose-600 border border-rose-100 shadow-sm shadow-rose-50" 
                  : "bg-transparent text-marsala-400 hover:bg-rose-50 hover:text-rose-500"
              )}
            >
              <tab.icon className="w-5 h-5" />
              <span>{tab.label}</span>
            </button>
          ))}
        </div>

        {/* Settings Content */}
        <div className="lg:col-span-2 bg-white rounded-[2.5rem] border border-rose-100/50 shadow-sm p-8 lg:p-12 premium-shadow">
          {renderContent()}
        </div>
      </div>

      {/* Modal Alert */}
      <Modal 
        isOpen={!!alertMessage} 
        onClose={() => setAlertMessage(null)} 
        title="Sucesso"
      >
        <div className="space-y-6">
          <p className="text-marsala-900 font-medium">{alertMessage}</p>
          <button 
            onClick={() => setAlertMessage(null)} 
            className="w-full btn-primary py-4 font-bold"
          >
            OK
          </button>
        </div>
      </Modal>
    </div>
  );
}

