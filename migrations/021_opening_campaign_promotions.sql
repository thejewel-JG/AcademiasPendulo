-- ============================================================================
-- MIGRATION 021: CAMPAÑA ESPECIAL DE APERTURA DE MATRÍCULAS Y PROMOCIONES
-- ============================================================================
-- Reutiliza las tablas existentes:
--   1. especialidades (configuración promocional y control atómico de plazas por curso)
--   2. inscription_requests (snapshot inmutable de precios de matrícula, estado promocional y lista de espera)
--   3. configuracion_bancaria (configuración global editable de banners y textos de campaña)
-- ============================================================================

-- 1. Parámetros promocionales y de aforo por curso y convocatoria en `especialidades`
ALTER TABLE especialidades
  ADD COLUMN precio_matricula_habitual DECIMAL(10,2) NOT NULL DEFAULT 250.00,
  ADD COLUMN precio_matricula_promocional DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  ADD COLUMN promocion_activa TINYINT(1) NOT NULL DEFAULT 0,
  ADD COLUMN promocion_nombre VARCHAR(150) DEFAULT 'Oferta Especial de Apertura — Matrícula Gratis',
  ADD COLUMN plazas_promocionales_max INT NOT NULL DEFAULT 15,
  ADD COLUMN plazas_promocionales_reservadas INT NOT NULL DEFAULT 0,
  ADD COLUMN plazas_promocionales_confirmadas INT NOT NULL DEFAULT 0,
  ADD COLUMN aforo_maximo_real INT NOT NULL DEFAULT 25,
  ADD COLUMN plazas_ocupadas_total INT NOT NULL DEFAULT 0,
  ADD COLUMN lista_espera_activa TINYINT(1) NOT NULL DEFAULT 0,
  ADD COLUMN promocion_fecha_inicio DATETIME DEFAULT NULL,
  ADD COLUMN promocion_fecha_fin DATETIME DEFAULT NULL,
  ADD COLUMN convocatoria_actual VARCHAR(120) NOT NULL DEFAULT 'Convocatoria 2026',
  ADD COLUMN aplazame_habilitado TINYINT(1) NOT NULL DEFAULT 0;

-- 2. Snapshot inmutable de matrícula promocional y control de plazas en `inscription_requests`
ALTER TABLE inscription_requests
  ADD COLUMN es_promocion_apertura TINYINT(1) NOT NULL DEFAULT 0,
  ADD COLUMN promocion_nombre_snapshot VARCHAR(150) DEFAULT NULL,
  ADD COLUMN precio_matricula_habitual_snapshot DECIMAL(10,2) NOT NULL DEFAULT 250.00,
  ADD COLUMN descuento_matricula_snapshot DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  ADD COLUMN precio_matricula_aplicado DECIMAL(10,2) NOT NULL DEFAULT 250.00,
  ADD COLUMN plaza_promocional_ocupada TINYINT(1) NOT NULL DEFAULT 0,
  ADD COLUMN plaza_promocional_confirmada TINYINT(1) NOT NULL DEFAULT 0,
  ADD COLUMN plaza_aforo_ocupada TINYINT(1) NOT NULL DEFAULT 0,
  ADD COLUMN es_lista_espera TINYINT(1) NOT NULL DEFAULT 0,
  ADD COLUMN financiacion_aplazame_solicitada TINYINT(1) NOT NULL DEFAULT 0,
  ADD COLUMN plaza_liberada_en DATETIME DEFAULT NULL,
  ADD COLUMN plaza_liberada_por VARCHAR(100) DEFAULT NULL;

