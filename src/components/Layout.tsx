import React, { useState, ReactNode } from 'react';
import { 
  LayoutDashboard, 
  Calendar, 
  Users, 
  Scissors, 
  DollarSign, 
  BarChart3, 
  Settings, 
  Menu, 
  X,
  Bell,
  Search
} from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { clsx } from 'clsx';
import { motion, AnimatePresence } from 'motion/react';
import { useAppStore } from '../store';

interface LayoutProps {
  children: ReactNode;
}

const menuItems = [
  { icon: LayoutDashboard, label: 'Visão Geral', path: '/' },
  { icon: Calendar, label: 'Agenda', path: '/agenda' },
  { icon: Users, label: 'Clientes', path: '/clientes' },
  { icon: Scissors, label: 'Serviços', path: '/servicos' },
  { icon: DollarSign, label: 'Financeiro', path: '/financeiro' },
  { icon: BarChart3, label: 'Relatórios', path: '/relatorios' },
  { icon: Settings, label: 'Configurações', path: '/configuracoes' },
];

export function Layout({ children }: LayoutProps) {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const location = useLocation();
  const configuracoes = useAppStore(state => state.configuracoes);
  const perfil = configuracoes?.perfil || { nome: 'Nathalia Pereira', estudio: 'Nail Planner Pro', foto: null };
  const iniciais = (perfil.nome || 'NP').substring(0, 2).toUpperCase();

  return (
    <div className="min-h-screen bg-nude-50 flex flex-col lg:flex-row font-sans">
      {/* Sidebar Desktop */}
      <aside className="hidden lg:flex flex-col w-72 bg-white border-r border-rose-100/50 shadow-sm sticky top-0 h-screen">
        <div className="p-8">
          <div className="flex items-center gap-3 mb-10">
            <div className="w-12 h-12 bg-rose-500 rounded-2xl flex items-center justify-center text-white font-serif text-2xl shadow-lg shadow-rose-200 overflow-hidden">
              {perfil.foto ? (
                <img src={perfil.foto} alt="Profile" className="w-full h-full object-cover" />
              ) : (
                iniciais
              )}
            </div>
            <div>
              <h1 className="text-xl font-display font-bold text-marsala-900 leading-tight truncate max-w-[140px]">{perfil.estudio}</h1>
              <p className="text-[10px] uppercase tracking-[0.2em] text-rose-400 font-bold">Pro Edition</p>
            </div>
          </div>

          <nav className="space-y-2">
            {menuItems.map((item) => {
              const isActive = location.pathname === item.path;
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={clsx(
                    "flex items-center gap-3 px-4 py-3.5 rounded-2xl transition-all duration-300 group",
                    isActive 
                      ? "bg-rose-50 text-rose-600 shadow-sm shadow-rose-100/50 font-semibold" 
                      : "text-marsala-400 hover:bg-nude-100 hover:text-marsala-700"
                  )}
                >
                  <item.icon className={clsx(
                    "w-5 h-5 transition-transform duration-300 group-hover:scale-110",
                    isActive ? "text-rose-500" : "text-marsala-300"
                  )} />
                  <span className="text-sm">{item.label}</span>
                  {isActive && (
                    <motion.div 
                      layoutId="active-pill"
                      className="ml-auto w-1.5 h-1.5 rounded-full bg-rose-500"
                    />
                  )}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="mt-auto p-8 border-t border-rose-50">
          <div className="flex items-center gap-3 p-3 rounded-2xl bg-nude-50 border border-rose-100/30">
            <div className="w-10 h-10 rounded-xl bg-rose-200 overflow-hidden flex items-center justify-center text-rose-600 font-serif font-bold">
              {perfil.foto ? (
                <img 
                  src={perfil.foto} 
                  alt="Profile" 
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                />
              ) : (
                iniciais
              )}
            </div>
            <div className="overflow-hidden">
              <p className="text-sm font-bold text-marsala-900 truncate">{perfil.nome}</p>
              <p className="text-[10px] text-rose-400 font-medium truncate">Plano Premium</p>
            </div>
          </div>
        </div>
      </aside>

      {/* Mobile Header */}
      <header className="lg:hidden bg-white border-b border-rose-100 px-6 py-4 flex items-center justify-between sticky top-0 z-50">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-rose-500 rounded-lg flex items-center justify-center text-white font-serif text-lg shadow-md overflow-hidden">
            {perfil.foto ? (
              <img src={perfil.foto} alt="Profile" className="w-full h-full object-cover" />
            ) : (
              iniciais
            )}
          </div>
          <h1 className="text-lg font-display font-bold text-marsala-900 truncate max-w-[150px]">{perfil.estudio}</h1>
        </div>
        <button 
          onClick={() => setIsMobileMenuOpen(true)}
          className="p-2 text-marsala-600 hover:bg-rose-50 rounded-xl transition-colors"
        >
          <Menu className="w-6 h-6" />
        </button>
      </header>

      {/* Mobile Menu Overlay */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <>
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsMobileMenuOpen(false)}
              className="fixed inset-0 bg-marsala-900/20 backdrop-blur-sm z-[60] lg:hidden"
            />
            <motion.div 
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="fixed right-0 top-0 bottom-0 w-80 bg-white z-[70] lg:hidden shadow-2xl flex flex-col"
            >
              <div className="p-6 flex items-center justify-between border-b border-rose-50">
                <span className="font-display font-bold text-marsala-900">Menu</span>
                <button 
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="p-2 text-marsala-400 hover:bg-rose-50 rounded-xl transition-colors"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>
              <nav className="p-6 space-y-2 flex-1">
                {menuItems.map((item) => {
                  const isActive = location.pathname === item.path;
                  return (
                    <Link
                      key={item.path}
                      to={item.path}
                      onClick={() => setIsMobileMenuOpen(false)}
                      className={clsx(
                        "flex items-center gap-3 px-4 py-4 rounded-2xl transition-all",
                        isActive 
                          ? "bg-rose-50 text-rose-600 font-bold" 
                          : "text-marsala-500 hover:bg-nude-50"
                      )}
                    >
                      <item.icon className={clsx("w-5 h-5", isActive ? "text-rose-500" : "text-marsala-300")} />
                      <span>{item.label}</span>
                    </Link>
                  );
                })}
              </nav>
              <div className="p-6 border-t border-rose-50 bg-nude-50/50">
                <Link 
                  to="/agenda"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="w-full bg-rose-500 text-white py-4 rounded-2xl font-bold shadow-lg shadow-rose-200 active:scale-95 transition-transform flex items-center justify-center"
                >
                  Novo Agendamento
                </Link>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0">
        {/* Top Bar Desktop */}
        <header className="hidden lg:flex items-center justify-between px-10 py-6 bg-white/50 backdrop-blur-md sticky top-0 z-40 border-b border-rose-100/30">
          <div className="relative w-96">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-marsala-300 z-10" />
            <input 
              type="text" 
              placeholder="Buscar clientes, serviços..." 
              className="input-field !py-2.5 !pl-11 !pr-4 !text-sm"
            />
          </div>
          <div className="flex items-center gap-4">
            <button className="p-2.5 text-marsala-400 hover:bg-white hover:text-rose-500 rounded-2xl transition-all relative group">
              <Bell className="w-5 h-5" />
              <span className="absolute top-2 right-2 w-2 h-2 bg-rose-500 rounded-full border-2 border-white group-hover:scale-125 transition-transform"></span>
            </button>
            <div className="h-8 w-px bg-rose-100 mx-2"></div>
            <Link to="/agendar" className="bg-marsala-900 text-white px-6 py-2.5 rounded-2xl text-sm font-bold hover:bg-black transition-all shadow-lg shadow-marsala-100 active:scale-95">
              Página de Agendamento
            </Link>
          </div>
        </header>

        <div className="flex-1 p-6 lg:p-10 overflow-y-auto">
          <motion.div
            key={location.pathname}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: "easeOut" }}
            className="max-w-7xl mx-auto w-full"
          >
            {children}
          </motion.div>
        </div>

        {/* Mobile Bottom Nav */}
        <nav className="lg:hidden fixed bottom-6 left-6 right-6 bg-white/95 backdrop-blur-xl border-2 border-rose-200 flex justify-around items-center rounded-[2rem] shadow-[0_20px_50px_rgba(149,82,81,0.25),0_4px_10px_rgba(0,0,0,0.05)] z-50 h-20 px-4">
          {menuItems.slice(0, 5).map((item) => {
            const isActive = location.pathname === item.path;
            return (
              <Link
                key={item.path}
                to={item.path}
                className={clsx(
                  "flex flex-col items-center justify-center w-14 h-14 rounded-2xl transition-all duration-300",
                  isActive ? "text-rose-600 bg-rose-50 scale-110 shadow-inner shadow-rose-100/50" : "text-marsala-300"
                )}
              >
                <item.icon className={clsx(
                  "w-6 h-6 drop-shadow-[0_2px_3px_rgba(0,0,0,0.15)]", 
                  isActive ? "stroke-[2.5px] drop-shadow-[0_4px_10px_rgba(244,63,94,0.4)]" : "stroke-[1.5px]"
                )} />
                <span className="text-[10px] mt-1 font-bold drop-shadow-sm">{item.label.split(' ')[0]}</span>
              </Link>
            );
          })}
        </nav>
      </main>
    </div>
  );
}
