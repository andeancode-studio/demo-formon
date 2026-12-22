/**
 * The ONLY place with AndeanCode's data (ARQUITECTURA.md §8.1). Same fields
 * and values as Musgo's (D-76). No domain and no WhatsApp yet (P-03, P-06),
 * so every call to action uses the email.
 */
export const agency = {
  name: 'AndeanCode',
  tagline: 'Estudio digital del Oriente',
  location: 'Rionegro, Antioquia, Colombia',
  /** Domain pending (P-06): without a URL, the call to action is an email. */
  url: null as string | null,
  contact: {
    whatsapp: null as string | null,
    email: 'andeancode.estudio@gmail.com',
  },
  // Brand colors: the `andean-*` tokens in src/styles/global.css, never hex here.
  demo: { id: 'demo-formon', label: 'demo de taller de muebles' },
  privacy: {
    // P-08 of the agency, as in Musgo: when AndeanCode is registered at the
    // Cámara de Comercio, this becomes the company name with its NIT.
    controller:
      'Responsables: Juan Camilo Urrea García y Samuel Giraldo Villada, personas naturales que trabajan bajo el nombre AndeanCode, con domicilio en Rionegro, Antioquia, Colombia.',
    /** Date of the last change to the notice and the policy (D-77). */
    updated: '21 de diciembre de 2026',
  },
  /**
   * Visit tracking (?r=) is not in v1.0 (D-77, P-02). The privacy notice
   * says nothing is sent: setting an endpoint fails the build until the
   * notice gets its sections back (AGENCIA-TEXTOS.md §6.1.4).
   */
  tracking: { endpoint: null as string | null },
} as const;

/**
 * DemoPanel's speed point (AGENCIA-TEXTOS.md §3.2, D-92): the median LCP of
 * 9 runs in PageSpeed Insights, mobile (emulated Moto G Power, slow 4G,
 * Lighthouse 13.9.0), on the published site: `/`, the Comedor clásico page
 * and `/cotizar/`, 3 runs each, from 1.1 to 1.4 s. Same shape as Musgo's:
 * the tool is named in the note, so measure again only with the same tool.
 * With `null`, the point says "Carga rápida en su celular".
 */
export const demoSpeed: {
  readonly seconds: number;
  readonly measuredOn: string;
} | null = { seconds: 1.4, measuredOn: '21 de diciembre de 2026' };
