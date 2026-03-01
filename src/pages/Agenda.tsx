import React, { useState, useRef, useEffect } from 'react';
import { ChevronLeft, ChevronRight, Plus, Calendar as CalendarIcon, Clock, Phone, Trash2, CheckCircle2, Save, User, Scissors as ScissorsIcon, ChevronDown, DollarSign, XCircle, MapPin, X, Download, GripVertical, Palette, Edit2 } from 'lucide-react';
import { format, addDays, startOfWeek, addWeeks, subWeeks, isSameDay, startOfMonth, endOfMonth, eachDayOfInterval, isToday, parseISO, addMonths, subMonths } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { clsx } from 'clsx';
import { useAppStore } from '../store';
import { Modal } from '../components/Modal';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { motion } from 'motion/react';

const PALETTE = [
  '#E63946', '#457B9D', '#1D3557', '#F4A261', '#E76F51', 
  '#2A9D8F', '#264653', '#606C38', '#283618', '#DDA15E', 
  '#BC6C25', '#8338EC', '#3A86FF', '#FF006E', '#FFBE0B',
  '#FB5607', '#7209B7', '#3F37C9', '#4361EE', '#4CC9F0',
  '#F72585', '#B5179E', '#480CA8', '#A8DADC'
];

export function Agenda() {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isMonthPickerOpen, setIsMonthPickerOpen] = useState(false);
  const [alertMessage, setAlertMessage] = useState<string | null>(null);
  const [selectedEvent, setSelectedEvent] = useState<any | null>(null);
  const [zoom, setZoom] = useState(1);

  const timelineRef = useRef<HTMLDivElement>(null);

  // Form state
  const [clienteId, setClienteId] = useState('');
  const [servicoId, setServicoId] = useState('');
  const [hora, setHora] = useState('09:00');
  const [cor, setCor] = useState(PALETTE[0]);
  const [corEsmalte, setCorEsmalte] = useState('');
  const [editingAptId, setEditingAptId] = useState<string | null>(null);

  // Drag to schedule state
  const [isDragging, setIsDragging] = useState(false);
  const [dragTime, setDragTime] = useState<string | null>(null);
  const [dragTop, setDragTop] = useState<number>(0);
  const [draggingAptId, setDraggingAptId] = useState<string | null>(null);
  const [tempDragTime, setTempDragTime] = useState<string | null>(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const dragOccurredRef = useRef(false);
  const prevZoomRef = useRef(zoom);

  const agendamentos = useAppStore((state) => state.agendamentos || []);
  const clientes = useAppStore((state) => state.clientes || []);
  const servicos = useAppStore((state) => state.servicos || []);
  const configuracoes = useAppStore((state) => state.configuracoes);
  const adicionarAgendamento = useAppStore((state) => state.adicionarAgendamento);
  const excluirAgendamento = useAppStore((state) => state.excluirAgendamento);
  const editarAgendamento = useAppStore((state) => state.editarAgendamento);

  if (!agendamentos || !clientes || !servicos) {
    return <div className="flex-1 flex items-center justify-center bg-nude-50 text-marsala-400">Carregando agenda...</div>;
  }

  const safeFormatDate = (dateString: string | undefined, formatStr: string) => {
    if (!dateString) return 'Data inválida';
    try {
      const date = parseISO(dateString);
      if (isNaN(date.getTime())) return 'Data inválida';
      return format(date, formatStr, { locale: ptBR });
    } catch {
      return 'Data inválida';
    }
  };

  const hojeStr = format(currentDate, 'yyyy-MM-dd');
  const agendamentosDoDia = agendamentos.filter(a => a.data === hojeStr);

  const HOUR_HEIGHT = 80 * zoom;

  // Scroll to current time on load
  useEffect(() => {
    if (timelineRef.current) {
      const currentHour = new Date().getHours();
      timelineRef.current.scrollTop = Math.max(0, (currentHour - 1) * HOUR_HEIGHT);
    }
  }, []);

  // Adjust scroll when zoom changes to maintain time context
  useEffect(() => {
    if (timelineRef.current && zoom !== prevZoomRef.current) {
      const currentScroll = timelineRef.current.scrollTop;
      const newScroll = currentScroll * (zoom / prevZoomRef.current);
      timelineRef.current.scrollTop = newScroll;
      prevZoomRef.current = zoom;
    }
  }, [zoom]);

  const handlePrevWeek = () => setCurrentDate(subWeeks(currentDate, 1));
  const handleNextWeek = () => setCurrentDate(addWeeks(currentDate, 1));
  
  const handlePrevMonth = () => setCurrentDate(subMonths(currentDate, 1));
  const handleNextMonth = () => setCurrentDate(addMonths(currentDate, 1));

  const handleWhatsAppClick = (phone: string, apt?: any, cliente?: any, servico?: any) => {
    const cleanPhone = phone.replace(/\D/g, '');
    let message = '';
    
    if (apt && cliente && servico && configuracoes?.mensagensRapidas) {
      let template = '';
      if (apt.status === 'pendente') template = configuracoes.mensagensRapidas.lembrete;
      else if (apt.status === 'confirmado') template = configuracoes.mensagensRapidas.confirmacao;
      else if (apt.status === 'concluido') template = configuracoes.mensagensRapidas.agradecimento;
      
      if (template) {
        message = template
          .replace('{nome}', cliente.nome.split(' ')[0])
          .replace('{data}', format(parseISO(apt.data), 'dd/MM/yyyy'))
          .replace('{hora}', apt.hora)
          .replace('{servico}', servico.nome);
      }
    }
    
    const encodedMessage = encodeURIComponent(message);
    window.open(`https://wa.me/55${cleanPhone}${message ? `?text=${encodedMessage}` : ''}`, '_blank');
  };

  const openAddModal = (defaultHora = '09:00') => {
    if (clientes.length === 0 || servicos.length === 0) {
      setAlertMessage('Cadastre pelo menos uma cliente e um serviço antes de agendar.');
      return;
    }
    setEditingAptId(null);
    setClienteId(clientes[0]?.id || '');
    setServicoId(servicos[0]?.id || '');
    setHora(defaultHora);
    setCor(PALETTE[Math.floor(Math.random() * PALETTE.length)]);
    setCorEsmalte('');
    setIsModalOpen(true);
  };

  const openEditModal = (apt: any) => {
    setEditingAptId(apt.id);
    setClienteId(apt.clienteId);
    setServicoId(apt.servicoId);
    setHora(apt.hora);
    setCor(apt.cor || PALETTE[0]);
    setCorEsmalte(apt.corEsmalte || '');
    setSelectedEvent(null);
    setIsModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!clienteId || !servicoId || !hora) return;

    if (editingAptId) {
      editarAgendamento(editingAptId, {
        clienteId,
        servicoId,
        hora,
        cor,
        corEsmalte
      });
    } else {
      adicionarAgendamento({
        clienteId,
        servicoId,
        data: hojeStr,
        hora,
        status: 'pendente',
        cor,
        corEsmalte
      });
    }
    setIsModalOpen(false);
    setCorEsmalte('');
    setEditingAptId(null);
  };

  const weekStart = startOfWeek(currentDate, { weekStartsOn: 0 });
  const weekDays = Array.from({ length: 7 }).map((_, i) => addDays(weekStart, i));

  const monthStart = startOfMonth(currentDate);
  const monthEnd = endOfMonth(currentDate);
  const monthDays = eachDayOfInterval({ start: monthStart, end: monthEnd });
  const startDayOfWeek = monthStart.getDay();
  const blanks = Array.from({ length: startDayOfWeek }).map((_, i) => i);

  // Drag to schedule logic
  const calculateTimeFromY = (y: number) => {
    // 1 hour = HOUR_HEIGHT (80px)
    const totalHours = Math.max(0, Math.min(23.9, y / HOUR_HEIGHT));
    const hours = Math.floor(totalHours);
    const minutes = Math.floor((totalHours - hours) * 60);
    
    // Round to nearest 5 minutes for a 'free' but organized feel
    const roundedMinutes = Math.round(minutes / 5) * 5;
    let finalHours = hours;
    let finalMinutes = roundedMinutes;
    
    if (finalMinutes >= 60) {
      finalHours += 1;
      finalMinutes = 0;
    }
    
    // Constrain to valid hours (00:00 to 23:55)
    finalHours = Math.min(23, Math.max(0, finalHours));
    
    const time = `${finalHours.toString().padStart(2, '0')}:${finalMinutes.toString().padStart(2, '0')}`;
    const top = (finalHours + finalMinutes / 60) * HOUR_HEIGHT;
    
    return { time, top };
  };

  const handlePointerDown = (e: React.PointerEvent) => {
    if ((e.target as HTMLElement).closest('.event-block')) return;
    if (!timelineRef.current) return;
    
    const rect = timelineRef.current.getBoundingClientRect();
    const y = e.clientY - rect.top + timelineRef.current.scrollTop;
    const { time, top } = calculateTimeFromY(y);
    
    setIsDragging(true);
    setDragTime(time);
    setDragTop(top);
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!isDragging || !timelineRef.current) return;
    const rect = timelineRef.current.getBoundingClientRect();
    const y = e.clientY - rect.top + timelineRef.current.scrollTop;
    const { time, top } = calculateTimeFromY(y);
    setDragTime(time);
    setDragTop(top);
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    if (!isDragging || !timelineRef.current) return;
    setIsDragging(false);
    const rect = timelineRef.current.getBoundingClientRect();
    const y = e.clientY - rect.top + timelineRef.current.scrollTop;
    const { time } = calculateTimeFromY(y);
    setDragTime(null);
    openAddModal(time);
    (e.target as HTMLElement).releasePointerCapture(e.pointerId);
  };

  // Calculate overlapping events for layout
  const getEventStyles = (apt: any) => {
    if (!apt || !apt.hora) return { top: 0, height: 0, width: '100%', left: 0, minWidth: '100%' };
    const servico = servicos.find(s => s.id === apt.servicoId);
    const duracao = servico?.duracao || 60;
    const [h, m] = (apt.hora || '00:00').split(':').map(Number);
    const hNum = isNaN(h) ? 0 : h;
    const mNum = isNaN(m) ? 0 : m;
    const start = hNum * 60 + mNum;
    const top = (start / 60) * HOUR_HEIGHT;
    const height = 32 * zoom; // Proportional height for all appointments

    // Single column layout as requested
    const width = 'calc(100% - 10px)';
    const minWidth = 'auto';
    const left = '5px';

    return { top, height, width, left, minWidth };
  };

  const exportToPDF = () => {
    const doc = new jsPDF();
    const dateStr = format(currentDate, "dd 'de' MMMM 'de' yyyy", { locale: ptBR });
    
    doc.setFontSize(18);
    doc.text(`Agenda - ${dateStr}`, 14, 20);
    
    const tableData = agendamentosDoDia.map(apt => {
      const cliente = clientes.find(c => c.id === apt.clienteId);
      const servico = servicos.find(s => s.id === apt.servicoId);
      const endereco = cliente ? `${cliente.endereco1 || ''} ${cliente.endereco2 || ''}`.trim() : '-';
      
      return [
        apt.hora,
        cliente?.nome || '-',
        servico?.nome || '-',
        endereco || 'Não informado',
        (apt.status || 'pendente').toUpperCase()
      ];
    });

    autoTable(doc, {
      startY: 30,
      head: [['Horário', 'Cliente', 'Serviço', 'Endereço', 'Status']],
      body: tableData,
      theme: 'grid',
      headStyles: { fillColor: [244, 63, 94], textColor: 255 },
      styles: { fontSize: 10 },
      columnStyles: {
        0: { cellWidth: 25 },
        1: { cellWidth: 40 },
        2: { cellWidth: 40 },
        3: { cellWidth: 'auto' },
        4: { cellWidth: 30 }
      }
    });

    doc.save(`Agenda_${format(currentDate, 'yyyy-MM-dd')}.pdf`);
  };

  const handleDrag = (apt: any, _: any, info: any) => {
    if (!info || !info.offset || typeof info.offset.y !== 'number') return;
    try {
      const { top: oldTop } = getEventStyles(apt);
      const newTop = oldTop + info.offset.y;
      const { time } = calculateTimeFromY(newTop);
      if (time) setTempDragTime(time);
    } catch (err) {
      console.error("Drag error:", err);
    }
  };

  const handleDragEnd = (apt: any, _: any, info: any) => {
    if (!info || !info.offset || typeof info.offset.y !== 'number') {
      setDraggingAptId(null);
      setTempDragTime(null);
      return;
    }
    try {
      const { top: oldTop } = getEventStyles(apt);
      const newTop = oldTop + info.offset.y;
      const { time } = calculateTimeFromY(newTop);
      
      if (time && apt && time !== apt.hora) {
        editarAgendamento(apt.id, { hora: time });
      }
    } catch (err) {
      console.error("Drag end error:", err);
    } finally {
      setDraggingAptId(null);
      setTempDragTime(null);
    }
  };

  return (
    <div className="h-[calc(100vh-80px)] lg:h-screen flex flex-col bg-nude-50 pb-20 lg:pb-0 relative -mx-4 sm:-mx-8 lg:mx-0 lg:-mt-8">
      {/* Header */}
      <div className="bg-white px-4 py-4 sm:px-8 sm:py-6 border-b border-rose-100 flex items-center justify-between sticky top-0 z-20 shadow-sm">
        <div className="flex items-center gap-2 sm:gap-4">
          <button 
            onClick={() => setIsMonthPickerOpen(!isMonthPickerOpen)}
            className="flex items-center gap-2 text-xl sm:text-2xl font-display font-bold text-marsala-900 hover:text-rose-600 transition-colors"
          >
            <span className="capitalize">{format(currentDate, "MMMM", { locale: ptBR })}</span>
            <span className="text-rose-400 font-medium text-sm sm:text-base ml-1">
              • {format(currentDate, "EEEE", { locale: ptBR })}
            </span>
            <ChevronDown className={clsx("w-5 h-5 sm:w-6 sm:h-6 transition-transform", isMonthPickerOpen && "rotate-180")} />
          </button>
        </div>
        
        <div className="flex items-center gap-2 sm:gap-4">
          <button 
            onClick={exportToPDF}
            className="p-2 sm:px-4 sm:py-2 rounded-xl border border-rose-200 text-rose-600 font-bold text-sm hover:bg-rose-50 transition-colors flex items-center gap-2"
            title="Salvar PDF do Dia"
          >
            <Download className="w-4 h-4" />
            <span className="hidden sm:inline">Salvar PDF</span>
          </button>
          <button 
            onClick={() => setCurrentDate(new Date())}
            className="p-2 sm:px-4 sm:py-2 rounded-xl border border-marsala-200 text-marsala-600 font-bold text-sm hover:bg-marsala-50 transition-colors flex items-center gap-2"
          >
            <CalendarIcon className="w-4 h-4" />
            <span className="hidden sm:inline">Hoje</span>
          </button>
        </div>
      </div>

      {/* Month Picker Dropdown */}
      {isMonthPickerOpen && (
        <div className="absolute top-[73px] sm:top-[89px] left-0 right-0 bg-white border-b border-rose-100 shadow-xl z-30 p-6 animate-in slide-in-from-top-2">
          <div className="max-w-md mx-auto">
            <div className="flex items-center justify-between mb-4">
              <button onClick={handlePrevMonth} className="p-2 hover:bg-marsala-50 rounded-full text-marsala-500"><ChevronLeft className="w-6 h-6" /></button>
              <span className="font-bold text-lg text-marsala-900 capitalize">{format(currentDate, "MMMM yyyy", { locale: ptBR })}</span>
              <button onClick={handleNextMonth} className="p-2 hover:bg-marsala-50 rounded-full text-marsala-500"><ChevronRight className="w-6 h-6" /></button>
            </div>
            <div className="grid grid-cols-7 gap-1 text-center mb-2">
              {['D', 'S', 'T', 'Q', 'Q', 'S', 'S'].map(d => (
                <div key={d} className="text-xs font-bold text-marsala-400">{d}</div>
              ))}
            </div>
            <div className="grid grid-cols-7 gap-1">
              {blanks.map(b => <div key={`blank-${b}`} />)}
              {monthDays.map(day => {
                const isSelected = isSameDay(day, currentDate);
                const isTodayDate = isToday(day);
                const hasApt = agendamentos.some(a => a.data === format(day, 'yyyy-MM-dd'));
                
                return (
                  <button
                    key={day.toISOString()}
                    onClick={() => {
                      setCurrentDate(day);
                      setIsMonthPickerOpen(false);
                    }}
                    className={clsx(
                      "aspect-square rounded-full flex flex-col items-center justify-center text-sm relative transition-all",
                      isSelected ? "bg-marsala-600 text-white font-bold shadow-md" : 
                      isTodayDate ? "text-marsala-700 font-bold bg-marsala-50" : "text-marsala-900 hover:bg-marsala-50",
                    )}
                  >
                    <span>{format(day, 'd')}</span>
                    {hasApt && !isSelected && (
                      <div className="w-1 h-1 bg-marsala-400 rounded-full absolute bottom-1" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Week Strip */}
      <div className="bg-white border-b border-rose-100 px-2 sm:px-4 py-3 sticky top-0 z-10 shadow-sm">
        <div className="flex items-center justify-between max-w-3xl mx-auto">
          <button onClick={handlePrevWeek} className="p-1 sm:p-2 text-marsala-400 hover:text-marsala-600"><ChevronLeft className="w-5 h-5 sm:w-6 sm:h-6" /></button>
          <div className="flex-1 flex justify-between px-2 sm:px-6">
            {weekDays.map(day => {
              const isSelected = isSameDay(day, currentDate);
              const isTodayDate = isToday(day);
              const hasApt = agendamentos.some(a => a.data === format(day, 'yyyy-MM-dd'));
              
              return (
                <button
                  key={day.toISOString()}
                  onClick={() => setCurrentDate(day)}
                  className="flex flex-col items-center gap-1 sm:gap-2 group"
                >
                  <span className={clsx(
                    "text-[10px] sm:text-xs font-bold uppercase tracking-wider transition-colors",
                    isSelected ? "text-marsala-600" : "text-marsala-400 group-hover:text-marsala-500"
                  )}>
                    {format(day, 'EE', { locale: ptBR }).substring(0, 1)}
                  </span>
                  <div className={clsx(
                    "w-8 h-8 sm:w-10 sm:h-10 rounded-full flex items-center justify-center text-sm sm:text-base transition-all relative",
                    isSelected ? "bg-rose-600 text-white font-bold shadow-md" : 
                    isTodayDate ? "text-rose-700 font-bold bg-rose-50" : "text-marsala-900 group-hover:bg-marsala-50"
                  )}>
                    {format(day, 'd')}
                    {hasApt && !isSelected && (
                      <div className="w-1 h-1 bg-marsala-400 rounded-full absolute bottom-1 sm:bottom-1.5" />
                    )}
                  </div>
                </button>
              );
            })}
          </div>
          <button onClick={handleNextWeek} className="p-1 sm:p-2 text-marsala-400 hover:text-marsala-600"><ChevronRight className="w-5 h-5 sm:w-6 sm:h-6" /></button>
        </div>
      </div>

      {/* Timeline */}
      <div className="flex-1 overflow-auto bg-white relative" ref={timelineRef}>
        <div className="relative" style={{ minHeight: `${24 * HOUR_HEIGHT}px`, minWidth: '100%' }}> {/* 24 hours * dynamic height */}
          {/* Time Grid */}
          {Array.from({ length: 24 }).map((_, i) => (
            <div 
              key={i} 
              className="absolute w-full flex"
              style={{ top: `${i * HOUR_HEIGHT}px`, height: `${HOUR_HEIGHT}px` }}
            >
              <div className="w-16 sm:w-20 shrink-0 border-r-2 border-rose-200 flex flex-col items-center pt-2 bg-white sticky left-0 z-30 shadow-[4px_0_8px_-4px_rgba(0,0,0,0.05)]">
                <span className="text-[10px] sm:text-xs font-bold text-marsala-600">
                  {i.toString().padStart(2, '0')}:00
                </span>
              </div>
              <div className="flex-1 relative border-t-2 border-rose-200 transition-colors">
                {/* Half-hour dashed line */}
                <div className="absolute w-full border-t border-dashed border-rose-200/60" style={{ top: '50%' }} />
              </div>
            </div>
          ))}

          {/* Events */}
          <div className="absolute top-0 left-16 sm:left-20 right-0 bottom-0 pointer-events-none z-20">
            <div className="relative w-full h-full">
              {agendamentosDoDia.map(apt => {
                const cliente = clientes.find(c => c.id === apt.clienteId);
                const servico = servicos.find(s => s.id === apt.servicoId);
                
                const [h, m] = (apt.hora || '00:00').split(':').map(Number);
                const duracao = servico?.duracao || 60;
                const { top, height, width, left, minWidth } = getEventStyles(apt);
                
                const isConcluido = apt.status === 'concluido';
                const bgColor = isConcluido ? '#39FF14' : (apt.cor || PALETTE[0]);
                const textColor = isConcluido ? '#000000' : '#FFFFFF';
                const hNum = isNaN(h) ? 0 : h;
                const mNum = isNaN(m) ? 0 : m;
                const endTime = format(new Date(new Date().setHours(hNum, mNum + duracao)), 'HH:mm');

                const isThisAptDragging = draggingAptId === apt.id;
                const displayTime = isThisAptDragging && tempDragTime ? tempDragTime : apt.hora;

                return (
                  <motion.div
                    key={`${apt.id}-${apt.hora}-${zoom}`}
                    drag="y"
                    dragMomentum={false}
                    dragElastic={0}
                    onDragStart={() => {
                      setDraggingAptId(apt.id);
                      dragOccurredRef.current = true;
                    }}
                    onDrag={(e, info) => handleDrag(apt, e, info)}
                    onDragEnd={(_, info) => {
                      handleDragEnd(apt, _, info);
                      // Use a small timeout to reset the flag after the click event would have fired
                      setTimeout(() => {
                        dragOccurredRef.current = false;
                      }, 100);
                    }}
                    whileDrag={{ 
                      scale: 1.02, 
                      zIndex: 100, 
                      boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.25)",
                      cursor: 'grabbing'
                    }}
                    onClick={() => {
                      if (!dragOccurredRef.current) {
                        setSelectedEvent(apt);
                      }
                    }}
                    className={clsx(
                      "absolute rounded-md sm:rounded-lg px-2 py-1 shadow-sm overflow-hidden pointer-events-auto cursor-grab transition-colors event-block border border-black/5 flex items-center gap-2 group active:cursor-grabbing",
                      isThisAptDragging && "ring-2 ring-white ring-offset-2 ring-offset-rose-500"
                    )}
                    style={{ 
                      top: `${top}px`, 
                      height: `${height}px`, // Use calculated height (fixed 28px)
                      minWidth,
                      width, 
                      left,
                      backgroundColor: bgColor,
                      color: textColor,
                      zIndex: 20,
                      touchAction: 'none' // Required for mobile drag
                    }}
                  >
                    {/* Drag Handle */}
                    <div className="shrink-0 opacity-40 group-hover:opacity-100 transition-opacity">
                      <GripVertical className="w-3 h-3" />
                    </div>

                        <div className={clsx(
                          "w-2 h-2 rounded-full border border-white/80 shrink-0 shadow-sm",
                          apt.status === 'confirmado' ? 'bg-green-400' :
                          apt.status === 'pendente' ? 'bg-yellow-400' :
                          apt.status === 'concluido' ? 'bg-blue-600' :
                          'bg-red-400'
                        )} />
                    
                    <div className="flex items-center gap-1.5 sm:gap-2 h-full w-full sticky left-0">
                      <div className={clsx(
                        "flex items-center gap-1 transition-all duration-200",
                        isThisAptDragging && "bg-white text-rose-600 px-2 py-0.5 rounded-md shadow-lg scale-110"
                      )}>
                        <Clock className={clsx("w-3 h-3", isThisAptDragging ? "animate-pulse" : "hidden")} />
                        <span className="font-bold text-[10px] sm:text-xs whitespace-nowrap drop-shadow-sm">
                          {displayTime}
                        </span>
                      </div>
                      <div className="w-px h-3 bg-white/40 shrink-0" />
                      <span className="font-bold text-[10px] sm:text-xs whitespace-nowrap drop-shadow-sm">
                        {cliente?.nome}
                      </span>
                      <div className="w-px h-3 bg-white/40 shrink-0" />
                      <span className="font-bold text-[10px] sm:text-xs whitespace-nowrap opacity-90 drop-shadow-sm">
                        {servico?.nome} {apt.corEsmalte && `| ${apt.corEsmalte}`}
                      </span>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Zoom Controls */}
      <div className="absolute bottom-64 right-4 z-50 flex flex-col gap-2">
        <button 
          onClick={() => setZoom(prev => Math.min(prev + 0.2, 3))}
          className="w-8 h-8 bg-white border-2 border-rose-200 rounded-full flex items-center justify-center text-rose-500 shadow-lg active:scale-95 transition-transform"
        >
          <Plus className="w-4 h-4" />
        </button>
        <button 
          onClick={() => setZoom(prev => Math.max(prev - 0.2, 0.5))}
          className="w-8 h-8 bg-white border-2 border-rose-200 rounded-full flex items-center justify-center text-rose-500 shadow-lg active:scale-95 transition-transform"
        >
          <div className="w-2 h-0.5 bg-rose-500 rounded-full" />
        </button>
      </div>

      {/* Floating Action Button */}
      <button
        onClick={() => openAddModal()}
        className="absolute bottom-32 lg:bottom-8 right-4 w-12 h-12 bg-rose-600 text-white rounded-2xl shadow-xl shadow-rose-200/40 flex items-center justify-center hover:bg-rose-700 hover:scale-110 transition-all active:scale-90 z-[60]"
      >
        <Plus className="w-6 h-6" />
      </button>

      {/* Event Details Modal */}
      <Modal
        isOpen={!!selectedEvent}
        onClose={() => {
          setSelectedEvent(null);
          setShowDeleteConfirm(false);
        }}
        title="Detalhes do Agendamento"
      >
        {selectedEvent && (() => {
          const cliente = clientes.find(c => c.id === selectedEvent.clienteId);
          const servico = servicos.find(s => s.id === selectedEvent.servicoId);
          const [h, m] = (selectedEvent.hora || '00:00').split(':').map(Number);
          const duracao = servico?.duracao || 60;
          const hNum = isNaN(h) ? 0 : h;
          const mNum = isNaN(m) ? 0 : m;
          const endTime = format(new Date(new Date().setHours(hNum, mNum + duracao)), 'HH:mm');

          return (
            <div className="space-y-6">
              <div className="flex items-center gap-4 p-4 rounded-2xl border" style={{ backgroundColor: `${selectedEvent.cor || PALETTE[0]}15`, borderColor: `${selectedEvent.cor || PALETTE[0]}30` }}>
                <div className="w-12 h-12 rounded-xl flex items-center justify-center shadow-sm text-white" style={{ backgroundColor: selectedEvent.cor || PALETTE[0] }}>
                  <User className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-display font-bold text-xl text-marsala-900">{cliente?.nome}</h3>
                  {cliente?.whatsapp && <p className="text-sm opacity-70">{cliente.whatsapp}</p>}
                </div>
              </div>

              <div className="space-y-4 px-2">
                <div className="flex items-center gap-3 text-marsala-900">
                  <ScissorsIcon className="w-5 h-5 text-rose-400" />
                  <span className="font-medium">{servico?.nome} {selectedEvent.corEsmalte && `| ${selectedEvent.corEsmalte}`}</span>
                </div>
                <div className="flex items-center gap-3 text-marsala-900">
                  <Clock className="w-5 h-5 text-rose-400" />
                  <span className="font-medium">
                    {safeFormatDate(selectedEvent.data, "EEEE, d 'de' MMMM")} • {selectedEvent.hora}
                  </span>
                </div>
                <div className="flex items-center gap-3 text-marsala-900">
                  <DollarSign className="w-5 h-5 text-rose-400" />
                  <span className="font-medium">R$ {servico?.valor ? servico.valor.toFixed(2).replace('.', ',') : '0,00'}</span>
                </div>

                {cliente?.endereco1 && (
                  <div className="pt-4 border-t border-rose-50">
                    <div className="flex items-center justify-between gap-4 p-4 rounded-2xl bg-nude-50 border-2 border-rose-100">
                      <div className="flex items-center gap-3 text-marsala-900 overflow-hidden">
                        <MapPin className="w-5 h-5 text-rose-400 shrink-0" />
                        <div className="text-sm leading-tight truncate">
                          <p className="font-bold">{cliente.endereco1}</p>
                          {cliente.endereco2 && <p className="text-rose-400 text-xs">{cliente.endereco2}</p>}
                        </div>
                      </div>
                      <button 
                        onClick={() => {
                          const address = `${cliente.endereco1} ${cliente.endereco2 || ''}`;
                          window.open(`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`, '_blank');
                        }}
                        className="w-10 h-10 bg-white rounded-xl border-2 border-rose-200 flex items-center justify-center text-rose-500 hover:bg-rose-500 hover:text-white transition-all shadow-sm shrink-0"
                        title="Abrir no GPS"
                      >
                        <MapPin className="w-5 h-5" />
                      </button>
                    </div>
                  </div>
                )}
              </div>

              <div className="pt-6 border-t border-rose-100 flex flex-col gap-3">
                <div className="flex gap-3">
                  <select
                    value={selectedEvent.status || 'pendente'}
                    onChange={(e) => {
                      editarAgendamento(selectedEvent.id, { status: e.target.value as any });
                      setSelectedEvent({ ...selectedEvent, status: e.target.value });
                    }}
                    className={clsx(
                      "flex-1 uppercase text-xs font-bold tracking-[0.1em] px-4 py-3 rounded-xl appearance-none cursor-pointer border-none focus:ring-2 focus:ring-rose-200 transition-colors text-center",
                      selectedEvent.status === 'confirmado' ? 'bg-green-100 text-green-700' :
                      selectedEvent.status === 'concluido' ? 'bg-blue-100 text-blue-700' :
                      selectedEvent.status === 'cancelado' ? 'bg-red-100 text-red-700' :
                      'bg-yellow-100 text-yellow-700'
                    )}
                    style={{ textAlignLast: 'center' }}
                  >
                    <option value="pendente">PENDENTE</option>
                    <option value="confirmado">CONFIRMADO</option>
                    <option value="concluido">CONCLUÍDO</option>
                    <option value="cancelado">CANCELADO</option>
                  </select>
                  
                  {cliente?.whatsapp && (
                    <button 
                      onClick={() => handleWhatsAppClick(cliente.whatsapp, selectedEvent, cliente, servico)}
                      className="flex-1 flex flex-col items-center justify-center gap-0.5 text-white bg-green-500 hover:bg-green-600 transition-colors py-2 rounded-xl shadow-sm"
                    >
                      <div className="flex items-center gap-2 text-sm font-bold">
                        <Phone className="w-4 h-4" /> WhatsApp
                      </div>
                      <span className="text-[9px] uppercase tracking-wider opacity-90 font-medium">
                        {selectedEvent.status === 'pendente' ? 'Enviar Lembrete' :
                         selectedEvent.status === 'confirmado' ? 'Enviar Confirmação' :
                         selectedEvent.status === 'concluido' ? 'Enviar Agradecimento' : 'Enviar Mensagem'}
                      </span>
                    </button>
                  )}
                </div>

                <div className="flex flex-col gap-2">
                  {showDeleteConfirm ? (
                    <div className="bg-red-50 p-4 rounded-xl border border-red-100 flex flex-col gap-3">
                      <p className="text-red-800 text-sm font-medium text-center">Tem certeza que deseja excluir?</p>
                      <div className="flex gap-2">
                        <button 
                          onClick={() => setShowDeleteConfirm(false)}
                          className="flex-1 py-2 text-sm font-bold text-red-600 bg-white border border-red-200 rounded-lg hover:bg-red-50 transition-colors"
                        >
                          Cancelar
                        </button>
                        <button 
                          onClick={() => {
                            excluirAgendamento(selectedEvent.id);
                            setSelectedEvent(null);
                            setShowDeleteConfirm(false);
                          }}
                          className="flex-1 py-2 text-sm font-bold text-white bg-red-500 rounded-lg hover:bg-red-600 transition-colors shadow-sm"
                        >
                          Sim, Excluir
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex gap-2">
                      <button 
                        onClick={() => openEditModal(selectedEvent)}
                        className="flex-1 py-3 text-sm font-bold text-marsala-600 hover:bg-rose-50 rounded-xl transition-colors flex items-center justify-center gap-2 border-2 border-rose-100"
                      >
                        <Edit2 className="w-4 h-4" /> Editar
                      </button>
                      <button 
                        onClick={() => setShowDeleteConfirm(true)}
                        className="flex-1 py-3 text-sm font-bold text-red-500 hover:bg-red-50 rounded-xl transition-colors flex items-center justify-center gap-2 border-2 border-red-100"
                      >
                        <Trash2 className="w-4 h-4" /> Excluir
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          );
        })()}
      </Modal>

      {/* Modal Add */}
      <Modal 
        isOpen={isModalOpen} 
        onClose={() => {
          setIsModalOpen(false);
          setEditingAptId(null);
        }} 
        title={editingAptId ? "Editar Agendamento" : "Novo Agendamento"}
      >
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <label className="label-premium">Cliente</label>
            <div className="relative">
              <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-rose-400 z-10" />
              <select 
                value={clienteId}
                onChange={(e) => setClienteId(e.target.value)}
                className="select-field !pl-16"
                required
              >
                {clientes.map(c => (
                  <option key={c.id} value={c.id}>{c.nome}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="space-y-2">
            <label className="label-premium">Serviço</label>
            <div className="relative">
              <ScissorsIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-rose-400 z-10" />
              <select 
                value={servicoId}
                onChange={(e) => setServicoId(e.target.value)}
                className="select-field !pl-16"
                required
              >
                {servicos.map(s => (
                  <option key={s.id} value={s.id}>{s.nome} - R$ {s.valor}</option>
                ))}
              </select>
            </div>
          </div>
          
          <div className="space-y-2">
            <label className="label-premium">Horário</label>
            <div className="relative">
              <Clock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-rose-400 z-10" />
              <input 
                type="time" 
                value={hora}
                onChange={(e) => setHora(e.target.value)}
                className="input-field !pl-16" 
                required
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-[10px] font-bold text-rose-400 uppercase tracking-widest ml-1">CORE DO ESMALTE</label>
            <div className="relative">
              <Palette className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-rose-400 z-10" />
              <input 
                type="text" 
                value={corEsmalte}
                onChange={(e) => setCorEsmalte(e.target.value)}
                placeholder="Ex: Vermelho Rubi, Francesinha..." 
                className="input-field !pl-16 font-medium" 
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-[10px] font-bold text-rose-400 uppercase tracking-widest ml-1">Cor de Identificação</label>
            <div className="flex flex-wrap gap-2 p-2">
              {PALETTE.map(c => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setCor(c)}
                  className={clsx(
                    "w-8 h-8 rounded-full transition-transform",
                    cor === c ? "scale-125 ring-2 ring-offset-2 ring-rose-400 shadow-md" : "hover:scale-110"
                  )}
                  style={{ backgroundColor: c }}
                />
              ))}
            </div>
          </div>

          <button type="submit" className="w-full btn-primary py-5 font-bold flex items-center justify-center gap-2">
            <Save className="w-5 h-5" />
            <span>{editingAptId ? 'Salvar Alterações' : 'Confirmar Agendamento'}</span>
          </button>
        </form>
      </Modal>
    </div>
  );
}
