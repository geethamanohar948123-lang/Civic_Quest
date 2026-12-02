'use client';

import { UserSession } from '@/types/user';

const SESSION_KEY = 'civicquest_session';
const CITIZENS_KEY = 'civicquest_registered_citizens_v1';

export interface CitizenAccount {
  fullName: string;
  email: string;
  phone?: string;
  password: string;
}

const DEFAULT_CITIZENS: CitizenAccount[] = [
  {
    fullName: 'Aarav Sharma',
    email: 'citizen@inovexa.org',
    phone: '+91 98765 43210',
    password: 'Citizen@2026',
  },
];

export const FIXED_NGO_ACCOUNTS = [
  {
    email: 'ngo@inovexa.org',
    password: 'NgoField@2026',
    displayName: 'GreenCity Civic Foundation',
    anonymousReference: 'NGO-7A41B9',
    sector: 'Sector East (5km)',
  },
  {
    email: 'contact@greenaction.ngo',
    password: 'GreenAction@2026',
    displayName: 'GreenAction Ward Squad',
    anonymousReference: 'NGO-4C82D1',
    sector: 'Sector Central (5km)',
  },
];

export const FIXED_MUNICIPAL_ACCOUNTS = [
  {
    email: 'municipal@inovexa.org',
    password: 'MuniAdmin@2026',
    displayName: 'Indiranagar Central (Ward 101)',
    trustScore: 84.5,
  },
  {
    email: 'commissioner@bbmp.gov.in',
    password: 'Commissioner@2026',
    displayName: 'BBMP Central Command',
    trustScore: 84.5,
  },
];

export const getSession = (): UserSession | null => {
  if (typeof window === 'undefined') return null;
  const raw = localStorage.getItem(SESSION_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
};

export const setSession = (session: UserSession) => {
  if (typeof window === 'undefined') return;
  localStorage.setItem(SESSION_KEY, JSON.stringify(session));
};

export const clearSession = () => {
  if (typeof window === 'undefined') return;
  localStorage.removeItem(SESSION_KEY);
};

function getRegisteredCitizens(): CitizenAccount[] {
  if (typeof window === 'undefined') return DEFAULT_CITIZENS;
  try {
    const raw = localStorage.getItem(CITIZENS_KEY);
    if (!raw) {
      localStorage.setItem(CITIZENS_KEY, JSON.stringify(DEFAULT_CITIZENS));
      return DEFAULT_CITIZENS;
    }
    const parsed = JSON.parse(raw) as CitizenAccount[];
    return parsed.length > 0 ? parsed : DEFAULT_CITIZENS;
  } catch {
    return DEFAULT_CITIZENS;
  }
}

export function registerCitizen(input: {
  fullName: string;
  email: string;
  phone?: string;
  password: string;
}): UserSession {
  const normalizedEmail = input.email.trim().toLowerCase();
  const citizens = getRegisteredCitizens();
  if (citizens.some((c) => c.email.toLowerCase() === normalizedEmail)) {
    throw new Error('An account with this email already exists. Please sign in instead.');
  }

  const newAccount: CitizenAccount = {
    fullName: input.fullName.trim(),
    email: normalizedEmail,
    phone: input.phone?.trim(),
    password: input.password,
  };

  const updated = [...citizens, newAccount];
  localStorage.setItem(CITIZENS_KEY, JSON.stringify(updated));

  const session: UserSession = {
    token: 'user-jwt-token-' + Date.now(),
    role: 'USER',
    email: newAccount.email,
    displayName: `${newAccount.fullName} (Citizen)`,
  };
  setSession(session);
  return session;
}

export function loginCitizen(email: string, password: string): UserSession {
  const normalizedEmail = email.trim().toLowerCase();
  const citizens = getRegisteredCitizens();
  const match = citizens.find(
    (c) => c.email.toLowerCase() === normalizedEmail && c.password === password
  );

  if (!match) {
    throw new Error('Invalid citizen email or password. Please check your credentials or create a new account.');
  }

  const session: UserSession = {
    token: 'user-jwt-token-' + Date.now(),
    role: 'USER',
    email: match.email,
    displayName: `${match.fullName} (Citizen)`,
  };
  setSession(session);
  return session;
}

export function loginNgo(email: string, password: string): UserSession {
  const normalizedEmail = email.trim().toLowerCase();
  const match = FIXED_NGO_ACCOUNTS.find(
    (n) => n.email.toLowerCase() === normalizedEmail && n.password === password
  );

  if (!match) {
    throw new Error('Invalid NGO credentials. Only pre-approved Field NGO email & password pairs are permitted.');
  }

  const session: UserSession = {
    token: 'ngo-jwt-token-' + Date.now(),
    role: 'NGO',
    email: match.email,
    displayName: match.displayName,
    anonymousReference: match.anonymousReference,
  };
  setSession(session);
  return session;
}

export function loginMunicipal(email: string, password: string): UserSession {
  const normalizedEmail = email.trim().toLowerCase();
  const match = FIXED_MUNICIPAL_ACCOUNTS.find(
    (m) => m.email.toLowerCase() === normalizedEmail && m.password === password
  );

  if (!match) {
    throw new Error('Invalid Municipal credentials. Only pre-approved Ward Authority email & password pairs are permitted.');
  }

  const session: UserSession = {
    token: 'municipal-jwt-token-' + Date.now(),
    role: 'MUNICIPAL',
    email: match.email,
    displayName: match.displayName,
    trustScore: match.trustScore,
  };
  setSession(session);
  return session;
}

export const apiRequest = async (endpoint: string, options: RequestInit = {}) => {
  const session = getSession();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...((options.headers as Record<string, string>) || {}),
  };

  if (session?.token) {
    headers['Authorization'] = `Bearer ${session.token}`;
  }

  const baseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080/api';
  const res = await fetch(`${baseUrl}${endpoint}`, {
    ...options,
    headers,
  });

  if (!res.ok) {
    const errorText = await res.text();
    throw new Error(errorText || `API error: ${res.status}`);
  }

  return res.json();
};
