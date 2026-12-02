import React, { useState, useEffect, useMemo } from 'react';
import {
  Award,
  BookOpen,
  Building2,
  Briefcase,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Clock,
  CreditCard,
  ExternalLink,
  FileCheck2,
  FileText,
  GraduationCap,
  HelpCircle,
  Info,
  Layers,
  MapPin,
  MessageCircle,
  Phone,
  Scale,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  Users,
  Wrench,
  ArrowLeft,
  ArrowRight,
  Calendar,
  BookMarked,
  Compass
} from 'lucide-react';
import { CENTER_INFO, COURSES, WORKSHOPS } from '../data/coursesData';
import { Course } from '../types';
import {
  fetchPublicCoursesWithCommercial,
  formatCoursePrice,
  getAvailabilityInfo
} from '../services/courseService';
import { useWhatsappConfig, buildWhatsappUrl } from '../utils/whatsappUtils';
import { WhatsappCourseButton } from './WhatsappCourseButton';
import { CourseInfoRequestModal } from './CourseInfoRequestModal';
import { Footer } from './Footer';
import { PromoSeatCounterBadge } from './OpeningCampaignBanner';

export const AUTHORIZED_GRADO_C_CODES = [
  'TMVG0109',
  'TMVG0209',
  'TMVG0309',
  'TMVG0409',
  'TMVG0110'
];

export function isAuthorizedGradoC(course: Course): boolean {
  return AUTHORIZED_GRADO_C_CODES.includes((course.code || '').toUpperCase());
}

interface FpDualInfoPageProps {
  onSelectCourse: (course: Course) => void;
  onOpenConsultation: () => void;
  onOpenInscription: (course: Course) => void;
  onOpenCampus: () => void;
  onOpenEmploymentPool?: () => void;
  onOpenWorkWithUs?: () => void;
  onNavigateHome: () => void;
}

const GRADES_INFOGRAPHIC = [
  {
    grade: 'Grado A',
    letter: 'A',
    name: 'Acreditación parcial de competencia',
    scope: 'Microformación',
    summary: 'Acredita resultados de aprendizaje concretos vinculados a un estándar de competencia.',
    accumulation: 'Acumulable para obtener un Grado B',
    highlight: false
  },
  {
    grade: 'Grado B',
    letter: 'B',
    name: 'Certificado de competencia',
    summary: 'Corresponde a la superación de un módulo profesional completo incluido en el catálogo.',
    scope: 'Módulo profesional',
    accumulation: 'Acumulable para completar un Grado C',
    highlight: false
  },
  {
    grade: 'Grado C',
    letter: 'C',
    name: 'Certificado Profesional',
    scope: 'Oferta oficial en Academias Péndulo',
    summary:
      'Agrupa varios módulos profesionales e integra formación en empresa (FP Dual). Acredita una cualificación profesional completa de nivel 1, 2 o 3.',
    accumulation: 'Acumulable para avanzar hacia ciclos de Grado D',
    highlight: true
  },
  {
    grade: 'Grado D',
    letter: 'D',
    name: 'Ciclos Formativos de FP',
    scope: 'Básico, Medio y Superior',
    summary:
      'Títulos de Formación Profesional (Técnico Básico, Técnico y Técnico Superior) con currículo más extenso.',
    accumulation: 'Da acceso a cursos de especialización (Grado E) o estudios superiores',
    highlight: false
  },
  {
    grade: 'Grado E',
    letter: 'E',
    name: 'Cursos de Especialización',
    scope: 'Especialista / Máster FP',
    summary:
      'Complementan y profundizan competencias técnicas específicas de quienes ya cuentan con un título de Grado D.',
    accumulation: 'Alta especialización sectorial',
    highlight: false
  }
];

const LEVELS_DATA = [
  {
    level: 'Nivel 1',
    badgeClass: 'bg-sky-50 text-sky-800 border-sky-200',
    accentBorder: 'border-sky-200',
    title: 'Operaciones básicas y auxiliares de taller',
    autonomy: 'Actividades técnicas sencillas, rutinarias y bajo supervisión directa.',
    automotiveRole:
      'Ideal para iniciarse en la electromecánica rápida, mantenimiento básico, neumáticos, frenos y apoyo al técnico principal.',
    access: [
      'No se exigen requisitos académicos ni profesionales previos.',
      'Solo se requieren habilidades básicas de comunicación que permitan aprovechar la formación.'
    ],
    penduloCourses: [
      {
        code: 'TMVG0109',
        name: 'Operaciones Auxiliares de Mantenimiento en Electromecánica de Vehículos'
      }
    ]
  },
  {
    level: 'Nivel 2',
    badgeClass: 'bg-red-50 text-red-800 border-red-200',
    accentBorder: 'border-red-300',
    title: 'Técnico cualificado con autonomía operativa',
    autonomy:
      'Ejecución autónoma de diagnósticos, reparaciones, verificaciones y mantenimiento en sistemas complejos.',
    automotiveRole:
      'Núcleo profesional del taller moderno: sistemas eléctricos y electrónicos, transmisión y rodaje, motor térmico e inyección.',
    access: [
      'Título de Graduado en Educación Secundaria Obligatoria (ESO) o equivalente.',
      'Título Profesional Básico (FP Básica) o Título de Técnico (Grado Medio).',
      'Certificado Profesional de Nivel 1 de la misma familia o superación de pruebas de competencias clave de Nivel 2.'
    ],
    penduloCourses: [
      {
        code: 'TMVG0209',
        name: 'Mantenimiento de los Sistemas Eléctricos y Electrónicos de Vehículos'
      },
      {
        code: 'TMVG0309',
        name: 'Mantenimiento de Sistemas de Transmisión de Fuerza y Trenes de Rodaje'
      },
      {
        code: 'TMVG0409',
        name: 'Mantenimiento del Motor y sus Sistemas Auxiliares'
      }
    ]
  },
  {
    level: 'Nivel 3',
    badgeClass: 'bg-gray-900 text-white border-gray-800',
    accentBorder: 'border-gray-300',
    title: 'Planificación, supervisión y control técnico',
    autonomy:
      'Alta complejidad técnica, organización de equipos de trabajo, control de calidad, valoración y presupuestos.',
    automotiveRole:
      'Orientado a perfiles de recepción técnica, coordinación de cargas de trabajo, peritación y jefatura del área de electromecánica.',
    access: [
      'Título de Bachiller o equivalente a efectos académicos.',
      'Título de Técnico (Grado Medio) o Técnico Superior (Grado Superior).',
      'Certificado Profesional de Nivel 2 de la misma familia profesional o superación de competencias clave de Nivel 3 / acceso universitario.'
    ],
    penduloCourses: [
      {
        code: 'TMVG0110',
        name: 'Planificación y Control del Área de Electromecánica'
      }
    ]
  }
];

const FAQ_ITEMS = [
  {
    q: '¿Los Certificados Profesionales de Academias Péndulo son gratuitos o de formación privada?',
    a: 'Academias Péndulo imparte formación privada de pago, no subvencionada. Cada convocatoria publicada indica con transparencia sus condiciones económicas, calendario, horas y modalidad antes de formalizar la matrícula. Para empresas y trabajadores en activo puede analizarse la bonificación a través de FUNDAE según el crédito disponible de la empresa.'
  },
  {
    q: '¿Qué diferencia hay entre los Certificados Profesionales (Grado C) y los otros cursos técnicos privados de la academia?',
    a: 'En Academias Péndulo diferenciamos claramente dos tipos de formación: por un lado, los 5 Certificados Profesionales oficiales de Grado C autorizados para el Centro N.º 0400030892 (TMVG0109, TMVG0209, TMVG0309, TMVG0409 y TMVG0110), que otorgan una acreditación oficial del Sistema de Formación Profesional con validez en toda España; y por otro, nuestros cursos técnicos privados y especialidades complementarias (híbridos, vehículos eléctricos, sistemas ADAS, osciloscopio, motocicletas, VMP y PRL), orientados a la actualización técnica concreta en taller.'
  },
  {
    q: '¿Los antiguos Certificados de Profesionalidad siguen siendo válidos tras la nueva Ley de FP?',
    a: 'Sí. Según la Ley Orgánica 3/2022 y el Real Decreto 659/2023, todos los certificados de profesionalidad expedidos con la normativa anterior (RD 34/2008) mantienen plena validez oficial en todo el territorio nacional, sin caducidad, y se integran automáticamente como equivalentes a los actuales Certificados Profesionales de Grado C en su mismo nivel (1, 2 o 3).'
  },
  {
    q: '¿Un Certificado Profesional de Grado C equivale automáticamente a un título de FP de Grado Medio o Grado Superior?',
    a: 'No es exactamente el mismo título académico. Un Certificado Profesional de Grado C acredita oficialmente las competencias profesionales de los módulos superados con validez estatal, mientras que un Ciclo Formativo de Grado D (Grado Medio o Superior) es un título académico completo de mayor duración. Sin embargo, al pertenecer al mismo Sistema de Formación Profesional, los módulos profesionales acreditados en un Grado C pueden ser objeto de convalidación o reconocimiento si decides continuar estudiando un ciclo de Grado D.'
  },
  {
    q: '¿Cómo funciona la formación en empresa (FP Dual) en cada curso?',
    a: 'El Real Decreto 659/2023 establece que las ofertas de Grado C tienen carácter dual e integran una fase de formación en empresa u organismo equiparado (en régimen general o intensivo según el diseño autorizado de la oferta). En cada convocatoria concreta de Academias Péndulo se detallan antes de la matrícula las condiciones, duración y planificación de la formación en empresa.'
  },
  {
    q: '¿Estudiar un Certificado Profesional garantiza un puesto de trabajo automático?',
    a: 'Ninguna formación oficial puede garantizar legalmente un contrato laboral automático. Lo que sí aporta un Certificado Profesional de Grado C en automoción es una acreditación oficial reconocida en toda España, entrenamiento práctico en taller y contacto real con el entorno profesional a través de la fase formativa en empresas, factores que mejoran de forma real tu preparación y empleabilidad.'
  },
  {
    q: '¿Puedo estudiar si no tengo la ESO?',
    a: 'Sí. El Certificado Profesional de Nivel 1 (TMVG0109 — Operaciones Auxiliares de Mantenimiento en Electromecánica de Vehículos) no exige titulación académica previa. Una vez superado, además de obtener tu certificación oficial de Nivel 1, te abre la puerta para acceder al Nivel 2 de la misma familia profesional de automoción.'
  },
  {
    q: '¿Cómo puedo reservar matrícula o pedir información si una convocatoria aparece cerrada?',
    a: 'Cuando un certificado tiene el estado «Matrícula abierta», puedes iniciar tu reserva online directamente desde esta página o el catálogo. Si la convocatoria aparece como «Matrícula cerrada», puedes pulsar «Hablar con un asesor por WhatsApp» o «Solicitar información» para que Secretaría te informe de la próxima fecha prevista y te incluya en el aviso prioritario.'
  }
];

