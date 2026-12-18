import { describe, expect, it } from 'vitest';
import {
  BENCH_DEPTH_CM,
  CHAIR_CM,
  TUCK_CM,
  describeSeats,
  placeSeats,
  seatCount,
  seatReachCm,
  seatingOf,
} from './seating';

const table = (widthCm: number, depthCm = 90) => ({
  widthCm,
  depthCm,
  heightCm: 76,
});

describe('seatingOf', () => {
  it('sits a dining table on chairs unless it has benches', () => {
    expect(seatingOf({ shape: 'table', category: 'comedores' })).toBe('chairs');
    expect(
      seatingOf({ shape: 'table', category: 'comedores', seating: 'benches' }),
    ).toBe('benches');
  });

  it('has no seats for other pieces', () => {
    expect(seatingOf({ shape: 'table', category: 'salas' })).toBeNull();
    expect(seatingOf({ shape: 'cabinet', category: 'comedores' })).toBeNull();
  });
});

describe('seatCount', () => {
  // The places in the size labels of the catalog (CONTENIDO.md §6).
  it.each([
    [120, 'chairs', 4],
    [180, 'chairs', 6],
    [220, 'chairs', 8],
    [240, 'benches', 8],
    [280, 'benches', 10],
  ] as const)('a %i cm table with %s seats %i', (length, kind, count) => {
    expect(seatCount(table(length), kind)).toBe(count);
    expect(
      placeSeats(table(length), kind).reduce(
        (sum, seat) =>
          sum + (seat.kind === 'chair' ? 1 : Math.floor(seat.width / 60)),
        0,
      ),
    ).toBe(count);
  });

  it('always has at least one place on each side', () => {
    expect(seatCount(table(50), 'chairs')).toBe(2);
    expect(seatCount(table(60), 'benches')).toBe(4);
  });
});

describe('placeSeats', () => {
  it('spreads the chairs evenly along each long side', () => {
    const seats = placeSeats(table(180), 'chairs');
    expect(seats).toHaveLength(6);
    const back = seats.filter((seat) => seat.y < 0);
    expect(back.map((seat) => seat.x + CHAIR_CM / 2)).toEqual([30, 90, 150]);
    expect(back.every((seat) => seat.y === TUCK_CM - CHAIR_CM)).toBe(true);
    const front = seats.filter((seat) => seat.y > 0);
    expect(front.every((seat) => seat.y === 90 - TUCK_CM)).toBe(true);
  });

  it('puts a chair at each head from 200 cm on', () => {
    const heads = placeSeats(table(220, 100), 'chairs').filter(
      (seat) => seat.y === (100 - CHAIR_CM) / 2,
    );
    expect(heads.map((seat) => seat.x)).toEqual([
      TUCK_CM - CHAIR_CM,
      220 - TUCK_CM,
    ]);
  });

  it('draws two benches along the table and a chair at each head', () => {
    const seats = placeSeats(table(240, 100), 'benches');
    const benches = seats.filter((seat) => seat.kind === 'bench');
    expect(benches).toEqual([
      {
        kind: 'bench',
        x: 15,
        y: TUCK_CM - BENCH_DEPTH_CM,
        width: 210,
        depth: 35,
      },
      { kind: 'bench', x: 15, y: 100 - TUCK_CM, width: 210, depth: 35 },
    ]);
    expect(seats.filter((seat) => seat.kind === 'chair')).toHaveLength(2);
  });
});

describe('describeSeats', () => {
  it('says what the drawing shows around the table', () => {
    expect(describeSeats(table(180), 'chairs')).toBe('6 sillas');
    expect(describeSeats(table(240, 100), 'benches')).toBe(
      'dos bancas y una silla en cada cabecera (8 puestos)',
    );
  });
});

describe('seatReachCm', () => {
  it('is what the seat sticks out from the edge of the table', () => {
    expect(seatReachCm('chairs')).toBe(35);
    expect(seatReachCm('benches')).toBe(25);
  });
});
