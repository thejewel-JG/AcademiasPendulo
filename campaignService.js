import pool, { query } from './db.js';

export const DEFAULT_CAMPAIGN_CONFIG = {
  campana_activa: true,
  campana_barra_superior:
    '¡ABRIMOS MATRÍCULAS! Oferta Especial de Apertura: Matrícula GRATIS (Antes 250 € — Ahora 0 €) · Solo 15 plazas por curso',
  campana_etiqueta: '¡ABRIMOS MATRÍCULAS!',
  campana_subtitulo: 'OFERTA ESPECIAL DE APERTURA',
  campana_titulo: 'MATRÍCULA GRATIS',
  campana_texto_precio: 'ANTES 250 € — AHORA 0 €',
  campana_texto_urgencia: '¡Date prisa! Solo 15 plazas por curso',
  campana_descripcion: 'Matricúlate en un grado y nuestro equipo se pondrá en contacto contigo',
  campana_texto_boton: 'Reservar mi plaza gratis',
  campana_condiciones:
    'Promoción de apertura aplicable exclusivamente al importe de la matrícula (habitualmente 250 €, ahora 0 €), no al precio completo de la formación. Límite de 15 plazas promocionales independientes por curso y convocatoria. La reserva no activa automáticamente el campus virtual: Administración verificará los requisitos de acceso y contactará con el solicitante para formalizar la matrícula definitiva.',
  campana_fecha_inicio: null,
  campana_fecha_fin: null
};

export function isWithinDateWindow(startDate, endDate, now = new Date()) {
  if (startDate) {
    const start = new Date(startDate);
    if (!Number.isNaN(start.getTime()) && now < start) return false;
  }
  if (endDate) {
    const end = new Date(endDate);
    if (!Number.isNaN(end.getTime()) && now > end) return false;
  }
  return true;
}

/**
 * Pure server-side computation of real promotional & seat availability state for a course row.
 */
export function computeCourseCampaignState(row, now = new Date()) {
  const precioHabitual =
    row.precio_matricula_habitual !== null && row.precio_matricula_habitual !== undefined
      ? Number(row.precio_matricula_habitual)
      : 250;
  const precioPromo =
    row.precio_matricula_promocional !== null && row.precio_matricula_promocional !== undefined
      ? Number(row.precio_matricula_promocional)
      : 0;
  const promoMax =
    row.plazas_promocionales_max !== null && row.plazas_promocionales_max !== undefined
      ? Number(row.plazas_promocionales_max)
      : 15;
  const promoReservadas = Math.max(0, Number(row.plazas_promocionales_reservadas || 0));
  const promoConfirmadas = Math.max(0, Number(row.plazas_promocionales_confirmadas || 0));
  const promoDisponibles = Math.max(0, promoMax - promoReservadas);

  const aforoMax = Math.max(
    promoMax,
    Number(row.aforo_maximo_real || row.plazas_maximas || 25)
  );
  const ocupadasTotal = Math.max(0, Number(row.plazas_ocupadas_total || 0));
  const aforoDisponibles = Math.max(0, aforoMax - ocupadasTotal);

  const estadoDisp = row.estado_disponibilidad || 'CERRADA';
  const aforoCompleto = estadoDisp === 'COMPLETA' || (aforoMax > 0 && ocupadasTotal >= aforoMax);
  const promoFlag = Boolean(Number(row.promocion_activa));
  const withinWindow = isWithinDateWindow(row.promocion_fecha_inicio, row.promocion_fecha_fin, now);

  const promocionAgotada = promoMax > 0 && promoReservadas >= promoMax;
  const promocionDisponible =
    estadoDisp === 'ABIERTA' &&
    !aforoCompleto &&
    promoFlag &&
    withinWindow &&
    promoDisponibles > 0;

  const listaEsperaActiva = Boolean(Number(row.lista_espera_activa)) || aforoCompleto;
  const precioMatriculaVigente = promocionDisponible ? precioPromo : precioHabitual;
  const ahorroMatricula = promocionDisponible ? Math.max(0, precioHabitual - precioPromo) : 0;
  const porcentajeOcupacionPromo =
    promoMax > 0 ? Math.min(100, Math.round((promoReservadas / promoMax) * 100)) : 0;
  const porcentajeOcupacionAforo =
    aforoMax > 0 ? Math.min(100, Math.round((ocupadasTotal / aforoMax) * 100)) : 0;

  let mensajeDisponibilidad = 'Matrícula cerrada';
  if (aforoCompleto) {
    mensajeDisponibilidad = 'Aforo completo — Lista de espera abierta';
  } else if (estadoDisp === 'ABIERTA') {
    if (promocionDisponible) {
      if (promoDisponibles === 1) {
        mensajeDisponibilidad = '¡Última plaza disponible!';
      } else if (promoDisponibles <= 3) {
        mensajeDisponibilidad = `¡Últimas ${promoDisponibles} plazas!`;
      } else if (promoDisponibles <= 9) {
        mensajeDisponibilidad = `Solo quedan ${promoDisponibles} plazas`;
      } else {
        mensajeDisponibilidad = `${promoDisponibles} plazas disponibles`;
      }
    } else if (promocionAgotada) {
      mensajeDisponibilidad = 'Promoción agotada';
    } else {
      mensajeDisponibilidad = `${aforoDisponibles} plazas disponibles`;
    }
  } else if (estadoDisp === 'SUSPENDIDA_TEMPORALMENTE') {
    mensajeDisponibilidad = 'Matrícula temporalmente pausada';
  }

  return {
    precio_matricula_habitual: precioHabitual,
    precio_matricula_promocional: precioPromo,
    promocion_activa: promoFlag,
    promocion_nombre: row.promocion_nombre || 'Oferta Especial de Apertura — Matrícula Gratis',
    plazas_promocionales_max: promoMax,
    plazas_promocionales_reservadas: promoReservadas,
    plazas_promocionales_confirmadas: promoConfirmadas,
    plazas_promocionales_disponibles: promoDisponibles,
    aforo_maximo_real: aforoMax,
    plazas_ocupadas_total: ocupadasTotal,
    plazas_aforo_disponibles: aforoDisponibles,
    lista_espera_activa: listaEsperaActiva,
    promocion_fecha_inicio: row.promocion_fecha_inicio || null,
    promocion_fecha_fin: row.promocion_fecha_fin || null,
    convocatoria_actual: row.convocatoria_actual || 'Convocatoria 2026',
    aplazame_habilitado: Boolean(Number(row.aplazame_habilitado)),
    // Derived truth fields
    promocion_disponible: promocionDisponible,
    promocion_agotada: promocionAgotada,
    aforo_completo: aforoCompleto,
    precio_matricula_vigente: precioMatriculaVigente,
    ahorro_matricula: ahorroMatricula,
    porcentaje_ocupacion_promo: porcentajeOcupacionPromo,
    porcentaje_ocupacion_aforo: porcentajeOcupacionAforo,
    mensaje_disponibilidad: mensajeDisponibilidad
  };
}

