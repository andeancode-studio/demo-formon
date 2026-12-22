/**
 * AndeanCode's texts in Formón (AGENCIA-TEXTOS.md). The agency speaks
 * "usted" and never uses exclamation marks; Formón speaks "tú": they never
 * mix. Formón is only in Spanish, so there is no language system (D-76).
 */
import { agency } from './config';

const { name } = agency;

export const AGENCY_TEXTS = {
  banner: {
    label: 'Aviso de sitio de demostración',
    short: 'Sitio demo',
    long: `Sitio de demostración elaborado por ${name}. ¿Le gustaría uno así para su negocio?`,
    cta: 'Conversemos',
    privacy: 'Privacidad',
    panel: 'Qué tiene este sitio',
    close: 'Cerrar aviso de demostración',
  },
  panel: {
    title: 'Qué tiene este sitio',
    intro: 'Lo que este sitio de demostración podría hacer por su negocio.',
    /** Formón's points (AGENCIA-TEXTOS.md §3.2): only what v1.0 does. */
    points: {
      speed: 'Carga rápida en su celular',
      whatsapp: 'Sus clientes cotizan por WhatsApp con un mensaje listo',
      plan: 'Cada mueble con el plano de sus medidas',
      prices: 'Precios de referencia a la vista en cada mueble',
      custom: 'Un asistente para pedir cocinas, clósets y puertas a medida',
      sharing: 'Se ve bien al compartirlo en WhatsApp y redes',
      // Musgo's wording (D-89): what can be checked, not a promise.
      accessible: 'Se usa con teclado y con lector de pantalla',
      privacy: 'Sin cookies ni rastreadores invasivos',
    },
    /** With the speed measured in B9 (config.ts `demoSpeed`). */
    speedMeasured: (seconds: string) =>
      `Lo principal aparece en ${seconds} segundos en su celular`,
    speedNote: (date: string) =>
      `Mediana de PageSpeed Insights (Google) en un celular de gama media emulado, con 4G lenta, en tres páginas del sitio. Medido el ${date}.`,
    cta: `Hablemos de su sitio con ${name}`,
    privacy: 'Aviso de privacidad',
    close: 'Cerrar',
  },
  credit: {
    label: 'Crédito de la agencia',
    fiction: 'Negocio ficticio con fines de demostración.',
    text: `Sitio de demostración elaborado por ${name}`,
    cta: 'Conversemos',
  },
  /** The demo-mode dialog of the quote form (CONTENIDO.md §9, RF-08). */
  dialog: {
    title: 'Así le llega el pedido al taller',
    note: 'En el sitio de su negocio, este botón abriría su WhatsApp con este mensaje. Aquí puede enviárselo a usted mismo para ver cómo llega.',
    cta: '¿Le gustaría algo así? Conversemos',
  },
  mail: {
    subject: `Un sitio como la ${agency.demo.label} de ${name}`,
  },
  /**
   * The privacy notice (AGENCIA-TEXTOS.md §6): Musgo's of 15-dic, saying
   * only what Formón does (D-77). Not legal advice.
   */
  privacy: {
    pageTitle: 'Aviso de privacidad',
    description: `Qué información usa este sitio de demostración de ${name} y qué no recoge: sin cookies, y lo que escribe en el cotizador no sale de su navegador.`,
    heading: 'Aviso de privacidad',
    updated: `Última actualización: ${agency.privacy.updated}.`,
    intro: `Este es un sitio de demostración elaborado por ${name}. Formón · Taller de muebles es un negocio ficticio: aquí no se hacen pedidos ni pagos reales. Este aviso explica qué información usa el sitio y qué no recoge.`,
    summary: {
      heading: 'En resumen',
      items: [
        'Sin cookies.',
        'Lo que escribe en el cotizador no sale de su navegador, salvo en el mensaje que usted envíe por WhatsApp. La analítica de Cloudflare se explica más abajo.',
        'El cotizador le pide su nombre para el mensaje; no le pedimos correo ni teléfono.',
      ],
    },
    controller: {
      heading: 'Responsable',
      contact: 'Para cualquier pregunta sobre este aviso puede escribir a',
      policy:
        'Nuestra política de tratamiento de la información está más abajo, en esta misma página:',
      policyLink: 'ver la política',
    },
    /** What the quote form asks, apart from what is not collected (D-88). */
    quoteForm: {
      heading: 'Lo que pide el cotizador',
      text: 'El cotizador le pide su nombre, el lugar de entrega y, si usted quiere, cómo es la entrada, para cuándo lo necesita y sus comentarios. No los envía a ningún servidor: con ellos arma un mensaje en su navegador, y ese mensaje solo sale si usted lo envía desde su WhatsApp. A partir de ahí aplica la política de privacidad de WhatsApp.',
    },
    notCollected: {
      heading: 'Qué no se recoge',
      text: 'El sitio no tiene cuentas ni le pide correo, teléfono o dirección exacta, y no guarda ni envía a ningún servidor lo que usted escribe.',
    },
    storage: {
      heading: 'Sin cookies',
      /** The list of what is kept comes from SESSION_STORAGE_ITEMS. */
      after:
        'El borrador se borra al abrir WhatsApp con el pedido. Para que el botón «Atrás» vuelva al paso anterior, el cotizador también guarda sus pasos en el historial de esa pestaña. Todo se borra al cerrar la pestaña.',
    },
    hosting: {
      heading: 'Alojamiento del sitio',
      text: `El sitio está alojado en Cloudflare, Inc., que actúa como encargado y tiene servidores fuera de Colombia, entre ellos en Estados Unidos. Como cualquier servidor web, en cada visita recibe su dirección IP y datos técnicos de la petición, como el navegador y la página solicitada, para entregar el sitio y protegerlo. Su navegador también puede enviarle a Cloudflare informes de errores de red. ${name} no usa esos datos para identificarle.`,
    },
    analytics: {
      heading: 'Analítica de Cloudflare',
      // Always shown: Formón loads Web Analytics only in production (D-77),
      // and never with GPC or "Do Not Track" (D-87).
      text: 'Para saber cuántas visitas recibe y qué tan rápido carga, el sitio publicado usa Cloudflare Web Analytics, que carga un pequeño script desde los servidores de Cloudflare. Cloudflare declara que este servicio no usa cookies ni recoge datos personales de los visitantes. Si su navegador envía la señal Global Privacy Control o «Do Not Track», el sitio no carga este script.',
    },
    cloudflarePolicy: 'Política de privacidad de Cloudflare',
    policy: {
      heading: 'Política de tratamiento de la información',
      controller: `Esta es la política de tratamiento de la información de ${name} para este sitio. Los responsables son los indicados al comienzo de este aviso, con domicilio en ${agency.location} y el correo ${agency.contact.email} como canal de atención.`,
      purpose:
        'Hoy el sitio no guarda ni envía a ningún servidor los datos que usted escribe. Si nos escribe al correo, usamos su nombre y su correo solo para responderle.',
      procedure:
        'Para hacer una consulta o un reclamo, escriba a ese correo con su nombre, la descripción de su solicitud y un medio para responderle. Las consultas se responden en un máximo de 10 días hábiles y los reclamos en 15 días hábiles, como fijan los artículos 14 y 15 de la Ley 1581 de 2012.',
      changes: `Cualquier cambio sustancial a esta política o a este aviso se publicará en esta página antes de aplicarse, con su nueva fecha. Vigente desde el ${agency.privacy.updated}.`,
    },
    rights: {
      heading: 'Sus derechos y preguntas',
      law: 'Según la Ley 1581 de 2012, usted puede conocer, actualizar, rectificar y pedir que se supriman sus datos personales; pedir prueba de su autorización y revocarla; saber qué uso se les ha dado; consultarlos gratis, y presentar quejas ante la Superintendencia de Industria y Comercio.',
      text: `Como lo que escribe en el cotizador no sale de su navegador, hoy ${name} no guarda datos suyos. Para ejercer estos derechos o hacer preguntas sobre este aviso, puede escribir a`,
    },
  },
} as const;

export type PanelPointId = keyof typeof AGENCY_TEXTS.panel.points;

/**
 * Where every agency call to action goes: the agency's site when it
 * exists, otherwise an email with only the subject, as in Musgo
 * (AGENCIA-TEXTOS.md §2). One place, so the link is never written by hand.
 */
export function agencyCtaHref(): string {
  if (agency.url) return agency.url;
  return `mailto:${agency.contact.email}?subject=${encodeURIComponent(AGENCY_TEXTS.mail.subject)}`;
}
