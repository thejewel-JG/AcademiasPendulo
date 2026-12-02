import { CENTER_INFO } from './seoRenderer.js';
import { computeCourseCampaignState } from './campaignService.js';

const DEFAULT_BASE_URL = process.env.PUBLIC_URL || 'https://penduloformacion.com';

export function wantsMarkdown(req) {
  if (!req) return false;
  if (String(req.query?.format || '').toLowerCase() === 'markdown' || String(req.query?.format || '').toLowerCase() === 'md') {
    return true;
  }
  const accept = String(req.headers?.accept || '').toLowerCase();
  if (!accept) return false;
  if (accept.includes('text/markdown') || accept.includes('text/x-markdown')) {
    // Check q-values if both text/html and text/markdown are present
    const parts = accept.split(',').map((p) => p.trim());
    let mdQ = 0;
    let htmlQ = 0;
    for (const part of parts) {
      const [type, ...params] = part.split(';').map((s) => s.trim());
      const qParam = params.find((p) => p.startsWith('q='));
      const q = qParam ? parseFloat(qParam.slice(2)) : 1.0;
      if (type === 'text/markdown' || type === 'text/x-markdown') mdQ = Math.max(mdQ, Number.isFinite(q) ? q : 1);
      if (type === 'text/html' || type === 'application/xhtml+xml') htmlQ = Math.max(htmlQ, Number.isFinite(q) ? q : 1);
    }
    return mdQ > 0 && mdQ >= htmlQ;
  }
  return false;
}

export function setDiscoveryLinkHeaders(res, baseUrl = DEFAULT_BASE_URL) {
  const cleanBase = baseUrl.replace(/\/$/, '');
  const links = [
    `<${cleanBase}/llms.txt>; rel="describedby"; type="text/markdown"`,
    `<${cleanBase}/sitemap.xml>; rel="sitemap"; type="application/xml"`,
    `<${cleanBase}/.well-known/mcp/server-card.json>; rel="service-desc"; type="application/json"`,
    `<${cleanBase}/cursos>; rel="collection"`
  ];
  res.setHeader('Link', links.join(', '));
  res.append('Vary', 'Accept');
}

function formatCoursePriceSummary(course) {
  const state = computeCourseCampaignState(course);
  const parts = [];
  if (state.promocion_disponible) {
    parts.push(`Matrícula: ${state.precio_matricula_promocional.toFixed(0)} € (Oferta apertura, antes ${state.precio_matricula_habitual.toFixed(0)} € · ${state.plazas_promocionales_disponibles}/${state.plazas_promocionales_max} plazas promo)`);
  } else {
    parts.push(`Matrícula habitual: ${state.precio_matricula_habitual.toFixed(0)} €`);
  }
  if (course.estado_precio === 'CONFIGURADO' && course.precio_final !== null && course.precio_final !== undefined && Number(course.precio_final) > 0) {
    parts.push(`Precio formación: ${Number(course.precio_final).toFixed(2).replace('.', ',')} €`);
  } else {
    parts.push('Formación privada de pago (cuota según convocatoria)');
  }
  return parts.join(' | ');
}

function isOfficialGradoC(course) {
  const code = String(course.codigo || '').toUpperCase();
  return /^TMVG0[1-4]09$|^TMVG0110$/.test(code);
}

/**
 * Standard llmstxt.org compliant /llms.txt
 */
