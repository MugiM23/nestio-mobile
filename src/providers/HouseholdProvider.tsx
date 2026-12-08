import AsyncStorage from '@react-native-async-storage/async-storage';
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { STORAGE_KEYS } from '@/config/storage-keys';
import { actions } from '@/data/db';
import { useDb, useMyHouseholds, type MyHousehold } from '@/data/hooks';
import type { Household } from '@/domain/types';
import { useAuth } from './AuthProvider';

type HouseholdContextValue = {
  /** False until the saved default household has been read. */
  ready: boolean;
  /** Household the app is showing; null when the user belongs to none. */
  active: Household | null;
  households: MyHousehold[];
  /** Show this household and make it the default for next sign-in. */
  switchTo: (householdId: string) => void;
};

const HouseholdContext = createContext<HouseholdContextValue | null>(null);

/**
 * Picks the household the app shows: the one this account picked last
 * ("last picked is default"), else their first. Mounted only while signed in.
 */
export function HouseholdProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const households = useMyHouseholds();
  const { household: active } = useDb();
  const [saved, setSaved] = useState<string | null | undefined>(undefined);
  const key = `${STORAGE_KEYS.defaultHousehold}:${user?.id ?? ''}`;

  useEffect(() => {
    let cancelled = false;
    setSaved(undefined);
    AsyncStorage.getItem(key)
      .catch(() => null)
      .then(id => !cancelled && setSaved(id));
    return () => {
      cancelled = true;
    };
  }, [key]);

  const ready = saved !== undefined;
  const ids = households.map(h => h.household.id);
  const activeId = active?.id ?? null;
  const isMember = !!activeId && ids.includes(activeId);
  const fallback =
    (isMember && activeId) ||
    (saved && ids.includes(saved) && saved) ||
    ids[0] ||
    null;

  // Keep the active household valid as memberships change (created,
  // approved into, removed from).
  useEffect(() => {
    if (ready) {
      actions.setActiveHousehold(fallback);
    }
  }, [ready, fallback]);

  // Signing out clears the selection.
  useEffect(() => () => actions.setActiveHousehold(null), []);

  const switchTo = useCallback(
    (householdId: string) => {
      actions.setActiveHousehold(householdId);
      setSaved(householdId);
      AsyncStorage.setItem(key, householdId).catch(() => {
        // Not fatal: the switch still applies for this session.
      });
    },
    [key],
  );

  // Not ready while a valid household is about to be selected, so the
  // app never flashes the "create a household" screen.
  const settled = ready && (isMember || fallback === null);
  const value = useMemo(
    () => ({
      ready: settled,
      active: isMember ? active : null,
      households,
      switchTo,
    }),
    [settled, active, isMember, households, switchTo],
  );

  return (
    <HouseholdContext.Provider value={value}>
      {children}
    </HouseholdContext.Provider>
  );
}

export function useHousehold() {
  const ctx = useContext(HouseholdContext);
  if (!ctx) {
    throw new Error('useHousehold must be used inside <HouseholdProvider>');
  }
  return ctx;
}
