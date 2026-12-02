import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const BASE_URL = process.env.PUBLIC_URL || 'https://penduloformacion.com';

// Official Academy Information for Schema.org & SEO
export const CENTER_INFO = {
  name: 'ACADEMIAS PÉNDULO',
  legalName: 'Academias Péndulo S.L.',
  officialCode: '0400030892',
  description: 'Centro oficial de formación profesional privada homologado por la Junta de Andalucía y el SEPE, especializado en automoción, Certificados Profesionales de Grado C en FP Dual, diagnosis avanzada, vehículos híbridos y eléctricos, y prevención de riesgos laborales.',
  address: {
    streetAddress: 'Carrera Doctoral 26',
    postalCode: '04005',
    addressLocality: 'Almería',
    addressRegion: 'Almería, Andalucía',
    addressCountry: 'ES'
  },
  telephone: '+34 620 35 16 22',
  phoneClean: '+34620351622',
  landline: '+34 950 25 30 25',
  landlineClean: '+34950253025',
  email: 'info@penduloformacion.com',
  secondaryEmail: 'info.academiaspendulo@gmail.com',
  openingHours: 'Mo-Fr 08:30-20:30',
  geo: {
    latitude: 36.8381,
    longitude: -2.4597
  },
  sameAs: [
    'https://www.instagram.com/academias.pendulo/',
    'https://www.google.com/maps/search/?api=1&query=Academias+Pendulo+Carrera+Doctoral+26+04005+Almeria'
  ],
  url: BASE_URL,
  logo: 'https://res.cloudinary.com/dj3wfhav2/image/upload/v1788989228/Man_recording_vlog_in_refuge_202609052350_xgqnrb.jpg',
  defaultOgImage: 'https://res.cloudinary.com/dj3wfhav2/image/upload/v1788989687/Modern_car_in_calibration_bay_202609092333_srugod.jpg'
};

