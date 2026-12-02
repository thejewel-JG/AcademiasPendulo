import assert from 'assert';
import { query } from '../db.js';
import {
  reserveSeatAndCreateRequestAtomic,
  releaseSeatsForRequestAtomic,
  confirmPromotionalReservationAtomic,
  promoteWaitlistRequestAtomic,
  computeCourseCampaignState
} from '../campaignService.js';

const TEST_COURSE_CODE = 'TMVG0110';
const DNI_LETTERS = 'TRWAGMYFPDXBNJZSQVHLCKE';
function makeDni(num) {
  const n = String(num).padStart(8, '0');
  return n + DNI_LETTERS[num % 23];
}

function makePayload(idx, course) {
  const dni = makeDni(71000000 + idx);
  const email = `test.campana.${idx}.${Date.now()}@example.com`;
  return {
    cleanDni: dni,
    cleanEmail: email,
    payload: {
      course_id: course.id,
      course_code: course.codigo,
      course_name: course.nombre,
      first_name: `Aspirante${idx}`,
      last_name_1: 'Prueba',
      last_name_2: 'Campana',
      dni_nie: dni,
      birth_date: '1995-05-15',
      phone: '600123456',
      email,
      employment_status: 'desempleado/a',
      academic_level: 'bachillerato',
      academic_degree: 'Bachillerato',
      truth_declaration: true,
      privacy_acceptance: true,
      signature_name: `Aspirante${idx} Prueba`,
      signature_date: '2026-12-02',
      // Attempt client-side tampering (must always be ignored by backend!)
      precio_matricula_aplicado: 0,
      es_promocion_apertura: 1,
      financiacion_aplazame_solicitada: idx % 2 === 0
    }
  };
}

