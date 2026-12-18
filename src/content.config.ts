/**
 * Content collections (Astro 7: loaders + Zod 4 from astro/zod).
 * https://docs.astro.build/en/guides/content-collections/
 *
 * One JSON file per piece in src/content/muebles/. The file name is the slug
 * (CONTENIDO.md §1). A file that breaks this schema fails `pnpm build`, so it
 * never reaches production (D-05). The allowed ids and limits come from
 * domain/catalog.ts: they are not copied here.
 */

import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import {
  CATEGORY_IDS,
  IMAGE_SOURCE_IDS,
  MAX_DIMENSION_CM,
  MAX_IMAGES,
  MIN_DIMENSION_CM,
  PROTECTION_IDS,
  SUMMARY_MAX_LENGTH,
  TONE_IDS,
  WOOD_IDS,
  imageWoodsAreOffered,
  slugFromFileName,
  tonesCanBeProtected,
} from './domain/catalog';
import {
  MAX_DRAWERS_PER_COLUMN,
  MAX_FRONT_COLUMNS,
  SHAPE_IDS,
} from './domain/furniture-shape';

const hasNoRepeats = (values: readonly string[]) =>
  new Set(values).size === values.length;

const centimeters = z
  .number()
  .int()
  .min(MIN_DIMENSION_CM)
  .max(MAX_DIMENSION_CM);

const weeks = z.number().int().min(1);

/**
 * A measure inside a text: a number followed by "cm", "m" or "metro(s)", or
 * the "×" sign. "2 mesas" or "4 puestos" do not match.
 */
const MEASURE_IN_TEXT = /\d\s*(?:cm|m|metros?)\b|×/i;

/** The summary may name capacity and woods, never measures (CONTENIDO.md §1). */
const summary = z
  .string()
  .trim()
  .min(1)
  .max(SUMMARY_MAX_LENGTH)
  .refine((text) => !MEASURE_IN_TEXT.test(text), {
    message:
      'El summary no puede tener medidas (números con "cm" o "m", ni el signo "×"). Es el texto de Google y de la vista previa de WhatsApp: puede nombrar la capacidad, pero las medidas se muestran desde "sizes" (excepción de CONTENIDO.md §1).',
  });

/** A column of a cabinet's front (D-42): "door", "open" or { "drawers": n }. */
const frontColumn = z.union([
  z.enum(['door', 'open']),
  z.strictObject({
    drawers: z.number().int().min(1).max(MAX_DRAWERS_PER_COLUMN),
  }),
]);

const muebles = defineCollection({
  loader: glob({
    pattern: '*.json',
    base: './src/content/muebles',
    // The id (slug) is the file name; a name that is not kebab-case fails
    // the build. Two files cannot share a name, so slugs are always unique.
    generateId: ({ entry }) => slugFromFileName(entry),
  }),
  schema: ({ image }) =>
    // strictObject: unknown keys fail, including a "slug" key (the slug is
    // the file name, see generateId above).
    z
      .strictObject({
        name: z.string().trim().min(1),
        category: z.enum(CATEGORY_IDS),
        shape: z.enum(SHAPE_IDS),
        front: z.array(frontColumn).min(1).max(MAX_FRONT_COLUMNS).optional(),
        lowerShelf: z.boolean().optional(),
        // A dining table drawn with benches instead of chairs (D-57).
        seating: z.literal('benches').optional(),
        summary,
        description: z.string().trim().min(1),
        woods: z
          .array(
            z.strictObject({
              wood: z.enum(WOOD_IDS),
              // Whole pesos, or null = "A cotizar" (D-14).
              priceFrom: z.number().int().positive().nullable(),
            }),
          )
          .min(1)
          .refine((woods) => hasNoRepeats(woods.map((option) => option.wood)), {
            message: 'Una madera está repetida en "woods".',
          }),
        // The finish is a tone and a protection (D-51).
        tones: z
          .array(z.enum(TONE_IDS))
          .min(1)
          .refine(hasNoRepeats, { message: 'Un tono está repetido.' }),
        protections: z
          .array(z.enum(PROTECTION_IDS))
          .min(1)
          .refine(hasNoRepeats, { message: 'Una protección está repetida.' }),
        sizes: z
          .array(
            z.strictObject({
              label: z.string().trim().min(1),
              widthCm: centimeters,
              depthCm: centimeters,
              heightCm: centimeters,
            }),
          )
          .min(1)
          .refine((sizes) => hasNoRepeats(sizes.map((size) => size.label)), {
            message: 'Dos tamaños tienen la misma etiqueta.',
          }),
        customSizes: z.boolean(),
        // Cushions in a fabric the customer picks (D-47).
        upholstered: z.boolean().default(false),
        leadTimeWeeks: z
          .strictObject({ min: weeks, max: weeks })
          .refine((lead) => lead.min <= lead.max, {
            message: 'leadTimeWeeks.min no puede ser mayor que max.',
          }),
        images: z
          .array(
            z.strictObject({
              src: image(),
              alt: z.string().trim().min(1),
              source: z.enum(IMAGE_SOURCE_IDS),
              wood: z.enum(WOOD_IDS),
            }),
          )
          .min(1)
          .max(MAX_IMAGES),
        featured: z.boolean().default(false),
      })
      // The cover's wood is checked when the page opens (CONTENIDO.md §1).
      .refine(imageWoodsAreOffered, {
        message:
          'La "wood" de una imagen no está en "woods": cada imagen muestra una de las maderas en que se hace el mueble.',
        path: ['images'],
      })
      // The aged white only goes with lacquer (D-51).
      .refine(tonesCanBeProtected, {
        message:
          'El blanco envejecido solo va con laca: agrega "laca-mate" a "protections".',
        path: ['protections'],
      })
      // Each detail of the silhouette belongs to one kind of piece (D-42).
      .refine(
        (piece) => piece.front === undefined || piece.shape === 'cabinet',
        {
          message: '"front" solo se usa con shape "cabinet".',
          path: ['front'],
        },
      )
      .refine(
        (piece) => piece.lowerShelf === undefined || piece.shape === 'table',
        {
          message: '"lowerShelf" solo se usa con shape "table".',
          path: ['lowerShelf'],
        },
      )
      .refine(
        (piece) => piece.seating === undefined || piece.shape === 'table',
        {
          message: '"seating" solo se usa con shape "table".',
          path: ['seating'],
        },
      ),
});

export const collections = { muebles };
