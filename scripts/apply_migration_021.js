import { query } from '../db.js';

const DEFAULT_CONDICIONES =
  'Promoción de apertura aplicable exclusivamente al importe de la matrícula (habitualmente 250 €, ahora 0 €), no al precio completo de la formación. Límite de 15 plazas promocionales independientes por curso y convocatoria. La reserva no activa automáticamente el campus virtual: Administración verificará los requisitos de acceso y contactará con el solicitante para formalizar la matrícula definitiva.';

async function addColumnsSafely(table, columns) {
  for (const col of columns) {
    try {
      await query(`ALTER TABLE ${table} ADD COLUMN ${col.name} ${col.def}`);
      console.log(`  ✓ ${table}.${col.name} added.`);
    } catch (err) {
      if (err.message && err.message.includes('Duplicate column name')) {
        console.log(`  - ${table}.${col.name} already exists.`);
      } else {
        throw err;
      }
    }
  }
}

async function run() {
  console.log('[MIGRATION 021] Starting Opening Campaign & Promotions migration...');

  await addColumnsSafely('especialidades', [
    { name: 'precio_matricula_habitual', def: 'DECIMAL(10,2) NOT NULL DEFAULT 250.00' },
    { name: 'precio_matricula_promocional', def: 'DECIMAL(10,2) NOT NULL DEFAULT 0.00' },
    { name: 'promocion_activa', def: 'TINYINT(1) NOT NULL DEFAULT 0' },
    { name: 'promocion_nombre', def: "VARCHAR(150) DEFAULT 'Oferta Especial de Apertura — Matrícula Gratis'" },
    { name: 'plazas_promocionales_max', def: 'INT NOT NULL DEFAULT 15' },
    { name: 'plazas_promocionales_reservadas', def: 'INT NOT NULL DEFAULT 0' },
    { name: 'plazas_promocionales_confirmadas', def: 'INT NOT NULL DEFAULT 0' },
    { name: 'aforo_maximo_real', def: 'INT NOT NULL DEFAULT 25' },
    { name: 'plazas_ocupadas_total', def: 'INT NOT NULL DEFAULT 0' },
    { name: 'lista_espera_activa', def: 'TINYINT(1) NOT NULL DEFAULT 0' },
    { name: 'promocion_fecha_inicio', def: 'DATETIME DEFAULT NULL' },
    { name: 'promocion_fecha_fin', def: 'DATETIME DEFAULT NULL' },
    { name: 'convocatoria_actual', def: "VARCHAR(120) NOT NULL DEFAULT 'Convocatoria 2026'" },
    { name: 'aplazame_habilitado', def: 'TINYINT(1) NOT NULL DEFAULT 0' }
  ]);

  await addColumnsSafely('inscription_requests', [
    { name: 'es_promocion_apertura', def: 'TINYINT(1) NOT NULL DEFAULT 0' },
    { name: 'promocion_nombre_snapshot', def: 'VARCHAR(150) DEFAULT NULL' },
    { name: 'precio_matricula_habitual_snapshot', def: 'DECIMAL(10,2) NOT NULL DEFAULT 250.00' },
    { name: 'descuento_matricula_snapshot', def: 'DECIMAL(10,2) NOT NULL DEFAULT 0.00' },
    { name: 'precio_matricula_aplicado', def: 'DECIMAL(10,2) NOT NULL DEFAULT 250.00' },
    { name: 'plaza_promocional_ocupada', def: 'TINYINT(1) NOT NULL DEFAULT 0' },
    { name: 'plaza_promocional_confirmada', def: 'TINYINT(1) NOT NULL DEFAULT 0' },
    { name: 'plaza_aforo_ocupada', def: 'TINYINT(1) NOT NULL DEFAULT 0' },
    { name: 'es_lista_espera', def: 'TINYINT(1) NOT NULL DEFAULT 0' },
    { name: 'financiacion_aplazame_solicitada', def: 'TINYINT(1) NOT NULL DEFAULT 0' },
    { name: 'plaza_liberada_en', def: 'DATETIME DEFAULT NULL' },
    { name: 'plaza_liberada_por', def: 'VARCHAR(100) DEFAULT NULL' }
  ]);

  await addColumnsSafely('configuracion_bancaria', [
    { name: 'campana_activa', def: 'TINYINT(1) NOT NULL DEFAULT 1' },
    { name: 'campana_barra_superior', def: "VARCHAR(255) DEFAULT '¡ABRIMOS MATRÍCULAS! Oferta Especial de Apertura: Matrícula GRATIS (Antes 250 € — Ahora 0 €) · Solo 15 plazas por curso'" },
    { name: 'campana_etiqueta', def: "VARCHAR(120) DEFAULT '¡ABRIMOS MATRÍCULAS!'" },
    { name: 'campana_subtitulo', def: "VARCHAR(160) DEFAULT 'OFERTA ESPECIAL DE APERTURA'" },
    { name: 'campana_titulo', def: "VARCHAR(160) DEFAULT 'MATRÍCULA GRATIS'" },
    { name: 'campana_texto_precio', def: "VARCHAR(160) DEFAULT 'ANTES 250 € — AHORA 0 €'" },
    { name: 'campana_texto_urgencia', def: "VARCHAR(200) DEFAULT '¡Date prisa! Solo 15 plazas por curso'" },
    { name: 'campana_descripcion', def: "VARCHAR(255) DEFAULT 'Matricúlate en un grado y nuestro equipo se pondrá en contacto contigo'" },
    { name: 'campana_texto_boton', def: "VARCHAR(100) DEFAULT 'Reservar mi plaza gratis'" },
    { name: 'campana_condiciones', def: 'TEXT DEFAULT NULL' },
    { name: 'campana_fecha_inicio', def: 'DATETIME DEFAULT NULL' },
    { name: 'campana_fecha_fin', def: 'DATETIME DEFAULT NULL' },
    { name: 'campana_actualizado_por', def: 'VARCHAR(100) DEFAULT NULL' },
    { name: 'campana_actualizado_en', def: 'DATETIME DEFAULT NULL' }
  ]);

  // Open ALL 33 published specialties with the opening campaign
  await query(`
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
    WHERE estado_publicacion = 'PUBLICADO'
  `);

  // Initialize campaign global config
  await query(`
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
      campana_condiciones = COALESCE(campana_condiciones, ?),
      campana_actualizado_por = COALESCE(campana_actualizado_por, 'SYSTEM_MIGRATION_021'),
      campana_actualizado_en = COALESCE(campana_actualizado_en, NOW())
    WHERE id = 1
  `, [DEFAULT_CONDICIONES]);

  try {
    await query(`
      INSERT INTO migraciones (version, nombre, ejecutado_en)
      VALUES ('021', '021_opening_campaign_promotions.sql', NOW())
      ON DUPLICATE KEY UPDATE ejecutado_en = NOW()
    `);
    console.log('  ✓ Migration 021 recorded in migraciones.');
  } catch (err) {
    console.warn('  ! Could not record migration 021 in migraciones:', err.message);
  }

  const certs = await query(`
    SELECT codigo, estado_disponibilidad, promocion_activa, precio_matricula_habitual,
           precio_matricula_promocional, plazas_promocionales_max, plazas_promocionales_reservadas,
           aforo_maximo_real, plazas_ocupadas_total, lista_espera_activa
    FROM especialidades
    WHERE codigo IN ('TMVG0109', 'TMVG0209', 'TMVG0309', 'TMVG0409', 'TMVG0110')
    ORDER BY codigo ASC
  `);
  console.log('[VERIFICATION] Authorized Grado C promo status:', certs);
  process.exit(0);
}

run().catch(err => {
  console.error('[FATAL] Migration 021 failed:', err);
  process.exit(1);
});