export function renderLlmsTxt(courses = [], campaignConfig = null, baseUrl = DEFAULT_BASE_URL) {
  const cleanBase = baseUrl.replace(/\/$/, '');
  const published = courses.filter((c) => c.estado_publicacion === 'PUBLICADO');
  const gradoC = published.filter(isOfficialGradoC);
  const otros = published.filter((c) => !isOfficialGradoC(c));
  const openCount = published.filter((c) => c.estado_disponibilidad === 'ABIERTA').length;

  const lines = [
    `# Academias Péndulo`,
    ``,
    `> Centro oficial de Formación Profesional privada en Almería (Centro Autorizado N.º ${CENTER_INFO.officialCode}), especializado en Certificados Profesionales de Grado C en Formación Profesional Dual de automoción, electromecánica, diagnosis avanzada, vehículos híbridos/eléctricos y prevención de riesgos laborales.`,
    ``,
    `Academias Péndulo imparte formación presencial práctica en talleres propios situados en ${CENTER_INFO.address.streetAddress}, ${CENTER_INFO.address.postalCode} ${CENTER_INFO.address.addressLocality} (España). Formación privada de pago (no subvencionada).`,
    ``,
    `- **Teléfonos de contacto:** ${CENTER_INFO.telephone} / ${CENTER_INFO.landline}`,
    `- **Correo electrónico:** ${CENTER_INFO.email} (${CENTER_INFO.secondaryEmail})`,
    `- **Horario de atención:** Lunes a Viernes de 08:30 a 20:30`,
    `- **Campaña activa:** ${campaignConfig?.campana_activa ? `${campaignConfig.campana_titulo || 'Matrícula Gratis'} (${campaignConfig.campana_texto_precio || 'Antes 250 € — Ahora 0 €'}, 15 plazas promocionales por curso · ${openCount} cursos con matrícula abierta)` : `${openCount} cursos con matrícula abierta (matrícula habitual 250 €)`}`,
    ``,
    `## Páginas principales`,
    ``,
    `- [Inicio — Academias Péndulo](${cleanBase}/): Información general del centro, oferta de apertura, catálogo de especialidades y contacto.`,
    `- [Formación Profesional Dual y Certificados Grado C](${cleanBase}/formacion-profesional-dual): Guía completa sobre la nueva FP, grados A-E, niveles 1-3, requisitos, validez oficial y formación en empresas.`,
    `- [Catálogo de Cursos y Precios](${cleanBase}/cursos): Listado completo de las ${published.length} especialidades de automoción, precios de matrícula y disponibilidad real.`,
    `- [Sobre Nosotros — Centro Oficial 0400030892](${cleanBase}/nosotros): Acreditación oficial, talleres equipados, equipo docente y metodología práctica.`,
    `- [Contacto y Ubicación en Almería](${cleanBase}/contacto): Teléfonos, WhatsApp, correos, dirección en Carrera Doctoral 26 y horario de secretaría.`,
    ``,
    `## Certificados Profesionales Oficiales de Grado C (FP Dual)`,
    ``
  ];

  for (const c of gradoC) {
    const slug = c.slug || String(c.id || c.codigo || '').toLowerCase();
    const hours = c.horas_totales ? `${c.horas_totales} h` : 'Consultar duración';
    lines.push(`- [${c.nombre} (${c.codigo})](${cleanBase}/cursos/${slug}): ${c.nivel || 'Grado C'} · ${hours} · ${formatCoursePriceSummary(c)}`);
  }

  lines.push(``);
  lines.push(`## Especialidades Técnicas de Automoción, Diagnosis, Vehículo Eléctrico y PRL`);
  lines.push(``);

  for (const c of otros) {
    const slug = c.slug || String(c.id || c.codigo || '').toLowerCase();
    const hours = c.horas_totales ? `${c.horas_totales} h` : 'Consultar duración';
    lines.push(`- [${c.nombre} (${c.codigo})](${cleanBase}/cursos/${slug}): ${hours} · ${c.modalidad || 'Presencial en Almería'} · ${formatCoursePriceSummary(c)}`);
  }

  lines.push(``);
  lines.push(`## Información Legal`);
  lines.push(``);
  lines.push(`- [Aviso Legal](${cleanBase}/aviso-legal): Datos identificativos del centro titular y condiciones de uso.`);
  lines.push(`- [Política de Privacidad](${cleanBase}/privacidad): Protección de datos RGPD / LOPDGDD para alumnos y solicitantes.`);
  lines.push(`- [Política de Cookies](${cleanBase}/cookies): Información sobre cookies técnicas y preferencias.`);
  lines.push(``);
  lines.push(`## Optional`);
  lines.push(``);
  lines.push(`- [Versión completa para agentes (llms-full.txt)](${cleanBase}/llms-full.txt): Documentación extendida con fichas detalladas, precios y preguntas frecuentes.`);
  lines.push(`- [Mapa del sitio XML](${cleanBase}/sitemap.xml): Índice estructurado de todas las URLs públicas.`);
  lines.push(`- [MCP Server Card](${cleanBase}/.well-known/mcp/server-card.json): Descubrimiento de herramientas MCP públicas de solo lectura.`);
  lines.push(`- [Instagram Oficial](https://www.instagram.com/academias.pendulo/): Perfil oficial de Academias Péndulo.`);

  return lines.join('\n') + '\n';
}