function escapeHtml(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function getIndexHtmlTemplate() {
  const distPath = path.join(__dirname, 'dist', 'index.html');
  if (fs.existsSync(distPath)) {
    return fs.readFileSync(distPath, 'utf8');
  }
  const rootPath = path.join(__dirname, 'index.html');
  if (fs.existsSync(rootPath)) {
    return fs.readFileSync(rootPath, 'utf8');
  }
  return '<!doctype html><html lang="es"><head><meta charset="UTF-8"><title>Academias Péndulo</title></head><body><div id="root"></div></body></html>';
}

/**
 * Generate Schema.org JSON-LD graph for EducationalOrganization / LocalBusiness
 */
export function getOrganizationSchema(baseUrl = BASE_URL) {
  const cleanBase = baseUrl.replace(/\/$/, '');
  return {
    '@type': ['EducationalOrganization', 'LocalBusiness'],
    '@id': `${cleanBase}/#organization`,
    'name': CENTER_INFO.name,
    'legalName': CENTER_INFO.legalName,
    'alternateName': 'Academias Péndulo Almería',
    'identifier': CENTER_INFO.officialCode,
    'url': `${cleanBase}/`,
    'logo': {
      '@type': 'ImageObject',
      'url': CENTER_INFO.logo,
      'caption': 'Logotipo Oficial de Academias Péndulo Almería'
    },
    'image': CENTER_INFO.defaultOgImage,
    'description': CENTER_INFO.description,
    'telephone': CENTER_INFO.telephone,
    'email': CENTER_INFO.email,
    'priceRange': '€€',
    'sameAs': CENTER_INFO.sameAs,
    'areaServed': {
      '@type': 'City',
      'name': 'Almería',
      'addressCountry': 'ES'
    },
    'address': {
      '@type': 'PostalAddress',
      'streetAddress': CENTER_INFO.address.streetAddress,
      'postalCode': CENTER_INFO.address.postalCode,
      'addressLocality': CENTER_INFO.address.addressLocality,
      'addressRegion': CENTER_INFO.address.addressRegion,
      'addressCountry': CENTER_INFO.address.addressCountry
    },
    'geo': {
      '@type': 'GeoCoordinates',
      'latitude': CENTER_INFO.geo.latitude,
      'longitude': CENTER_INFO.geo.longitude
    },
    'contactPoint': [
      {
        '@type': 'ContactPoint',
        'telephone': CENTER_INFO.telephone,
        'email': CENTER_INFO.email,
        'contactType': 'admissions',
        'areaServed': 'ES',
        'availableLanguage': ['Spanish']
      },
      {
        '@type': 'ContactPoint',
        'telephone': CENTER_INFO.landline,
        'email': CENTER_INFO.email,
        'contactType': 'customer service',
        'areaServed': 'ES',
        'availableLanguage': ['Spanish']
      }
    ],
    'openingHoursSpecification': [
      {
        '@type': 'OpeningHoursSpecification',
        'dayOfWeek': ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
        'opens': '08:30',
        'closes': '20:30'
      }
    ],
    'hasCredential': {
      '@type': 'EducationalOccupationalCredential',
      'credentialCategory': 'Centro Homologado Junta de Andalucía y SEPE',
      'recognizedBy': {
        '@type': 'GovernmentOrganization',
        'name': 'Junta de Andalucía - Consejería de Empleo, Empresa y Trabajo Autónomo'
      }
    }
  };
}

/**
 * Render single course page HTML with SSR metadata, schema.org and semantic pre-rendered body
 */
export function renderCoursePage(course, baseUrl = BASE_URL) {
  let template = getIndexHtmlTemplate();

  const courseUrl = `${baseUrl}/cursos/${course.slug}`;
  const title = course.meta_title || `${course.nombre} en Almería | Academias Péndulo`;
  const description = course.meta_description || course.descripcion || `Información oficial del curso ${course.nombre} en Academias Péndulo Almería.`;
  const ogImage = course.og_image || CENTER_INFO.defaultOgImage;
  const altText = course.alt_text || `Curso ${course.nombre} en taller de Academias Péndulo Almería`;
  const isIndexable = course.indexable === 1 && course.estado_publicacion === 'PUBLICADO';
  const robotsDirective = isIndexable ? 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1' : 'noindex, nofollow';

  // Format price
  let offerSchema = null;
  if (course.estado_precio === 'CONFIGURADO' && course.precio_final !== null && course.precio_final !== undefined) {
    offerSchema = {
      '@type': 'Offer',
      'price': String(course.precio_final),
      'priceCurrency': 'EUR',
      'availability': course.estado_disponibilidad === 'ABIERTA' ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
      'url': courseUrl,
      'validFrom': course.fecha_apertura_inscripcion || undefined
    };
  } else {
    offerSchema = {
      '@type': 'Offer',
      'price': '0.00',
      'priceCurrency': 'EUR',
      'availability': course.estado_disponibilidad === 'ABIERTA' ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
      'url': courseUrl,
      'priceSpecification': {
        '@type': 'PriceSpecification',
        'priceCurrency': 'EUR',
        'description': 'Formación privada de pago — consultar tarifa vigente en Secretaría'
      }
    };
  }

  // Schema.org JSON-LD
  const schemaGraph = {
    '@context': 'https://schema.org',
    '@graph': [
      getOrganizationSchema(baseUrl),
      {
        '@type': 'BreadcrumbList',
        '@id': `${courseUrl}#breadcrumb`,
        'itemListElement': [
          {
            '@type': 'ListItem',
            'position': 1,
            'name': 'Inicio',
            'item': `${baseUrl}/`
          },
          {
            '@type': 'ListItem',
            'position': 2,
            'name': 'Catálogo de Cursos',
            'item': `${baseUrl}/cursos`
          },
          {
            '@type': 'ListItem',
            'position': 3,
            'name': course.nombre,
            'item': courseUrl
          }
        ]
      },
      {
        '@type': 'Course',
        '@id': `${courseUrl}#course`,
        'name': course.nombre,
        'courseCode': course.codigo,
        'description': course.descripcion,
        'provider': {
          '@id': `${baseUrl}/#organization`
        },
        'educationalCredentialAwarded': course.nivel || 'Especialidad Oficial Autorizada',
        'hasCourseInstance': {
          '@type': 'CourseInstance',
          'courseMode': course.modalidad || 'Presencial',
          'courseWorkload': `PT${course.horas_totales || 40}H`,
          'location': {
            '@type': 'Place',
            'name': 'Sede Principal Academias Péndulo',
            'address': {
              '@type': 'PostalAddress',
              'streetAddress': CENTER_INFO.address.streetAddress,
              'postalCode': CENTER_INFO.address.postalCode,
              'addressLocality': CENTER_INFO.address.addressLocality,
              'addressRegion': CENTER_INFO.address.addressRegion,
              'addressCountry': 'ES'
            }
          },
          'offers': offerSchema
        }
      },
      {
        '@type': 'FAQPage',
        '@id': `${courseUrl}#faq`,
        'mainEntity': [
          {
            '@type': 'Question',
            'name': `¿Dónde se imparte el curso de ${course.nombre}?`,
            'acceptedAnswer': {
              '@type': 'Answer',
              'text': `El curso se imparte en modalidad ${course.modalidad} en las instalaciones homologadas de Academias Péndulo en Carrera Doctoral 26, 04005 Almería (Centro Homologado Nº 0400030892).`
            }
          },
          {
            '@type': 'Question',
            'name': `¿Cuántas horas de duración tiene este curso?`,
            'acceptedAnswer': {
              '@type': 'Answer',
              'text': `El curso consta de ${course.horas_totales} horas lectivas oficiales, incluyendo ${course.horas_practicas || 0} horas de prácticas reales en taller con equipamiento técnico.`
            }
          },
          {
            '@type': 'Question',
            'name': `¿Cómo puedo solicitar plaza o consultar la matrícula?`,
            'acceptedAnswer': {
              '@type': 'Answer',
              'text': `Puedes solicitar información o formalizar tu preinscripción a través de nuestra web oficial, llamando al teléfono 620 351 622 o acudiendo a nuestras oficinas en Almería. Las solicitudes son revisadas por Secretaría.`
            }
          },
          {
            '@type': 'Question',
            'name': `¿Puedo solicitar información si la matrícula aparece como cerrada?`,
            'acceptedAnswer': {
              '@type': 'Answer',
              'text': `Sí. Cuando un curso tiene matrícula cerrada, la ficha informativa permanece pública y puedes dejar tus datos para que secretaría te avise prioritariamente de la apertura de la próxima convocatoria.`
            }
          }
        ]
      }
    ]
  };

  // Replace Title
  template = template.replace(/<title>.*?<\/title>/i, `<title>${escapeHtml(title)}</title>`);

  // Replace or inject Description
  if (template.includes('name="description"')) {
    template = template.replace(/<meta name="description" content=".*?"\s*\/?>/i, `<meta name="description" content="${escapeHtml(description)}" />`);
  } else {
    template = template.replace('</head>', `  <meta name="description" content="${escapeHtml(description)}" />\n</head>`);
  }

  // Canonical tag
  const canonicalTag = `  <link rel="canonical" href="${courseUrl}" />\n`;

  // Robots meta
  const robotsTag = `  <meta name="robots" content="${robotsDirective}" />\n`;

  // Open Graph & Twitter Cards
  const socialMeta = `
  <!-- Metadatos Open Graph y Redes Sociales -->
  <meta property="og:title" content="${escapeHtml(title)}" />
  <meta property="og:description" content="${escapeHtml(description)}" />
  <meta property="og:url" content="${courseUrl}" />
  <meta property="og:type" content="website" />
  <meta property="og:site_name" content="Academias Péndulo" />
  <meta property="og:locale" content="es_ES" />
  <meta property="og:image" content="${ogImage}" />
  <meta property="og:image:alt" content="${escapeHtml(altText)}" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="${escapeHtml(title)}" />
  <meta name="twitter:description" content="${escapeHtml(description)}" />
  <meta name="twitter:image" content="${ogImage}" />
  <meta name="twitter:image:alt" content="${escapeHtml(altText)}" />

  <!-- Verificación para herramientas webmaster si están configuradas -->
  ${process.env.GOOGLE_SITE_VERIFICATION ? `<meta name="google-site-verification" content="${process.env.GOOGLE_SITE_VERIFICATION}" />` : ''}
  ${process.env.BING_SITE_VERIFICATION ? `<meta name="msvalidate.01" content="${process.env.BING_SITE_VERIFICATION}" />` : ''}

  <!-- Datos Estructurados Schema.org JSON-LD -->
  <script type="application/ld+json">
${JSON.stringify(schemaGraph, null, 2)}
  </script>
`;

  // Inject in head before </head>
  template = template.replace('</head>', `${canonicalTag}${robotsTag}${socialMeta}</head>`);

  // Pre-rendered semantic HTML fallback for search engines / AI crawlers (OAI-SearchBot, Bingbot, Googlebot)
  const isAvailable = course.estado_disponibilidad === 'ABIERTA';
  const availabilityText = isAvailable ? 'Matrícula Abierta — Convocatoria disponible' : 'Matrícula Cerrada actualmente — Ficha informativa disponible para consulta y reserva de plaza';
  
  const priceDisplay = (course.estado_precio === 'CONFIGURADO' && course.precio_final !== null)
    ? `${new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR' }).format(course.precio_final)} (IVA incluido)`
    : 'Consultar opciones de subvención o precio en Secretaría';

  const semanticContent = `
    <!-- CONTENIDO SEMÁNTICO PRE-RENDERIZADO PARA BUSCADORES TRADICIONALES Y MOTORES CON IA (ChatGPT Search, Bing, Google) -->
    <main id="seo-prerender-content" class="sr-only-when-js-mounted" style="max-width: 900px; margin: 0 auto; padding: 2rem 1rem; font-family: system-ui, -apple-system, sans-serif; color: #1e293b; line-height: 1.6;">
      <nav aria-label="Migas de pan" style="margin-bottom: 1rem; font-size: 0.875rem; color: #64748b;">
        <a href="${baseUrl}/" style="color: #dc2626; text-decoration: none;">Inicio</a> &gt; 
        <a href="${baseUrl}/cursos" style="color: #dc2626; text-decoration: none;">Cursos de Formación</a> &gt; 
        <span aria-current="page">${escapeHtml(course.nombre)}</span>
      </nav>

      <header style="margin-bottom: 2rem; border-bottom: 1px solid #e2e8f0; pb: 1.5rem;">
        <div style="display: inline-block; background-color: #fee2e2; color: #991b1b; padding: 0.25rem 0.75rem; border-radius: 9999px; font-size: 0.875rem; font-weight: bold; margin-bottom: 0.5rem;">
          Código Oficial: ${escapeHtml(course.codigo)}
        </div>
        <h1 style="font-size: 2rem; font-weight: 800; color: #0f172a; margin-top: 0.5rem; margin-bottom: 0.75rem;">
          ${escapeHtml(course.nombre)}
        </h1>
        <p style="font-size: 1.125rem; color: #475569; margin: 0;">
          ${escapeHtml(course.descripcion)}
        </p>
      </header>

      <section aria-labelledby="sec-caracteristicas" style="margin-bottom: 2rem;">
        <h2 id="sec-caracteristicas" style="font-size: 1.25rem; font-weight: 700; color: #0f172a;">Características Principales del Curso</h2>
        <ul style="list-style-type: none; padding-left: 0; display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 1rem;">
          <li style="background: #f8fafc; padding: 1rem; border-radius: 0.75rem; border: 1px solid #e2e8f0;">
            <strong>Duración Total:</strong> ${course.horas_totales} horas lectivas oficiales (${course.horas_practicas || 0} horas de prácticas reales en taller).
          </li>
          <li style="background: #f8fafc; padding: 1rem; border-radius: 0.75rem; border: 1px solid #e2e8f0;">
            <strong>Modalidad de Impartición:</strong> ${escapeHtml(course.modalidad || 'Presencial')}.
          </li>
          <li style="background: #f8fafc; padding: 1rem; border-radius: 0.75rem; border: 1px solid #e2e8f0;">
            <strong>Estado de Matrícula:</strong> <span style="color: ${isAvailable ? '#166534' : '#991b1b'}; font-weight: 700;">${availabilityText}</span>.
          </li>
          <li style="background: #f8fafc; padding: 1rem; border-radius: 0.75rem; border: 1px solid #e2e8f0;">
            <strong>Precio Oficial:</strong> ${escapeHtml(priceDisplay)}.
          </li>
          <li style="background: #f8fafc; padding: 1rem; border-radius: 0.75rem; border: 1px solid #e2e8f0;">
            <strong>Centro y Ubicación:</strong> Academias Péndulo, Carrera Doctoral 26, 04005 Almería. Centro Homologado Oficial Nº 0400030892.
          </li>
        </ul>
      </section>

      <section aria-labelledby="sec-objetivos" style="margin-bottom: 2rem;">
        <h2 id="sec-objetivos" style="font-size: 1.25rem; font-weight: 700; color: #0f172a;">Metodología y Objetivos Formativos</h2>
        <p>
          Esta especialidad oficial de formación profesional está orientada a dotar al alumno de competencias técnicas prácticas y operativas directamente aplicables en el entorno productivo de automoción y prevención.
          Las clases prácticas se realizan en nuestras instalaciones dotadas de elevadores, osciloscopios PicoScope, equipos de diagnosis multimarca, analizadores de gases y paneles de calibración ADAS.
        </p>
      </section>

      <section aria-labelledby="sec-faqs" style="margin-bottom: 2rem;">
        <h2 id="sec-faqs" style="font-size: 1.25rem; font-weight: 700; color: #0f172a;">Preguntas Frecuentes sobre el Curso</h2>
        <div style="margin-bottom: 1rem;">
          <h3 style="font-size: 1rem; font-weight: 700; margin-bottom: 0.25rem; color: #1e293b;">¿Dónde estudiar este curso en Almería?</h3>
          <p style="margin: 0; color: #475569;">En la sede central de Academias Péndulo, ubicada en Carrera Doctoral 26, 04005 Almería.</p>
        </div>
        <div style="margin-bottom: 1rem;">
          <h3 style="font-size: 1rem; font-weight: 700; margin-bottom: 0.25rem; color: #1e293b;">¿Cómo solicitar una plaza en este curso?</h3>
          <p style="margin: 0; color: #475569;">Puedes enviar tu solicitud directamente desde esta página, contactar por teléfono en el +34 620 35 16 22 o por correo en info@academiaspendulo.com.</p>
        </div>
        <div style="margin-bottom: 1rem;">
          <h3 style="font-size: 1rem; font-weight: 700; margin-bottom: 0.25rem; color: #1e293b;">¿Puedo pedir información si la convocatoria está cerrada?</h3>
          <p style="margin: 0; color: #475569;">Sí. El cierre de convocatoria no retira la ficha del curso. Puedes inscribirte en lista de espera y secretaría te notificará la próxima fecha de apertura.</p>
        </div>
      </section>

      <footer style="border-top: 1px solid #e2e8f0; padding-top: 1rem; font-size: 0.875rem; color: #64748b;">
        <p><strong>Academias Péndulo</strong> — Centro Oficial de Formación Profesional Privada en Almería (Código de Centro 0400030892). Teléfono: +34 620 35 16 22. Horario: Lunes a Viernes de 08:30 a 20:30 h.</p>
      </footer>
    </main>
  `;

  // Inject semantic fallback inside <div id="root">
  if (template.includes('<div id="root"></div>')) {
    template = template.replace('<div id="root"></div>', `<div id="root">${semanticContent}</div>`);
  } else if (template.includes('<div id="root">')) {
    template = template.replace('<div id="root">', `<div id="root">${semanticContent}`);
  }

  return template;
}

/**
 * Render Catalog index page HTML (/cursos)
 */
export function renderCatalogPage(courses, baseUrl = BASE_URL) {
  let template = getIndexHtmlTemplate();

  const title = 'Catálogo Oficial de Cursos de Automoción y Formación Profesional en Almería | Academias Péndulo';
  const description = 'Explora nuestro catálogo de 33 especialidades y certificados oficiales en Almería: mecánica, diagnosis, vehículos híbridos y eléctricos, y PRL. Centro 0400030892.';
  const catalogUrl = `${baseUrl}/cursos`;

  // Schema.org ItemList of all published indexable courses
  const itemListElements = courses
    .filter(c => c.indexable === 1 && c.estado_publicacion === 'PUBLICADO')
    .map((c, idx) => ({
      '@type': 'ListItem',
      'position': idx + 1,
      'item': {
        '@type': 'Course',
        '@id': `${baseUrl}/cursos/${c.slug}#course`,
        'name': c.nombre,
        'courseCode': c.codigo,
        'description': c.descripcion,
        'url': `${baseUrl}/cursos/${c.slug}`,
        'provider': {
          '@id': `${baseUrl}/#organization`
        }
      }
    }));

  const schemaGraph = {
    '@context': 'https://schema.org',
    '@graph': [
      getOrganizationSchema(baseUrl),
      {
        '@type': 'BreadcrumbList',
        'itemListElement': [
          {
            '@type': 'ListItem',
            'position': 1,
            'name': 'Inicio',
            'item': `${baseUrl}/`
          },
          {
            '@type': 'ListItem',
            'position': 2,
            'name': 'Catálogo de Cursos',
            'item': catalogUrl
          }
        ]
      },
      {
        '@type': 'ItemList',
        '@id': `${catalogUrl}#itemlist`,
        'name': 'Catálogo Oficial de Especialidades Formativas — Academias Péndulo Almería',
        'numberOfItems': itemListElements.length,
        'itemListElement': itemListElements
      }
    ]
  };

  // Replace Title
  template = template.replace(/<title>.*?<\/title>/i, `<title>${escapeHtml(title)}</title>`);

  // Replace or inject Description
  if (template.includes('name="description"')) {
    template = template.replace(/<meta name="description" content=".*?"\s*\/?>/i, `<meta name="description" content="${escapeHtml(description)}" />`);
  } else {
    template = template.replace('</head>', `  <meta name="description" content="${escapeHtml(description)}" />\n</head>`);
  }

  // Canonical tag
  const canonicalTag = `  <link rel="canonical" href="${catalogUrl}" />\n`;
  const robotsTag = `  <meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1" />\n`;

  const socialMeta = `
  <!-- Metadatos Open Graph y Redes Sociales -->
  <meta property="og:title" content="${escapeHtml(title)}" />
  <meta property="og:description" content="${escapeHtml(description)}" />
  <meta property="og:url" content="${catalogUrl}" />
  <meta property="og:type" content="website" />
  <meta property="og:site_name" content="Academias Péndulo" />
  <meta property="og:locale" content="es_ES" />
  <meta property="og:image" content="${CENTER_INFO.defaultOgImage}" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="${escapeHtml(title)}" />
  <meta name="twitter:description" content="${escapeHtml(description)}" />
  <meta name="twitter:image" content="${CENTER_INFO.defaultOgImage}" />

  <!-- Schema.org JSON-LD -->
  <script type="application/ld+json">
${JSON.stringify(schemaGraph, null, 2)}
  </script>
`;

  template = template.replace('</head>', `${canonicalTag}${robotsTag}${socialMeta}</head>`);

  // Semantic course list for robots
  const coursesListHtml = courses
    .filter(c => c.indexable === 1 && c.estado_publicacion === 'PUBLICADO')
    .map(c => `
      <article style="border: 1px solid #e2e8f0; border-radius: 0.75rem; padding: 1.25rem; margin-bottom: 1rem; background: #ffffff;">
        <span style="font-size: 0.75rem; font-weight: bold; background: #fee2e2; color: #991b1b; padding: 0.2rem 0.5rem; border-radius: 0.375rem;">
          ${escapeHtml(c.codigo)}
        </span>
        <h2 style="font-size: 1.25rem; font-weight: 700; margin-top: 0.5rem; margin-bottom: 0.5rem;">
          <a href="${baseUrl}/cursos/${c.slug}" style="color: #0f172a; text-decoration: none;">
            ${escapeHtml(c.nombre)}
          </a>
        </h2>
        <p style="color: #475569; font-size: 0.875rem; margin-bottom: 0.75rem;">
          ${escapeHtml(c.descripcion || '')}
        </p>
        <div style="font-size: 0.8rem; color: #64748b; display: flex; gap: 1rem; flex-wrap: wrap;">
          <span><strong>Duración:</strong> ${c.horas_totales || 40}h (${c.horas_practicas || 0}h prácticas)</span>
          <span><strong>Modalidad:</strong> ${escapeHtml(c.modalidad || 'Presencial')}</span>
          <span><strong>Matrícula:</strong> ${c.estado_disponibilidad === 'ABIERTA' ? 'Abierta' : 'Cerrada'}</span>
        </div>
        <div style="margin-top: 0.75rem;">
          <a href="${baseUrl}/cursos/${c.slug}" style="color: #dc2626; font-weight: 600; text-decoration: underline; font-size: 0.875rem;">
            Ver ficha completa y temario de ${escapeHtml(c.nombre)} &rarr;
          </a>
        </div>
      </article>
    `)
    .join('');

  const semanticCatalog = `
    <main id="seo-prerender-catalog" class="sr-only-when-js-mounted" style="max-width: 1000px; margin: 0 auto; padding: 2rem 1rem; font-family: system-ui, -apple-system, sans-serif; color: #1e293b; line-height: 1.6;">
      <nav aria-label="Migas de pan" style="margin-bottom: 1rem; font-size: 0.875rem; color: #64748b;">
        <a href="${baseUrl}/" style="color: #dc2626; text-decoration: none;">Inicio</a> &gt; 
        <span aria-current="page">Catálogo Oficial de Cursos</span>
      </nav>

      <header style="margin-bottom: 2rem;">
        <h1 style="font-size: 2.25rem; font-weight: 800; color: #0f172a; margin-bottom: 0.5rem;">
          Catálogo Oficial de Cursos y Certificados de Automoción en Almería
        </h1>
        <p style="font-size: 1.125rem; color: #475569;">
          Consulta las 33 especialidades formativas autorizadas en Academias Péndulo (Centro Oficial Nº 0400030892). Formación técnica presencial en Almería con prácticas intensivas en taller.
        </p>
      </header>

      <section aria-label="Listado de especialidades oficiales">
        ${coursesListHtml}
      </section>

      <footer style="margin-top: 3rem; border-top: 1px solid #e2e8f0; padding-top: 1rem; font-size: 0.875rem; color: #64748b;">
        <p><strong>Academias Péndulo</strong> — Sede en Carrera Doctoral 26, 04005 Almería. Tel: +34 620 35 16 22. Email: info@academiaspendulo.com</p>
      </footer>
    </main>
  `;

  if (template.includes('<div id="root"></div>')) {
    template = template.replace('<div id="root"></div>', `<div id="root">${semanticCatalog}</div>`);
  } else if (template.includes('<div id="root">')) {
    template = template.replace('<div id="root">', `<div id="root">${semanticCatalog}`);
  }

  return template;
}

/**
 * Render SSR SEO-optimized page for /formacion-profesional-dual
 */
export function renderFpDualPage(courses = [], baseUrl = BASE_URL) {
  let template = getIndexHtmlTemplate();

  const pageUrl = `${baseUrl}/formacion-profesional-dual`;
  const title = 'Formación Profesional Dual y Certificados Profesionales Grado C en Almería | Academias Péndulo';
  const description = 'Guía oficial de Formación Profesional Dual y Certificados Profesionales de Grado C en automoción en Almería. Niveles 1, 2 y 3, requisitos, equivalencias RD 659/2023 y oferta privada en Academias Péndulo (Centro N.º 0400030892).';
  const ogImage = 'https://res.cloudinary.com/dj3wfhav2/image/upload/v1788989684/Technician_repairing_hybrid_vehi__202609092333_c8zabg.jpg';
  const authorizedCodes = new Set(['TMVG0109', 'TMVG0209', 'TMVG0309', 'TMVG0409', 'TMVG0110']);
  const gradoCCourses = (courses || []).filter(c => authorizedCodes.has(String(c.codigo || '').toUpperCase()));

  const schemaGraph = {
    '@context': 'https://schema.org',
    '@graph': [
      getOrganizationSchema(baseUrl),
      {
        '@type': 'BreadcrumbList',
        '@id': `${pageUrl}#breadcrumb`,
        'itemListElement': [
          { '@type': 'ListItem', 'position': 1, 'name': 'Inicio', 'item': `${baseUrl}/` },
          { '@type': 'ListItem', 'position': 2, 'name': 'Formación Profesional Dual y Grado C', 'item': pageUrl }
        ]
      },
      {
        '@type': 'Article',
        '@id': `${pageUrl}#article`,
        'headline': 'Formación Profesional Dual y Certificados Profesionales de Grado C en Automoción en Almería',
        'description': description,
        'inLanguage': 'es-ES',
        'author': { '@id': `${baseUrl}/#organization` },
        'publisher': { '@id': `${baseUrl}/#organization` },
        'mainEntityOfPage': pageUrl,
        'image': ogImage,
        'about': [
          'Formación Profesional Dual en Almería',
          'Certificados Profesionales de Grado C',
          'Certificados profesionales de mecánica y automoción',
          'Real Decreto 659/2023',
          'Ley Orgánica 3/2022 de Formación Profesional'
        ]
      },
      {
        '@type': 'ItemList',
        '@id': `${pageUrl}#grado-c-catalog`,
        'name': 'Certificados Profesionales de Grado C en Automoción autorizados en Academias Péndulo',
        'numberOfItems': gradoCCourses.length,
        'itemListElement': gradoCCourses.map((c, idx) => ({
          '@type': 'ListItem',
          'position': idx + 1,
          'url': `${baseUrl}/cursos/${c.slug || String(c.codigo || '').toLowerCase()}`,
          'name': `${c.codigo} - ${c.nombre}`
        }))
      },
      {
        '@type': 'FAQPage',
        '@id': `${pageUrl}#faq`,
        'mainEntity': [
          {
            '@type': 'Question',
            'name': '¿Qué es un Certificado Profesional de Grado C en automoción?',
            'acceptedAnswer': {
              '@type': 'Answer',
              'text': 'Es una oferta oficial del Sistema de Formación Profesional (RD 659/2023) compuesta por módulos profesionales y fase de formación en empresa (FP Dual), con validez en toda España en niveles 1, 2 y 3.'
            }
          },
          {
            '@type': 'Question',
            'name': '¿Los antiguos certificados de profesionalidad siguen siendo válidos?',
            'acceptedAnswer': {
              '@type': 'Answer',
              'text': 'Sí. Conservan plena validez oficial en toda España y son equivalentes a los actuales Certificados Profesionales de Grado C en su mismo nivel (1, 2 o 3).'
            }
          },
          {
            '@type': 'Question',
            'name': '¿Academias Péndulo ofrece formación privada o subvencionada?',
            'acceptedAnswer': {
              '@type': 'Answer',
              'text': 'Academias Péndulo (Centro Autorizado N.º 0400030892 en Almería) ofrece formación privada de pago, no subvencionada, diferenciando claramente sus 5 Certificados Profesionales oficiales de Grado C de sus cursos técnicos privados.'
            }
          }
        ]
      }
    ]
  };

  template = template.replace(/<title>.*?<\/title>/i, `<title>${escapeHtml(title)}</title>`);
  if (template.includes('name="description"')) {
    template = template.replace(/<meta name="description" content=".*?"\s*\/?>/i, `<meta name="description" content="${escapeHtml(description)}" />`);
  } else {
    template = template.replace('</head>', `  <meta name="description" content="${escapeHtml(description)}" />\n</head>`);
  }

  const extraMeta = `
  <link rel="canonical" href="${pageUrl}" />
  <meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1" />
  <meta name="keywords" content="Formación Profesional Dual en Almería, Certificados profesionales de mecánica, FP Grado C en Almería, Certificados profesionales de automoción, Cursos oficiales de mecánica en Almería, Formación profesional de automoción" />
  <meta property="og:title" content="${escapeHtml(title)}" />
  <meta property="og:description" content="${escapeHtml(description)}" />
  <meta property="og:url" content="${pageUrl}" />
  <meta property="og:type" content="article" />
  <meta property="og:site_name" content="Academias Péndulo" />
  <meta property="og:locale" content="es_ES" />
  <meta property="og:image" content="${ogImage}" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="${escapeHtml(title)}" />
  <meta name="twitter:description" content="${escapeHtml(description)}" />
  <meta name="twitter:image" content="${ogImage}" />
  <script type="application/ld+json">
${JSON.stringify(schemaGraph, null, 2)}
  </script>
`;

  template = template.replace('</head>', `${extraMeta}</head>`);

  const semanticFallback = `
    <noscript>
      <main style="max-width: 960px; margin: 2rem auto; padding: 1.5rem; font-family: system-ui, sans-serif;">
        <h1>Formación Profesional Dual y Certificados Profesionales de Grado C en Automoción en Almería</h1>
        <p>${escapeHtml(description)}</p>
        <h2>Certificados Profesionales Oficiales (Grado C) autorizados en Academias Péndulo (Centro N.º 0400030892)</h2>
        <ul>
          ${gradoCCourses.map(c => `<li><a href="/cursos/${escapeHtml(c.slug || String(c.codigo || '').toLowerCase())}">${escapeHtml(c.codigo)} — ${escapeHtml(c.nombre)}</a></li>`).join('\n          ')}
        </ul>
        <p>Sede en Carrera Doctoral 26, 04005 Almería. Teléfonos: 620 351 622 / 950 253 025.</p>
      </main>
    </noscript>
  `;

  if (template.includes('<div id="root"></div>')) {
    template = template.replace('<div id="root"></div>', `<div id="root"></div>${semanticFallback}`);
  }

  return template;
}

/**
 * Render SSR Homepage (/) with full semantic HTML inside <div id="root">,
 * complete JSON-LD (@graph with 4 schema types), canonical, prices without JS,
 * legal/contact links, and lightweight WebMCP bootstrap — React replaces #root
 * instantaneously on client mount with ZERO visual or functional change.
 */
export function renderHomePage(courses = [], campaignConfig = null, baseUrl = BASE_URL) {
  const cleanBase = baseUrl.replace(/\/$/, '');
  let template = getIndexHtmlTemplate();

  const published = courses.filter((c) => c.estado_publicacion === 'PUBLICADO');
  const openCourses = published.filter((c) => c.estado_disponibilidad === 'ABIERTA');
  const promoCourses = openCourses.filter((c) => Boolean(Number(c.promocion_activa)));
  const totalPromoSeatsAvail = promoCourses.reduce(
    (sum, c) => sum + Math.max(0, Number(c.plazas_promocionales_max ?? 15) - Number(c.plazas_promocionales_reservadas ?? 0)),
    0
  );

  const title = 'Academias Péndulo - Formación Profesional Dual y Automoción en Almería';
  const description =
    'Academias Péndulo en Almería (Centro Autorizado N.º 0400030892). Formación privada de pago: Certificados Profesionales de Grado C en automoción, FP Dual, 33 especialidades prácticas y Oferta de Apertura con Matrícula Gratis (0 €, antes 250 €).';

  const courseOffersSchema = published.slice(0, 15).map((c, idx) => {
    const slug = c.slug || String(c.id || c.codigo || '').toLowerCase();
    const isPromo = c.estado_disponibilidad === 'ABIERTA' && Boolean(Number(c.promocion_activa));
    const configuredPrice =
      c.estado_precio === 'CONFIGURADO' && c.precio_final !== null && Number(c.precio_final) > 0
        ? Number(c.precio_final)
        : null;
    const offerPrice = configuredPrice !== null ? String(configuredPrice) : isPromo ? '0' : '250';
    return {
      '@type': 'ListItem',
      position: idx + 1,
      item: {
        '@type': 'Course',
        name: c.nombre,
        courseCode: c.codigo,
        description: c.descripcion || `Especialidad práctica en ${c.nombre} en Academias Péndulo Almería.`,
        url: `${cleanBase}/cursos/${slug}`,
        provider: { '@id': `${cleanBase}/#organization` },
        offers: {
          '@type': 'Offer',
          price: offerPrice,
          priceCurrency: 'EUR',
          availability: c.estado_disponibilidad === 'ABIERTA' ? 'https://schema.org/InStock' : 'https://schema.org/PreOrder',
          url: `${cleanBase}/cursos/${slug}`
        }
      }
    };
  });

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      getOrganizationSchema(cleanBase),
      {
        '@type': 'WebSite',
        '@id': `${cleanBase}/#website`,
        url: `${cleanBase}/`,
        name: 'Academias Péndulo',
        inLanguage: 'es-ES',
        publisher: { '@id': `${cleanBase}/#organization` },
        potentialAction: {
          '@type': 'SearchAction',
          target: `${cleanBase}/cursos?q={search_term_string}`,
          'query-input': 'required name=search_term_string'
        }
      },
      {
        '@type': 'ItemList',
        '@id': `${cleanBase}/#catalog`,
        name: 'Catálogo de Cursos y Certificados Profesionales de Automoción en Almería',
        numberOfItems: published.length,
        itemListElement: courseOffersSchema
      },
      {
        '@type': 'FAQPage',
        '@id': `${cleanBase}/#faq`,
        mainEntity: [
          {
            '@type': 'Question',
            name: '¿Cuál es el precio de la matrícula en Academias Péndulo?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'La matrícula habitual tiene un precio de 250 €. Con la Oferta Especial de Apertura la matrícula es gratis (0 €) para las primeras 15 plazas promocionales de cada curso. La gratuidad aplica exclusivamente a la matrícula, no al importe total de la formación privada.'
            }
          },
          {
            '@type': 'Question',
            name: '¿Academias Péndulo es un centro oficial homologado?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'Sí. Academias Péndulo cuenta con el código de Centro Autorizado N.º 0400030892 en Almería para impartir formación profesional privada de pago y Certificados Profesionales oficiales de Grado C en automoción.'
            }
          },
          {
            '@type': 'Question',
            name: '¿Dónde está ubicada Academias Péndulo y cuáles son los teléfonos de secretaría?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'Nuestra sede y talleres están en Carrera Doctoral 26, 04005 Almería. Puedes llamar al 620 351 622 (también WhatsApp) o al 950 253 025, o escribir a info@penduloformacion.com.'
            }
          }
        ]
      }
    ]
  };

  // Update title & meta description safely without removing Vite script/css tags
  template = template.replace(/<title>.*?<\/title>/is, `<title>${escapeHtml(title)}</title>`);
  if (!/<link[^>]+rel=["']canonical["']/i.test(template)) {
    const extraHead = `
    <link rel="canonical" href="${cleanBase}/" />
    <meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1" />
    <meta property="og:url" content="${cleanBase}/" />
    <meta property="og:image" content="${CENTER_INFO.defaultOgImage}" />
    <link rel="alternate" type="text/markdown" href="${cleanBase}/llms.txt" title="Academias Péndulo — llms.txt" />
    <script type="application/ld+json">${JSON.stringify(jsonLd)}</script>
    <script>(function(){try{if(typeof navigator!=='undefined'&&navigator.modelContext&&!window.__penduloWebMcpRegistered){window.__penduloWebMcpRegistered=true;var mc=navigator.modelContext;var defs=[{name:'search_courses',description:'Buscar cursos y certificados profesionales de automoción en Academias Péndulo (Almería)',inputSchema:{type:'object',properties:{query:{type:'string'},only_open:{type:'boolean'}}},execute:async function(a){var r=await fetch('/api/public/courses');var d=await r.json();var q=String((a&&a.query)||'').toLowerCase();return d.filter(function(c){return(!q||(String(c.nombre||'').toLowerCase().includes(q)||String(c.codigo||'').toLowerCase().includes(q)))&&(!a||!a.only_open||c.estado_disponibilidad==='ABIERTA');}).slice(0,20);}},{name:'get_opening_campaign_status',description:'Consultar estado real de la Oferta de Apertura (Matrícula Gratis 0 € antes 250 €) y plazas disponibles',inputSchema:{type:'object',properties:{}},execute:async function(){var r=await fetch('/api/public/campaign-config');return await r.json();}},{name:'get_academy_contact',description:'Obtener teléfonos, correo, dirección y horario de Academias Péndulo en Almería',inputSchema:{type:'object',properties:{}},execute:async function(){return{name:'ACADEMIAS PÉNDULO',officialCode:'0400030892',phones:['+34 620 35 16 22','+34 950 25 30 25'],email:'info@penduloformacion.com',address:'Carrera Doctoral 26, 04005 Almería',instagram:'https://www.instagram.com/academias.pendulo/'};}}];if(typeof mc.registerTool==='function'){defs.forEach(function(t){try{mc.registerTool(t);}catch(e){}});}else if(typeof mc.provideContext==='function'){try{mc.provideContext({tools:defs});}catch(e){}}}}catch(e){}})();</script>
`;
    template = template.replace('</head>', `${extraHead}</head>`);
  }

  // Concise, token-efficient semantic HTML inside #root (replaced immediately by React in real browsers)
  const courseListHtml = published
    .map((c) => {
      const slug = c.slug || String(c.id || c.codigo || '').toLowerCase();
      const hours = c.horas_totales ? `${c.horas_totales} h` : 'Consultar';
      const isPromo = c.estado_disponibilidad === 'ABIERTA' && Boolean(Number(c.promocion_activa));
      const availPromo = Math.max(0, Number(c.plazas_promocionales_max ?? 15) - Number(c.plazas_promocionales_reservadas ?? 0));
      const matriculaLabel = isPromo
        ? `Matrícula: 0 € (antes 250 €, ${availPromo} plazas promo)`
        : 'Matrícula habitual: 250 €';
      const feeLabel =
        c.estado_precio === 'CONFIGURADO' && c.precio_final !== null && Number(c.precio_final) > 0
          ? ` · Precio formación: ${Number(c.precio_final).toFixed(0)} €`
          : '';
      return `<li><a href="/cursos/${escapeHtml(slug)}"><strong>${escapeHtml(c.codigo)} — ${escapeHtml(c.nombre)}</strong></a> (${escapeHtml(hours)} · ${escapeHtml(c.estado_disponibilidad || 'ABIERTA')} · ${escapeHtml(matriculaLabel)}${escapeHtml(feeLabel)})</li>`;
    })
    .join('\n          ');

  const ssrBody = `<div class="max-w-5xl mx-auto px-6 py-10 bg-white text-slate-900 font-sans">
    <header class="border-b border-slate-200 pb-4 mb-8">
      <nav aria-label="Navegación principal" class="flex flex-wrap gap-4 text-sm font-semibold">
        <a href="/">Inicio</a>
        <a href="/cursos">Catálogo de Cursos y Precios</a>
        <a href="/formacion-profesional-dual">FP Dual · Grado C</a>
        <a href="/nosotros">Sobre Nosotros</a>
        <a href="/contacto">Contacto</a>
      </nav>
    </header>
    <main>
      <h1 class="text-3xl font-bold mb-4">Academias Péndulo — Formación Profesional Dual y Automoción en Almería</h1>
      <p class="mb-6">${escapeHtml(description)}</p>

      <section class="mb-8">
        <h2 class="text-2xl font-bold mb-2">Oferta Especial de Apertura — Matrícula Gratis (Antes 250 € — Ahora 0 €)</h2>
        <p>Matrícula abierta en <strong>${openCourses.length} especialidades</strong> (${promoCourses.length} cursos en promoción · ${totalPromoSeatsAvail} plazas promocionales disponibles, límite de 15 plazas por curso). La gratuidad corresponde exclusivamente a la cuota de matrícula (habitualmente 250 €, ahora 0 €), no al importe completo de la formación privada.</p>
      </section>

      <section class="mb-8">
        <h2 class="text-2xl font-bold mb-2">Formación Profesional Dual y Certificados Profesionales de Grado C</h2>
        <p>Impartimos Certificados Profesionales oficiales de Grado C en electromecánica, electricidad del vehículo, motor, transmisión y carrocería, combinando formación práctica en talleres propios con formación en empresa. <a href="/formacion-profesional-dual">Descubre qué es la FP Dual y el Grado C</a>.</p>
      </section>

      <section class="mb-8">
        <h2 class="text-2xl font-bold mb-3">Catálogo de Especialidades, Tarifas y Disponibilidad (${published.length} cursos)</h2>
        <form action="/cursos" method="get" toolname="search_courses" tooldescription="Buscar cursos y certificados profesionales de automoción en Academias Péndulo Almería" class="mb-4">
          <label for="q-courses">Buscar especialidad:</label>
          <input id="q-courses" name="q" type="search" placeholder="Ej. TMVG0209, híbridos, diagnosis, motor..." />
          <button type="submit">Buscar cursos</button>
        </form>
        <ul class="space-y-2 text-sm">
          ${courseListHtml}
        </ul>
      </section>

      <section class="mb-8">
        <h2 class="text-2xl font-bold mb-2">Preguntas Frecuentes</h2>
        <h3 class="font-semibold">¿Los cursos son públicos o privados?</h3>
        <p class="mb-2">Academias Péndulo es un centro privado autorizado (N.º ${CENTER_INFO.officialCode}) que imparte formación privada de pago en Almería.</p>
        <h3 class="font-semibold">¿Qué incluye la Oferta Especial de Apertura?</h3>
        <p>Descuento del 100 % en la cuota de matrícula (de 250 € a 0 €) para las 15 primeras plazas promocionales de cada especialidad.</p>
      </section>

      <section class="mb-8">
        <h2 class="text-2xl font-bold mb-2">Contacto y Ubicación en Almería</h2>
        <address class="not-italic">
          <strong>${CENTER_INFO.legalName}</strong> (Centro Autorizado N.º ${CENTER_INFO.officialCode})<br />
          ${CENTER_INFO.address.streetAddress}, ${CENTER_INFO.address.postalCode} ${CENTER_INFO.address.addressLocality}, España<br />
          Teléfono / WhatsApp: <a href="tel:${CENTER_INFO.phoneClean}">${CENTER_INFO.telephone}</a> · Teléfono fijo: <a href="tel:${CENTER_INFO.landlineClean}">${CENTER_INFO.landline}</a><br />
          Correo electrónico: <a href="mailto:${CENTER_INFO.email}">${CENTER_INFO.email}</a><br />
          Horario de secretaría: Lunes a Viernes de 08:30 a 20:30.
        </address>
      </section>
    </main>
    <footer class="border-t border-slate-200 pt-4 text-xs text-slate-600 flex flex-wrap gap-4">
      <a href="/nosotros">Sobre Nosotros</a>
      <a href="/contacto">Contacto</a>
      <a href="/aviso-legal">Aviso Legal</a>
      <a href="/privacidad">Política de Privacidad</a>
      <a href="/cookies">Política de Cookies</a>
      <a href="/cursos">Catálogo de Cursos</a>
      <a href="/formacion-profesional-dual">FP Dual Grado C</a>
      <a href="/llms.txt">llms.txt</a>
      <a href="https://www.instagram.com/academias.pendulo/" rel="noopener noreferrer">Instagram</a>
    </footer>
  </div>`;

  if (template.includes('<div id="root"></div>')) {
    template = template.replace('<div id="root"></div>', `<div id="root">${ssrBody}</div>`);
  }

  return template;
}

