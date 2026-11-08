import api from './api';

export interface AuthUser {
  id: string;
  email: string;
  first_name: string;
  last_name: string;
  role: 'staff' | 'admin' | 'client' | 'partner';
  status: 'active' | 'inactive' | 'pending' | 'suspended';
  email_verified?: boolean;
  last_login_at?: string;
  created_at?: string;
}

export interface AuthResponse {
  success: boolean;
  message: string;
  data: {
    user: AuthUser;
    accessToken: string;
  };
}

// Returned by /auth/login instead of a session when the account has 2FA on
export interface TwoFactorChallengeResponse {
  success: boolean;
  message: string;
  data: {
    two_factor_required: true;
    challenge_token: string;
  };
}

export const isTwoFactorChallenge = (res: AuthResponse | TwoFactorChallengeResponse): res is TwoFactorChallengeResponse =>
  'two_factor_required' in res.data && res.data.two_factor_required === true;

// ─── Token Storage ────────────────────────────────────────────────────────────

export const storeAccessToken = (token: string) => {
  if (typeof window !== 'undefined') {
    localStorage.setItem('kaizen_access_token', token);
    // Also store in a cookie so Next.js middleware can read it for role-based routing
    const maxAge = 60 * 60 * 24 * 7; // 7 days
    document.cookie = `kaizen_access_token=${token}; path=/; max-age=${maxAge}; SameSite=Lax`;
  }
};

export const getAccessToken = (): string | null => {
  if (typeof window !== 'undefined') {
    return localStorage.getItem('kaizen_access_token');
  }
  return null;
};

export const removeAccessToken = () => {
  if (typeof window !== 'undefined') {
    localStorage.removeItem('kaizen_access_token');
    // Clear cookie too
    document.cookie = 'kaizen_access_token=; path=/; max-age=0; SameSite=Lax';
  }
};

// ─── Auth API Calls ───────────────────────────────────────────────────────────

export const authApi = {
  register: async (data: {
    email: string;
    password: string;
    first_name: string;
    last_name: string;
  }) => {
    const res = await api.post<AuthResponse>('/auth/register', data);
    storeAccessToken(res.data.data.accessToken);
    return res.data;
  },

  login: async (data: { email: string; password: string; login_context?: string }) => {
    const res = await api.post<AuthResponse | TwoFactorChallengeResponse>('/auth/login', data);
    if (!isTwoFactorChallenge(res.data)) storeAccessToken(res.data.data.accessToken);
    return res.data;
  },

  // Passwordless sign-in: the browser's passkey prompt (Touch ID, Face ID, security key)
  passkeyLogin: async (login_context?: string) => {
    const { startAuthentication } = await import('@simplewebauthn/browser');
    const { data } = await api.post<{ data: { options: Parameters<typeof startAuthentication>[0]['optionsJSON']; challenge_id: string } }>('/auth/passkey/options');
    const response = await startAuthentication({ optionsJSON: data.data.options });
    const res = await api.post<AuthResponse>('/auth/passkey/verify', { challenge_id: data.data.challenge_id, response, login_context });
    storeAccessToken(res.data.data.accessToken);
    return res.data;
  },

  // Second sign-in step for accounts with 2FA: an authenticator code or a backup code
  verifyTwoFactor: async (data: { challenge_token: string; code: string }) => {
    const res = await api.post<AuthResponse>('/auth/2fa/verify', data);
    storeAccessToken(res.data.data.accessToken);
    return res.data;
  },

  logout: async () => {
    try {
      await api.post('/auth/logout');
    } finally {
      removeAccessToken();
    }
  },

  getMe: async () => {
    const res = await api.get<{ success: boolean; data: { user: AuthUser } }>('/auth/me');
    return res.data.data.user;
  },

  forgotPassword: async (email: string) => {
    const res = await api.post('/auth/forgot-password', { email });
    return res.data;
  },

  resetPassword: async (data: { token: string; password: string }) => {
    const res = await api.post('/auth/reset-password', data);
    return res.data;
  },

  createInvite: async (data: { email: string; role?: string }) => {
    const res = await api.post('/auth/invite', data);
    return res.data;
  },

  validateInvite: async (token: string) => {
    const res = await api.get(`/auth/invite/${token}`);
    return res.data;
  },

  registerViaInvite: async (data: {
    token: string;
    password: string;
    first_name: string;
    last_name: string;
  }) => {
    const res = await api.post<AuthResponse>('/auth/register-invite', data);
    storeAccessToken(res.data.data.accessToken);
    return res.data;
  },
};