/**
 * Extended /llms-full.txt with detailed course descriptions, pricing, and FAQs
 */
export function renderLlmsFullTxt(courses = [], campaignConfig = null, baseUrl = DEFAULT_BASE_URL) {
  const cleanBase = baseUrl.replace(/\/$/, '');
  const baseDoc = renderLlmsTxt(courses, campaignConfig, cleanBase);
  const published = courses.filter((c) => c.estado_publicacion === 'PUBLICADO');

  const extra = [
    ``,
    `---`,
    ``,
    `## Fichas resumidas de todas las especialidades (${published.length})`,
    ``
  ];

  for (const c of published) {
    const slug = c.slug || String(c.id || c.codigo || '').toLowerCase();
    const state = computeCourseCampaignState(c);
    extra.push(`### ${c.nombre} (${c.codigo})`);
    extra.push(`- **URL:** ${cleanBase}/cursos/${slug}`);
    extra.push(`- **Nivel / Categoría:** ${c.nivel || 'Especialidad técnica'}`);
    extra.push(`- **Duración:** ${c.horas_totales ? `${c.horas_totales} horas` : 'Consultar'}${c.horas_practicas ? ` (${c.horas_practicas} h prácticas)` : ''}`);
    extra.push(`- **Modalidad:** ${c.modalidad || 'Presencial en Almería'}`);
    extra.push(`- **Estado de matrícula:** ${state.estado_disponibilidad} (${state.mensaje_disponibilidad})`);
    extra.push(`- **Tarifas:** ${formatCoursePriceSummary(c)}`);
    if (c.descripcion) {
      extra.push(`- **Descripción:** ${String(c.descripcion).replace(/\s+/g, ' ').trim()}`);
    }
    extra.push(``);
  }

  extra.push(`## Preguntas Frecuentes`);
  extra.push(``);
  extra.push(`### ¿Los cursos de Academias Péndulo son gratuitos o subvencionados?`);
  extra.push(`No. Academias Péndulo es un centro privado autorizado que imparte formación privada de pago. La Oferta Especial de Apertura hace gratuita exclusivamente la cuota de matrícula (habitualmente 250 €, ahora 0 € para las primeras 15 plazas por curso), no el importe total de la formación.`);
  extra.push(``);
  extra.push(`### ¿Dónde está ubicada Academias Péndulo?`);
  extra.push(`En ${CENTER_INFO.address.streetAddress}, ${CENTER_INFO.address.postalCode} ${CENTER_INFO.address.addressLocality}, España. Teléfonos ${CENTER_INFO.telephone} y ${CENTER_INFO.landline}.`);
  extra.push(``);
  extra.push(`### ¿Qué validez tienen los Certificados Profesionales de Grado C?`);
  extra.push(`Son titulaciones oficiales de Formación Profesional reguladas por la Ley Orgánica 3/2022 y el Real Decreto 659/2023, con validez en todo el territorio español.`);

  return baseDoc + extra.join('\n') + '\n';
}

/**
 * Markdown representation for Accept: text/markdown on homepage
 */
export function renderHomeMarkdown(courses = [], campaignConfig = null, baseUrl = DEFAULT_BASE_URL) {
  return renderLlmsTxt(courses, campaignConfig, baseUrl);
}

/**
 * Markdown representation for /cursos
 */