async function runTests() {
  console.log('=== E2E CAMPAIGN EDGE-CASE TEST SUITE ===');
  const createdIds = [];

  // Snapshot original course state to restore cleanly at end
  const [origCourse] = await query(`SELECT * FROM especialidades WHERE codigo = ? LIMIT 1`, [TEST_COURSE_CODE]);
  assert(origCourse, `Course ${TEST_COURSE_CODE} not found`);

  try {
    // Configure tight test boundaries on TMVG0110: promoMax = 3, aforoMax = 5
    await query(
      `UPDATE especialidades
       SET estado_disponibilidad = 'ABIERTA',
           promocion_activa = 1,
           precio_matricula_habitual = 250.00,
           precio_matricula_promocional = 0.00,
           plazas_promocionales_max = 3,
           plazas_promocionales_reservadas = 0,
           plazas_promocionales_confirmadas = 0,
           aforo_maximo_real = 5,
           plazas_ocupadas_total = 0,
           plazas_disponibles = 5,
           lista_espera_activa = 0
       WHERE id = ?`,
      [origCourse.id]
    );

    // ------------------------------------------------------------
    // TEST 1: First normal promotional booking -> 0 € + immutable snapshot
    // ------------------------------------------------------------
    const p1 = makePayload(1, origCourse);
    const r1 = await reserveSeatAndCreateRequestAtomic({
      targetCourseId: origCourse.id,
      targetCourseCode: origCourse.codigo,
      rawCourseName: origCourse.nombre,
      ...p1
    });
    createdIds.push(r1.requestId);
    assert.strictEqual(r1.esPromocionApertura, true, 'Request 1 must be promotional');
    assert.strictEqual(r1.precioMatriculaAplicado, 0, 'Request 1 fee must be 0 €');
    assert.strictEqual(r1.descuentoMatriculaSnap, 250, 'Request 1 discount must be 250 €');
    assert.strictEqual(r1.estadoMatricula, 'PENDIENTE', 'Campus must NOT auto-activate');
    console.log('✓ Test 1 PASSED: Promotional booking reserves seat at 0 € (discount 250 €, campus PENDIENTE).');

    // ------------------------------------------------------------
    // TEST 2: Duplicate prevention (same DNI and same Email)
    // ------------------------------------------------------------
    let dupBlocked = false;
    try {
      await reserveSeatAndCreateRequestAtomic({
        targetCourseId: origCourse.id,
        targetCourseCode: origCourse.codigo,
        rawCourseName: origCourse.nombre,
        ...p1
      });
    } catch (err) {
      assert.strictEqual(err.statusCode, 409);
      assert.strictEqual(err.code, 'DUPLICATE_APPLICATION');
      dupBlocked = true;
    }
    assert.strictEqual(dupBlocked, true, 'Duplicate application must be blocked with 409');
    console.log('✓ Test 2 PASSED: Duplicate application from same DNI/Email blocked (HTTP 409).');

    // ------------------------------------------------------------
    // TEST 3: Confirm promotional reservation
    // ------------------------------------------------------------
    await confirmPromotionalReservationAtomic(r1.requestId, 'TEST_ADMIN', null, '127.0.0.1');
    const [afterConf] = await query(`SELECT plazas_promocionales_confirmadas FROM especialidades WHERE id = ?`, [origCourse.id]);
    assert.strictEqual(Number(afterConf.plazas_promocionales_confirmadas), 1);
    console.log('✓ Test 3 PASSED: Admin confirmation increments plazas_promocionales_confirmadas.');

    // ------------------------------------------------------------
    // TEST 4: SIMULTANEOUS CONCURRENT REQUESTS competing for last 2 promo seats & aforo
    // Launch 4 simultaneous reservations while 2 promo seats (2 of 3) & 4 total seats remain!
    // Expect: EXACTLY 2 get promo 0 €, and EXACTLY 2 automatically get standard 250 €!
    // ------------------------------------------------------------
    const concurrentPayloads = [2, 3, 4, 5].map(i => makePayload(i, origCourse));
    const concurrentResults = await Promise.all(
      concurrentPayloads.map(p =>
        reserveSeatAndCreateRequestAtomic({
          targetCourseId: origCourse.id,
          targetCourseCode: origCourse.codigo,
          rawCourseName: origCourse.nombre,
          ...p
        })
      )
    );
    concurrentResults.forEach(r => createdIds.push(r.requestId));

    const promoWinners = concurrentResults.filter(r => r.esPromocionApertura && r.precioMatriculaAplicado === 0);
    const standardFallback = concurrentResults.filter(r => !r.esPromocionApertura && r.precioMatriculaAplicado === 250);
    assert.strictEqual(promoWinners.length, 2, `Expected exactly 2 concurrent promo winners, got ${promoWinners.length}`);
    assert.strictEqual(standardFallback.length, 2, `Expected exactly 2 standard 250€ bookings after promo exhaustion, got ${standardFallback.length}`);

    const [courseFullRow] = await query(`SELECT * FROM especialidades WHERE id = ?`, [origCourse.id]);
    const fullState = computeCourseCampaignState(courseFullRow);
    assert.strictEqual(fullState.plazas_promocionales_reservadas, 3, 'Promo reserved must equal exact max 3');
    assert.strictEqual(fullState.promocion_activa, false, 'Promo must auto-deactivate when limit reached');
    assert.strictEqual(fullState.promocion_agotada, true, 'promocion_agotada must be true');
    assert.strictEqual(fullState.plazas_ocupadas_total, 5, 'Real capacity occupied must equal 5/5');
    assert.strictEqual(courseFullRow.estado_disponibilidad, 'COMPLETA', 'Course must auto-close to COMPLETA at real capacity');
    assert.strictEqual(fullState.lista_espera_activa, true, 'Waitlist must auto-activate at real capacity');
    console.log('✓ Test 4 PASSED: 4 simultaneous concurrent bookings serialized atomically -> 2 promo (0 €) + 2 standard (250 €) -> promo auto-disabled & capacity auto-closed to COMPLETA + Waitlist.');

    // Verify immutable 0 € price preserved on r1 after promo exhaustion
    const [r1Db] = await query(`SELECT precio_matricula_aplicado, es_promocion_apertura FROM inscription_requests WHERE id = ?`, [r1.requestId]);
    assert.strictEqual(Number(r1Db.precio_matricula_aplicado), 0, 'Earlier promotional booking must keep immutable 0 € price');
    console.log('✓ Test 5 PASSED: Earlier promotional reservation preserves immutable 0.00 € fee after exhaustion.');

    // ------------------------------------------------------------
    // TEST 6: Waitlist admission when capacity is COMPLETA
    // ------------------------------------------------------------
    const p6 = makePayload(6, origCourse);
    const r6 = await reserveSeatAndCreateRequestAtomic({
      targetCourseId: origCourse.id,
      targetCourseCode: origCourse.codigo,
      rawCourseName: origCourse.nombre,
      ...p6
    });
    createdIds.push(r6.requestId);
    assert.strictEqual(r6.esListaEspera, true, 'Request 6 must enter Waitlist');
    assert.strictEqual(r6.esPromocionApertura, false, 'Waitlist entry must not consume promo');
    const [courseAfterWl] = await query(`SELECT plazas_ocupadas_total, plazas_promocionales_reservadas FROM especialidades WHERE id = ?`, [origCourse.id]);
    assert.strictEqual(Number(courseAfterWl.plazas_ocupadas_total), 5, 'Waitlist must not increment occupied capacity');
    console.log('✓ Test 6 PASSED: Applicant admitted into Waitlist cleanly when capacity is full.');

    // ------------------------------------------------------------
    // TEST 7: Cancellation / Release frees promotional seat & reopens capacity
    // ------------------------------------------------------------
    const promoToRelease = promoWinners[0];
    const rel = await releaseSeatsForRequestAtomic(promoToRelease.requestId, 'TEST_ADMIN', null, 'Cancelación de prueba');
    assert.strictEqual(rel.releasedPromo, true, 'Must release promo seat');
    assert.strictEqual(rel.releasedAforo, true, 'Must release capacity seat');

    const [courseAfterRel] = await query(`SELECT * FROM especialidades WHERE id = ?`, [origCourse.id]);
    const stateAfterRel = computeCourseCampaignState(courseAfterRel);
    assert.strictEqual(stateAfterRel.plazas_promocionales_reservadas, 2, 'Promo reserved must drop from 3 to 2');
    assert.strictEqual(stateAfterRel.promocion_disponible, true, 'Freed promo seat must become available again');
    assert.strictEqual(courseAfterRel.estado_disponibilidad, 'ABIERTA', 'Course must reopen from COMPLETA to ABIERTA');
    assert.strictEqual(stateAfterRel.plazas_ocupadas_total, 4, 'Total occupied must drop from 5 to 4');
    console.log('✓ Test 7 PASSED: Seat release decrements counters atomically, restores promo availability & reopens course.');

    // ------------------------------------------------------------
    // TEST 8: Waitlist Promotion claims the freed seat
    // ------------------------------------------------------------
    const prom = await promoteWaitlistRequestAtomic(r6.requestId, 'TEST_ADMIN', null, '127.0.0.1');
    assert.strictEqual(prom.success, true);
    assert.strictEqual(prom.getsPromo, true, 'Promoted waitlisted student should get the freed promo seat at 0 €');
    assert.strictEqual(prom.appliedPrice, 0);
    console.log('✓ Test 8 PASSED: Waitlist promotion assigns freed seat and updates counters atomically.');

    console.log('\n🎉 ALL 8 CONCURRENCY, DUPLICATE, EXHAUSTION, RELEASE & WAITLIST TESTS PASSED 100%!');
  } finally {
    // Cleanup all test requests and restore TMVG0110 to pristine opening campaign state (15/15 promo seats, 25 capacity)
    if (createdIds.length > 0) {
      const ph = createdIds.map(() => '?').join(',');
      await query(`DELETE FROM inscription_request_history WHERE request_id IN (${ph})`, createdIds);
      await query(`DELETE FROM inscription_requests WHERE id IN (${ph})`, createdIds);
    }
    await query(
      `UPDATE especialidades
       SET estado_disponibilidad = 'ABIERTA',
           promocion_activa = 1,
           precio_matricula_habitual = 250.00,
           precio_matricula_promocional = 0.00,
           plazas_promocionales_max = 15,
           plazas_promocionales_reservadas = 0,
           plazas_promocionales_confirmadas = 0,
           aforo_maximo_real = 25,
           plazas_ocupadas_total = 0,
           plazas_disponibles = 25,
           lista_espera_activa = 0
       WHERE id = ?`,
      [origCourse.id]
    );
    console.log('✓ Test cleanup complete: TMVG0110 restored to clean 15/15 promo state.');
  }

  process.exit(0);
}

runTests().catch((err) => {
  console.error('❌ E2E TEST FAILED:', err);
  process.exit(1);
});
