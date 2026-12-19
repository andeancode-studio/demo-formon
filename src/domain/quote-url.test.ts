import { describe, expect, it } from 'vitest';
import { buildQuoteHref, parseQuoteParams } from './quote-url';

const CATALOG = [
  {
    slug: 'comedor-clasico',
    woods: [
      { wood: 'flor-morado', priceFrom: null },
      { wood: 'cedro', priceFrom: null },
    ],
    sizes: [
      { label: '6 puestos', widthCm: 180, depthCm: 90, heightCm: 76 },
      { label: '8 puestos', widthCm: 220, depthCm: 100, heightCm: 76 },
    ],
    customSizes: true,
  },
  {
    slug: 'solo-estandar',
    woods: [{ wood: 'cedro', priceFrom: null }],
    sizes: [{ label: 'Estándar', widthCm: 50, depthCm: 40, heightCm: 55 }],
    customSizes: false,
  },
] as const;

describe('parseQuoteParams', () => {
  it('reads the piece, its wood and its size', () => {
    expect(
      parseQuoteParams(
        '?mueble=comedor-clasico&madera=cedro&tamano=8+puestos',
        CATALOG,
      ),
    ).toEqual({
      furnitureSlug: 'comedor-clasico',
      wood: 'cedro',
      sizeLabel: '8 puestos',
    });
  });

  it('leaves out what the catalog does not have', () => {
    expect(
      parseQuoteParams(
        'mueble=comedor-clasico&madera=pino-patula&tamano=12%20puestos',
        CATALOG,
      ),
    ).toEqual({ furnitureSlug: 'comedor-clasico' });
    expect(
      parseQuoteParams(
        'mueble=no-existe&madera=cedro&tamano=6+puestos',
        CATALOG,
      ),
    ).toEqual({});
    expect(parseQuoteParams('', CATALOG)).toEqual({});
  });

  it('reads the space in 50–1000 cm and ignores the rest', () => {
    expect(
      parseQuoteParams('espacio-ancho=320&espacio-fondo=400cm', CATALOG),
    ).toEqual({ spaceWidthCm: 320, spaceDepthCm: 400 });
    expect(
      parseQuoteParams('espacio-ancho=20&espacio-fondo=abc', CATALOG),
    ).toEqual({});
  });
});

describe('buildQuoteHref', () => {
  it('is /cotizar without anything chosen', () => {
    expect(buildQuoteHref()).toBe('/cotizar');
    expect(buildQuoteHref({ wood: '' })).toBe('/cotizar');
  });

  it('encodes the values and round-trips through parseQuoteParams', () => {
    const href = buildQuoteHref({
      furnitureSlug: 'comedor-clasico',
      wood: 'flor-morado',
      sizeLabel: '6 puestos',
      spaceWidthCm: 320,
    });
    expect(href).toBe(
      '/cotizar?mueble=comedor-clasico&madera=flor-morado&tamano=6+puestos&espacio-ancho=320',
    );
    expect(parseQuoteParams(href.split('?')[1] ?? '', CATALOG)).toEqual({
      furnitureSlug: 'comedor-clasico',
      wood: 'flor-morado',
      sizeLabel: '6 puestos',
      spaceWidthCm: 320,
    });
  });
});

describe('"Otra medida" in the URL (D-49)', () => {
  it('goes from the piece page to "Otra medida" and back', () => {
    const href = buildQuoteHref({
      furnitureSlug: 'comedor-clasico',
      customSize: true,
    });
    expect(href).toBe('/cotizar?mueble=comedor-clasico&tamano=otra-medida');
    expect(parseQuoteParams(href.split('?')[1] ?? '', CATALOG)).toEqual({
      furnitureSlug: 'comedor-clasico',
      customSize: true,
    });
  });

  it('is ignored when the piece only comes in its sizes', () => {
    expect(
      parseQuoteParams('mueble=solo-estandar&tamano=otra-medida', CATALOG),
    ).toEqual({ furnitureSlug: 'solo-estandar' });
  });
});

describe('the custom project in the URL (D-67)', () => {
  it('reads a known project, or "a-medida"', () => {
    expect(parseQuoteParams('proyecto=cocina', CATALOG)).toEqual({
      project: 'cocina',
    });
    expect(parseQuoteParams('?proyecto=a-medida', CATALOG)).toEqual({
      project: 'a-medida',
    });
    expect(parseQuoteParams('proyecto=ventana', CATALOG)).toEqual({});
  });

  it('lets a piece win over a project', () => {
    expect(
      parseQuoteParams('mueble=comedor-clasico&proyecto=cocina', CATALOG),
    ).toEqual({ furnitureSlug: 'comedor-clasico' });
  });

  it('builds the link of each project', () => {
    expect(buildQuoteHref({ project: 'closet' })).toBe(
      '/cotizar?proyecto=closet',
    );
  });
});