/**
 * Render clean standalone SSR pages for /nosotros, /contacto, /aviso-legal, /privacidad, /cookies
 */
export function renderInfoSubpage(pageKey, baseUrl = BASE_URL) {
  const cleanBase = baseUrl.replace(/\/$/, '');
  const pages = {
    nosotros: {
      path: '/nosotros',
      schemaType: 'AboutPage',
      title: 'Sobre Nosotros — Centro Oficial 0400030892 | Academias Péndulo Almería',
      description:
        'Conoce Academias Péndulo en Almería (Centro Autorizado N.º 0400030892): talleres equipados de automoción, Certificados Profesionales de Grado C en FP Dual y formación técnica especializada.',
      heading: 'Sobre Academias Péndulo — Centro Oficial N.º 0400030892',
      body: `
        <p><strong>${CENTER_INFO.legalName}</strong> es un centro privado autorizado de Formación Profesional en Almería (código oficial <strong>${CENTER_INFO.officialCode}</strong>) especializado en el sector de la automoción, electromecánica, diagnosis avanzada, vehículos híbridos y eléctricos, y prevención de riesgos laborales.</p>
        <h2>Metodología práctica y talleres propios</h2>
        <p>Nuestra formación es presencial, privada de pago y orientada a la práctica real en taller con equipamiento de diagnosis profesional, bancos de pruebas y vehículos reales en nuestras instalaciones de Carrera Doctoral 26, Almería.</p>
        <h2>Oferta formativa y tarifas transparentes</h2>
        <p>Impartimos 33 especialidades técnicas y Certificados Profesionales de Grado C en modalidad de Formación Profesional Dual. La matrícula habitual es de 250 €, actualmente bonificada a <strong>0 € (Matrícula Gratis)</strong> en la Oferta Especial de Apertura para las primeras 15 plazas por curso.</p>
        <p><a href="/cursos">Ver catálogo completo de cursos y precios</a> · <a href="/formacion-profesional-dual">Guía de FP Dual y Grado C</a></p>
      `
    },
    contacto: {
      path: '/contacto',
      schemaType: 'ContactPage',
      title: 'Contacto y Ubicación en Almería | Academias Péndulo',
      description:
        'Contacta con la secretaría de Academias Péndulo en Carrera Doctoral 26, 04005 Almería. Teléfonos 620 351 622 y 950 253 025, correo info@penduloformacion.com.',
      heading: 'Contacto y Ubicación — Academias Péndulo Almería',
      body: `
        <p>Atendemos consultas sobre matrículas, horarios, requisitos de acceso y Certificados Profesionales de Grado C de lunes a viernes de 08:30 a 20:30.</p>
        <h2>Datos oficiales de contacto</h2>
        <address style="font-style: normal; line-height: 1.8;">
          <strong>Centro:</strong> ${CENTER_INFO.legalName} (Centro Autorizado N.º ${CENTER_INFO.officialCode})<br />
          <strong>Dirección:</strong> ${CENTER_INFO.address.streetAddress}, ${CENTER_INFO.address.postalCode} ${CENTER_INFO.address.addressLocality}, España<br />
          <strong>Teléfono móvil y WhatsApp:</strong> <a href="tel:${CENTER_INFO.phoneClean}">${CENTER_INFO.telephone}</a><br />
          <strong>Teléfono fijo secretaría:</strong> <a href="tel:${CENTER_INFO.landlineClean}">${CENTER_INFO.landline}</a><br />
          <strong>Correo electrónico:</strong> <a href="mailto:${CENTER_INFO.email}">${CENTER_INFO.email}</a> (alternativo: <a href="mailto:${CENTER_INFO.secondaryEmail}">${CENTER_INFO.secondaryEmail}</a>)<br />
          <strong>Instagram oficial:</strong> <a href="https://www.instagram.com/academias.pendulo/" rel="noopener noreferrer">@academias.pendulo</a><br />
          <strong>Cómo llegar:</strong> <a href="https://www.google.com/maps/search/?api=1&query=Academias+Pendulo+Carrera+Doctoral+26+04005+Almeria" rel="noopener noreferrer">Abrir en Google Maps</a>
        </address>
      `
    },
    'aviso-legal': {
      path: '/aviso-legal',
      schemaType: 'WebPage',
      title: 'Aviso Legal | Academias Péndulo',
      description: 'Aviso legal, datos identificativos y condiciones generales de uso del portal oficial de Academias Péndulo en Almería.',
      heading: 'Aviso Legal',
      body: `
        <h2>1. Datos identificativos</h2>
        <p>En cumplimiento de la Ley 34/2002 (LSSI-CE), se informa que el titular de este sitio web es <strong>${CENTER_INFO.legalName}</strong>, Centro Autorizado de Formación Profesional N.º <strong>${CENTER_INFO.officialCode}</strong>, con domicilio en ${CENTER_INFO.address.streetAddress}, ${CENTER_INFO.address.postalCode} ${CENTER_INFO.address.addressLocality} (España).</p>
        <p>Contacto: <a href="mailto:${CENTER_INFO.email}">${CENTER_INFO.email}</a> · Teléfonos: <a href="tel:${CENTER_INFO.phoneClean}">${CENTER_INFO.telephone}</a> / <a href="tel:${CENTER_INFO.landlineClean}">${CENTER_INFO.landline}</a>.</p>
        <h2>2. Naturaleza de la formación</h2>
        <p>Academias Péndulo imparte formación privada de pago (no subvencionada). Las ofertas promocionales de matrícula (como la Oferta Especial de Apertura de 0 € frente a 250 € habitual) aplican exclusivamente a la cuota de matrícula en los términos publicados y no al importe completo del curso.</p>
      `
    },
    privacidad: {
      path: '/privacidad',
      schemaType: 'WebPage',
      title: 'Política de Privacidad | Academias Péndulo',
      description: 'Información sobre el tratamiento de datos personales conforme al RGPD y LOPDGDD en Academias Péndulo.',
      heading: 'Política de Privacidad',
      body: `
        <h2>1. Responsable del tratamiento</h2>
        <p><strong>${CENTER_INFO.legalName}</strong> · ${CENTER_INFO.address.streetAddress}, ${CENTER_INFO.address.postalCode} ${CENTER_INFO.address.addressLocality} · Email: <a href="mailto:${CENTER_INFO.email}">${CENTER_INFO.email}</a>.</p>
        <h2>2. Finalidad y legitimación</h2>
        <p>Tratamos los datos personales facilitados en los formularios de información y solicitud de matrícula únicamente para responder a su consulta, verificar requisitos académicos y formalizar la inscripción conforme al Reglamento (UE) 2016/679 (RGPD) y la Ley Orgánica 3/2018 (LOPDGDD).</p>
        <h2>3. Derechos</h2>
        <p>Puede ejercer sus derechos de acceso, rectificación, supresión, limitación y oposición escribiendo a <a href="mailto:${CENTER_INFO.email}">${CENTER_INFO.email}</a>.</p>
      `
    },
    cookies: {
      path: '/cookies',
      schemaType: 'WebPage',
      title: 'Política de Cookies | Academias Péndulo',
      description: 'Información sobre el uso de cookies técnicas y de sesión en el sitio web de Academias Péndulo.',
      heading: 'Política de Cookies',
      body: `
        <h2>Uso de cookies</h2>
        <p>Este sitio web utiliza cookies técnicas estrictamente necesarias para el funcionamiento del portal, la seguridad de los formularios y la sesión autenticada del Campus Virtual. No utilizamos redes publicitarias invasivas de terceros.</p>
        <p>Para cualquier duda sobre privacidad o cookies puede escribir a <a href="mailto:${CENTER_INFO.email}">${CENTER_INFO.email}</a>.</p>
      `
    }
  };

  const page = pages[pageKey] || pages.nosotros;
  const canonicalUrl = `${cleanBase}${page.path}`;
  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      getOrganizationSchema(cleanBase),
      {
        '@type': page.schemaType,
        '@id': `${canonicalUrl}#webpage`,
        url: canonicalUrl,
        name: page.title,
        description: page.description,
        inLanguage: 'es-ES',
        isPartOf: { '@id': `${cleanBase}/#website` },
        about: { '@id': `${cleanBase}/#organization` }
      }
    ]
  };

  return `<!doctype html>
<html lang="es">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${escapeHtml(page.title)}</title>
    <meta name="description" content="${escapeHtml(page.description)}" />
    <link rel="canonical" href="${canonicalUrl}" />
    <meta name="robots" content="index, follow" />
    <meta property="og:title" content="${escapeHtml(page.title)}" />
    <meta property="og:description" content="${escapeHtml(page.description)}" />
    <meta property="og:url" content="${canonicalUrl}" />
    <meta property="og:type" content="website" />
    <script type="application/ld+json">${JSON.stringify(jsonLd)}</script>
    <style>
      body { font-family: system-ui, -apple-system, sans-serif; margin: 0; color: #0f172a; background: #ffffff; line-height: 1.65; }
      header { border-bottom: 1px solid #e2e8f0; padding: 1rem 1.5rem; background: #ffffff; }
      .wrap { max-width: 860px; margin: 0 auto; padding: 2rem 1.5rem; }
      nav { max-width: 860px; margin: 0 auto; display: flex; flex-wrap: wrap; gap: 1rem; align-items: center; justify-content: space-between; }
      nav a { color: #1e293b; text-decoration: none; font-weight: 600; font-size: 0.92rem; }
      nav a:hover { color: #dc2626; }
      h1 { font-size: 1.9rem; margin: 0 0 1rem; color: #0f172a; }
      h2 { font-size: 1.25rem; margin: 1.75rem 0 0.5rem; color: #dc2626; }
      a { color: #dc2626; }
      footer { border-top: 1px solid #e2e8f0; margin-top: 3rem; padding: 1.5rem; font-size: 0.85rem; color: #475569; }
      .footer-links { max-width: 860px; margin: 0 auto; display: flex; flex-wrap: wrap; gap: 1rem; }
    </style>
  </head>
  <body>
    <header>
      <nav aria-label="Navegación principal">
        <a href="/" style="color:#dc2626;font-weight:800;">ACADEMIAS PÉNDULO</a>
        <div style="display:flex;flex-wrap:wrap;gap:1rem;">
          <a href="/">Inicio</a>
          <a href="/cursos">Cursos y Precios</a>
          <a href="/formacion-profesional-dual">FP Dual · Grado C</a>
          <a href="/nosotros">Nosotros</a>
          <a href="/contacto">Contacto</a>
        </div>
      </nav>
    </header>
    <main class="wrap">
      <h1>${escapeHtml(page.heading)}</h1>
      ${page.body}
    </main>
    <footer>
      <div class="footer-links">
        <a href="/">Inicio</a>
        <a href="/nosotros">Nosotros</a>
        <a href="/contacto">Contacto</a>
        <a href="/aviso-legal">Aviso Legal</a>
        <a href="/privacidad">Política de Privacidad</a>
        <a href="/cookies">Política de Cookies</a>
        <a href="/llms.txt">llms.txt</a>
      </div>
    </footer>
  </body>
</html>`;
}

