interface WebMcpToolDefinition {
  name: string;
  description: string;
  inputSchema: Record<string, unknown>;
  execute: (args?: Record<string, unknown>) => Promise<unknown>;
}

interface NavigatorModelContext {
  registerTool?: (tool: WebMcpToolDefinition) => void;
  provideContext?: (ctx: { tools: WebMcpToolDefinition[] }) => void;
}

declare global {
  interface Window {
    __penduloWebMcpRegistered?: boolean;
  }
}

/**
 * Registers public read-only WebMCP tools (navigator.modelContext) for in-browser AI agents.
 * Completely silent no-op on browsers that do not expose navigator.modelContext.
 */
export function registerPenduloWebMcpTools(): void {
  try {
    if (typeof window === 'undefined' || typeof navigator === 'undefined') return;
    if (window.__penduloWebMcpRegistered) return;

    const mc = (navigator as Navigator & { modelContext?: NavigatorModelContext }).modelContext;
    if (!mc) return;

    const tools: WebMcpToolDefinition[] = [
      {
        name: 'search_courses',
        description:
          'Busca cursos y Certificados Profesionales de Grado C de automoción en Academias Péndulo (Almería), devolviendo precios y plazas en tiempo real.',
        inputSchema: {
          type: 'object',
          properties: {
            query: { type: 'string', description: 'Nombre, código (ej. TMVG0209) o temática.' },
            only_open: { type: 'boolean', description: 'Filtrar únicamente cursos con matrícula abierta.' }
          }
        },
        execute: async (args = {}) => {
          const res = await fetch('/api/public/courses');
          const data = await res.json();
          const q = String(args.query || '').trim().toLowerCase();
          const onlyOpen = Boolean(args.only_open);
          return (Array.isArray(data) ? data : []).filter((c: Record<string, unknown>) => {
            const hay = `${c.codigo || ''} ${c.nombre || ''} ${c.descripcion || ''}`.toLowerCase();
            const matchQ = !q || hay.includes(q);
            const matchOpen = !onlyOpen || c.estado_disponibilidad === 'ABIERTA';
            return matchQ && matchOpen;
          });
        }
      },
      {
        name: 'get_course_details',
        description:
          'Consulta la ficha completa de un curso concreto por código oficial o slug (horas, modalidad, tarifa de matrícula y plazas disponibles).',
        inputSchema: {
          type: 'object',
          properties: {
            identifier: { type: 'string', description: 'Código oficial (ej. TMVG0209) o slug del curso.' }
          },
          required: ['identifier']
        },
        execute: async (args = {}) => {
          const id = encodeURIComponent(String(args.identifier || '').trim());
          const res = await fetch(`/api/public/courses/${id}`);
          return await res.json();
        }
      },
      {
        name: 'get_opening_campaign_status',
        description:
          'Obtiene el estado en tiempo real de la Oferta Especial de Apertura (Matrícula Gratis 0 € antes 250 €) y plazas promocionales restantes.',
        inputSchema: { type: 'object', properties: {} },
        execute: async () => {
          const res = await fetch('/api/public/campaign-config');
          return await res.json();
        }
      },
      {
        name: 'get_academy_contact',
        description:
          'Devuelve teléfonos, WhatsApp, correos, dirección en Almería, horarios y código oficial de Academias Péndulo.',
        inputSchema: { type: 'object', properties: {} },
        execute: async () => ({
          name: 'ACADEMIAS PÉNDULO',
          officialCode: '0400030892',
          address: 'Carrera Doctoral 26, 04005 Almería, España',
          phones: ['+34 620 35 16 22', '+34 950 25 30 25'],
          email: 'info@penduloformacion.com',
          openingHours: 'Lunes a Viernes de 08:30 a 20:30',
          instagram: 'https://www.instagram.com/academias.pendulo/'
        })
      }
    ];

    window.__penduloWebMcpRegistered = true;
    if (typeof mc.registerTool === 'function') {
      tools.forEach((tool) => {
        try {
          mc.registerTool?.(tool);
        } catch {
          // Ignore individual registration failures
        }
      });
    } else if (typeof mc.provideContext === 'function') {
      mc.provideContext({ tools });
    }
  } catch {
    // Never impact normal user browsing
  }
}