export function renderCatalogMarkdown(courses = [], campaignConfig = null, baseUrl = DEFAULT_BASE_URL) {
  const cleanBase = baseUrl.replace(/\/$/, '');
  const published = courses.filter((c) => c.estado_publicacion === 'PUBLICADO');
  const lines = [
    `# Catálogo de Cursos de Automoción y FP Dual — Academias Péndulo`,
    ``,
    `> Centro Autorizado N.º ${CENTER_INFO.officialCode} en Almería · ${published.length} especialidades publicadas.`,
    ``,
    `## Tarifas y Oferta Especial de Apertura`,
    `- **Matrícula habitual:** 250 €`,
    `- **Matrícula promocional de apertura:** 0 € (15 plazas promocionales por curso; aplica exclusivamente a la matrícula, no al importe completo de la formación).`,
    ``,
    `## Especialidades disponibles`,
    ``
  ];

  for (const c of published) {
    const slug = c.slug || String(c.id || c.codigo || '').toLowerCase();
    lines.push(`### [${c.nombre} (${c.codigo})](${cleanBase}/cursos/${slug})`);
    lines.push(`- Duración: ${c.horas_totales ? `${c.horas_totales} horas` : 'Consultar'} · Modalidad: ${c.modalidad || 'Presencial en Almería'}`);
    lines.push(`- ${formatCoursePriceSummary(c)}`);
    if (c.descripcion) {
      lines.push(`- ${String(c.descripcion).replace(/\s+/g, ' ').trim().slice(0, 260)}`);
    }
    lines.push(``);
  }

  lines.push(`## Contacto`);
  lines.push(`- Teléfonos: ${CENTER_INFO.telephone} / ${CENTER_INFO.landline}`);
  lines.push(`- Email: ${CENTER_INFO.email}`);
  lines.push(`- Dirección: ${CENTER_INFO.address.streetAddress}, ${CENTER_INFO.address.postalCode} ${CENTER_INFO.address.addressLocality}`);
  return lines.join('\n') + '\n';
}

/**
 * Markdown representation for /cursos/:slug
 */
export function renderCourseMarkdown(course, baseUrl = DEFAULT_BASE_URL) {
  const cleanBase = baseUrl.replace(/\/$/, '');
  const slug = course.slug || String(course.id || course.codigo || '').toLowerCase();
  const state = computeCourseCampaignState(course);
  const lines = [
    `# ${course.nombre} (${course.codigo})`,
    ``,
    `> Especialidad formativa impartida por **Academias Péndulo** en Almería (Centro Oficial Homologado N.º ${CENTER_INFO.officialCode}).`,
    ``,
    `- **URL oficial:** ${cleanBase}/cursos/${slug}`,
    `- **Código:** ${course.codigo || 'N/A'}`,
    `- **Nivel:** ${course.nivel || 'Especialidad técnica'}`,
    `- **Duración:** ${course.horas_totales ? `${course.horas_totales} horas` : 'Consultar'}${course.horas_practicas ? ` (${course.horas_practicas} horas prácticas)` : ''}`,
    `- **Modalidad:** ${course.modalidad || 'Presencial en Almería (Carrera Doctoral 26)'}`,
    `- **Disponibilidad:** ${state.estado_disponibilidad} — ${state.mensaje_disponibilidad}`,
    `- **Tarifas:** ${formatCoursePriceSummary(course)}`,
    ``,
    `## Descripción`,
    ``,
    course.descripcion || `Formación técnica presencial especializada en ${course.nombre} en los talleres propios de Academias Péndulo en Almería.`,
    ``,
    `## Cómo solicitar plaza o información`,
    `- Web: ${cleanBase}/cursos/${slug}`,
    `- Teléfonos / WhatsApp: ${CENTER_INFO.telephone} / ${CENTER_INFO.landline}`,
    `- Email: ${CENTER_INFO.email}`,
    `- Dirección: ${CENTER_INFO.address.streetAddress}, ${CENTER_INFO.address.postalCode} ${CENTER_INFO.address.addressLocality}`
  ];
  return lines.join('\n') + '\n';
}

/**
 * Markdown representation for /formacion-profesional-dual
 */
