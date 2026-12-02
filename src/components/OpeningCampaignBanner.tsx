import React, { useEffect, useState } from 'react';
import {
  Sparkles,
  ArrowRight,
  Flame,
  ShieldCheck,
  CheckCircle2,
  Clock,
  Info,
  Tag
} from 'lucide-react';
import { CampaignGlobalConfig, Course } from '../types';
import { fetchPublicCampaignConfig } from '../services/courseService';

interface OpeningCampaignBannerProps {
  onReserveClick?: () => void;
  refreshTrigger?: number;
}

/**
 * Slim promotional top bar shown when the campaign is live & has available promotional seats.
 */
export const OpeningCampaignTopBar: React.FC<{ onActionClick?: () => void }> = ({ onActionClick }) => {
  const [config, setConfig] = useState<CampaignGlobalConfig | null>(null);

  useEffect(() => {
    fetchPublicCampaignConfig().then((cfg) => {
      if (cfg) setConfig(cfg);
    });
  }, []);

  if (!config || !config.campana_vigente || !config.tiene_cursos_en_promocion) {
    return null;
  }

  return (
    <div className="bg-gradient-to-r from-[#991B1B] via-[#DC2626] to-[#991B1B] text-white text-[11px] sm:text-xs py-2 px-3 sm:px-6 border-b border-red-400/30">
      <div className="max-w-[1440px] mx-auto flex flex-wrap items-center justify-center sm:justify-between gap-2 text-center sm:text-left">
        <div className="flex items-center justify-center gap-2 font-bold">
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-white text-[#DC2626] text-[10px] font-black uppercase tracking-wider shrink-0">
            <Sparkles className="w-3 h-3" />
            {config.campana_etiqueta}
          </span>
          <span className="font-semibold text-white/95 line-clamp-1">
            {config.campana_barra_superior}
          </span>
        </div>

        <a
          href="#especialidades"
          onClick={(e) => {
            if (onActionClick) {
              e.preventDefault();
              onActionClick();
            }
          }}
          className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-white/15 hover:bg-white text-white hover:text-[#DC2626] font-extrabold text-[11px] border border-white/30 transition-all shrink-0 cursor-pointer"
        >
          <span>{config.campana_texto_boton}</span>
          <ArrowRight className="w-3 h-3" />
        </a>
      </div>
    </div>
  );
};

/**
 * Main Homepage Opening Campaign Banner — visually impactful, corporate, urgent yet trustworthy.
 */
export const OpeningCampaignBanner: React.FC<OpeningCampaignBannerProps> = ({
  onReserveClick,
  refreshTrigger = 0
}) => {
  const [config, setConfig] = useState<CampaignGlobalConfig | null>(null);
  const [showConditions, setShowConditions] = useState(false);

  useEffect(() => {
    fetchPublicCampaignConfig().then((cfg) => {
      if (cfg) setConfig(cfg);
    });
  }, [refreshTrigger]);

  if (!config || !config.campana_vigente || !config.tiene_cursos_en_promocion) {
    return null;
  }

  const handleGoToOpenCourses = (e: React.MouseEvent) => {
    if (onReserveClick) {
      e.preventDefault();
      onReserveClick();
    }
  };

  return (
    <section
      id="campana-apertura"
      aria-label="Campaña Especial de Apertura de Matrículas"
      className="relative py-10 sm:py-14 bg-white border-b border-gray-100 overflow-hidden"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="relative rounded-3xl bg-gradient-to-br from-gray-950 via-[#151822] to-gray-950 text-white border border-red-500/30 shadow-[0_24px_65px_-18px_rgba(220,38,38,0.32)] overflow-hidden">
          {/* Subtle decorative red glow */}
          <div
            className="absolute -top-24 -right-24 w-80 h-80 rounded-full bg-red-600/20 blur-3xl pointer-events-none"
            aria-hidden="true"
          />
          <div
            className="absolute -bottom-24 -left-24 w-72 h-72 rounded-full bg-red-600/15 blur-3xl pointer-events-none"
            aria-hidden="true"
          />

          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 p-6 sm:p-10 lg:p-12 items-center">
            {/* Left Content: Campaign Copy */}
            <div className="lg:col-span-7 space-y-5">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#DC2626] text-white text-xs font-black uppercase tracking-widest shadow-md shadow-red-600/40">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>{config.campana_etiqueta}</span>
                </span>
                <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/10 border border-white/20 text-amber-300 text-xs font-extrabold uppercase tracking-wider">
                  {config.campana_subtitulo}
                </span>
              </div>

              <div className="space-y-2">
                <h2 className="font-display text-3xl sm:text-5xl font-black tracking-tight uppercase leading-[1.04] text-white">
                  {config.campana_titulo}
                </h2>
                <div className="inline-flex flex-wrap items-center gap-3 pt-1">
                  <span className="inline-flex items-center gap-2 px-4 py-2 rounded-2xl bg-white text-gray-950 font-display font-black text-base sm:text-xl shadow-lg">
                    <span className="text-gray-400 line-through font-bold">ANTES 250 €</span>
                    <span className="text-gray-300">—</span>
                    <span className="text-[#DC2626]">AHORA 0 €</span>
                  </span>
                  <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-500/20 border border-emerald-400/40 text-emerald-300 text-xs font-extrabold">
                    <Tag className="w-3.5 h-3.5" />
                    <span>Ahorro directo de 250 € en matrícula</span>
                  </span>
                </div>
              </div>

              <div className="space-y-1.5">
                <p className="text-sm sm:text-base font-extrabold text-amber-300 flex items-center gap-2">
                  <Flame className="w-4 h-4 text-amber-400 shrink-0" />
                  <span>{config.campana_texto_urgencia}</span>
                </p>
                <p className="text-sm sm:text-base text-gray-300 leading-relaxed max-w-2xl">
                  {config.campana_descripcion}. La gratuidad corresponde exclusivamente al importe de la matrícula (0 €), no al precio completo de la formación.
                </p>
              </div>

              {/* CTA Row */}
              <div className="pt-2 flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5">
                <a
                  href="#especialidades"
                  onClick={handleGoToOpenCourses}
                  id="btn-campaign-reserve-hero"
                  className="group inline-flex items-center justify-center gap-2.5 px-7 py-4 rounded-2xl bg-gradient-to-r from-[#DC2626] to-[#B91C1C] hover:from-red-500 hover:to-red-700 text-white font-black text-sm sm:text-base shadow-[0_14px_34px_-8px_rgba(220,38,38,0.65)] transition-all duration-300 hover:-translate-y-0.5 active:scale-[0.98] cursor-pointer"
                >
                  <span>{config.campana_texto_boton}</span>
                  <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </a>

                <button
                  type="button"
                  onClick={() => setShowConditions((v) => !v)}
                  className="inline-flex items-center justify-center gap-1.5 px-4 py-3 rounded-2xl bg-white/5 hover:bg-white/10 border border-white/15 text-gray-300 hover:text-white text-xs font-bold transition-colors cursor-pointer"
                >
                  <Info className="w-4 h-4 text-red-400" />
                  <span>{showConditions ? 'Ocultar condiciones' : 'Ver condiciones de la promoción'}</span>
                </button>
              </div>

              {showConditions && (
                <div className="p-4 rounded-2xl bg-black/45 border border-white/15 text-xs text-gray-300 leading-relaxed">
                  <strong className="text-white block mb-1">Condiciones oficiales de la campaña:</strong>
                  {config.campana_condiciones}
                </div>
              )}
            </div>

            {/* Right Live DB Panel: Real Remaining Seats per Course */}
            <div className="lg:col-span-5 bg-white/5 backdrop-blur-md rounded-3xl border border-white/15 p-5 sm:p-6 space-y-4">
              <div className="flex items-center justify-between gap-2 border-b border-white/10 pb-3">
                <div>
                  <span className="text-[10px] font-extrabold uppercase tracking-widest text-red-400 block">
                    Disponibilidad real en directo
                  </span>
                  <h3 className="font-display font-bold text-base text-white">
                    Grados y Certificados con Matrícula Abierta
                  </h3>
                </div>
                <span className="px-2.5 py-1 rounded-xl bg-emerald-500/20 border border-emerald-400/30 text-emerald-300 font-mono text-xs font-black shrink-0">
                  {config.cursos_en_promocion_count || 0} activos
                </span>
              </div>

              <div className="space-y-2.5 max-h-[245px] overflow-y-auto pr-1">
                {(config.cursos_destacados || []).slice(0, 6).map((c) => {
                  const pct =
                    c.plazas_promocionales_max > 0
                      ? Math.round(
                          ((c.plazas_promocionales_max - c.plazas_promocionales_disponibles) /
                            c.plazas_promocionales_max) *
                            100
                        )
                      : 0;
                  return (
                    <a
                      key={c.id}
                      href="#especialidades"
                      onClick={handleGoToOpenCourses}
                      className="block p-3 rounded-2xl bg-black/40 hover:bg-black/60 border border-white/10 hover:border-red-500/50 transition-all space-y-1.5"
                    >
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="font-mono font-extrabold text-red-400 shrink-0">{c.codigo}</span>
                        <span className="text-white font-bold truncate flex-1">{c.nombre}</span>
                        <span
                          className={`font-extrabold text-[11px] shrink-0 ${
                            c.plazas_promocionales_disponibles <= 3 ? 'text-amber-300' : 'text-emerald-300'
                          }`}
                        >
                          {c.mensaje_disponibilidad}
                        </span>
                      </div>
                      <div className="w-full h-1.5 rounded-full bg-white/10 overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all duration-500 ${
                            c.plazas_promocionales_disponibles <= 3 ? 'bg-amber-400' : 'bg-[#DC2626]'
                          }`}
                          style={{ width: `${Math.max(8, pct)}%` }}
                        />
                      </div>
                    </a>
                  );
                })}
              </div>

              <div className="pt-2 border-t border-white/10 flex items-center justify-between text-[11px] text-gray-400">
                <span className="flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Contador real sincronizado con base de datos</span>
                </span>
                <span className="font-bold text-white">0 € matrícula</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

/**
 * Reusable real-time DB seat counter & promotional price widget for Course Cards & Course Detail Modal.
 */
export const PromoSeatCounterBadge: React.FC<{ course: Course; compact?: boolean }> = ({
  course,
  compact = false
}) => {
  const isOpen = course.estado_disponibilidad === 'ABIERTA';
  const promoAvailable = Boolean(course.promocion_disponible);
  const promoExhausted = Boolean(course.promocion_agotada);
  const fullCapacity = Boolean(course.aforo_completo);
  const waitlistActive = Boolean(course.lista_espera_activa);

  const habitual = course.precio_matricula_habitual ?? 250;
  const promoPrice = course.precio_matricula_promocional ?? 0;
  const maxSeats = course.plazas_promocionales_max ?? 15;
  const reservedSeats = course.plazas_promocionales_reservadas ?? 0;
  const availSeats = course.plazas_promocionales_disponibles ?? Math.max(0, maxSeats - reservedSeats);
  const pct = maxSeats > 0 ? Math.min(100, Math.round((reservedSeats / maxSeats) * 100)) : 0;

  // Case 1: Real capacity full -> Waitlist notice
  if (fullCapacity) {
    return (
      <div className="rounded-2xl p-3 bg-amber-50 border border-amber-200 text-xs space-y-1.5">
        <div className="flex items-center justify-between gap-2">
          <span className="font-extrabold text-amber-900 flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5 text-amber-600" />
            <span>Aforo completo</span>
          </span>
          {waitlistActive && (
            <span className="px-2 py-0.5 rounded-full bg-amber-200/80 text-amber-950 text-[10px] font-extrabold uppercase">
              Lista de espera activa
            </span>
          )}
        </div>
        <p className="text-[11px] text-amber-800">
          Se ha completado el aforo real de esta convocatoria. Puedes apuntarte en lista de espera prioritaria.
        </p>
      </div>
    );
  }

  // Case 2: Active promotional opening seats available
  if (isOpen && promoAvailable) {
    const isUrgent = availSeats <= 3;
    return (
      <div
        className={`rounded-2xl border ${
          isUrgent ? 'bg-red-50/90 border-red-300' : 'bg-emerald-50/70 border-emerald-200'
        } ${compact ? 'p-3' : 'p-4'} space-y-2`}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <span className="px-2 py-0.5 rounded-md bg-[#DC2626] text-white text-[10px] font-black uppercase tracking-wider">
              Matrícula gratis
            </span>
            <span className="text-[11px] text-gray-400 line-through font-bold">
              {habitual.toFixed(0)} €
            </span>
            <span className="text-sm font-black text-emerald-700">
              {promoPrice.toFixed(0)} €
            </span>
          </div>

          <span
            className={`text-[11px] font-extrabold flex items-center gap-1 ${
              isUrgent ? 'text-[#DC2626]' : 'text-emerald-800'
            }`}
          >
            {isUrgent ? <Flame className="w-3.5 h-3.5" /> : <CheckCircle2 className="w-3.5 h-3.5" />}
            <span>{course.mensaje_disponibilidad || `${availSeats} plazas disponibles`}</span>
          </span>
        </div>

        {/* Real Progress Bar */}
        <div className="space-y-1">
          <div className="w-full h-2 rounded-full bg-white border border-gray-200/80 overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-500 ${
                isUrgent ? 'bg-[#DC2626]' : 'bg-emerald-600'
              }`}
              style={{ width: `${Math.max(6, pct)}%` }}
            />
          </div>
          <div className="flex items-center justify-between text-[10px] font-semibold text-gray-600">
            <span>
              {reservedSeats} de {maxSeats} plazas promocionales reservadas
            </span>
            <span className="font-bold text-gray-800">Ahorras {(habitual - promoPrice).toFixed(0)} €</span>
          </div>
        </div>
      </div>
    );
  }

  // Case 3: Promotion exhausted, but ordinary seats still open at habitual fee (250 €)
  if (isOpen && promoExhausted) {
    const aforoDisp = course.plazas_aforo_disponibles ?? 0;
    return (
      <div className="rounded-2xl p-3 bg-gray-100 border border-gray-200 text-xs space-y-1">
        <div className="flex items-center justify-between gap-2">
          <span className="px-2 py-0.5 rounded-md bg-gray-800 text-white text-[10px] font-extrabold uppercase">
            Promoción agotada
          </span>
          <span className="font-extrabold text-gray-900">
            Matrícula habitual: {habitual.toFixed(0)} €
          </span>
        </div>
        <p className="text-[11px] text-gray-600">
          Las {maxSeats} plazas promocionales se han completado. Quedan <strong>{aforoDisp} plazas ordinarias</strong> disponibles.
        </p>
      </div>
    );
  }

  return null;
};
