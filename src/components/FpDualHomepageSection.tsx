import React from 'react';
import {
  Award,
  Wrench,
  Building2,
  Briefcase,
  ArrowUpRight,
  ShieldCheck,
  Sparkles,
  CheckCircle2,
  ExternalLink
} from 'lucide-react';
import { CENTER_INFO } from '../data/coursesData';

export const FpDualHomepageSection: React.FC = () => {
  const pillars = [
    {
      icon: Award,
      title: 'Certificación oficial',
      description:
        'Certificados Profesionales de Grado C del Sistema de Formación Profesional, con validez en toda España.'
    },
    {
      icon: Wrench,
      title: 'Formación práctica',
      description:
        'Aprendizaje directo en nuestros talleres equipados en Almería con diagnosis, motores y electricidad real.'
    },
    {
      icon: Building2,
      title: 'Formación en empresas',
      description:
        'Modelo de FP Dual que integra fase formativa en talleres y empresas colaboradoras según cada oferta.'
    },
    {
      icon: Briefcase,
      title: 'Oportunidades laborales',
      description:
        'Competencias técnicas alineadas con los puestos demandados en electromecánica, diagnosis y posventa.'
    }
  ];

  return (
    <section
      id="fp-dual-grado-c"
      aria-labelledby="fp-dual-home-heading"
      className="relative py-14 sm:py-18 bg-white border-y border-gray-100 overflow-hidden"
    >
      {/* Subtle architectural background accent */}
      <div
        className="absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-gray-50/90 to-transparent pointer-events-none"
        aria-hidden="true"
      />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="rounded-3xl bg-white border border-gray-200/90 shadow-[0_20px_60px_-20px_rgba(15,23,42,0.12)] overflow-hidden">
          <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
            {/* Left / Main Content Column */}
            <div className="lg:col-span-7 p-6 sm:p-10 lg:p-12 flex flex-col justify-between space-y-8">
              <div className="space-y-4">
                {/* Required Label */}
                <div className="inline-flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-red-50 border border-red-200/90 text-[#DC2626] text-xs font-extrabold uppercase tracking-wider">
                    <Sparkles className="w-3.5 h-3.5 shrink-0" />
                    <span>Formación Profesional Dual · Grado C</span>
                  </span>
                  <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-gray-100 text-gray-700 text-[11px] font-bold">
                    <ShieldCheck className="w-3.5 h-3.5 text-gray-900 shrink-0" />
                    <span>Centro Autorizado N.º {CENTER_INFO.officialCode}</span>
                  </span>
                </div>

                {/* Required Title */}
                <h2
                  id="fp-dual-home-heading"
                  className="font-display text-2xl sm:text-3xl lg:text-[2.15rem] font-extrabold text-gray-950 tracking-tight leading-[1.15]"
                >
                  Mucho más que un curso de mecánica:{' '}
                  <span className="text-[#DC2626]">formación profesional oficial.</span>
                </h2>

                {/* Brief Explanation of Certificados Profesionales */}
                <p className="text-sm sm:text-base text-gray-600 leading-relaxed max-w-2xl">
                  Con la nueva Ley de Formación Profesional (RD 659/2023), los antiguos certificados de profesionalidad se integran como{' '}
                  <strong className="text-gray-900">Certificados Profesionales de Grado C</strong> en modalidad{' '}
                  <strong className="text-gray-900">FP Dual</strong>. En Academias Péndulo te ofrecemos formación privada oficial en automoción con temario acreditado, entrenamiento en taller real y formación en empresas del sector.
                </p>
              </div>

              {/* 4 Representative Icon Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {pillars.map((pillar) => {
                  const Icon = pillar.icon;
                  return (
                    <div
                      key={pillar.title}
                      className="group p-4 rounded-2xl bg-gray-50/90 hover:bg-white border border-gray-200/80 hover:border-red-200 transition-all duration-300 hover:shadow-md flex items-start gap-3.5"
                    >
                      <div className="w-10 h-10 rounded-xl bg-red-50 group-hover:bg-[#DC2626] text-[#DC2626] group-hover:text-white border border-red-100 flex items-center justify-center shrink-0 transition-colors duration-300">
                        <Icon className="w-5 h-5" />
                      </div>
                      <div className="space-y-1 min-w-0">
                        <h3 className="text-sm font-extrabold text-gray-900 leading-tight">
                          {pillar.title}
                        </h3>
                        <p className="text-xs text-gray-600 leading-relaxed">
                          {pillar.description}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Primary CTA Button (Opens /formacion-profesional-dual in a NEW TAB without leaving homepage) */}
              <div className="pt-1 flex flex-col sm:flex-row sm:items-center gap-4">
                <a
                  href="/formacion-profesional-dual"
                  target="_blank"
                  rel="noopener noreferrer"
                  id="btn-discover-fp-dual"
                  className="group inline-flex items-center justify-center gap-2.5 px-6 sm:px-7 py-4 rounded-2xl bg-gradient-to-r from-[#DC2626] to-[#B91C1C] hover:from-red-500 hover:to-red-700 text-white font-extrabold text-sm sm:text-base shadow-[0_12px_30px_-8px_rgba(220,38,38,0.5)] hover:shadow-[0_16px_36px_-8px_rgba(220,38,38,0.65)] transition-all duration-300 hover:-translate-y-0.5 active:scale-[0.98] cursor-pointer"
                >
                  <span>Descubre qué es la FP Dual y el Grado C</span>
                  <ArrowUpRight className="w-5 h-5 shrink-0 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                </a>

                <span className="inline-flex items-center gap-1.5 text-xs text-gray-500 font-medium">
                  <ExternalLink className="w-3.5 h-3.5 text-gray-400 shrink-0" />
                  <span>Se abre en una nueva pestaña · Guía completa normativa vigente</span>
                </span>
              </div>
            </div>

            {/* Right / Visual Showcase Column with Real Workshop Photo & Mini Grado C Infographic */}
            <div className="lg:col-span-5 relative bg-gray-950 text-white flex flex-col justify-between min-h-[340px] lg:min-h-full overflow-hidden">
              <img
                src="https://res.cloudinary.com/dj3wfhav2/image/upload/v1788989688/Technician_diagnosing_engine_on___202609092333_wxol31.jpg"
                alt="Taller homologado de electromecánica y diagnosis en Academias Péndulo Almería"
                className="absolute inset-0 w-full h-full object-cover opacity-55"
                loading="lazy"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-gray-950 via-gray-950/75 to-gray-950/35" />

              {/* Top Overlay Badge */}
              <div className="relative z-10 p-6 sm:p-8 flex items-center justify-between gap-2">
                <span className="px-3 py-1 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-[11px] font-bold text-white uppercase tracking-wider">
                  RD 659/2023 · LO 3/2022
                </span>
                <span className="px-3 py-1 rounded-full bg-[#DC2626] text-[11px] font-extrabold text-white shadow-md">
                  Niveles 1, 2 y 3
                </span>
              </div>

              {/* Bottom Visual Summary Card inside Photo */}
              <div className="relative z-10 p-6 sm:p-8 space-y-4">
                {/* Compact Grade Ladder Pill Strip */}
                <div className="bg-black/65 backdrop-blur-md border border-white/15 rounded-2xl p-4 space-y-3">
                  <p className="text-[11px] font-extrabold uppercase tracking-wider text-gray-300">
                    Estructura de la nueva Formación Profesional
                  </p>
                  <div className="grid grid-cols-5 gap-1.5 text-center">
                    {[
                      { g: 'A', label: 'Parcial' },
                      { g: 'B', label: 'Módulo' },
                      { g: 'C', label: 'Certificado', active: true },
                      { g: 'D', label: 'Ciclo FP' },
                      { g: 'E', label: 'Máster' }
                    ].map((item) => (
                      <div
                        key={item.g}
                        className={`rounded-xl py-2 px-1 border transition-all ${
                          item.active
                            ? 'bg-[#DC2626] border-red-400 text-white shadow-lg shadow-red-600/40 scale-105'
                            : 'bg-white/5 border-white/10 text-gray-300'
                        }`}
                      >
                        <div className="font-display font-black text-base leading-none">
                          {item.g}
                        </div>
                        <div className="text-[9px] font-semibold mt-1 truncate">
                          {item.label}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Authorized Certificates Clarification */}
                <div className="space-y-2 text-xs text-gray-200">
                  <div className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                    <span>
                      <strong className="text-white">5 Certificados Profesionales de Grado C</strong> autorizados en el área de Automoción (TMVG0109, TMVG0209, TMVG0309, TMVG0409 y TMVG0110).
                    </span>
                  </div>
                  <div className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                    <span>
                      <strong className="text-white">Formación privada de pago</strong> (no subvencionada), diferenciada claramente de nuestros cursos técnicos privados de especialización.
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