export async function getGlobalCampaignConfig() {
  try {
    const rows = await query(`SELECT * FROM configuracion_bancaria WHERE id = 1 LIMIT 1`);
    const cfg = rows && rows[0] ? rows[0] : {};
    const activeFlag =
      cfg.campana_activa !== undefined && cfg.campana_activa !== null
        ? Boolean(Number(cfg.campana_activa))
        : DEFAULT_CAMPAIGN_CONFIG.campana_activa;
    const withinDates = isWithinDateWindow(cfg.campana_fecha_inicio, cfg.campana_fecha_fin);

    return {
      campana_activa: activeFlag,
      campana_vigente: activeFlag && withinDates,
      campana_barra_superior: cfg.campana_barra_superior || DEFAULT_CAMPAIGN_CONFIG.campana_barra_superior,
      campana_etiqueta: cfg.campana_etiqueta || DEFAULT_CAMPAIGN_CONFIG.campana_etiqueta,
      campana_subtitulo: cfg.campana_subtitulo || DEFAULT_CAMPAIGN_CONFIG.campana_subtitulo,
      campana_titulo: cfg.campana_titulo || DEFAULT_CAMPAIGN_CONFIG.campana_titulo,
      campana_texto_precio: cfg.campana_texto_precio || DEFAULT_CAMPAIGN_CONFIG.campana_texto_precio,
      campana_texto_urgencia: cfg.campana_texto_urgencia || DEFAULT_CAMPAIGN_CONFIG.campana_texto_urgencia,
      campana_descripcion: cfg.campana_descripcion || DEFAULT_CAMPAIGN_CONFIG.campana_descripcion,
      campana_texto_boton: cfg.campana_texto_boton || DEFAULT_CAMPAIGN_CONFIG.campana_texto_boton,
      campana_condiciones: cfg.campana_condiciones || DEFAULT_CAMPAIGN_CONFIG.campana_condiciones,
      campana_fecha_inicio: cfg.campana_fecha_inicio || null,
      campana_fecha_fin: cfg.campana_fecha_fin || null,
      campana_actualizado_por: cfg.campana_actualizado_por || null,
      campana_actualizado_en: cfg.campana_actualizado_en || null
    };
  } catch (err) {
    console.warn('getGlobalCampaignConfig fallback:', err.message);
    return { ...DEFAULT_CAMPAIGN_CONFIG, campana_vigente: true };
  }
}

/**
 * Atomically reserves a seat (promotional, standard, or waitlist) inside a MySQL transaction
 * using SELECT ... FOR UPDATE on the target course row to completely eliminate race conditions.
 */