export function renderFpDualMarkdown(courses = [], baseUrl = DEFAULT_BASE_URL) {
  const cleanBase = baseUrl.replace(/\/$/, '');
  const gradoC = courses.filter((c) => c.estado_publicacion === 'PUBLICADO' && isOfficialGradoC(c));
  const lines = [
    `# Formación Profesional Dual y Certificados Profesionales de Grado C en Almería`,
    ``,
    `> Guía informativa de Academias Péndulo (Centro Oficial N.º ${CENTER_INFO.officialCode}) sobre el sistema de Formación Profesional regulado por la Ley Orgánica 3/2022 y el Real Decreto 659/2023.`,
    ``,
    `## Qué es un Certificado Profesional de Grado C`,
    `Es una oferta oficial de Formación Profesional con validez en todo el territorio nacional que acredita competencias profesionales concretas y puede combinarse con formación en empresa en modalidad Dual.`,
    ``,
    `## Estructura de Grados de la nueva FP`,
    `- **Grado A:** Acreditación parcial de competencia.`,
    `- **Grado B:** Certificado de competencia (módulo profesional completo).`,
    `- **Grado C:** Certificado Profesional (conjunto de módulos profesionales con validez oficial estatal).`,
    `- **Grado D:** Ciclos Formativos (Grado Básico, Grado Medio y Grado Superior).`,
    `- **Grado E:** Cursos de Especialización.`,
    ``,
    `## Certificados Profesionales Grado C en Academias Péndulo`,
    ``
  ];
  for (const c of gradoC) {
    const slug = c.slug || String(c.id || c.codigo || '').toLowerCase();
    lines.push(`- [${c.nombre} (${c.codigo})](${cleanBase}/cursos/${slug}): ${c.horas_totales || ''} h · ${formatCoursePriceSummary(c)}`);
  }
  lines.push(``);
  lines.push(`## Contacto y Asesoramiento`);
  lines.push(`- Teléfonos: ${CENTER_INFO.telephone} / ${CENTER_INFO.landline}`);
  lines.push(`- Email: ${CENTER_INFO.email}`);
  lines.push(`- Dirección: ${CENTER_INFO.address.streetAddress}, ${CENTER_INFO.address.postalCode} ${CENTER_INFO.address.addressLocality}`);
  return lines.join('\n') + '\n';
}

/**
 * Markdown representation for /nosotros, /contacto, /aviso-legal, /privacidad, /cookies
 */
export function renderInfoPageMarkdown(pageKey, baseUrl = DEFAULT_BASE_URL) {
  const cleanBase = baseUrl.replace(/\/$/, '');
  if (pageKey === 'nosotros') {
    return `# Sobre Academias Péndulo — Centro Oficial N.º ${CENTER_INFO.officialCode}\n\n> Centro privado autorizado de Formación Profesional en Almería especializado en el sector de la automoción.\n\n- **Nombre oficial:** ${CENTER_INFO.legalName}\n- **Código de centro:** ${CENTER_INFO.officialCode}\n- **Dirección:** ${CENTER_INFO.address.streetAddress}, ${CENTER_INFO.address.postalCode} ${CENTER_INFO.address.addressLocality}\n- **Teléfonos:** ${CENTER_INFO.telephone} / ${CENTER_INFO.landline}\n- **Email:** ${CENTER_INFO.email}\n- **Web:** ${cleanBase}/\n- **Instagram:** https://www.instagram.com/academias.pendulo/\n\nImpartimos formación presencial privada de pago en talleres propios equipados con diagnóstico electrónico, vehículos híbridos/eléctricos, electromecánica y seguridad laboral.\n`;
  }
  if (pageKey === 'contacto') {
    return `# Contacto y Ubicación — Academias Péndulo Almería\n\n- **Teléfono móvil / WhatsApp:** ${CENTER_INFO.telephone}\n- **Teléfono fijo secretaría:** ${CENTER_INFO.landline}\n- **Correo electrónico:** ${CENTER_INFO.email}\n- **Correo alternativo:** ${CENTER_INFO.secondaryEmail}\n- **Dirección:** ${CENTER_INFO.address.streetAddress}, ${CENTER_INFO.address.postalCode} ${CENTER_INFO.address.addressLocality}, España\n- **Horario:** Lunes a Viernes de 08:30 a 20:30\n- **Google Maps:** https://www.google.com/maps/search/?api=1&query=Academias+Pendulo+Carrera+Doctoral+26+04005+Almeria\n- **Instagram:** https://www.instagram.com/academias.pendulo/\n`;
  }
  if (pageKey === 'aviso-legal') {
    return `# Aviso Legal — Academias Péndulo\n\nTitular: **${CENTER_INFO.legalName}** (Centro Autorizado N.º ${CENTER_INFO.officialCode}).\nDomicilio: ${CENTER_INFO.address.streetAddress}, ${CENTER_INFO.address.postalCode} ${CENTER_INFO.address.addressLocality}, España.\nContacto: ${CENTER_INFO.email} | Teléfonos: ${CENTER_INFO.telephone} / ${CENTER_INFO.landline}.\nSitio web: ${cleanBase}/\n\nAcademias Péndulo ofrece formación privada de pago. Las condiciones específicas de cada convocatoria, precios y requisitos de acceso se formalizan por escrito con secretaría.\n`;
  }
  if (pageKey === 'privacidad') {
    return `# Política de Privacidad — Academias Péndulo\n\nResponsable del tratamiento: **${CENTER_INFO.legalName}**.\nDirección: ${CENTER_INFO.address.streetAddress}, ${CENTER_INFO.address.postalCode} ${CENTER_INFO.address.addressLocality}.\nCorreo de contacto y ejercicio de derechos RGPD/LOPDGDD: ${CENTER_INFO.email}.\n\nLos datos facilitados mediante formularios de solicitud de información o matrícula se tratan exclusivamente para gestionar la consulta académica, verificar requisitos y formalizar la matriculación conforme al Reglamento (UE) 2016/679 (RGPD) y la Ley Orgánica 3/2018 (LOPDGDD).\n`;
  }
  return `# Política de Cookies — Academias Péndulo\n\nEl sitio web ${cleanBase}/ utiliza cookies técnicas estrictamente necesarias para el funcionamiento del catálogo, la navegación segura y el acceso autenticado al Campus Virtual. No se utilizan cookies publicitarias invasivas de terceros. Contacto: ${CENTER_INFO.email}.\n`;
}

