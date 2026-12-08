import { useMemo, useSyncExternalStore } from 'react';
import { monthOf } from '@/domain/dates';
import { computeSettlement } from '@/domain/settlement';
import type { Household, MonthKey, Role } from '@/domain/types';
import { useAuth } from '@/providers/AuthProvider';
import { db } from './db';

/** The active household's data; re-renders on every change. */
export function useDb() {
  return useSyncExternalStore(db.subscribe, db.view, db.view);
}

/** Everything across households (switcher, onboarding). */
export function useDbState() {
  return useSyncExternalStore(db.subscribe, db.get, db.get);
}

/**
 * The signed-in person's membership of the active household.
 * `id` is the member id (what expenses and audit entries reference).
 */
export function useMe() {
  const { user } = useAuth();
  const { members } = useDb();
  const me = members.find(m => m.accountId === user?.id);
  const role: Role = me?.role ?? 'member';
  return {
    me,
    role,
    /** Created the household: full control, appoints admins. */
    isOwner: role === 'owner',
    /** Owner or delegate admin: can manage members and passcodes. */
    isAdmin: role === 'owner' || role === 'admin',
    id: me?.id ?? '',
  };
}

export type MyHousehold = { household: Household; role: Role };

/** Households the signed-in account is an active member of. */
export function useMyHouseholds(): MyHousehold[] {
  const { user } = useAuth();
  const { members, households } = useDbState();
  return useMemo(
    () =>
      members
        .filter(m => m.accountId === user?.id && m.status === 'active')
        .flatMap(m => {
          const household = households.find(h => h.id === m.householdId);
          return household ? [{ household, role: m.role }] : [];
        }),
    [members, households, user?.id],
  );
}

export const ROLE_LABEL: Record<Role, string> = {
  owner: 'Owner',
  admin: 'Admin',
  member: 'Member',
};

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
