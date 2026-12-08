import { ENV } from '@/config/env';
import { actions, db, findHouseholdByInviteCode } from '@/data/db';
import type { Account } from '@/domain/types';
import { apiClient } from '@/services/api';
import { ApiError } from '@/services/api/errors';
import type {
  ActivateRequest,
  LoginRequest,
  LoginResponse,
  MobileLookup,
  SignupCode,
  User,
} from './types';

/*
 * Auth is mobile number + 4-digit PIN, per account (a person). There is no
 * SMS/WhatsApp OTP: a new member asks to join a household with its invite
 * code, an admin approves and shares a 6-digit passcode, and the member uses
 * it once to set their PIN.
 *
 * A number nobody has registered can instead sign up: the server issues a
 * one-time 6-digit code that is shown on screen (a temporary password), the
 * person uses it to set their PIN, then creates a household and owns it.
 *
 * Until nestio-api exists (ENV.USE_MOCK_AUTH) everything runs against the
 * in-memory mock database in src/data.
 */

const delay = (ms = 500) => new Promise<void>(r => setTimeout(r, ms));

const toUser = (a: Account): User => ({
  id: a.id,
  name: a.name,
  mobile: a.mobile,
});

const session = (a: Account): LoginResponse => ({
  accessToken: `mock-token-${a.id}-${Date.now()}`,
  user: toUser(a),
});

const findAccount = (mobile: string) =>
  db.get().accounts.find(a => a.mobile === mobile);

const membershipsOf = (accountId: string) =>
  db.get().members.filter(m => m.accountId === accountId);

const findSignupCode = (mobile: string) =>
  db.get().signupCodes.find(c => c.mobile === mobile);

/** The awaiting membership whose admin passcode matches, if any. */
const passcodeMembership = (accountId: string, passcode: string) => {
  const { passcodes } = db.get();
  return membershipsOf(accountId)
    .filter(m => m.status === 'awaiting_activation')
    .map(m => ({ member: m, code: passcodes.find(p => p.memberId === m.id) }))
    .find(({ code }) => code?.code === passcode);
};

const mock = {
  async lookupMobile(mobile: string): Promise<MobileLookup> {
    await delay();
    const account = findAccount(mobile);
    if (account) {
      const memberships = membershipsOf(account.id);
      if (!account.pin) {
        return memberships.some(m => m.status === 'awaiting_activation')
          ? { status: 'awaiting_activation', name: account.name }
          : { status: 'unknown' };
      }
      // Departed or blocked everywhere they were a member.
      const allInactive =
        memberships.length > 0 &&
        memberships.every(
          m => m.status === 'departed' || m.status === 'blocked',
        );
      return {
        status: allInactive ? 'inactive' : 'active',
        name: account.name,
      };
    }
    const request = db.get().requests.find(r => r.mobile === mobile);
    return request
      ? { status: 'pending', name: request.name }
      : { status: 'unknown' };
  },

  async login({ mobile, pin }: LoginRequest): Promise<LoginResponse> {
    await delay();
    const account = findAccount(mobile);
    if (!account?.pin || account.pin !== pin) {
      throw new ApiError('Incorrect PIN. Please try again.', 401);
    }
    return session(account);
  },

  async startSignup(mobile: string): Promise<SignupCode> {
    await delay();
    if (
      findAccount(mobile) ||
      db.get().requests.some(r => r.mobile === mobile)
    ) {
      throw new ApiError('This number is already registered.', 409);
    }
    const { code, expiresAt } = actions.issueSignupCode(mobile);
    return { passcode: code, expiresAt };
  },

  async verifyPasscode(mobile: string, passcode: string): Promise<void> {
    await delay();
    const account = findAccount(mobile);
    if (!account) {
      const signup = findSignupCode(mobile);
      if (!signup || signup.code !== passcode) {
        throw new ApiError('That code is not valid. Check and try again.', 400);
      }
      if (signup.expiresAt < Date.now()) {
        throw new ApiError(
          'This code has expired. Go back and start again for a new one.',
          400,
        );
      }
      return;
    }
    const match = passcodeMembership(account.id, passcode);
    if (!match?.code) {
      throw new ApiError(
        'That passcode is not valid. Check it with your administrator.',
        400,
      );
    }
    if (match.code.expiresAt < Date.now()) {
      throw new ApiError(
        'This passcode has expired. Ask your administrator for a new one.',
        400,
      );
    }
  },

  async activate({
    mobile,
    passcode,
    pin,
    name,
  }: ActivateRequest): Promise<LoginResponse> {
    await mock.verifyPasscode(mobile, passcode);
    const account = findAccount(mobile);
    if (!account) {
      if (!name?.trim()) {
        throw new ApiError('Please enter your name.', 400);
      }
      return session(actions.createAccount(name.trim(), mobile, pin));
    }
    actions.activateMember(
      passcodeMembership(account.id, passcode)!.member.id,
      pin,
    );
    return session(findAccount(mobile)!);
  },

  async requestRegistration(
    name: string,
    mobile: string,
    inviteCode: string,
  ): Promise<void> {
    await delay();
    const household = findHouseholdByInviteCode(inviteCode);
    if (!household) {
      throw new ApiError(
        'No household has that invite code. Check it with the administrator.',
        404,
      );
    }
    if (
      findAccount(mobile) ||
      db.get().requests.some(r => r.mobile === mobile)
    ) {
      throw new ApiError('This number is already registered.', 409);
    }
    actions.requestRegistration(household.id, name, mobile);
  },
};

