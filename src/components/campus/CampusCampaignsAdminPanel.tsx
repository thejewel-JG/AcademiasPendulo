import React, { useState, useEffect, useCallback } from 'react';
import {
  Sparkles,
  CheckCircle2,
  XCircle,
  RefreshCw,
  Save,
  Zap,
  Users,
  BarChart3,
  Clock,
  AlertTriangle,
  Unlock,
  ArrowUpCircle,
  Megaphone,
  SlidersHorizontal,
  ListChecks,
  CheckSquare,
  Square,
  Calendar,
  CreditCard
} from 'lucide-react';
import { CampaignGlobalConfig } from '../../types';

interface AdminCampaignStats {
  total_solicitudes: number;
  matriculas_promocionales_reservadas: number;
  matriculas_confirmadas: number;
  plazas_promocionales_disponibles_total: number;
  plazas_promocionales_max_total: number;
  solicitudes_pendientes_contacto: number;
  solicitudes_rechazadas: number;
  cursos_promocion_agotada: number;
  total_lista_espera: number;
  porcentaje_ocupacion: number;
}

interface AdminCampaignCourse {
  id: string;
  codigo: string;
  nombre: string;
  nivel: string;
  es_grado_c: boolean;
  estado_disponibilidad: 'ABIERTA' | 'CERRADA' | 'SUSPENDIDA_TEMPORALMENTE' | 'COMPLETA';
  promocion_activa: boolean;
  promocion_disponible: boolean;
  promocion_agotada: boolean;
  aforo_completo: boolean;
  precio_matricula_habitual: number;
  precio_matricula_promocional: number;
  plazas_promocionales_max: number;
  plazas_promocionales_reservadas: number;
  plazas_promocionales_confirmadas: number;
  plazas_promocionales_disponibles: number;
  aforo_maximo_real: number;
  plazas_ocupadas_total: number;
  plazas_aforo_disponibles: number;
  lista_espera_activa: boolean;
  promocion_fecha_inicio: string | null;
  promocion_fecha_fin: string | null;
  convocatoria_actual: string;
  aplazame_habilitado: boolean;
  porcentaje_ocupacion_promo: number;
  porcentaje_ocupacion_aforo: number;
  mensaje_disponibilidad: string;
  solicitudes_total: number;
  solicitudes_pendientes: number;
  solicitudes_rechazadas: number;
  lista_espera_count: number;
}

interface AdminCampaignRequest {
  id: number;
  request_number: string;
  course_id: string;
  course_code: string;
  course_name: string;
  edition: string;
  first_name: string;
  last_name_1: string;
  last_name_2: string | null;
  dni_nie: string;
  phone: string;
  email: string;
  es_promocion_apertura: number;
  precio_matricula_habitual_snapshot: number;
  descuento_matricula_snapshot: number;
  precio_matricula_aplicado: number;
  plaza_promocional_ocupada: number;
  plaza_promocional_confirmada: number;
  plaza_aforo_ocupada: number;
  es_lista_espera: number;
  financiacion_aplazame_solicitada: number;
  estado_solicitud: string;
  estado_matricula: string;
  status: string;
  created_at: string;
}

