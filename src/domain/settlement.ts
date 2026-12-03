/**
 * Monthly settlement engine — pure functions, no React. The API should run the
 * same rules server-side later; keep this file free of app imports.
 *
 * Rules
 * 1. Members take part in a month if their residency overlaps it and they're
 *    activated (awaiting-activation members haven't moved in yet).
 * 2. MANDATORY costs (rent, maid) are split evenly across every participant,
 *    even someone who left mid-month.
 * 3. DAILY costs are split among the members resident on the expense date.
 * 4. balance = paid − share. Positive → receives money, negative → pays.
 * 5. Transfers settle balances with as few payments as the greedy match gives.
 *    Settlement transfers are never household expenses.
 */
import { formatINR } from './money';
import {
  maxDate,
  minDate,
  monthEnd,
  monthOf,
  monthStart,
  rangeLabel,
} from './dates';
import type {
  Expense,
  ExpenseCategory,
  ExpenseKind,
  ISODate,
  Member,
  MonthKey,
  Transfer,
} from './types';

export const MANDATORY_CATEGORIES: ReadonlySet<ExpenseCategory> = new Set([
  'rent',
  'maid',
]);

export const kindOf = (category: ExpenseCategory): ExpenseKind =>
  MANDATORY_CATEGORIES.has(category) ? 'mandatory' : 'daily';

export const CATEGORY_LABEL: Record<ExpenseCategory, string> = {
  rent: 'Rent',
  maid: 'Maid salary',
  groceries: 'Groceries',
  utilities: 'Utilities & Wi-Fi',
  lifestyle: 'Lifestyle',
  others: 'Others',
};

export type ShareLine = {
  label: string;
  amountPaise: number;
  /** The member wasn't resident for this pool, so pays nothing towards it. */
  excluded?: boolean;
};

export type MemberSettlement = {
  memberId: string;
  /** First and last day of residency within the month. */
  activeFrom: ISODate;
  activeTo: ISODate;
  fullMonth: boolean;
  paidPaise: number;
  sharePaise: number;
  /** paid − share. Positive: receives. Negative: pays. */
  balancePaise: number;
  lines: ShareLine[];
};

export type DailyPool = {
  memberIds: string[];
  from: ISODate;
  to: ISODate;
  totalPaise: number;
};

export type MonthSettlement = {
  month: MonthKey;
  totalPaise: number;
  mandatoryPaise: number;
  dailyPaise: number;
  mandatoryByCategory: Partial<Record<ExpenseCategory, number>>;
  dailyPools: DailyPool[];
  members: MemberSettlement[];
  transfers: Transfer[];
  /** Participants who left during this month. */
  departedIds: string[];
};

/** Was the member living in the home on `date`? */
export const isResidentOn = (m: Member, date: ISODate) =>
  m.status !== 'awaiting_activation' &&
  m.joinedOn <= date &&
  (!m.leftOn || date <= m.leftOn);

/** Members whose residency overlaps the month. */
export function participantsOf(members: Member[], month: MonthKey) {
  const start = monthStart(month);
  const end = monthEnd(month);
  return members.filter(
    m =>
      m.status !== 'awaiting_activation' &&
      m.joinedOn <= end &&
      (!m.leftOn || m.leftOn >= start),
  );
}

/**
 * Splits `total` paise across `ids` as evenly as possible. Leftover paise go
 * one each to the first members, so the parts always add up exactly.
 */
export function splitEvenly(total: number, ids: string[]) {
  const out = new Map<string, number>();
  if (ids.length === 0) {
    return out;
  }
  const base = Math.floor(total / ids.length);
  let remainder = total - base * ids.length;
  for (const id of ids) {
    out.set(id, base + (remainder > 0 ? 1 : 0));
    remainder -= 1;
  }
  return out;
}

/** Greedy debt simplification: biggest debtor pays biggest creditor. */
export function simplifyDebts(balances: Map<string, number>): Transfer[] {
  const creditors = [...balances]
    .filter(([, b]) => b > 0)
    .map(([id, b]) => ({ id, left: b }));
  const debtors = [...balances]
    .filter(([, b]) => b < 0)
    .map(([id, b]) => ({ id, left: -b }));
  const byLeft = (a: { left: number }, b: { left: number }) => b.left - a.left;
  const transfers: Transfer[] = [];

  while (creditors.length && debtors.length) {
    creditors.sort(byLeft);
    debtors.sort(byLeft);
    const c = creditors[0];
    const d = debtors[0];
    const amount = Math.min(c.left, d.left);
    transfers.push({ from: d.id, to: c.id, amountPaise: amount });
    c.left -= amount;
    d.left -= amount;
    if (c.left === 0) {
      creditors.shift();
    }
    if (d.left === 0) {
      debtors.shift();
    }
  }
  return transfers;
}

