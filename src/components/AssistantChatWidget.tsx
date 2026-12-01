import React, { useState, useRef, useEffect, useCallback } from 'react';
import { 
  MessageSquare, 
  X, 
  Send, 
  Sparkles, 
  ArrowRight, 
  CheckCircle2, 
  RotateCcw,
  Bot,
  User,
  Loader2,
  HelpCircle,
  Mic,
  MicOff,
  Volume2,
  VolumeX,
  Radio,
  PhoneCall
} from 'lucide-react';
import { COURSES, CENTER_INFO } from '../data/coursesData';
import { Course } from '../types';
import { 
  buildAcademySystemKnowledge,
  generateOfficialAcademyReply
} from '../data/aiSystemKnowledge';
import { fetchPublicCoursesWithCommercial } from '../services/courseService';
import { useWhatsappConfig } from '../utils/whatsappUtils';

interface AssistantChatWidgetProps {
  onOpenConsultation?: () => void;
  onOpenCampus?: () => void;
  onSelectCourse?: (course: Course) => void;
}

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
}

export const AssistantChatWidget: React.FC<AssistantChatWidgetProps> = ({ 
  onOpenConsultation, 
  onOpenCampus,
  onSelectCourse 
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const { whatsappConfig } = useWhatsappConfig();
  const [activeTab, setActiveTab] = useState<'ia' | 'quiz'>('ia');
  const [liveCourses, setLiveCourses] = useState<Course[]>(COURSES);

  useEffect(() => {
    fetchPublicCoursesWithCommercial().then(data => {
      if (data && data.length > 0) {
        setLiveCourses(data);
      }
    }).catch(() => {});
  }, []);
  
  // AI Chat state
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'welcome-msg',
      role: 'assistant',
      content: '¡Hola! 👋 Soy la Inteligencia Artificial Oficial de **Academias Péndulo** en Almería (Centro Homologado Nº 0400030892).\n\nConozco al detalle nuestras **33 especialidades oficiales** (temarios, módulos, horas, precios, requisitos, prácticas en concesionarios y estado de matrícula). Puedes escribirme o hablarme por el **micrófono** 🎙️. ¿Sobre qué curso quieres que te informe hoy?',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ]);
  const [inputMessage, setInputMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Voice Interaction States (STT & TTS)
  const [isListening, setIsListening] = useState(false);
  const [isAutoSpeakEnabled, setIsAutoSpeakEnabled] = useState(false);
  const [playingMessageId, setPlayingMessageId] = useState<string | null>(null);
  const [speechSupported, setSpeechSupported] = useState(true);
  const recognitionRef = useRef<any>(null);

  // Quiz state
  const [step, setStep] = useState<number>(1);
  const [selectedArea, setSelectedArea] = useState<string>('');
  const [selectedEducation, setSelectedEducation] = useState<string>('');
  const [selectedStatus, setSelectedStatus] = useState<string>('');
  const [recommendedCourse, setRecommendedCourse] = useState<Course | null>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    if (isOpen && activeTab === 'ia') {
      scrollToBottom();
    }
  }, [messages, isOpen, activeTab]);

  // Clean markdown for natural voice synthesis
  const cleanTextForSpeech = (text: string): string => {
    return text
      .replace(/[*_~`#>-]/g, ' ')
      .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
      .replace(/\s+/g, ' ')
      .trim();
  };

  // Speech Synthesis (Text to Speech)
  const speakMessage = useCallback((text: string, messageId: string) => {
    if (!('speechSynthesis' in window)) return;

    window.speechSynthesis.cancel();

    if (playingMessageId === messageId) {
      setPlayingMessageId(null);
      return;
    }

    const clean = cleanTextForSpeech(text);
    const utterance = new SpeechSynthesisUtterance(clean);
    utterance.lang = 'es-ES';
    utterance.rate = 1.05;
    utterance.pitch = 1.0;

    // Pick Spanish voice if available
    const voices = window.speechSynthesis.getVoices();
    const esVoice = voices.find(v => v.lang.startsWith('es') || v.name.includes('Spanish') || v.name.includes('Spain'));
    if (esVoice) {
      utterance.voice = esVoice;
    }

    utterance.onstart = () => {
      setPlayingMessageId(messageId);
    };

    utterance.onend = () => {
      setPlayingMessageId(null);
    };

    utterance.onerror = () => {
      setPlayingMessageId(null);
    };

    window.speechSynthesis.speak(utterance);
  }, [playingMessageId]);

  const stopSpeaking = () => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      setPlayingMessageId(null);
    }
  };

  // Setup Speech Recognition (Speech to Text)
  useEffect(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = true;
      recognition.lang = 'es-ES';

      recognition.onstart = () => {
        setIsListening(true);
        stopSpeaking();
      };

      recognition.onresult = (event: any) => {
        let transcript = '';
        for (let i = event.resultIndex; i < event.results.length; i++) {
          transcript += event.results[i][0].transcript;
        }
        setInputMessage(transcript);
      };

      recognition.onerror = (event: any) => {
        console.warn('Speech recognition error:', event.error);
        setIsListening(false);
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current = recognition;
    } else {
      setSpeechSupported(false);
    }

    return () => {
      if (recognitionRef.current) {
        try { recognitionRef.current.stop(); } catch (e) {}
      }
      stopSpeaking();
    };
  }, []);

  const toggleSpeechRecognition = () => {
    if (!speechSupported || !recognitionRef.current) {
      alert('Tu navegador no soporta entrada de voz directa. Puedes escribir tu duda en el campo de texto.');
      return;
    }

    if (isListening) {
      try {
        recognitionRef.current.stop();
      } catch (e) {}
      setIsListening(false);
    } else {
      try {
        stopSpeaking();
        recognitionRef.current.start();
      } catch (e) {
        console.error('Error starting speech recognition:', e);
      }
    }
  };

  const handleSendMessage = async (textToSend?: string) => {
    const query = (textToSend || inputMessage).trim();
    if (!query || isLoading) return;

    if (isListening && recognitionRef.current) {
      try { recognitionRef.current.stop(); } catch (e) {}
      setIsListening(false);
    }
    stopSpeaking();

    const userMsgId = `msg-${Date.now()}`;
    const userMsg: Message = { 
      id: userMsgId, 
      role: 'user', 
      content: query,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
    
    const updatedMessages = [...messages, userMsg];
    setMessages(updatedMessages);
    setInputMessage('');
    setIsLoading(true);

    try {
      let reply = '';
      try {
        const systemPrompt = buildAcademySystemKnowledge(liveCourses);
        const res = await fetch('/api/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            messages: updatedMessages.map(m => ({ role: m.role, content: m.content })),
            systemKnowledge: systemPrompt
          })
        });

        if (res.ok) {
          const data = await res.json();
          if (data && data.reply) {
            reply = data.reply;
          }
        }
      } catch (apiErr) {
        console.warn('Using local official course knowledge engine:', apiErr);
      }

      if (!reply) {
        reply = generateOfficialAcademyReply(query, liveCourses);
      }

      const assistantMsgId = `reply-${Date.now()}`;
      const assistantMsg: Message = {
        id: assistantMsgId,
        role: 'assistant',
        content: reply,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };

      setMessages(prev => [...prev, assistantMsg]);

      // If auto-speak is enabled, speak the answer
      if (isAutoSpeakEnabled) {
        setTimeout(() => {
          speakMessage(reply, assistantMsgId);
        }, 300);
      }
    } catch (err) {
      console.error('Gemini Assistant error:', err);
      const fallbackReply = generateOfficialAcademyReply(query, liveCourses);
      setMessages(prev => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          role: 'assistant',
          content: fallbackReply,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const resetQuiz = () => {
    setStep(1);
    setSelectedArea('');
    setSelectedEducation('');
    setSelectedStatus('');
    setRecommendedCourse(null);
  };

  const handleAreaSelect = (area: string) => {
    setSelectedArea(area);
    setStep(2);
  };

  const handleEducationSelect = (edu: string) => {
    setSelectedEducation(edu);
    setStep(3);
  };

  const handleStatusSelect = (status: string) => {
    setSelectedStatus(status);
    let match = COURSES.find(c => c.categoryId === selectedArea);
    if (!match) match = COURSES[0];

    if (selectedEducation === 'sin-estudios') {
      const l1 = COURSES.find(c => c.categoryId === selectedArea && c.level.includes('Nivel 1'));
      if (l1) match = l1;
    } else if (selectedEducation === 'bachiller') {
      const l3 = COURSES.find(c => c.categoryId === selectedArea && c.level.includes('Nivel 3'));
      if (l3) match = l3;
    }

    setRecommendedCourse(match);
    setStep(4);
  };

  return (
    <div className="fixed bottom-4 right-4 z-50" id="assistant-chat-widget">
      
      {/* Expanded Window */}
      {isOpen && (
        <div className="mb-3 w-[92vw] sm:w-[420px] h-[580px] bg-white rounded-3xl shadow-2xl border border-gray-200 overflow-hidden flex flex-col animate-in slide-in-from-bottom-5 duration-200">
          
          {/* Top Header */}
          <div className="bg-gradient-to-r from-gray-950 via-gray-900 to-red-950 text-white p-3.5 flex items-center justify-between border-b border-red-900/40">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-full bg-[#DC2626] text-white font-bold flex items-center justify-center text-xs shadow-md shadow-red-600/30">
                <Sparkles className="w-4 h-4 animate-pulse" />
              </div>
              <div>
                <h4 className="font-bold text-xs sm:text-sm flex items-center gap-1.5">
                  IA Academias Péndulo
                  <span className="px-1.5 py-0.5 rounded-full bg-red-600/20 text-red-300 text-[9px] font-extrabold uppercase border border-red-500/30">
                    Voz & Gemini 2026
                  </span>
                </h4>
                <p className="text-[10px] text-gray-300 font-medium">Asistente Oficial · Sede Carrera Doctoral 26</p>
              </div>
            </div>

            <div className="flex items-center gap-1">
              {/* Auto Voice Toggle */}
              <button
                onClick={() => {
                  if (playingMessageId) stopSpeaking();
                  setIsAutoSpeakEnabled(!isAutoSpeakEnabled);
                }}
                className={`p-1.5 rounded-lg transition-all text-xs flex items-center gap-1 ${
                  isAutoSpeakEnabled 
                    ? 'bg-red-600 text-white shadow-sm' 
                    : 'text-gray-400 hover:text-white hover:bg-gray-800'
                }`}
                title={isAutoSpeakEnabled ? 'Lectura por voz activada' : 'Activar lectura automática por voz'}
                aria-label="Voz automática"
              >
                {isAutoSpeakEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
              </button>

              <button 
                onClick={() => {
                  stopSpeaking();
                  setIsOpen(false);
                }} 
                className="p-1.5 text-gray-400 hover:text-white hover:bg-gray-800 rounded-lg transition-colors cursor-pointer"
                aria-label="Cerrar chat"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Navigation Tabs */}
          <div className="flex bg-gray-100 p-1 border-b border-gray-200">
            <button
              onClick={() => {
                setActiveTab('ia');
              }}
              className={`flex-1 py-2 text-xs font-extrabold rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                activeTab === 'ia'
                  ? 'bg-white text-gray-900 shadow-xs'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <Bot className="w-3.5 h-3.5 text-red-600" />
              <span>Chat & Voz Inteligente</span>
            </button>
            <button
              onClick={() => {
                setActiveTab('quiz');
              }}
              className={`flex-1 py-2 text-xs font-extrabold rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                activeTab === 'quiz'
                  ? 'bg-white text-gray-900 shadow-xs'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <HelpCircle className="w-3.5 h-3.5 text-red-600" />
              <span>Test Orientador</span>
            </button>
          </div>

          {/* TAB 1: LIVE AI CHAT & VOICE */}
          {activeTab === 'ia' && (
            <div className="flex-1 flex flex-col justify-between overflow-hidden bg-slate-50/50">
              
              {/* Messages Container */}
              <div className="flex-1 p-3.5 overflow-y-auto space-y-3.5 text-xs">
                {messages.map((m) => (
                  <div 
                    key={m.id} 
                    className={`flex items-start gap-2 ${m.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}
                  >
                    <div className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 text-xs font-bold ${
                      m.role === 'user' 
                        ? 'bg-gray-900 text-white' 
                        : 'bg-red-600 text-white shadow-xs'
                    }`}>
                      {m.role === 'user' ? <User className="w-3.5 h-3.5" /> : <Bot className="w-3.5 h-3.5" />}
                    </div>

                    <div className="max-w-[84%] flex flex-col space-y-1">
                      <div className={`p-3 rounded-2xl leading-relaxed whitespace-pre-line shadow-xs ${
                        m.role === 'user'
                          ? 'bg-[#DC2626] text-white rounded-tr-xs font-medium'
                          : 'bg-white text-gray-800 border border-gray-200 rounded-tl-xs'
                      }`}>
                        {m.content}
                      </div>

                      {/* Message Footer: Voice play & timestamp */}
                      <div className={`flex items-center gap-2 px-1 text-[10px] text-gray-400 ${m.role === 'user' ? 'justify-end' : 'justify-between'}`}>
                        {m.role === 'assistant' && (
                          <button
                            onClick={() => speakMessage(m.content, m.id)}
                            className={`flex items-center gap-1 font-semibold transition-colors ${
                              playingMessageId === m.id ? 'text-red-600 animate-pulse' : 'text-gray-500 hover:text-red-600'
                            }`}
                            title={playingMessageId === m.id ? 'Detener voz' : 'Escuchar respuesta'}
                          >
                            {playingMessageId === m.id ? (
                              <>
                                <Radio className="w-3 h-3 text-red-600 animate-spin" />
                                <span>Reproduciendo...</span>
                              </>
                            ) : (
                              <>
                                <Volume2 className="w-3 h-3" />
                                <span>Escuchar</span>
                              </>
                            )}
                          </button>
                        )}
                        <span>{m.timestamp}</span>
                      </div>
                    </div>
                  </div>
                ))}

                {isLoading && (
                  <div className="flex items-center gap-2 text-gray-500 text-xs pt-1 animate-in fade-in">
                    <div className="w-7 h-7 rounded-full bg-red-600 text-white flex items-center justify-center">
                      <Bot className="w-3.5 h-3.5" />
                    </div>
                    <div className="bg-white border border-gray-200 p-2.5 rounded-2xl rounded-tl-xs flex items-center gap-2 shadow-xs">
                      <Loader2 className="w-3.5 h-3.5 animate-spin text-red-600" />
                      <span className="font-semibold text-gray-600">Pensando respuesta oficial...</span>
                    </div>
                  </div>
                )}
                <div ref={messagesEndRef} />
              </div>

              {/* Suggestions Quick Chips */}
              <div className="px-3 py-1.5 bg-white border-t border-gray-100 flex items-center gap-1.5 overflow-x-auto text-[10px] no-scrollbar">
                <button
                  onClick={() => handleSendMessage("¿Qué cursos oficiales tenéis en Almería?")}
                  className="px-2.5 py-1 bg-gray-100 hover:bg-red-50 hover:text-red-700 text-gray-700 rounded-lg font-semibold whitespace-nowrap transition-colors"
                >
                  🚗 33 Cursos oficiales
                </button>
                <button
                  onClick={() => handleSendMessage("¿Cuáles son los precios de los cursos y modalidades de matriculación?")}
                  className="px-2.5 py-1 bg-gray-100 hover:bg-red-50 hover:text-red-700 text-gray-700 rounded-lg font-semibold whitespace-nowrap transition-colors"
                >
                  💰 Precios y Matrícula
                </button>
                <button
                  onClick={() => handleSendMessage("¿Dónde está la sede y qué teléfono tenéis?")}
                  className="px-2.5 py-1 bg-gray-100 hover:bg-red-50 hover:text-red-700 text-gray-700 rounded-lg font-semibold whitespace-nowrap transition-colors"
                >
                  📍 Carrera Doctoral 26
                </button>
                <button
                  onClick={() => handleSendMessage("¿Cómo funcionan las prácticas en empresas?")}
                  className="px-2.5 py-1 bg-gray-100 hover:bg-red-50 hover:text-red-700 text-gray-700 rounded-lg font-semibold whitespace-nowrap transition-colors"
                >
                  🛠️ Prácticas garantizadas
                </button>
              </div>

              {/* Live Listening Banner */}
              {isListening && (
                <div className="px-3 py-2 bg-red-50 border-t border-red-200 flex items-center justify-between animate-pulse">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-red-600 animate-ping" />
                    <span className="text-xs font-bold text-red-700">Te estoy escuchando... Habla ahora</span>
                  </div>
                  <button
                    onClick={toggleSpeechRecognition}
                    className="text-[11px] font-bold text-red-600 hover:underline"
                  >
                    Detener micro
                  </button>
                </div>
              )}

              {/* Chat Input Bar */}
              <div className="p-2.5 bg-white border-t border-gray-200 flex items-center gap-2">
                {/* Voice Input Mic Button */}
                <button
                  onClick={toggleSpeechRecognition}
                  className={`p-2.5 rounded-xl transition-all cursor-pointer shrink-0 ${
                    isListening
                      ? 'bg-red-600 text-white animate-bounce shadow-md shadow-red-500/40'
                      : 'bg-gray-100 hover:bg-red-50 text-gray-700 hover:text-red-600 border border-gray-200'
                  }`}
                  title={isListening ? 'Detener grabación de voz' : 'Hablar por voz con la IA'}
                  aria-label="Entrada de voz"
                >
                  {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
                </button>

                <input
                  type="text"
                  value={inputMessage}
                  onChange={(e) => setInputMessage(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
                  placeholder={isListening ? 'Escuchando tu voz...' : 'Escribe o pulsa el micro para hablar...'}
                  className="flex-1 px-3 py-2 bg-gray-100 border border-gray-200 rounded-xl text-xs text-gray-900 focus:outline-none focus:ring-2 focus:ring-red-500 transition-all"
                />

                <button
                  onClick={() => handleSendMessage()}
                  disabled={isLoading || !inputMessage.trim()}
                  className="p-2.5 bg-[#DC2626] hover:bg-[#B91C1C] disabled:bg-gray-300 text-white rounded-xl transition-all cursor-pointer shrink-0 shadow-sm"
                  aria-label="Enviar mensaje"
                >
                  <Send className="w-4 h-4" />
                </button>
              </div>

            </div>
          )}

          {/* TAB 2: GUIDED QUIZ */}
          {activeTab === 'quiz' && (
            <div className="flex-1 p-4 overflow-y-auto space-y-4 text-xs bg-white">
              
              <div className="flex items-center justify-between pb-2 border-b border-gray-100">
                <span className="font-bold text-gray-800 text-xs">Test Orientador Rápido</span>
                <button 
                  onClick={resetQuiz} 
                  className="text-red-600 hover:underline flex items-center gap-1 text-[11px] font-semibold"
                >
                  <RotateCcw className="w-3 h-3" /> Reiniciar
                </button>
              </div>

              {step === 1 && (
                <div className="space-y-2 animate-in fade-in">
                  <p className="font-bold text-gray-800">1. ¿Qué área te interesa más?</p>
                  <div className="grid grid-cols-1 gap-1.5">
                    <button onClick={() => handleAreaSelect('tmv')} className="w-full text-left p-2.5 bg-gray-50 hover:bg-red-50 border border-gray-200 hover:border-red-300 rounded-xl font-medium text-gray-800 transition-colors">
                      🚗 Automoción, Mecánica, Híbridos & ADAS (32 cursos)
                    </button>
                    <button onClick={() => handleAreaSelect('fco')} className="w-full text-left p-2.5 bg-gray-50 hover:bg-red-50 border border-gray-200 hover:border-red-300 rounded-xl font-medium text-gray-800 transition-colors">
                      🦺 Prevención de Riesgos Laborales (PRL) & Seguridad
                    </button>
                  </div>
                </div>
              )}

              {step === 2 && (
                <div className="space-y-2 animate-in fade-in">
                  <p className="font-bold text-gray-800">2. ¿Nivel máximo de estudios?</p>
                  <div className="grid grid-cols-1 gap-1.5">
                    <button onClick={() => handleEducationSelect('sin-estudios')} className="w-full text-left p-2.5 bg-gray-50 hover:bg-red-50 border border-gray-200 hover:border-red-300 rounded-xl font-medium text-gray-800 transition-colors">
                      Sin titulación previa requerida (Acceso Nivel 1)
                    </button>
                    <button onClick={() => handleEducationSelect('eso')} className="w-full text-left p-2.5 bg-gray-50 hover:bg-red-50 border border-gray-200 hover:border-red-300 rounded-xl font-medium text-gray-800 transition-colors">
                      Graduado ESO / FP Básica / 2º BUP (Acceso Nivel 2)
                    </button>
                    <button onClick={() => handleEducationSelect('bachiller')} className="w-full text-left p-2.5 bg-gray-50 hover:bg-red-50 border border-gray-200 hover:border-red-300 rounded-xl font-medium text-gray-800 transition-colors">
                      Bachillerato / Grado Superior / Universidad (Nivel 3)
                    </button>
                  </div>
                </div>
              )}

              {step === 3 && (
                <div className="space-y-2 animate-in fade-in">
                  <p className="font-bold text-gray-800">3. ¿Situación laboral actual?</p>
                  <div className="grid grid-cols-1 gap-1.5">
                    <button onClick={() => handleStatusSelect('desempleado')} className="w-full text-left p-2.5 bg-gray-50 hover:bg-red-50 border border-gray-200 hover:border-red-300 rounded-xl font-medium text-gray-800 transition-colors">
                      Particular / Desempleado (Matrícula privada con becas y descuentos)
                    </button>
                    <button onClick={() => handleStatusSelect('trabajador')} className="w-full text-left p-2.5 bg-gray-50 hover:bg-red-50 border border-gray-200 hover:border-red-300 rounded-xl font-medium text-gray-800 transition-colors">
                      Empresa o Trabajador (Bonificado FUNDAE / Formación Privada)
                    </button>
                  </div>
                </div>
              )}

              {step === 4 && recommendedCourse && (
                <div className="space-y-3 animate-in zoom-in-95">
                  <div className="p-3.5 bg-emerald-50 border border-emerald-200 rounded-2xl text-emerald-950 space-y-1.5 shadow-xs">
                    <span className="text-[10px] font-bold uppercase text-emerald-700 flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Tu Curso Homologado Recomendado
                    </span>
                    <h5 className="font-bold text-xs text-gray-900 leading-snug">
                      [{recommendedCourse.code}] {recommendedCourse.title}
                    </h5>
                    <p className="text-[11px] text-gray-600">
                      {recommendedCourse.totalHours} horas con prácticas garantizadas en Almería.
                    </p>
                  </div>

                  <button
                    onClick={() => {
                      if (onSelectCourse) onSelectCourse(recommendedCourse);
                      setIsOpen(false);
                    }}
                    className="w-full py-2.5 bg-gray-900 hover:bg-black text-white rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 transition-colors shadow-sm"
                  >
                    <span>Ver Ficha Oficial del Curso</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}

            </div>
          )}

          {/* Footer bar */}
          <div className="p-2.5 bg-gray-900 text-white flex items-center justify-between text-[11px]">
            <span className="text-gray-300 flex items-center gap-1">
              📍 Carrera Doctoral 26, Almería
            </span>
            <div className="flex items-center gap-2">
              <a 
                href={`tel:${CENTER_INFO.phone.replace(/\s+/g, '')}`} 
                className="text-red-400 font-bold hover:underline flex items-center gap-1"
              >
                <PhoneCall className="w-3 h-3" />
                {CENTER_INFO.phone}
              </a>
              <span className="text-gray-600">|</span>
              <a 
                href={`tel:${CENTER_INFO.phoneAlt.replace(/\s+/g, '')}`} 
                className="text-red-400 font-bold hover:underline"
              >
                {CENTER_INFO.phoneAlt}
              </a>
            </div>
          </div>

        </div>
      )}

      {/* Floating Trigger Buttons */}
      <div className="flex items-center gap-2">
        {/* WhatsApp Direct */}
        {whatsappConfig.configured && whatsappConfig.whatsapp_numero && (
        <a
          href={`https://wa.me/${whatsappConfig.whatsapp_numero}?text=${encodeURIComponent('Hola, buenas. Me gustaría recibir información sobre los cursos homologados de Academias Péndulo.')}`}
          target="_blank"
          rel="noopener noreferrer"
          id="btn-whatsapp-floating"
          className="w-11 h-11 sm:w-12 sm:h-12 rounded-full bg-emerald-500 hover:bg-emerald-600 text-white flex items-center justify-center shadow-lg shadow-emerald-500/30 hover:scale-110 transition-all cursor-pointer"
          title="Contactar por WhatsApp con Secretaría"
          aria-label="Abrir WhatsApp"
        >
          <svg className="w-6 h-6 fill-current" viewBox="0 0 24 24">
            <path d="M12.031 6.172c-3.181 0-5.767 2.586-5.768 5.766-.001 1.298.38 2.27 1.019 3.287l-.582 2.128 2.182-.573c.978.58 1.911.928 3.145.929 3.178 0 5.767-2.587 5.768-5.766.001-3.187-2.575-5.77-5.764-5.771zm3.392 8.244c-.144.405-.837.774-1.17.824-.299.045-.677.063-1.092-.069-.252-.08-.575-.187-.988-.365-1.739-.751-2.874-2.502-2.961-2.617-.087-.116-.708-.94-.708-1.793s.448-1.273.607-1.446c.159-.173.346-.217.462-.217l.332.006c.106.005.249-.04.39.298.144.347.491 1.2.534 1.287.043.087.072.188.014.304-.058.116-.087.188-.173.289l-.26.304c-.087.086-.177.18-.076.354.101.174.449.741.964 1.201.662.591 1.221.774 1.394.86.174.086.275.072.376-.044.101-.116.433-.506.549-.68.116-.173.231-.145.39-.087s1.011.477 1.184.564.289.13.332.202c.045.072.045.419-.099.824zm-3.423-14.416c-6.627 0-12 5.373-12 12 0 2.122.554 4.114 1.521 5.845l-1.521 5.555 5.702-1.496c1.677.915 3.597 1.432 5.637 1.432 6.627 0 12-5.373 12-12 0-6.627-5.373-12-12-12z" />
          </svg>
        </a>
        )}

        {/* AI Assistant Button */}
        <button
          onClick={() => setIsOpen(!isOpen)}
          id="btn-open-assistant"
          className="px-4 py-3 rounded-full bg-gray-900 hover:bg-black text-white font-bold text-xs sm:text-sm flex items-center gap-2 shadow-xl shadow-gray-900/30 hover:scale-105 transition-all cursor-pointer border border-gray-700 glow-pulse"
          aria-label="Abrir Asistente con IA y Voz"
        >
          <div className="relative">
            <Sparkles className="w-5 h-5 text-red-400" />
            <span className="w-2 h-2 rounded-full bg-red-500 absolute -top-1 -right-1 animate-ping" />
          </div>
          <span className="hidden sm:inline">IA Péndulo 🎙️</span>
        </button>
      </div>

    </div>
  );
};