-- 3. Configuración global editable de banners y textos de campaña en `configuracion_bancaria`
ALTER TABLE configuracion_bancaria
  ADD COLUMN campana_activa TINYINT(1) NOT NULL DEFAULT 1,
  ADD COLUMN campana_barra_superior VARCHAR(255) DEFAULT '¡ABRIMOS MATRÍCULAS! Oferta Especial de Apertura: Matrícula GRATIS (Antes 250 € — Ahora 0 €) · Solo 15 plazas por curso',
  ADD COLUMN campana_etiqueta VARCHAR(120) DEFAULT '¡ABRIMOS MATRÍCULAS!',
  ADD COLUMN campana_subtitulo VARCHAR(160) DEFAULT 'OFERTA ESPECIAL DE APERTURA',
  ADD COLUMN campana_titulo VARCHAR(160) DEFAULT 'MATRÍCULA GRATIS',
  ADD COLUMN campana_texto_precio VARCHAR(160) DEFAULT 'ANTES 250 € — AHORA 0 €',
  ADD COLUMN campana_texto_urgencia VARCHAR(200) DEFAULT '¡Date prisa! Solo 15 plazas por curso',
  ADD COLUMN campana_descripcion VARCHAR(255) DEFAULT 'Matricúlate en un grado y nuestro equipo se pondrá en contacto contigo',
  ADD COLUMN campana_texto_boton VARCHAR(100) DEFAULT 'Reservar mi plaza gratis',
  ADD COLUMN campana_condiciones TEXT DEFAULT NULL,
  ADD COLUMN campana_fecha_inicio DATETIME DEFAULT NULL,
  ADD COLUMN campana_fecha_fin DATETIME DEFAULT NULL,
  ADD COLUMN campana_actualizado_por VARCHAR(100) DEFAULT NULL,
  ADD COLUMN campana_actualizado_en DATETIME DEFAULT NULL;

-- 4. Abrir matrículas y activar la campaña de apertura en TODAS las 33 especialidades publicadas
UPDATE especialidades
SET
  estado_disponibilidad = 'ABIERTA',
  promocion_activa = 1,
  promocion_nombre = 'Oferta Especial de Apertura — Matrícula Gratis',
  precio_matricula_habitual = 250.00,
  precio_matricula_promocional = 0.00,
  plazas_promocionales_max = 15,
  aforo_maximo_real = COALESCE(NULLIF(plazas_maximas, 0), 25),
  plazas_maximas = COALESCE(NULLIF(plazas_maximas, 0), 25),
  plazas_disponibles = GREATEST(0, COALESCE(NULLIF(plazas_maximas, 0), 25) - plazas_ocupadas_total),
  lista_espera_activa = 0
WHERE estado_publicacion = 'PUBLICADO';

-- 5. Inicializar configuración global de la campaña en `configuracion_bancaria`
UPDATE configuracion_bancaria
SET
  campana_activa = 1,
  campana_barra_superior = COALESCE(campana_barra_superior, '¡ABRIMOS MATRÍCULAS! Oferta Especial de Apertura: Matrícula GRATIS (Antes 250 € — Ahora 0 €) · Solo 15 plazas por curso'),
  campana_etiqueta = COALESCE(campana_etiqueta, '¡ABRIMOS MATRÍCULAS!'),
  campana_subtitulo = COALESCE(campana_subtitulo, 'OFERTA ESPECIAL DE APERTURA'),
  campana_titulo = COALESCE(campana_titulo, 'MATRÍCULA GRATIS'),
  campana_texto_precio = COALESCE(campana_texto_precio, 'ANTES 250 € — AHORA 0 €'),
  campana_texto_urgencia = COALESCE(campana_texto_urgencia, '¡Date prisa! Solo 15 plazas por curso'),
  campana_descripcion = COALESCE(campana_descripcion, 'Matricúlate en un grado y nuestro equipo se pondrá en contacto contigo'),
  campana_texto_boton = COALESCE(campana_texto_boton, 'Reservar mi plaza gratis'),
  campana_condiciones = COALESCE(
    campana_condiciones,
    'Promoción de apertura aplicable exclusivamente al importe de la matrícula (habitualmente 250 €, ahora 0 €), no al precio completo de la formación. Límite de 15 plazas promocionales independientes por curso y convocatoria. La reserva no activa automáticamente el campus virtual: Administración verificará los requisitos de acceso y contactará con el solicitante para formalizar la matrícula definitiva.'
  ),
  campana_actualizado_por = COALESCE(campana_actualizado_por, 'SYSTEM_MIGRATION_021'),
  campana_actualizado_en = COALESCE(campana_actualizado_en, NOW())
WHERE id = 1;
