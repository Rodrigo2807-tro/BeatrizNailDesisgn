import { useState } from 'react';
import { Calendar as CalendarIcon, Clock, CheckCircle2, MapPin, Phone, ChevronRight, Scissors, ArrowLeft } from 'lucide-react';
import { format, addDays, startOfToday } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { clsx } from 'clsx';
import { motion, AnimatePresence } from 'motion/react';

const mockServices = [
  { id: 1, name: 'Esmaltação em Gel', price: 80, duration: 60, category: 'Gel' },
  { id: 2, name: 'Mão e Pé Clássico', price: 70, duration: 90, category: 'Combo' },
  { id: 3, name: 'Manutenção Fibra', price: 100, duration: 120, category: 'Alongamento' },
  { id: 4, name: 'Spa dos Pés', price: 60, duration: 40, category: 'Spa' },
];

const mockTimes = ['09:00', '10:30', '14:00', '15:30', '17:00'];

export function AgendamentoCliente() {
  const [step, setStep] = useState(1);
  const [selectedService, setSelectedService] = useState<number | null>(null);
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [selectedTime, setSelectedTime] = useState<string | null>(null);

  const today = startOfToday();
  const nextDays = Array.from({ length: 14 }).map((_, i) => addDays(today, i));

  const handleNext = () => {
    if (step < 4) setStep(step + 1);
  };

  const handleBack = () => {
    if (step > 1) setStep(step - 1);
  };

  return (
    <div className="min-h-screen bg-nude-50 flex flex-col items-center py-12 px-4 sm:px-6 lg:px-8 font-sans">
      
      {/* Professional Header */}
      <motion.div 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md card-premium !p-8 mb-8 text-center relative overflow-hidden"
      >
        <div className="absolute top-0 left-0 w-full h-32 bg-gradient-to-br from-rose-100/50 to-gold-100/30"></div>
        <div className="relative z-10 flex flex-col items-center">
          <div className="w-28 h-28 rounded-[2rem] bg-white border-4 border-white shadow-xl flex items-center justify-center text-rose-500 font-serif text-4xl font-bold mb-6 mt-4">
            NP
          </div>
          <h1 className="font-display text-3xl font-bold text-marsala-900">Nathalia Pereira</h1>
          <p className="text-rose-400 font-bold tracking-[0.2em] text-[10px] uppercase mt-2">Nail Designer Specialist</p>
          
          <div className="flex flex-col gap-2 mt-6 text-sm text-marsala-600 font-medium">
            <span className="flex items-center justify-center gap-2 bg-nude-50 px-4 py-2 rounded-xl border border-rose-50">
              <MapPin className="w-4 h-4 text-rose-300" /> Centro, São Paulo
            </span>
            <span className="flex items-center justify-center gap-2 bg-nude-50 px-4 py-2 rounded-xl border border-rose-50">
              <Phone className="w-4 h-4 text-rose-300" /> (11) 99999-9999
            </span>
          </div>
        </div>
      </motion.div>

      {/* Booking Flow */}
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-md card-premium !p-0 overflow-hidden"
      >
        
        {/* Progress Bar */}
        <div className="flex items-center justify-between px-10 py-6 border-b border-rose-50 bg-rose-50/20">
          {[1, 2, 3, 4].map((s) => (
            <div key={s} className="flex items-center">
              <div className={clsx(
                "w-10 h-10 rounded-2xl flex items-center justify-center text-sm font-bold transition-all duration-500",
                step === s ? "bg-rose-500 text-white shadow-lg shadow-rose-200 scale-110" : 
                step > s ? "bg-rose-100 text-rose-600" : "bg-white border-2 border-rose-50 text-rose-200"
              )}>
                {step > s ? <CheckCircle2 className="w-6 h-6" /> : s}
              </div>
              {s < 4 && (
                <div className={clsx(
                  "w-6 sm:w-10 h-1 mx-1 rounded-full transition-all duration-500",
                  step > s ? "bg-rose-200" : "bg-rose-50"
                )}></div>
              )}
            </div>
          ))}
        </div>

        <div className="p-8 lg:p-10">
          <AnimatePresence mode="wait">
            {/* Step 1: Services */}
            {step === 1 && (
              <motion.div 
                key="step1"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-6"
              >
                <h2 className="font-display text-2xl font-bold text-marsala-900 mb-8 text-center italic">Escolha o Serviço</h2>
                <div className="space-y-4">
                  {mockServices.map((service) => (
                    <button
                      key={service.id}
                      onClick={() => setSelectedService(service.id)}
                      className={clsx(
                        "w-full text-left p-6 rounded-[2rem] border-2 transition-all duration-300 group",
                        selectedService === service.id 
                          ? "border-rose-500 bg-rose-50/50 shadow-lg shadow-rose-50" 
                          : "border-rose-50 hover:border-rose-200 hover:bg-nude-50/50"
                      )}
                    >
                      <div className="flex justify-between items-center">
                        <div className="flex items-center gap-4">
                          <div className={clsx(
                            "w-12 h-12 rounded-2xl flex items-center justify-center transition-colors duration-300",
                            selectedService === service.id ? "bg-rose-500 text-white" : "bg-rose-50 text-rose-300 group-hover:text-rose-500"
                          )}>
                            <Scissors className="w-6 h-6" />
                          </div>
                          <div>
                            <h3 className="font-bold text-marsala-900 text-lg">{service.name}</h3>
                            <p className="text-xs text-rose-400 font-bold flex items-center gap-1 mt-1">
                              <Clock className="w-3.5 h-3.5" /> {service.duration} MIN
                            </p>
                          </div>
                        </div>
                        <span className="font-display font-bold text-marsala-800 text-xl">
                          R$ {service.price}
                        </span>
                      </div>
                    </button>
                  ))}
                </div>
              </motion.div>
            )}

            {/* Step 2: Date & Time */}
            {step === 2 && (
              <motion.div 
                key="step2"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-8"
              >
                <h2 className="font-display text-2xl font-bold text-marsala-900 mb-2 text-center italic">Data e Horário</h2>
                
                <div>
                  <p className="text-[10px] font-bold text-rose-300 mb-4 uppercase tracking-[0.2em] text-center">Selecione o Dia</p>
                  <div className="flex gap-4 overflow-x-auto pb-4 scrollbar-hide snap-x">
                    {nextDays.map((date, i) => (
                      <button
                        key={i}
                        onClick={() => setSelectedDate(date)}
                        className={clsx(
                          "flex flex-col items-center justify-center min-w-[80px] h-24 rounded-[1.5rem] border-2 transition-all duration-300 snap-center",
                          selectedDate?.getTime() === date.getTime()
                            ? "border-rose-500 bg-rose-500 text-white shadow-xl shadow-rose-200 scale-105"
                            : "border-rose-50 hover:border-rose-200 bg-white text-marsala-700"
                        )}
                      >
                        <span className="text-[10px] font-bold uppercase tracking-widest opacity-70">
                          {format(date, 'EEE', { locale: ptBR })}
                        </span>
                        <span className="text-3xl font-display font-bold mt-1">
                          {format(date, 'dd')}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>

                <AnimatePresence>
                  {selectedDate && (
                    <motion.div 
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="space-y-4"
                    >
                      <p className="text-[10px] font-bold text-rose-300 mb-4 uppercase tracking-[0.2em] text-center">Horários Disponíveis</p>
                      <div className="grid grid-cols-3 gap-4">
                        {mockTimes.map((time, i) => (
                          <button
                            key={i}
                            onClick={() => setSelectedTime(time)}
                            className={clsx(
                              "py-4 rounded-2xl border-2 font-bold transition-all duration-300",
                              selectedTime === time
                                ? "border-rose-500 bg-rose-50 text-rose-700 shadow-md"
                                : "border-rose-50 hover:border-rose-200 bg-white text-marsala-400"
                            )}
                          >
                            {time}
                          </button>
                        ))}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            )}

            {/* Step 3: Client Info */}
            {step === 3 && (
              <motion.div 
                key="step3"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-8"
              >
                <h2 className="font-display text-2xl font-bold text-marsala-900 mb-8 text-center italic">Seus Dados</h2>
                
                <div className="space-y-6">
                  <div className="space-y-2 text-left">
                    <label className="label-premium">Nome Completo</label>
                    <input type="text" placeholder="Ex: Maria da Silva" className="input-field" />
                  </div>
                  
                  <div className="space-y-2 text-left">
                    <label className="label-premium">WhatsApp</label>
                    <input type="tel" placeholder="(00) 00000-0000" className="input-field" />
                  </div>
                  
                  <div className="space-y-2 text-left">
                    <label className="label-premium">Observações</label>
                    <textarea rows={3} placeholder="Alguma preferência ou alergia?" className="input-field resize-none h-auto"></textarea>
                  </div>
                </div>
              </motion.div>
            )}

            {/* Step 4: Confirmation */}
            {step === 4 && (
              <motion.div 
                key="step4"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="space-y-8 text-center"
              >
                <div className="w-24 h-24 bg-green-50 text-green-500 rounded-[2rem] flex items-center justify-center mx-auto mb-6 shadow-lg shadow-green-100">
                  <CheckCircle2 className="w-12 h-12" />
                </div>
                <h2 className="font-display text-3xl font-bold text-marsala-900 italic">Agendamento Confirmado!</h2>
                <p className="text-rose-400 font-medium leading-relaxed">Sua solicitação foi enviada. Você receberá uma confirmação no WhatsApp em breve.</p>
                
                <div className="bg-rose-50/30 p-8 rounded-[2.5rem] border border-rose-100 text-left mt-8">
                  <h3 className="font-bold text-rose-500 mb-6 uppercase tracking-[0.2em] text-[10px]">Resumo do Agendamento</h3>
                  <div className="space-y-4">
                    <div className="flex justify-between items-center border-b border-rose-100 pb-3">
                      <span className="text-marsala-400 text-sm font-medium flex items-center gap-2"><Scissors className="w-4 h-4 text-rose-300"/> Serviço</span>
                      <span className="font-bold text-marsala-900">{mockServices.find(s => s.id === selectedService)?.name}</span>
                    </div>
                    <div className="flex justify-between items-center border-b border-rose-100 pb-3">
                      <span className="text-marsala-400 text-sm font-medium flex items-center gap-2"><CalendarIcon className="w-4 h-4 text-rose-300"/> Data</span>
                      <span className="font-bold text-marsala-900">{selectedDate ? format(selectedDate, 'dd/MM/yyyy') : ''}</span>
                    </div>
                    <div className="flex justify-between items-center border-b border-rose-100 pb-3">
                      <span className="text-marsala-400 text-sm font-medium flex items-center gap-2"><Clock className="w-4 h-4 text-rose-300"/> Horário</span>
                      <span className="font-bold text-marsala-900">{selectedTime}</span>
                    </div>
                    <div className="flex justify-between items-center pt-4">
                      <span className="text-marsala-900 font-bold">Total Estimado</span>
                      <span className="font-display text-2xl font-bold text-marsala-900">R$ {mockServices.find(s => s.id === selectedService)?.price}</span>
                    </div>
                  </div>
                </div>
                
                <button 
                  onClick={() => window.location.reload()}
                  className="w-full btn-secondary py-5 font-bold rounded-2xl mt-4"
                >
                  Fazer Novo Agendamento
                </button>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Navigation Buttons */}
          {step < 4 && (
            <div className="mt-12 flex gap-4 pt-8 border-t border-rose-50">
              {step > 1 && (
                <button 
                  onClick={handleBack}
                  className="w-16 h-16 flex items-center justify-center rounded-2xl font-bold text-rose-400 bg-rose-50 hover:bg-rose-100 transition-all active:scale-90"
                >
                  <ArrowLeft className="w-6 h-6" />
                </button>
              )}
              <button 
                onClick={handleNext}
                disabled={(step === 1 && !selectedService) || (step === 2 && (!selectedDate || !selectedTime))}
                className="flex-1 h-16 rounded-2xl font-bold text-white bg-rose-500 hover:bg-rose-600 disabled:opacity-30 disabled:grayscale transition-all flex items-center justify-center gap-3 shadow-xl shadow-rose-100 active:scale-[0.98]"
              >
                <span>{step === 3 ? 'Confirmar Agendamento' : 'Continuar'}</span>
                {step < 3 && <ChevronRight className="w-5 h-5" />}
              </button>
            </div>
          )}
        </div>
      </motion.div>
      
      <div className="mt-12 text-center text-rose-300 text-xs font-bold uppercase tracking-widest">
        <p>Desenvolvido com ♥ por Nail Planner Pro</p>
      </div>
    </div>
  );
}
