/**
 * Rule-based spending insights. Placeholder for the AI insights service:
 * same output shape, so the UI won't change when the API takes over.
 */
import { addMonths, daysInMonth, monthOf, monthShort, todayISO } from './dates';
import { formatINR, formatPercent } from './money';
import { CATEGORY_LABEL, categoryBreakdown } from './settlement';
import type { Expense, Member, MonthKey } from './types';

export type Insight = {
  id: string;
  title: string;
  body: string;
  /** Short highlight shown as a pill, e.g. "Save ₹650". */
  tag?: string;
  tone: 'positive' | 'warning' | 'neutral';
};

const SMALL_GROCERY_PAISE = 50_000; // under ₹500 counts as a "small run"

/** Month-end spend projected from the run-rate so far (current month only). */
export function projectMonthEnd(month: MonthKey, totalPaise: number) {
  const today = todayISO();
  if (monthOf(today) !== month) {
    return totalPaise;
  }
  const day = Number(today.slice(8, 10));
  return Math.round((totalPaise / day) * daysInMonth(month));
}

export function buildInsights(
  month: MonthKey,
  expenses: Expense[],
  members: Member[],
  budgetPaise: number,
): Insight[] {
  const current = expenses.filter(e => monthOf(e.date) === month);
  const previous = expenses.filter(
    e => monthOf(e.date) === addMonths(month, -1),
  );
  const total = current.reduce((s, e) => s + e.amountPaise, 0);
  const prevTotal = previous.reduce((s, e) => s + e.amountPaise, 0);
  const out: Insight[] = [];
  if (total === 0) {
    return out;
  }

  const smallRuns = current.filter(
    e => e.category === 'groceries' && e.amountPaise < SMALL_GROCERY_PAISE,
  );
  if (smallRuns.length >= 3) {
    const save =
      Math.round(
        (smallRuns.reduce((s, e) => s + e.amountPaise, 0) * 0.25) / 1000,
      ) * 1000;
    out.push({
      id: 'grocery-runs',
      title: 'Frequent grocery trips',
      body: `${smallRuns.length} small grocery runs this month. Planning one weekly order could cut impulse buys and delivery fees.`,
      tag: save > 0 ? `Save ${formatINR(save)}` : undefined,
      tone: 'positive',
    });
  }

  const projected = projectMonthEnd(month, total);
  if (budgetPaise > 0) {
    const over = projected - budgetPaise;
    out.push({
      id: 'budget',
      title: over > 0 ? 'On course to exceed budget' : 'Within budget',
      body:
        over > 0
          ? `Predicted month-end spend is ${formatINR(projected)}, ${formatINR(
              over,
            )} over the ${formatINR(budgetPaise)} limit.`
          : `Predicted month-end spend is ${formatINR(
              projected,
            )}, leaving ${formatINR(-over)} of the ${formatINR(
              budgetPaise,
            )} budget.`,
      tag: formatPercent(projected / budgetPaise),
      tone: over > 0 ? 'warning' : 'positive',
    });
  }

  const [top] = categoryBreakdown(current);
  if (top) {
    out.push({
      id: 'top-category',
      title: `${CATEGORY_LABEL[top.category]} lead spending`,
      body: `${CATEGORY_LABEL[top.category]} make up ${formatPercent(
        top.amountPaise / total,
      )} of this month's ${formatINR(total)}.`,
      tone: 'neutral',
    });
  }

  if (prevTotal > 0) {
    const change = (total - prevTotal) / prevTotal;
    out.push({
      id: 'vs-previous',
      title: change > 0 ? 'Spending is up' : 'Spending is down',
      body: `${formatINR(total)} this month vs ${formatINR(
        prevTotal,
      )} in ${monthShort(addMonths(month, -1))}.`,
      tag: `${change > 0 ? '+' : ''}${formatPercent(change)}`,
      tone: change > 0 ? 'warning' : 'positive',
    });
  }

  const paid = new Map<string, number>();
  for (const e of current) {
    paid.set(e.paidBy, (paid.get(e.paidBy) ?? 0) + e.amountPaise);
  }
  const [leadId, leadPaid] = [...paid].sort((a, b) => b[1] - a[1])[0] ?? [];
  if (leadId && leadPaid / total > 0.45) {
    const name = members.find(m => m.id === leadId)?.name ?? 'One member';
    out.push({
      id: 'imbalance',
      title: 'Payments are uneven',
      body: `${name} has paid ${formatPercent(
        leadPaid / total,
      )} of household costs. Rotating who pays keeps settlements small.`,
      tone: 'neutral',
    });
  }

  return out;
}