export async function reserveSeatAndCreateRequestAtomic({
  targetCourseId,
  targetCourseCode,
  rawCourseName,
  cleanDni,
  cleanEmail,
  payload
}) {
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    // 1. Lock the course row FOR UPDATE so concurrent requests are strictly serialized
    const whereClauses = [];
    const params = [];
    if (targetCourseId) {
      whereClauses.push('id = ?');
      params.push(targetCourseId);
    }
    if (targetCourseCode) {
      whereClauses.push('codigo = ?');
      params.push(targetCourseCode);
    }
    if (rawCourseName) {
      whereClauses.push('nombre = ?');
      params.push(rawCourseName);
    }

    let courseRow = null;
    if (whereClauses.length > 0) {
      const [rows] = await conn.execute(
        `SELECT * FROM especialidades WHERE ${whereClauses.join(' OR ')} LIMIT 1 FOR UPDATE`,
        params
      );
      courseRow = rows && rows.length > 0 ? rows[0] : null;
    }

    const currentYear = new Date().getFullYear();
    const resolvedCourseId = courseRow ? courseRow.id : payload.course_id || null;
    const resolvedCourseCode = courseRow ? courseRow.codigo : (payload.course_code || '').trim() || null;
    const resolvedCourseName = courseRow ? courseRow.nombre : rawCourseName;
    const resolvedEdition =
      (courseRow && courseRow.convocatoria_actual) ||
      (payload.edition && String(payload.edition).trim()) ||
      `Convocatoria ${currentYear}`;

    // 2. Prevent duplicate active application by same person (DNI or Email) for same course & convocatoria
    const [dupRows] = await conn.execute(
      `SELECT id, request_number, es_promocion_apertura, es_lista_espera, estado_solicitud, created_at
       FROM inscription_requests
       WHERE (dni_nie = ? OR email = ?)
         AND (
           (? IS NOT NULL AND course_id = ?)
           OR (? IS NOT NULL AND course_code = ?)
           OR course_name = ?
         )
         AND (edition = ? OR edition IS NULL OR edition = '')
         AND estado_solicitud NOT IN ('RECHAZADA', 'CANCELADA')
         AND estado_matricula NOT IN ('RECHAZADA', 'CANCELADA')
       LIMIT 1`,
      [
        cleanDni,
        cleanEmail,
        resolvedCourseId,
        resolvedCourseId,
        resolvedCourseCode,
        resolvedCourseCode,
        resolvedCourseName,
        resolvedEdition
      ]
    );

    if (dupRows && dupRows.length > 0) {
      await conn.rollback();
      const err = new Error(
        `Ya existe una solicitud activa (${dupRows[0].request_number}) registrada con este DNI/NIE o correo electrónico para este curso y convocatoria.`
      );
      err.statusCode = 409;
      err.code = 'DUPLICATE_APPLICATION';
      err.request_number = dupRows[0].request_number;
      throw err;
    }

    // 3. Evaluate course capacity & promotional seat eligibility strictly on backend
    let esPromocionApertura = 0;
    let promocionNombreSnapshot = null;
    let precioMatriculaHabitualSnap = 250.0;
    let descuentoMatriculaSnap = 0.0;
    let precioMatriculaAplicado = 250.0;
    let plazaPromocionalOcupada = 0;
    let plazaAforoOcupada = 0;
    let esListaEspera = 0;
    let courseStateAfter = null;

    if (courseRow) {
      const state = computeCourseCampaignState(courseRow);
      precioMatriculaHabitualSnap = state.precio_matricula_habitual;

      if (
        courseRow.estado_disponibilidad === 'CERRADA' ||
        courseRow.estado_disponibilidad === 'SUSPENDIDA_TEMPORALMENTE'
      ) {
        await conn.rollback();
        const err = new Error(
          'Actualmente la matrícula de este curso se encuentra cerrada. Puedes solicitar información para conocer próximas convocatorias.'
        );
        err.statusCode = 400;
        err.code = 'COURSE_CLOSED';
        throw err;
      }

      if (state.aforo_completo) {
        if (state.lista_espera_activa) {
          // Admit into Waitlist (does not consume capacity or promo seat)
          esListaEspera = 1;
          esPromocionApertura = 0;
          precioMatriculaAplicado = state.precio_matricula_habitual;
          descuentoMatriculaSnap = 0.0;
          plazaPromocionalOcupada = 0;
          plazaAforoOcupada = 0;
        } else {
          await conn.rollback();
          const err = new Error(
            'El aforo máximo real de este curso se ha completado y la lista de espera no está habilitada.'
          );
          err.statusCode = 409;
          err.code = 'CAPACITY_FULL';
          throw err;
        }
      } else if (state.promocion_disponible) {
        // Atomic promotional seat reservation (0 € or configured promo price)
        esPromocionApertura = 1;
        promocionNombreSnapshot = state.promocion_nombre;
        precioMatriculaAplicado = state.precio_matricula_promocional;
        descuentoMatriculaSnap = Math.max(0, state.precio_matricula_habitual - state.precio_matricula_promocional);
        plazaPromocionalOcupada = 1;
        plazaAforoOcupada = 1;

        const nextPromoReserved = state.plazas_promocionales_reservadas + 1;
        const nextTotalOccupied = state.plazas_ocupadas_total + 1;
        const nextPromoActive = nextPromoReserved >= state.plazas_promocionales_max ? 0 : 1;
        const nextTotalAvailable = Math.max(0, state.aforo_maximo_real - nextTotalOccupied);
        const reachedCapacity = nextTotalOccupied >= state.aforo_maximo_real;
        const nextEstadoDisp = reachedCapacity ? 'COMPLETA' : 'ABIERTA';
        const nextListaEspera = reachedCapacity ? 1 : (courseRow.lista_espera_activa ? 1 : 0);

        await conn.execute(
          `UPDATE especialidades
           SET plazas_promocionales_reservadas = ?,
               plazas_ocupadas_total = ?,
               plazas_disponibles = ?,
               promocion_activa = ?,
               estado_disponibilidad = ?,
               lista_espera_activa = ?,
               actualizado_en = NOW()
           WHERE id = ?`,
          [
            nextPromoReserved,
            nextTotalOccupied,
            nextTotalAvailable,
            nextPromoActive,
            nextEstadoDisp,
            nextListaEspera,
            courseRow.id
          ]
        );

        courseStateAfter = computeCourseCampaignState({
          ...courseRow,
          plazas_promocionales_reservadas: nextPromoReserved,
          plazas_ocupadas_total: nextTotalOccupied,
          plazas_disponibles: nextTotalAvailable,
          promocion_activa: nextPromoActive,
          estado_disponibilidad: nextEstadoDisp,
          lista_espera_activa: nextListaEspera
        });
      } else {
        // Promotion exhausted or inactive, but ordinary seats still available at standard registration fee (250 €)
        esPromocionApertura = 0;
        promocionNombreSnapshot = null;
        precioMatriculaAplicado = state.precio_matricula_habitual;
        descuentoMatriculaSnap = 0.0;
        plazaPromocionalOcupada = 0;
        plazaAforoOcupada = 1;

        const nextTotalOccupied = state.plazas_ocupadas_total + 1;
        const nextTotalAvailable = Math.max(0, state.aforo_maximo_real - nextTotalOccupied);
        const reachedCapacity = nextTotalOccupied >= state.aforo_maximo_real;
        const nextEstadoDisp = reachedCapacity ? 'COMPLETA' : 'ABIERTA';
        const nextListaEspera = reachedCapacity ? 1 : (courseRow.lista_espera_activa ? 1 : 0);

        await conn.execute(
          `UPDATE especialidades
           SET plazas_ocupadas_total = ?,
               plazas_disponibles = ?,
               estado_disponibilidad = ?,
               lista_espera_activa = ?,
               actualizado_en = NOW()
           WHERE id = ?`,
          [nextTotalOccupied, nextTotalAvailable, nextEstadoDisp, nextListaEspera, courseRow.id]
        );

        courseStateAfter = computeCourseCampaignState({
          ...courseRow,
          plazas_ocupadas_total: nextTotalOccupied,
          plazas_disponibles: nextTotalAvailable,
          estado_disponibilidad: nextEstadoDisp,
          lista_espera_activa: nextListaEspera
        });
      }
    }

    // 4. Immutable course commercial snapshot
    const modalidadInscripcion =
      courseRow && courseRow.tipo_inscripcion ? courseRow.tipo_inscripcion : 'SOLICITUD_APROBACION';
    const precioBaseSnapshot = courseRow && courseRow.precio_base !== null ? Number(courseRow.precio_base) : 0.0;
    const monedaSnapshot = courseRow && courseRow.moneda ? courseRow.moneda : 'EUR';
    const tipoIvaSnapshot = courseRow && courseRow.tipo_iva ? courseRow.tipo_iva : 'EXENTO';
    const porcentajeIvaSnapshot =
      courseRow && courseRow.porcentaje_iva !== null ? Number(courseRow.porcentaje_iva) : 0.0;
    const importeIvaSnapshot =
      courseRow && courseRow.importe_iva !== null ? Number(courseRow.importe_iva) : 0.0;
    const precioFinalSnapshot =
      courseRow && courseRow.precio_final !== null ? Number(courseRow.precio_final) : 0.0;

    // Never auto-activate Campus Virtual! Admin verifies access requirements & formalizes enrollment.
    const estadoSolicitud = esListaEspera
      ? 'NUEVA'
      : esPromocionApertura
      ? 'NUEVA'
      : modalidadInscripcion === 'COMPRA_DIRECTA'
      ? 'PREAPROBADA'
      : 'NUEVA';
    const legacyStatus = esListaEspera
      ? 'En revisión'
      : estadoSolicitud === 'PREAPROBADA'
      ? 'Aceptada'
      : 'Nueva';
    const estadoPago = esPromocionApertura && precioMatriculaAplicado === 0
      ? 'NO_INICIADO'
      : 'PENDIENTE_TRANSFERENCIA';
    const estadoMatricula = 'PENDIENTE';

    // 5. Generate unique request number safely inside transaction
    const [maxRows] = await conn.execute(`SELECT COALESCE(MAX(id), 0) as maxId FROM inscription_requests`);
    let nextSeqNum = Number(maxRows[0].maxId) + 1;
    let requestNumber = `PEN-${currentYear}-${nextSeqNum.toString().padStart(6, '0')}`;
    while (true) {
      const [exists] = await conn.execute(
        `SELECT id FROM inscription_requests WHERE request_number = ? LIMIT 1`,
        [requestNumber]
      );
      if (!exists || exists.length === 0) break;
      nextSeqNum++;
      requestNumber = `PEN-${currentYear}-${nextSeqNum.toString().padStart(6, '0')}`;
    }

    // 6. Insert immutable request record
    const [insertResult] = await conn.execute(
      `INSERT INTO inscription_requests (
        request_number, course_id, course_name, course_code, center, edition,
        first_name, last_name_1, last_name_2, dni_nie, birth_date, phone, email,
        address, postal_code, city, province, employment_status, company_activity,
        academic_level, academic_degree, additional_training,
        observations, truth_declaration, subsidized_training_acceptance, contact_authorization,
        privacy_acceptance, marketing_consent, signature_name, signature_date,
        modalidad_inscripcion, precio_base_snapshot, moneda_snapshot,
        tipo_iva_snapshot, porcentaje_iva_snapshot, importe_iva_snapshot, precio_final_snapshot,
        es_promocion_apertura, promocion_nombre_snapshot,
        precio_matricula_habitual_snapshot, descuento_matricula_snapshot, precio_matricula_aplicado,
        plaza_promocional_ocupada, plaza_promocional_confirmada, plaza_aforo_ocupada,
        es_lista_espera, financiacion_aplazame_solicitada,
        estado_solicitud, estado_pago, estado_matricula, status, referencia_transferencia, created_at
      ) VALUES (
        ?, ?, ?, ?, ?, ?,
        ?, ?, ?, ?, ?, ?, ?,
        ?, ?, ?, ?, ?, ?,
        ?, ?, ?,
        ?, ?, ?, ?,
        ?, ?, ?, ?,
        ?, ?, ?,
        ?, ?, ?, ?,
        ?, ?,
        ?, ?, ?,
        ?, 0, ?,
        ?, ?,
        ?, ?, ?, ?, ?, NOW()
      )`,
      [
        requestNumber,
        resolvedCourseId,
        resolvedCourseName.trim(),
        resolvedCourseCode,
        payload.center ? String(payload.center).trim() : 'Academias Péndulo - Almería',
        resolvedEdition,
        String(payload.first_name).trim(),
        String(payload.last_name_1).trim(),
        payload.last_name_2 ? String(payload.last_name_2).trim() : null,
        cleanDni,
        payload.birth_date,
        String(payload.phone).trim(),
        cleanEmail,
        payload.address ? String(payload.address).trim() : null,
        payload.postal_code ? String(payload.postal_code).trim() : null,
        payload.city ? String(payload.city).trim() : 'Almería',
        payload.province ? String(payload.province).trim() : 'Almería',
        payload.employment_status,
        payload.company_activity ? String(payload.company_activity).trim() : null,
        String(payload.academic_level).trim(),
        String(payload.academic_degree).trim(),
        payload.additional_training && String(payload.additional_training).trim() !== ''
          ? String(payload.additional_training).trim()
          : null,
        payload.observations ? String(payload.observations).trim() : null,
        payload.truth_declaration ? 1 : 0,
        payload.subsidized_training_acceptance ? 1 : 0,
        payload.contact_authorization ? 1 : 0,
        payload.privacy_acceptance ? 1 : 0,
        payload.marketing_consent ? 1 : 0,
        String(payload.signature_name).trim(),
        payload.signature_date,
        modalidadInscripcion,
        precioBaseSnapshot,
        monedaSnapshot,
        tipoIvaSnapshot,
        porcentajeIvaSnapshot,
        importeIvaSnapshot,
        precioFinalSnapshot,
        esPromocionApertura,
        promocionNombreSnapshot,
        precioMatriculaHabitualSnap,
        descuentoMatriculaSnap,
        precioMatriculaAplicado,
        plazaPromocionalOcupada,
        plazaAforoOcupada,
        esListaEspera,
        payload.financiacion_aplazame_solicitada ? 1 : 0,
        estadoSolicitud,
        estadoPago,
        estadoMatricula,
        legacyStatus,
        requestNumber
      ]
    );

    const requestId = insertResult.insertId;

    // 7. History event inside transaction
    const histDesc = esListaEspera
      ? `Solicitud registrada en LISTA DE ESPERA (aforo máximo completo). Precio de matrícula de referencia: ${precioMatriculaAplicado.toFixed(2)} €.`
      : esPromocionApertura
      ? `Plaza promocional reservada atómicamente (${promocionNombreSnapshot}). Matrícula habitual: ${precioMatriculaHabitualSnap.toFixed(2)} € · Descuento: -${descuentoMatriculaSnap.toFixed(2)} € · Importe matrícula aplicado: ${precioMatriculaAplicado.toFixed(2)} €. Campus sin activar hasta comprobación de Secretaría.`
      : `Solicitud registrada con matrícula habitual (${precioMatriculaAplicado.toFixed(2)} €). Precio curso snapshot: ${precioFinalSnapshot.toFixed(2)} ${monedaSnapshot}.`;

    await conn.execute(
      `INSERT INTO inscription_request_history (request_id, user_id, event_type, description, created_at)
       VALUES (?, NULL, ?, ?, NOW())`,
      [
        requestId,
        esListaEspera ? 'WAITLIST_JOINED' : esPromocionApertura ? 'PROMO_SEAT_RESERVED' : 'REQUEST_CREATED',
        histDesc
      ]
    );

    await conn.commit();

    return {
      requestId,
      requestNumber,
      courseRow,
      courseName: resolvedCourseName.trim(),
      courseCode: resolvedCourseCode,
      edition: resolvedEdition,
      modalidadInscripcion,
      precioBaseSnapshot,
      monedaSnapshot,
      tipoIvaSnapshot,
      porcentajeIvaSnapshot,
      importeIvaSnapshot,
      precioFinalSnapshot,
      esPromocionApertura: Boolean(esPromocionApertura),
      promocionNombreSnapshot,
      precioMatriculaHabitualSnap,
      descuentoMatriculaSnap,
      precioMatriculaAplicado,
      esListaEspera: Boolean(esListaEspera),
      estadoSolicitud,
      estadoPago,
      estadoMatricula,
      courseStateAfter
    };
  } catch (err) {
    try {
      await conn.rollback();
    } catch (_) {}
    throw err;
  } finally {
    conn.release();
  }
}

