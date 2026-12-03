import { apiRequest } from '../../shared/api/client';

export type AuthUser = {
  id: string;
  memberId: string;
  memberCode: string;
  memberName: string;
  username: string;
  displayName: string;
  role: string;
  isAdmin: boolean;
  isSystemUser: boolean;
  totpEnabled: boolean;
};

export type LoginResponse = {
  success: true;
  message: string;
  data: {
    user: AuthUser;
    accessToken: string;
    refreshToken: string;
  };
};

export type MeResponse = {
  success: true;
  data: { user: AuthUser };
};

export function login(payload: {
  memberCode: string;
  username: string;
  password: string;
  totp?: string;
}) {
  return apiRequest<LoginResponse>('/auth/login', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function fetchMe() {
  return apiRequest<MeResponse>('/auth/me');
}

export function logout() {
  return apiRequest<{ success: true; message: string }>('/auth/logout', {
    method: 'POST',
  });
}