function toDatetimeLocalValue(val: string | null | undefined): string {
  if (!val) return '';
  const d = new Date(val);
  if (Number.isNaN(d.getTime())) return '';
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export const CampusCampaignsAdminPanel: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'cursos' | 'solicitudes' | 'espera' | 'banners'>('cursos');
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const [stats, setStats] = useState<AdminCampaignStats | null>(null);
  const [courses, setCourses] = useState<AdminCampaignCourse[]>([]);
  const [requests, setRequests] = useState<AdminCampaignRequest[]>([]);
  const [globalConfig, setGlobalConfig] = useState<CampaignGlobalConfig | null>(null);

  // Bulk activation state
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [bulkHabitual, setBulkHabitual] = useState<number>(250);
  const [bulkPromo, setBulkPromo] = useState<number>(0);
  const [bulkLimit, setBulkLimit] = useState<number>(15);
  const [bulkAforo, setBulkAforo] = useState<number>(25);
  const [bulkStart, setBulkStart] = useState<string>('');
  const [bulkEnd, setBulkEnd] = useState<string>('');
  const [courseFilter, setCourseFilter] = useState<'all' | 'grado_c' | 'promo_active' | 'exhausted'>('all');

  // Inline course edits map
  const [courseEdits, setCourseEdits] = useState<Record<string, Partial<AdminCampaignCourse>>>({});

  const fetchOverview = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/campaigns/overview', { credentials: 'include' });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Error al cargar campañas');
      setStats(data.stats);
      setCourses(data.courses || []);
      setRequests(data.requests || []);
      setGlobalConfig(data.globalConfig || null);
      setCourseEdits({});
    } catch (err: any) {
      setFeedback({ type: 'err', text: err.message || 'No se pudo cargar el panel de campañas.' });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchOverview();
  }, [fetchOverview]);

  const showToast = (type: 'ok' | 'err', text: string) => {
    setFeedback({ type, text });
    setTimeout(() => setFeedback(null), 5000);
  };

  const getDraft = (c: AdminCampaignCourse): AdminCampaignCourse => {
    return { ...c, ...(courseEdits[c.id] || {}) };
  };

  const updateDraftField = (courseId: string, field: keyof AdminCampaignCourse, value: any) => {
    setCourseEdits((prev) => ({
      ...prev,
      [courseId]: { ...(prev[courseId] || {}), [field]: value }
    }));
  };

  const handleSaveCourse = async (course: AdminCampaignCourse) => {
    const draft = getDraft(course);
    setSavingId(course.id);
    try {
      const res = await fetch(`/api/admin/campaigns/course/${course.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          promocion_activa: draft.promocion_activa,
          precio_matricula_habitual: draft.precio_matricula_habitual,
          precio_matricula_promocional: draft.precio_matricula_promocional,
          plazas_promocionales_max: draft.plazas_promocionales_max,
          aforo_maximo_real: draft.aforo_maximo_real,
          estado_disponibilidad: draft.estado_disponibilidad,
          lista_espera_activa: draft.lista_espera_activa,
          promocion_fecha_inicio: draft.promocion_fecha_inicio || null,
          promocion_fecha_fin: draft.promocion_fecha_fin || null,
          convocatoria_actual: draft.convocatoria_actual,
          aplazame_habilitado: draft.aplazame_habilitado
        })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'No se pudo guardar el curso.');
      showToast('ok', `Configuración de campaña actualizada para ${course.codigo}.`);
      await fetchOverview();
    } catch (err: any) {
      showToast('err', err.message);
    } finally {
      setSavingId(null);
    }
  };

  const handleBulkActivate = async () => {
    if (selectedIds.length === 0) {
      showToast('err', 'Selecciona al menos un curso en la tabla para activar la campaña.');
      return;
    }
    setSavingId('BULK');
    try {
      const res = await fetch('/api/admin/campaigns/bulk-activate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          courseIds: selectedIds,
          precio_matricula_habitual: bulkHabitual,
          precio_matricula_promocional: bulkPromo,
          plazas_promocionales_max: bulkLimit,
          aforo_maximo_real: bulkAforo,
          promocion_fecha_inicio: bulkStart || null,
          promocion_fecha_fin: bulkEnd || null,
          open_enrollment: true
        })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Error al activar la campaña masivamente.');
      showToast('ok', data.message);
      setSelectedIds([]);
      await fetchOverview();
    } catch (err: any) {
      showToast('err', err.message);
    } finally {
      setSavingId(null);
    }
  };

  const handleSaveGlobalConfig = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!globalConfig) return;
    setSavingId('GLOBAL');
    try {
      const res = await fetch('/api/admin/campaigns/global-config', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(globalConfig)
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Error al guardar los textos del banner.');
      showToast('ok', 'Banners y textos promocionales actualizados correctamente.');
      await fetchOverview();
    } catch (err: any) {
      showToast('err', err.message);
    } finally {
      setSavingId(null);
    }
  };

  const handleConfirmRequest = async (reqId: number) => {
    setSavingId(`req-${reqId}`);
    try {
      const res = await fetch(`/api/admin/campaigns/requests/${reqId}/confirm`, {
        method: 'POST',
        credentials: 'include'
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Error al confirmar reserva.');
      showToast('ok', data.message);
      await fetchOverview();
    } catch (err: any) {
      showToast('err', err.message);
    } finally {
      setSavingId(null);
    }
  };

  const handleReleaseSeat = async (reqId: number, requestNumber: string) => {
    if (!window.confirm(`¿Liberar la plaza de la solicitud ${requestNumber} y cancelarla? La plaza quedará disponible de inmediato.`)) {
      return;
    }
    setSavingId(`req-${reqId}`);
    try {
      const res = await fetch(`/api/admin/campaigns/requests/${reqId}/release`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          reason: 'Liberación manual de plaza desde Campañas y Promociones',
          cancelRequest: true
        })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Error al liberar plaza.');
      showToast('ok', data.message);
      await fetchOverview();
    } catch (err: any) {
      showToast('err', err.message);
    } finally {
      setSavingId(null);
    }
  };

  const handleRejectRequest = async (reqId: number) => {
    const motivo = window.prompt('Indica el motivo del rechazo (la plaza reservada se liberará automáticamente):');
    if (!motivo || !motivo.trim()) return;
    setSavingId(`req-${reqId}`);
    try {
      const res = await fetch(`/api/admin/inscriptions/${reqId}/reject`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ reason: motivo.trim() })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Error al rechazar la solicitud.');
      showToast('ok', 'Solicitud rechazada y plaza liberada automáticamente.');
      await fetchOverview();
    } catch (err: any) {
      showToast('err', err.message);
    } finally {
      setSavingId(null);
    }
  };

  const handlePromoteWaitlist = async (reqId: number) => {
    setSavingId(`req-${reqId}`);
    try {
      const res = await fetch(`/api/admin/campaigns/requests/${reqId}/promote-waitlist`, {
        method: 'POST',
        credentials: 'include'
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'No se pudo promover de la lista de espera.');
      showToast('ok', data.message);
      await fetchOverview();
    } catch (err: any) {
      showToast('err', err.message);
    } finally {
      setSavingId(null);
    }
  };

  const filteredCourses = courses.filter((c) => {
    if (courseFilter === 'grado_c') return c.es_grado_c;
    if (courseFilter === 'promo_active') return c.promocion_disponible;
    if (courseFilter === 'exhausted') return c.promocion_agotada || c.aforo_completo;
    return true;
  });

  const activeRequests = requests.filter((r) => Number(r.es_lista_espera) !== 1);
  const waitlistRequests = requests.filter(
    (r) => Number(r.es_lista_espera) === 1 && !['RECHAZADA', 'CANCELADA'].includes(r.estado_solicitud)
  );

  const toggleSelectCourse = (id: string) => {
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const selectAllGradoC = () => {
    const ids = courses.filter((c) => c.es_grado_c).map((c) => c.id);
    setSelectedIds(ids);
  };

  return (
    <div className="p-4 sm:p-8 max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-zinc-800 pb-5">
        <div>
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-red-600/20 border border-red-500/40 text-red-400 text-[11px] font-extrabold uppercase tracking-wider mb-2">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Campaña de Apertura · Control Real de Plazas</span>
          </span>
          <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
            Campañas y promociones
          </h1>
          <p className="text-xs sm:text-sm text-zinc-400 mt-1">
            Gestiona la oferta de matrícula gratis (0 €), límites de plazas atómicos, aforo real, lista de espera, banners y estadísticas en tiempo real.
          </p>
        </div>

        <button
          type="button"
          onClick={fetchOverview}
          disabled={loading}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-zinc-200 text-xs font-bold cursor-pointer self-start sm:self-auto"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          <span>Actualizar datos</span>
        </button>
      </div>

      {/* Feedback Banner */}
      {feedback && (
        <div
          className={`p-4 rounded-2xl border text-xs sm:text-sm font-bold flex items-center gap-2.5 ${
            feedback.type === 'ok'
              ? 'bg-emerald-950/60 border-emerald-500/50 text-emerald-300'
              : 'bg-red-950/60 border-red-500/50 text-red-300'
          }`}
        >
          {feedback.type === 'ok' ? <CheckCircle2 className="w-4 h-4 shrink-0" /> : <AlertTriangle className="w-4 h-4 shrink-0" />}
          <span>{feedback.text}</span>
        </div>
      )}

      {/* 9. REAL-TIME KPI STATISTICS GRID */}
      {stats && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
          {[
            { label: 'Total solicitudes', value: stats.total_solicitudes, sub: 'Historial global', color: 'text-white' },
            { label: 'Promocionales reservadas', value: stats.matriculas_promocionales_reservadas, sub: `De ${stats.plazas_promocionales_max_total} plazas promo`, color: 'text-emerald-400' },
            { label: 'Matrículas confirmadas', value: stats.matriculas_confirmadas, sub: 'Confirmadas por Admin', color: 'text-sky-400' },
            { label: 'Plazas promo disponibles', value: stats.plazas_promocionales_disponibles_total, sub: 'En cursos activos', color: 'text-amber-400' },
            { label: 'Pendientes de contacto', value: stats.solicitudes_pendientes_contacto, sub: 'Por revisar Secretaría', color: 'text-red-400' },
            { label: 'Rechazadas / Canceladas', value: stats.solicitudes_rechazadas, sub: 'Con plaza liberada', color: 'text-zinc-400' },
            { label: 'Cursos promo agotada', value: stats.cursos_promocion_agotada, sub: `Lista espera: ${stats.total_lista_espera}`, color: 'text-orange-400' },
            { label: '% Ocupación aforo', value: `${stats.porcentaje_ocupacion}%`, sub: 'Sobre aforo real abierto', color: 'text-emerald-300' }
          ].map((kpi) => (
            <div
              key={kpi.label}
              className="bg-zinc-900/90 border border-zinc-800 rounded-2xl p-4 space-y-1"
            >
              <div className="text-[11px] font-bold uppercase tracking-wider text-zinc-400">
                {kpi.label}
              </div>
              <div className={`text-2xl sm:text-3xl font-black ${kpi.color}`}>{kpi.value}</div>
              <div className="text-[11px] text-zinc-500">{kpi.sub}</div>
            </div>
          ))}
        </div>
      )}

      {/* Sub-navigation Tabs */}
      <div className="flex flex-wrap items-center gap-2 border-b border-zinc-800 pb-3">
        {[
          { id: 'cursos', label: 'Cursos y Plazas Promocionales', icon: SlidersHorizontal, count: courses.length },
          { id: 'solicitudes', label: 'Solicitudes Recibidas', icon: ListChecks, count: activeRequests.length },
          { id: 'espera', label: 'Lista de Espera', icon: Clock, count: waitlistRequests.length },
          { id: 'banners', label: 'Textos y Banners Promocionales', icon: Megaphone, count: null }
        ].map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id as any)}
              className={`px-4 py-2.5 rounded-xl text-xs font-extrabold flex items-center gap-2 transition-all cursor-pointer ${
                active
                  ? 'bg-red-600 text-white shadow-md'
                  : 'bg-zinc-900 text-zinc-300 hover:text-white border border-zinc-800'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
              {tab.count !== null && (
                <span className={`px-1.5 py-0.5 rounded-md text-[10px] font-mono ${active ? 'bg-black/25' : 'bg-zinc-800'}`}>
                  {tab.count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* TAB 1: CURSOS Y ACTIVACIÓN MASIVA */}
      {activeTab === 'cursos' && (
        <div className="space-y-6">
          {/* Bulk Activation Card */}
          <div className="bg-zinc-900/90 border border-red-500/30 rounded-3xl p-5 sm:p-6 space-y-4">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-extrabold text-white flex items-center gap-2">
                  <Zap className="w-4 h-4 text-amber-400" />
                  <span>Activación masiva de la campaña de apertura</span>
                </h2>
                <p className="text-xs text-zinc-400 mt-0.5">
                  Selecciona los cursos participantes abajo y activa simultáneamente la matrícula abierta y la oferta promocional.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={selectAllGradoC}
                  className="px-3 py-1.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-xs font-bold cursor-pointer"
                >
                  Seleccionar 5 Grados C Oficiales
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedIds(courses.map((c) => c.id))}
                  className="px-3 py-1.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-xs font-bold cursor-pointer"
                >
                  Seleccionar todos ({courses.length})
                </button>
                {selectedIds.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setSelectedIds([])}
                    className="px-3 py-1.5 rounded-xl bg-zinc-800 text-red-400 text-xs font-bold cursor-pointer"
                  >
                    Limpiar ({selectedIds.length})
                  </button>
                )}
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-6 gap-3 items-end">
              <div>
                <label className="text-[11px] font-bold text-zinc-400 block mb-1">Matrícula habitual (€)</label>
                <input
                  type="number"
                  min={0}
                  value={bulkHabitual}
                  onChange={(e) => setBulkHabitual(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-xl bg-zinc-950 border border-zinc-700 text-white text-xs font-bold"
                />
              </div>
              <div>
                <label className="text-[11px] font-bold text-zinc-400 block mb-1">Matrícula promo (€)</label>
                <input
                  type="number"
                  min={0}
                  value={bulkPromo}
                  onChange={(e) => setBulkPromo(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-xl bg-zinc-950 border border-zinc-700 text-emerald-400 text-xs font-bold"
                />
              </div>
              <div>
                <label className="text-[11px] font-bold text-zinc-400 block mb-1">Límite plazas promo</label>
                <input
                  type="number"
                  min={1}
                  value={bulkLimit}
                  onChange={(e) => setBulkLimit(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-xl bg-zinc-950 border border-zinc-700 text-white text-xs font-bold"
                />
              </div>
              <div>
                <label className="text-[11px] font-bold text-zinc-400 block mb-1">Aforo máximo real</label>
                <input
                  type="number"
                  min={1}
                  value={bulkAforo}
                  onChange={(e) => setBulkAforo(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-xl bg-zinc-950 border border-zinc-700 text-white text-xs font-bold"
                />
              </div>
              <div>
                <label className="text-[11px] font-bold text-zinc-400 block mb-1">Inicio (opcional)</label>
                <input
                  type="datetime-local"
                  value={bulkStart}
                  onChange={(e) => setBulkStart(e.target.value)}
                  className="w-full px-2.5 py-2 rounded-xl bg-zinc-950 border border-zinc-700 text-white text-[11px]"
                />
              </div>
              <div>
                <label className="text-[11px] font-bold text-zinc-400 block mb-1">Fin (opcional)</label>
                <input
                  type="datetime-local"
                  value={bulkEnd}
                  onChange={(e) => setBulkEnd(e.target.value)}
                  className="w-full px-2.5 py-2 rounded-xl bg-zinc-950 border border-zinc-700 text-white text-[11px]"
                />
              </div>
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={handleBulkActivate}
                disabled={savingId === 'BULK' || selectedIds.length === 0}
                className="px-5 py-3 rounded-xl bg-red-600 hover:bg-red-500 disabled:opacity-40 text-white font-extrabold text-xs sm:text-sm flex items-center gap-2 cursor-pointer shadow-lg"
              >
                <Zap className="w-4 h-4" />
                <span>
                  {savingId === 'BULK'
                    ? 'Activando...'
                    : `Activar Campaña de Apertura en ${selectedIds.length} cursos seleccionados`}
                </span>
              </button>
            </div>
          </div>

          {/* Filter Pills */}
          <div className="flex flex-wrap items-center gap-2">
            {[
              { id: 'all', label: `Todos (${courses.length})` },
              { id: 'grado_c', label: 'Solo 5 Grados C Oficiales' },
              { id: 'promo_active', label: 'Con Promoción Activa' },
              { id: 'exhausted', label: 'Promo Agotada / Aforo Completo' }
            ].map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setCourseFilter(f.id as any)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer ${
                  courseFilter === f.id
                    ? 'bg-white text-zinc-950'
                    : 'bg-zinc-900 text-zinc-400 border border-zinc-800 hover:text-white'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

          {/* Course Rows */}
          <div className="space-y-3">
            {filteredCourses.map((course) => {
              const draft = getDraft(course);
              const isSelected = selectedIds.includes(course.id);
              const isDirty = Boolean(courseEdits[course.id]);

              return (
                <div
                  key={course.id}
                  className={`rounded-2xl border p-4 sm:p-5 bg-zinc-900/80 space-y-4 transition-all ${
                    isSelected ? 'border-red-500 ring-1 ring-red-500/30' : 'border-zinc-800'
                  }`}
                >
                  <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                    <div className="flex items-start gap-3">
                      <button
                        type="button"
                        onClick={() => toggleSelectCourse(course.id)}
                        className="mt-0.5 text-zinc-400 hover:text-red-400 cursor-pointer"
                        title="Seleccionar curso"
                      >
                        {isSelected ? <CheckSquare className="w-5 h-5 text-red-500" /> : <Square className="w-5 h-5" />}
                      </button>
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono text-xs font-extrabold px-2 py-0.5 rounded bg-zinc-800 text-red-400">
                            {course.codigo}
                          </span>
                          {course.es_grado_c && (
                            <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded bg-red-600/20 text-red-300 border border-red-500/30">
                              Grado C Oficial
                            </span>
                          )}
                          <span
                            className={`text-[10px] font-extrabold uppercase px-2 py-0.5 rounded ${
                              course.promocion_disponible
                                ? 'bg-emerald-600/20 text-emerald-300 border border-emerald-500/30'
                                : course.promocion_agotada
                                ? 'bg-amber-600/20 text-amber-300 border border-amber-500/30'
                                : 'bg-zinc-800 text-zinc-400'
                            }`}
                          >
                            {course.mensaje_disponibilidad}
                          </span>
                        </div>
                        <h3 className="font-bold text-sm text-white mt-1">{course.nombre}</h3>
                      </div>
                    </div>

                    {/* Real-time occupancy badges */}
                    <div className="flex flex-wrap items-center gap-3 text-xs">
                      <div className="px-3 py-1.5 rounded-xl bg-zinc-950 border border-zinc-800">
                        <span className="text-zinc-500 block text-[10px]">Promo Reservadas / Máx</span>
                        <strong className="text-emerald-400 font-mono">
                          {course.plazas_promocionales_reservadas} / {course.plazas_promocionales_max}
                        </strong>
                        <span className="text-zinc-500 ml-1">({course.plazas_promocionales_confirmadas} conf.)</span>
                      </div>
                      <div className="px-3 py-1.5 rounded-xl bg-zinc-950 border border-zinc-800">
                        <span className="text-zinc-500 block text-[10px]">Aforo Real Ocupado</span>
                        <strong className="text-white font-mono">
                          {course.plazas_ocupadas_total} / {course.aforo_maximo_real}
                        </strong>
                        <span className="text-zinc-400 ml-1">({course.porcentaje_ocupacion_aforo}%)</span>
                      </div>
                      <div className="px-3 py-1.5 rounded-xl bg-zinc-950 border border-zinc-800">
                        <span className="text-zinc-500 block text-[10px]">Lista Espera</span>
                        <strong className="text-amber-400 font-mono">{course.lista_espera_count}</strong>
                      </div>
                    </div>
                  </div>

                  {/* Inline Controls */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2.5 items-end pt-3 border-t border-zinc-800/80">
                    <div>
                      <label className="text-[10px] font-bold text-zinc-400 block mb-1">Estado Matrícula</label>
                      <select
                        value={draft.estado_disponibilidad}
                        onChange={(e) => updateDraftField(course.id, 'estado_disponibilidad', e.target.value)}
                        className="w-full px-2 py-1.5 rounded-lg bg-zinc-950 border border-zinc-700 text-white text-xs font-semibold"
                      >
                        <option value="ABIERTA">ABIERTA</option>
                        <option value="CERRADA">CERRADA</option>
                        <option value="COMPLETA">COMPLETA</option>
                        <option value="SUSPENDIDA_TEMPORALMENTE">PAUSADA</option>
                      </select>
                    </div>

                    <div>
                      <label className="text-[10px] font-bold text-zinc-400 block mb-1">Promoción</label>
                      <button
                        type="button"
                        onClick={() => updateDraftField(course.id, 'promocion_activa', !draft.promocion_activa)}
                        className={`w-full py-1.5 px-2 rounded-lg text-xs font-extrabold cursor-pointer border ${
                          draft.promocion_activa
                            ? 'bg-emerald-600/20 border-emerald-500/50 text-emerald-300'
                            : 'bg-zinc-950 border-zinc-700 text-zinc-400'
                        }`}
                      >
                        {draft.promocion_activa ? 'ACTIVA' : 'INACTIVA'}
                      </button>
                    </div>

                    <div>
                      <label className="text-[10px] font-bold text-zinc-400 block mb-1">Habitual (€)</label>
                      <input
                        type="number"
                        min={0}
                        value={draft.precio_matricula_habitual}
                        onChange={(e) => updateDraftField(course.id, 'precio_matricula_habitual', Number(e.target.value))}
                        className="w-full px-2 py-1.5 rounded-lg bg-zinc-950 border border-zinc-700 text-white text-xs font-mono"
                      />
                    </div>

                    <div>
                      <label className="text-[10px] font-bold text-zinc-400 block mb-1">Promo (€)</label>
                      <input
                        type="number"
                        min={0}
                        value={draft.precio_matricula_promocional}
                        onChange={(e) => updateDraftField(course.id, 'precio_matricula_promocional', Number(e.target.value))}
                        className="w-full px-2 py-1.5 rounded-lg bg-zinc-950 border border-zinc-700 text-emerald-400 text-xs font-mono"
                      />
                    </div>

                    <div>
                      <label className="text-[10px] font-bold text-zinc-400 block mb-1">Límite Promo</label>
                      <input
                        type="number"
                        min={0}
                        value={draft.plazas_promocionales_max}
                        onChange={(e) => updateDraftField(course.id, 'plazas_promocionales_max', Number(e.target.value))}
                        className="w-full px-2 py-1.5 rounded-lg bg-zinc-950 border border-zinc-700 text-white text-xs font-mono"
                      />
                    </div>

                    <div>
                      <label className="text-[10px] font-bold text-zinc-400 block mb-1">Aforo Real</label>
                      <input
                        type="number"
                        min={1}
                        value={draft.aforo_maximo_real}
                        onChange={(e) => updateDraftField(course.id, 'aforo_maximo_real', Number(e.target.value))}
                        className="w-full px-2 py-1.5 rounded-lg bg-zinc-950 border border-zinc-700 text-white text-xs font-mono"
                      />
                    </div>

                    <div>
                      <label className="text-[10px] font-bold text-zinc-400 block mb-1 flex items-center gap-1">
                        <CreditCard className="w-3 h-3 text-sky-400" />
                        <span>Aplazame</span>
                      </label>
                      <button
                        type="button"
                        onClick={() => updateDraftField(course.id, 'aplazame_habilitado', !draft.aplazame_habilitado)}
                        className={`w-full py-1.5 px-2 rounded-lg text-[11px] font-bold cursor-pointer border ${
                          draft.aplazame_habilitado
                            ? 'bg-sky-600/20 border-sky-500/50 text-sky-300'
                            : 'bg-zinc-950 border-zinc-700 text-zinc-500'
                        }`}
                      >
                        {draft.aplazame_habilitado ? 'Habilitado' : 'Preparado'}
                      </button>
                    </div>

                    <div>
                      <button
                        type="button"
                        onClick={() => handleSaveCourse(course)}
                        disabled={savingId === course.id}
                        className={`w-full py-1.5 px-3 rounded-lg text-xs font-extrabold flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
                          isDirty
                            ? 'bg-red-600 hover:bg-red-500 text-white'
                            : 'bg-zinc-800 hover:bg-zinc-700 text-zinc-200'
                        }`}
                      >
                        <Save className="w-3.5 h-3.5" />
                        <span>{savingId === course.id ? '...' : 'Guardar'}</span>
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 2: SOLICITUDES RECIBIDAS */}
      {activeTab === 'solicitudes' && (
        <div className="bg-zinc-900/90 border border-zinc-800 rounded-3xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-zinc-950 text-zinc-400 uppercase text-[10px] tracking-wider border-b border-zinc-800">
                  <th className="p-3.5">Referencia</th>
                  <th className="p-3.5">Alumno / Contacto</th>
                  <th className="p-3.5">Curso</th>
                  <th className="p-3.5">Matrícula Aplicada</th>
                  <th className="p-3.5">Estado</th>
                  <th className="p-3.5 text-right">Acciones de Plaza</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-800">
                {activeRequests.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="p-8 text-center text-zinc-500">
                      Todavía no hay solicitudes registradas.
                    </td>
                  </tr>
                ) : (
                  activeRequests.map((r) => (
                    <tr key={r.id} className="hover:bg-zinc-800/40">
                      <td className="p-3.5 font-mono font-bold text-red-400 whitespace-nowrap">
                        {r.request_number}
                        <div className="text-[10px] text-zinc-500 font-sans">
                          {new Date(r.created_at).toLocaleDateString('es-ES')}
                        </div>
                      </td>
                      <td className="p-3.5">
                        <div className="font-bold text-white">
                          {r.first_name} {r.last_name_1} {r.last_name_2 || ''}
                        </div>
                        <div className="text-[11px] text-zinc-400">
                          {r.dni_nie} · {r.phone} · {r.email}
                        </div>
                      </td>
                      <td className="p-3.5">
                        <span className="font-mono text-[10px] text-red-400 font-bold block">{r.course_code}</span>
                        <span className="text-zinc-200 font-semibold line-clamp-1">{r.course_name}</span>
                      </td>
                      <td className="p-3.5 whitespace-nowrap">
                        {Number(r.es_promocion_apertura) === 1 ? (
                          <div>
                            <span className="px-2 py-0.5 rounded bg-emerald-600/20 text-emerald-300 font-extrabold text-[11px] border border-emerald-500/30">
                              {Number(r.precio_matricula_aplicado).toFixed(2)} € (PROMO)
                            </span>
                            <span className="block text-[10px] text-zinc-500 line-through mt-0.5">
                              Antes {Number(r.precio_matricula_habitual_snapshot).toFixed(2)} €
                            </span>
                          </div>
                        ) : (
                          <span className="font-bold text-zinc-200">
                            {Number(r.precio_matricula_aplicado).toFixed(2)} € (Habitual)
                          </span>
                        )}
                      </td>
                      <td className="p-3.5 whitespace-nowrap">
                        <span className="px-2 py-0.5 rounded bg-zinc-800 text-zinc-200 font-bold text-[10px]">
                          {r.estado_solicitud}
                        </span>
                        {Number(r.plaza_promocional_confirmada) === 1 && (
                          <span className="block text-[10px] text-emerald-400 font-bold mt-1">
                            ✓ Plaza confirmada
                          </span>
                        )}
                        {Number(r.plaza_promocional_ocupada) === 1 && Number(r.plaza_promocional_confirmada) !== 1 && (
                          <span className="block text-[10px] text-amber-400 font-bold mt-1">
                            ● Plaza reservada
                          </span>
                        )}
                      </td>
                      <td className="p-3.5 text-right whitespace-nowrap space-x-1.5">
                        {!['RECHAZADA', 'CANCELADA'].includes(r.estado_solicitud) && Number(r.plaza_promocional_confirmada) !== 1 && (
                          <button
                            type="button"
                            onClick={() => handleConfirmRequest(r.id)}
                            disabled={savingId === `req-${r.id}`}
                            className="px-2.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-[11px] cursor-pointer"
                          >
                            Confirmar
                          </button>
                        )}
                        {(Number(r.plaza_promocional_ocupada) === 1 || Number(r.plaza_aforo_ocupada) === 1) && (
                          <button
                            type="button"
                            onClick={() => handleReleaseSeat(r.id, r.request_number)}
                            disabled={savingId === `req-${r.id}`}
                            className="px-2.5 py-1.5 rounded-lg bg-amber-600/20 hover:bg-amber-600/40 text-amber-300 border border-amber-500/40 font-bold text-[11px] cursor-pointer inline-flex items-center gap-1"
                          >
                            <Unlock className="w-3 h-3" />
                            <span>Liberar plaza</span>
                          </button>
                        )}
                        {!['RECHAZADA', 'CANCELADA'].includes(r.estado_solicitud) && (
                          <button
                            type="button"
                            onClick={() => handleRejectRequest(r.id)}
                            disabled={savingId === `req-${r.id}`}
                            className="px-2.5 py-1.5 rounded-lg bg-red-600/20 hover:bg-red-600/40 text-red-300 border border-red-500/40 font-bold text-[11px] cursor-pointer"
                          >
                            Rechazar
                          </button>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 3: LISTA DE ESPERA */}
      {activeTab === 'espera' && (
        <div className="bg-zinc-900/90 border border-zinc-800 rounded-3xl overflow-hidden">
          {waitlistRequests.length === 0 ? (
            <div className="p-10 text-center text-zinc-400 text-sm space-y-2">
              <Clock className="w-8 h-8 text-zinc-600 mx-auto" />
              <p className="font-bold text-white">No hay aspirantes en lista de espera actualmente</p>
              <p className="text-xs text-zinc-500">
                Cuando un curso alcanza su aforo máximo real, el sistema cierra la matrícula y activa automáticamente la lista de espera.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-zinc-800">
              {waitlistRequests.map((r) => (
                <div key={r.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-bold text-amber-400">{r.request_number}</span>
                      <span className="px-2 py-0.5 rounded bg-amber-600/20 text-amber-300 text-[10px] font-bold">
                        LISTA DE ESPERA
                      </span>
                    </div>
                    <div className="text-sm font-bold text-white mt-0.5">
                      {r.first_name} {r.last_name_1} — {r.course_code} ({r.course_name})
                    </div>
                    <div className="text-xs text-zinc-400">
                      {r.dni_nie} · {r.phone} · {r.email}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handlePromoteWaitlist(r.id)}
                      disabled={savingId === `req-${r.id}`}
                      className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-extrabold flex items-center gap-1.5 cursor-pointer"
                    >
                      <ArrowUpCircle className="w-4 h-4" />
                      <span>Asignar plaza libre</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleRejectRequest(r.id)}
                      className="px-3 py-2 rounded-xl bg-zinc-800 hover:bg-red-900/40 text-red-400 text-xs font-bold cursor-pointer"
                    >
                      Descartar
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 4: TEXTOS Y BANNERS PROMOCIONALES */}
      {activeTab === 'banners' && globalConfig && (
        <form onSubmit={handleSaveGlobalConfig} className="bg-zinc-900/90 border border-zinc-800 rounded-3xl p-6 space-y-5">
          <div className="flex items-center justify-between border-b border-zinc-800 pb-4">
            <div>
              <h2 className="text-base font-extrabold text-white">Configuración de Banners y Textos de Campaña</h2>
              <p className="text-xs text-zinc-400">
                Edita en vivo la barra superior promocional, el banner principal de portada, las condiciones legales y las fechas globales.
              </p>
            </div>
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={globalConfig.campana_activa}
                onChange={(e) => setGlobalConfig({ ...globalConfig, campana_activa: e.target.checked })}
                className="w-4 h-4 accent-red-600"
              />
              <span className="text-xs font-extrabold text-white">Campaña Global Activa</span>
            </label>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <label className="block text-xs font-bold text-zinc-400 mb-1">Barra promocional superior</label>
              <input
                type="text"
                value={globalConfig.campana_barra_superior}
                onChange={(e) => setGlobalConfig({ ...globalConfig, campana_barra_superior: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-zinc-700 text-white text-xs"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-zinc-400 mb-1">Etiqueta superior</label>
              <input
                type="text"
                value={globalConfig.campana_etiqueta}
                onChange={(e) => setGlobalConfig({ ...globalConfig, campana_etiqueta: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-zinc-700 text-white text-xs"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-zinc-400 mb-1">Subtítulo promocional</label>
              <input
                type="text"
                value={globalConfig.campana_subtitulo}
                onChange={(e) => setGlobalConfig({ ...globalConfig, campana_subtitulo: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-zinc-700 text-white text-xs"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-zinc-400 mb-1">Título principal</label>
              <input
                type="text"
                value={globalConfig.campana_titulo}
                onChange={(e) => setGlobalConfig({ ...globalConfig, campana_titulo: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-zinc-700 text-white text-xs font-bold"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-zinc-400 mb-1">Texto de precio / ahorro</label>
              <input
                type="text"
                value={globalConfig.campana_texto_precio}
                onChange={(e) => setGlobalConfig({ ...globalConfig, campana_texto_precio: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-zinc-700 text-emerald-400 text-xs font-bold"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-zinc-400 mb-1">Mensaje de urgencia</label>
              <input
                type="text"
                value={globalConfig.campana_texto_urgencia}
                onChange={(e) => setGlobalConfig({ ...globalConfig, campana_texto_urgencia: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-zinc-700 text-white text-xs"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-zinc-400 mb-1">Texto del botón principal</label>
              <input
                type="text"
                value={globalConfig.campana_texto_boton}
                onChange={(e) => setGlobalConfig({ ...globalConfig, campana_texto_boton: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-zinc-700 text-white text-xs font-bold"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-xs font-bold text-zinc-400 mb-1">Descripción de llamada a la acción</label>
              <input
                type="text"
                value={globalConfig.campana_descripcion}
                onChange={(e) => setGlobalConfig({ ...globalConfig, campana_descripcion: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-zinc-700 text-white text-xs"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-xs font-bold text-zinc-400 mb-1">Condiciones legales de la promoción</label>
              <textarea
                rows={3}
                value={globalConfig.campana_condiciones}
                onChange={(e) => setGlobalConfig({ ...globalConfig, campana_condiciones: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-zinc-700 text-white text-xs"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-zinc-400 mb-1 flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5 text-red-400" />
                <span>Fecha inicio global (opcional)</span>
              </label>
              <input
                type="datetime-local"
                value={toDatetimeLocalValue(globalConfig.campana_fecha_inicio)}
                onChange={(e) => setGlobalConfig({ ...globalConfig, campana_fecha_inicio: e.target.value || null })}
                className="w-full px-3 py-2 rounded-xl bg-zinc-950 border border-zinc-700 text-white text-xs"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-zinc-400 mb-1 flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5 text-red-400" />
                <span>Fecha fin global (opcional)</span>
              </label>
              <input
                type="datetime-local"
                value={toDatetimeLocalValue(globalConfig.campana_fecha_fin)}
                onChange={(e) => setGlobalConfig({ ...globalConfig, campana_fecha_fin: e.target.value || null })}
                className="w-full px-3 py-2 rounded-xl bg-zinc-950 border border-zinc-700 text-white text-xs"
              />
            </div>
          </div>

          <div className="flex justify-end pt-2">
            <button
              type="submit"
              disabled={savingId === 'GLOBAL'}
              className="px-6 py-3 rounded-xl bg-red-600 hover:bg-red-500 text-white font-extrabold text-xs sm:text-sm flex items-center gap-2 cursor-pointer shadow-lg"
            >
              <Save className="w-4 h-4" />
              <span>{savingId === 'GLOBAL' ? 'Guardando...' : 'Guardar textos y banners'}</span>
            </button>
          </div>
        </form>
      )}
    </div>
  );
};
