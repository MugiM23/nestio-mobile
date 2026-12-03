import { useMemo, useSyncExternalStore } from 'react';
import { monthOf } from '@/domain/dates';
import { computeSettlement } from '@/domain/settlement';
import type { MonthKey } from '@/domain/types';
import { useAuth } from '@/providers/AuthProvider';
import { db } from './db';

/** Whole mock database; re-renders on every change. */
export function useDb() {
  return useSyncExternalStore(db.subscribe, db.get, db.get);
}

/** The signed-in member, kept live from the store. */
export function useMe() {
  const { user } = useAuth();
  const { members } = useDb();
  const me = members.find(m => m.id === user?.id);
  return {
    me,
    isAdmin: (me?.role ?? user?.role) === 'admin',
    id: user?.id ?? '',
  };
}

export const memberName = (
  members: { id: string; name: string }[],
  id: string,
) => members.find(m => m.id === id)?.name ?? 'Unknown';

export function useSettlement(month: MonthKey) {
  const { members, expenses } = useDb();
  return useMemo(
    () => computeSettlement(month, members, expenses),
    [month, members, expenses],
  );
}

/** Months that have expenses, newest first. */
export function useExpenseMonths() {
  const { expenses } = useDb();
  return useMemo(
    () => [...new Set(expenses.map(e => monthOf(e.date)))].sort().reverse(),
    [expenses],
  );
}

/** Admin "to-do" counts, used by the dashboard strip, Admin home and tab badge. */
export function useAdminCounts() {
  const { members, requests, passcodes } = useDb();
  return useMemo(
    () => ({
      total: members.length,
      active: members.filter(m => m.status === 'active').length,
      awaiting: members.filter(m => m.status === 'awaiting_activation').length,
      inactive: members.filter(
        m => m.status === 'departed' || m.status === 'blocked',
      ).length,
      pendingRequests: requests.length,
      livePasscodes: passcodes.filter(p => p.expiresAt > Date.now()).length,
    }),
    [members, requests, passcodes],
  );
}