export const authService = {
  async lookupMobile(mobile: string): Promise<MobileLookup> {
    if (ENV.USE_MOCK_AUTH) {
      return mock.lookupMobile(mobile);
    }
    const { data } = await apiClient.post<MobileLookup>('/auth/lookup', {
      mobile,
    });
    return data;
  },

  async login(payload: LoginRequest): Promise<LoginResponse> {
    if (ENV.USE_MOCK_AUTH) {
      return mock.login(payload);
    }
    const { data } = await apiClient.post<LoginResponse>(
      '/auth/login',
      payload,
    );
    return data;
  },

  /** Unregistered number → one-time code to sign up (then own a household). */
  async startSignup(mobile: string): Promise<SignupCode> {
    if (ENV.USE_MOCK_AUTH) {
      return mock.startSignup(mobile);
    }
    const { data } = await apiClient.post<SignupCode>('/auth/signup/start', {
      mobile,
    });
    return data;
  },

  async verifyPasscode(mobile: string, passcode: string): Promise<void> {
    if (ENV.USE_MOCK_AUTH) {
      return mock.verifyPasscode(mobile, passcode);
    }
    await apiClient.post('/auth/passcode/verify', { mobile, passcode });
  },

  async activate(payload: ActivateRequest): Promise<LoginResponse> {
    if (ENV.USE_MOCK_AUTH) {
      return mock.activate(payload);
    }
    const { data } = await apiClient.post<LoginResponse>(
      '/auth/activate',
      payload,
    );
    return data;
  },

  /** Ask to join the household with this invite code. */
  async requestRegistration(
    name: string,
    mobile: string,
    inviteCode: string,
  ): Promise<void> {
    if (ENV.USE_MOCK_AUTH) {
      return mock.requestRegistration(name, mobile, inviteCode);
    }
    await apiClient.post('/auth/register', { name, mobile, inviteCode });
  },

  async me(): Promise<User> {
    const { data } = await apiClient.get<User>('/auth/me');
    return data;
  },

  async logout(): Promise<void> {
    if (ENV.USE_MOCK_AUTH) {
      return;
    }
    await apiClient.post('/auth/logout').catch(() => {
      // Logging out locally must succeed even if the server call fails.
    });
  },
};
