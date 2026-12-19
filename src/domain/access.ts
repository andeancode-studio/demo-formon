/**
 * How the piece gets in (D-78, CONTENIDO.md §9): street level, a lift or
 * only stairs, and the floor. The workshop needs it to know whether the
 * piece goes up whole or is assembled there, and what carrying it costs.
 * Optional, and not asked when the customer picks the piece up.
 *
 * Pure: no Astro, Preact or browser APIs (ARQUITECTURA.md §4).
 */

export const ACCESS_OPTIONS = [
  {
    id: 'calle',
    name: 'A nivel de la calle',
    description: 'Casa, finca o local sin escaleras',
    inMessage: 'a nivel de la calle',
    asksFloor: false,
  },
  {
    id: 'ascensor',
    name: 'Con ascensor',
    description: 'Apartamento o edificio',
    inMessage: 'con ascensor',
    asksFloor: true,
  },
  {
    id: 'escaleras',
    name: 'Solo por escaleras',
    description: 'Sin ascensor',
    inMessage: 'solo por escaleras',
    asksFloor: true,
  },
] as const;

export type AccessId = (typeof ACCESS_OPTIONS)[number]['id'];

export const isAccessId = (value: string): value is AccessId =>
  ACCESS_OPTIONS.some((option) => option.id === value);

export function getAccess(id: AccessId): (typeof ACCESS_OPTIONS)[number] {
  const found = ACCESS_OPTIONS.find((option) => option.id === id);
  if (!found) throw new RangeError(`Unknown access: ${id}`);
  return found;
}

/** Whether "¿En qué piso?" shows for this answer (a lift or stairs). */
export function asksFloor(access: string): boolean {
  return isAccessId(access) && getAccess(access).asksFloor;
}

export const FLOOR_LIMITS = { min: 1, max: 60 } as const;

/** The validated answer: `floor` is `null` when not asked or left empty. */
export interface QuoteAccess {
  readonly kind: AccessId;
  readonly floor: number | null;
}

/** "a nivel de la calle", "piso 5, con ascensor" or "con ascensor". */
export function accessText(access: QuoteAccess): string {
  const { inMessage } = getAccess(access.kind);
  return access.floor === null
    ? inMessage
    : `piso ${access.floor}, ${inMessage}`;
}