export const FpDualInfoPage: React.FC<FpDualInfoPageProps> = ({
  onSelectCourse,
  onOpenConsultation,
  onOpenInscription,
  onOpenCampus,
  onOpenEmploymentPool,
  onOpenWorkWithUs,
  onNavigateHome
}) => {
  const [coursesList, setCoursesList] = useState<Course[]>(COURSES);
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);
  const [selectedLevelTab, setSelectedLevelTab] = useState<number>(1);
  const [infoRequestCourse, setInfoRequestCourse] = useState<Course | null>(null);
  const { whatsappConfig } = useWhatsappConfig();

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });

    // Update document SEO metadata for /formacion-profesional-dual
    document.title =
      'Formación Profesional Dual y Certificados Profesionales Grado C en Almería | Academias Péndulo';
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) {
      metaDesc.setAttribute(
        'content',
        'Guía oficial sobre la Formación Profesional Dual y los Certificados Profesionales de Grado C en automoción en Almería. Niveles 1, 2 y 3, requisitos, equivalencias RD 659/2023 y oferta privada en Academias Péndulo (Centro N.º 0400030892).'
      );
    }

    fetchPublicCoursesWithCommercial()
      .then((data) => {
        if (data && data.length > 0) {
          setCoursesList(data);
        }
      })
      .catch(() => {});
  }, []);

  // Strictly filter ONLY the 5 authorized Grado C certificates
  const gradoCCourses = useMemo(() => {
    const filtered = coursesList.filter(isAuthorizedGradoC);
    const levelOrder = (c: Course) => {
      const code = c.code.toUpperCase();
      if (code === 'TMVG0109') return 1;
      if (code === 'TMVG0209') return 2;
      if (code === 'TMVG0309') return 3;
      if (code === 'TMVG0409') return 4;
      if (code === 'TMVG0110') return 5;
      return 9;
    };
    return [...filtered].sort((a, b) => {
      const aOpen = a.estado_disponibilidad === 'ABIERTA' ? 0 : 1;
      const bOpen = b.estado_disponibilidad === 'ABIERTA' ? 0 : 1;
      if (aOpen !== bOpen) return aOpen - bOpen;
      return levelOrder(a) - levelOrder(b);
    });
  }, [coursesList]);

  // Private technical complementary courses (clearly separated from Grado C)
  const complementaryPrivateCourses = useMemo(() => {
    return coursesList.filter((c) => !isAuthorizedGradoC(c)).slice(0, 6);
  }, [coursesList]);

  const firstOpenGradoC = useMemo(() => {
    return gradoCCourses.find((c) => getAvailabilityInfo(c).isOpen) || null;
  }, [gradoCCourses]);

  const generalWhatsappUrl = useMemo(() => {
    const phone = whatsappConfig.whatsapp_numero || '34620351622';
    return (
      buildWhatsappUrl(
        phone,
        'Certificados Profesionales de Grado C y FP Dual en Automoción',
        'Hola, buenas. Estoy viendo la guía de Formación Profesional Dual y Certificados Profesionales de Grado C de Academias Péndulo en Almería y me gustaría hablar con un asesor sobre las próximas convocatorias privadas y requisitos.'
      ) ||
      `https://wa.me/34620351622?text=${encodeURIComponent(
        'Hola, buenas. Me gustaría recibir información sobre los Certificados Profesionales de Grado C y FP Dual en Automoción de Academias Péndulo.'
      )}`
    );
  }, [whatsappConfig.whatsapp_numero]);

  const getCourseDurationLabel = (course: Course) => {
    if (course.totalHours && course.totalHours > 0) return `${course.totalHours} horas`;
    const sum = (course.modules || []).reduce((acc, m) => acc + (Number(m.hours) || 0), 0);
    return sum > 0 ? `${sum} horas` : 'Según convocatoria oficial';
  };

  return (
    <div className="min-h-screen bg-white text-gray-800 font-sans selection:bg-red-100 selection:text-red-900">
      {/* WHITE CORPORATE HEADER (Respects original Academias Péndulo logo colors) */}
      <header className="sticky top-0 z-50 w-full bg-white/98 backdrop-blur-md border-b border-gray-200/90 shadow-xs">
        {/* Compact Top Contact Strip */}
        <div className="bg-white border-b border-gray-100 text-[11px] py-1.5 px-4 sm:px-8">
          <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2 text-gray-600">
            <div className="flex items-center gap-3 sm:gap-5">
              <span className="inline-flex items-center gap-1.5 font-bold text-gray-800">
                <ShieldCheck className="w-3.5 h-3.5 text-[#DC2626]" />
                <span>Centro Autorizado N.º {CENTER_INFO.officialCode} · Almería</span>
              </span>
              <span className="hidden md:inline text-gray-300">|</span>
              <span className="hidden md:inline text-gray-500">
                Formación privada de pago · {CENTER_INFO.address}
              </span>
            </div>

            <div className="flex items-center gap-3 font-bold text-gray-800">
              <a
                href={`tel:${CENTER_INFO.phone.replace(/\s+/g, '')}`}
                className="inline-flex items-center gap-1 hover:text-[#DC2626] transition-colors"
              >
                <Phone className="w-3 h-3 text-[#DC2626]" />
                <span>{CENTER_INFO.phone}</span>
              </a>
              <span className="text-gray-300">|</span>
              <a
                href={`tel:${CENTER_INFO.phoneAlt.replace(/\s+/g, '')}`}
                className="inline-flex items-center gap-1 hover:text-[#DC2626] transition-colors"
              >
                <Phone className="w-3 h-3 text-[#DC2626]" />
                <span>{CENTER_INFO.phoneAlt}</span>
              </a>
            </div>
          </div>
        </div>

        {/* Main White Navigation Bar */}
        <nav className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <a
              href="/"
              onClick={(e) => {
                e.preventDefault();
                onNavigateHome();
              }}
              className="flex items-center gap-2.5 group shrink-0"
            >
              <img
                src={CENTER_INFO.logoUrl}
                alt="Logotipo Oficial de Academias Péndulo"
                className="w-10 h-10 rounded-xl object-contain bg-white border border-gray-200 p-0.5 shadow-2xs group-hover:scale-105 transition-transform"
              />
              <div className="flex flex-col">
                <span className="font-display font-black text-base sm:text-lg tracking-tight text-gray-950 leading-none">
                  ACADEMIAS <span className="text-[#DC2626]">PÉNDULO</span>
                </span>
                <span className="text-[10px] font-bold text-gray-500 uppercase tracking-wider mt-0.5">
                  FP Dual · Grado C Automoción
                </span>
              </div>
            </a>
          </div>

          {/* Section Jump Links (Desktop) */}
          <div className="hidden xl:flex items-center gap-5 text-xs font-bold text-gray-700">
            <a href="#grados-a-e" className="hover:text-[#DC2626] transition-colors">
              Grados A–E
            </a>
            <a href="#niveles-requisitos" className="hover:text-[#DC2626] transition-colors">
              Niveles y Requisitos
            </a>
            <a href="#equivalencias" className="hover:text-[#DC2626] transition-colors">
              Equivalencias
            </a>
            <a href="#fp-dual" className="hover:text-[#DC2626] transition-colors">
              FP Dual y Empresas
            </a>
            <a href="#certificados-pendulo" className="hover:text-[#DC2626] transition-colors">
              Oferta Grado C
            </a>
            <a href="#preguntas-frecuentes" className="hover:text-[#DC2626] transition-colors">
              FAQ
            </a>
          </div>

          {/* Right Action Buttons */}
          <div className="flex items-center gap-2 shrink-0">
            <a
              href="/"
              onClick={(e) => {
                e.preventDefault();
                onNavigateHome();
              }}
              className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-gray-200 hover:border-gray-400 text-gray-700 hover:text-gray-950 text-xs font-bold transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Inicio</span>
            </a>

            <a
              href={generalWhatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-xs transition-colors"
            >
              <MessageCircle className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">WhatsApp</span>
            </a>

            <button
              type="button"
              onClick={onOpenCampus}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#DC2626] hover:bg-[#B91C1C] text-white text-xs font-bold shadow-xs transition-colors cursor-pointer"
            >
              <GraduationCap className="w-4 h-4" />
              <span className="hidden md:inline">Campus Virtual</span>
            </button>
          </div>
        </nav>
      </header>

      <main>
        {/* BREADCRUMB & HERO SECTION */}
        <section className="relative bg-gradient-to-b from-gray-50 via-white to-white pt-8 pb-14 sm:pt-12 sm:pb-20 border-b border-gray-100 overflow-hidden">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
            {/* Semantic Breadcrumb */}
            <nav aria-label="Ruta de navegación" className="flex items-center gap-2 text-xs text-gray-500 font-medium">
              <a
                href="/"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigateHome();
                }}
                className="hover:text-[#DC2626] transition-colors"
              >
                Inicio
              </a>
              <ChevronRight className="w-3.5 h-3.5 text-gray-400" />
              <span className="text-gray-900 font-bold">
                Formación Profesional Dual y Certificados Profesionales (Grado C)
              </span>
            </nav>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
              {/* Hero Left Copy */}
              <div className="lg:col-span-7 space-y-6">
                <div className="inline-flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-red-50 border border-red-200 text-[#DC2626] text-xs font-extrabold uppercase tracking-wider">
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Guía Oficial Actualizada · RD 659/2023</span>
                  </span>
                  <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-gray-100 text-gray-700 text-xs font-bold">
                    <MapPin className="w-3.5 h-3.5 text-[#DC2626]" />
                    <span>FP Grado C en Almería</span>
                  </span>
                </div>

                <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-black text-gray-950 tracking-tight leading-[1.08]">
                  Formación Profesional Dual y{' '}
                  <span className="text-[#DC2626]">Certificados Profesionales de Grado C</span> en Automoción
                </h1>

                <p className="text-base sm:text-lg text-gray-600 leading-relaxed max-w-2xl">
                  Descubre cómo funciona el nuevo Sistema de Formación Profesional en España, qué validez tiene un Certificado Profesional de Grado C en mecánica y electromecánica, cuáles son sus equivalencias y cómo se integra la formación en empresas en Almería.
                </p>

                {/* Transparency Notice */}
                <div className="p-4 rounded-2xl bg-amber-50/80 border border-amber-200/90 flex items-start gap-3 text-xs sm:text-sm text-amber-950">
                  <Info className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
                  <p className="leading-relaxed">
                    <strong>Transparencia informativa:</strong> Academias Péndulo (Centro Autorizado N.º {CENTER_INFO.officialCode}) imparte <strong>formación privada de pago, no subvencionada</strong>. En esta guía distinguimos con claridad nuestros <strong>5 Certificados Profesionales oficiales de Grado C</strong> frente a nuestros cursos técnicos privados de especialización.
                  </p>
                </div>

                {/* Strategic CTA Bar */}
                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <a
                    href="#certificados-pendulo"
                    className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-2xl bg-[#DC2626] hover:bg-[#B91C1C] text-white font-extrabold text-sm shadow-lg shadow-red-600/25 transition-all hover:-translate-y-0.5 cursor-pointer"
                  >
                    <BookOpen className="w-4 h-4" />
                    <span>Ver cursos disponibles</span>
                    <ArrowRight className="w-4 h-4" />
                  </a>

                  {firstOpenGradoC && (
                    <button
                      type="button"
                      onClick={() => onOpenInscription(firstOpenGradoC)}
                      className="inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-2xl bg-gray-950 hover:bg-gray-800 text-white font-extrabold text-sm shadow-md transition-all hover:-translate-y-0.5 cursor-pointer"
                    >
                      <CreditCard className="w-4 h-4 text-emerald-400" />
                      <span>Reservar matrícula</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={onOpenConsultation}
                    className="inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-2xl bg-white hover:bg-gray-50 text-gray-900 font-bold text-sm border border-gray-300 shadow-2xs transition-all cursor-pointer"
                  >
                    <FileText className="w-4 h-4 text-[#DC2626]" />
                    <span>Solicitar información</span>
                  </button>

                  <a
                    href={generalWhatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-2xl bg-emerald-50 hover:bg-emerald-100 text-emerald-900 font-bold text-sm border border-emerald-200 transition-all cursor-pointer"
                  >
                    <MessageCircle className="w-4 h-4 text-emerald-600" />
                    <span>Hablar con un asesor por WhatsApp</span>
                  </a>
                </div>
              </div>

              {/* Hero Right Visual Card with Real Workshop Photo */}
              <div className="lg:col-span-5">
                <div className="relative rounded-3xl overflow-hidden border border-gray-200 shadow-2xl bg-gray-950">
                  <img
                    src="https://res.cloudinary.com/dj3wfhav2/image/upload/v1788989684/Technician_repairing_hybrid_vehi__202609092333_c8zabg.jpg"
                    alt="Prácticas de electromecánica y automoción en Academias Péndulo Almería"
                    className="w-full h-72 sm:h-80 object-cover opacity-90"
                    loading="eager"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-gray-950 via-gray-950/35 to-transparent" />
                  <div className="absolute bottom-0 inset-x-0 p-6 text-white space-y-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="px-2.5 py-1 rounded-lg bg-[#DC2626] text-[11px] font-extrabold uppercase tracking-wider">
                        Grado C Oficial
                      </span>
                      <span className="px-2.5 py-1 rounded-lg bg-white/15 backdrop-blur-md text-[11px] font-bold">
                        Talleres en Carrera Doctoral 26, Almería
                      </span>
                    </div>
                    <p className="text-sm font-semibold text-gray-100 leading-snug">
                      Formación orientada al taller real: diagnóstico electrónico, motores, transmisión, electricidad del vehículo y gestión electromecánica.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* SECTIONS 1 & 2: QUÉ ES LA NUEVA FP + QUÉ ES UN CERTIFICADO PROFESIONAL DE GRADO C */}
        <section className="py-16 bg-white border-b border-gray-100" id="que-es-grado-c">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* 1. Qué es la nueva Formación Profesional */}
              <article className="p-7 sm:p-9 rounded-3xl bg-gray-50 border border-gray-200/90 space-y-5">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-2xl bg-gray-950 text-white flex items-center justify-center font-display font-black text-base shrink-0">
                    01
                  </div>
                  <div>
                    <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#DC2626]">
                      Ley Orgánica 3/2022 y RD 659/2023
                    </span>
                    <h2 className="font-display text-xl sm:text-2xl font-extrabold text-gray-950 leading-tight">
                      ¿Qué es la nueva Formación Profesional?
                    </h2>
                  </div>
                </div>

                <p className="text-sm text-gray-600 leading-relaxed">
                  España ha unificado en un único <strong>Sistema de Formación Profesional</strong> lo que antes estaba separado en dos vías distintas (la FP del sistema educativo y la FP para el empleo). El resultado es un itinerario flexible, modular y acumulable pensado para formarse a lo largo de toda la vida laboral.
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                  {[
                    {
                      title: 'Un único catálogo oficial',
                      desc: 'Todas las competencias se ordenan en cinco grados progresivos (A, B, C, D y E).'
                    },
                    {
                      title: '100 % acumulable',
                      desc: 'Cada módulo acreditado suma y permite seguir avanzando sin repetir lo ya superado.'
                    },
                    {
                      title: 'Carácter dual',
                      desc: 'La formación en centro se combina con aprendizaje práctico en empresas del sector.'
                    },
                    {
                      title: 'Orientada al empleo real',
                      desc: 'Contenidos diseñados junto a las necesidades técnicas actuales de industrias como la automoción.'
                    }
                  ].map((item) => (
                    <div
                      key={item.title}
                      className="p-3.5 rounded-2xl bg-white border border-gray-200/80 space-y-1"
                    >
                      <div className="flex items-center gap-1.5 text-xs font-extrabold text-gray-900">
                        <CheckCircle2 className="w-3.5 h-3.5 text-[#DC2626] shrink-0" />
                        <span>{item.title}</span>
                      </div>
                      <p className="text-xs text-gray-600 leading-relaxed">{item.desc}</p>
                    </div>
                  ))}
                </div>
              </article>

              {/* 2. Qué es un Certificado Profesional de Grado C */}
              <article className="p-7 sm:p-9 rounded-3xl bg-white border-2 border-red-100 shadow-lg shadow-red-600/5 space-y-5">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-2xl bg-[#DC2626] text-white flex items-center justify-center font-display font-black text-base shrink-0">
                    02
                  </div>
                  <div>
                    <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#DC2626]">
                      Acreditación Oficial de Competencias
                    </span>
                    <h2 className="font-display text-xl sm:text-2xl font-extrabold text-gray-950 leading-tight">
                      ¿Qué es un Certificado Profesional de Grado C?
                    </h2>
                  </div>
                </div>

                <p className="text-sm text-gray-600 leading-relaxed">
                  Un <strong>Certificado Profesional (Grado C)</strong> es una oferta oficial del Sistema de Formación Profesional que integra varios módulos profesionales vinculados al Catálogo Nacional de Estándares de Competencias Profesionales e incorpora una fase de <strong>formación en empresa u organismo equiparado</strong>.
                </p>

                <ul className="space-y-3 text-xs sm:text-sm text-gray-700">
                  <li className="flex items-start gap-2.5">
                    <Award className="w-4 h-4 text-[#DC2626] shrink-0 mt-0.5" />
                    <span>
                      <strong>Enfoque directo al puesto de trabajo:</strong> te capacita de forma concentrada en funciones concretas de electromecánica, diagnosis eléctrica, motores, transmisión o gestión de taller.
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <ShieldCheck className="w-4 h-4 text-[#DC2626] shrink-0 mt-0.5" />
                    <span>
                      <strong>Impartido por centros autorizados:</strong> solo puede emitirse si se cursa en un centro acreditado oficialmente para cada código, como Academias Péndulo (N.º {CENTER_INFO.officialCode}) en Almería.
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <CreditCard className="w-4 h-4 text-[#DC2626] shrink-0 mt-0.5" />
                    <span>
                      <strong>Modalidad en Academias Péndulo:</strong> formación <strong>privada de pago</strong> (no subvencionada), con grupos reducidos, seguimiento personalizado y calendario claro.
                    </span>
                  </li>
                </ul>
              </article>
            </div>
          </div>
        </section>

        {/* SECTION 3: INFOGRAFÍA VISUAL DE LOS GRADOS A, B, C, D Y E */}
        <section className="py-16 bg-gray-950 text-white" id="grados-a-e">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
            <div className="max-w-3xl space-y-3">
              <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-red-600/20 border border-red-500/40 text-red-300 text-xs font-extrabold uppercase tracking-wider">
                <Layers className="w-3.5 h-3.5" />
                <span>03 · Infografía del Sistema Nacional de FP</span>
              </span>
              <h2 className="font-display text-2xl sm:text-4xl font-black tracking-tight text-white">
                Diferencias entre los Grados A, B, C, D y E
              </h2>
              <p className="text-sm sm:text-base text-gray-300 leading-relaxed">
                La nueva Formación Profesional funciona como una escalera acumulable: puedes empezar por unidades pequeñas y avanzar paso a paso. El <strong className="text-red-400">Grado C (Certificado Profesional)</strong> ocupa el punto clave que acredita una cualificación profesional completa con formación en empresa.
              </p>
            </div>

            {/* Visual 5-Step Progression Infographic */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 items-stretch">
              {GRADES_INFOGRAPHIC.map((item, idx) => (
                <div
                  key={item.grade}
                  className={`relative rounded-3xl p-5 flex flex-col justify-between transition-all duration-300 ${
                    item.highlight
                      ? 'bg-gradient-to-b from-[#DC2626] to-[#991B1B] border-2 border-red-300 shadow-[0_20px_50px_-15px_rgba(220,38,38,0.65)] lg:-translate-y-2'
                      : 'bg-zinc-900/90 border border-zinc-800 hover:border-zinc-700'
                  }`}
                >
                  {item.highlight && (
                    <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-0.5 rounded-full bg-white text-[#DC2626] text-[10px] font-black uppercase tracking-wider shadow-md whitespace-nowrap">
                      Destacado · Péndulo
                    </div>
                  )}

                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <div
                        className={`w-12 h-12 rounded-2xl flex items-center justify-center font-display font-black text-2xl ${
                          item.highlight
                            ? 'bg-white text-[#DC2626] shadow-md'
                            : 'bg-zinc-800 text-gray-200 border border-zinc-700'
                        }`}
                      >
                        {item.letter}
                      </div>
                      <span
                        className={`text-[10px] font-bold uppercase tracking-wider px-2 py-1 rounded-lg ${
                          item.highlight
                            ? 'bg-black/25 text-red-50'
                            : 'bg-zinc-800 text-gray-400'
                        }`}
                      >
                        Paso {idx + 1}/5
                      </span>
                    </div>

                    <div>
                      <div
                        className={`text-[11px] font-bold uppercase tracking-wider ${
                          item.highlight ? 'text-red-100' : 'text-red-400'
                        }`}
                      >
                        {item.grade} · {item.scope}
                      </div>
                      <h3 className="font-display font-extrabold text-base text-white mt-1 leading-snug">
                        {item.name}
                      </h3>
                    </div>

                    <p
                      className={`text-xs leading-relaxed ${
                        item.highlight ? 'text-red-50' : 'text-gray-400'
                      }`}
                    >
                      {item.summary}
                    </p>
                  </div>

                  <div
                    className={`mt-5 pt-3 border-t text-[11px] font-semibold flex items-start gap-1.5 ${
                      item.highlight
                        ? 'border-white/25 text-white'
                        : 'border-zinc-800 text-gray-300'
                    }`}
                  >
                    <TrendingUp
                      className={`w-3.5 h-3.5 shrink-0 mt-0.5 ${
                        item.highlight ? 'text-amber-300' : 'text-red-400'
                      }`}
                    />
                    <span>{item.accumulation}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* SECTIONS 4 & 5: DIFERENCIAS ENTRE NIVELES 1, 2 Y 3 + REQUISITOS DE ACCESO */}
        <section className="py-16 bg-gray-50 border-b border-gray-200" id="niveles-requisitos">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
              <div className="max-w-3xl space-y-2.5">
                <span className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#DC2626]">
                  <Compass className="w-4 h-4" />
                  <span>04 y 05 · Niveles de Cualificación y Requisitos de Acceso</span>
                </span>
                <h2 className="font-display text-2xl sm:text-4xl font-black text-gray-950 tracking-tight">
                  Niveles 1, 2 y 3 en Certificados Profesionales de Automoción
                </h2>
                <p className="text-sm sm:text-base text-gray-600 leading-relaxed">
                  Los Certificados Profesionales de Grado C se clasifican en tres niveles según la complejidad técnica y el grado de autonomía profesional. Selecciona un nivel o compáralos todos a continuación.
                </p>
              </div>

              {/* Interactive Quick Selector */}
              <div className="inline-flex bg-white p-1.5 rounded-2xl border border-gray-200 shadow-2xs self-start">
                {LEVELS_DATA.map((lvl, idx) => (
                  <button
                    key={lvl.level}
                    type="button"
                    onClick={() => setSelectedLevelTab(idx)}
                    className={`px-4 py-2 rounded-xl text-xs font-extrabold transition-all cursor-pointer ${
                      selectedLevelTab === idx
                        ? 'bg-[#DC2626] text-white shadow-sm'
                        : 'text-gray-600 hover:text-gray-950'
                    }`}
                  >
                    {lvl.level}
                  </button>
                ))}
              </div>
            </div>

            {/* 3 Visual Level Cards */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
              {LEVELS_DATA.map((lvl, idx) => {
                const isSelected = selectedLevelTab === idx;
                return (
                  <div
                    key={lvl.level}
                    onClick={() => setSelectedLevelTab(idx)}
                    className={`bg-white rounded-3xl p-6 sm:p-7 border transition-all duration-300 flex flex-col justify-between cursor-pointer ${
                      isSelected
                        ? 'border-[#DC2626] shadow-xl ring-2 ring-red-500/15 -translate-y-1'
                        : 'border-gray-200 shadow-xs hover:border-gray-300'
                    }`}
                  >
                    <div className="space-y-4">
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`px-3 py-1 rounded-full text-xs font-extrabold border ${lvl.badgeClass}`}
                        >
                          Grado C · {lvl.level}
                        </span>
                        <span className="text-[11px] font-bold text-gray-400">
                          {lvl.penduloCourses.length}{' '}
                          {lvl.penduloCourses.length === 1 ? 'certificado' : 'certificados'} en Péndulo
                        </span>
                      </div>

                      <div>
                        <h3 className="font-display text-lg font-extrabold text-gray-950 leading-snug">
                          {lvl.title}
                        </h3>
                        <p className="text-xs text-gray-600 mt-1.5 leading-relaxed">
                          <strong>Autonomía:</strong> {lvl.autonomy}
                        </p>
                        <p className="text-xs text-gray-600 mt-1 leading-relaxed">
                          <strong>Aplicación en taller:</strong> {lvl.automotiveRole}
                        </p>
                      </div>

                      {/* Access Requirements */}
                      <div className="p-4 rounded-2xl bg-gray-50 border border-gray-200/80 space-y-2">
                        <span className="text-[11px] font-extrabold uppercase tracking-wider text-gray-900 block">
                          Requisitos de acceso ({lvl.level})
                        </span>
                        <ul className="space-y-1.5 text-xs text-gray-700">
                          {lvl.access.map((req, rIdx) => (
                            <li key={rIdx} className="flex items-start gap-2">
                              <CheckCircle2 className="w-3.5 h-3.5 text-[#DC2626] shrink-0 mt-0.5" />
                              <span>{req}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>

                    {/* Authorized Courses in Academias Péndulo */}
                    <div className="mt-5 pt-4 border-t border-gray-100 space-y-2">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-gray-500 block">
                        Autorizados en Academias Péndulo:
                      </span>
                      {lvl.penduloCourses.map((pc) => (
                        <div
                          key={pc.code}
                          className="text-xs p-2.5 rounded-xl bg-red-50/60 border border-red-100 text-gray-900"
                        >
                          <strong className="font-mono text-[#DC2626] mr-1.5">{pc.code}</strong>
                          <span className="font-semibold">{pc.name}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* SECTIONS 6, 7 & 8: VALIDEZ OFICIAL, EQUIVALENCIAS Y DIFERENCIAS GRADO C VS GRADO D */}
        <section className="py-16 bg-white border-b border-gray-100" id="equivalencias">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-14">
            {/* 6 & 7: Validez Oficial + Equivalencias */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
              {/* 6. Validez oficial en España */}
              <article className="lg:col-span-5 p-7 sm:p-8 rounded-3xl bg-gray-950 text-white space-y-5 flex flex-col justify-between">
                <div className="space-y-4">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-red-600/20 border border-red-500/40 text-red-300 text-[11px] font-extrabold uppercase tracking-wider">
                    <FileCheck2 className="w-3.5 h-3.5" />
                    <span>06 · Validez Oficial Estatal</span>
                  </span>
                  <h2 className="font-display text-2xl font-black text-white leading-tight">
                    Validez oficial de los Certificados Profesionales en España
                  </h2>
                  <p className="text-xs sm:text-sm text-gray-300 leading-relaxed">
                    Los Certificados Profesionales de Grado C son expedidos por la Administración competente y tienen <strong>carácter oficial y validez en todo el territorio nacional</strong>, quedando inscritos en el Registro Estatal de Formación Profesional.
                  </p>
                  <ul className="space-y-2.5 text-xs sm:text-sm text-gray-200">
                    <li className="flex items-start gap-2.5">
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                      <span>Acreditan oficialmente competencias profesionales ante empresas y talleres de toda España.</span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                      <span>Pueden valorarse en procesos selectivos o bolsas de empleo según lo previsto en cada convocatoria.</span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                      <span>Acompañan el desarrollo profesional real, sin confundir nunca una titulación oficial con una promesa automática de contratación.</span>
                    </li>
                  </ul>
                </div>

                <div className="pt-4 border-t border-white/10 text-[11px] text-gray-400">
                  Centro Oficial Autorizado N.º {CENTER_INFO.officialCode} · Registro de Centros de Formación Profesional de Andalucía.
                </div>
              </article>

              {/* 7. Equivalencias Antiguos Certificados de Profesionalidad -> Actuales Certificados Profesionales */}
              <article className="lg:col-span-7 p-7 sm:p-8 rounded-3xl bg-gray-50 border border-gray-200 space-y-6">
                <div className="space-y-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#DC2626]">
                    <Scale className="w-4 h-4" />
                    <span>07 · Equivalencias Normativas (RD 34/2008 → RD 659/2023)</span>
                  </span>
                  <h2 className="font-display text-2xl font-extrabold text-gray-950 leading-tight">
                    De los antiguos Certificados de Profesionalidad a los actuales Certificados Profesionales
                  </h2>
                  <p className="text-xs sm:text-sm text-gray-600 leading-relaxed">
                    Si ya obtuviste un certificado de profesionalidad con la normativa anterior, <strong>conserva íntegramente su validez oficial</strong> y no necesitas repetirlo. Su equivalencia en el sistema actual es directa por nivel:
                  </p>
                </div>

                <div className="space-y-3">
                  {[
                    {
                      oldLabel: 'Certificado de Profesionalidad · Nivel 1',
                      newLabel: 'Certificado Profesional · Grado C (Nivel 1)',
                      example: 'Ej. TMVG0109 (Electromecánica auxiliar)'
                    },
                    {
                      oldLabel: 'Certificado de Profesionalidad · Nivel 2',
                      newLabel: 'Certificado Profesional · Grado C (Nivel 2)',
                      example: 'Ej. TMVG0209, TMVG0309, TMVG0409'
                    },
                    {
                      oldLabel: 'Certificado de Profesionalidad · Nivel 3',
                      newLabel: 'Certificado Profesional · Grado C (Nivel 3)',
                      example: 'Ej. TMVG0110 (Planificación y control)'
                    }
                  ].map((row) => (
                    <div
                      key={row.oldLabel}
                      className="p-4 rounded-2xl bg-white border border-gray-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div className="text-xs font-semibold text-gray-500">
                        <span className="block text-[10px] uppercase tracking-wider text-gray-400">
                          Denominación anterior
                        </span>
                        {row.oldLabel}
                      </div>
                      <div className="hidden sm:flex items-center justify-center w-8 h-8 rounded-full bg-red-50 text-[#DC2626] shrink-0">
                        <ArrowRight className="w-4 h-4" />
                      </div>
                      <div className="text-xs font-extrabold text-gray-950 sm:text-right">
                        <span className="block text-[10px] uppercase tracking-wider text-[#DC2626]">
                          Denominación vigente
                        </span>
                        <span>{row.newLabel}</span>
                        <span className="block text-[11px] font-medium text-gray-500 mt-0.5">
                          {row.example}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </article>
            </div>

            {/* 8. Diferencias entre Certificado Profesional (Grado C) y Ciclo Formativo (Grado D) */}
            <article className="space-y-6">
              <div className="max-w-3xl space-y-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#DC2626]">
                  <BookMarked className="w-4 h-4" />
                  <span>08 · Comparativa Clara</span>
                </span>
                <h2 className="font-display text-2xl sm:text-3xl font-black text-gray-950">
                  Certificado Profesional (Grado C) frente a Ciclo Formativo de Grado Medio o Superior (Grado D)
                </h2>
                <p className="text-xs sm:text-sm text-gray-600 leading-relaxed">
                  Ambos son oficiales dentro del Sistema de Formación Profesional, pero responden a objetivos y tiempos distintos. Un Grado C no otorga automáticamente un título completo de Grado Medio o Superior, aunque sus módulos pueden ser convalidables si después cursas un Grado D.
                </p>
              </div>

              <div className="overflow-x-auto rounded-3xl border border-gray-200 shadow-xs">
                <table className="w-full text-left border-collapse bg-white min-w-[640px]">
                  <thead>
                    <tr className="bg-gray-950 text-white text-xs uppercase tracking-wider">
                      <th className="py-4 px-5 font-extrabold">Aspecto clave</th>
                      <th className="py-4 px-5 font-extrabold bg-[#DC2626]">
                        Certificado Profesional (Grado C)
                      </th>
                      <th className="py-4 px-5 font-extrabold">
                        Ciclo Formativo Medio o Superior (Grado D)
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 text-xs sm:text-sm">
                    <tr>
                      <td className="py-4 px-5 font-bold text-gray-900">Naturaleza oficial</td>
                      <td className="py-4 px-5 text-gray-800 bg-red-50/30 font-medium">
                        Acreditación oficial de competencias profesionales (Niveles 1, 2 y 3).
                      </td>
                      <td className="py-4 px-5 text-gray-600">
                        Título académico oficial (Técnico de Grado Medio o Técnico Superior).
                      </td>
                    </tr>
                    <tr>
                      <td className="py-4 px-5 font-bold text-gray-900">Duración orientativa</td>
                      <td className="py-4 px-5 text-gray-800 bg-red-50/30 font-medium">
                        Más concentrada (aprox. 300 a 600 horas según especialidad y nivel).
                      </td>
                      <td className="py-4 px-5 text-gray-600">
                        Más extensa (generalmente 2 cursos académicos / ~2.000 horas).
                      </td>
                    </tr>
                    <tr>
                      <td className="py-4 px-5 font-bold text-gray-900">Enfoque formativo</td>
                      <td className="py-4 px-5 text-gray-800 bg-red-50/30 font-medium">
                        Muy práctico y directo a competencias técnicas concretas del taller.
                      </td>
                      <td className="py-4 px-5 text-gray-600">
                        Formación técnica amplia combinada con módulos transversales y proyecto.
                      </td>
                    </tr>
                    <tr>
                      <td className="py-4 px-5 font-bold text-gray-900">Formación en empresa (Dual)</td>
                      <td className="py-4 px-5 text-gray-800 bg-red-50/30 font-medium">
                        Integrada en la oferta en régimen general o intensivo (RD 659/2023).
                      </td>
                      <td className="py-4 px-5 text-gray-600">
                        Integrada a lo largo de los cursos en régimen general o intensivo.
                      </td>
                    </tr>
                    <tr>
                      <td className="py-4 px-5 font-bold text-gray-900">Conexión entre ambos</td>
                      <td className="py-4 px-5 text-gray-800 bg-red-50/30 font-medium">
                        Sus módulos profesionales son acumulables y susceptibles de convalidación en Grado D.
                      </td>
                      <td className="py-4 px-5 text-gray-600">
                        Permite completar el título académico o acceder a Grado E / Universidad.
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </article>
          </div>
        </section>

        {/* SECTIONS 9 & 10: QUÉ ES LA FP DUAL + CÓMO FUNCIONA LA FORMACIÓN EN EMPRESAS */}
        <section className="py-16 bg-gray-50 border-b border-gray-200" id="fp-dual">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
            {/* 9. Qué es la FP Dual */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-6 space-y-5">
                <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#DC2626]">
                  <Building2 className="w-4 h-4" />
                  <span>09 · Modelo de Formación Profesional Dual</span>
                </span>
                <h2 className="font-display text-2xl sm:text-4xl font-black text-gray-950 leading-tight">
                  ¿Qué es la Formación Profesional Dual?
                </h2>
                <p className="text-sm sm:text-base text-gray-600 leading-relaxed">
                  Bajo la <strong>Ley Orgánica 3/2022</strong> y el <strong>Real Decreto 659/2023</strong>, la Formación Profesional de los Grados C y D adquiere <strong>carácter dual</strong>: combina el aprendizaje en el centro de formación autorizado con una fase formativa planificada directamente en empresas u organismos equiparados.
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
                  <div className="p-5 rounded-2xl bg-white border border-gray-200 shadow-2xs space-y-2">
                    <span className="inline-block px-2.5 py-0.5 rounded-md bg-gray-900 text-white text-[11px] font-bold uppercase">
                      Régimen General
                    </span>
                    <h3 className="font-bold text-sm text-gray-950">
                      Integración formativa progresiva
                    </h3>
                    <p className="text-xs text-gray-600 leading-relaxed">
                      Modelo habitual (y aplicable en Nivel 1), donde la fase en empresa complementa los resultados de aprendizaje desarrollados en el centro sin requerir contrato laboral.
                    </p>
                  </div>

                  <div className="p-5 rounded-2xl bg-white border border-red-200 shadow-2xs space-y-2">
                    <span className="inline-block px-2.5 py-0.5 rounded-md bg-[#DC2626] text-white text-[11px] font-bold uppercase">
                      Régimen Intensivo
                    </span>
                    <h3 className="font-bold text-sm text-gray-950">
                      Mayor estancia en empresa (35 % – 50 %)
                    </h3>
                    <p className="text-xs text-gray-600 leading-relaxed">
                      Prevé una estancia más amplia en la empresa (entre el 35 % y el 50 % de la duración en Grado C según art. 72 RD 659/2023) vinculada a un contrato de formación cuando proceda.
                    </p>
                  </div>
                </div>

                <p className="text-xs text-gray-500 italic">
                  * Nota importante: el régimen dual concreto (general o intensivo), la carga horaria en empresa y las condiciones aplicables se verifican y comunican específicamente en cada convocatoria autorizada antes de la matrícula.
                </p>
              </div>

              {/* Real Workshop Image */}
              <div className="lg:col-span-6">
                <div className="rounded-3xl overflow-hidden border border-gray-200 shadow-xl bg-white">
                  <img
                    src={WORKSHOPS[0].image}
                    alt="Taller oficial de electromecánica y diagnosis en Academias Péndulo Almería"
                    className="w-full h-72 sm:h-80 object-cover"
                    loading="lazy"
                  />
                  <div className="p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white">
                    <div>
                      <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#DC2626]">
                        Entrenamiento previo en sede
                      </span>
                      <p className="text-sm font-bold text-gray-900">
                        Talleres equipados en {CENTER_INFO.address}, Almería
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={onOpenConsultation}
                      className="px-4 py-2.5 rounded-xl bg-gray-950 hover:bg-[#DC2626] text-white text-xs font-bold transition-colors shrink-0 cursor-pointer"
                    >
                      Consultar condiciones duales
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* 10. Cómo funciona la formación en empresas */}
            <div className="bg-white rounded-3xl p-7 sm:p-10 border border-gray-200 shadow-sm space-y-6">
              <div className="max-w-3xl space-y-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#DC2626]">
                  <Wrench className="w-4 h-4" />
                  <span>10 · Paso a Paso</span>
                </span>
                <h2 className="font-display text-2xl sm:text-3xl font-black text-gray-950">
                  ¿Cómo funciona la formación en empresas?
                </h2>
                <p className="text-xs sm:text-sm text-gray-600 leading-relaxed">
                  La fase en empresa sustituye al antiguo concepto aislado de prácticas externas no integradas, pasando a formar parte coordinada del plan formativo del Certificado Profesional.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                  {
                    step: '01',
                    title: 'Plan de formación y acuerdo',
                    desc: 'El centro y la empresa colaboradora definen los resultados de aprendizaje y el calendario formativo aplicable a la oferta.'
                  },
                  {
                    step: '02',
                    title: 'Tutorización dual',
                    desc: 'Cuentas con un tutor académico en Academias Péndulo y un tutor profesional en el taller o empresa colaboradora.'
                  },
                  {
                    step: '03',
                    title: 'Actividad real en taller',
                    desc: 'Aplicas protocolos de seguridad, herramientas, diagnóstico y mantenimiento sobre vehículos reales junto a técnicos en activo.'
                  },
                  {
                    step: '04',
                    title: 'Seguimiento y evaluación',
                    desc: 'Los resultados de aprendizaje trabajados en la empresa se coordinan con la evaluación oficial del certificado.'
                  }
                ].map((phase) => (
                  <div
                    key={phase.step}
                    className="p-5 rounded-2xl bg-gray-50 border border-gray-200/80 space-y-2.5 hover:border-red-200 transition-colors"
                  >
                    <span className="inline-flex items-center justify-center w-9 h-9 rounded-xl bg-red-50 text-[#DC2626] font-display font-black text-sm border border-red-100">
                      {phase.step}
                    </span>
                    <h3 className="font-bold text-sm text-gray-950">{phase.title}</h3>
                    <p className="text-xs text-gray-600 leading-relaxed">{phase.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* SECTIONS 11 & 12: VENTAJAS EN AUTOMOCIÓN + CONTINUAR ESTUDIANDO Y RECONOCIMIENTO */}
        <section className="py-16 bg-white border-b border-gray-100" id="ventajas-itinerario">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
            {/* 11. Ventajas */}
            <div className="space-y-6">
              <div className="max-w-3xl space-y-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#DC2626]">
                  <Sparkles className="w-4 h-4" />
                  <span>11 · Por qué elegir esta vía</span>
                </span>
                <h2 className="font-display text-2xl sm:text-3xl font-black text-gray-950">
                  Ventajas de estudiar un Certificado Profesional de Automoción
                </h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {[
                  {
                    icon: Wrench,
                    title: 'Aprender haciendo en taller real',
                    desc: 'Elevadores hidráulicos, equipos de diagnosis multimarca, osciloscopios automotrices, frenos, motores y sistemas eléctricos.'
                  },
                  {
                    icon: Clock,
                    title: 'Duración enfocada y ágil',
                    desc: 'Te especializas en las competencias clave del puesto en meses, sin materias ajenas a la profesión.'
                  },
                  {
                    icon: Award,
                    title: 'Acreditación oficial estatal',
                    desc: 'Reconocimiento oficial en toda España en los 5 códigos de Grado C autorizados para el Centro N.º 0400030892.'
                  },
                  {
                    icon: Users,
                    title: 'Grupos reducidos y trato cercano',
                    desc: 'Al ser formación privada especializada, el profesorado sigue de cerca tu evolución técnica en cada estación de taller.'
                  },
                  {
                    icon: Building2,
                    title: 'Contacto directo con el sector en Almería',
                    desc: 'Entrenamiento alineado con los procesos de talleres independientes, servicios rápidos y concesionarios.'
                  },
                  {
                    icon: TrendingUp,
                    title: 'Base sólida para nuevas tecnologías',
                    desc: 'Combina tu base oficial de Grado C con nuestros cursos técnicos privados de híbridos, eléctricos y calibración ADAS.'
                  }
                ].map((adv) => {
                  const Icon = adv.icon;
                  return (
                    <div
                      key={adv.title}
                      className="p-6 rounded-3xl bg-gray-50 hover:bg-white border border-gray-200/90 hover:border-red-200 hover:shadow-md transition-all space-y-3"
                    >
                      <div className="w-10 h-10 rounded-xl bg-red-50 text-[#DC2626] border border-red-100 flex items-center justify-center">
                        <Icon className="w-5 h-5" />
                      </div>
                      <h3 className="font-display font-bold text-base text-gray-950">
                        {adv.title}
                      </h3>
                      <p className="text-xs sm:text-sm text-gray-600 leading-relaxed">
                        {adv.desc}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* 12. Posibilidades de continuar estudiando y reconocimiento de competencias */}
            <div className="rounded-3xl bg-gradient-to-br from-gray-950 via-zinc-900 to-gray-950 text-white p-7 sm:p-10 border border-gray-800 shadow-xl grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-7 space-y-4">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-red-600/20 border border-red-500/40 text-red-300 text-xs font-extrabold uppercase tracking-wider">
                  <TrendingUp className="w-3.5 h-3.5" />
                  <span>12 · Progresión Académica y Profesional</span>
                </span>
                <h2 className="font-display text-2xl sm:text-3xl font-black text-white leading-tight">
                  Posibilidades de continuar estudiando y reconocimiento de competencias
                </h2>
                <p className="text-xs sm:text-sm text-gray-300 leading-relaxed">
                  Un Certificado Profesional no es un punto final, sino una plataforma oficial para seguir creciendo dentro del Catálogo Nacional de Estándares de Competencias Profesionales:
                </p>

                <div className="space-y-3 text-xs sm:text-sm text-gray-200">
                  <div className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-[#EF4444] shrink-0 mt-0.5" />
                    <span>
                      <strong>Subir de nivel dentro del Grado C:</strong> si empiezas por Nivel 1 (<span className="font-mono text-red-300">TMVG0109</span>), su superación te habilita para acceder a certificados de Nivel 2 (<span className="font-mono text-red-300">TMVG0209</span>, <span className="font-mono text-red-300">TMVG0309</span>, <span className="font-mono text-red-300">TMVG0409</span>) y posteriormente a Nivel 3 (<span className="font-mono text-red-300">TMVG0110</span>).
                    </span>
                  </div>
                  <div className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-[#EF4444] shrink-0 mt-0.5" />
                    <span>
                      <strong>Convalidación en Ciclos Formativos (Grado D):</strong> los módulos profesionales superados en un Grado C pueden ser objeto de convalidación o reconocimiento al cursar ciclos de la familia de Transporte y Mantenimiento de Vehículos.
                    </span>
                  </div>
                  <div className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-[#EF4444] shrink-0 mt-0.5" />
                    <span>
                      <strong>Procedimiento de acreditación de experiencia laboral:</strong> las personas con experiencia demostrable en talleres también pueden acreditar unidades de competencia por la vía oficial y completar los módulos restantes en un centro autorizado.
                    </span>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-5 bg-white/5 border border-white/10 rounded-2xl p-6 space-y-4">
                <h3 className="font-display font-bold text-base text-white">
                  ¿Quieres diseñar tu itinerario personalizado en Almería?
                </h3>
                <p className="text-xs text-gray-300 leading-relaxed">
                  Nuestro equipo de Secretaría revisa contigo tu experiencia o estudios previos para orientarte hacia el Nivel 1, 2 o 3 adecuado y las fechas disponibles.
                </p>
                <div className="flex flex-col gap-2.5">
                  <a
                    href={generalWhatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full py-3 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-xs sm:text-sm flex items-center justify-center gap-2 transition-colors"
                  >
                    <MessageCircle className="w-4 h-4" />
                    <span>Hablar con un asesor por WhatsApp</span>
                  </a>
                  <button
                    type="button"
                    onClick={onOpenConsultation}
                    className="w-full py-3 px-4 rounded-xl bg-white hover:bg-gray-100 text-gray-950 font-extrabold text-xs sm:text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer"
                  >
                    <Phone className="w-4 h-4 text-[#DC2626]" />
                    <span>Solicitar información por Secretaría</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 13: CERTIFICADOS PROFESIONALES CONECTADOS A BD + SALIDAS PROFESIONALES + DIFERENCIACIÓN DE CURSOS PRIVADOS */}
        <section className="py-16 bg-gray-50 border-b border-gray-200" id="certificados-pendulo">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
            {/* Heading */}
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
              <div className="max-w-3xl space-y-2.5">
                <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-red-50 border border-red-200 text-[#DC2626] text-xs font-extrabold uppercase tracking-wider">
                  <Award className="w-3.5 h-3.5" />
                  <span>13 · Oferta Oficial Autorizada y Salidas Profesionales</span>
                </span>
                <h2 className="font-display text-2xl sm:text-4xl font-black text-gray-950 tracking-tight">
                  Certificados Profesionales (Grado C) en Academias Péndulo
                </h2>
                <p className="text-sm sm:text-base text-gray-600 leading-relaxed">
                  Conectado en tiempo real con nuestra base de datos. Mostramos exclusivamente los <strong>5 Certificados Profesionales de Grado C autorizados</strong> para el Centro N.º {CENTER_INFO.officialCode} en modalidad privada de pago, junto con sus salidas profesionales habituales en el sector de la automoción.
                </p>
              </div>

              <a
                href="/#especialidades"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigateHome();
                  setTimeout(() => {
                    document.getElementById('especialidades')?.scrollIntoView({ behavior: 'smooth' });
                  }, 150);
                }}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-white hover:bg-gray-100 border border-gray-300 text-gray-900 text-xs sm:text-sm font-extrabold transition-colors shrink-0"
              >
                <span>Ver catálogo completo (33 cursos)</span>
                <ArrowRight className="w-4 h-4 text-[#DC2626]" />
              </a>
            </div>

            {/* Live Connected Cards of ONLY Authorized Grado C Certificates */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
              {gradoCCourses.map((course) => {
                const avail = getAvailabilityInfo(course);
                const { priceLabel, taxNote } = formatCoursePrice(course);

                return (
                  <article
                    key={course.id}
                    className="bg-white rounded-3xl border border-gray-200/90 shadow-sm hover:shadow-xl transition-all duration-300 overflow-hidden flex flex-col justify-between"
                  >
                    <div>
                      {/* Image Header */}
                      <div className="relative h-44 bg-gray-950 overflow-hidden">
                        <img
                          src={course.imageUrl}
                          alt={course.title}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover opacity-85"
                          loading="lazy"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-gray-950 via-gray-950/45 to-black/25" />

                        <div className="absolute top-3.5 left-3.5 right-3.5 flex items-center justify-between gap-2">
                          <span className="px-2.5 py-1 rounded-lg bg-white text-[#DC2626] font-mono text-xs font-extrabold shadow-xs">
                            {course.code}
                          </span>
                          <span
                            className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border backdrop-blur-xs ${avail.badgeClass}`}
                          >
                            {avail.label}
                          </span>
                        </div>

                        <div className="absolute bottom-3 left-3.5 right-3.5 flex items-center justify-between gap-2">
                          <span className="px-2.5 py-0.5 rounded-md bg-[#DC2626] text-white text-[10px] font-extrabold uppercase tracking-wider">
                            Certificado Oficial · Grado C
                          </span>
                          <span className="text-[11px] font-extrabold text-amber-300">
                            {priceLabel}
                          </span>
                        </div>
                      </div>

                      {/* Card Body */}
                      <div className="p-5 space-y-3.5">
                        <div>
                          <span className="text-[11px] font-bold uppercase tracking-wider text-[#DC2626] block">
                            {course.level.split('(')[0].trim()} · Formación Privada
                          </span>
                          <h3 className="font-display font-extrabold text-base text-gray-950 leading-snug mt-1">
                            {course.title}
                          </h3>
                        </div>

                        <p className="text-xs text-gray-600 leading-relaxed line-clamp-3">
                          {course.shortDescription}
                        </p>

                        {/* Real-Time Promotional Seat Counter */}
                        {(course.promocion_disponible || course.promocion_agotada || course.aforo_completo) && (
                          <PromoSeatCounterBadge course={course} compact />
                        )}

                        {/* Meta Strip */}
                        <div className="grid grid-cols-2 gap-2 text-[11px] bg-gray-50 p-2.5 rounded-xl border border-gray-200/80">
                          <div className="flex items-center gap-1.5 text-gray-700 font-semibold">
                            <Clock className="w-3.5 h-3.5 text-[#DC2626] shrink-0" />
                            <span>{getCourseDurationLabel(course)}</span>
                          </div>
                          <div className="flex items-center gap-1.5 text-gray-700 font-semibold">
                            <Calendar className="w-3.5 h-3.5 text-[#DC2626] shrink-0" />
                            <span className="truncate">{course.modality}</span>
                          </div>
                        </div>

                        {/* Job Outlets */}
                        <div className="space-y-1.5">
                          <span className="text-[10px] font-extrabold uppercase tracking-wider text-gray-500 flex items-center gap-1">
                            <Briefcase className="w-3 h-3 text-[#DC2626]" />
                            Salidas profesionales relacionadas:
                          </span>
                          <div className="flex flex-wrap gap-1.5">
                            {(course.jobOutlets || []).map((job, jIdx) => (
                              <span
                                key={jIdx}
                                className="px-2.5 py-1 rounded-lg bg-red-50/70 border border-red-100 text-[11px] font-semibold text-gray-800"
                              >
                                {job}
                              </span>
                            ))}
                          </div>
                        </div>

                        {taxNote && (
                          <p className="text-[10px] text-gray-400 font-medium">{taxNote}</p>
                        )}
                      </div>
                    </div>

                    {/* Action Buttons honoring Live Enrollment Status */}
                    <div className="p-5 pt-0 flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onSelectCourse(course)}
                        className="w-1/2 py-2.5 px-3 rounded-xl border border-gray-300 hover:border-gray-950 text-gray-800 text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer min-h-[42px]"
                      >
                        <FileText className="w-3.5 h-3.5 text-gray-500" />
                        <span>Ficha y temario</span>
                      </button>

                      {course.aforo_completo && course.lista_espera_activa ? (
                        <button
                          type="button"
                          onClick={() => onOpenInscription(course)}
                          className="w-1/2 py-2.5 px-3 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-extrabold flex items-center justify-center gap-1.5 transition-colors shadow-xs cursor-pointer min-h-[42px]"
                        >
                          <span>Lista de espera</span>
                          <ChevronRight className="w-3.5 h-3.5" />
                        </button>
                      ) : avail.isOpen ? (
                        <button
                          type="button"
                          onClick={() => onOpenInscription(course)}
                          className="w-1/2 py-2.5 px-3 rounded-xl bg-[#DC2626] hover:bg-[#B91C1C] text-white text-xs font-extrabold flex items-center justify-center gap-1.5 transition-colors shadow-xs cursor-pointer min-h-[42px]"
                        >
                          <span>
                            {course.promocion_disponible
                              ? 'Reservar matrícula gratis'
                              : course.tipo_inscripcion === 'COMPRA_DIRECTA'
                              ? 'Matricularme'
                              : 'Reservar matrícula'}
                          </span>
                          <ChevronRight className="w-3.5 h-3.5" />
                        </button>
                      ) : (
                        <WhatsappCourseButton
                          course={course}
                          whatsappConfig={whatsappConfig}
                          onFallbackClick={() => setInfoRequestCourse(course)}
                          label="Consultar WhatsApp"
                          iconClassName="w-3.5 h-3.5 shrink-0 text-[#25D366]"
                          className="w-1/2 py-2.5 px-3 rounded-xl bg-gray-950 hover:bg-gray-800 text-white text-xs font-extrabold flex items-center justify-center gap-1.5 transition-colors cursor-pointer min-h-[42px]"
                        />
                      )}
                    </div>
                  </article>
                );
              })}
            </div>

            {/* Clearly Separated Block: Private Technical Courses (NOT Grado C) */}
            <div className="bg-white rounded-3xl p-6 sm:p-8 border border-gray-200 shadow-xs space-y-5">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-gray-100 pb-5">
                <div className="space-y-1.5 max-w-3xl">
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-gray-100 text-gray-700 text-[11px] font-extrabold uppercase tracking-wider">
                    <Wrench className="w-3.5 h-3.5 text-gray-700" />
                    <span>Formación Técnica Privada Complementaria (No Grado C)</span>
                  </span>
                  <h3 className="font-display text-lg sm:text-xl font-extrabold text-gray-950">
                    Otros cursos privados y especialidades técnicas de Automoción en Academias Péndulo
                  </h3>
                  <p className="text-xs text-gray-600 leading-relaxed">
                    Además de los 5 Certificados Profesionales de Grado C anteriores, impartimos <strong>28 cursos técnicos privados y especialidades formativas complementarias</strong> en vehículos híbridos, eléctricos, sistemas ADAS, diagnosis por osciloscopio, motocicletas, VMP y PRL. Estos programas <strong>no constituyen un Certificado Profesional de Grado C</strong>, sino formación privada especializada de actualización profesional.
                  </p>
                </div>

                <a
                  href="/#especialidades"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigateHome();
                    setTimeout(() => {
                      document.getElementById('especialidades')?.scrollIntoView({ behavior: 'smooth' });
                    }, 150);
                  }}
                  className="px-4 py-2.5 rounded-xl bg-gray-950 hover:bg-[#DC2626] text-white text-xs font-bold transition-colors shrink-0 text-center"
                >
                  Explorar cursos técnicos privados
                </a>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {complementaryPrivateCourses.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => onSelectCourse(c)}
                    className="text-left p-3.5 rounded-2xl bg-gray-50 hover:bg-red-50/40 border border-gray-200 hover:border-red-200 transition-all cursor-pointer flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <span className="text-[10px] font-mono font-bold text-gray-500 block">
                        {c.code} · Especialidad Técnica Privada
                      </span>
                      <span className="text-xs font-bold text-gray-900 line-clamp-1 mt-0.5 block">
                        {c.title}
                      </span>
                    </div>
                    <ChevronRight className="w-4 h-4 text-gray-400 shrink-0" />
                  </button>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 14: PREGUNTAS FRECUENTES DESPLEGABLES */}
        <section className="py-16 bg-white border-b border-gray-100" id="preguntas-frecuentes">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
            <div className="text-center space-y-2.5">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-red-50 border border-red-200 text-[#DC2626] text-xs font-extrabold uppercase tracking-wider">
                <HelpCircle className="w-3.5 h-3.5" />
                <span>14 · Preguntas Frecuentes</span>
              </span>
              <h2 className="font-display text-2xl sm:text-4xl font-black text-gray-950">
                Resolvemos tus dudas sobre FP Dual y Grado C
              </h2>
              <p className="text-sm text-gray-600">
                Información clara sobre requisitos, equivalencias, formación privada y matriculación en Almería.
              </p>
            </div>

            <div className="space-y-3">
              {FAQ_ITEMS.map((item, idx) => {
                const isOpen = openFaqIndex === idx;
                return (
                  <div
                    key={idx}
                    className={`rounded-2xl border transition-all overflow-hidden ${
                      isOpen
                        ? 'bg-white border-red-200 shadow-md'
                        : 'bg-gray-50/80 border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                      aria-expanded={isOpen}
                      className="w-full px-5 sm:px-6 py-4 text-left flex items-center justify-between gap-4 cursor-pointer"
                    >
                      <span className="font-bold text-sm sm:text-base text-gray-950 leading-snug">
                        {item.q}
                      </span>
                      <ChevronDown
                        className={`w-5 h-5 shrink-0 transition-transform duration-200 ${
                          isOpen ? 'rotate-180 text-[#DC2626]' : 'text-gray-400'
                        }`}
                      />
                    </button>
                    {isOpen && (
                      <div className="px-5 sm:px-6 pb-5 pt-1 text-xs sm:text-sm text-gray-600 leading-relaxed border-t border-gray-100">
                        {item.a}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* SECTION 15: FUENTES OFICIALES Y REFERENCIAS NORMATIVAS + FINAL CONVERSION BANNER */}
        <section className="py-16 bg-gray-50" id="fuentes-oficiales">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
            {/* 15. Fuentes oficiales */}
            <div className="space-y-5">
              <div className="max-w-3xl space-y-1.5">
                <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#DC2626]">
                  <ShieldCheck className="w-4 h-4" />
                  <span>15 · Rigor Normativo</span>
                </span>
                <h2 className="font-display text-2xl sm:text-3xl font-black text-gray-950">
                  Fuentes oficiales y referencias normativas
                </h2>
                <p className="text-xs sm:text-sm text-gray-600">
                  Todo el contenido de esta guía está contrastado con la legislación estatal vigente y los portales oficiales del Ministerio de Educación, Formación Profesional y Deportes:
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {[
                  {
                    org: 'Ministerio de Educación, FP y Deportes · TodoFP',
                    title: 'Grados C: Certificados Profesionales',
                    url: 'https://www.todofp.es/que-estudiar/grados-c.html'
                  },
                  {
                    org: 'Ministerio de Educación, FP y Deportes · TodoFP',
                    title: 'Formación Profesional Dual en España',
                    url: 'https://www.todofp.es/sobre-fp/fp-dual.html'
                  },
                  {
                    org: 'Boletín Oficial del Estado (BOE-A-2023-16889)',
                    title: 'Real Decreto 659/2023, de 18 de julio — Ordenación del Sistema de FP',
                    url: 'https://www.boe.es/buscar/act.php?id=BOE-A-2023-16889'
                  },
                  {
                    org: 'Artículo divulgativo de referencia',
                    title: 'Certificados de Profesionalidad y equivalencias en la nueva FP',
                    url: 'https://formapersonas.com/certificados-profesionalidad-equivalencias-nueva-fp-2026/'
                  }
                ].map((src) => (
                  <a
                    key={src.url}
                    href={src.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group p-5 rounded-2xl bg-white border border-gray-200 hover:border-red-300 shadow-2xs hover:shadow-md transition-all flex items-start justify-between gap-4"
                  >
                    <div className="space-y-1">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-gray-500 block">
                        {src.org}
                      </span>
                      <span className="font-bold text-sm text-gray-950 group-hover:text-[#DC2626] transition-colors block">
                        {src.title}
                      </span>
                      <span className="text-[11px] text-gray-400 break-all block">
                        {src.url}
                      </span>
                    </div>
                    <ExternalLink className="w-4 h-4 text-gray-400 group-hover:text-[#DC2626] shrink-0 mt-1" />
                  </a>
                ))}
              </div>
            </div>

            {/* Final Conversion Banner */}
            <div className="rounded-3xl bg-gradient-to-r from-[#B91C1C] via-[#DC2626] to-[#991B1B] text-white p-8 sm:p-10 shadow-2xl flex flex-col lg:flex-row items-center justify-between gap-8">
              <div className="space-y-2 text-center lg:text-left max-w-2xl">
                <span className="inline-block px-3 py-1 rounded-full bg-white/15 text-[11px] font-extrabold uppercase tracking-wider">
                  Sede Oficial · {CENTER_INFO.address}, Almería
                </span>
                <h2 className="font-display text-2xl sm:text-3xl font-black leading-tight">
                  ¿Listo para dar el paso hacia tu Certificado Profesional en Automoción?
                </h2>
                <p className="text-sm text-red-100 leading-relaxed">
                  Resuelve cualquier duda sobre niveles, requisitos de acceso, tarifas privadas o próximas convocatorias directamente con Secretaría ({CENTER_INFO.phone} / {CENTER_INFO.phoneAlt}).
                </p>
              </div>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0 w-full lg:w-auto">
                <a
                  href={generalWhatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-6 py-3.5 rounded-2xl bg-gray-950 hover:bg-black text-white font-extrabold text-sm flex items-center justify-center gap-2 shadow-lg transition-colors"
                >
                  <MessageCircle className="w-4 h-4 text-[#25D366]" />
                  <span>Hablar por WhatsApp</span>
                </a>
                <button
                  type="button"
                  onClick={onOpenConsultation}
                  className="px-6 py-3.5 rounded-2xl bg-white hover:bg-gray-100 text-[#DC2626] font-extrabold text-sm flex items-center justify-center gap-2 shadow-lg transition-colors cursor-pointer"
                >
                  <span>Solicitar información</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer
        onOpenCampus={onOpenCampus}
        onOpenConsultation={onOpenConsultation}
        onOpenEmploymentPool={onOpenEmploymentPool}
        onOpenWorkWithUs={onOpenWorkWithUs}
      />

      <CourseInfoRequestModal
        course={infoRequestCourse}
        isOpen={!!infoRequestCourse}
        onClose={() => setInfoRequestCourse(null)}
      />
    </div>
  );
};
