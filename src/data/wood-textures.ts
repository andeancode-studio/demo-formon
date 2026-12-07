/**
 * Photos of each wood's grain, when they exist (D-35). A file named after the
 * wood id in src/assets/maderas/ (e.g. cedro.webp) is picked up by itself;
 * until then the swatch shows the reference color of CONTENIDO.md §3.
 */

import type { ImageMetadata } from 'astro';
import { isWoodId, type WoodId } from '../domain/catalog';

const files = import.meta.glob<{ default: ImageMetadata }>(
  '../assets/maderas/*.{jpg,jpeg,png,webp,avif}',
  { eager: true },
);

const textures = new Map<WoodId, ImageMetadata>();
for (const [path, module] of Object.entries(files)) {
  const id =
    path
      .split('/')
      .pop()
      ?.replace(/\.\w+$/, '') ?? '';
  if (isWoodId(id)) textures.set(id, module.default);
}

export function getWoodTexture(wood: WoodId): ImageMetadata | undefined {
  return textures.get(wood);
}
