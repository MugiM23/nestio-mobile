import { createSeed } from '../src/data/seed';
import { formatINR, parseRupees } from '../src/domain/money';
import {
  computeSettlement,
  simplifyDebts,
  splitEvenly,
} from '../src/domain/settlement';

// The design figures are for the "Our Home" household.
const seed = createSeed(0);
const members = seed.members.filter(m => m.householdId === 'home');
const expenses = seed.expenses.filter(e => e.householdId === 'home');
const byId = (s: ReturnType<typeof computeSettlement>, id: string) =>
  s.members.find(m => m.memberId === id)!;

describe('October 2026 — Vikram leaves mid-month', () => {
  const s = computeSettlement('2026-10', members, expenses);

  test('totals split into mandatory and daily', () => {
    expect(s.totalPaise).toBe(2_800_000);
    expect(s.mandatoryPaise).toBe(1_800_000);
    expect(s.dailyPaise).toBe(1_000_000);
    expect(s.dailyPools.map(p => [p.totalPaise, p.memberIds.length])).toEqual([
      [400_000, 5],
      [600_000, 4],
    ]);
  });

  test('departed member pays full mandatory share but only first-half daily', () => {
    const v = byId(s, 'vikram');
    expect(v.fullMonth).toBe(false);
    expect(v.activeTo).toBe('2026-10-15');
    expect(v.sharePaise).toBe(440_000); // 3,000 + 600 + 800
    expect(v.paidPaise).toBe(120_000);
    expect(v.balancePaise).toBe(-320_000); // pays ₹3,200
    expect(v.lines.some(l => l.excluded)).toBe(true);
  });

  test('remaining members carry the second-half daily spend', () => {
    const m = byId(s, 'mugesh');
    expect(m.sharePaise).toBe(590_000); // 3,600 + 800 + 1,500
    expect(m.paidPaise).toBe(1_250_000);
    expect(m.balancePaise).toBe(660_000); // receives ₹6,600
  });

  test('shares add up to the total and balances to zero', () => {
    const shares = s.members.reduce((a, m) => a + m.sharePaise, 0);
    const balances = s.members.reduce((a, m) => a + m.balancePaise, 0);
    expect(shares).toBe(s.totalPaise);
    expect(balances).toBe(0);
  });

  test('transfers clear every balance', () => {
    const net = new Map(s.members.map(m => [m.memberId, m.balancePaise]));
    for (const t of s.transfers) {
      net.set(t.from, net.get(t.from)! + t.amountPaise);
      net.set(t.to, net.get(t.to)! - t.amountPaise);
    }
    expect([...net.values()].every(v => v === 0)).toBe(true);
  });

  test('awaiting-activation members are not part of the month', () => {
    expect(s.members.find(m => m.memberId === 'surya')).toBeUndefined();
  });
});

describe('November 2026 — dashboard figures', () => {
  const s = computeSettlement('2026-11', members, expenses);

  test('matches the design numbers', () => {
    expect(s.totalPaise).toBe(1_111_200);
    expect(s.members).toHaveLength(5);
    const m = byId(s, 'mugesh');
    expect(m.paidPaise).toBe(557_100);
    expect(m.sharePaise).toBe(222_240);
    expect(m.balancePaise).toBe(334_860);
    expect(byId(s, 'chakri').balancePaise).toBe(-212_640);
  });
});

describe('helpers', () => {
  test('splitEvenly never loses a paisa', () => {
    const parts = splitEvenly(1000, ['a', 'b', 'c']);
    expect([...parts.values()]).toEqual([334, 333, 333]);
  });

  test('simplifyDebts pairs the largest balances first', () => {
    const t = simplifyDebts(
      new Map([
        ['a', 500],
        ['b', -300],
        ['c', -200],
      ]),
    );
    expect(t).toEqual([
      { from: 'b', to: 'a', amountPaise: 300 },
      { from: 'c', to: 'a', amountPaise: 200 },
    ]);
  });

  test('formatINR uses Indian grouping and hides zero paise', () => {
    expect(formatINR(1_111_200)).toBe('₹11,112');
    expect(formatINR(334_860)).toBe('₹3,348.60');
    expect(formatINR(1_234_567_800)).toBe('₹1,23,45,678');
  });

  test('parseRupees accepts amounts with up to two decimals', () => {
    expect(parseRupees('₹1,250.5')).toBe(125_050);
    expect(parseRupees('0')).toBeNull();
    expect(parseRupees('12.345')).toBeNull();
  });
});