/**
 * MCP Server Card specification (/.well-known/mcp/server-card.json)
 */
export function getMcpServerCard(baseUrl = DEFAULT_BASE_URL) {
  const cleanBase = baseUrl.replace(/\/$/, '');
  return {
    $schema: 'https://modelcontextprotocol.io/schemas/server-card/v1.json',
    version: '1.0.0',
    protocolVersion: '2025-03-26',
    serverInfo: {
      name: 'academias-pendulo-mcp',
      title: 'Academias Péndulo — Catálogo y Formación Profesional en Almería',
      version: '1.0.0',
      description:
        'Servidor MCP público de solo lectura de Academias Péndulo (Centro Oficial N.º 0400030892, Almería). Permite consultar especialidades de automoción, Certificados Profesionales de Grado C, precios de matrícula, disponibilidad real de plazas y datos de contacto.',
      homepage: `${cleanBase}/`,
      documentation: `${cleanBase}/llms.txt`
    },
    transport: {
      type: 'streamable-http',
      endpoint: `${cleanBase}/api/mcp`
    },
    authentication: {
      type: 'none',
      required: false
    },
    capabilities: {
      tools: {
        listChanged: false
      },
      resources: {
        subscribe: false,
        listChanged: false
      }
    },
    tools: MCP_PUBLIC_TOOLS
  };
}

export const MCP_PUBLIC_TOOLS = [
  {
    name: 'search_courses',
    description:
      'Busca cursos y Certificados Profesionales de Grado C de automoción en Academias Péndulo (Almería) con precios de matrícula y plazas disponibles en tiempo real.',
    inputSchema: {
      type: 'object',
      properties: {
        query: {
          type: 'string',
          description: 'Texto libre para buscar por nombre, código (ej. TMVG0209) o temática (híbridos, eléctricos, diagnosis, motor, PRL).'
        },
        only_open: {
          type: 'boolean',
          description: 'Si es true, devuelve únicamente cursos con matrícula actualmente abierta.'
        },
        only_grado_c: {
          type: 'boolean',
          description: 'Si es true, filtra únicamente los Certificados Profesionales oficiales de Grado C.'
        }
      }
    }
  },
  {
    name: 'get_course_details',
    description:
      'Obtiene la ficha detallada de un curso concreto por su código oficial (ej. TMVG0209) o slug, incluyendo duración, modalidad, precios y plazas promocionales reales.',
    inputSchema: {
      type: 'object',
      properties: {
        identifier: {
          type: 'string',
          description: 'Código oficial (ej. TMVG0209), ID o slug del curso.'
        }
      },
      required: ['identifier']
    }
  },
  {
    name: 'get_opening_campaign_status',
    description:
      'Devuelve el estado actual de la Campaña Especial de Apertura (Matrícula Gratis 0 € frente a 250 € habitual, número de cursos en promoción y plazas promocionales restantes).',
    inputSchema: {
      type: 'object',
      properties: {}
    }
  },
  {
    name: 'get_academy_contact',
    description:
      'Devuelve los datos oficiales de contacto, teléfonos, correos, dirección en Almería, horarios, código de centro homologado y perfil de Instagram de Academias Péndulo.',
    inputSchema: {
      type: 'object',
      properties: {}
    }
  }
];

