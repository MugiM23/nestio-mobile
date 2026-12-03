import { ENV } from '@/config/env';
import { actions, db } from '@/data/db';
import type { Member } from '@/domain/types';
import { apiClient } from '@/services/api';
import { ApiError } from '@/services/api/errors';
import type {
  ActivateRequest,
  LoginRequest,
  LoginResponse,
  MobileLookup,
  User,
} from './types';

/*
 * Auth is mobile number + 4-digit PIN. There is no SMS/WhatsApp OTP: a new
 * member asks to join, the admin approves and shares a 6-digit passcode, and
 * the member uses it once to set their PIN.
 *
 * Until nestio-api exists (ENV.USE_MOCK_AUTH) everything runs against the
 * in-memory mock database in src/data.
 */

const delay = (ms = 500) => new Promise<void>(r => setTimeout(r, ms));

const toUser = (m: Member): User => ({
  id: m.id,
  name: m.name,
  mobile: m.mobile,
  role: m.role,
});

const session = (m: Member): LoginResponse => ({
  accessToken: `mock-token-${m.id}-${Date.now()}`,
  user: toUser(m),
});

const findMember = (mobile: string) =>
  db.get().members.find(m => m.mobile === mobile);

const mock = {
  async lookupMobile(mobile: string): Promise<MobileLookup> {
    await delay();
    const member = findMember(mobile);
    if (member) {
      if (member.status === 'active') {
        return { status: 'active', name: member.name };
      }
      if (member.status === 'awaiting_activation') {
        return { status: 'awaiting_activation', name: member.name };
      }
      return { status: 'inactive', name: member.name };
    }
    const request = db.get().requests.find(r => r.mobile === mobile);
    return request
      ? { status: 'pending', name: request.name }
      : { status: 'unknown' };
  },

  async login({ mobile, pin }: LoginRequest): Promise<LoginResponse> {
    await delay();
    const member = findMember(mobile);
    if (!member || member.status !== 'active' || member.pin !== pin) {
      throw new ApiError('Incorrect PIN. Please try again.', 401);
    }
    return session(member);
  },

  async verifyPasscode(mobile: string, passcode: string): Promise<void> {
    await delay();
    const member = findMember(mobile);
    const code = db.get().passcodes.find(p => p.memberId === member?.id);
    if (!member || !code || code.code !== passcode) {
      throw new ApiError(
        'That passcode is not valid. Check it with your administrator.',
        400,
      );
    }
    if (code.expiresAt < Date.now()) {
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
  }: ActivateRequest): Promise<LoginResponse> {
    await mock.verifyPasscode(mobile, passcode);
    const member = findMember(mobile)!;
    actions.activateMember(member.id, pin);
    return session(findMember(mobile)!);
  },

  async requestRegistration(name: string, mobile: string): Promise<void> {
    await delay();
    if (
      findMember(mobile) ||
      db.get().requests.some(r => r.mobile === mobile)
    ) {
      throw new ApiError('This number is already registered.', 409);
    }
    actions.requestRegistration(name, mobile);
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

  async requestRegistration(name: string, mobile: string): Promise<void> {
    if (ENV.USE_MOCK_AUTH) {
      return mock.requestRegistration(name, mobile);
    }
    await apiClient.post('/auth/register', { name, mobile });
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