/**
 * Atomically releases any occupied promotional/capacity seat for an application
 * (used when cancelling, rejecting, expiring, or manually releasing a seat).
 */
export async function releaseSeatsForRequestAtomic(requestIdOrNumber, actorLabel, actorId = null, reason = 'Liberación de plaza') {
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    const [reqRows] = await conn.execute(
      `SELECT * FROM inscription_requests WHERE id = ? OR request_number = ? LIMIT 1 FOR UPDATE`,
      [requestIdOrNumber, requestIdOrNumber]
    );
    if (!reqRows || reqRows.length === 0) {
      await conn.rollback();
      const err = new Error('Solicitud no encontrada.');
      err.statusCode = 404;
      throw err;
    }

    const reqData = reqRows[0];
    const hadPromoSeat = Number(reqData.plaza_promocional_ocupada) === 1;
    const hadPromoConfirmed = Number(reqData.plaza_promocional_confirmada) === 1;
    const hadAforoSeat = Number(reqData.plaza_aforo_ocupada) === 1;

    let releasedPromo = false;
    let releasedAforo = false;
    let updatedCourseState = null;

    if ((hadPromoSeat || hadAforoSeat) && (reqData.course_id || reqData.course_code)) {
      const [courseRows] = await conn.execute(
        `SELECT * FROM especialidades WHERE id = ? OR codigo = ? LIMIT 1 FOR UPDATE`,
        [reqData.course_id || '', reqData.course_code || '']
      );

      if (courseRows && courseRows.length > 0) {
        const c = courseRows[0];
        const currentPromoRes = Number(c.plazas_promocionales_reservadas || 0);
        const currentPromoConf = Number(c.plazas_promocionales_confirmadas || 0);
        const promoMax = Number(c.plazas_promocionales_max || 15);
        const currentTotalOcc = Number(c.plazas_ocupadas_total || 0);
        const aforoMax = Math.max(promoMax, Number(c.aforo_maximo_real || c.plazas_maximas || 25));

        const nextPromoRes = hadPromoSeat ? Math.max(0, currentPromoRes - 1) : currentPromoRes;
        const nextPromoConf = hadPromoConfirmed ? Math.max(0, currentPromoConf - 1) : currentPromoConf;
        const nextTotalOcc = hadAforoSeat ? Math.max(0, currentTotalOcc - 1) : currentTotalOcc;
        const nextDisponibles = Math.max(0, aforoMax - nextTotalOcc);

        // If promo was auto-deactivated solely because it hit limit and is still in date window, reactivate it
        const withinWindow = isWithinDateWindow(c.promocion_fecha_inicio, c.promocion_fecha_fin);
        let nextPromoActiva = Number(c.promocion_activa);
        if (hadPromoSeat && currentPromoRes >= promoMax && nextPromoRes < promoMax && withinWindow) {
          nextPromoActiva = 1;
        }

        // If course was marked COMPLETA because it hit aforoMax, reopen it
        let nextEstadoDisp = c.estado_disponibilidad;
        let nextListaEspera = Number(c.lista_espera_activa || 0);
        if (hadAforoSeat && c.estado_disponibilidad === 'COMPLETA' && nextTotalOcc < aforoMax) {
          nextEstadoDisp = 'ABIERTA';
          nextListaEspera = 0;
        }

        await conn.execute(
          `UPDATE especialidades
           SET plazas_promocionales_reservadas = ?,
               plazas_promocionales_confirmadas = ?,
               plazas_ocupadas_total = ?,
               plazas_disponibles = ?,
               promocion_activa = ?,
               estado_disponibilidad = ?,
               lista_espera_activa = ?,
               actualizado_en = NOW()
           WHERE id = ?`,
          [
            nextPromoRes,
            nextPromoConf,
            nextTotalOcc,
            nextDisponibles,
            nextPromoActiva,
            nextEstadoDisp,
            nextListaEspera,
            c.id
          ]
        );

        releasedPromo = hadPromoSeat;
        releasedAforo = hadAforoSeat;
        updatedCourseState = computeCourseCampaignState({
          ...c,
          plazas_promocionales_reservadas: nextPromoRes,
          plazas_promocionales_confirmadas: nextPromoConf,
          plazas_ocupadas_total: nextTotalOcc,
          plazas_disponibles: nextDisponibles,
          promocion_activa: nextPromoActiva,
          estado_disponibilidad: nextEstadoDisp,
          lista_espera_activa: nextListaEspera
        });
      }
    }

    if (hadPromoSeat || hadAforoSeat) {
      await conn.execute(
        `UPDATE inscription_requests
         SET plaza_promocional_ocupada = 0,
             plaza_promocional_confirmada = 0,
             plaza_aforo_ocupada = 0,
             plaza_liberada_en = NOW(),
             plaza_liberada_por = ?,
             updated_at = NOW()
         WHERE id = ?`,
        [actorLabel, reqData.id]
      );

      await conn.execute(
        `INSERT INTO inscription_request_history (request_id, user_id, event_type, description, created_at)
         VALUES (?, ?, 'SEAT_RELEASED', ?, NOW())`,
        [
          reqData.id,
          actorId,
          `Plaza liberada automáticamente (${releasedPromo ? 'promocional + aforo' : 'aforo ordinario'}). Motivo: ${reason}. Actor: ${actorLabel}.`
        ]
      );
    }

    await conn.commit();
    return {
      requestId: reqData.id,
      requestNumber: reqData.request_number,
      releasedPromo,
      releasedAforo,
      updatedCourseState
    };
  } catch (err) {
    try {
      await conn.rollback();
    } catch (_) {}
    throw err;
  } finally {
    conn.release();
  }
}

