export interface Module {
  code: string;
  name: string;
  hours: number;
}

export interface CourseCommercialConfig {
  precio_base?: number | null;
  moneda?: string;
  tipo_iva?: 'EXENTO' | 'GENERAL_21' | 'REDUCIDO_10' | 'SUPERREDUCIDO_4' | string;
  porcentaje_iva?: number | string;
  importe_iva?: number | null;
  precio_final?: number | null;
  estado_precio?: 'SIN_CONFIGURAR' | 'CONFIGURADO';
  tipo_inscripcion?: 'COMPRA_DIRECTA' | 'SOLICITUD_APROBACION';
  plazas_maximas?: number | null;
  plazas_disponibles?: number | null;
  estado_disponibilidad?: 'ABIERTA' | 'CERRADA' | 'SUSPENDIDA_TEMPORALMENTE' | 'COMPLETA';
  fecha_apertura_inscripcion?: string | null;
  fecha_cierre_inscripcion?: string | null;
  estado_publicacion?: 'BORRADOR' | 'PUBLICADO' | 'NO_DISPONIBLE' | 'ARCHIVADO';
  orden_visualizacion?: number;
  modificado_por_admin?: string | null;
  slug?: string;
  meta_title?: string;
  meta_description?: string;
  alt_text?: string;
  og_image?: string;
  indexable?: number | boolean;
  // Opening Campaign & Seat Control (Migration 021)
  precio_matricula_habitual?: number;
  precio_matricula_promocional?: number;
  promocion_activa?: boolean;
  promocion_nombre?: string;
  plazas_promocionales_max?: number;
  plazas_promocionales_reservadas?: number;
  plazas_promocionales_confirmadas?: number;
  plazas_promocionales_disponibles?: number;
  aforo_maximo_real?: number;
  plazas_ocupadas_total?: number;
  plazas_aforo_disponibles?: number;
  lista_espera_activa?: boolean;
  promocion_fecha_inicio?: string | null;
  promocion_fecha_fin?: string | null;
  convocatoria_actual?: string;
  aplazame_habilitado?: boolean;
  promocion_disponible?: boolean;
  promocion_agotada?: boolean;
  aforo_completo?: boolean;
  precio_matricula_vigente?: number;
  ahorro_matricula?: number;
  porcentaje_ocupacion_promo?: number;
  porcentaje_ocupacion_aforo?: number;
  mensaje_disponibilidad?: string;
}

export interface CampaignGlobalConfig {
  campana_activa: boolean;
  campana_vigente: boolean;
  campana_barra_superior: string;
  campana_etiqueta: string;
  campana_subtitulo: string;
  campana_titulo: string;
  campana_texto_precio: string;
  campana_texto_urgencia: string;
  campana_descripcion: string;
  campana_texto_boton: string;
  campana_condiciones: string;
  campana_fecha_inicio?: string | null;
  campana_fecha_fin?: string | null;
  tiene_cursos_en_promocion?: boolean;
  cursos_en_promocion_count?: number;
  plazas_promocionales_disponibles_total?: number;
  plazas_promocionales_max_total?: number;
  plazas_promocionales_reservadas_total?: number;
  cursos_destacados?: Array<{
    id: string;
    codigo: string;
    nombre: string;
    plazas_promocionales_disponibles: number;
    plazas_promocionales_max: number;
    mensaje_disponibilidad: string;
  }>;
}

export interface Course extends CourseCommercialConfig {
  id: string;
  code: string; // e.g. TMVG0209
  title: string;
  categoryId: string;
  categoryName: string;
  level: string;
  totalHours: number;
  practiceHours: number;
  modality: string;
  schedule: string;
  nextCall: string;
  placesLeft: number;
  isSubsidized?: boolean;
  shortDescription: string;
  fullDescription: string;
  requirements: string[];
  jobOutlets: string[];
  modules: Module[];
  equipmentHighlights: string[];
  imageUrl: string;
  targetAudience: string;
}

export interface SpecialtyCategory {
  id: string;
  name: string;
  shortName: string;
  slug: string;
  iconName: string;
  badge: string;
  description: string;
  image: string;
  coursesCount: number;
}

export interface Testimonial {
  id: string;
  name: string;
  age?: number;
  role: string;
  courseTaken: string;
  companyHired: string;
  location: string;
  text: string;
  rating: number;
  avatarUrl: string;
  year: string;
}

export interface CenterInfo {
  name: string;
  logoUrl?: string;
  officialCode: string;
  address: string;
  postalCode: string;
  city: string;
  province: string;
  phone: string;
  phoneAlt: string;
  email: string;
  hours: string;
  googleMapsUrl: string;
}
