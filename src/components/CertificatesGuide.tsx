import React, { useState } from 'react';
import { 
  Award, 
  CheckCircle2, 
  HelpCircle, 
  Layers, 
  Coins, 
  Building2, 
  FileCheck, 
  ArrowRight, 
  Sparkles,
  Wrench,
  ArrowUpRight
} from 'lucide-react';

export const CertificatesGuide: React.FC<{ onOpenConsultation: () => void }> = ({ onOpenConsultation }) => {
  const [activeTab, setActiveTab] = useState<'que-es' | 'niveles' | 'privada' | 'dual'>('que-es');

  return (
    <section className="py-20 bg-white border-b border-gray-100" id="certificados">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-12">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-gray-100 text-gray-800 text-xs font-bold uppercase tracking-wider mb-3">
            <Award className="w-3.5 h-3.5 text-red-600" /> Sistema de Formación Profesional · RD 659/2023
          </div>
          <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-gray-900 tracking-tight">
            Guía de Certificados Profesionales (Grado C)
          </h2>
          <p className="text-base text-gray-600 mt-3">
            Conoce cómo funcionan los actuales Certificados Profesionales de Grado C en automoción, sus niveles de acceso, la formación en empresa (FP Dual) y nuestro modelo de formación privada en Almería.
          </p>
        </div>

        {/* Tabs Bar */}
        <div className="flex flex-wrap items-center justify-center gap-2 mb-10 max-w-4xl mx-auto">
          <button
            onClick={() => setActiveTab('que-es')}
            id="tab-btn-que-es"
            className={`flex items-center gap-2 px-5 py-3 rounded-2xl text-xs sm:text-sm font-bold transition-all cursor-pointer ${
              activeTab === 'que-es'
                ? 'bg-gray-900 text-red-400 shadow-md scale-102'
                : 'bg-gray-50 text-gray-700 hover:bg-gray-100 border border-gray-200'
            }`}
          >
            <HelpCircle className="w-4 h-4" />
            <span>¿Qué es un Grado C?</span>
          </button>

          <button
            onClick={() => setActiveTab('niveles')}
            id="tab-btn-niveles"
            className={`flex items-center gap-2 px-5 py-3 rounded-2xl text-xs sm:text-sm font-bold transition-all cursor-pointer ${
              activeTab === 'niveles'
                ? 'bg-gray-900 text-red-400 shadow-md scale-102'
                : 'bg-gray-50 text-gray-700 hover:bg-gray-100 border border-gray-200'
            }`}
          >
            <Layers className="w-4 h-4" />
            <span>Niveles 1, 2 y 3</span>
          </button>

          <button
            onClick={() => setActiveTab('privada')}
            id="tab-btn-gratuidad"
            className={`flex items-center gap-2 px-5 py-3 rounded-2xl text-xs sm:text-sm font-bold transition-all cursor-pointer ${
              activeTab === 'privada'
                ? 'bg-gray-900 text-red-400 shadow-md scale-102'
                : 'bg-gray-50 text-gray-700 hover:bg-gray-100 border border-gray-200'
            }`}
          >
            <Coins className="w-4 h-4" />
            <span>Formación Privada y Empresas</span>
          </button>

          <button
            onClick={() => setActiveTab('dual')}
            id="tab-btn-becas"
            className={`flex items-center gap-2 px-5 py-3 rounded-2xl text-xs sm:text-sm font-bold transition-all cursor-pointer ${
              activeTab === 'dual'
                ? 'bg-gray-900 text-red-400 shadow-md scale-102'
                : 'bg-gray-50 text-gray-700 hover:bg-gray-100 border border-gray-200'
            }`}
          >
            <Building2 className="w-4 h-4" />
            <span>FP Dual y Empresas</span>
          </button>
        </div>

        {/* Tab Content Panels */}
        <div className="max-w-4xl mx-auto bg-gray-50 rounded-3xl p-6 sm:p-10 border border-gray-200 shadow-sm" id="certificados-tab-content">
          
          {activeTab === 'que-es' && (
            <div className="space-y-6 animate-in fade-in duration-300">
              <div className="flex items-start gap-4">
                <div className="p-3 rounded-2xl bg-red-50 text-red-600 shrink-0">
                  <FileCheck className="w-7 h-7" />
                </div>
                <div>
                  <h3 className="font-display text-xl sm:text-2xl font-bold text-gray-900">
                    Acreditación Oficial en Toda España (Antes Certificados de Profesionalidad)
                  </h3>
                  <p className="text-sm text-gray-600 mt-2 leading-relaxed">
                    Con la Ley Orgánica 3/2022 y el Real Decreto 659/2023, los antiguos Certificados de Profesionalidad pasan a denominarse <strong>Certificados Profesionales de Grado C</strong>. Son ofertas oficiales del Sistema de Formación Profesional con validez en todo el territorio nacional e integradas en el modelo de FP Dual.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                <div className="bg-emerald-50/70 border border-emerald-200 rounded-2xl p-5">
                  <span className="text-xs font-bold uppercase tracking-wider text-emerald-800 flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" /> Certificados Profesionales (Grado C)
                  </span>
                  <ul className="mt-3 space-y-2 text-xs text-gray-700">
                    <li className="flex items-start gap-2"><span className="font-bold text-emerald-600">✓</span><span>5 códigos oficiales autorizados en Academias Péndulo (TMVG0109, TMVG0209, TMVG0309, TMVG0409 y TMVG0110).</span></li>
                    <li className="flex items-start gap-2"><span className="font-bold text-emerald-600">✓</span><span>Regulados en el Sistema de FP (RD 659/2023) con módulos acumulables para seguir estudiando.</span></li>
                    <li className="flex items-start gap-2"><span className="font-bold text-emerald-600">✓</span><span>Integran fase de formación en empresa u organismo equiparado conforme al marco dual.</span></li>
                    <li className="flex items-start gap-2"><span className="font-bold text-emerald-600">✓</span><span>Validez oficial en toda España y conservación íntegra de equivalencias para títulos anteriores.</span></li>
                  </ul>
                </div>

                <div className="bg-white border border-gray-200 rounded-2xl p-5">
                  <span className="text-xs font-bold uppercase tracking-wider text-gray-800 flex items-center gap-1.5">
                    <Wrench className="w-4 h-4 text-red-600" /> Cursos Técnicos Privados Especializados
                  </span>
                  <ul className="mt-3 space-y-2 text-xs text-gray-600">
                    <li className="flex items-start gap-2"><span className="font-bold text-red-600">•</span><span>28 especialidades técnicas complementarias (híbridos, eléctricos, ADAS, osciloscopio, motos, VMP y PRL).</span></li>
                    <li className="flex items-start gap-2"><span className="font-bold text-red-600">•</span><span>Claramente diferenciados de los Certificados Profesionales de Grado C.</span></li>
                    <li className="flex items-start gap-2"><span className="font-bold text-red-600">•</span><span>Pensados para actualización práctica rápida en taller con equipamiento real.</span></li>
                    <li className="flex items-start gap-2"><span className="font-bold text-red-600">•</span><span>Formación privada de pago con horarios flexibles y grupos reducidos.</span></li>
                  </ul>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'niveles' && (
            <div className="space-y-6 animate-in fade-in duration-300">
              <h3 className="font-display text-xl sm:text-2xl font-bold text-gray-900">
                Los 3 Niveles de Grado C en Automoción
              </h3>
              <p className="text-sm text-gray-600">
                Cada Certificado Profesional pertenece a un nivel según la complejidad técnica y los requisitos de acceso previstos en el RD 659/2023:
              </p>

              <div className="space-y-4">
                <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-xs flex flex-col md:flex-row items-start md:items-center justify-between gap-4 card-hover">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="px-2.5 py-0.5 rounded bg-blue-100 text-blue-800 text-xs font-mono font-bold">Nivel 1</span>
                      <h4 className="font-bold text-gray-900 text-sm sm:text-base">Iniciación y Operaciones Auxiliares</h4>
                    </div>
                    <p className="text-xs text-gray-600">En Péndulo: TMVG0109 — Operaciones Auxiliares de Mantenimiento en Electromecánica de Vehículos.</p>
                  </div>
                  <div className="bg-gray-50 px-3.5 py-2 rounded-xl text-xs font-semibold text-emerald-800 border border-gray-200 shrink-0">Sin requisitos académicos previos</div>
                </div>

                <div className="bg-white p-5 rounded-2xl border border-red-200 shadow-xs flex flex-col md:flex-row items-start md:items-center justify-between gap-4 card-hover">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="px-2.5 py-0.5 rounded bg-red-100 text-red-800 text-xs font-mono font-bold">Nivel 2</span>
                      <h4 className="font-bold text-gray-900 text-sm sm:text-base">Técnico Cualificado en Electromecánica y Motor</h4>
                    </div>
                    <p className="text-xs text-gray-600">En Péndulo: TMVG0209 (Sistemas Eléctricos y Electrónicos), TMVG0309 (Transmisión y Rodaje) y TMVG0409 (Motor y Auxiliares).</p>
                  </div>
                  <div className="bg-gray-50 px-3.5 py-2 rounded-xl text-xs font-semibold text-gray-800 border border-gray-200 shrink-0">ESO, Grado C Nivel 1 afín o Competencias Clave N2</div>
                </div>

                <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-xs flex flex-col md:flex-row items-start md:items-center justify-between gap-4 card-hover">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="px-2.5 py-0.5 rounded bg-gray-900 text-white text-xs font-mono font-bold">Nivel 3</span>
                      <h4 className="font-bold text-gray-900 text-sm sm:text-base">Planificación, Supervisión y Control de Taller</h4>
                    </div>
                    <p className="text-xs text-gray-600">En Péndulo: TMVG0110 — Planificación y Control del Área de Electromecánica.</p>
                  </div>
                  <div className="bg-gray-50 px-3.5 py-2 rounded-xl text-xs font-semibold text-gray-800 border border-gray-200 shrink-0">Bachillerato, Técnico FP o Grado C Nivel 2 afín</div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'privada' && (
            <div className="space-y-6 animate-in fade-in duration-300">
              <div className="flex items-start gap-4">
                <div className="p-3 rounded-2xl bg-red-50 text-red-600 shrink-0">
                  <Coins className="w-7 h-7" />
                </div>
                <div>
                  <h3 className="font-display text-xl sm:text-2xl font-bold text-gray-900">
                    Formación Privada de Pago (No Subvencionada) con Transparencia
                  </h3>
                  <p className="text-sm text-gray-600 mt-2 leading-relaxed">
                    Academias Péndulo imparte <strong>formación privada de pago</strong> con precios claros por convocatoria, desglose fiscal aplicable, grupos reducidos y equipamiento profesional en taller. Las empresas pueden consultar la bonificación para trabajadores en activo mediante <strong>FUNDAE</strong>.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="bg-white p-5 rounded-2xl border border-gray-200 card-hover">
                  <h4 className="font-bold text-gray-900 text-sm flex items-center gap-1.5 mb-2">
                    <Sparkles className="w-4 h-4 text-red-500" /> Condiciones Claras Antes de Matricular
                  </h4>
                  <p className="text-xs text-gray-600 leading-relaxed">
                    Antes de confirmar tu matrícula te detallamos tarifa, calendario, horas, modalidad y condiciones de la fase formativa en empresa aplicables a la convocatoria elegida.
                  </p>
                </div>

                <div className="bg-white p-5 rounded-2xl border border-gray-200 card-hover">
                  <h4 className="font-bold text-gray-900 text-sm flex items-center gap-1.5 mb-2">
                    <Coins className="w-4 h-4 text-red-500" /> Bonificación para Empresas (FUNDAE)
                  </h4>
                  <p className="text-xs text-gray-600 leading-relaxed">
                    Si eres empresa o taller y quieres formar a tu plantilla en activo, asesoramos sobre la bonificación mediante el crédito formativo anual en Seguridad Social.
                  </p>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'dual' && (
            <div className="space-y-6 animate-in fade-in duration-300">
              <div className="flex items-start gap-4">
                <div className="p-3 rounded-2xl bg-red-50 text-red-600 shrink-0">
                  <Building2 className="w-7 h-7" />
                </div>
                <div>
                  <h3 className="font-display text-xl sm:text-2xl font-bold text-gray-900">
                    Formación Profesional Dual y Fase en Empresa (RD 659/2023)
                  </h3>
                  <p className="text-sm text-gray-600 mt-2 leading-relaxed">
                    En el nuevo marco normativo, los Certificados Profesionales de Grado C tienen carácter dual e integran una fase formativa coordinada entre el centro y las empresas colaboradoras del sector de la automoción.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div className="bg-white p-4 rounded-xl border border-gray-200 space-y-1.5 card-hover">
                  <span className="font-bold text-gray-900 block text-sm">Régimen General</span>
                  <p className="text-gray-600">Estancia formativa en empresa integrada en el plan del certificado, con tutorización compartida entre Academias Péndulo y la empresa colaboradora.</p>
                </div>

                <div className="bg-white p-4 rounded-xl border border-gray-200 space-y-1.5 card-hover">
                  <span className="font-bold text-gray-900 block text-sm">Régimen Intensivo</span>
                  <p className="text-gray-600">Previsto en el RD 659/2023 para ofertas con mayor estancia en empresa (35 % – 50 % en Grado C). Las condiciones concretas se verifican en cada convocatoria.</p>
                </div>
              </div>
            </div>
          )}

          {/* Consultation & Full FP Dual Guide Trigger */}
          <div className="mt-8 pt-6 border-t border-gray-200 flex flex-col sm:flex-row items-center justify-between gap-3">
            <a
              href="/formacion-profesional-dual"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-extrabold text-gray-900 hover:text-[#DC2626] transition-colors"
            >
              <span>Ver guía completa de FP Dual y Grado C</span>
              <ArrowUpRight className="w-4 h-4 text-[#DC2626]" />
            </a>
            <button
              onClick={onOpenConsultation}
              id="btn-consultar-requisitos"
              className="px-5 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs sm:text-sm font-bold flex items-center gap-2 transition-colors cursor-pointer btn-hover"
            >
              <span>Consultar mis Requisitos con Secretaría</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

        </div>

      </div>
    </section>
  );
};
