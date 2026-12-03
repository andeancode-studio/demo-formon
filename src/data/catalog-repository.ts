/**
 * Catalog repository: the only layer that imports astro:content
 * (ARQUITECTURA.md §4). Pages ask for data here and get domain types, so
 * if the catalog moves to a CMS tomorrow, only this file changes.
 */

import type { ImageMetadata } from 'astro';
import { getCollection, type CollectionEntry } from 'astro:content';
import {
  CATEGORIES,
  CATEGORY_IDS,
  type Category,
  type CategoryId,
  type Furniture,
} from '../domain/catalog';

/** A catalog piece with Astro's optimized images. */
export type CatalogFurniture = Furniture<ImageMetadata>;

export interface CategoryWithCount extends Category {
  readonly count: number;
}

/**
 * Maps an entry to the domain type. `satisfies` makes TypeScript compare the
 * Zod schema's output with `Furniture`: if they drift apart, `pnpm check` fails.
 */
function toFurniture({ id, data }: CollectionEntry<'muebles'>) {
  return { slug: id, ...data } satisfies CatalogFurniture;
}

/** Catalog order: by category (CONTENIDO.md §2), then by name. */
function byCatalogOrder(a: CatalogFurniture, b: CatalogFurniture): number {
  return (
    CATEGORY_IDS.indexOf(a.category) - CATEGORY_IDS.indexOf(b.category) ||
    a.name.localeCompare(b.name, 'es')
  );
}

export async function getAllFurniture(): Promise<CatalogFurniture[]> {
  const entries = await getCollection('muebles');
  return entries.map(toFurniture).sort(byCatalogOrder);
}

export async function getFurnitureByCategory(
  category: CategoryId,
): Promise<CatalogFurniture[]> {
  const all = await getAllFurniture();
  return all.filter((furniture) => furniture.category === category);
}

export async function getFurnitureBySlug(
  slug: string,
): Promise<CatalogFurniture | undefined> {
  // A lookup in the list (16 pieces) instead of getEntry(), which logs a
  // warning in the build for every slug it does not find.
  const all = await getAllFurniture();
  return all.find((furniture) => furniture.slug === slug);
}

export async function getFeaturedFurniture(): Promise<CatalogFurniture[]> {
  const all = await getAllFurniture();
  return all.filter((furniture) => furniture.featured);
}

/** The 4 categories in their fixed order, each with its number of pieces. */
export async function getCategoriesWithCount(): Promise<CategoryWithCount[]> {
  const all = await getAllFurniture();
  return CATEGORIES.map((category) => ({
    ...category,
    count: all.filter((furniture) => furniture.category === category.id).length,
  }));
}