/**
 * Atomically marks a promotional reservation as confirmed by Administration
 * (without activating Campus Virtual automatically).
 */
export async function confirmPromotionalReservationAtomic(requestIdOrNumber, actorLabel, actorId = null, ip = null) {
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    const [reqRows] = await conn.execute(
      `SELECT * FROM inscription_requests WHERE id = ? OR request_number = ? LIMIT 1 FOR UPDATE`,
      [requestIdOrNumber, requestIdOrNumber]
    );
    if (!reqRows || reqRows.length === 0) {
      await conn.rollback();
      const err = new Error('Solicitud no encontrada.');
      err.statusCode = 404;
      throw err;
    }

    const reqData = reqRows[0];
    if (reqData.estado_solicitud === 'RECHAZADA' || reqData.estado_solicitud === 'CANCELADA') {
      await conn.rollback();
      const err = new Error('No se puede confirmar una solicitud rechazada o cancelada.');
      err.statusCode = 400;
      throw err;
    }

    const alreadyConfirmed = Number(reqData.plaza_promocional_confirmada) === 1;
    const isPromoSeat = Number(reqData.plaza_promocional_ocupada) === 1;

    await conn.execute(
      `UPDATE inscription_requests
       SET plaza_promocional_confirmada = IF(plaza_promocional_ocupada = 1, 1, plaza_promocional_confirmada),
           estado_solicitud = CASE WHEN estado_solicitud IN ('NUEVA', 'EN_REVISION', 'PENDIENTE_DOCUMENTACION') THEN 'PREAPROBADA' ELSE estado_solicitud END,
           status = CASE WHEN status IN ('Nueva', 'En revisión', 'Pendiente de documentación', 'Contactado') THEN 'Aceptada' ELSE status END,
           preaprobado_por = COALESCE(preaprobado_por, ?),
           preaprobado_en = COALESCE(preaprobado_en, NOW()),
           reviewed_at = NOW(),
           updated_at = NOW()
       WHERE id = ?`,
      [actorLabel, reqData.id]
    );

    if (isPromoSeat && !alreadyConfirmed && (reqData.course_id || reqData.course_code)) {
      const [cRows] = await conn.execute(
        `SELECT id, plazas_promocionales_confirmadas, plazas_promocionales_reservadas FROM especialidades WHERE id = ? OR codigo = ? LIMIT 1 FOR UPDATE`,
        [reqData.course_id || '', reqData.course_code || '']
      );
      if (cRows && cRows.length > 0) {
        const nextConf = Math.min(
          Number(cRows[0].plazas_promocionales_reservadas || 0),
          Number(cRows[0].plazas_promocionales_confirmadas || 0) + 1
        );
        await conn.execute(
          `UPDATE especialidades SET plazas_promocionales_confirmadas = ?, actualizado_en = NOW() WHERE id = ?`,
          [nextConf, cRows[0].id]
        );
      }
    }

    await conn.execute(
      `INSERT INTO inscription_request_history (request_id, user_id, event_type, description, created_at)
       VALUES (?, ?, 'PROMO_RESERVATION_CONFIRMED', ?, NOW())`,
      [
        reqData.id,
        actorId,
        `Reserva promocional confirmada por ${actorLabel}. Precio de matrícula mantenido en ${Number(reqData.precio_matricula_aplicado || 0).toFixed(2)} €.`
      ]
    );

    await conn.execute(
      `INSERT INTO auditoria (actor_id, accion_administrativa, recurso, recurso_id, diff_cambios, ip, creado_en)
       VALUES (?, 'CONFIRM_PROMO_RESERVATION', 'inscription_requests', ?, ?, ?, NOW())`,
      [
        actorId,
        String(reqData.id),
        JSON.stringify({
          request_number: reqData.request_number,
          precio_matricula_aplicado: Number(reqData.precio_matricula_aplicado || 0),
          es_promocion_apertura: Boolean(reqData.es_promocion_apertura)
        }),
        ip
      ]
    );

    await conn.commit();
    return { success: true, requestId: reqData.id, requestNumber: reqData.request_number };
  } catch (err) {
    try {
      await conn.rollback();
    } catch (_) {}
    throw err;
  } finally {
    conn.release();
  }
}