/**
 * Handle public read-only MCP JSON-RPC 2.0 requests (POST /api/mcp)
 */
export async function handleMcpJsonRpc(body, { fetchCourses, fetchCampaignConfig, baseUrl = DEFAULT_BASE_URL }) {
  const cleanBase = baseUrl.replace(/\/$/, '');
  const id = body?.id ?? null;
  const method = body?.method;
  const params = body?.params || {};

  if (!method) {
    return {
      jsonrpc: '2.0',
      id,
      error: { code: -32600, message: 'Invalid Request: missing method' }
    };
  }

  if (method === 'initialize') {
    return {
      jsonrpc: '2.0',
      id,
      result: {
        protocolVersion: '2025-03-26',
        capabilities: { tools: { listChanged: false } },
        serverInfo: {
          name: 'academias-pendulo-mcp',
          version: '1.0.0'
        }
      }
    };
  }

  if (method === 'notifications/initialized' || method === 'ping') {
    return { jsonrpc: '2.0', id, result: {} };
  }

  if (method === 'tools/list') {
    return {
      jsonrpc: '2.0',
      id,
      result: {
        tools: MCP_PUBLIC_TOOLS
      }
    };
  }

  if (method === 'tools/call') {
    const toolName = params?.name;
    const args = params?.arguments || {};

    if (toolName === 'get_academy_contact') {
      const data = {
        name: CENTER_INFO.name,
        legalName: CENTER_INFO.legalName,
        officialCode: CENTER_INFO.officialCode,
        address: `${CENTER_INFO.address.streetAddress}, ${CENTER_INFO.address.postalCode} ${CENTER_INFO.address.addressLocality}, España`,
        phones: [CENTER_INFO.telephone, CENTER_INFO.landline],
        whatsapp: CENTER_INFO.telephone,
        emails: [CENTER_INFO.email, CENTER_INFO.secondaryEmail],
        openingHours: 'Lunes a Viernes de 08:30 a 20:30',
        website: `${cleanBase}/`,
        instagram: 'https://www.instagram.com/academias.pendulo/',
        googleMaps: 'https://www.google.com/maps/search/?api=1&query=Academias+Pendulo+Carrera+Doctoral+26+04005+Almeria'
      };
      return {
        jsonrpc: '2.0',
        id,
        result: {
          content: [{ type: 'text', text: JSON.stringify(data, null, 2) }]
        }
      };
    }

    if (toolName === 'get_opening_campaign_status') {
      const [courses, cfg] = await Promise.all([fetchCourses(), fetchCampaignConfig()]);
      const published = (courses || []).filter((c) => c.estado_publicacion === 'PUBLICADO');
      const states = published.map((c) => ({ c, s: computeCourseCampaignState(c) }));
      const promoCourses = states.filter(({ s }) => s.promocion_disponible);
      const data = {
        campana_activa: Boolean(cfg?.campana_activa),
        titulo: cfg?.campana_titulo || 'MATRÍCULA GRATIS',
        texto_precio: cfg?.campana_texto_precio || 'ANTES 250 € — AHORA 0 €',
        cursos_publicados: published.length,
        cursos_en_promocion: promoCourses.length,
        plazas_promocionales_disponibles_total: promoCourses.reduce((acc, x) => acc + x.s.plazas_promocionales_disponibles, 0),
        condiciones: cfg?.campana_condiciones || ''
      };
      return {
        jsonrpc: '2.0',
        id,
        result: {
          content: [{ type: 'text', text: JSON.stringify(data, null, 2) }]
        }
      };
    }

    if (toolName === 'search_courses') {
      const courses = (await fetchCourses()) || [];
      const q = String(args.query || '').trim().toLowerCase();
      const onlyOpen = Boolean(args.only_open);
      const onlyGradoC = Boolean(args.only_grado_c);

      const filtered = courses
        .filter((c) => c.estado_publicacion === 'PUBLICADO')
        .filter((c) => (!onlyOpen ? true : c.estado_disponibilidad === 'ABIERTA'))
        .filter((c) => (!onlyGradoC ? true : isOfficialGradoC(c)))
        .filter((c) => {
          if (!q) return true;
          const hay = `${c.codigo || ''} ${c.nombre || ''} ${c.descripcion || ''} ${c.nivel || ''}`.toLowerCase();
          return hay.includes(q);
        })
        .map((c) => {
          const s = computeCourseCampaignState(c);
          const slug = c.slug || String(c.id || c.codigo || '').toLowerCase();
          return {
            codigo: c.codigo,
            nombre: c.nombre,
            nivel: c.nivel,
            horas_totales: c.horas_totales,
            modalidad: c.modalidad,
            estado_disponibilidad: s.estado_disponibilidad,
            promocion_disponible: s.promocion_disponible,
            precio_matricula_habitual: s.precio_matricula_habitual,
            precio_matricula_vigente: s.precio_matricula_vigente,
            plazas_promocionales_disponibles: s.plazas_promocionales_disponibles,
            plazas_promocionales_max: s.plazas_promocionales_max,
            precio_formacion: c.estado_precio === 'CONFIGURADO' ? Number(c.precio_final) : null,
            url: `${cleanBase}/cursos/${slug}`
          };
        });

      return {
        jsonrpc: '2.0',
        id,
        result: {
          content: [{ type: 'text', text: JSON.stringify({ total: filtered.length, cursos: filtered }, null, 2) }]
        }
      };
    }

    if (toolName === 'get_course_details') {
      const identifier = String(args.identifier || '').trim().toLowerCase();
      if (!identifier) {
        return {
          jsonrpc: '2.0',
          id,
          error: { code: -32602, message: 'Missing required argument: identifier' }
        };
      }
      const courses = (await fetchCourses()) || [];
      const found = courses.find(
        (c) =>
          String(c.codigo || '').toLowerCase() === identifier ||
          String(c.slug || '').toLowerCase() === identifier ||
          String(c.id || '').toLowerCase() === identifier
      );
      if (!found) {
        return {
          jsonrpc: '2.0',
          id,
          result: {
            isError: true,
            content: [{ type: 'text', text: `No se encontró ningún curso con el identificador "${args.identifier}".` }]
          }
        };
      }
      const s = computeCourseCampaignState(found);
      const slug = found.slug || String(found.id || found.codigo || '').toLowerCase();
      const details = {
        codigo: found.codigo,
        nombre: found.nombre,
        nivel: found.nivel,
        horas_totales: found.horas_totales,
        horas_practicas: found.horas_practicas,
        modalidad: found.modalidad,
        descripcion: found.descripcion,
        estado_disponibilidad: s.estado_disponibilidad,
        mensaje_disponibilidad: s.mensaje_disponibilidad,
        promocion_disponible: s.promocion_disponible,
        precio_matricula_habitual: s.precio_matricula_habitual,
        precio_matricula_vigente: s.precio_matricula_vigente,
        plazas_promocionales_disponibles: s.plazas_promocionales_disponibles,
        plazas_promocionales_max: s.plazas_promocionales_max,
        precio_formacion: found.estado_precio === 'CONFIGURADO' ? Number(found.precio_final) : null,
        url: `${cleanBase}/cursos/${slug}`
      };
      return {
        jsonrpc: '2.0',
        id,
        result: {
          content: [{ type: 'text', text: JSON.stringify(details, null, 2) }]
        }
      };
    }

    return {
      jsonrpc: '2.0',
      id,
      error: { code: -32601, message: `Unknown tool: ${toolName}` }
    };
  }

  return {
    jsonrpc: '2.0',
    id,
    error: { code: -32601, message: `Method not found: ${method}` }
  };
}
