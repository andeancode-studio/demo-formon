import { describe, expect, it } from 'vitest';
import {
  FIT_PLAN_CANVAS,
  WALL,
  computeFitPlan,
  type FitPlan,
} from './fit-plan';
import { getClearance } from './space-fit';

const classic = { widthCm: 180, depthCm: 90, heightCm: 76 };
const dining = getClearance({ shape: 'table', category: 'comedores' });
const sideboard = { widthCm: 160, depthCm: 45, heightCm: 85 };
const sideboardClearance = getClearance({
  shape: 'cabinet',
  category: 'comedores',
});

const plan = (
  space: { widthCm: number; depthCm: number | null } | null,
  piece = classic,
  clearance = dining,
) =>
  computeFitPlan({
    piece,
    shape: piece === classic ? 'table' : 'cabinet',
    clearance,
    space,
  });

const labelsOf = (fit: FitPlan) => [
  ...fit.dimensions.map((d) => d.label.text),
  ...fit.zones.flatMap((z) => (z.label ? [z.label.text] : [])),
];

describe('computeFitPlan', () => {
  it('before the space is typed, shows the space the piece needs', () => {
    const fit = plan(null);
    expect(fit.walls).toEqual([]);
    expect(fit.needed).not.toBeNull();
    expect(fit.dimensions.map((d) => d.label.text)).toEqual([
      '360 cm',
      '270 cm',
    ]);
    // Free space on the 4 sides of a dining table.
    expect(fit.zones).toHaveLength(4);
    expect(labelsOf(fit)).toEqual(expect.arrayContaining(['90']));
  });

  it('draws four walls and the free space left on each side', () => {
    const fit = plan({ widthCm: 300, depthCm: 260 });
    expect(fit.walls).toHaveLength(4);
    expect(fit.breaks).toEqual([]);
    expect(fit.needed).toBeNull();
    expect(fit.overflow).toEqual([]);
    // 60 cm on each side and 85 in front and behind the table.
    expect(labelsOf(fit)).toEqual(
      expect.arrayContaining(['300 cm', '260 cm', '60', '85']),
    );
  });

  it('draws the free space inside the walls only', () => {
    const fit = plan({ widthCm: 300, depthCm: 260 });
    const [back, left, right] = fit.walls;
    if (!back || !left || !right) throw new Error('missing walls');
    for (const zone of fit.zones) {
      expect(zone.x).toBeGreaterThanOrEqual(left.x + WALL - 0.01);
      expect(zone.x + zone.width).toBeLessThanOrEqual(right.x + 0.01);
      expect(zone.y).toBeGreaterThanOrEqual(back.y + WALL - 0.01);
    }
  });

  it('cuts the side walls when the depth is unknown', () => {
    const fit = plan(
      { widthCm: 200, depthCm: null },
      sideboard,
      sideboardClearance,
    );
    expect(fit.walls).toHaveLength(3);
    expect(fit.breaks).toHaveLength(2);
    expect(fit.dimensions.map((d) => d.label.text)).toEqual(['200 cm']);
  });

  it('shows what goes through the walls, and the size of the piece', () => {
    const fit = plan(
      { widthCm: 140, depthCm: null },
      sideboard,
      sideboardClearance,
    );
    expect(fit.overflow).toHaveLength(2);
    const piece = fit.dimensions.find((d) => d.kind === 'piece');
    expect(piece?.label.text).toBe('160 cm');
    // 10 cm on each side, at the plan's scale.
    expect(fit.overflow[0]?.width).toBeCloseTo(10 * fit.scale, 1);
  });

  it('shows a dining table that does not fit in depth on both walls', () => {
    const fit = plan({ widthCm: 400, depthCm: 80 });
    expect(fit.overflow).toHaveLength(2);
    expect(fit.dimensions.find((d) => d.kind === 'piece')?.label.text).toBe(
      '90 cm',
    );
  });

  it('puts a piece against the wall at the back of the space', () => {
    const fit = plan(
      { widthCm: 200, depthCm: 150 },
      sideboard,
      sideboardClearance,
    );
    const back = fit.walls[0];
    const top = Math.min(...fit.parts.map((part) => part.y));
    expect(top).toBeCloseTo((back?.y ?? 0) + WALL, 1);
  });

  it('before the space is typed, writes what the free space is for', () => {
    const fit = plan(null);
    const notes = fit.zones.flatMap((zone) => (zone.note ? [zone.note] : []));
    // Only the zone in front of the table, under its figure.
    expect(notes.map((note) => note.text)).toEqual([dining.purpose]);
    const front = fit.zones.find((zone) => zone.note);
    expect(front?.label?.y).toBeLessThan(front?.note?.y ?? 0);
    // Once the space is typed, the result explains it instead.
    expect(
      plan({ widthCm: 400, depthCm: 300 }).zones.some((zone) => zone.note),
    ).toBe(false);
  });

  it('leaves the note out when it does not fit in its zone', () => {
    const narrow = { widthCm: 40, depthCm: 35, heightCm: 50 };
    const fit = computeFitPlan({
      piece: narrow,
      shape: 'drawers',
      clearance: getClearance({ shape: 'drawers', category: 'alcobas' }),
      space: null,
    });
    expect(fit.zones.some((zone) => zone.note)).toBe(false);
  });

  it('before the space is typed, shows the wall behind a piece against it', () => {
    const fit = plan(null, sideboard, sideboardClearance);
    expect(fit.walls).toHaveLength(1);
    const [wall] = fit.walls;
    const top = Math.min(...fit.parts.map((part) => part.y));
    expect(top).toBeCloseTo((wall?.y ?? 0) + WALL, 1);
    // The width dimension stays above the wall.
    expect(fit.dimensions[0]?.line.y1).toBeLessThan(wall?.y ?? 0);
  });

  it('rejects a canvas too small for the labels', () => {
    expect(() =>
      computeFitPlan(
        { piece: classic, shape: 'table', clearance: dining, space: null },
        { width: 100, height: 40 },
      ),
    ).toThrow(RangeError);
  });

  describe('seats (D-57)', () => {
    const seated = (seating: 'chairs' | 'benches' | null, piece = classic) =>
      computeFitPlan({
        piece,
        shape: 'table',
        clearance: dining,
        space: null,
        seating,
      });

    it('draws no seats unless asked', () => {
      expect(plan(null).seats).toEqual([]);
      expect(seated(null).seats).toEqual([]);
    });

    it('draws the chairs around the table, a little under its top', () => {
      const fit = seated('chairs');
      expect(fit.seats).toHaveLength(6);
      const top = fit.parts.at(-1);
      expect(top).toBeDefined();
      if (!top) return;
      const back = fit.seats.filter((seat) => seat.y < top.y);
      expect(back).toHaveLength(3);
      for (const seat of back) {
        expect(seat.y + seat.height).toBeGreaterThan(top.y);
        expect(seat.width).toBeCloseTo(45 * fit.scale, 0);
      }
    });

    it('draws two benches and the head chairs on a long table', () => {
      const fit = seated('benches', {
        widthCm: 240,
        depthCm: 100,
        heightCm: 76,
      });
      expect(fit.seats.map((seat) => seat.kind)).toEqual([
        'bench',
        'bench',
        'chair',
        'chair',
      ]);
    });

    it('moves the free centimeters past the seats', () => {
      const without = plan(null);
      const withChairs = seated('chairs');
      const label = (fit: FitPlan, index: number) => fit.zones[index]?.label;
      // A 180 cm table has no chairs at the heads: the side label stays.
      expect(label(withChairs, 0)?.x).toBe(label(without, 0)?.x);
      const long = { widthCm: 220, depthCm: 100, heightCm: 76 };
      expect(label(seated('chairs', long), 0)?.x).toBeLessThan(
        label(seated(null, long), 0)?.x ?? 0,
      );
      // The back zone: further up.
      const back = withChairs.zones.find(
        (zone) => zone.label && zone.width > zone.height && zone.y < 100,
      );
      const backBefore = without.zones.find(
        (zone) => zone.label && zone.width > zone.height && zone.y < 100,
      );
      expect(back?.label?.y).toBeLessThan(backBefore?.label?.y ?? 0);
      // The labels stay clear of every seat.
      for (const zone of withChairs.zones) {
        if (!zone.label) continue;
        const { x, y } = zone.label;
        for (const seat of withChairs.seats) {
          const inside =
            x > seat.x &&
            x < seat.x + seat.width &&
            y > seat.y &&
            y < seat.y + seat.height;
          expect(inside).toBe(false);
        }
      }
    });
  });

  it('uses the paper of the measure plan by default', () => {
    expect(plan(null)).toMatchObject(FIT_PLAN_CANVAS);
  });
});