/**
 * Render real HTTP 404 Not Found HTML page
 */
export function renderNotFoundPage(reqPath = '', baseUrl = BASE_URL) {
  const cleanBase = baseUrl.replace(/\/$/, '');
  return `<!doctype html>
<html lang="es">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Página no encontrada (404) | Academias Péndulo</title>
    <meta name="robots" content="noindex, nofollow" />
    <style>
      body { font-family: system-ui, sans-serif; display: flex; align-items: center; justify-content: center; min-height: 100vh; margin: 0; background: #f8fafc; color: #0f172a; text-align: center; padding: 1.5rem; }
      .card { max-width: 520px; padding: 2.5rem; background: #ffffff; border: 1px solid #e2e8f0; border-radius: 1rem; box-shadow: 0 10px 30px rgba(15,23,42,0.06); }
      h1 { color: #dc2626; font-size: 2rem; margin: 0 0 0.75rem; }
      p { color: #475569; line-height: 1.6; }
      .actions { display: flex; flex-wrap: wrap; gap: 0.75rem; justify-content: center; margin-top: 1.5rem; }
      a { padding: 0.7rem 1.25rem; border-radius: 0.6rem; text-decoration: none; font-weight: 700; font-size: 0.92rem; }
      .primary { background: #dc2626; color: #ffffff; }
      .secondary { background: #f1f5f9; color: #0f172a; }
    </style>
  </head>
  <body>
    <main class="card">
      <h1>404 — Página no encontrada</h1>
      <p>La dirección <code>${escapeHtml(reqPath)}</code> no existe en Academias Péndulo o ha cambiado de ubicación.</p>
      <div class="actions">
        <a class="primary" href="${cleanBase}/">Volver al inicio</a>
        <a class="secondary" href="${cleanBase}/cursos">Ver catálogo de cursos</a>
        <a class="secondary" href="${cleanBase}/contacto">Contacto</a>
      </div>
    </main>
  </body>
</html>`;
}