/**
 * Promotes a waitlisted applicant to an active seat if capacity is available.
 */
export async function promoteWaitlistRequestAtomic(requestIdOrNumber, actorLabel, actorId = null, ip = null) {
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    const [reqRows] = await conn.execute(
      `SELECT * FROM inscription_requests WHERE id = ? OR request_number = ? LIMIT 1 FOR UPDATE`,
      [requestIdOrNumber, requestIdOrNumber]
    );
    if (!reqRows || reqRows.length === 0) {
      await conn.rollback();
      const err = new Error('Solicitud no encontrada.');
      err.statusCode = 404;
      throw err;
    }

    const reqData = reqRows[0];
    if (Number(reqData.es_lista_espera) !== 1) {
      await conn.rollback();
      const err = new Error('Esta solicitud no se encuentra en lista de espera.');
      err.statusCode = 400;
      throw err;
    }

    const [courseRows] = await conn.execute(
      `SELECT * FROM especialidades WHERE id = ? OR codigo = ? LIMIT 1 FOR UPDATE`,
      [reqData.course_id || '', reqData.course_code || '']
    );
    if (!courseRows || courseRows.length === 0) {
      await conn.rollback();
      const err = new Error('Curso asociado no encontrado.');
      err.statusCode = 404;
      throw err;
    }

    const c = courseRows[0];
    const state = computeCourseCampaignState(c);
    if (state.plazas_aforo_disponibles <= 0) {
      await conn.rollback();
      const err = new Error('No hay plazas libres en el aforo real del curso. Libere una plaza o amplíe el aforo primero.');
      err.statusCode = 409;
      throw err;
    }

    const getsPromo = state.promocion_disponible;
    const nextPromoRes = getsPromo ? state.plazas_promocionales_reservadas + 1 : state.plazas_promocionales_reservadas;
    const nextTotalOcc = state.plazas_ocupadas_total + 1;
    const nextPromoActive = getsPromo && nextPromoRes >= state.plazas_promocionales_max ? 0 : (c.promocion_activa ? 1 : 0);
    const nextDisp = Math.max(0, state.aforo_maximo_real - nextTotalOcc);
    const reachedCap = nextTotalOcc >= state.aforo_maximo_real;

    await conn.execute(
      `UPDATE especialidades
       SET plazas_promocionales_reservadas = ?,
           plazas_ocupadas_total = ?,
           plazas_disponibles = ?,
           promocion_activa = ?,
           estado_disponibilidad = ?,
           lista_espera_activa = ?,
           actualizado_en = NOW()
       WHERE id = ?`,
      [
        nextPromoRes,
        nextTotalOcc,
        nextDisp,
        nextPromoActive,
        reachedCap ? 'COMPLETA' : 'ABIERTA',
        reachedCap ? 1 : (c.lista_espera_activa ? 1 : 0),
        c.id
      ]
    );

    const appliedPrice = getsPromo ? state.precio_matricula_promocional : state.precio_matricula_habitual;
    const discount = getsPromo ? Math.max(0, state.precio_matricula_habitual - state.precio_matricula_promocional) : 0;

    await conn.execute(
      `UPDATE inscription_requests
       SET es_lista_espera = 0,
           es_promocion_apertura = ?,
           promocion_nombre_snapshot = ?,
           precio_matricula_habitual_snapshot = ?,
           descuento_matricula_snapshot = ?,
           precio_matricula_aplicado = ?,
           plaza_promocional_ocupada = ?,
           plaza_aforo_ocupada = 1,
           status = 'Contactado',
           updated_at = NOW()
       WHERE id = ?`,
      [
        getsPromo ? 1 : 0,
        getsPromo ? state.promocion_nombre : null,
        state.precio_matricula_habitual,
        discount,
        appliedPrice,
        getsPromo ? 1 : 0,
        reqData.id
      ]
    );

    await conn.execute(
      `INSERT INTO inscription_request_history (request_id, user_id, event_type, description, created_at)
       VALUES (?, ?, 'WAITLIST_PROMOTED', ?, NOW())`,
      [
        reqData.id,
        actorId,
        `Aspirante promovido desde lista de espera a plaza activa por ${actorLabel}. Importe matrícula aplicado: ${appliedPrice.toFixed(2)} €.`
      ]
    );

    await conn.execute(
      `INSERT INTO auditoria (actor_id, accion_administrativa, recurso, recurso_id, diff_cambios, ip, creado_en)
       VALUES (?, 'PROMOTE_WAITLIST', 'inscription_requests', ?, ?, ?, NOW())`,
      [actorId, String(reqData.id), JSON.stringify({ getsPromo, appliedPrice }), ip]
    );

    await conn.commit();
    return { success: true, getsPromo, appliedPrice };
  } catch (err) {
    try {
      await conn.rollback();
    } catch (_) {}
    throw err;
  } finally {
    conn.release();
  }
}