export function computeSettlement(
  month: MonthKey,
  allMembers: Member[],
  allExpenses: Expense[],
): MonthSettlement {
  const start = monthStart(month);
  const end = monthEnd(month);
  const members = participantsOf(allMembers, month);
  const ids = members.map(m => m.id);
  const expenses = allExpenses
    .filter(e => monthOf(e.date) === month)
    .sort((a, b) => a.date.localeCompare(b.date));

  const share = new Map<string, number>(ids.map(id => [id, 0]));
  const lines = new Map<string, ShareLine[]>(ids.map(id => [id, []]));
  const add = (id: string, amount: number) =>
    share.set(id, (share.get(id) ?? 0) + amount);

  // ── Mandatory: per category, split across all participants ──
  const mandatoryByCategory: Partial<Record<ExpenseCategory, number>> = {};
  for (const e of expenses) {
    if (kindOf(e.category) === 'mandatory') {
      mandatoryByCategory[e.category] =
        (mandatoryByCategory[e.category] ?? 0) + e.amountPaise;
    }
  }
  for (const [category, total] of Object.entries(mandatoryByCategory) as [
    ExpenseCategory,
    number,
  ][]) {
    const parts = splitEvenly(total, ids);
    for (const id of ids) {
      const amount = parts.get(id) ?? 0;
      add(id, amount);
      lines.get(id)!.push({
        label: `${CATEGORY_LABEL[category]} share (${formatINR(total)} ÷ ${
          ids.length
        })`,
        amountPaise: amount,
      });
    }
  }

  // ── Daily: group expenses by who was resident that day ──
  const pools = new Map<string, DailyPool>();
  for (const e of expenses) {
    if (kindOf(e.category) !== 'daily') {
      continue;
    }
    let sharers = members.filter(m => isResidentOn(m, e.date)).map(m => m.id);
    if (sharers.length === 0) {
      sharers = ids; // nobody resident (data gap) → fall back to everyone
    }
    const key = sharers.join('|');
    const pool = pools.get(key);
    if (pool) {
      pool.totalPaise += e.amountPaise;
      pool.from = minDate(pool.from, e.date);
      pool.to = maxDate(pool.to, e.date);
    } else {
      pools.set(key, {
        memberIds: sharers,
        from: e.date,
        to: e.date,
        totalPaise: e.amountPaise,
      });
    }
  }
  const dailyPools = [...pools.values()].sort((a, b) =>
    a.from.localeCompare(b.from),
  );
  const multiplePools = dailyPools.length > 1;
  for (const pool of dailyPools) {
    const parts = splitEvenly(pool.totalPaise, pool.memberIds);
    const name = multiplePools
      ? `Daily ${rangeLabel(pool.from, pool.to)}`
      : 'Daily & variable';
    for (const id of ids) {
      if (parts.has(id)) {
        const amount = parts.get(id)!;
        add(id, amount);
        lines.get(id)!.push({
          label: `${name} (${formatINR(pool.totalPaise)} ÷ ${
            pool.memberIds.length
          })`,
          amountPaise: amount,
        });
      } else {
        lines.get(id)!.push({
          label: `${name} (not resident)`,
          amountPaise: 0,
          excluded: true,
        });
      }
    }
  }

  // ── Paid & balances ──
  const paid = new Map<string, number>(ids.map(id => [id, 0]));
  for (const e of expenses) {
    paid.set(e.paidBy, (paid.get(e.paidBy) ?? 0) + e.amountPaise);
  }
  const balances = new Map<string, number>(
    ids.map(id => [id, (paid.get(id) ?? 0) - (share.get(id) ?? 0)]),
  );

  const result: MemberSettlement[] = members.map(m => {
    const activeFrom = maxDate(m.joinedOn, start);
    const activeTo = m.leftOn ? minDate(m.leftOn, end) : end;
    return {
      memberId: m.id,
      activeFrom,
      activeTo,
      fullMonth: activeFrom === start && activeTo === end,
      paidPaise: paid.get(m.id) ?? 0,
      sharePaise: share.get(m.id) ?? 0,
      balancePaise: balances.get(m.id) ?? 0,
      lines: lines.get(m.id) ?? [],
    };
  });

  const mandatoryPaise = Object.values(mandatoryByCategory).reduce(
    (s, v) => s + (v ?? 0),
    0,
  );
  const totalPaise = expenses.reduce((s, e) => s + e.amountPaise, 0);

  return {
    month,
    totalPaise,
    mandatoryPaise,
    dailyPaise: totalPaise - mandatoryPaise,
    mandatoryByCategory,
    dailyPools,
    members: result,
    transfers: simplifyDebts(balances),
    departedIds: members
      .filter(m => m.leftOn && m.leftOn <= end)
      .map(m => m.id),
  };
}

/** Spend per category for analytics, largest first. */
export function categoryBreakdown(expenses: Expense[]) {
  const totals = new Map<ExpenseCategory, number>();
  for (const e of expenses) {
    totals.set(e.category, (totals.get(e.category) ?? 0) + e.amountPaise);
  }
  return [...totals]
    .map(([category, amountPaise]) => ({ category, amountPaise }))
    .sort((a, b) => b.amountPaise - a.amountPaise);
}