/**
 * Render dynamic sitemap.xml listing all indexable canonical public pages
 */
export function renderSitemapXml(courses, baseUrl = BASE_URL) {
  const now = new Date().toISOString().split('T')[0];

  const staticUrls = [
    { loc: `${baseUrl}/`, changefreq: 'daily', priority: '1.0', lastmod: now },
    { loc: `${baseUrl}/formacion-profesional-dual`, changefreq: 'weekly', priority: '0.9', lastmod: now },
    { loc: `${baseUrl}/cursos`, changefreq: 'daily', priority: '0.9', lastmod: now },
    { loc: `${baseUrl}/nosotros`, changefreq: 'monthly', priority: '0.7', lastmod: now },
    { loc: `${baseUrl}/contacto`, changefreq: 'monthly', priority: '0.7', lastmod: now },
    { loc: `${baseUrl}/aviso-legal`, changefreq: 'yearly', priority: '0.4', lastmod: now },
    { loc: `${baseUrl}/privacidad`, changefreq: 'yearly', priority: '0.4', lastmod: now },
    { loc: `${baseUrl}/cookies`, changefreq: 'yearly', priority: '0.4', lastmod: now }
  ];

  const courseUrls = courses
    .filter(c => c.indexable === 1 && c.estado_publicacion === 'PUBLICADO' && c.slug)
    .map(c => {
      let modDate = now;
      if (c.actualizado_en) {
        try {
          modDate = new Date(c.actualizado_en).toISOString().split('T')[0];
        } catch (_) {}
      } else if (c.creado_en) {
        try {
          modDate = new Date(c.creado_en).toISOString().split('T')[0];
        } catch (_) {}
      }

      return {
        loc: `${baseUrl}/cursos/${c.slug}`,
        changefreq: 'weekly',
        priority: '0.8',
        lastmod: modDate
      };
    });

  const allUrls = [...staticUrls, ...courseUrls];

  const xmlEntries = allUrls.map(item => `  <url>
    <loc>${item.loc}</loc>
    <lastmod>${item.lastmod}</lastmod>
    <changefreq>${item.changefreq}</changefreq>
    <priority>${item.priority}</priority>
  </url>`).join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${xmlEntries}
</urlset>`;
}

/**
 * Render compliant robots.txt with search engine & AI crawler permissions
 */
export function renderRobotsTxt(baseUrl = BASE_URL) {
  const cleanBase = baseUrl.replace(/\/$/, '');
  return `# ==============================================================================
# ROBOTS.TXT — ACADEMIAS PÉNDULO (${cleanBase})
# Configuración técnica de rastreo, Content Signals e indexación para buscadores y motores de IA
# ==============================================================================

# 1. Reglas generales y Content Signals para buscadores y agentes de IA
User-agent: *
Content-Signal: ai-train=yes, search=yes, ai-input=yes
Allow: /
Allow: /formacion-profesional-dual
Allow: /cursos
Allow: /cursos/*
Allow: /contacto
Allow: /nosotros
Allow: /aviso-legal
Allow: /privacidad
Allow: /cookies
Allow: /llms.txt
Allow: /llms-full.txt
Allow: /.well-known/mcp/server-card.json
Allow: /.well-known/mcp.json
Allow: /api/mcp
Allow: /api/public/
Allow: /solicitud-inscripcion

# Rutas privadas, administrativas y operativas excluidas de la indexación pública
Disallow: /api/admin/
Disallow: /api/campus/
Disallow: /api/auth/
Disallow: /admin
Disallow: /campus
Disallow: /activar-cuenta
Disallow: /uploads/private/
Disallow: /uploads/justificantes/

# 2. Rastreadores oficiales de buscadores y asistentes de IA (explícitamente autorizados)
User-agent: Googlebot
Content-Signal: ai-train=yes, search=yes, ai-input=yes
Allow: /
Disallow: /admin
Disallow: /campus
Disallow: /uploads/private/

User-agent: Bingbot
Content-Signal: ai-train=yes, search=yes, ai-input=yes
Allow: /
Disallow: /admin
Disallow: /campus
Disallow: /uploads/private/

User-agent: OAI-SearchBot
Content-Signal: ai-train=yes, search=yes, ai-input=yes
Allow: /
Disallow: /admin
Disallow: /campus
Disallow: /uploads/private/

User-agent: GPTBot
Content-Signal: ai-train=yes, search=yes, ai-input=yes
Allow: /
Disallow: /admin
Disallow: /campus
Disallow: /uploads/private/

User-agent: ClaudeBot
Content-Signal: ai-train=yes, search=yes, ai-input=yes
Allow: /
Disallow: /admin
Disallow: /campus
Disallow: /uploads/private/

User-agent: Claude-SearchBot
Content-Signal: ai-train=yes, search=yes, ai-input=yes
Allow: /
Disallow: /admin
Disallow: /campus
Disallow: /uploads/private/

User-agent: PerplexityBot
Content-Signal: ai-train=yes, search=yes, ai-input=yes
Allow: /
Disallow: /admin
Disallow: /campus
Disallow: /uploads/private/

User-agent: Google-Extended
Content-Signal: ai-train=yes, search=yes, ai-input=yes
Allow: /
Disallow: /admin
Disallow: /campus
Disallow: /uploads/private/

# 3. Mapa del sitio XML y recursos para agentes
Sitemap: ${cleanBase}/sitemap.xml
`;
}