async function addColumnsSafely(table, columns) {
  for (const col of columns) {
    try {
      await query(`ALTER TABLE ${table} ADD COLUMN ${col.name} ${col.def}`);
    } catch (err) {
      if (!err?.message || !err.message.includes('Duplicate column name')) {
        throw err;
      }
    }
  }
}

/**
 * Idempotent one-time startup safeguard for Migration 021 (Opening Campaign & Promotions).
 * Guarantees any linked production database has the required columns and all 33 published
 * courses initialized on first boot without ever overwriting later admin edits.
 */
export async function ensureOpeningCampaignMigration021() {
  try {
    let alreadyRecorded = false;
    try {
      const migRows = await query(`SELECT version FROM migraciones WHERE version = '021' LIMIT 1`);
      alreadyRecorded = Array.isArray(migRows) && migRows.length > 0;
    } catch {
      alreadyRecorded = false;
    }

    let hasColumn = false;
    try {
      const colRows = await query(
        `SELECT COLUMN_NAME FROM INFORMATION_SCHEMA.COLUMNS
         WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'especialidades' AND COLUMN_NAME = 'promocion_activa'
         LIMIT 1`
      );
      hasColumn = Array.isArray(colRows) && colRows.length > 0;
    } catch {
      hasColumn = false;
    }

    if (alreadyRecorded && hasColumn) {
      return { alreadyApplied: true };
    }

    console.log('[AUTO-MIGRATION 021] Applying Opening Campaign schema & activating all published courses...');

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

    await query(
      `UPDATE configuracion_bancaria
       SET
         campana_activa = 1,
         campana_barra_superior = COALESCE(campana_barra_superior, ?),
         campana_etiqueta = COALESCE(campana_etiqueta, ?),
         campana_subtitulo = COALESCE(campana_subtitulo, ?),
         campana_titulo = COALESCE(campana_titulo, ?),
         campana_texto_precio = COALESCE(campana_texto_precio, ?),
         campana_texto_urgencia = COALESCE(campana_texto_urgencia, ?),
         campana_descripcion = COALESCE(campana_descripcion, ?),
         campana_texto_boton = COALESCE(campana_texto_boton, ?),
         campana_condiciones = COALESCE(campana_condiciones, ?),
         campana_actualizado_por = COALESCE(campana_actualizado_por, 'AUTO_MIGRATION_021'),
         campana_actualizado_en = COALESCE(campana_actualizado_en, NOW())
       WHERE id = 1`,
      [
        DEFAULT_CAMPAIGN_CONFIG.campana_barra_superior,
        DEFAULT_CAMPAIGN_CONFIG.campana_etiqueta,
        DEFAULT_CAMPAIGN_CONFIG.campana_subtitulo,
        DEFAULT_CAMPAIGN_CONFIG.campana_titulo,
        DEFAULT_CAMPAIGN_CONFIG.campana_texto_precio,
        DEFAULT_CAMPAIGN_CONFIG.campana_texto_urgencia,
        DEFAULT_CAMPAIGN_CONFIG.campana_descripcion,
        DEFAULT_CAMPAIGN_CONFIG.campana_texto_boton,
        DEFAULT_CAMPAIGN_CONFIG.campana_condiciones
      ]
    );

    try {
      await query(`
        INSERT INTO migraciones (version, nombre, ejecutado_en)
        VALUES ('021', '021_opening_campaign_promotions.sql', NOW())
        ON DUPLICATE KEY UPDATE ejecutado_en = NOW()
      `);
    } catch (_) {}

    console.log('[AUTO-MIGRATION 021] Completed successfully.');
    return { alreadyApplied: false, applied: true };
  } catch (err) {
    console.error('[AUTO-MIGRATION 021 WARN]:', err.message);
    return { alreadyApplied: false, error: err.message };
  }
}
