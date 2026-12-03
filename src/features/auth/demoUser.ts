import type { AuthUser } from './authApi';

export const DEMO_TOKEN = 'demo-token';

export const demoUser: AuthUser = {
  id: 'demo-user',
  memberId: 'demo-member',
  memberCode: 'PARAS',
  memberName: 'Paras (Demo)',
  username: 'Admin',
  displayName: 'Admin',
  role: 'ADMIN',
  isAdmin: true,
  isSystemUser: true,
  totpEnabled: false,
};

export function isDemoToken(token: string | null) {
  return token === DEMO_TOKEN;
}
