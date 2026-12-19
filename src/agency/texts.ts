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
} as const;

/**
 * Where every agency call to action goes: the agency's site when it
 * exists, otherwise an email with only the subject, as in Musgo
 * (AGENCIA-TEXTOS.md §2). One place, so the link is never written by hand.
 */
export function agencyCtaHref(): string {
  if (agency.url) return agency.url;
  return `mailto:${agency.contact.email}?subject=${encodeURIComponent(AGENCY_TEXTS.mail.subject)}`;
}
